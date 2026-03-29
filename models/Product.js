const mongoose = require('mongoose');

const ProductSchema = new mongoose.Schema({
  barcode: {
    type: String,
    required: true,
    unique: true,
    index: true,
  },
  name: {
    type: String,
    required: true,
  },
  brand: {
    type: String,
  },
  image: {
    type: String,
  },
  category: {
    type: String,
  },
}, { timestamps: true });

module.exports = mongoose.model('Product', ProductSchema);
