# העלאת הפרויקט לענן (AlumFactory)

מדריך פריסת **Frontend** (Expo Web) ו-**Backend** (Node.js + MySQL) לענן.

---

## סקירה

| חלק | טכנולוגיה | אופציות ענן מומלצות |
|-----|-----------|----------------------|
| **Frontend** | Expo (React Native Web) | Vercel, Netlify |
| **Backend** | Node.js + Express | Railway, Render, Fly.io |
| **DB** | MySQL | Railway MySQL, PlanetScale, או MySQL ב-VPS |

המדריך מתאר פריסה ב-**Railway** (Backend + MySQL) ו-**Vercel** (Frontend Web).

---

## שלב 1: Backend + MySQL ב-Railway

### 1.1 הרשמה והפרויקט

1. היכנס ל-[railway.app](https://railway.app) והתחבר עם GitHub.
2. **New Project** → **Deploy MySQL** (תבנית MySQL).
3. אחרי ש-MySQL עולה, **Add Service** → **GitHub Repo** ובחר את הריפו (או העלה את תיקיית `alumFactory-backend`).
4. אם הריפו הוא של כל הפרויקט, הגדר **Root Directory** ל-`alumFactory-backend`.

### 1.2 משתני סביבה ב-Railway (Backend)

ב-**Variables** של שירות ה-Backend הוסף:

```env
NODE_ENV=production
PORT=3000
JWT_SECRET=בחר-מפתח-סודי-ארוך-ומאקראי- production

# חיבור ל-MySQL של Railway – אם ה-MySQL באותו פרויקט:
# השתמש ב-Variable References: לחץ "Add Reference" ובחר את שירות MySQL
DB_HOST=${{MySQL.MYSQLHOST}}
DB_PORT=${{MySQL.MYSQLPORT}}
DB_USER=${{MySQL.MYSQLUSER}}
DB_PASSWORD=${{MySQL.MYSQLPASSWORD}}
DB_NAME=${{MySQL.MYSQLDATABASE}}

# CORS – כתובת האתר של ה-Frontend (לאחר שתעלה ל-Vercel)
CORS_ORIGINS=https://your-app.vercel.app,https://www.your-app.vercel.app
```

- אם Railway מספק שמות משתנים שונים (למשל `MYSQL_HOST`), התאם ל-`DB_HOST` וכו' לפי מה שמופיע ב-**Variables** של שירות MySQL.
- **Generate Domain** לשירות ה-Backend ב-Railway (Settings → Networking) – הכתובת תהיה משהו כמו `https://alumfactory-backend-production-xxxx.up.railway.app`.

### 1.3 יצירת הדאטאבייס והטבלאות

- ב-Railway, שירות MySQL מספק חיבור (למשל דרך TCP Proxy או משתנים).
- התחבר למסד (מהמחשב עם MySQL Client או כלי גרפי) עם ה-Host/User/Password מהמשתנים.
- צור את הדאטאבייס אם צריך, ואז הרץ את קבצי ה-SQL מהפרויקט:
  - `alumFactory-backend/INIT_DATABASE.sql`
  - `alumFactory-backend/init-categories.sql`
  - שאר קבצי ה-seed (לפי הצורך).

---

## שלב 2: Frontend (Expo Web) ב-Vercel

### 2.1 בניית הפרויקט ל-Web

מתוך תיקיית **alumFactory** (ה-Frontend):

```bash
cd alumFactory
npm install
npx expo export --platform web
```

זה יוצר תיקיית `dist` (או דומה, תלוי בגרסת Expo).

### 2.2 חיבור ל-Vercel

1. היכנס ל-[vercel.com](https://vercel.com) והתחבר עם GitHub.
2. **Add New** → **Project** → ייבא את הריפו.
3. **Root Directory**: `alumFactory` (או הנתיב לתיקיית ה-Expo).
4. **Build Command**:  
   `npx expo export --platform web`
5. **Output Directory**: `dist` (תואם ל-`app.json` עם `web.output: "static"`).
6. **Environment Variables** ב-Vercel:
   - `EXPO_PUBLIC_API_URL` = כתובת ה-API בענן, למשל:  
     `https://alumfactory-backend-production-xxxx.up.railway.app/api`
   - חשוב: ללא סלאש בסוף (`/api` ולא `/api/`).

### 2.3 CORS ב-Backend

ב-Railway, במשתנה `CORS_ORIGINS` הוסף את כתובת האתר ש-Vercel נותן (למשל `https://alumfactory.vercel.app`). אם יש דומיין מותאם – הוסף גם אותו.

---

## שלב 3: בדיקות

1. **Backend**:  
   `https://YOUR-RAILWAY-URL/api/health`  
   אמור להחזיר `{"status":"OK", "database":"connected"}`.
2. **Frontend**:  
   פתח את האתר ב-Vercel, נסה התחברות ופעולות שמדברות ל-API (מדידות, מוצרים וכו').

---

## משתני סביבה – סיכום

### Backend (Railway)

| משתנה | תיאור |
|--------|--------|
| `PORT` | בדרך כלל 3000 (Railway מזין אוטומטית אם צריך). |
| `JWT_SECRET` | מפתח סודי חזק ל-JWT. |
| `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` | חיבור ל-MySQL. |
| `CORS_ORIGINS` | רשימת מקורות מותרים (מופרדת בפסיק), כולל כתובת ה-Frontend ב-Vercel. |

### Frontend (Vercel)

| משתנה | תיאור |
|--------|--------|
| `EXPO_PUBLIC_API_URL` | כתובת בסיס ל-API, למשל `https://xxx.railway.app/api`. |

---

## אופציות נוספות

- **Render.com**: Backend כ-Web Service, MySQL חיצוני (למשל PlanetScale או Render MySQL).
- **VPS (DigitalOcean, Linode וכו')**: התקנת Node + MySQL על שרת אחד, הרצת Backend עם `pm2`, והגשת קבצי `dist` של Expo דרך Nginx או שרת סטטי.
- **אפליקציות מובייל (iOS/Android)**: בניית אפליקציות עם [EAS Build](https://docs.expo.dev/build/introduction/) והגדרת `EXPO_PUBLIC_API_URL` לכתובת ה-API בענן.

---

## בעיות נפוצות

- **CORS**: וודא ש-`CORS_ORIGINS` כולל בדיוק את כתובת ה-Frontend (כולל `https://`).
- **לא מתחבר ל-API**: וודא ש-`EXPO_PUBLIC_API_URL` נכון ונבנה מחדש אחרי שינוי (Build מחדש ב-Vercel).
- **Database connection failed**: וודא שהמשתנים של MySQL ב-Railway מוגדרים נכון וש-DB קיים ומוגדר.
