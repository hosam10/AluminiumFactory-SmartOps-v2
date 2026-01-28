/**
 * List all users in the database
 * Run: node list-users.js
 */

require('dotenv').config();
const mysql = require('mysql2/promise');

async function listUsers() {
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

    // Get all users
    const [users] = await connection.query(
      'SELECT user_id, full_name, email, role, created_at, CASE WHEN password_hash IS NULL THEN "No" ELSE "Yes" END as has_password FROM users ORDER BY created_at DESC'
    );

    if (users.length === 0) {
      console.log('No users found in database.');
      console.log('Create a user via signup or directly in the database.');
    } else {
      console.log(`Found ${users.length} user(s):\n`);
      console.log('ID\tName\t\t\tEmail\t\t\t\tPassword\tRole');
      console.log('-'.repeat(100));
      users.forEach(user => {
        const name = (user.full_name || '').substring(0, 20).padEnd(20);
        const email = (user.email || '').substring(0, 30).padEnd(30);
        console.log(`${user.user_id}\t${name}\t${email}\t${user.has_password}\t\t${user.role || 'user'}`);
      });
    }

    await connection.end();
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    if (connection) {
      await connection.end();
    }
    process.exit(1);
  }
}

listUsers();

