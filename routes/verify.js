const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const User = require('../models/user.js');

// @route   POST /verify-reset-code
// @desc    Verify the 4-digit code the user received by email
router.post('/', async (req, res) => {
  try {
    const { email, code } = req.body;

    if (!email || !code) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and code',
      });
    }

    if (!/^\d{4}$/.test(code.toString())) {
      return res.status(400).json({
        success: false,
        message: 'Code must be 4 digits',
      });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'No account found with that email',
      });
    }

    if (!user.resetCode || !user.resetCodeExpires) {
      return res.status(400).json({
        success: false,
        message: 'No reset code was requested. Please request a new one.',
      });
    }

    // Check expiry
    if (Date.now() > new Date(user.resetCodeExpires).getTime()) {
      user.resetCode = undefined;
      user.resetCodeExpires = undefined;
      user.resetCodeVerified = false;
      await user.save();

      return res.status(400).json({
        success: false,
        message: 'Reset code has expired. Please request a new one.',
      });
    }

    // Compare hashed code
    const hashedInput = crypto
      .createHash('sha256')
      .update(code.toString())
      .digest('hex');

    if (hashedInput !== user.resetCode) {
      return res.status(400).json({
        success: false,
        message: 'Invalid reset code',
      });
    }

    // Mark as verified — reset endpoint will require this
    user.resetCodeVerified = true;
    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Code verified successfully',
    });
  } catch (error) {
    console.error('Verify reset code error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server Error',
    });
  }
});

module.exports = router;