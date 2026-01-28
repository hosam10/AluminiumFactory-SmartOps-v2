/**
 * Reset password for a user
 * Usage: node reset-user-password.js <email> <new-password>
 */

require('dotenv').config();
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');

async function resetPassword(email, newPassword) {
  let connection;
  
  if (!email || !newPassword) {
    console.error('Usage: node reset-user-password.js <email> <new-password>');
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

    // Find user by email (case-insensitive)
    const [users] = await connection.query(
      'SELECT * FROM users WHERE LOWER(email) = LOWER(?)',
      [email]
    );

    if (users.length === 0) {
      console.log('❌ User not found in database');
      await connection.end();
      return;
    }

    const user = users[0];
    console.log('✅ User found:');
    console.log('  ID:', user.user_id);
    console.log('  Name:', user.full_name);
    console.log('  Email:', user.email);
    console.log('');

    // Hash the new password
    console.log('Hashing new password...');
    const passwordHash = await bcrypt.hash(newPassword, 12);
    console.log('✅ Password hashed');
    console.log('');

    // Update password
    await connection.query(
      'UPDATE users SET password_hash = ? WHERE user_id = ?',
      [passwordHash, user.user_id]
    );

    console.log('✅ Password updated successfully!');
    console.log('');
    console.log('You can now login with:');
    console.log('  Email:', user.email);
    console.log('  Password:', newPassword);
    console.log('');

    // Verify the password works
    console.log('Verifying password...');
    const [updatedUser] = await connection.query(
      'SELECT password_hash FROM users WHERE user_id = ?',
      [user.user_id]
    );
    
    const isMatch = await bcrypt.compare(newPassword, updatedUser[0].password_hash);
    if (isMatch) {
      console.log('✅ Password verification successful!');
    } else {
      console.log('❌ Password verification failed (this should not happen)');
    }

    await connection.end();
    console.log('\n✅ Done');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error(error.stack);
    if (connection) {
      await connection.end();
    }
    process.exit(1);
  }
}

// Get email and password from command line
const email = process.argv[2];
const newPassword = process.argv[3];

if (!email || !newPassword) {
  console.error('Usage: node reset-user-password.js <email> <new-password>');
  console.error('Example: node reset-user-password.js "hosam.elhiga@gmail.com" "newpassword123"');
  process.exit(1);
}

resetPassword(email, newPassword);
