import mongoose from 'mongoose';
import Review from '../models/Review.js';
import Product from '../models/Product.js';
import asyncHandler from '../utils/asyncHandler.js';
import { ApiError } from '../middleware/error.js';

// GET /api/reviews/product/:productId?page=&sort=
export const getProductReviews = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = 10;
  const sort = req.query.sort === 'rating' ? { rating: -1, createdAt: -1 } : { createdAt: -1 };
  const filter = { product: req.params.productId };

  const [reviews, total, dist] = await Promise.all([
    Review.find(filter).sort(sort).skip((page - 1) * limit).limit(limit),
    Review.countDocuments(filter),
    Review.aggregate([
      { $match: { product: new mongoose.Types.ObjectId(req.params.productId) } },
      { $group: { _id: '$rating', count: { $sum: 1 } } },
    ]),
  ]);
  const distribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  dist.forEach((d) => { distribution[d._id] = d.count; });
  res.json({ reviews, total, page, pages: Math.ceil(total / limit), distribution });
});

// POST /api/reviews/product/:productId (logged-in users)
export const addReview = asyncHandler(async (req, res) => {
  const { rating, title = '', comment = '' } = req.body;
  const r = Number(rating);
  if (!r || r < 1 || r > 5) throw new ApiError(400, 'Please select a rating from 1 to 5 stars');
  if (comment.trim().length < 5) throw new ApiError(400, 'Please write at least a few words in your review');

  const product = await Product.findById(req.params.productId);
  if (!product) throw new ApiError(404, 'Product not found');
  if (await Review.exists({ product: product._id, user: req.user._id })) {
    throw new ApiError(409, 'You have already reviewed this product');
  }
  const review = await Review.create({
    product: product._id, user: req.user._id, name: req.user.name, rating: r, title: title.trim(), comment: comment.trim(),
  });
  await Review.recalculate(product._id);
  res.status(201).json(review);
});

// DELETE /api/reviews/:id (owner or admin)
export const deleteReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) throw new ApiError(404, 'Review not found');
  if (review.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    throw new ApiError(403, 'You can only delete your own review');
  }
  await review.deleteOne();
  await Review.recalculate(review.product);
  res.json({ message: 'Review deleted' });
});

// GET /api/reviews (admin) - all reviews
export const getAllReviews = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = 20;
  const [reviews, total] = await Promise.all([
    Review.find().populate('product', 'title slug').sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    Review.countDocuments(),
  ]);
  res.json({ reviews, total, page, pages: Math.ceil(total / limit) });
});
