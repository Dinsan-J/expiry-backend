const express = require('express');
const axios = require('axios');
const Product = require('../models/Product');
const Batch = require('../models/Batch');

const router = express.Router();

// Get product details by barcode (checks DB then OpenFoodFacts API)
router.get('/:barcode', async (req, res) => {
  const { barcode } = req.params;

  try {
    let product = await Product.findOne({ barcode });

    if (!product) {
      // Fetch from OpenFoodFacts
      const offUrl = `https://world.openfoodfacts.org/api/v0/product/${barcode}.json`;
      const response = await axios.get(offUrl);

      if (response.data.status === 1) {
        const offProduct = response.data.product;
        product = new Product({
          barcode,
          name: offProduct.product_name || 'Unknown Product',
          brand: offProduct.brands || 'Unknown Brand',
          image: offProduct.image_url || null,
          category: offProduct.categories || 'Unknown',
        });
        await product.save();
      } else {
        return res.status(404).json({ message: 'Product not found in OpenFoodFacts' });
      }
    }

    // Get batches for this product
    const batches = await Batch.find({ productId: product._id }).sort({ expiryDate: 1 });

    res.json({ product, batches });
  } catch (error) {
    console.error('Error fetching product:', error.message);
    res.status(500).json({ message: 'Internal Server Error' });
  }
});

// Create or update product manually
router.post('/', async (req, res) => {
  const { barcode, name, brand, image, category } = req.body;

  try {
    let product = await Product.findOne({ barcode });

    if (product) {
      product.name = name || product.name;
      product.brand = brand || product.brand;
      product.image = image || product.image;
      product.category = category || product.category;
      await product.save();
    } else {
      product = new Product({ barcode, name, brand, image, category });
      await product.save();
    }

    res.status(201).json(product);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

module.exports = router;
