import { Router } from 'express';
import {
  getProducts, getProductBySlug, getProductById, goToDaraz, createProduct, updateProduct, deleteProduct,
} from '../controllers/productController.js';
import { protect, adminOnly, optionalAuth } from '../middleware/auth.js';

const r = Router();
r.get('/', optionalAuth, getProducts);
r.get('/slug/:slug', getProductBySlug);
r.get('/:id/go', goToDaraz);
r.get('/:id', protect, adminOnly, getProductById);
r.post('/', protect, adminOnly, createProduct);
r.put('/:id', protect, adminOnly, updateProduct);
r.delete('/:id', protect, adminOnly, deleteProduct);
export default r;
