const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const User = require('../models/user.js');
const sendEmail = require('../utils/sendEmail'); // adjust path to your mailer

// @route   POST /forget-password
// @desc    Receive email, generate 4-digit code, send it via email
router.post('/', async (req, res) => {
  try {
    const { email } = req.body;

    if (!email || !email.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Please provide your email address',
      });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'No account found with that email',
      });
    }

    // Generate 4-digit code
    const resetCode = Math.floor(1000 + Math.random() * 9000).toString();

    // Hash the code before storing (never store plain codes)
    const hashedCode = crypto
      .createHash('sha256')
      .update(resetCode)
      .digest('hex');

    // Save hashed code + expiry (10 minutes)
    user.resetCode = hashedCode;
    user.resetCodeExpires = Date.now() + 10 * 60 * 1000;
    user.resetCodeVerified = false;
    await user.save();

    // Send email with the plain code
    try {
      await sendEmail({
        to: user.email,
        subject: 'Your password reset code',
        text: `Your password reset code is ${resetCode}. It expires in 10 minutes.`,
        html: `
          <div style="font-family: Arial, sans-serif; padding: 20px;">
            <h2>Password Reset</h2>
            <p>Your password reset code is:</p>
            <h1 style="letter-spacing: 6px; color: #2870EF;">${resetCode}</h1>
            <p>This code expires in <strong>10 minutes</strong>.</p>
            <p>If you didn't request this, you can safely ignore this email.</p>
          </div>
        `,
      });
    } catch (mailErr) {
      console.error('Email send error:', mailErr);
      // Roll back the code so the user can retry
      user.resetCode = undefined;
      user.resetCodeExpires = undefined;
      await user.save();

      return res.status(500).json({
        success: false,
        message: 'Could not send reset email. Please try again later.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Reset code sent to your email',
    });
  } catch (error) {
    console.error('Forget password error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server Error',
    });
  }
});

module.exports = router;