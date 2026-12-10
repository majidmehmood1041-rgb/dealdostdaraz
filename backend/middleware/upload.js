

import multer from 'multer';

// Store uploaded files in temporary memory,
// not in the Vercel filesystem.
const storage = multer.memoryStorage();

// Allow only supported image formats.
const fileFilter = (req, file, cb) => {
  const allowedTypes = [
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/gif',
    'image/avif'
  ];

  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Only JPG, PNG, WEBP, GIF and AVIF images are allowed'));
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 3 * 1024 * 1024
  }
});

export default upload;




// import multer from 'multer';
// import path from 'path';
// import crypto from 'crypto';
// import { fileURLToPath } from 'url';

// const __dirname = path.dirname(fileURLToPath(import.meta.url));

// const storage = multer.diskStorage({
//   destination: (req, file, cb) => cb(null, path.join(__dirname, '../uploads')),
//   filename: (req, file, cb) => {
//     const ext = path.extname(file.originalname).toLowerCase();
//     cb(null, `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`);
//   },
// });

// const fileFilter = (req, file, cb) => {
//   const ok = /^image\/(jpe?g|png|webp|gif|avif)$/.test(file.mimetype);
//   cb(ok ? null : new Error('Only image files (jpg, png, webp, gif, avif) are allowed'), ok);
// };

// export default multer({ storage, fileFilter, limits: { fileSize: 3 * 1024 * 1024 } });
