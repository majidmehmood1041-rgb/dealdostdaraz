import Banner from '../models/Banner.js';
import asyncHandler from '../utils/asyncHandler.js';
import { ApiError } from '../middleware/error.js';

const pick = (b) => {
  const out = {};
  ['title', 'subtitle', 'image', 'link', 'buttonText', 'order', 'isActive'].forEach((k) => {
    if (b[k] !== undefined) out[k] = b[k];
  });
  return out;
};

export const getBanners = asyncHandler(async (req, res) => {
  const filter = req.query.all === 'true' ? {} : { isActive: true };
  res.json(await Banner.find(filter).sort({ order: 1, createdAt: -1 }));
});

export const createBanner = asyncHandler(async (req, res) => {
  res.status(201).json(await Banner.create(pick(req.body)));
});

export const updateBanner = asyncHandler(async (req, res) => {
  const banner = await Banner.findByIdAndUpdate(req.params.id, pick(req.body), { new: true, runValidators: true });
  if (!banner) throw new ApiError(404, 'Banner not found');
  res.json(banner);
});

export const deleteBanner = asyncHandler(async (req, res) => {
  const banner = await Banner.findByIdAndDelete(req.params.id);
  if (!banner) throw new ApiError(404, 'Banner not found');
  res.json({ message: 'Banner deleted' });
});
