const pool = require('../config/database');

const Category = {
  // Find category by name
  findByName: async (name) => {
    const [rows] = await pool.query(
      'SELECT * FROM categories WHERE name = ?',
      [name]
    );
    return rows[0] || null;
  },

  // Find category by ID
  findById: async (id) => {
    const [rows] = await pool.query(
      'SELECT * FROM categories WHERE category_id = ?',
      [id]
    );
    return rows[0] || null;
  },

  // Create category if it doesn't exist, or return existing
  findOrCreate: async (name) => {
    // First try to find existing category
    let category = await Category.findByName(name);
    
    if (!category) {
      // Create new category
      const [result] = await pool.query(
        'INSERT INTO categories (name) VALUES (?)',
        [name]
      );
      category = await Category.findById(result.insertId);
    }
    
    return category;
  },

  // Get all categories
  getAll: async () => {
    const [rows] = await pool.query(
      'SELECT * FROM categories ORDER BY name'
    );
    return rows;
  },
};

module.exports = Category;
