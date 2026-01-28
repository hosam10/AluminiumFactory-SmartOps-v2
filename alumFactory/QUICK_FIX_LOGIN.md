# Quick Fix for Login Issues

## Step 1: Check Backend is Running

```bash
cd ../alumFactory-backend
npm run dev
```

You should see:
- ✅ MySQL connected successfully
- 🚀 Server running on port 3000

## Step 2: Check API URL

In your frontend, check the console logs. You should see:
- `API Request: http://localhost:3000/api/auth/login POST`
- `Calling login API: http://localhost:3000/api/auth/login`

If you see errors about the URL, set the environment variable:

**Create `.env` file in your frontend root:**
```env
EXPO_PUBLIC_API_URL=http://localhost:3000/api
```

**Or for physical device, use your computer's IP:**
```env
EXPO_PUBLIC_API_URL=http://192.168.1.XXX:3000/api
```

## Step 3: Test Database Connection

Run the test script:
```bash
cd ../alumFactory-backend
node test-login.js
```

This will show:
- Database connection status
- Users table structure
- Existing users
- Password hash format

## Step 4: Check Common Issues

### Issue: "Network request failed"
**Solution:** 
- Backend not running → Start it with `npm run dev`
- Wrong API URL → Check `.env` file
- CORS error → Add your frontend URL to `CORS_ORIGINS` in backend `.env`

### Issue: "Invalid email or password"
**Possible causes:**
1. User doesn't exist in database
2. Password hash doesn't match (if password was created differently)
3. Email case sensitivity

**Solution:**
- Check if user exists: Run `test-login.js`
- Try creating a new user via signup first
- Check backend console for detailed error logs

### Issue: "password_hash is missing"
**Solution:**
- User exists but password_hash column is NULL
- Update the user's password_hash in database
- Or create a new user via signup

## Step 5: Check Console Logs

**Frontend Console:**
- Look for "API Request:" logs
- Look for "Login API response:" logs
- Look for error messages

**Backend Console:**
- Look for "Login attempt:" logs
- Look for "Login error:" logs
- Check for database connection errors

## Step 6: Manual Test

Test the API directly with curl:

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"your-email@example.com\",\"password\":\"your-password\"}"
```

If this works but the app doesn't, the issue is in the frontend API configuration.

## Still Not Working?

1. Check backend console for error messages
2. Check frontend console for error messages
3. Verify database has users with `password_hash` set
4. Make sure MySQL is running
5. Verify `.env` file has correct database credentials

