const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  orderName: {
    type: String,
    required: [true, 'Order name is required'],
    trim: true,
  },
  date: {
    type: String,
    required: [true, 'Date is required'],
  },
  price: {
    type: String,
    default: '0',
  },
  status: {
    type: String,
    default: 'Pending',
  },
  customerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Customer',
    required: [true, 'Customer ID is required'],
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model('Order', orderSchema);

