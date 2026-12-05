// backend/routes/auth.js
const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// Helper function to create JWT token
const generateToken = (userId) => {
  return jwt.sign(
    { userId },
    process.env.JWT_SECRET || 'your-secret-key',
    { expiresIn: '7d' }
  );
};

// SIGNUP
router.post('/signup', async (req, res) => {
  try {
    const { rollNo, name, password, email } = req.body;

    // Validation
    if (!rollNo || !name || !password) {
      return res.status(400).json({ error: 'Roll number, name, and password are required' });
    }

    // Check if user exists
    const existingUser = await User.findOne({ rollNo });
    if (existingUser) {
      return res.status(409).json({ error: 'Roll number already exists' });
    }

    // Create user
    const user = new User({ rollNo, name, email, password });
    await user.save();

    // Generate token
    const token = generateToken(user._id);

    res.status(201).json({
      message: 'User created successfully',
      token,
      user: user.toJSON()
    });
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({ error: error.message || 'Signup failed' });
  }
});

// LOGIN
router.post('/login', async (req, res) => {
  try {
    const { rollNo, password } = req.body;

    // Validation
    if (!rollNo || !password) {
      return res.status(400).json({ error: 'Roll number and password are required' });
    }

    // Find user and include password field
    const user = await User.findOne({ rollNo }).select('+password');
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Check password
    const isValidPassword = await user.comparePassword(password);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Update last login
    user.lastLogin = new Date();
    await user.save();

    // Generate token
    const token = generateToken(user._id);

    res.json({
      message: 'Login successful',
      token,
      user: user.toJSON()
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: error.message || 'Login failed' });
  }
});

// GET CURRENT USER
router.get('/me', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    res.json(user.toJSON());
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch user' });
  }
});

// VERIFY TOKEN
router.post('/verify', authMiddleware, (req, res) => {
  res.json({ valid: true, userId: req.userId });
});

module.exports = router;
