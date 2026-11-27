const express = require('express');
const router = express.Router();
const User = require('../models/user.js');

// @route    POST /api/orders
// @desc     Create a new service order for a particular user
router.post('/', async (req, res) => {
  try {
    const { userId, type, description, location, estimate_price } = req.body;

    // Validate required fields
    if (!userId || !type || !description || !location || !estimate_price) {
      return res.status(400).json({ 
        success: false, 
        message: 'Please provide userId, type, description, location, and estimate_price' 
      });
    }

    // Find user by ID
    const user = await User.findById(userId);
    
    if (!user) {
      return res.status(404).json({ 
        success: false, 
        message: 'User not found' 
      });
    }

    // Build new order object
    const newOrder = {
      type,
      description,
      location,
      estimate_price,
      status: 'request'
    };

    // Push order to user's orders array and save
    user.orders.push(newOrder);
    await user.save();

    // Grab the newly created order (the last item in the orders array)
    const createdOrder = user.orders[user.orders.length - 1];

    res.status(201).json({
      success: true,
      message: 'Order created successfully',
      order: createdOrder,
      totalOrders: user.orders.length
    });
  } catch (error) {
    console.error('Create order error:', error);
    res.status(500).json({ 
      success: false, 
      message: error.message || 'Server Error' 
    });
  }
});

module.exports = router;