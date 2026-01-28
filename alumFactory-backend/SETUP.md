# Backend Setup Guide

## Quick Start

1. **Install Dependencies**
   ```bash
   cd alumFactory-backend
   npm install
   ```

2. **Set Up Environment Variables**
   - Copy `.env.example` to `.env`
   - Update the values in `.env`:
     ```env
     PORT=3000
     MONGODB_URI=mongodb://localhost:27017/alumfactory
     JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
     CORS_ORIGINS=http://localhost:8081,http://localhost:19006
     ```

3. **Start MongoDB**
   - If using local MongoDB, make sure it's running
   - Or use MongoDB Atlas (cloud) and update `MONGODB_URI`

4. **Run the Server**
   ```bash
   # Development mode (with auto-reload)
   npm run dev
   
   # Production mode
   npm start
   ```

5. **Test the API**
   - Server should be running on `http://localhost:3000`
   - Test health endpoint: `http://localhost:3000/api/health`

## Frontend Configuration

Update your frontend `.env` or `app.json` to include:

```env
EXPO_PUBLIC_API_URL=http://localhost:3000/api
```

For mobile devices, use your computer's IP address:
```env
EXPO_PUBLIC_API_URL=http://192.168.1.XXX:3000/api
```

## MySQL Setup

### Using phpMyAdmin
1. Open phpMyAdmin
2. Create database `alum_Factory` (if not exists)
3. Import or run the SQL schema provided
4. Update `.env` with your MySQL credentials:
   ```env
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=your_password
   DB_NAME=alum_Factory
   ```

### Using MySQL Command Line
1. Login to MySQL: `mysql -u root -p`
2. Create database: `CREATE DATABASE alum_Factory;`
3. Use database: `USE alum_Factory;`
4. Run your SQL schema file

## Troubleshooting

### Port Already in Use
- Change `PORT` in `.env` to a different port (e.g., 3001)

### MySQL Connection Error
- Check if MySQL is running
- Verify database credentials in `.env`
- Ensure database `alum_Factory` exists
- Check if all tables are created (run your SQL schema)

### CORS Errors
- Add your frontend URL to `CORS_ORIGINS` in `.env`
- For mobile, use your computer's IP address

