import User from '../models/User.js';
import Product from '../models/Product.js';
import Category from '../models/Category.js';
import Review from '../models/Review.js';
import asyncHandler from '../utils/asyncHandler.js';
import { ApiError } from '../middleware/error.js';
import { escapeRegex } from '../utils/validators.js';

// GET /api/admin/stats
export const getStats = asyncHandler(async (req, res) => {
  const [products, categories, users, reviews, totals, topClicked, latestUsers] = await Promise.all([
    Product.countDocuments(),
    Category.countDocuments(),
    User.countDocuments(),
    Review.countDocuments(),
    Product.aggregate([{ $group: { _id: null, clicks: { $sum: '$clicks' }, views: { $sum: '$views' } } }]),
    Product.find().sort({ clicks: -1 }).limit(5).select('title slug clicks views price images'),
    User.find().sort({ createdAt: -1 }).limit(5),
  ]);
  res.json({
    products, categories, users, reviews,
    clicks: totals[0]?.clicks || 0,
    views: totals[0]?.views || 0,
    topClicked,
    latestUsers,
  });
});

// GET /api/admin/users?q=&page=
export const getUsers = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = 20;
  const filter = {};
  if (req.query.q) {
    const rx = new RegExp(escapeRegex(req.query.q), 'i');
    filter.$or = [{ name: rx }, { email: rx }];
  }
  const [users, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    User.countDocuments(filter),
  ]);
  res.json({ users, total, page, pages: Math.ceil(total / limit) });
});

// PUT /api/admin/users/:id  { role, isBlocked }
export const updateUser = asyncHandler(async (req, res) => {
  if (req.params.id === req.user._id.toString()) throw new ApiError(400, 'You cannot change your own account here');
  const user = await User.findById(req.params.id);
  if (!user) throw new ApiError(404, 'User not found');
  if (req.body.role && ['user', 'admin'].includes(req.body.role)) user.role = req.body.role;
  if (typeof req.body.isBlocked === 'boolean') user.isBlocked = req.body.isBlocked;
  await user.save();
  res.json(user);
});

// DELETE /api/admin/users/:id
export const deleteUser = asyncHandler(async (req, res) => {
  if (req.params.id === req.user._id.toString()) throw new ApiError(400, 'You cannot delete your own account');
  const user = await User.findByIdAndDelete(req.params.id);
  if (!user) throw new ApiError(404, 'User not found');
  const reviewed = await Review.find({ user: user._id }).distinct('product');
  await Review.deleteMany({ user: user._id });
  await Promise.all(reviewed.map((p) => Review.recalculate(p)));
  res.json({ message: 'User deleted' });
});
