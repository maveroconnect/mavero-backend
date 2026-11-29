const express = require('express');
const router = express.Router();
const User = require('../models/user.js');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

// Generate JWT
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE || '7d' });
};

// Generate a unique referral code: firstname (letters only, lowercase) + 4 random digits
const generateReferralCode = async (firstname) => {
  const base = (firstname || 'user')
    .toLowerCase()
    .replace(/[^a-z]/g, '')
    .slice(0, 10) || 'user';

  // Try up to 10 times to avoid collisions
  for (let i = 0; i < 10; i++) {
    const digits = Math.floor(1000 + Math.random() * 9000); // 1000–9999
    const code = `${base}${digits}`;
    const exists = await User.findOne({ referralCode: code });
    if (!exists) return code;
  }

  // Fallback with timestamp to guarantee uniqueness
  return `${base}${Date.now().toString().slice(-4)}`;
};

// @route   POST /signup
router.post('/', async (req, res) => {
  try {
    const {
      firstname,
      lastname,
      name, // keep backward compatibility
      email,
      phonenumber,
      password,
      confirmPassword,
      referralCode, // code entered by the new user (optional)
    } = req.body;

    // Resolve name from firstname/lastname or fallback to name
    const resolvedFirstname = (firstname || '').trim();
    const resolvedLastname = (lastname || '').trim();
    const fullName =
      `${resolvedFirstname} ${resolvedLastname}`.trim() || (name || '').trim();

    // Validate
    if (!fullName || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide name, email and password',
      });
    }

    if (confirmPassword !== undefined && password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'Passwords do not match',
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 8 characters',
      });
    }

    // Check if user exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({
        success: false,
        message: 'Email already registered',
      });
    }

    // Validate referral code (if provided)
    let referrer = null;
    if (referralCode && referralCode.trim()) {
      referrer = await User.findOne({ referralCode: referralCode.trim() });
      if (!referrer) {
        return res.status(400).json({
          success: false,
          message: 'Invalid referral code',
        });
      }
    }

    // Hash password manually before saving
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Generate unique referral code for the new user
    const newReferralCode = await generateReferralCode(
      resolvedFirstname || fullName
    );

    // Create user with hashed password + referral info
    const user = await User.create({
      name: fullName,
      firstname: resolvedFirstname || undefined,
      lastname: resolvedLastname || undefined,
      email,
      phonenumber: phonenumber || undefined,
      password: hashedPassword,
      referralCode: newReferralCode
    });

    // Credit the referrer with 200
    if (referrer) {
      referrer.balance = (referrer.balance || 0) + 200;
      await referrer.save();
    }

    // Generate token
    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      token: token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        referralCode: user.referralCode,
        balance: user.balance,
      },
    });
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server Error',
    });
  }
});

module.exports = router;