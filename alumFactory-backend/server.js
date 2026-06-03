// ⚠️ MUST BE FIRST - Load environment variables before anything else
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const pool = require('./config/database');

const app = express();

// Middleware – allow Expo Go / mobile (no Origin or exp://) in development
const corsOrigins =
  process.env.CORS_ORIGINS?.split(',').map(s => s.trim()).filter(Boolean) || [];

app.use(cors({
  origin: corsOrigins.length ? corsOrigins : (process.env.NODE_ENV === 'production' ? ['http://localhost:8081', 'http://localhost:19006'] : true),
  credentials: true
}));
// גודל body מוגדל כדי לאפשר שליחת תמונת חלון base64 (הוספת חלון מתקדמת)
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/products', require('./routes/products'));
app.use('/api/customers', require('./routes/customers'));
app.use('/api/orders', require('./routes/orders'));
app.use('/api/measurements', require('./routes/measurements'));
app.use('/api/measurement-types', require('./routes/measurement-types'));
app.use('/api/admin', require('./routes/admin'));

// Health check
app.get('/api/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'OK', message: 'AlumFactory API is running', database: 'connected' });
  } catch (error) {
    res.status(500).json({ status: 'ERROR', message: 'Database connection failed', database: 'disconnected' });
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ 
    success: false, 
    message: 'Something went wrong!', 
    error: process.env.NODE_ENV === 'development' ? err.message : undefined 
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📱 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🔑 JWT_SECRET loaded: ${process.env.JWT_SECRET ? '✅ Yes' : '❌ No - Login will fail!'}`);
  if (!process.env.JWT_SECRET) {
    console.error('⚠️  WARNING: JWT_SECRET is not set. Please create a .env file with JWT_SECRET.');
  }
});

