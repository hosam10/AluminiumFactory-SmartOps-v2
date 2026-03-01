# MySQL Connection Timeout - Quick Fix Guide

## Problem
```
❌ MySQL connection error: Error: connect ETIMEDOUT
```

This means the Node.js app cannot connect to MySQL server.

## Solution Steps

### Step 1: Start MySQL in XAMPP ⚡

1. **Open XAMPP Control Panel**
   - Look for XAMPP icon in system tray or start menu
   - Or navigate to: `C:\xampp\xampp-control.exe`

2. **Start MySQL Service**
   - Find "MySQL" in the list
   - Click **"Start"** button
   - Wait until it shows "Running" (green)

3. **Verify MySQL is Running**
   - You should see "Running" status
   - Port should show (usually 3306)

### Step 2: Check Database Exists 📊

1. **Open phpMyAdmin**
   - In XAMPP Control Panel, click "Admin" next to MySQL
   - Or go to: `http://localhost/phpmyadmin`

2. **Check if Database Exists**
   - Look for database named `alum_Factory`
   - If it doesn't exist, create it:
     ```sql
     CREATE DATABASE alum_Factory;
     ```

### Step 3: Verify .env Configuration ✅

Check your `.env` file in `alumFactory-backend` folder:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=alum_Factory
```

**Important Notes:**
- `DB_PASSWORD` should be empty `""` if MySQL has no password (XAMPP default)
- If you set a MySQL password, add it here

### Step 4: Check MySQL Port 🔌

XAMPP MySQL usually runs on port **3306** (default).

If your MySQL uses a different port:

1. **Check XAMPP MySQL Port:**
   - In XAMPP Control Panel, MySQL shows the port number
   - Or check: `C:\xampp\mysql\bin\my.ini`

2. **Add Port to .env:**
   ```env
   DB_HOST=localhost
   DB_PORT=3306
   DB_USER=root
   DB_PASSWORD=
   DB_NAME=alum_Factory
   ```

### Step 5: Restart Backend Server 🔄

After fixing the above:

```bash
# Stop current server (Ctrl+C)
cd alumFactory-backend
npm start
# or
npm run dev
```

You should now see:
```
✅ MySQL connected successfully
📊 Database: alum_Factory
🔌 Host: localhost:3306
🚀 Server running on port 3000
```

## Quick Checklist

- [ ] MySQL is running in XAMPP Control Panel
- [ ] Database `alum_Factory` exists in phpMyAdmin
- [ ] `.env` file has correct settings
- [ ] MySQL port matches (usually 3306)
- [ ] Backend server restarted

## Still Not Working?

### Test MySQL Connection Manually

Open Command Prompt and try:

```bash
mysql -u root -p
```

If this works, MySQL is running. If not, MySQL service is not started.

### Check MySQL Service Status

1. Open **Services** (Windows Key + R, type `services.msc`)
2. Look for **MySQL** service
3. Make sure it's **Running**

### Alternative: Use Different Port

If MySQL is on a different port, update `.env`:

```env
DB_PORT=3307  # or whatever port XAMPP MySQL uses
```

### Check Firewall

Windows Firewall might be blocking the connection:
- Temporarily disable firewall to test
- Or add exception for MySQL port (3306)

## Common Issues

### Issue: "Access denied for user 'root'@'localhost'"
**Solution:** Add password to `.env`:
```env
DB_PASSWORD=your_mysql_password
```

### Issue: "Unknown database 'alum_Factory'"
**Solution:** Create database in phpMyAdmin:
```sql
CREATE DATABASE alum_Factory;
```

### Issue: MySQL won't start in XAMPP
**Solution:**
- Check if port 3306 is already in use
- Stop other MySQL services
- Restart XAMPP Control Panel as Administrator

## Need More Help?

Check these files:
- `MYSQL_SETUP.md` - Full database setup guide
- `TROUBLESHOOTING.md` - General troubleshooting
- `INIT_DATABASE.sql` - Database schema file
