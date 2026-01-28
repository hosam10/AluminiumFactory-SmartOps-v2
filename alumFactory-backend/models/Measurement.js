const mongoose = require('mongoose');

const measurementSchema = new mongoose.Schema({
  productName: {
    type: String,
    required: [true, 'Product name is required'],
    trim: true,
  },
  width: {
    type: String,
    required: [true, 'Width is required'],
  },
  length: {
    type: String,
    required: [true, 'Length is required'],
  },
  orderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Order',
    required: [true, 'Order ID is required'],
  },
  price: {
    type: String,
    default: '0',
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model('Measurement', measurementSchema);

