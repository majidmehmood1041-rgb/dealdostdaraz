import Category from '../models/Category.js';
import Product from '../models/Product.js';
import asyncHandler from '../utils/asyncHandler.js';
import { ApiError } from '../middleware/error.js';
import { uniqueSlug } from '../utils/slugify.js';

// GET /api/categories?all=true (all=true includes inactive, admin use)
export const getCategories = asyncHandler(async (req, res) => {
  const filter = req.query.all === 'true' ? {} : { isActive: true };
  const categories = await Category.find(filter).sort({ order: 1, name: 1 }).lean();
  const counts = await Product.aggregate([
    { $match: { isActive: true } },
    { $group: { _id: '$category', count: { $sum: 1 } } },
  ]);
  const map = Object.fromEntries(counts.map((c) => [c._id.toString(), c.count]));
  res.json(categories.map((c) => ({ ...c, productCount: map[c._id.toString()] || 0 })));
});

// GET /api/categories/:slug
export const getCategory = asyncHandler(async (req, res) => {
  const category = await Category.findOne({ slug: req.params.slug, isActive: true });
  if (!category) throw new ApiError(404, 'Category not found');
  res.json(category);
});

const pick = (b) => {
  const out = {};
  ['name', 'description', 'image', 'icon', 'order', 'isActive'].forEach((k) => {
    if (b[k] !== undefined) out[k] = b[k];
  });
  return out;
};

// POST /api/categories (admin)
export const createCategory = asyncHandler(async (req, res) => {
  const data = pick(req.body);
  if (!data.name?.trim()) throw new ApiError(400, 'Category name is required');
  data.slug = await uniqueSlug(Category, data.name);
  const category = await Category.create(data);
  res.status(201).json(category);
});

// PUT /api/categories/:id (admin)
export const updateCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) throw new ApiError(404, 'Category not found');
  const data = pick(req.body);
  if (data.name && data.name !== category.name) data.slug = await uniqueSlug(Category, data.name, category._id);
  Object.assign(category, data);
  await category.save();
  res.json(category);
});

// DELETE /api/categories/:id (admin)
export const deleteCategory = asyncHandler(async (req, res) => {
  const count = await Product.countDocuments({ category: req.params.id });
  if (count > 0) {
    throw new ApiError(400, `This category has ${count} product(s). Move or delete them first.`);
  }
  const category = await Category.findByIdAndDelete(req.params.id);
  if (!category) throw new ApiError(404, 'Category not found');
  res.json({ message: 'Category deleted' });
});
