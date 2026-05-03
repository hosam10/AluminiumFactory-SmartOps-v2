# הגדרת דף המנהל (Admin Panel)

## 1. הרצת מיגרציה – עמודת `is_active`

בטרמינל (מתיקיית `alumFactory-backend`):

```bash
mysql -u USER -p DATABASE_NAME < migrations/add_is_active_and_admin.sql
```

או ב-phpMyAdmin: להריץ את התוכן של `migrations/add_is_active_and_admin.sql`:

```sql
ALTER TABLE users ADD COLUMN is_active TINYINT(1) NOT NULL DEFAULT 1;
```

(אם העמודה כבר קיימת – להתעלם משגיאת "column already exists".)

## 2. הפיכת משתמש למנהל

להגדיר משתמש קיים כמנהל (להחליף את האימייל):

```sql
UPDATE users SET role = 'admin' WHERE email = 'your-admin@example.com';
```

או ליצור מנהל חדש דרך ההרשמה באפליקציה, ואז להריץ את ה-`UPDATE` למעלה עם האימייל שלו.

## 3. כניסה לדף המנהל

- **באפליקציה:** בדף ההתחברות הרגיל – ללחוץ על "מנהל מערכת? התחבר כאן".
- **ישירות:** לפתוח את הנתיב `/admin` (למשל `http://localhost:8081/admin` ב-web).

להזין **אימייל** ו**סיסמה** של משתמש עם `role = 'admin'`.

## 4. מה עושה דף המנהל

- **טבלת משתמשים:** כל המשתמשים עם פרטיהם (שם, אימייל, מפעל, תפקיד).
- **עמודת גישה (0/1):** מתג לכל משתמש:
  - **1** = יכול להתחבר למערכת.
  - **0** = חסום, לא יכול להתחבר.

מנהל יכול לחסום/לפתוח גישה בלחיצה על המתג.
