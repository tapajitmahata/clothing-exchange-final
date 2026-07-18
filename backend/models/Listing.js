const mongoose = require('mongoose');

const listingSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    clothingType: {
      type: String,
      required: true,
      enum: ['Topwear', 'Bottomwear', 'Outerwear', 'Ethnic Wear', 'Footwear', 'Accessories', 'Innerwear', 'Other'],
    },
    category: {
      type: String,
      required: true,
      enum: ['Men', 'Women', 'Kids', 'Unisex'],
    },
    brand: { type: String, trim: true, default: 'Unbranded' },
    gender: { type: String, enum: ['Male', 'Female', 'Unisex'], default: 'Unisex' },
    size: { type: String, required: true, enum: ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'Free Size', 'Other'] },
    color: { type: String, trim: true },
    material: { type: String, trim: true },
    condition: {
      type: String,
      required: true,
      enum: ['New with tags', 'Like New', 'Gently Used', 'Well Worn'],
    },
    description: { type: String, maxlength: 2000 },
    estimatedSwapValue: { type: Number, default: 0, min: 0 },
    images: [{ type: String }],
    availabilityStatus: {
      type: String,
      enum: ['Available', 'Pending Swap', 'Swapped', 'Unavailable'],
      default: 'Available',
      index: true,
    },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    city: { type: String, trim: true, index: true },
    state: { type: String, trim: true, index: true },
    location: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: { type: [Number], default: [0, 0] },
    },
    ageInMonths: { type: Number, default: 0 },
    views: { type: Number, default: 0 },
    isReported: { type: Boolean, default: false },
    isRemovedByAdmin: { type: Boolean, default: false },
  },
  { timestamps: true }
);

listingSchema.index({ location: '2dsphere' });
listingSchema.index({ title: 'text', brand: 'text', description: 'text' });

module.exports = mongoose.model('Listing', listingSchema);
