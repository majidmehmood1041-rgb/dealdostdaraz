import 'dotenv/config';
import mongoose from 'mongoose';
import connectDB from '../config/db.js';
import User from '../models/User.js';
import Category from '../models/Category.js';
import Product from '../models/Product.js';
import Review from '../models/Review.js';
import Banner from '../models/Banner.js';
import slugify from '../utils/slugify.js';
import { isStrongPassword } from '../utils/validators.js';
import { categories, products, banners, reviewTexts } from './data.js';

const run = async () => {
  await connectDB();
  const keepUsers = process.argv.includes('--keep-users');

  await Promise.all([Category.deleteMany(), Product.deleteMany(), Review.deleteMany(), Banner.deleteMany()]);
  if (!keepUsers) await User.deleteMany();

  const adminPassword = process.env.ADMIN_PASSWORD || 'Admin12345';
  if (!isStrongPassword(adminPassword)) {
    throw new Error('ADMIN_PASSWORD must have 8+ chars with uppercase, lowercase and a number');
  }
  let admin = await User.findOne({ email: (process.env.ADMIN_EMAIL || 'admin@dealdost.pk').toLowerCase() });
  if (!admin) {
    admin = await User.create({
      name: process.env.ADMIN_NAME || 'Site Admin',
      email: process.env.ADMIN_EMAIL || 'admin@dealdost.pk',
      password: adminPassword,
      role: 'admin',
    });
  }

  const demoUsers = await User.create([
    { name: 'Ahmed Raza', email: 'ahmed@example.com', password: 'Demo12345' },
    { name: 'Ayesha Khan', email: 'ayesha@example.com', password: 'Demo12345' },
    { name: 'Bilal Hussain', email: 'bilal@example.com', password: 'Demo12345' },
  ]).catch(() => User.find({ email: /@example\.com$/ }));

  const cats = await Category.insertMany(
    categories.map(({ kw, ...c }) => ({ ...c, slug: slugify(c.name) })),
  );

  const prods = await Product.insertMany(
    products.map(({ categoryIndex, ...p }, i) => ({
      ...p,
      slug: slugify(p.title),
      category: cats[categoryIndex]._id,
      clicks: Math.floor(Math.random() * 200),
      views: Math.floor(Math.random() * 1500),
      createdAt: new Date(Date.now() - i * 3600 * 1000),
    })),
  );

  // A few reviews on each product
  const reviews = [];
  prods.forEach((p, i) => {
    demoUsers.slice(0, (i % 3) + 1).forEach((u, j) => {
      const [rating, title, comment] = reviewTexts[(i + j) % reviewTexts.length];
      reviews.push({ product: p._id, user: u._id, name: u.name, rating, title, comment });
    });
  });
  await Review.insertMany(reviews);
  await Promise.all(prods.map((p) => Review.recalculate(p._id)));

  await Banner.insertMany(banners.map(({ kw, ...b }) => b));

  console.log(`Seeded: ${cats.length} categories, ${prods.length} products, ${reviews.length} reviews, ${banners.length} banners`);
  console.log(`Admin login -> ${admin.email} / ${keepUsers ? '(unchanged)' : adminPassword}`);
  await mongoose.disconnect();
};

run().catch(async (err) => {
  console.error(err);
  await mongoose.disconnect();
  process.exit(1);
});
