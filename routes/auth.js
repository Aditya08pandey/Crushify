const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Socialiser = require('../models/Socialiser');
const Dating = require('../models/Dating');

// Helper function to get the appropriate model
const getUserModel = (userType) => {
  return userType === 'socialiser' ? Socialiser : Dating;
};

// Register
router.post('/register', async (req, res) => {
  try {
    const { email, password, userType, firstName, lastName } = req.body;

    if (!userType || !['socialiser', 'dating'].includes(userType)) {
      return res.status(400).json({ message: 'Invalid user type' });
    }

    if (!firstName || !lastName) {
      return res.status(400).json({ message: 'First name and last name are required' });
    }

    const UserModel = getUserModel(userType);

    // Check if user exists in the appropriate collection
    const existingUser = await UserModel.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const user = new UserModel({
      firstName,
      lastName,
      email,
      password: hashedPassword,
    });

    await user.save();

    // Generate token with userType included
    const token = jwt.sign(
      { userId: user._id, userType: userType },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '7d' }
    );

    res.status(201).json({
      message: 'User created successfully',
      token,
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        userType: userType,
        profileCompleted: user.profileCompleted,
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password, userType } = req.body;

    if (!userType || !['socialiser', 'dating'].includes(userType)) {
      return res.status(400).json({ message: 'Invalid user type' });
    }

    const UserModel = getUserModel(userType);

    // Find user in the appropriate collection
    const user = await UserModel.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    // Check password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    // Generate token with userType included
    const token = jwt.sign(
      { userId: user._id, userType: userType },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '7d' }
    );

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        userType: userType,
        profileCompleted: user.profileCompleted,
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;


