const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Product = require('../models/Product');
const connectDB = require('../config/db');

dotenv.config();

const categories = ['electronics', 'audio', 'wearables', 'accessories', 'furniture'];

const sampleProducts = Array.from({ length: 50 }, (_, i) => {
  const index = i + 1;
  const category = categories[i % categories.length];
  const basePrice = (index * 15.5) % 800 + 20;

  return {
    name: `Premium ${category.charAt(0).toUpperCase() + category.slice(1)} Device ${index}`,
    description: `High-performance professional-grade ${category} item engineered for reliability and daily production workflows. Unit #${index}`,
    price: Math.round(basePrice * 100) / 100,
    category: category,
    stock: (index * 7) % 60 + 5,
    ratingsAverage: Math.round(((index % 4) * 0.3 + 3.8) * 10) / 10,
    ratingsQuantity: (index * 13) % 200 + 10,
  };
});

const seedDatabase = async () => {
  try {
    await connectDB();

    console.log('Clearing existing product inventory...');
    await Product.deleteMany();

    console.log('Inserting 50 sample catalog items...');
    await Product.insertMany(sampleProducts);

    console.log('Database successfully seeded with 50 products!');
    await mongoose.connection.close(false);
    process.exit(0);
  } catch (error) {
    console.error(`Seeding failed: ${error.message}`);
    process.exit(1);
  }
};

seedDatabase();
