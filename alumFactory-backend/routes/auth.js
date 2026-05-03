const express = require('express');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const generateToken = require('../utils/generateToken');
const { protect } = require('../middleware/auth');

const router = express.Router();

// @route   POST /api/auth/signup
// @desc    Register a new user
// @access  Public
router.post('/signup', [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Please provide a valid email'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('factoryName').optional().trim(),
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array(),
      });
    }

    const { name, email, password, factoryName } = req.body;

    // Check if user already exists
    const existingUser = await User.findByEmail(email);
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User already exists with this email',
      });
    }

    // Create user
    const user = await User.create(name, email, password, factoryName || null);

    // Generate token
    const token = generateToken(user.user_id);

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: {
        user: {
          id: user.user_id,
          name: user.full_name,
          factoryName: user.factory_name,
          email: user.email,
          role: user.role || 'user',
        },
        token,
      },
    });
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during registration',
    });
  }
});

// @route   POST /api/auth/login
// @desc    Login user – בודק אימייל וסיסמה מול טבלת users ב-Database
// @access  Public
router.post('/login', [
  body('email').isEmail().withMessage('Please provide a valid email'),
  body('password').notEmpty().withMessage('Password is required'),
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array(),
      });
    }

    const { email, password } = req.body;

    console.log('=== Login Attempt (checking against DB) ===');
    console.log('Email:', email);
    console.log('Password provided:', password ? 'Yes (length: ' + password.length + ')' : 'No');

    // 1) שליפת המשתמש מטבלת users ב-Database לפי אימייל
    const user = await User.findByEmail(email);
    if (!user) {
      console.log('❌ Login failed: User not found for email:', email);
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    console.log('✅ User found:', {
      user_id: user.user_id,
      email: user.email,
      full_name: user.full_name,
      has_password_hash: !!user.password_hash,
      password_hash_length: user.password_hash ? user.password_hash.length : 0,
    });

    // Check if password_hash exists
    if (!user.password_hash) {
      console.error('❌ Login error: User found but password_hash is missing');
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    // Validate password hash format (should be bcrypt: 60 chars, starts with $2)
    if (user.password_hash.length !== 60 || !user.password_hash.startsWith('$2')) {
      console.error('❌ Invalid password hash format detected!');
      console.error('Hash length:', user.password_hash.length, '(expected 60)');
      console.error('Hash starts with $2:', user.password_hash.startsWith('$2'));
      console.error('This user needs to reset their password.');
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    // 2) בדיקת סיסמה מול ה-password_hash ששמור ב-Database (bcrypt)
    console.log('Comparing password against DB hash...');
    const isPasswordMatch = await User.comparePassword(password, user.password_hash);
    console.log('Password match result:', isPasswordMatch);
    
    if (!isPasswordMatch) {
      console.log('❌ Login failed: Password mismatch for email:', email);
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    // 3) Check is_active: 0 = blocked, cannot login
    const isActive = user.is_active !== undefined ? Number(user.is_active) : 1;
    if (isActive === 0) {
      console.log('❌ Login blocked: User is_active = 0 for email:', email);
      return res.status(403).json({
        success: false,
        message: 'Account is disabled. Contact administrator.',
      });
    }

    console.log('✅ Password verified successfully');

    // Generate token
    let token;
    try {
      token = generateToken(user.user_id);
      console.log('✅ JWT token generated successfully');
    } catch (tokenError) {
      console.error('❌ Token generation failed:', tokenError.message);
      return res.status(500).json({
        success: false,
        message: 'Server error during login: Token generation failed',
        error: process.env.NODE_ENV === 'development' ? tokenError.message : undefined,
      });
    }

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        user: {
          id: user.user_id,
          name: user.full_name,
          factoryName: user.factory_name,
          email: user.email,
          role: user.role || 'user',
        },
        token,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during login',
    });
  }
});

// @route   GET /api/auth/me
// @desc    Get current user
// @access  Private
router.get('/me', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    res.json({
      success: true,
      data: {
        user: {
          id: user.user_id,
          name: user.full_name,
          factoryName: user.factory_name,
          email: user.email,
          role: user.role || 'user',
        },
      },
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

module.exports = router;
