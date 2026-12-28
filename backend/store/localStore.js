const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const DEFAULT_DATA_FILE = path.join(__dirname, '..', 'data', 'db.json');

function loadSeedFoods() {
  const foods = [];
  const menuPath = path.join(__dirname, '..', '..', 'public', 'data', 'menu.json');
  try {
    const raw = JSON.parse(fs.readFileSync(menuPath, 'utf8'));
    for (const group of raw) {
      const cards = group?.card?.card?.itemCards || [];
      for (const c of cards) {
        const info = c?.card?.info;
        if (!info || !info.name) continue;
        const rawPrice = info.defaultPrice || info.price || 15000;
        const price = Math.max(49, Math.round(rawPrice / 100));
        foods.push({
          _id: String(info.id || crypto.randomUUID()),
          name: info.name,
          restaurantId: '686202',
          restaurantName: 'FoodHub Kitchen',
          category: info.category || group?.card?.card?.title || 'Popular',
          description: info.description || '',
          price,
          isVeg: Boolean(info.isVeg),
          inStock: info.inStock !== 0,
          rating: Number(info.rating || 4.2),
          image: info.imgName ? `/images/${info.imgName}` : '/images/food.jpeg'
        });
      }
    }
  } catch {
    // Fallback sample items if menu.json is unavailable
  }
  if (foods.length === 0) {
    foods.push(
      { _id: 'f1', name: 'Margherita Pizza', restaurantId: '686202', restaurantName: 'FoodHub Kitchen', category: 'Pizza', description: 'Classic mozzarella & basil pizza', price: 199, isVeg: true, inStock: true, rating: 4.5, image: '/images/pizza.jpeg' },
      { _id: 'f2', name: 'Crispy Chicken Burger', restaurantId: '469265', restaurantName: 'BOX8 - Desi Meals', category: 'Burgers', description: 'Crunchy spiced chicken patty with lettuce', price: 169, isVeg: false, inStock: true, rating: 4.3, image: '/images/burger.jpeg' },
      { _id: 'f3', name: 'Special Veg Thali', restaurantId: '71146', restaurantName: 'Bikanervala', category: 'Thali', description: 'Dal, paneer, 2 rotis, rice & sweet', price: 249, isVeg: true, inStock: true, rating: 4.4, image: '/images/thali.jpeg' }
    );
  }
  return foods;
}

class LocalStore {
  constructor(filePath) {
    this.filePath = filePath || process.env.LOCAL_DB_PATH || DEFAULT_DATA_FILE;
    const dir = path.dirname(this.filePath);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    if (!fs.existsSync(this.filePath)) {
      const initial = { users: [], foods: loadSeedFoods(), orders: [] };
      fs.writeFileSync(this.filePath, JSON.stringify(initial, null, 2));
    }
  }
  read() {
    return JSON.parse(fs.readFileSync(this.filePath, 'utf8'));
  }
  write(data) {
    fs.writeFileSync(this.filePath, JSON.stringify(data, null, 2));
  }
}

module.exports = { LocalStore, loadSeedFoods };
