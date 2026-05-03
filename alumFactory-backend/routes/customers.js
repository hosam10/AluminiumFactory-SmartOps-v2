const express = require('express');
const { body, validationResult } = require('express-validator');
const pool = require('../config/database');
const { protect } = require('../middleware/auth');

const router = express.Router();

// All routes require authentication
router.use(protect);

const userId = (req) => req.user?.id ?? req.user?.user_id;
// כל חשבון (כולל סגל Staff) רואה ויוצר רק לקוחות משלו (user_id).

// @route   GET /api/customers
// @desc    Get all customers for the logged-in user (Staff/Admin/user – each has own list)
// @access  Private
router.get('/', async (req, res) => {
  try {
    const uid = userId(req);
    const [rows] = await pool.query(
      'SELECT * FROM customers WHERE user_id = ? ORDER BY created_at DESC',
      [uid]
    );
    
    // Map database fields to frontend format
    const customers = rows.map(customer => ({
      id: customer.customer_id.toString(),
      name: customer.name,
      phone: customer.phone,
      address: customer.address,
      availability: customer.availability === 'Available' ? 'Available' : 'Disable',
    }));

    res.json({
      success: true,
      count: customers.length,
      data: customers,
    });
  } catch (error) {
    console.error('Get customers error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

// @route   GET /api/customers/:id
// @desc    Get single customer (only if belongs to current user)
// @access  Private
router.get('/:id', async (req, res) => {
  try {
    const uid = userId(req);
    const [rows] = await pool.query(
      'SELECT * FROM customers WHERE customer_id = ? AND user_id = ?',
      [req.params.id, uid]
    );
    
    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Customer not found',
      });
    }

    const customer = rows[0];
    res.json({
      success: true,
      data: {
        id: customer.customer_id.toString(),
        name: customer.name,
        phone: customer.phone,
        address: customer.address,
        availability: customer.availability === 'Available' ? 'Available' : 'Disable',
      },
    });
  } catch (error) {
    console.error('Get customer error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

// @route   POST /api/customers
// @desc    Create new customer
// @access  Private
router.post('/', [
  body('name').trim().notEmpty().withMessage('Customer name is required'),
  body('phone').trim().notEmpty().withMessage('Phone number is required'),
  body('address').trim().notEmpty().withMessage('Address is required'),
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

    const { name, phone, address, availability } = req.body;
    const dbAvailability = availability === 'Disable' ? 'Unavailable' : 'Available';
    const uid = userId(req);

    const [result] = await pool.query(
      'INSERT INTO customers (name, phone, address, availability, user_id) VALUES (?, ?, ?, ?, ?)',
      [name, phone, address, dbAvailability, uid]
    );

    const [rows] = await pool.query(
      'SELECT * FROM customers WHERE customer_id = ? AND user_id = ?',
      [result.insertId, uid]
    );

    const customer = rows[0];
    res.status(201).json({
      success: true,
      message: 'Customer created successfully',
      data: {
        id: customer.customer_id.toString(),
        name: customer.name,
        phone: customer.phone,
        address: customer.address,
        availability: customer.availability === 'Available' ? 'Available' : 'Disable',
      },
    });
  } catch (error) {
    console.error('Create customer error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

// @route   PUT /api/customers/:id
// @desc    Update customer
// @access  Private
router.put('/:id', async (req, res) => {
  try {
    const uid = userId(req);
    const { name, phone, address, availability } = req.body;
    
    // Check if customer exists and belongs to current user
    const [checkRows] = await pool.query(
      'SELECT * FROM customers WHERE customer_id = ? AND user_id = ?',
      [req.params.id, uid]
    );

    if (checkRows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Customer not found',
      });
    }

    const dbAvailability = availability === 'Disable' ? 'Unavailable' : 'Available';
    const updates = [];
    const values = [];

    if (name !== undefined) {
      updates.push('name = ?');
      values.push(name);
    }
    if (phone !== undefined) {
      updates.push('phone = ?');
      values.push(phone);
    }
    if (address !== undefined) {
      updates.push('address = ?');
      values.push(address);
    }
    if (availability !== undefined) {
      updates.push('availability = ?');
      values.push(dbAvailability);
    }

    if (updates.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No fields to update',
      });
    }

    values.push(req.params.id, uid);
    await pool.query(
      `UPDATE customers SET ${updates.join(', ')} WHERE customer_id = ? AND user_id = ?`,
      values
    );

    const [rows] = await pool.query(
      'SELECT * FROM customers WHERE customer_id = ? AND user_id = ?',
      [req.params.id, uid]
    );

    const customer = rows[0];
    res.json({
      success: true,
      message: 'Customer updated successfully',
      data: {
        id: customer.customer_id.toString(),
        name: customer.name,
        phone: customer.phone,
        address: customer.address,
        availability: customer.availability === 'Available' ? 'Available' : 'Disable',
      },
    });
  } catch (error) {
    console.error('Update customer error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

// @route   DELETE /api/customers/:id
// @desc    Delete customer (only if belongs to current user)
// @access  Private
router.delete('/:id', async (req, res) => {
  try {
    const uid = userId(req);
    const [rows] = await pool.query(
      'SELECT * FROM customers WHERE customer_id = ? AND user_id = ?',
      [req.params.id, uid]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Customer not found',
      });
    }

    await pool.query(
      'DELETE FROM customers WHERE customer_id = ? AND user_id = ?',
      [req.params.id, uid]
    );

    res.json({
      success: true,
      message: 'Customer deleted successfully',
    });
  } catch (error) {
    console.error('Delete customer error:', error);
    // Check if it's a foreign key constraint error
    if (error.code === 'ER_ROW_IS_REFERENCED_2') {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete customer with existing orders',
      });
    }
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

module.exports = router;
