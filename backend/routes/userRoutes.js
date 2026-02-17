const express = require('express');
const router = express.Router();
const {
  registerAdmin,
  loginAdmin,
  getAdminProfile,
  updateAdminProfile
} = require('../controller/adminController');
const { protect } = require('../middleware/authMiddleware');

/**
 * Authentication Routes
 * Handles user registration, login, and profile management
 */

// @route   POST /api/auth/register
// @desc    Register a new user
// @access  Public
router.post('/register', registerAdmin);

// @route   POST /api/auth/login
// @desc    Login user and get token
// @access  Public
router.post('/login', loginAdmin);

// @route   GET /api/auth/profile
// @desc    Get current user profile
// @access  Private
router.get('/profile', protect, getAdminProfile);

// @route   PUT /api/auth/profile
// @desc    Update user profile
// @access  Private
router.put('/profile', protect, updateAdminProfile);

module.exports = router;
