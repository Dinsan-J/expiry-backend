const express = require('express');
const Batch = require('../models/Batch');
const Product = require('../models/Product');

const router = express.Router();

// Add a new batch
router.post('/', async (req, res) => {
  const { barcode, expiryDate, quantity, name, brand } = req.body;

  try {
    let product = await Product.findOne({ barcode });
    
    // If product doesn't exist, try to create it if name is provided
    if (!product) {
      if (name) {
        product = new Product({
          barcode,
          name,
          brand: brand || 'Unknown Brand',
        });
        await product.save();
      } else {
        return res.status(404).json({ message: 'Product not found. Please provide product name.' });
      }
    }

    const newBatch = new Batch({
      productId: product._id,
      expiryDate,
      quantity: quantity || 1,
    });

    await newBatch.save();
    res.status(201).json(newBatch);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Get all batches across all products, sorted by expiry date
router.get('/', async (req, res) => {
  try {
    const batches = await Batch.find().populate('productId').sort({ expiryDate: 1 });
    res.json(batches);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update batch quantity or expiry
router.patch('/:id', async (req, res) => {
  try {
    const batch = await Batch.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(batch);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Delete a batch
router.delete('/:id', async (req, res) => {
  try {
    await Batch.findByIdAndDelete(req.params.id);
    res.json({ message: 'Batch deleted' });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Get batches expiring within X days
router.get('/expiring/:days', async (req, res) => {
  const days = parseInt(req.params.days) || 3;
  const today = new Date();
  const futureDate = new Date();
  futureDate.setDate(today.getDate() + days);

  try {
    const batches = await Batch.find({
      expiryDate: { $gte: today, $lte: futureDate }
    }).populate('productId').sort({ expiryDate: 1 });

    res.json(batches);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
