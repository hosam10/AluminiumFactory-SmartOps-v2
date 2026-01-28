const mongoose = require('mongoose');

const customFormulaSchema = new mongoose.Schema({
  id: String,
  label: String,
  formula: String,
}, { _id: false });

const productSchema = new mongoose.Schema({
  productNum: {
    type: String,
    required: [true, 'Product number is required'],
    trim: true,
  },
  productName: {
    type: String,
    required: [true, 'Product name is required'],
    trim: true,
  },
  price: {
    type: String,
    required: [true, 'Price is required'],
  },
  productType: {
    type: String,
    trim: true,
  },
  customFormulas: [customFormulaSchema],
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model('Product', productSchema);

