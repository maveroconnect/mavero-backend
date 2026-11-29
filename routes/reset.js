const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const User = require('../models/user.js');

// @route   POST /reset-password
// @desc    Set a new password (requires a previously verified code)
router.post('/', async (req, res) => {
  try {
    const { email, password, confirmPassword } = req.body;

    if (!email || !password || !confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email, password and confirm password',
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 8 characters',
      });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'Passwords do not match',
      });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'No account found with that email',
      });
    }

    // Must have a verified, unexpired code
    if (!user.resetCodeVerified) {
      return res.status(400).json({
        success: false,
        message: 'Please verify your reset code first',
      });
    }

    if (!user.resetCodeExpires || Date.now() > new Date(user.resetCodeExpires).getTime()) {
      user.resetCode = undefined;
      user.resetCodeExpires = undefined;
      user.resetCodeVerified = false;
      await user.save();

      return res.status(400).json({
        success: false,
        message: 'Reset session has expired. Please start over.',
      });
    }

    // Hash new password
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(password, salt);

    // Clear reset fields
    user.resetCode = undefined;
    user.resetCodeExpires = undefined;
    user.resetCodeVerified = false;

    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Password reset successful. You can now log in.',
    });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server Error',
    });
  }
});

module.exports = router;