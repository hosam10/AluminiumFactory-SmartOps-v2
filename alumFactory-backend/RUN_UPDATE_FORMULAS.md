# עדכון נוסחאות H, H1, H2 במוצרי קבוע עליון / קבוע תחתון

כדי שהאפליקציה תציג נוסחאות עם **H**, **H1**, **H2** (במקום length/fixedLength), צריך להריץ את סקריפטי ה-SQL על מסד הנתונים.

## מה לעשות

1. **פתח טרמינל** בתיקיית הפרויקט (או כל מקום) והרץ את הפקודות הבאות.

2. **קבוע עליון** – עדכון נוסחאות למוצר "1700 הזזה – 2 נתיבים עם קבוע עליון":
   ```bash
   mysql -u root -p שם_מסד_הנתונים < alumFactory-backend/update_1700_2_netivim_kavua_elyon.sql
   ```
   (החלף `root` ב־שם המשתמש ו־`שם_מסד_הנתונים` בשם ה-DB האמיתי.)

3. **קבוע תחתון** – עדכון נוסחאות למוצר "1700 הזזה - 2 נתיבים עם קבוע תחתון":
   ```bash
   mysql -u root -p שם_מסד_הנתונים < alumFactory-backend/update_1700_2_netivim_kavua_tachton.sql
   ```

4. **רענן באפליקציה** – טען מחדש את רשימת המוצרים (pull-to-refresh או יציאה/כניסה למסך) כדי שהנוסחאות החדשות ייטענו מהשרת.

## מה הסקריפטים משנים

- **מוחקים** את כל הנוסחאות הקיימות של המוצר (`DELETE FROM product_formulas WHERE product_id = ...`).
- **מכניסים** שוב את הנוסחאות עם: `hight`, `hight1-98.5` / `hight1-76`, `hight2-17`, `hight2-7`, `hight2-22`, `hight+49.5`, `width-27`, וכו'.

אם לא תריץ את הסקריפטים – המסד יישאר עם הנוסחאות הישנות (למשל `length`, `fixedLength`) והאפליקציה תמשיך להציג אותן.

## דוגמה (XAMPP, משתמש root, DB בשם `alum_factory`)

```bash
cd c:\xampp\htdocs\react-native-project
mysql -u root -p alum_factory < alumFactory-backend/update_1700_2_netivim_kavua_elyon.sql
mysql -u root -p alum_factory < alumFactory-backend/update_1700_2_netivim_kavua_tachton.sql
```

(הזן את סיסמת root כשמבקשים.)
