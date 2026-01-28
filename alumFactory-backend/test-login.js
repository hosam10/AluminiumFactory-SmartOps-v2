/**
 * Test script to verify login functionality
 * Run: node test-login.js
 */

require('dotenv').config();
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');

async function testLogin() {
  let connection;
  
  try {
    // Connect to database
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'alum_Factory',
    });

    console.log('✅ Connected to database\n');

    // Check users table structure
    const [columns] = await connection.query('DESCRIBE users');
    console.log('Users table structure:');
    columns.forEach(col => {
      console.log(`  - ${col.Field} (${col.Type})`);
    });
    console.log('');

    // Check if any users exist
    const [users] = await connection.query('SELECT user_id, full_name, email, role FROM users LIMIT 5');
    console.log(`Found ${users.length} user(s):`);
    users.forEach(user => {
      console.log(`  - ID: ${user.user_id}, Name: ${user.full_name}, Email: ${user.email}, Role: ${user.role || 'N/A'}`);
    });
    console.log('');

    // Test password hash check
    if (users.length > 0) {
      const testUser = users[0];
      const [userData] = await connection.query(
        'SELECT password_hash FROM users WHERE user_id = ?',
        [testUser.user_id]
      );
      
      if (userData[0] && userData[0].password_hash) {
        console.log(`Testing password hash for user: ${testUser.email}`);
        console.log(`Password hash exists: ${userData[0].password_hash ? 'Yes' : 'No'}`);
        console.log(`Password hash length: ${userData[0].password_hash ? userData[0].password_hash.length : 0}`);
        console.log(`Password hash starts with $2: ${userData[0].password_hash ? userData[0].password_hash.startsWith('$2') : false}`);
        console.log('(bcrypt hashes start with $2a$, $2b$, or $2y$)');
      } else {
        console.log('⚠️  WARNING: User found but password_hash is NULL or empty!');
      }
    }

    await connection.end();
    console.log('\n✅ Test completed');
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
    if (connection) {
      await connection.end();
    }
    process.exit(1);
  }
}

testLogin();

