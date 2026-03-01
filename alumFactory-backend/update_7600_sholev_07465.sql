-- עדכון נוסחאות מוצר 7600 לפי טבלת המשתמש
-- 07520 מסילה עליונה 1 L-27 | 07517 מזוזה 2 H | 07522 מסילה תחתונה 1 L-27
-- 07466 מכסה לכנף/תחתון (מאולגן) 2 L-27 | 07516 כנף עליון/תחתון 4 L/2-33 | 07516 כנף – צד 2 H-69
-- 07464 שולב 2 H-72 | 07465 מכסה לשולב 2 H-72 | 07529 מכסה למסילה תחתונה 1 L-31
-- 04253 כנף רשת – עליון/תחתון 2 L/2-11 | 04252 כנף רשת – צד 2 H-47.5 | 07524 מעצור לרשת 2 H
-- 03911 הלבשה חיצונית רוחב/גובה
SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci;

SET @product_id = (SELECT product_id FROM products WHERE product_number = '7600-2-netivim-2-kanafim-reshet' COLLATE utf8mb4_unicode_ci LIMIT 1);

-- 07516 כנף – צד | 2 | H-69
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length-69', 2, '07516'
FROM measurement_types WHERE name_he = 'כנף – צד' COLLATE utf8mb4_unicode_ci LIMIT 1
ON DUPLICATE KEY UPDATE formula = VALUES(formula), quantity = VALUES(quantity), profile_number = VALUES(profile_number);

-- 07464 שולב | 2 | H-72
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length-72', 2, '07464'
FROM measurement_types WHERE name_he = 'שולב' COLLATE utf8mb4_unicode_ci LIMIT 1
ON DUPLICATE KEY UPDATE formula = VALUES(formula), quantity = VALUES(quantity), profile_number = VALUES(profile_number);

-- 07465 מכסה לשולב | 2 | H-72
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length-72', 2, '07465'
FROM measurement_types WHERE name_he = 'מכסה לשולב' COLLATE utf8mb4_unicode_ci LIMIT 1
ON DUPLICATE KEY UPDATE formula = VALUES(formula), quantity = VALUES(quantity), profile_number = VALUES(profile_number);

-- 07529 מכסה למסילה תחתונה | 1 | L-31 (הוסף measurement_types אם חסר)
INSERT INTO measurement_types (name_he, description) VALUES ('מכסה למסילה תחתונה', 'Lower Track Cover')
ON DUPLICATE KEY UPDATE name_he = name_he;

INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width-31', 1, '07529'
FROM measurement_types WHERE name_he = 'מכסה למסילה תחתונה' COLLATE utf8mb4_unicode_ci LIMIT 1
ON DUPLICATE KEY UPDATE formula = VALUES(formula), quantity = VALUES(quantity), profile_number = VALUES(profile_number);
