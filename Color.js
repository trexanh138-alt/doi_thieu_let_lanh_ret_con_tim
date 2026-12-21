const mongoose = require('mongoose');

const colorSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, trim: true }, // vd: L01
    name: { type: String, required: true, trim: true }, // vd: Cát Mịn
    hex: { type: String, required: true, trim: true }, // vd: #D8CFC2
    group: {
      type: String,
      enum: ['trung-tinh', 'xanh-diu', 'tong-am'],
      default: 'trung-tinh',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Color', colorSchema);