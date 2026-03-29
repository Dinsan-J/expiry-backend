const mongoose = require('mongoose');

const BatchSchema = new mongoose.Schema({
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true,
  },
  expiryDate: {
    type: Date,
    required: true,
  },
  quantity: {
    type: Number,
    required: true,
    default: 1,
  },
  addedDate: {
    type: Date,
    default: Date.now,
  },
  status: {
    type: String,
    enum: ['safe', 'near-expiry', 'expired'],
    default: 'safe',
  }
}, { timestamps: true });

module.exports = mongoose.model('Batch', BatchSchema);
