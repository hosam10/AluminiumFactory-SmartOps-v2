/**
 * Test script to verify login for a specific user
 * Usage: node test-specific-login.js <email> <password>
 */

require('dotenv').config();
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');

async function testSpecificLogin(email, password) {
  let connection;
  
  if (!email || !password) {
    console.error('Usage: node test-specific-login.js <email> <password>');
    process.exit(1);
  }
  
  try {
    // Connect to database
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'alum_Factory',
    });

    console.log('✅ Connected to database\n');
    console.log('Testing login for:');
    console.log('  Email:', email);
    console.log('  Password:', '*'.repeat(password.length));
    console.log('');

    // Find user by email
    const [users] = await connection.query(
      'SELECT * FROM users WHERE email = ?',
      [email]
    );

    if (users.length === 0) {
      console.log('❌ User not found in database');
      console.log('\nAvailable users:');
      const [allUsers] = await connection.query(
        'SELECT user_id, full_name, email FROM users LIMIT 10'
      );
      if (allUsers.length === 0) {
        console.log('  No users found in database');
      } else {
        allUsers.forEach(u => {
          console.log(`  - ${u.email} (${u.full_name})`);
        });
      }
      await connection.end();
      return;
    }

    const user = users[0];
    console.log('✅ User found:');
    console.log('  ID:', user.user_id);
    console.log('  Name:', user.full_name);
    console.log('  Email:', user.email);
    console.log('  Role:', user.role || 'N/A');
    console.log('');

    // Check password hash
    if (!user.password_hash) {
      console.log('❌ Password hash is NULL or empty!');
      console.log('   You need to set a password for this user.');
      await connection.end();
      return;
    }

    console.log('Password hash info:');
    console.log('  Exists: Yes');
    console.log('  Length:', user.password_hash.length);
    console.log('  Starts with $2:', user.password_hash.startsWith('$2'));
    console.log('  First 20 chars:', user.password_hash.substring(0, 20) + '...');
    console.log('');

    // Test password comparison
    console.log('Testing password comparison...');
    const isMatch = await bcrypt.compare(password, user.password_hash);
    
    if (isMatch) {
      console.log('✅ Password matches! Login should work.');
    } else {
      console.log('❌ Password does NOT match!');
      console.log('');
      console.log('Possible issues:');
      console.log('  1. Wrong password entered');
      console.log('  2. Password was hashed with different method');
      console.log('  3. Password hash in database is corrupted');
      console.log('');
      console.log('Solution: Try creating a new user via signup, or reset the password.');
    }

    await connection.end();
    console.log('\n✅ Test completed');
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
    console.error(error.stack);
    if (connection) {
      await connection.end();
    }
    process.exit(1);
  }
}

// Get email and password from command line
const email = process.argv[2];
const password = process.argv[3];

testSpecificLogin(email, password);

