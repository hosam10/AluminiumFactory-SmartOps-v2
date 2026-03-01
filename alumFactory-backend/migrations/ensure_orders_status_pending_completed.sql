-- ============================================================
-- תיקון: סטטוס ההזמנה לא משתנה ל-COMPLETED
-- ============================================================
-- סיבה: עמודת status בטבלת orders היא ENUM או חסרה – MySQL דוחה/מתעלם מערך COMPLETED.
-- פתרון: להפוך את status ל-VARCHAR(50) שמקבל גם PENDING וגם COMPLETED.
--
-- איך להריץ (בחר אחת):
-- 1. מתוך שורת פקודה:
--    cd alumFactory-backend
--    mysql -u root -p alum_Factory < migrations/ensure_orders_status_pending_completed.sql
--
-- 2. מתוך MySQL Client / phpMyAdmin:
--    USE alum_Factory;
--    -- ואז להריץ רק את אחד משני ה-ALTER למטה (תלוי אם העמודה קיימת).
-- ============================================================

-- אם העמודה status כבר קיימת (אבל לא מתעדכן ל-COMPLETED) – הרץ רק את זה:
ALTER TABLE orders
  MODIFY COLUMN status VARCHAR(50) NOT NULL DEFAULT 'Pending';

-- אם קיבלת "Unknown column 'status'" – הרץ קודם את זה (הוספת עמודה), ואז את ה-MODIFY למעלה:
-- ALTER TABLE orders
--   ADD COLUMN status VARCHAR(50) NOT NULL DEFAULT 'PENDING'
--   AFTER total_price;

-- אימות: הרץ אחרי ה-ALTER – אמור להראות status עם סוג varchar(50)
-- DESCRIBE orders;
