const express = require('express');
const pool = require('../config/database');
const { protect } = require('../middleware/auth');

const router = express.Router();

// All routes require authentication
router.use(protect);

// @route   GET /api/measurement-types
// @desc    Get all measurement types
// @access  Private
router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM measurement_types ORDER BY type_id ASC'
    );
    
    res.json({
      success: true,
      count: rows.length,
      data: rows.map(type => ({
        id: type.type_id.toString(),
        name_he: type.name_he,
        description: type.description || '',
      })),
    });
  } catch (error) {
    console.error('Get measurement types error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

module.exports = router;

