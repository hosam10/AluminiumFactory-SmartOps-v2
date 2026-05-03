const express = require('express');
const { body, validationResult } = require('express-validator');
const pool = require('../config/database');
const { protect } = require('../middleware/auth');
const Category = require('../models/Category');
const MeasurementType = require('../models/MeasurementType');

const router = express.Router();

// Parse formula string (type_id:formula:label:qty#profile_number) to object
function parseFormulaString(f) {
  const hashIdx = f.indexOf('#');
  const profileNumber = hashIdx >= 0 ? f.substring(hashIdx + 1) : '';
  const main = hashIdx >= 0 ? f.substring(0, hashIdx) : f;
  const parts = main.split(':');
  const typeId = parts[0];
  const qty = parts[parts.length - 1];
  const label = parts.length >= 3 ? parts[parts.length - 2] : '';
  // מבנה: type_id:formula:label:qty – הנוסחה היא חלק 1 בלבד (לא לכלול את התווית)
  const formula = parts.length === 4 ? (parts[1] || '') : (parts.length > 4 ? parts.slice(1, -2).join(':') : (parts[1] || ''));
  return {
    id: typeId,
    type_id: typeId,
    label: label || '',
    formula: formula || '',
    quantity: qty ? parseInt(qty, 10) : 1,
    profileNumber: profileNumber || undefined,
  };
}

// All routes require authentication
router.use(protect);

// @route   GET /api/products
// @desc    Get all products. Staff and Admin always see the full catalog (no filtering).
// @access  Private
router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT p.*, 
       c.name as category_name,
       GROUP_CONCAT(
         CONCAT(pf.type_id, ':', pf.formula, ':', mt.name_he, ':', IFNULL(pf.quantity, 1), '#', IFNULL(pf.profile_number, ''))
         SEPARATOR '||'
       ) as formulas
       FROM products p
       LEFT JOIN categories c ON p.category_id = c.category_id
       LEFT JOIN product_formulas pf ON p.product_id = pf.product_id
       LEFT JOIN measurement_types mt ON pf.type_id = mt.type_id
       GROUP BY p.product_id
       ORDER BY p.created_at DESC`
    );
    
    const parseFormula = (f) => {
      const hashIdx = f.indexOf('#');
      const profileNumber = hashIdx >= 0 ? f.substring(hashIdx + 1) : '';
      const main = hashIdx >= 0 ? f.substring(0, hashIdx) : f;
      const parts = main.split(':');
      const typeId = parts[0];
      const qty = parts[parts.length - 1];
      const label = parts.length >= 3 ? parts[parts.length - 2] : '';
      const formula = parts.length === 4 ? (parts[1] || '') : (parts.length > 4 ? parts.slice(1, -2).join(':') : (parts[1] || ''));
      const numQty = parseInt(qty, 10);
      return {
        id: typeId,
        type_id: typeId,
        label: label || '',
        formula: formula || '',
        quantity: (qty !== '' && qty !== undefined && qty !== null && !isNaN(numQty)) ? numQty : 1,
        profileNumber: profileNumber || undefined,
      };
    };

    const products = rows.map(product => {
      const customFormulas = product.formulas 
        ? product.formulas.split('||').map(parseFormula)
        : [];

      return {
        id: product.product_id.toString(),
        productNum: product.product_number,
        productName: product.name,
        price: product.base_price.toString(),
        category: product.category_name || undefined,
        productType: product.category_id ? product.category_id.toString() : undefined,
        hasCap: !!(product.has_cap === 1 || product.has_cap === true),
        customFormulas,
      };
    });

    res.json({
      success: true,
      count: products.length,
      data: products,
    });
  } catch (error) {
    console.error('Get products error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

// @route   GET /api/products/:id
// @desc    Get single product
// @access  Private
router.get('/:id', async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT p.*, 
       c.name as category_name,
       GROUP_CONCAT(
         CONCAT(pf.type_id, ':', pf.formula, ':', mt.name_he, ':', IFNULL(pf.quantity, 1), '#', IFNULL(pf.profile_number, ''))
         SEPARATOR '||'
       ) as formulas
       FROM products p
       LEFT JOIN categories c ON p.category_id = c.category_id
       LEFT JOIN product_formulas pf ON p.product_id = pf.product_id
       LEFT JOIN measurement_types mt ON pf.type_id = mt.type_id
       WHERE p.product_id = ?
       GROUP BY p.product_id`,
      [req.params.id]
    );
    
    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    const product = rows[0];
    const customFormulas = product.formulas 
      ? product.formulas.split('||').map(parseFormulaString)
      : [];

    res.json({
      success: true,
      data: {
        id: product.product_id.toString(),
        productNum: product.product_number,
        productName: product.name,
        price: product.base_price.toString(),
        category: product.category_name || undefined,
        productType: product.category_id ? product.category_id.toString() : undefined,
        hasCap: !!(product.has_cap === 1 || product.has_cap === true),
        customFormulas,
      },
    });
  } catch (error) {
    console.error('Get product error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

// @route   POST /api/products
// @desc    Create new product
// @access  Private
router.post('/', [
  body('productNum').trim().notEmpty().withMessage('Product number is required'),
  body('productName').trim().notEmpty().withMessage('Product name is required'),
  body('price').notEmpty().withMessage('Price is required'),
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

    const { productNum, productName, price, category, customFormulas, hasCap } = req.body;
    const hasCapVal = hasCap === true || hasCap === 1 || hasCap === '1' ? 1 : 0;

    // Find or create category if provided
    let categoryId = null;
    if (category) {
      const categoryRecord = await Category.findOrCreate(category);
      categoryId = categoryRecord.category_id;
    }

    // Insert product
    const [result] = await pool.query(
      'INSERT INTO products (product_number, name, base_price, category_id, has_cap) VALUES (?, ?, ?, ?, ?)',
      [productNum, productName, parseFloat(price), categoryId, hasCapVal]
    );

    const productId = result.insertId;

    // Insert custom formulas if provided
    if (customFormulas && Array.isArray(customFormulas) && customFormulas.length > 0) {
      for (const formula of customFormulas) {
        // Frontend sends 'label' (Hebrew name) which we need to map to type_id
        if (formula.label && formula.formula) {
          // Find or create measurement type by label
          const measurementType = await MeasurementType.findOrCreate(formula.label);
          const typeId = measurementType.type_id;
          
          // Handle special case for תריס הזזה - just store "yes" or "no"
          // The three formulas (תריס הזזה רוחב, תריס הזזה גובה, שלבים) are saved separately
          let formulaValue = formula.formula;
          if (formula.label === 'תריס הזזה') {
            // For תריס הזזה, formula is "yes" or "no"
            formulaValue = formula.formula; // "yes" or "no"
          }
          
          const quantity = Number.isFinite(Number(formula.quantity)) ? Math.max(1, parseInt(formula.quantity, 10)) : 1;
          const profileNumber = (formula.profileNumber != null && String(formula.profileNumber).trim() !== '') ? String(formula.profileNumber).trim() : null;
          await pool.query(
            'INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number) VALUES (?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE formula = ?, quantity = ?, profile_number = ?',
            [productId, typeId, formulaValue, quantity, profileNumber, formulaValue, quantity, profileNumber]
          );
        }
      }
    }

    // Get the created product with formulas
    const [rows] = await pool.query(
      `SELECT p.*, 
       c.name as category_name,
       GROUP_CONCAT(
         CONCAT(pf.type_id, ':', pf.formula, ':', mt.name_he, ':', IFNULL(pf.quantity, 1), '#', IFNULL(pf.profile_number, ''))
         SEPARATOR '||'
       ) as formulas
       FROM products p
       LEFT JOIN categories c ON p.category_id = c.category_id
       LEFT JOIN product_formulas pf ON p.product_id = pf.product_id
       LEFT JOIN measurement_types mt ON pf.type_id = mt.type_id
       WHERE p.product_id = ?
       GROUP BY p.product_id`,
      [productId]
    );

    const product = rows[0];
    const formattedFormulas = product.formulas 
      ? product.formulas.split('||').map(parseFormulaString)
      : [];

    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      data: {
        id: product.product_id.toString(),
        productNum: product.product_number,
        productName: product.name,
        price: product.base_price.toString(),
        category: product.category_name || undefined,
        hasCap: !!(product.has_cap === 1 || product.has_cap === true),
        customFormulas: formattedFormulas,
      },
    });
  } catch (error) {
    console.error('Create product error:', error);
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({
        success: false,
        message: 'Product number already exists',
      });
    }
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

// @route   PUT /api/products/:id
// @desc    Update product
// @access  Private
router.put('/:id', async (req, res) => {
  try {
    const { productNum, productName, price, category, customFormulas, hasCap } = req.body;

    // Check if product exists
    const [checkRows] = await pool.query(
      'SELECT * FROM products WHERE product_id = ?',
      [req.params.id]
    );

    if (checkRows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    // Find or create category if provided
    let categoryId = null;
    if (category !== undefined) {
      if (category) {
        const categoryRecord = await Category.findOrCreate(category);
        categoryId = categoryRecord.category_id;
      }
      // If category is null/empty, categoryId stays null
    }

    // Update product
    const updates = [];
    const values = [];

    if (productNum !== undefined) {
      updates.push('product_number = ?');
      values.push(productNum);
    }
    if (productName !== undefined) {
      updates.push('name = ?');
      values.push(productName);
    }
    if (price !== undefined) {
      updates.push('base_price = ?');
      values.push(parseFloat(price));
    }
    if (category !== undefined) {
      updates.push('category_id = ?');
      values.push(categoryId);
    }
    if (hasCap !== undefined) {
      updates.push('has_cap = ?');
      values.push(hasCap === true || hasCap === 1 || hasCap === '1' ? 1 : 0);
    }

    if (updates.length > 0) {
      values.push(req.params.id);
      await pool.query(
        `UPDATE products SET ${updates.join(', ')} WHERE product_id = ?`,
        values
      );
    }

    // Update formulas if provided
    if (customFormulas && Array.isArray(customFormulas)) {
      // Delete existing formulas
      await pool.query(
        'DELETE FROM product_formulas WHERE product_id = ?',
        [req.params.id]
      );

      // Insert new formulas
      for (const formula of customFormulas) {
        // Frontend sends 'label' (Hebrew name) which we need to map to type_id
        if (formula.label && formula.formula) {
          // Find or create measurement type by label
          const measurementType = await MeasurementType.findOrCreate(formula.label);
          const typeId = measurementType.type_id;
          
          // Handle special case for תריס הזזה - just store "yes" or "no"
          // The three formulas (תריס הזזה רוחב, תריס הזזה גובה, שלבים) are saved separately
          let formulaValue = formula.formula;
          if (formula.label === 'תריס הזזה') {
            // For תריס הזזה, formula is "yes" or "no"
            formulaValue = formula.formula; // "yes" or "no"
          }
          
          const quantity = Number.isFinite(Number(formula.quantity)) ? Math.max(1, parseInt(formula.quantity, 10)) : 1;
          await pool.query(
            'INSERT INTO product_formulas (product_id, type_id, formula, quantity) VALUES (?, ?, ?, ?)',
            [req.params.id, typeId, formulaValue, quantity]
          );
        }
      }
    }

    // Get updated product
    const [rows] = await pool.query(
      `SELECT p.*, 
       c.name as category_name,
       GROUP_CONCAT(
         CONCAT(pf.type_id, ':', pf.formula, ':', mt.name_he, ':', IFNULL(pf.quantity, 1))
         SEPARATOR '||'
       ) as formulas
       FROM products p
       LEFT JOIN categories c ON p.category_id = c.category_id
       LEFT JOIN product_formulas pf ON p.product_id = pf.product_id
       LEFT JOIN measurement_types mt ON pf.type_id = mt.type_id
       WHERE p.product_id = ?
       GROUP BY p.product_id`,
      [req.params.id]
    );

    const product = rows[0];
    const formattedFormulas = product.formulas 
      ? product.formulas.split('||').map(parseFormulaString)
      : [];

    res.json({
      success: true,
      message: 'Product updated successfully',
      data: {
        id: product.product_id.toString(),
        productNum: product.product_number,
        productName: product.name,
        price: product.base_price.toString(),
        category: product.category_name || undefined,
        hasCap: !!(product.has_cap === 1 || product.has_cap === true),
        customFormulas: formattedFormulas,
      },
    });
  } catch (error) {
    console.error('Update product error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

// @route   DELETE /api/products/:id
// @desc    Delete product
// @access  Private
router.delete('/:id', async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM products WHERE product_id = ?',
      [req.params.id]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    await pool.query(
      'DELETE FROM products WHERE product_id = ?',
      [req.params.id]
    );

    res.json({
      success: true,
      message: 'Product deleted successfully',
    });
  } catch (error) {
    console.error('Delete product error:', error);
    if (error.code === 'ER_ROW_IS_REFERENCED_2') {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete product with existing measurements',
      });
    }
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

module.exports = router;
