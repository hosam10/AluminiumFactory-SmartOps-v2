-- ============================================================
-- מוצר: 4 נתיבים - חלון הזזה (זיגוג 14 מ"מ)
-- L = רוחב, H = גובה (length). ללא אורך קבוע.
-- ============================================================
SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci;

-- סוגי מידה (משותפים; מוסיפים רק אם חסרים)
INSERT INTO measurement_types (name_he, description) VALUES
('מסילה עליונה', 'Upper Track'),
('מסילה תחתונה', 'Lower Track'),
('מזוזה', 'Mzoza'),
('כנף – עליון/תחתון', 'Wing - Up/Down'),
('כנף – צד', 'Side Wing'),
('שולב', 'Sholev'),
('איש קטן וגדול', 'Small and Large Person'),
('הלבשה פנימית – רוחב', 'Internal Dressing - Width'),
('הלבשה פנימית – גובה', 'Internal Dressing - Height'),
('הלבשה חיצונית – רוחב', 'External Dressing - Width'),
('הלבשה חיצונית – גובה', 'External Dressing - Height'),
('רוחב זיגוג', 'Glazing Width'),
('גובה זיגוג', 'Glazing Height')
ON DUPLICATE KEY UPDATE name_he = name_he;

SET @category_id = (SELECT category_id FROM categories WHERE name = 'חלון' COLLATE utf8mb4_unicode_ci LIMIT 1);
INSERT INTO products (product_number, name, base_price, category_id)
VALUES ('1700-4-14mm', '4 נתיבים - חלון הזזה (זיגוג 14 מ"מ)', 0.00, @category_id)
ON DUPLICATE KEY UPDATE name = VALUES(name), category_id = VALUES(category_id);

SET @product_id = (SELECT product_id FROM products WHERE product_number = '1700-4-14mm' COLLATE utf8mb4_unicode_ci LIMIT 1);
DELETE FROM product_formulas WHERE product_id = @product_id;

-- 04944 מסילה עליונה, 1, L − 27
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width-27', 1, '04944'
FROM measurement_types WHERE name_he = 'מסילה עליונה' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04945 מסילה תחתונה, 1, L − 27
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width-27', 1, '04945'
FROM measurement_types WHERE name_he = 'מסילה תחתונה' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04943 מזוזה, 2, H
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length', 2, '04943'
FROM measurement_types WHERE name_he = 'מזוזה' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04933 כנף – עליון/תחתון, 8, L/4 + 4
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width/4+4', 8, '04933'
FROM measurement_types WHERE name_he = 'כנף – עליון/תחתון' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04931 כנף – צד, 2, H − 68
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length-68', 2, '04931'
FROM measurement_types WHERE name_he = 'כנף – צד' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04932 שולב, 6, H − 68
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length-68', 6, '04932'
FROM measurement_types WHERE name_he = 'שולב' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 05624 איש קטן וגדול, 2, 30
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, '30', 2, '05624'
FROM measurement_types WHERE name_he = 'איש קטן וגדול' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 03358 הלבשה פנימית – רוחב, 2, L + 50
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width+50', 2, '03358'
FROM measurement_types WHERE name_he = 'הלבשה פנימית – רוחב' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 03358 הלבשה פנימית – גובה, 2, H + 50
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length+50', 2, '03358'
FROM measurement_types WHERE name_he = 'הלבשה פנימית – גובה' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 03911 הלבשה חיצונית – רוחב, 1, L − 48
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width-48', 1, '03911'
FROM measurement_types WHERE name_he = 'הלבשה חיצונית – רוחב' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 03911 הלבשה חיצונית – גובה, 2, H
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length', 2, '03911'
FROM measurement_types WHERE name_he = 'הלבשה חיצונית – גובה' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- רוחב זיגוג, כמות 4, L/4 − 31
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width/4-31', 4, NULL
FROM measurement_types WHERE name_he = 'רוחב זיגוג' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- גובה זיגוג, כמות 4, H − 137
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length-137', 4, NULL
FROM measurement_types WHERE name_he = 'גובה זיגוג' COLLATE utf8mb4_unicode_ci LIMIT 1;
