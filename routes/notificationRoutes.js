const express = require('express');
const router = express.Router();
const PushToken = require('../models/PushToken');

// Register a new push token
router.post('/register', async (req, res) => {
  try {
    const { token, deviceName } = req.body;
    
    if (!token) {
      return res.status(400).json({ message: 'Token is required' });
    }

    // Upsert the token (update existing or create new)
    const result = await PushToken.findOneAndUpdate(
      { token },
      { token, deviceName, createdAt: new Date() },
      { upsoccurs: true, new: true, upsert: true }
    );

    res.status(200).json({ message: 'Token registered successfully', result });
  } catch (error) {
    res.status(500).json({ message: 'Error registering token', error: error.message });
  }
});

module.exports = router;
