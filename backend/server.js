require('dotenv').config();
const crypto = require('crypto');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const { User, FoodItem, Order } = require('./models/schemas');
const { LocalStore, loadSeedFoods } = require('./store/localStore');

const app = express();
const PORT = Number(process.env.PORT || 5000);
const JWT_SECRET = process.env.JWT_SECRET || 'dev_foodhub_jwt_secret_change_in_prod';
const MONGODB_URI = (process.env.MONGODB_URI || '').trim();

let useMongo = false;
let localStore = null;

app.use(helmet());
app.use(cors({
  origin: process.env.CLIENT_URL ? process.env.CLIENT_URL.split(',').map(s => s.trim()) : true,
  credentials: true
}));
app.use(express.json({ limit: '1mb' }));

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false
});

function signToken(user) {
  return jwt.sign(
    { id: String(user._id), email: user.email, role: user.role, name: user.name },
    JWT_SECRET,
    { expiresIn: '24h' }
  );
}

function authRequired(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  if (!token) return res.status(401).json({ success: false, message: 'Authentication required' });
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ success: false, message: 'Invalid or expired token' });
  }
}

function adminRequired(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Administrator access required' });
  }
  next();
}

async function seedAdminAndFoods() {
  const adminEmail = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || '';
  if (useMongo) {
    if (adminEmail && adminPassword.length >= 6) {
      const exists = await User.findOne({ email: adminEmail });
      if (!exists) {
        await User.create({
          name: 'FoodHub Admin',
          email: adminEmail,
          passwordHash: await bcrypt.hash(adminPassword, 10),
          role: 'admin'
        });
      }
    }
    if ((await FoodItem.countDocuments()) === 0) {
      const seeds = loadSeedFoods().map(({ _id, ...rest }) => rest);
      await FoodItem.insertMany(seeds);
    }
  } else {
    const db = localStore.read();
    if (adminEmail && adminPassword.length >= 6 && !db.users.some(u => u.email === adminEmail)) {
      db.users.push({
        _id: crypto.randomUUID(),
        name: 'FoodHub Admin',
        email: adminEmail,
        passwordHash: await bcrypt.hash(adminPassword, 10),
        role: 'admin',
        favourites: [],
        addresses: []
      });
      localStore.write(db);
    }
  }
}

// Health check
app.get('/api/health', (req, res) => {
  res.json({ success: true, status: 'ok', database: useMongo ? 'mongodb' : 'local-json' });
});

// Auth routes
app.post('/api/auth/register', authLimiter, async (req, res) => {
  const name = String(req.body.name || '').trim();
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');
  if (!name || !email.includes('@') || password.length < 6) {
    return res.status(422).json({ success: false, message: 'Name, valid email, and password (min 6 chars) are required.' });
  }
  const passwordHash = await bcrypt.hash(password, 10);
  if (useMongo) {
    const existing = await User.findOne({ email });
    if (existing) return res.status(409).json({ success: false, message: 'Email already registered.' });
    const user = await User.create({ name, email, passwordHash, role: 'customer' });
    return res.status(201).json({
      success: true,
      token: signToken(user),
      user: { id: user._id, name: user.name, email: user.email, role: user.role, favourites: user.favourites, addresses: user.addresses }
    });
  }
  const db = localStore.read();
  if (db.users.some(u => u.email === email)) {
    return res.status(409).json({ success: false, message: 'Email already registered.' });
  }
  const user = { _id: crypto.randomUUID(), name, email, passwordHash, role: 'customer', favourites: [], addresses: [] };
  db.users.push(user);
  localStore.write(db);
  res.status(201).json({
    success: true,
    token: signToken(user),
    user: { id: user._id, name: user.name, email: user.email, role: user.role, favourites: [], addresses: [] }
  });
});

app.post('/api/auth/login', authLimiter, async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');
  if (!email || !password) {
    return res.status(422).json({ success: false, message: 'Email and password are required.' });
  }
  const user = useMongo
    ? await User.findOne({ email })
    : localStore.read().users.find(u => u.email === email);
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return res.status(401).json({ success: false, message: 'Invalid email or password.' });
  }
  res.json({
    success: true,
    token: signToken(user),
    user: { id: user._id, name: user.name, email: user.email, role: user.role, favourites: user.favourites || [], addresses: user.addresses || [] }
  });
});

app.get('/api/auth/me', authRequired, async (req, res) => {
  const user = useMongo
    ? await User.findById(req.user.id).select('-passwordHash')
    : localStore.read().users.find(u => u._id === req.user.id);
  if (!user) return res.status(404).json({ success: false, message: 'User not found' });
  res.json({
    success: true,
    user: { id: user._id, name: user.name, email: user.email, role: user.role, favourites: user.favourites || [], addresses: user.addresses || [] }
  });
});

// Favourites & Delivery Addresses
app.post('/api/user/favourites', authRequired, async (req, res) => {
  const itemId = String(req.body.itemId || '').trim();
  if (!itemId) return res.status(422).json({ success: false, message: 'itemId is required.' });
  if (useMongo) {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    const idx = user.favourites.indexOf(itemId);
    if (idx >= 0) user.favourites.splice(idx, 1);
    else user.favourites.push(itemId);
    await user.save();
    return res.json({ success: true, favourites: user.favourites });
  }
  const db = localStore.read();
  const user = db.users.find(u => u._id === req.user.id);
  if (!user) return res.status(404).json({ success: false, message: 'User not found' });
  user.favourites = user.favourites || [];
  const idx = user.favourites.indexOf(itemId);
  if (idx >= 0) user.favourites.splice(idx, 1);
  else user.favourites.push(itemId);
  localStore.write(db);
  res.json({ success: true, favourites: user.favourites });
});

app.post('/api/user/addresses', authRequired, async (req, res) => {
  const { label = 'Home', line1 = '', city = '', pincode = '', phone = '' } = req.body;
  if (!String(line1).trim() || !String(city).trim() || !String(pincode).trim() || !String(phone).trim()) {
    return res.status(422).json({ success: false, message: 'Address line, city, pincode, and phone are required.' });
  }
  const addr = { label: String(label).trim(), line1: String(line1).trim(), city: String(city).trim(), pincode: String(pincode).trim(), phone: String(phone).trim() };
  if (useMongo) {
    const user = await User.findById(req.user.id);
    user.addresses.push(addr);
    await user.save();
    return res.status(201).json({ success: true, addresses: user.addresses });
  }
  const db = localStore.read();
  const user = db.users.find(u => u._id === req.user.id);
  user.addresses = user.addresses || [];
  user.addresses.push({ _id: crypto.randomUUID(), ...addr });
  localStore.write(db);
  res.status(201).json({ success: true, addresses: user.addresses });
});

app.delete('/api/user/addresses/:id', authRequired, async (req, res) => {
  if (useMongo) {
    const user = await User.findById(req.user.id);
    user.addresses = user.addresses.filter(a => String(a._id) !== req.params.id);
    await user.save();
    return res.json({ success: true, addresses: user.addresses });
  }
  const db = localStore.read();
  const user = db.users.find(u => u._id === req.user.id);
  user.addresses = (user.addresses || []).filter(a => a._id !== req.params.id);
  localStore.write(db);
  res.json({ success: true, addresses: user.addresses });
});

// Food Items CRUD
app.get('/api/foods', async (req, res) => {
  const { search = '', category = '', veg = '' } = req.query;
  let items = useMongo ? await FoodItem.find().lean() : localStore.read().foods;
  if (search) {
    const q = String(search).toLowerCase();
    items = items.filter(i => i.name.toLowerCase().includes(q) || (i.category || '').toLowerCase().includes(q));
  }
  if (category && category !== 'All') {
    items = items.filter(i => String(i.category).toLowerCase() === String(category).toLowerCase());
  }
  if (veg === 'veg') items = items.filter(i => i.isVeg);
  if (veg === 'nonveg') items = items.filter(i => !i.isVeg);
  res.json({ success: true, foods: items });
});

app.post('/api/foods', authRequired, adminRequired, async (req, res) => {
  const { name, category, description = '', price, isVeg = true, restaurantName = 'FoodHub Kitchen', image = '/images/pizza.jpeg' } = req.body;
  if (!String(name || '').trim() || !String(category || '').trim() || Number(price) <= 0) {
    return res.status(422).json({ success: false, message: 'Name, category, and positive price are required.' });
  }
  const payload = { name: String(name).trim(), category: String(category).trim(), description: String(description).trim(), price: Number(price), isVeg: Boolean(isVeg), restaurantName: String(restaurantName).trim(), image: String(image).trim(), inStock: true, rating: 4.5 };
  if (useMongo) {
    const food = await FoodItem.create(payload);
    return res.status(201).json({ success: true, food });
  }
  const db = localStore.read();
  const food = { _id: crypto.randomUUID(), ...payload };
  db.foods.unshift(food);
  localStore.write(db);
  res.status(201).json({ success: true, food });
});

app.put('/api/foods/:id', authRequired, adminRequired, async (req, res) => {
  if (useMongo) {
    const food = await FoodItem.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!food) return res.status(404).json({ success: false, message: 'Food item not found' });
    return res.json({ success: true, food });
  }
  const db = localStore.read();
  const idx = db.foods.findIndex(f => f._id === req.params.id);
  if (idx < 0) return res.status(404).json({ success: false, message: 'Food item not found' });
  db.foods[idx] = { ...db.foods[idx], ...req.body, _id: req.params.id };
  localStore.write(db);
  res.json({ success: true, food: db.foods[idx] });
});

app.delete('/api/foods/:id', authRequired, adminRequired, async (req, res) => {
  if (useMongo) {
    const deleted = await FoodItem.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ success: false, message: 'Food item not found' });
    return res.json({ success: true, message: 'Food item deleted' });
  }
  const db = localStore.read();
  const before = db.foods.length;
  db.foods = db.foods.filter(f => f._id !== req.params.id);
  if (db.foods.length === before) return res.status(404).json({ success: false, message: 'Food item not found' });
  localStore.write(db);
  res.json({ success: true, message: 'Food item deleted' });
});

// Orders & Checkout (COD + Simulated Payment only)
app.post('/api/orders', authRequired, async (req, res) => {
  const { items, deliveryAddress, paymentMethod = 'COD' } = req.body;
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(422).json({ success: false, message: 'Cart cannot be empty.' });
  }
  if (!deliveryAddress || !deliveryAddress.line1 || !deliveryAddress.city || !deliveryAddress.pincode || !deliveryAddress.phone) {
    return res.status(422).json({ success: false, message: 'Complete delivery address is required.' });
  }
  if (!['COD', 'SIMULATED_CARD', 'SIMULATED_UPI'].includes(paymentMethod)) {
    return res.status(422).json({ success: false, message: 'Unsupported payment method. Use COD or Simulated mode.' });
  }
  const totalAmount = items.reduce((sum, i) => sum + Number(i.price) * Number(i.quantity), 0);
  const paymentStatus = paymentMethod === 'COD' ? 'Pending' : 'Simulated Paid';
  const orderData = {
    userId: req.user.id,
    userEmail: req.user.email,
    items,
    totalAmount,
    deliveryAddress,
    paymentMethod,
    paymentStatus,
    status: 'Placed',
    createdAt: new Date().toISOString()
  };
  if (useMongo) {
    const order = await Order.create(orderData);
    return res.status(201).json({ success: true, order });
  }
  const db = localStore.read();
  const order = { _id: `ORD-${Date.now()}`, ...orderData };
  db.orders.unshift(order);
  localStore.write(db);
  res.status(201).json({ success: true, order });
});

app.get('/api/orders', authRequired, async (req, res) => {
  if (useMongo) {
    const query = req.user.role === 'admin' ? {} : { userId: req.user.id };
    const orders = await Order.find(query).sort({ createdAt: -1 });
    return res.json({ success: true, orders });
  }
  const db = localStore.read();
  const orders = req.user.role === 'admin' ? db.orders : db.orders.filter(o => o.userId === req.user.id);
  res.json({ success: true, orders });
});

app.patch('/api/orders/:id/status', authRequired, adminRequired, async (req, res) => {
  const { status } = req.body;
  const allowed = ['Placed', 'Preparing', 'Out for Delivery', 'Delivered', 'Cancelled'];
  if (!allowed.includes(status)) {
    return res.status(422).json({ success: false, message: 'Invalid order status.' });
  }
  if (useMongo) {
    const order = await Order.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    return res.json({ success: true, order });
  }
  const db = localStore.read();
  const order = db.orders.find(o => o._id === req.params.id);
  if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
  order.status = status;
  localStore.write(db);
  res.json({ success: true, order });
});

async function start() {
  if (MONGODB_URI) {
    await mongoose.connect(MONGODB_URI);
    useMongo = true;
    console.log('Connected to MongoDB');
  } else {
    localStore = new LocalStore();
    console.log('MONGODB_URI not set — using local JSON store:', localStore.filePath);
  }
  await seedAdminAndFoods();
  app.listen(PORT, () => console.log(`FoodHub backend listening on port ${PORT}`));
}

if (require.main === module) {
  start().catch(err => {
    console.error('Failed to start backend:', err);
    process.exit(1);
  });
}

module.exports = { app, start };
