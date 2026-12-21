const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
  productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
  productName: { type: String, required: true },
  colorName: { type: String, default: '' },
  colorCode: { type: String, default: '' },
  volumeLiters: { type: Number, required: true },
  quantity: { type: Number, required: true, min: 1 },
  unitPrice: { type: Number, required: true, min: 0 },
});

const orderSchema = new mongoose.Schema(
  {
    orderCode: { type: String, required: true, unique: true }, // vd: #LOP-0821
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    items: [orderItemSchema],
    shippingAddress: {
      recipientName: { type: String, required: true },
      phone: { type: String, required: true },
      fullAddress: { type: String, required: true },
    },
    shippingMethod: { type: String, default: 'Giao tiêu chuẩn' },
    shippingFee: { type: Number, default: 25000 },
    paymentMethod: {
      type: String,
      enum: ['cod', 'bank_transfer'],
      default: 'cod',
    },
    totalAmount: { type: Number, required: true },
    status: {
      type: String,
      enum: ['confirmed', 'preparing', 'shipping', 'delivered', 'cancelled'],
      default: 'confirmed',
    },
    estimatedDelivery: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Order', orderSchema);