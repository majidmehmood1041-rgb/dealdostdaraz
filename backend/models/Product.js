import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, 'Product title is required'], trim: true, maxlength: 200 },
    slug: { type: String, unique: true, index: true },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: [true, 'Category is required'] },
    brand: { type: String, trim: true, default: 'No Brand' },
    price: { type: Number, required: [true, 'Price (PKR) is required'], min: 0 },
    originalPrice: { type: Number, min: 0, default: 0 },
    images: {
      type: [String],
      validate: { validator: (v) => v.length > 0, message: 'At least one image is required' },
    },
    shortDescription: { type: String, trim: true, maxlength: 300, default: '' },
    description: { type: String, default: '' },
    highlights: [{ type: String, trim: true }],
    specifications: [{ key: { type: String, trim: true }, value: { type: String, trim: true } }],
    affiliateLink: { type: String, required: [true, 'Daraz affiliate link is required'], trim: true },
    tags: [{ type: String, trim: true, lowercase: true }],
    isFeatured: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    inStock: { type: Boolean, default: true },
    freeDelivery: { type: Boolean, default: false },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    numReviews: { type: Number, default: 0 },
    clicks: { type: Number, default: 0 },
    views: { type: Number, default: 0 },
    metaTitle: { type: String, trim: true, default: '' },
    metaDescription: { type: String, trim: true, default: '' },
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } },
);

productSchema.virtual('discount').get(function discount() {
  if (!this.originalPrice || this.originalPrice <= this.price) return 0;
  return Math.round(((this.originalPrice - this.price) / this.originalPrice) * 100);
});

productSchema.index({ title: 'text', brand: 'text', tags: 'text', shortDescription: 'text' });
productSchema.index({ category: 1, isActive: 1, createdAt: -1 });

export default mongoose.model('Product', productSchema);
