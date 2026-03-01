-- ============================================================
-- מוצר: דלת הזזה 7600 - 3 נתיבים - 2 כנפיים זכוכית, כנף אחת רשת (זיגוג 5+0.76+5 מ"מ)
-- מס' פרופיל | תיאור | כמות | מידת חיתוך
-- ============================================================
SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci;

INSERT INTO measurement_types (name_he, description) VALUES
('מסילה עליונה', 'Upper Track'),
('מזוזה', 'Mzoza'),
('שתל למזוזה', 'Mzoza Insert'),
('מסילה תחתונה', 'Lower Track'),
('מכסה לכנף/תחתון (מאולגן)', 'Wing/Bottom Cover (Aligned)'),
('כנף עליון/תחתון', 'Wing Up/Down'),
('כנף – צד', 'Side Wing'),
('שולב', 'Sholev'),
('מכסה לשולב', 'Sholev Cover'),
('שולב מחוזק', 'Reinforced Sholev'),
('כנף רשת – עליון/תחתון', 'Net Wing Up/Down'),
('כנף רשת – צד', 'Net Wing Side'),
('הלבשה חיצונית רוחב', 'External Dressing Width'),
('הלבשה חיצונית גובה', 'External Dressing Height'),
('רוחב זיגוג', 'Glazing Width'),
('גובה זיגוג', 'Glazing Height')
ON DUPLICATE KEY UPDATE name_he = name_he;

SET @category_id = (SELECT category_id FROM categories WHERE name = 'חלון' COLLATE utf8mb4_unicode_ci LIMIT 1);
INSERT INTO products (product_number, name, base_price, category_id)
VALUES ('7600-3-2glass-1reshet', 'דלת הזזה 7600 - 3 נתיבים - 2 כנפיים זכוכית, כנף אחת רשת (זיגוג 5+0.76+5 מ"מ)', 0.00, @category_id)
ON DUPLICATE KEY UPDATE name = VALUES(name), category_id = VALUES(category_id);

SET @product_id = (SELECT product_id FROM products WHERE product_number = '7600-3-2glass-1reshet' COLLATE utf8mb4_unicode_ci LIMIT 1);
DELETE FROM product_formulas WHERE product_id = @product_id;

-- 07541 מסילה עליונה | 1 | L-27
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width-27', 1, '07541'
FROM measurement_types WHERE name_he = 'מסילה עליונה' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 07519 מזוזה | 2 | H
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length', 2, '07519'
FROM measurement_types WHERE name_he = 'מזוזה' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 05922 שתל למזוזה | 2 | H-75.5
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length-75.5', 2, '05922'
FROM measurement_types WHERE name_he = 'שתל למזוזה' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 07620 מסילה תחתונה | 1 | L-27
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width-27', 1, '07620'
FROM measurement_types WHERE name_he = 'מסילה תחתונה' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 07466 מכסה לכנף-תחתון (מאולגן) | 3 | L-27
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width-27', 3, '07466'
FROM measurement_types WHERE name_he = 'מכסה לכנף/תחתון (מאולגן)' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 07516 כנף – עליון/תחתון | 4 | L/2-33
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width/2-33', 4, '07516'
FROM measurement_types WHERE name_he = 'כנף עליון/תחתון' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 07516 כנף – צד | 2 | H-53
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length-53', 2, '07516'
FROM measurement_types WHERE name_he = 'כנף – צד' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 07464 שולב | 1 | H-56
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length-56', 1, '07464'
FROM measurement_types WHERE name_he = 'שולב' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 07465 מכסה לשולב | 2 | H-56
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length-56', 2, '07465'
FROM measurement_types WHERE name_he = 'מכסה לשולב' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 07467 שולב מחוזק | 1 | H-56
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length-56', 1, '07467'
FROM measurement_types WHERE name_he = 'שולב מחוזק' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 07525 כנף רשת – עליון/תחתון | 2 | L/2-6
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width/2-6', 2, '07525'
FROM measurement_types WHERE name_he = 'כנף רשת – עליון/תחתון' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 07525 כנף רשת – צד | 2 | H-53
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length-53', 2, '07525'
FROM measurement_types WHERE name_he = 'כנף רשת – צד' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 03911 הלבשה חיצונית רוחב | 2 | L-23
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width-23', 2, '03911'
FROM measurement_types WHERE name_he = 'הלבשה חיצונית רוחב' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 03911 הלבשה חיצונית גובה | 4 | H
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length', 4, '03911'
FROM measurement_types WHERE name_he = 'הלבשה חיצונית גובה' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- רוחב זיגוג L/2-67, גובה זיגוג H-146, כמות 2
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width/2-67', 1, NULL
FROM measurement_types WHERE name_he = 'רוחב זיגוג' COLLATE utf8mb4_unicode_ci LIMIT 1;

INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length-146', 1, NULL
FROM measurement_types WHERE name_he = 'גובה זיגוג' COLLATE utf8mb4_unicode_ci LIMIT 1;
