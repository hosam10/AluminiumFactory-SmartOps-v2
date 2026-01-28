# Login Troubleshooting Guide

## Common Issues and Solutions

### 1. Check if Backend Server is Running

```bash
cd alumFactory-backend
npm run dev
```

You should see:
```
✅ MySQL connected successfully
🚀 Server running on port 3000
```

### 2. Check API URL Configuration

In your frontend, make sure `EXPO_PUBLIC_API_URL` is set correctly:

**For Web/Emulator:**
```env
EXPO_PUBLIC_API_URL=http://localhost:3000/api
```

**For Physical Device:**
```env
EXPO_PUBLIC_API_URL=http://YOUR_COMPUTER_IP:3000/api
```

To find your IP:
- Windows: `ipconfig` (look for IPv4 Address)
- Mac/Linux: `ifconfig` or `ip addr`

### 3. Check Database Connection

Verify your `.env` file in `alumFactory-backend`:
```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=alum_Factory
```

Test connection:
```bash
mysql -u root -p -e "USE alum_Factory; SELECT * FROM users LIMIT 1;"
```

### 4. Check User Table Structure

Make sure your `users` table has these columns:
- `user_id` (BIGINT, PRIMARY KEY, AUTO_INCREMENT)
- `full_name` (VARCHAR)
- `email` (VARCHAR, UNIQUE)
- `password_hash` (VARCHAR)
- `role` (VARCHAR, optional)
- `created_at` (TIMESTAMP)

### 5. Check Password Hash Format

If you have existing users, their passwords might be hashed differently. 

**Option A: If passwords are already bcrypt hashed:**
The login should work as-is.

**Option B: If passwords are plain text or differently hashed:**
You'll need to update them. Create a migration script or update manually.

**Option C: Test with a new user:**
Try signing up a new user first, then login with that user to verify the system works.

### 6. Check CORS Configuration

In `alumFactory-backend/.env`:
```env
CORS_ORIGINS=http://localhost:8081,http://localhost:19006,http://YOUR_IP:19006
```

### 7. Check Browser/Device Console

Open browser DevTools or React Native debugger and check:
- Network requests to `/api/auth/login`
- Console errors
- Response status codes

### 8. Test API Directly

Use curl or Postman to test:

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'
```

### 9. Common Error Messages

**"Invalid email or password"**
- User doesn't exist in database
- Password hash doesn't match
- Email case sensitivity issue

**"Network request failed"**
- Backend server not running
- Wrong API URL
- CORS issue
- Firewall blocking connection

**"Cannot connect to database"**
- MySQL not running
- Wrong database credentials
- Database doesn't exist

### 10. Enable Debug Logging

The backend now logs:
- Login attempts
- User lookup results
- Password comparison results

Check the backend console for detailed error messages.

