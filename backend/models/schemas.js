const mongoose = require('mongoose');

const addressSchema = new mongoose.Schema({
  label: { type: String, default: 'Home' },
  line1: { type: String, required: true },
  city: { type: String, required: true },
  pincode: { type: String, required: true },
  phone: { type: String, required: true }
}, { _id: true });

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ['customer', 'admin'], default: 'customer' },
  favourites: [{ type: String }],
  addresses: [addressSchema]
}, { timestamps: true });

const foodItemSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  restaurantId: { type: String, default: '686202' },
  restaurantName: { type: String, default: 'FoodHub Kitchen' },
  category: { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  price: { type: Number, required: true, min: 1 },
  isVeg: { type: Boolean, default: true },
  inStock: { type: Boolean, default: true },
  rating: { type: Number, default: 4.3 },
  image: { type: String, default: '/images/pizza.jpeg' }
}, { timestamps: true });

const orderSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  userEmail: { type: String, required: true },
  items: [{
    id: String,
    name: String,
    price: Number,
    quantity: Number,
    image: String
  }],
  totalAmount: { type: Number, required: true },
  deliveryAddress: {
    label: String,
    line1: String,
    city: String,
    pincode: String,
    phone: String
  },
  paymentMethod: { type: String, enum: ['COD', 'SIMULATED_CARD', 'SIMULATED_UPI'], default: 'COD' },
  paymentStatus: { type: String, enum: ['Pending', 'Simulated Paid'], default: 'Pending' },
  status: {
    type: String,
    enum: ['Placed', 'Preparing', 'Out for Delivery', 'Delivered', 'Cancelled'],
    default: 'Placed'
  }
}, { timestamps: true });

module.exports = {
  User: mongoose.models.User || mongoose.model('User', userSchema),
  FoodItem: mongoose.models.FoodItem || mongoose.model('FoodItem', foodItemSchema),
  Order: mongoose.models.Order || mongoose.model('Order', orderSchema)
};
