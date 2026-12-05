import mongoose from 'mongoose';
import Product from '../models/Product.js';
import Category from '../models/Category.js';
import Review from '../models/Review.js';
import asyncHandler from '../utils/asyncHandler.js';
import { ApiError } from '../middleware/error.js';
import { uniqueSlug } from '../utils/slugify.js';
import { escapeRegex, isDarazUrl, isUrl } from '../utils/validators.js';

const PUBLIC_FIELDS = '-affiliateLink'; // never expose raw link in lists; it is used via /go redirect

// GET /api/products
// query: q, category (slug or id), minPrice, maxPrice, rating, sort, page, limit, featured, admin
export const getProducts = asyncHandler(async (req, res) => {
  const {
    q, category, minPrice, maxPrice, rating, sort = 'newest', featured, brand,
  } = req.query;
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(60, Math.max(1, parseInt(req.query.limit, 10) || 20));
  const isAdmin = req.query.admin === 'true' && req.user?.role === 'admin';

  const filter = isAdmin ? {} : { isActive: true };
  if (q) {
    const rx = new RegExp(escapeRegex(q.trim()), 'i');
    filter.$or = [{ title: rx }, { brand: rx }, { tags: rx }, { shortDescription: rx }];
  }
  if (category) {
    const cat = mongoose.isValidObjectId(category)
      ? await Category.findById(category)
      : await Category.findOne({ slug: category });
    if (!cat) return res.json({ products: [], page, pages: 0, total: 0 });
    filter.category = cat._id;
  }
  if (brand) filter.brand = new RegExp(`^${escapeRegex(brand)}$`, 'i');
  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) filter.price.$gte = Number(minPrice);
    if (maxPrice) filter.price.$lte = Number(maxPrice);
  }
  if (rating) filter.rating = { $gte: Number(rating) };
  if (featured === 'true') filter.isFeatured = true;

  const sorts = {
    newest: { createdAt: -1 },
    'price-asc': { price: 1 },
    'price-desc': { price: -1 },
    rating: { rating: -1, numReviews: -1 },
    popular: { clicks: -1, views: -1 },
  };

  const [products, total] = await Promise.all([
    Product.find(filter)
      .select(isAdmin ? '' : PUBLIC_FIELDS)
      .populate('category', 'name slug')
      .sort(sorts[sort] || sorts.newest)
      .skip((page - 1) * limit)
      .limit(limit),
    Product.countDocuments(filter),
  ]);

  res.json({ products, page, pages: Math.ceil(total / limit), total });
});

// GET /api/products/slug/:slug
export const getProductBySlug = asyncHandler(async (req, res) => {
  const product = await Product.findOneAndUpdate(
    { slug: req.params.slug, isActive: true },
    { $inc: { views: 1 } },
    { new: true },
  ).select(PUBLIC_FIELDS).populate('category', 'name slug');
  if (!product) throw new ApiError(404, 'Product not found');

  const related = await Product.find({
    category: product.category._id, _id: { $ne: product._id }, isActive: true,
  }).select(PUBLIC_FIELDS).limit(6).sort({ rating: -1 });

  res.json({ product, related });
});

// GET /api/products/:id (admin: full product incl. affiliate link)
export const getProductById = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id).populate('category', 'name slug');
  if (!product) throw new ApiError(404, 'Product not found');
  res.json(product);
});

// GET /api/products/:id/go  -> counts click and redirects to Daraz affiliate link
export const goToDaraz = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndUpdate(req.params.id, { $inc: { clicks: 1 } }, { new: true })
    .select('affiliateLink');
  if (!product || !isUrl(product.affiliateLink)) throw new ApiError(404, 'Link not available');
  res.set('Cache-Control', 'no-store');
  res.set('Referrer-Policy', 'no-referrer-when-downgrade');
  res.redirect(302, product.affiliateLink);
});

const toArray = (v) => {
  if (Array.isArray(v)) return v.map((s) => (typeof s === 'string' ? s.trim() : s)).filter(Boolean);
  if (typeof v === 'string') return v.split('\n').map((s) => s.trim()).filter(Boolean);
  return [];
};

const buildData = (b) => {
  const fields = ['title', 'category', 'brand', 'price', 'originalPrice', 'shortDescription', 'description',
    'affiliateLink', 'isFeatured', 'isActive', 'inStock', 'freeDelivery', 'metaTitle', 'metaDescription'];
  const data = {};
  fields.forEach((k) => { if (b[k] !== undefined) data[k] = b[k]; });
  if (b.images !== undefined) data.images = toArray(b.images);
  if (b.highlights !== undefined) data.highlights = toArray(b.highlights);
  if (b.tags !== undefined) {
    data.tags = (Array.isArray(b.tags) ? b.tags : String(b.tags).split(','))
      .map((t) => t.trim().toLowerCase()).filter(Boolean);
  }
  if (b.specifications !== undefined) {
    data.specifications = (b.specifications || []).filter((s) => s && s.key && s.value);
  }
  return data;
};

const validate = async (data, isNew) => {
  if (isNew || data.affiliateLink !== undefined) {
    if (!isDarazUrl(data.affiliateLink || '')) {
      throw new ApiError(400, 'Please enter a valid Daraz affiliate link (e.g. https://s.daraz.pk/...)');
    }
  }
  if (data.category !== undefined && !(await Category.exists({ _id: data.category }))) {
    throw new ApiError(400, 'Please choose a valid category');
  }
  if (data.price !== undefined && (Number.isNaN(Number(data.price)) || Number(data.price) < 0)) {
    throw new ApiError(400, 'Price must be a positive number (PKR)');
  }
};

// POST /api/products (admin)
export const createProduct = asyncHandler(async (req, res) => {
  const data = buildData(req.body);
  await validate(data, true);
  data.slug = await uniqueSlug(Product, data.title || 'product');
  const product = await Product.create(data);
  res.status(201).json(product);
});

// PUT /api/products/:id (admin)
export const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw new ApiError(404, 'Product not found');
  const data = buildData(req.body);
  await validate(data, false);
  if (data.title && data.title !== product.title) data.slug = await uniqueSlug(Product, data.title, product._id);
  Object.assign(product, data);
  await product.save();
  res.json(product);
});

// DELETE /api/products/:id (admin)
export const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) throw new ApiError(404, 'Product not found');
  await Review.deleteMany({ product: product._id });
  res.json({ message: 'Product deleted' });
});
