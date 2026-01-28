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

  // Find user by ID
  findById: async (id) => {
    const [rows] = await pool.query(
      'SELECT user_id, full_name, factory_name, email, role, created_at FROM users WHERE user_id = ?',
      [id]
    );
    return rows[0] || null;
  },

  // Create new user
  create: async (name, email, password, factoryName = null, role = 'user') => {
    const passwordHash = await bcrypt.hash(password, 12);
    const [result] = await pool.query(
      'INSERT INTO users (full_name, factory_name, email, password_hash, role) VALUES (?, ?, ?, ?, ?)',
      [name, factoryName, email, passwordHash, role]
    );
    return {
      user_id: result.insertId,
      full_name: name,
      factory_name: factoryName,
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
