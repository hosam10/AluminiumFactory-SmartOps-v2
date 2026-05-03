const express = require('express');
const { body, validationResult } = require('express-validator');
const pool = require('../config/database');
const { protect } = require('../middleware/auth');

const router = express.Router();

// All routes require authentication
router.use(protect);

const userId = (req) => req.user?.id ?? req.user?.user_id;
// כל חשבון (כולל סגל Staff) רואה ויוצר רק הזמנות משלו (created_by).

// @route   GET /api/orders
// @desc    Get all orders for the logged-in user (Staff/Admin/user – each has own list)
// @access  Private
router.get('/', async (req, res) => {
  try {
    const uid = userId(req);
    const [rows] = await pool.query(
      `SELECT o.*, c.name as customer_name, c.phone as customer_phone, c.address as customer_address
       FROM orders o
       LEFT JOIN customers c ON o.customer_id = c.customer_id
       WHERE o.created_by = ?
       ORDER BY o.created_at DESC`,
      [uid]
    );
    
    const orders = rows.map(order => ({
      id: order.order_id.toString(),
      orderName: order.order_name,
      date: order.order_date,
      price: order.total_price ? order.total_price.toString() : '0',
      status: order.status,
      customerId: order.customer_id.toString(),
      customer: order.customer_name ? {
        name: order.customer_name,
        phone: order.customer_phone,
        address: order.customer_address,
      } : null,
    }));

    res.json({
      success: true,
      count: orders.length,
      data: orders,
    });
  } catch (error) {
    console.error('Get orders error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

// @route   GET /api/orders/:id
// @desc    Get single order (only if belongs to current user)
// @access  Private
router.get('/:id', async (req, res) => {
  try {
    const uid = userId(req);
    const [rows] = await pool.query(
      `SELECT o.*, c.name as customer_name, c.phone as customer_phone, c.address as customer_address
       FROM orders o
       LEFT JOIN customers c ON o.customer_id = c.customer_id
       WHERE o.order_id = ? AND o.created_by = ?`,
      [req.params.id, uid]
    );
    
    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Order not found',
      });
    }

    const order = rows[0];
    res.json({
      success: true,
      data: {
        id: order.order_id.toString(),
        orderName: order.order_name,
        date: order.order_date,
        price: order.total_price ? order.total_price.toString() : '0',
        status: order.status,
        customerId: order.customer_id.toString(),
        customer: order.customer_name ? {
          name: order.customer_name,
          phone: order.customer_phone,
          address: order.customer_address,
        } : null,
      },
    });
  } catch (error) {
    console.error('Get order error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

// @route   POST /api/orders
// @desc    Create new order
// @access  Private
router.post('/', [
  body('orderName').trim().notEmpty().withMessage('Order name is required'),
  body('date').notEmpty().withMessage('Date is required'),
  body('customerId').notEmpty().withMessage('Customer ID is required'),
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

    const { orderName, date, customerId, status } = req.body;

    const uid = userId(req);

    // Verify customer exists and belongs to current user
    const [customerRows] = await pool.query(
      'SELECT * FROM customers WHERE customer_id = ? AND user_id = ?',
      [customerId, uid]
    );

    if (customerRows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Customer not found',
      });
    }

    // Insert order
    const [result] = await pool.query(
      'INSERT INTO orders (customer_id, order_name, order_date, status, total_price, created_by) VALUES (?, ?, ?, ?, ?, ?)',
      [customerId, orderName, date, status || 'PENDING', 0, uid]
    );

    // Get created order with customer info
    const [rows] = await pool.query(
      `SELECT o.*, c.name as customer_name, c.phone as customer_phone, c.address as customer_address
       FROM orders o
       LEFT JOIN customers c ON o.customer_id = c.customer_id
       WHERE o.order_id = ?`,
      [result.insertId]
    );

    const order = rows[0];
    res.status(201).json({
      success: true,
      message: 'Order created successfully',
      data: {
        id: order.order_id.toString(),
        orderName: order.order_name,
        date: order.order_date,
        price: order.total_price ? order.total_price.toString() : '0',
        status: order.status,
        customerId: order.customer_id.toString(),
      },
    });
  } catch (error) {
    console.error('Create order error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

// @route   PUT /api/orders/:id
// @desc    Update order
// @access  Private
router.put('/:id', async (req, res) => {
  try {
    const uid = userId(req);
    const { orderName, date, customerId, price } = req.body;
    const statusFromBody = req.body.status !== undefined && req.body.status !== null ? String(req.body.status).trim() : null;

    // Check if order exists and belongs to current user
    const [checkRows] = await pool.query(
      'SELECT * FROM orders WHERE order_id = ? AND created_by = ?',
      [req.params.id, uid]
    );

    if (checkRows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Order not found',
      });
    }

    const existingOrder = checkRows[0];

    // If customerId is being updated, verify it exists and belongs to user
    if (customerId) {
      const [customerRows] = await pool.query(
        'SELECT * FROM customers WHERE customer_id = ? AND user_id = ?',
        [customerId, uid]
      );

      if (customerRows.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Customer not found',
        });
      }
    }

    // Update order – תמיד מעדכנים status (מהבקשה או הקיים)
    const updates = [];
    const values = [];

    if (orderName !== undefined) {
      updates.push('order_name = ?');
      values.push(orderName);
    }
    if (date !== undefined) {
      updates.push('order_date = ?');
      values.push(date);
    }
    if (customerId !== undefined) {
      updates.push('customer_id = ?');
      values.push(customerId);
    }
    // status – תמיד לכלול בעדכון כדי ש־COMPLETED יישמר
    const newStatus = (statusFromBody && statusFromBody !== '') ? statusFromBody : (existingOrder.status || 'PENDING');
    updates.push('status = ?');
    values.push(newStatus);
    console.log('PUT order status:', req.params.id, '->', newStatus);

    if (price !== undefined) {
      updates.push('total_price = ?');
      values.push(parseFloat(price));
    }

    if (updates.length > 0) {
      values.push(req.params.id, uid);
      await pool.query(
        `UPDATE orders SET ${updates.join(', ')} WHERE order_id = ? AND created_by = ?`,
        values
      );
    }

    // Get updated order
    const [rows] = await pool.query(
      `SELECT o.*, c.name as customer_name, c.phone as customer_phone, c.address as customer_address
       FROM orders o
       LEFT JOIN customers c ON o.customer_id = c.customer_id
       WHERE o.order_id = ? AND o.created_by = ?`,
      [req.params.id, uid]
    );

    const order = rows[0];
    res.json({
      success: true,
      message: 'Order updated successfully',
      data: {
        id: order.order_id.toString(),
        orderName: order.order_name,
        date: order.order_date,
        price: order.total_price ? order.total_price.toString() : '0',
        status: order.status,
        customerId: order.customer_id.toString(),
      },
    });
  } catch (error) {
    console.error('Update order error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

// @route   DELETE /api/orders/:id
// @desc    Delete order (only if belongs to current user)
// @access  Private
router.delete('/:id', async (req, res) => {
  try {
    const uid = userId(req);
    const [rows] = await pool.query(
      'SELECT * FROM orders WHERE order_id = ? AND created_by = ?',
      [req.params.id, uid]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Order not found',
      });
    }

    await pool.query(
      'DELETE FROM orders WHERE order_id = ? AND created_by = ?',
      [req.params.id, uid]
    );

    res.json({
      success: true,
      message: 'Order deleted successfully',
    });
  } catch (error) {
    console.error('Delete order error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

module.exports = router;
