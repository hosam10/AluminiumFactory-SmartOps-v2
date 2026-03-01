-- ============================================================
-- מחיקת מה שנוסף: מוצר חלון הזזה 4 נתיבים 2 זכוכית 2 תריס קליל 1200
-- הרץ את הקובץ הזה כדי להסיר את המוצר והנוסחאות מהמסד
-- ============================================================
-- לא דופק בשום דבר אחר:
-- • product_formulas – מוחקים רק שורות של המוצר הזה; שאר המוצרים לא נוגעים.
-- • products – מוחקים רק את השורה של המוצר הזה.
-- • measurement_types – לא נוגעים (שתל למזוזה נשאר; אופציונלי להחזיר ל"שול" בהערה למטה).
-- אם יש מדידות (measurements) שמשתמשות במוצר הזה, המחיקה של המוצר עלולה להיכשל (FK).
-- בדיקה לפני הרצה: SELECT COUNT(*) FROM measurements m JOIN products p ON m.product_id = p.product_id WHERE p.product_number = '1700-4-2glass-2tris-1200';
-- אם יש תוצאה > 0, תצטרך קודם למחוק/לעדכן את המדידות האלו (או להשאיר את המוצר).
-- ============================================================
SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci;

-- 1. מחק נוסחאות המוצר (לפני מחיקת המוצר בגלל FK)
DELETE pf FROM product_formulas pf
INNER JOIN products p ON pf.product_id = p.product_id
WHERE p.product_number = '1700-4-2glass-2tris-1200';

-- 2. מחק את המוצר
DELETE FROM products
WHERE product_number = '1700-4-2glass-2tris-1200';

-- אופציונלי: אם רוצה גם להחזיר את שם סוג המדידה ל"שול למזוזה" (ביטול השינוי שתל למזוזה):
-- UPDATE measurement_types SET name_he = 'שול למזוזה', description = 'Sill for Mzoza' WHERE name_he = 'שתל למזוזה' COLLATE utf8mb4_unicode_ci;
