const express = require('express');
const { body, validationResult } = require('express-validator');
const pool = require('../config/database');
const { protect } = require('../middleware/auth');

const router = express.Router();

// All routes require authentication
router.use(protect);

const userId = (req) => req.user?.id ?? req.user?.user_id;
// כל חשבון (כולל סגל Staff) רואה ויוצר רק מדידות של הזמנות שלו (דרך created_by בהזמנה).

// מחיר המוצר = מחיר למטר רבוע (₪/מ"ר). חישוב: מחיר × (רוחב×גובה במטר²). מידות במ"מ.
const calculateMeasurementPrice = (productPrice, width, length) => {
  const price = parseFloat(productPrice);
  const w = parseFloat(width);
  const l = parseFloat(length);
  if (isNaN(price) || isNaN(w) || isNaN(l) || price < 0 || w <= 0 || l <= 0) {
    return '0';
  }
  const areaInSquareMeters = (w / 1000) * (l / 1000);
  const totalPrice = price * areaInSquareMeters;
  return totalPrice.toFixed(2);
};

// @route   GET /api/measurements
// @desc    Get all measurements (only for orders belonging to current user)
// @access  Private
router.get('/', async (req, res) => {
  try {
    const uid = userId(req);
    const { orderId } = req.query;
    let query = `
      SELECT m.*, p.name as product_name, o.order_name, o.order_date
      FROM measurements m
      LEFT JOIN products p ON m.product_id = p.product_id
      LEFT JOIN orders o ON m.order_id = o.order_id
      WHERE o.created_by = ?
    `;
    const params = [uid];

    if (orderId) {
      query += ' AND m.order_id = ?';
      params.push(orderId);
    }

    query += ' ORDER BY m.created_at DESC';

    const [rows] = await pool.query(query, params);
    
    const measurements = rows.map(measurement => ({
      id: measurement.measurement_id.toString(),
      productName: measurement.product_name || '',
      width: measurement.width.toString(),
      length: measurement.length.toString(),
      fixedLength: measurement.fixed_length != null ? measurement.fixed_length.toString() : undefined,
      orderId: measurement.order_id.toString(),
      price: measurement.computed_value ? measurement.computed_value.toString() : '0',
      notes: measurement.notes || '',
      tarisHazaza: measurement.taris_hazaza || null,
      taris: measurement.taris || null,
      tarisType: measurement.taris_type || null,
      glassType: measurement.glass_type || null,
      ralColorCode: measurement.ral_color_code || null,
      ralColorName: measurement.ral_color_name || null,
      imageBase64: measurement.image_base64 || null,
      order: measurement.order_name ? {
        orderName: measurement.order_name,
        date: measurement.order_date,
      } : null,
    }));

    res.json({
      success: true,
      count: measurements.length,
      data: measurements,
    });
  } catch (error) {
    console.error('Get measurements error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

// @route   GET /api/measurements/:id
// @desc    Get single measurement (only if its order belongs to current user)
// @access  Private
router.get('/:id', async (req, res) => {
  try {
    const uid = userId(req);
    const [rows] = await pool.query(
      `SELECT m.*, p.name as product_name, o.order_name, o.order_date
       FROM measurements m
       LEFT JOIN products p ON m.product_id = p.product_id
       LEFT JOIN orders o ON m.order_id = o.order_id
       WHERE m.measurement_id = ? AND o.created_by = ?`,
      [req.params.id, uid]
    );
    
    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Measurement not found',
      });
    }

    const measurement = rows[0];
    res.json({
      success: true,
      data: {
        id: measurement.measurement_id.toString(),
        productName: measurement.product_name || '',
        width: measurement.width.toString(),
        length: measurement.length.toString(),
        fixedLength: measurement.fixed_length != null ? measurement.fixed_length.toString() : undefined,
        orderId: measurement.order_id.toString(),
        price: measurement.computed_value ? measurement.computed_value.toString() : '0',
        notes: measurement.notes || '',
        tarisHazaza: measurement.taris_hazaza || null,
        taris: measurement.taris || null,
        tarisType: measurement.taris_type || null,
        glassType: measurement.glass_type || null,
        ralColorCode: measurement.ral_color_code || null,
        ralColorName: measurement.ral_color_name || null,
        imageBase64: measurement.image_base64 || null,
      },
    });
  } catch (error) {
    console.error('Get measurement error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

// @route   POST /api/measurements
// @desc    Create new measurement
// @access  Private
router.post('/', [
  body('productName').trim().notEmpty().withMessage('Product name is required'),
  body('width').notEmpty().withMessage('Width is required'),
  body('length').notEmpty().withMessage('Length is required'),
  body('orderId').notEmpty().withMessage('Order ID is required'),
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

    const { productName, width, length, fixedLength, orderId, typeId, notes, taris_hazaza, taris, taris_type, glassType, ralColorCode, ralColorName, imageBase64 } = req.body;

    console.log('POST /measurements - Request body:', {
      productName,
      width,
      length,
      orderId,
      typeId,
      notes,
      taris_hazaza,
      taris,
      taris_type,
      fixedLength,
      glassType,
      ralColorCode,
      ralColorName,
      imageBase64: imageBase64 ? `[base64 ${(imageBase64.length / 1024).toFixed(1)} KB]` : null,
    });

    const uid = userId(req);

    // Verify order exists and belongs to current user
    const [orderRows] = await pool.query(
      'SELECT * FROM orders WHERE order_id = ? AND created_by = ?',
      [orderId, uid]
    );

    if (orderRows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Order not found',
      });
    }

    // Get product by name
    const [productRows] = await pool.query(
      'SELECT * FROM products WHERE name = ?',
      [productName]
    );

    if (productRows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    const product = productRows[0];
    const productId = product.product_id;

    // Calculate price
    let computedValue = 0;
    if (product.base_price && width && length) {
      computedValue = parseFloat(calculateMeasurementPrice(
        product.base_price.toString(),
        width.toString(),
        length.toString()
      ));
    }

    // Insert measurement (fixed_length optional – for products with קבוע תחתון; glass/ral/image for הוספת חלון מתקדמת)
    const fixedLengthNum = fixedLength !== undefined && fixedLength !== null && fixedLength !== '' ? parseFloat(fixedLength) : null;
    const insertValues = [
      orderId,
      productId,
      typeId || null,
      parseFloat(width),
      parseFloat(length),
      computedValue,
      notes || null,
      taris_hazaza !== undefined && taris_hazaza !== null ? taris_hazaza : null,
      taris_type !== undefined && taris_type !== null ? taris_type : null,
      taris !== undefined && taris !== null ? taris : null,
      fixedLengthNum,
      glassType || null,
      ralColorCode || null,
      ralColorName || null,
      imageBase64 || null,
    ];
    
    console.log('INSERT values (length):', insertValues.length);
    
    const [result] = await pool.query(
      'INSERT INTO measurements (order_id, product_id, type_id, width, length, computed_value, notes, taris_hazaza, taris_type, taris, fixed_length, glass_type, ral_color_code, ral_color_name, image_base64) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      insertValues
    );
    
    console.log('INSERT result:', result);

    // Recalculate order total
    const [measurementRows] = await pool.query(
      'SELECT SUM(computed_value) as total FROM measurements WHERE order_id = ?',
      [orderId]
    );
    const totalPrice = measurementRows[0].total || 0;

    await pool.query(
      'UPDATE orders SET total_price = ? WHERE order_id = ?',
      [totalPrice, orderId]
    );

    // Get created measurement
    const [rows] = await pool.query(
      `SELECT m.*, p.name as product_name, o.order_name, o.order_date
       FROM measurements m
       LEFT JOIN products p ON m.product_id = p.product_id
       LEFT JOIN orders o ON m.order_id = o.order_id
       WHERE m.measurement_id = ?`,
      [result.insertId]
    );

    const measurement = rows[0];
    res.status(201).json({
      success: true,
      message: 'Measurement created successfully',
      data: {
        id: measurement.measurement_id.toString(),
        productName: measurement.product_name || '',
        width: measurement.width.toString(),
        length: measurement.length.toString(),
        fixedLength: measurement.fixed_length != null ? measurement.fixed_length.toString() : undefined,
        orderId: measurement.order_id.toString(),
        price: measurement.computed_value ? measurement.computed_value.toString() : '0',
        notes: measurement.notes || '',
        tarisHazaza: measurement.taris_hazaza || null,
        taris: measurement.taris || null,
        tarisType: measurement.taris_type || null,
        glassType: measurement.glass_type || null,
        ralColorCode: measurement.ral_color_code || null,
        ralColorName: measurement.ral_color_name || null,
        imageBase64: measurement.image_base64 || null,
      },
    });
  } catch (error) {
    console.error('Create measurement error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

// @route   PUT /api/measurements/:id
// @desc    Update measurement
// @access  Private
router.put('/:id', async (req, res) => {
  try {
    const uid = userId(req);
    const { productName, width, length, fixedLength, orderId, typeId, notes, taris_hazaza, taris, taris_type, glassType, ralColorCode, ralColorName, imageBase64 } = req.body;
    
    console.log(`PUT /measurements/${req.params.id} - Request body:`, {
      productName,
      width,
      length,
      orderId,
      typeId,
      notes,
      taris_hazaza,
      taris,
      taris_type,
    });

    // Check if measurement exists and its order belongs to current user
    const [checkRows] = await pool.query(
      `SELECT m.* FROM measurements m
       INNER JOIN orders o ON m.order_id = o.order_id
       WHERE m.measurement_id = ? AND o.created_by = ?`,
      [req.params.id, uid]
    );

    if (checkRows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Measurement not found',
      });
    }

    const existingMeasurement = checkRows[0];
    const finalOrderId = orderId || existingMeasurement.order_id;

    // If moving to another order, verify that order belongs to current user
    if (orderId !== undefined && orderId !== existingMeasurement.order_id) {
      const [orderRows] = await pool.query(
        'SELECT order_id FROM orders WHERE order_id = ? AND created_by = ?',
        [orderId, uid]
      );
      if (orderRows.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Order not found',
        });
      }
    }

    const finalProductName = productName || null;
    const finalWidth = width || existingMeasurement.width;
    const finalLength = length || existingMeasurement.length;

    // Get product if productName changed
    let productId = existingMeasurement.product_id;
    if (productName) {
      const [productRows] = await pool.query(
        'SELECT * FROM products WHERE name = ?',
        [productName]
      );

      if (productRows.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Product not found',
        });
      }

      productId = productRows[0].product_id;
    }

    // Recalculate price
    const [productRows] = await pool.query(
      'SELECT * FROM products WHERE product_id = ?',
      [productId]
    );

    let computedValue = 0;
    if (productRows.length > 0 && productRows[0].base_price) {
      computedValue = parseFloat(calculateMeasurementPrice(
        productRows[0].base_price.toString(),
        finalWidth.toString(),
        finalLength.toString()
      ));
    }

    // Update measurement
    const updates = [];
    const values = [];

    if (productId !== existingMeasurement.product_id) {
      updates.push('product_id = ?');
      values.push(productId);
    }
    if (width !== undefined) {
      updates.push('width = ?');
      values.push(parseFloat(width));
    }
    if (length !== undefined) {
      updates.push('length = ?');
      values.push(parseFloat(length));
    }
    if (orderId !== undefined) {
      updates.push('order_id = ?');
      values.push(orderId);
    }
    if (typeId !== undefined) {
      updates.push('type_id = ?');
      values.push(typeId || null);
    }
    if (notes !== undefined) {
      updates.push('notes = ?');
      values.push(notes || null);
    }
    if (taris_hazaza !== undefined) {
      updates.push('taris_hazaza = ?');
      const tarisHazazaValue = taris_hazaza !== null && taris_hazaza !== '' ? taris_hazaza : null;
      values.push(tarisHazazaValue);
      console.log('Adding taris_hazaza to update:', tarisHazazaValue);
    }
    if (taris !== undefined) {
      updates.push('taris = ?');
      const tarisValue = taris !== null && taris !== '' ? taris : null;
      values.push(tarisValue);
      console.log('Adding taris to update:', tarisValue);
    }
    if (taris_type !== undefined) {
      updates.push('taris_type = ?');
      const tarisTypeValue = taris_type !== null && taris_type !== '' ? taris_type : null;
      values.push(tarisTypeValue);
      console.log('Adding taris_type to update:', tarisTypeValue);
    }
    if (fixedLength !== undefined) {
      updates.push('fixed_length = ?');
      const fixedLengthValue = (fixedLength !== null && fixedLength !== '') ? parseFloat(fixedLength) : null;
      values.push(fixedLengthValue);
    }
    if (glassType !== undefined) {
      updates.push('glass_type = ?');
      values.push(glassType !== null && glassType !== '' ? glassType : null);
    }
    if (ralColorCode !== undefined) {
      updates.push('ral_color_code = ?');
      values.push(ralColorCode !== null && ralColorCode !== '' ? ralColorCode : null);
    }
    if (ralColorName !== undefined) {
      updates.push('ral_color_name = ?');
      values.push(ralColorName !== null && ralColorName !== '' ? ralColorName : null);
    }
    if (imageBase64 !== undefined) {
      updates.push('image_base64 = ?');
      values.push(imageBase64 !== null && imageBase64 !== '' ? imageBase64 : null);
    }
    updates.push('computed_value = ?');
    values.push(computedValue);

    if (updates.length > 0) {
      values.push(req.params.id);
      console.log('UPDATE query:', `UPDATE measurements SET ${updates.join(', ')} WHERE measurement_id = ?`);
      console.log('UPDATE values:', values);
      const updateResult = await pool.query(
        `UPDATE measurements SET ${updates.join(', ')} WHERE measurement_id = ?`,
        values
      );
      console.log('UPDATE result:', updateResult);
    } else {
      console.log('No updates to perform');
    }

    // Recalculate order totals for both old and new orders
    const ordersToUpdate = [finalOrderId];
    if (orderId && orderId !== existingMeasurement.order_id) {
      ordersToUpdate.push(existingMeasurement.order_id);
    }

    for (const oId of ordersToUpdate) {
      const [measurementRows] = await pool.query(
        'SELECT SUM(computed_value) as total FROM measurements WHERE order_id = ?',
        [oId]
      );
      const totalPrice = measurementRows[0].total || 0;

      await pool.query(
        'UPDATE orders SET total_price = ? WHERE order_id = ?',
        [totalPrice, oId]
      );
    }

    // Get updated measurement
    const [rows] = await pool.query(
      `SELECT m.*, p.name as product_name, o.order_name, o.order_date
       FROM measurements m
       LEFT JOIN products p ON m.product_id = p.product_id
       LEFT JOIN orders o ON m.order_id = o.order_id
       WHERE m.measurement_id = ?`,
      [req.params.id]
    );

    const measurement = rows[0];
    res.json({
      success: true,
      message: 'Measurement updated successfully',
      data: {
        id: measurement.measurement_id.toString(),
        productName: measurement.product_name || '',
        width: measurement.width.toString(),
        length: measurement.length.toString(),
        fixedLength: measurement.fixed_length != null ? measurement.fixed_length.toString() : undefined,
        orderId: measurement.order_id.toString(),
        price: measurement.computed_value ? measurement.computed_value.toString() : '0',
        notes: measurement.notes || '',
        tarisHazaza: measurement.taris_hazaza || null,
        taris: measurement.taris || null,
        tarisType: measurement.taris_type || null,
        glassType: measurement.glass_type || null,
        ralColorCode: measurement.ral_color_code || null,
        ralColorName: measurement.ral_color_name || null,
        imageBase64: measurement.image_base64 || null,
      },
    });
  } catch (error) {
    console.error('Update measurement error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

// @route   DELETE /api/measurements/:id
// @desc    Delete measurement
// @access  Private
router.delete('/:id', async (req, res) => {
  try {
    console.log('=== DELETE MEASUREMENT BACKEND START ===');
    console.log(`DELETE /measurements/${req.params.id}`);
    console.log('Request params:', req.params);
    console.log('Measurement ID:', req.params.id);
    console.log('ID type:', typeof req.params.id);
    
    const measurementId = req.params.id;
    const uid = userId(req);

    // Check measurement exists and its order belongs to current user
    const [rows] = await pool.query(
      `SELECT m.* FROM measurements m
       INNER JOIN orders o ON m.order_id = o.order_id
       WHERE m.measurement_id = ? AND o.created_by = ?`,
      [measurementId, uid]
    );
    
    console.log('Found measurements:', rows.length);
    console.log('Measurement data:', rows[0]);

    if (rows.length === 0) {
      console.log('❌ Measurement not found');
      return res.status(404).json({
        success: false,
        message: 'Measurement not found',
      });
    }

    const orderId = rows[0].order_id;
    console.log('Order ID:', orderId);

    // Delete the measurement
    const [deleteResult] = await pool.query(
      'DELETE FROM measurements WHERE measurement_id = ?',
      [measurementId]
    );
    console.log('DELETE query result:', deleteResult);
    console.log('Affected rows:', deleteResult.affectedRows);

    if (deleteResult.affectedRows === 0) {
      console.log('❌ No rows deleted');
      return res.status(500).json({
        success: false,
        message: 'Failed to delete measurement',
      });
    }

    // Recalculate order total
    const [measurementRows] = await pool.query(
      'SELECT SUM(computed_value) as total FROM measurements WHERE order_id = ?',
      [orderId]
    );
    const totalPrice = measurementRows[0].total || 0;
    console.log('New order total:', totalPrice);

    await pool.query(
      'UPDATE orders SET total_price = ? WHERE order_id = ?',
      [totalPrice, orderId]
    );
    console.log('Order total updated');

    console.log('✅ DELETE MEASUREMENT BACKEND SUCCESS');
    res.json({
      success: true,
      message: 'Measurement deleted successfully',
    });
  } catch (error) {
    console.error('=== DELETE MEASUREMENT BACKEND ERROR ===');
    console.error('Error:', error);
    console.error('Error message:', error.message);
    console.error('Error stack:', error.stack);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message,
    });
  }
});

module.exports = router;
