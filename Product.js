const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    lineCode: { type: String, required: true, trim: true }, // vd: MỘC / MATT, HIÊN / SHIELD
    category: {
      type: String,
      enum: ['noi-that', 'ngoai-that', 'son-lot'],
      required: true,
    },
    description: { type: String, default: '' },
    basePrice: { type: Number, required: true, min: 0 },
    volumes: [{ type: Number }], // vd: [1, 5, 15] (Lít)
    coveragePerLiter: { type: Number, default: 10 }, // m2 / L / lớp
    recommendedCoats: { type: Number, default: 2 },
    rating: { type: Number, default: 4.8 },
    reviewCount: { type: Number, default: 0 },
    isFeatured: { type: Boolean, default: false },
    imageUrl: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Product', productSchema);