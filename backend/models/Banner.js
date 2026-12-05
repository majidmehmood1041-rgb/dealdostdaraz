import mongoose from 'mongoose';

const bannerSchema = new mongoose.Schema(
  {
    title: { type: String, trim: true, default: '' },
    subtitle: { type: String, trim: true, default: '' },
    image: { type: String, required: [true, 'Banner image is required'] },
    link: { type: String, trim: true, default: '' },
    buttonText: { type: String, trim: true, default: 'Shop Now' },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

export default mongoose.model('Banner', bannerSchema);
