import { Router } from 'express';
import { getProductReviews, addReview, deleteReview, getAllReviews } from '../controllers/reviewController.js';
import { protect, adminOnly } from '../middleware/auth.js';

const r = Router();
r.get('/', protect, adminOnly, getAllReviews);
r.get('/product/:productId', getProductReviews);
r.post('/product/:productId', protect, addReview);
r.delete('/:id', protect, deleteReview);
export default r;
