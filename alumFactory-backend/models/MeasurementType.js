const pool = require('../config/database');

const MeasurementType = {
  // Find measurement type by Hebrew name
  findByName: async (name) => {
    const [rows] = await pool.query(
      'SELECT * FROM measurement_types WHERE name_he = ?',
      [name]
    );
    return rows[0] || null;
  },

  // Find measurement type by ID
  findById: async (id) => {
    const [rows] = await pool.query(
      'SELECT * FROM measurement_types WHERE type_id = ?',
      [id]
    );
    return rows[0] || null;
  },

  // Create measurement type if it doesn't exist, or return existing
  findOrCreate: async (name) => {
    // First try to find existing measurement type
    let measurementType = await MeasurementType.findByName(name);
    
    if (!measurementType) {
      // Create new measurement type
      const [result] = await pool.query(
        'INSERT INTO measurement_types (name_he, description) VALUES (?, ?)',
        [name, `Auto-created for ${name}`]
      );
      measurementType = await MeasurementType.findById(result.insertId);
    }
    
    return measurementType;
  },

  // Get all measurement types
  getAll: async () => {
    const [rows] = await pool.query(
      'SELECT * FROM measurement_types ORDER BY name_he'
    );
    return rows;
  },
};

module.exports = MeasurementType;
