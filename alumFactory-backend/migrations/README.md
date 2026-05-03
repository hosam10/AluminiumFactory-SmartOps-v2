# מיגרציות DB – מדידות ומעסיקים

## קישור לקוחות למעסיק (user_id)

כדי שכל מעסיק (משתמש) יראה רק את הלקוחות, ההזמנות והמדידות שלו, הרץ **פעם אחת**:

```bash
# Windows (XAMPP)
c:\xampp\mysql\bin\mysql -u root -p שם_מסד_הנתונים < migrations\add_user_id_to_customers.sql
```

זה מוסיף עמודה `user_id` לטבלת `customers` ומשייך לקוחות קיימים למשתמש הראשון. אחרי זה ה-API מסנן אוטומטית לפי המשתמש המחובר. (הזמנות כבר משתמשות ב-`created_by`.)

---

## הוספת שדות לחלון מתקדמת (צבע, זכוכית, תמונה)

כדי שהמדידה החדשה תישמר עם **כל הפרטים** (מידות, צבע RAL, סוג זכוכית, תמונת תצוגה), הרץ את המיגרציה **פעם אחת**:

### Windows (XAMPP MySQL)

```bash
cd c:\xampp\htdocs\react-native-project\alumFactory-backend
c:\xampp\mysql\bin\mysql -u root -p שם_מסד_הנתונים < migrations\add_advanced_window_fields_to_measurements.sql
```

### Linux / Mac

```bash
cd alumFactory-backend
mysql -u USER -p DATABASE < migrations/add_advanced_window_fields_to_measurements.sql
```

החלף:
- `USER` – משתמש MySQL
- `DATABASE` / `שם_מסד_הנתונים` – שם מסד הנתונים של האפליקציה

אחרי ההרצה יופיעו בטבלת `measurements` העמודות:
- `glass_type` – סוג זכוכית  
- `ral_color_code` – קוד צבע (למשל RAL 9016)  
- `ral_color_name` – שם צבע  
- `image_base64` – תמונת התצוגה (base64)
