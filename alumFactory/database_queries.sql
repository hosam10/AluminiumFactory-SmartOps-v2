-- שאילתות SQL לעדכון טבלת measurement_types
-- SQL Queries for updating measurement_types table

-- 1. מחיקת "שלבים" (Delete "שלבים")
-- קודם מוחקים את הרשומות הקשורות ב-product_formulas
DELETE FROM product_formulas 
WHERE type_id = 16;

-- אחר כך מוחקים את הסוג עצמו
DELETE FROM measurement_types 
WHERE name_he = 'שלבים' AND type_id = 16;

-- או אם אתה רוצה למחוק לפי name_he בלבד:
-- DELETE FROM product_formulas WHERE type_id IN (SELECT type_id FROM measurement_types WHERE name_he = 'שלבים');
-- DELETE FROM measurement_types WHERE name_he = 'שלבים';

-- 2. הוספת "סוג תריס" (Add "סוג תריס")
-- בדוק אם כבר קיים לפני הוספה
INSERT INTO measurement_types (name_he, description)
SELECT 'סוג תריס', 'Auto-created for סוג תריס'
WHERE NOT EXISTS (
    SELECT 1 FROM measurement_types WHERE name_he = 'סוג תריס'
);

-- 3. בדיקה - הצגת כל הסוגים (Check - Show all types)
SELECT * FROM measurement_types ORDER BY type_id;

-- 4. מחיקת ערכים לא בשימוש - "100" ו-"10" (Delete unused values - "100" and "10")
-- קודם מוחקים את הרשומות הקשורות ב-product_formulas
DELETE FROM product_formulas 
WHERE type_id IN (12, 13);

-- אחר כך מוחקים את הסוגים עצמם
DELETE FROM measurement_types 
WHERE (name_he = '100' AND type_id = 12) OR (name_he = '10' AND type_id = 13);

-- או אם אתה רוצה למחוק לפי name_he בלבד:
-- DELETE FROM product_formulas WHERE type_id IN (SELECT type_id FROM measurement_types WHERE name_he IN ('100', '10'));
-- DELETE FROM measurement_types WHERE name_he IN ('100', '10');

-- 5. הוספת עמודות תריס לטבלת measurements (Add תריס columns to measurements table)
-- קודם בדוק אילו עמודות כבר קיימות:
SELECT COLUMN_NAME 
FROM INFORMATION_SCHEMA.COLUMNS 
WHERE TABLE_SCHEMA = DATABASE() 
  AND TABLE_NAME = 'measurements' 
  AND COLUMN_NAME IN ('taris_hazaza', 'taris', 'taris_type');

-- הרץ רק את השאילתות לעמודות שעדיין לא קיימות:

-- הוספת עמודת "תריס הזזה" (Add "תריס הזזה" column)
-- אם קיבלת שגיאה שהעמודה כבר קיימת, דלג על זה
ALTER TABLE measurements 
ADD COLUMN taris_hazaza VARCHAR(10) NULL COMMENT 'תריס הזזה - yes או no';

-- הוספת עמודת "תריס" (Add "תריס" column)
-- אם קיבלת שגיאה שהעמודה כבר קיימת, דלג על זה
ALTER TABLE measurements 
ADD COLUMN taris VARCHAR(10) NULL COMMENT 'תריס - yes או no';

-- הוספת עמודת "סוג תריס" (Add "סוג תריס" column)
-- אם קיבלת שגיאה שהעמודה כבר קיימת, דלג על זה
-- ALTER TABLE measurements 
-- ADD COLUMN taris_type VARCHAR(50) NULL COMMENT 'סוג תריס - אור או מקוצף';

-- 6. עדכון description אם צריך (Update description if needed)
-- UPDATE measurement_types 
-- SET description = 'Auto-created for סוג תריס' 
-- WHERE name_he = 'סוג תריס';
