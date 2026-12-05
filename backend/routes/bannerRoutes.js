import { Router } from 'express';
import { getBanners, createBanner, updateBanner, deleteBanner } from '../controllers/bannerController.js';
import { protect, adminOnly } from '../middleware/auth.js';

const r = Router();
r.get('/', getBanners);
r.post('/', protect, adminOnly, createBanner);
r.put('/:id', protect, adminOnly, updateBanner);
r.delete('/:id', protect, adminOnly, deleteBanner);
export default r;
