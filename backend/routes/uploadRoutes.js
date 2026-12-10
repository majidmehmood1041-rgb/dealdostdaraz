// import { Router } from 'express';
// import upload from '../middleware/upload.js';
// import { protect, adminOnly } from '../middleware/auth.js';
// import { ApiError } from '../middleware/error.js';

// const r = Router();
// // POST /api/upload  (form-data field "image") -> { url }
// r.post('/', protect, adminOnly, upload.single('image'), (req, res, next) => {
//   if (!req.file) return next(new ApiError(400, 'No image uploaded'));
//   const url = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
//   res.status(201).json({ url });
// });
// export default r;



import { Router } from 'express';
import ImageKit from 'imagekit';

import upload from '../middleware/upload.js';
import { protect, adminOnly } from '../middleware/auth.js';
import { ApiError } from '../middleware/error.js';

const r = Router();

// Initialize ImageKit
const imagekit = new ImageKit({
  publicKey: process.env.IMAGEKIT_PUBLIC_KEY,
  privateKey: process.env.IMAGEKIT_PRIVATE_KEY,
  urlEndpoint: process.env.IMAGEKIT_URL_ENDPOINT
});

// POST /api/upload
// Form-data field: image
r.post(
  '/',
  protect,
  adminOnly,
  upload.single('image'),
  async (req, res, next) => {
    try {
      if (!req.file) {
        throw new ApiError(400, 'No image uploaded');
      }

      // Create a safe, unique filename
      const extension = req.file.originalname
        .split('.')
        .pop()
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '');

      const fileName = `product-${Date.now()}.${extension}`;

      // Upload image to ImageKit
      const result = await imagekit.upload({
        file: req.file.buffer.toString('base64'),
        fileName,
        folder: '/dealdost/products',
        useUniqueFileName: true,
        tags: ['dealdost', 'product']
      });

      // Return hosted image URL
      res.status(201).json({
        url: result.url,
        fileId: result.fileId,
        name: result.name
      });

    } catch (error) {
      next(error);
    }
  }
);

export default r;

