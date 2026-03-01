const mysql = require('mysql2/promise');
require('dotenv').config();

// Create connection pool
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'alum_Factory',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 0,
  connectTimeout: 10000, // 10 seconds timeout
});

// Test connection
pool.getConnection()
  .then((connection) => {
    console.log('✅ MySQL connected successfully');
    console.log(`📊 Database: ${process.env.DB_NAME || 'alum_Factory'}`);
    console.log(`🔌 Host: ${process.env.DB_HOST || 'localhost'}:${process.env.DB_PORT || 3306}`);
    connection.release();
  })
  .catch((err) => {
    console.error('❌ MySQL connection error:', err.message || err);
    console.error('\n🔧 Troubleshooting Steps:');
    console.error('1. Make sure MySQL is running in XAMPP');
    console.error('   - Open XAMPP Control Panel');
    console.error('   - Click "Start" next to MySQL');
    console.error('2. Check your .env file:');
    console.error(`   DB_HOST=${process.env.DB_HOST || 'localhost'}`);
    console.error(`   DB_PORT=${process.env.DB_PORT || 3306}`);
    console.error(`   DB_USER=${process.env.DB_USER || 'root'}`);
    console.error(`   DB_NAME=${process.env.DB_NAME || 'alum_Factory'}`);
    console.error('3. Verify database exists in phpMyAdmin');
    console.error('4. Check MySQL port in XAMPP (usually 3306)');
    console.error('\n💡 Common fixes:');
    console.error('   - Start MySQL service in XAMPP Control Panel');
    console.error('   - Check if MySQL port is different (check XAMPP MySQL config)');
    console.error('   - Ensure database "alum_Factory" exists');
    process.exit(1);
  });

module.exports = pool;

