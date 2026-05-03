const pool = require('../config/database');
const bcrypt = require('bcryptjs');

const User = {
  // Find user by email (case-insensitive)
  findByEmail: async (email) => {
    const [rows] = await pool.query(
      'SELECT * FROM users WHERE LOWER(email) = LOWER(?)',
      [email]
    );
    return rows[0] || null;
  },

  // Find user by ID (only columns that always exist – login/auth/me work before is_active migration)
  findById: async (id) => {
    const [rows] = await pool.query(
      'SELECT user_id, full_name, factory_name, email, role, created_at FROM users WHERE user_id = ?',
      [id]
    );
    const row = rows[0] || null;
    if (row) row.is_active = row.hasOwnProperty('is_active') ? Number(row.is_active) : 1;
    return row;
  },

  // Get all users (for admin panel). If is_active column exists, include it.
  getAll: async () => {
    try {
      const [rows] = await pool.query(
        'SELECT user_id, full_name, factory_name, email, role, created_at, COALESCE(is_active, 1) AS is_active FROM users ORDER BY created_at DESC'
      );
      return rows;
    } catch (err) {
      if (err.message && err.message.includes('is_active')) {
        const [rows] = await pool.query(
          'SELECT user_id, full_name, factory_name, email, role, created_at FROM users ORDER BY created_at DESC'
        );
        return rows.map((r) => ({ ...r, is_active: 1 }));
      }
      throw err;
    }
  },

  // Update is_active (0 = blocked, 1 = can login). Returns false if column does not exist.
  updateActive: async (userId, isActive) => {
    try {
      const [result] = await pool.query(
        'UPDATE users SET is_active = ? WHERE user_id = ?',
        [isActive ? 1 : 0, userId]
      );
      return result.affectedRows > 0;
    } catch (err) {
      if (err.message && err.message.includes('is_active')) return false;
      throw err;
    }
  },

  // Update user role (Admin, Staff, user). Returns true if updated.
  updateRole: async (userId, role) => {
    const allowed = ['admin', 'Admin', 'staff', 'Staff', 'user'];
    const r = String(role || '').trim();
    if (!allowed.includes(r)) return false;
    const [result] = await pool.query(
      'UPDATE users SET role = ? WHERE user_id = ?',
      [r, userId]
    );
    return result.affectedRows > 0;
  },

  // Create new user (is_active = 1 so they can login). factory_name must be non-null in DB → use '' when empty.
  create: async (name, email, password, factoryName = null, role = 'user') => {
    const passwordHash = await bcrypt.hash(password, 12);
    const factoryNameVal = factoryName != null && String(factoryName).trim() !== '' ? String(factoryName).trim() : '';
    const insertValues = [name, factoryNameVal, email, passwordHash, role];
    let result;
    try {
      [result] = await pool.query(
        'INSERT INTO users (full_name, factory_name, email, password_hash, role, is_active) VALUES (?, ?, ?, ?, ?, 1)',
        insertValues
      );
    } catch (err) {
      if (err.message && err.message.includes('is_active')) {
        [result] = await pool.query(
          'INSERT INTO users (full_name, factory_name, email, password_hash, role) VALUES (?, ?, ?, ?, ?)',
          insertValues
        );
      } else {
        throw err;
      }
    }
    return {
      user_id: result.insertId,
      full_name: name,
      factory_name: factoryNameVal,
      email,
      role,
    };
  },

  // Compare password
  comparePassword: async (candidatePassword, passwordHash) => {
    // Validate password hash format
    if (!passwordHash || typeof passwordHash !== 'string') {
      console.error('Invalid password hash: hash is missing or not a string');
      return false;
    }
    
    // Check if it's a bcrypt hash (starts with $2a$, $2b$, or $2y$)
    if (!passwordHash.startsWith('$2')) {
      console.error('Invalid password hash format: hash does not start with $2');
      console.error('Hash appears to be plain text or incorrectly formatted');
      return false;
    }
    
    // Bcrypt hashes are always 60 characters
    if (passwordHash.length !== 60) {
      console.error('Invalid password hash length:', passwordHash.length, '(expected 60)');
      return false;
    }
    
    try {
      return await bcrypt.compare(candidatePassword, passwordHash);
    } catch (error) {
      console.error('Error comparing password:', error.message);
      return false;
    }
  },
};

module.exports = User;
