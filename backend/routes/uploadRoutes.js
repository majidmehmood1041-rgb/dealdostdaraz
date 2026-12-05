import { Router } from 'express';
import upload from '../middleware/upload.js';
import { protect, adminOnly } from '../middleware/auth.js';
import { ApiError } from '../middleware/error.js';

const r = Router();
// POST /api/upload  (form-data field "image") -> { url }
r.post('/', protect, adminOnly, upload.single('image'), (req, res, next) => {
  if (!req.file) return next(new ApiError(400, 'No image uploaded'));
  const url = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
  res.status(201).json({ url });
});
export default r;
