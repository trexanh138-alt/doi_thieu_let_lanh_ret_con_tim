const mongoose = require('mongoose');

const addressSchema = new mongoose.Schema({
  label: { type: String, required: true }, // Nhà riêng, Văn phòng
  recipientName: { type: String, required: true },
  phone: { type: String, required: true },
  fullAddress: { type: String, required: true },
  isDefault: { type: Boolean, default: false },
});

const userSchema = new mongoose.Schema(
  {
    name: { type: String, default: 'Khách hàng Lớp' },
    phone: { type: String, required: true, unique: true, trim: true },
    addresses: [addressSchema],
    favoriteProducts: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }],
    favoriteColors: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Color' }],
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);