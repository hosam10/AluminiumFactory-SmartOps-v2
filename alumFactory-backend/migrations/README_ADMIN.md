# Admin panel – התקנה

## 1. הוספת עמודת is_active לטבלת users

הרץ את המיגרציה (פעם אחת):

```bash
cd alumFactory-backend
mysql -u USER -p DATABASE_NAME < migrations/add_is_active_and_admin.sql
```

אם MySQL מציג שהעמודה כבר קיימת, אפשר להתעלם.

## 2. יצירת משתמש מנהל

צור משתמש עם `role = 'admin'` (למשל דרך הרשמה ואז עדכון ב-DB):

```sql
UPDATE users SET role = 'admin' WHERE email = 'your-admin@example.com';
```

או הוסף משתמש מנהל ידנית (החלף סיסמה – hash עם bcrypt):

```sql
-- דוגמה: סיסמה "admin123" (הרץ ב-Node: require('bcryptjs').hashSync('admin123', 12))
INSERT INTO users (full_name, factory_name, email, password_hash, role, is_active)
VALUES ('Admin', NULL, 'admin@example.com', '$2a$12$...', 'admin', 1);
```

## 3. כניסה לדף המנהל

1. באפליקציה: התחברות → "מנהל מערכת? התחבר כאן" או גלישה ל־`/admin`.
2. הזן אימייל וסיסמה של משתמש עם `role = 'admin'`.
3. אחרי התחברות מוצגת טבלת המשתמשים עם עמודת גישה (0/1). 0 = חסום, 1 = יכול להיכנס.
