-- ============================================================
-- מוצר: דלת הזזה 7600 - 3 נתיבים, 3 כנפיים (זיגוג 8 מ"מ)
-- מס' פרופיל | תיאור | כמות | מידת חיתוך
-- ============================================================
SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci;

INSERT INTO measurement_types (name_he, description) VALUES
('מסילה עליונה', 'Upper Track'),
('מזוזה', 'Mzoza'),
('מסילה תחתונה', 'Lower Track'),
('מכסה לנתיב-תחתון (מאולגן)', 'Track/Bottom Cover (Aligned)'),
('כנף עליון/תחתון', 'Wing Up/Down'),
('כנף – צד', 'Side Wing'),
('כנף אמצעית – עליון/תחתון', 'Center Wing Up/Down'),
('שולב', 'Sholev'),
('מכסה לשולב', 'Sholev Cover'),
('שולב מחוזק', 'Reinforced Sholev'),
('הלבשה חיצונית רוחב', 'External Dressing Width'),
('הלבשה חיצונית גובה', 'External Dressing Height'),
('רוחב זיגוג', 'Glazing Width'),
('גובה זיגוג', 'Glazing Height')
ON DUPLICATE KEY UPDATE name_he = name_he;

SET @category_id = (SELECT category_id FROM categories WHERE name = 'חלון' COLLATE utf8mb4_unicode_ci LIMIT 1);
INSERT INTO products (product_number, name, base_price, category_id)
VALUES ('7600-3-3kanafim', 'דלת הזזה 7600 - 3 נתיבים, 3 כנפיים (זיגוג 8 מ"מ)', 0.00, @category_id)
ON DUPLICATE KEY UPDATE name = VALUES(name), category_id = VALUES(category_id);

SET @product_id = (SELECT product_id FROM products WHERE product_number = '7600-3-3kanafim' COLLATE utf8mb4_unicode_ci LIMIT 1);
DELETE FROM product_formulas WHERE product_id = @product_id;

-- 07541 מסילה עליונה | 1 | L-27
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width-27', 1, '07541'
FROM measurement_types WHERE name_he = 'מסילה עליונה' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 07519 מזוזה | 2 | H
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length', 2, '07519'
FROM measurement_types WHERE name_he = 'מזוזה' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 07620 מסילה תחתונה | 1 | L-27
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width-27', 1, '07620'
FROM measurement_types WHERE name_he = 'מסילה תחתונה' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 07466 מכסה לנתיב-תחתון (מאולגן) | 3 | L-27
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width-27', 3, '07466'
FROM measurement_types WHERE name_he = 'מכסה לנתיב-תחתון (מאולגן)' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 07516 כנף – עליון/תחתון | 4 | L/3-11
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width/3-11', 4, '07516'
FROM measurement_types WHERE name_he = 'כנף עליון/תחתון' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 07516 כנף – צד | 2 | H-53
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length-53', 2, '07516'
FROM measurement_types WHERE name_he = 'כנף – צד' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 07516 כנף אמצעית – עליון/תחתון | 2 | L/3-70.5
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width/3-70.5', 2, '07516'
FROM measurement_types WHERE name_he = 'כנף אמצעית – עליון/תחתון' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 07464 שולב | 2 | H-56
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length-56', 2, '07464'
FROM measurement_types WHERE name_he = 'שולב' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 07465 מכסה לשולב | 4 | H-56
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length-56', 4, '07465'
FROM measurement_types WHERE name_he = 'מכסה לשולב' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 07467 שולב מחוזק | 2 | H-56
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length-56', 2, '07467'
FROM measurement_types WHERE name_he = 'שולב מחוזק' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 03911 הלבשה חיצונית רוחב | 2 | L-23
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width-23', 2, '03911'
FROM measurement_types WHERE name_he = 'הלבשה חיצונית רוחב' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 03911 הלבשה חיצונית גובה | 4 | H
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length', 4, '03911'
FROM measurement_types WHERE name_he = 'הלבשה חיצונית גובה' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- רוחב זיגוג L/3-45, גובה זיגוג H-146, כמות 3
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width/3-45', 1, NULL
FROM measurement_types WHERE name_he = 'רוחב זיגוג' COLLATE utf8mb4_unicode_ci LIMIT 1;

INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length-146', 1, NULL
FROM measurement_types WHERE name_he = 'גובה זיגוג' COLLATE utf8mb4_unicode_ci LIMIT 1;
