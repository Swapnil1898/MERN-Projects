// backend/seeder.js
// Terminal मध्ये run करा: node seeder.js

const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

const Product = require('./models/Product');
const Admin = require('./models/Admin');

const dummyProducts = [
  // ── ELECTRONICS ─────────────────────────────────
  {
    name: 'Apple MacBook Pro 14"',
    description: 'Apple M3 Pro chip, 18GB RAM, 512GB SSD. Liquid Retina XDR display, 22-hour battery life. Perfect for developers and designers.',
    price: 199999, category: 'Electronics', stock: 8,
    images: ['https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=600']
  },
  {
    name: 'Samsung Galaxy S24 Ultra',
    description: 'Latest flagship with 200MP camera, S Pen, 6.8" Dynamic AMOLED 2X, 5000mAh battery, 12GB RAM, 256GB storage.',
    price: 134999, category: 'Electronics', stock: 15,
    images: ['https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=600']
  },
  {
    name: 'Sony WH-1000XM5 Headphones',
    description: 'Industry-leading noise cancelling, 30-hour battery, multipoint Bluetooth. Ultra-comfortable premium sound.',
    price: 29999, category: 'Electronics', stock: 30,
    images: ['https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600']
  },
  {
    name: 'Dell 27" 4K Monitor',
    description: '27-inch 4K UHD IPS display, 99% sRGB, USB-C charging, height adjustable. Perfect for video editing.',
    price: 45999, category: 'Electronics', stock: 12,
    images: ['https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=600']
  },
  // ── CLOTHING ────────────────────────────────────
  {
    name: 'Nike Air Force 1 Sneakers',
    description: 'Classic low-top sneakers with Air cushioning. Iconic design for all-day comfort. Leather upper with rubber sole.',
    price: 7999, category: 'Clothing', stock: 50,
    images: ['https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600']
  },
  {
    name: "Levi's 501 Original Jeans",
    description: "Original straight fit since 1873. 100% cotton denim, button fly, 5-pocket classic American workwear.",
    price: 5499, category: 'Clothing', stock: 75,
    images: ['https://images.unsplash.com/photo-1542272604-787c3835535d?w=600']
  },
  // ── BOOKS ───────────────────────────────────────
  {
    name: 'The Complete JavaScript Guide',
    description: 'Modern JavaScript from basics to advanced: ES6+, async/await, modules, React. For beginner to intermediate devs.',
    price: 899, category: 'Books', stock: 100,
    images: ['https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600']
  },
  {
    name: 'Atomic Habits',
    description: '#1 NYT bestseller by James Clear. Easy & Proven Way to Build Good Habits & Break Bad Ones. 10 million+ sold.',
    price: 499, category: 'Books', stock: 200,
    images: ['https://images.unsplash.com/photo-1512820790803-83ca734da794?w=600']
  },
  // ── HOME & KITCHEN ──────────────────────────────
  {
    name: 'Instant Pot Duo 7-in-1',
    description: 'Pressure cooker, slow cooker, rice cooker, steamer, saute, yogurt maker. 6-quart, 1000W, 10 safety features.',
    price: 8999, category: 'Home & Kitchen', stock: 40,
    images: ['https://images.unsplash.com/photo-1585515320310-259814833e62?w=600']
  },
  {
    name: 'Philips Air Fryer XXL',
    description: 'Extra-large 7.2L with Rapid Air Technology. Up to 90% less fat. Digital touchscreen, 5 preset programs.',
    price: 12999, category: 'Home & Kitchen', stock: 25,
    images: ['https://images.unsplash.com/photo-1626509653291-18d9a934b9db?w=600']
  },
  // ── SPORTS ──────────────────────────────────────
  {
    name: 'Yonex Badminton Racket',
    description: 'Professional grade racket. Isometric head for larger sweet spot, graphite shaft for power. Pre-strung at 24lbs.',
    price: 3499, category: 'Sports', stock: 35,
    images: ['https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?w=600']
  },
  {
    name: 'Decathlon Running Shoes',
    description: 'Lightweight road running shoes with EVA midsole cushioning. Breathable mesh upper. Great for beginners.',
    price: 2499, category: 'Sports', stock: 60,
    images: ['https://images.unsplash.com/photo-1491553895911-0055eca6402d?w=600']
  },
  // ── FURNITURE ───────────────────────────────────
  {
    name: 'Herman Miller Aeron Chair',
    description: 'Premium ergonomic office chair. PostureFit SL, 8Z Pellicle mesh, 4D armrests, 12-year warranty.',
    price: 89999, category: 'Furniture', stock: 10,
    images: ['https://images.unsplash.com/photo-1592078615290-033ee584e267?w=600']
  },
  {
    name: 'IKEA KALLAX Shelf Unit',
    description: 'Versatile 4-cube shelf, wall mount or freestanding, works as room divider. 77x77x39cm.',
    price: 7499, category: 'Furniture', stock: 20,
    images: ['https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=600']
  },
];

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ MongoDB Connected');

    let admin = await Admin.findOne({ email: 'admin@test.com' });
    if (!admin) {
      admin = await Admin.create({ name: 'Admin User', email: 'admin@test.com', password: 'admin123' });
      console.log('✅ Admin created → admin@test.com / admin123');
    } else {
      console.log('✅ Admin exists → admin@test.com');
    }

    await Product.deleteMany({});
    const toInsert = dummyProducts.map(p => ({ ...p, createdBy: admin._id }));
    await Product.insertMany(toInsert);

    console.log(`✅ ${toInsert.length} dummy products added!`);
    console.log('📧 Login: admin@test.com | 🔑 Password: admin123');
    process.exit(0);
  } catch (err) {
    console.error('❌ Error:', err.message);
    process.exit(1);
  }
};

seed();