const express = require('express');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const { protect, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// All admin routes require auth + admin role
router.use(protect);
router.use(requireAdmin);

// @route   POST /api/admin/users
// @desc    Create a new user (e.g. Staff) – admin only
// @access  Admin only
router.post('/users', [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Valid email required').trim(),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('factoryName').optional().trim(),
  body('role').optional().trim().isIn(['Admin', 'Staff', 'admin', 'staff', 'user']).withMessage('role must be Admin or Staff'),
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      const firstMsg = errors.array()[0]?.msg || 'Validation failed';
      return res.status(400).json({
        success: false,
        message: firstMsg,
        errors: errors.array(),
      });
    }
    const { name, email, password, factoryName, role: rawRole } = req.body;
    const emailNorm = String(email || '').trim().toLowerCase();
    const role = (rawRole && String(rawRole).trim()) ? (String(rawRole).trim().toLowerCase() === 'admin' ? 'Admin' : 'Staff') : 'Staff';

    const existing = await User.findByEmail(emailNorm);
    if (existing) {
      return res.status(400).json({
        success: false,
        message: 'User with this email already exists',
      });
    }

    const user = await User.create(name, emailNorm, password, factoryName || null, role);
    res.status(201).json({
      success: true,
      message: 'User created',
      data: {
        user: {
          id: user.user_id,
          full_name: user.full_name,
          factory_name: user.factory_name || '',
          email: user.email,
          role: role,
          is_active: true,
        },
      },
    });
  } catch (error) {
    console.error('Admin create user error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

// @route   GET /api/admin/users
// @desc    List all users (for admin panel)
// @access  Admin only
router.get('/users', async (req, res) => {
  try {
    const users = await User.getAll();
    res.json({
      success: true,
      data: {
        users: users.map((u) => {
          const r = (u.role || 'user').toString().toLowerCase();
          return {
            id: u.user_id,
            full_name: u.full_name,
            factory_name: u.factory_name || '',
            email: u.email,
            role: r === 'admin' ? 'Admin' : (u.role || 'user'),
            is_active: Number(u.is_active) === 1,
            created_at: u.created_at,
          };
        }),
      },
    });
  } catch (error) {
    console.error('Admin list users error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

// @route   PATCH /api/admin/users/:id
// @desc    Set user is_active (0 or 1)
// @access  Admin only
router.patch('/users/:id', async (req, res) => {
  try {
    const userId = parseInt(req.params.id, 10);
    if (isNaN(userId)) {
      return res.status(400).json({ success: false, message: 'Invalid user ID' });
    }
    const isActive = req.body.is_active;
    if (typeof isActive !== 'boolean' && isActive !== 0 && isActive !== 1) {
      return res.status(400).json({ success: false, message: 'is_active must be 0, 1, or boolean' });
    }
    const ok = await User.updateActive(userId, !!isActive || isActive === 1);
    if (!ok) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    res.json({
      success: true,
      data: { id: userId, is_active: isActive ? 1 : 0 },
    });
  } catch (error) {
    console.error('Admin update user error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

// @route   PATCH /api/admin/users/:id/role
// @desc    Set user role (Admin, Staff, user)
// @access  Admin only
router.patch('/users/:id/role', async (req, res) => {
  try {
    const userId = parseInt(req.params.id, 10);
    if (isNaN(userId)) {
      return res.status(400).json({ success: false, message: 'Invalid user ID' });
    }
    const role = req.body.role;
    if (role === undefined || role === null || String(role).trim() === '') {
      return res.status(400).json({ success: false, message: 'role is required' });
    }
    const ok = await User.updateRole(userId, String(role).trim());
    if (!ok) {
      return res.status(400).json({
        success: false,
        message: 'role must be one of: Admin, Staff, user',
      });
    }
    const displayRole = String(role).trim().toLowerCase() === 'admin' ? 'Admin' : String(role).trim();
    res.json({
      success: true,
      data: { id: userId, role: displayRole },
    });
  } catch (error) {
    console.error('Admin update role error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

module.exports = router;
