import { Router } from 'express';
import { register, login, me, updateProfile, changePassword, toggleWishlist } from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';

const r = Router();
r.post('/register', register);
r.post('/login', login);
r.get('/me', protect, me);
r.put('/profile', protect, updateProfile);
r.put('/password', protect, changePassword);
r.post('/wishlist/:productId', protect, toggleWishlist);
export default r;
