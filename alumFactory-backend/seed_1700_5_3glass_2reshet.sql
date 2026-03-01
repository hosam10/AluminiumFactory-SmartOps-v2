-- ============================================================
-- מוצר: חלון הזזה 1700 - 5 נתיבים - 3 כנפיים זכוכית 6 מ"מ, 2 כנפיים רשת
-- זיגוג: רוחב L/3−39, גובה H−124, כמות 3
-- ============================================================
SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci;

INSERT INTO measurement_types (name_he, description) VALUES
('מסילה עליונה/תחתונה', 'Upper/Lower Track'),
('מזוזה', 'Mzoza'),
('שתל למזוזה', 'Sill for Mzoza'),
('מתאם בין מסילה לאטם פרצים', 'Track to Seal Adapter'),
('כנף – עליון/תחתון', 'Wing - Up/Down'),
('כנף – צד', 'Side Wing'),
('כנף – שולב', 'Wing - Sholev'),
('כנף צד לרשת', 'Side Wing for Net'),
('מעבר לרשת – רוחב', 'Net Transition - Width'),
('מעבר לרשת – גובה', 'Net Transition - Height'),
('מברשת לכנף רשת', 'Brush for Net Wing'),
('הלבשה – רוחב', 'Dressing - Width'),
('הלבשה – גובה', 'Dressing - Height'),
('זווית 25×10×2', 'Angle 25x10x2'),
('רוחב זיגוג', 'Glazing Width'),
('גובה זיגוג', 'Glazing Height')
ON DUPLICATE KEY UPDATE name_he = name_he;

SET @category_id = (SELECT category_id FROM categories WHERE name = 'חלון' COLLATE utf8mb4_unicode_ci LIMIT 1);
INSERT INTO products (product_number, name, base_price, category_id)
VALUES ('1700-5-3glass-2reshet', 'חלון הזזה 1700 - 5 נתיבים - 3 כנפיים זכוכית 6 מ"מ, 2 כנפיים רשת', 0.00, @category_id)
ON DUPLICATE KEY UPDATE name = VALUES(name), category_id = VALUES(category_id);

SET @product_id = (SELECT product_id FROM products WHERE product_number = '1700-5-3glass-2reshet' COLLATE utf8mb4_unicode_ci LIMIT 1);
DELETE FROM product_formulas WHERE product_id = @product_id;

-- 05429 מסילה עליונה/תחתונה, 2, L − 27
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width-27', 2, '05429'
FROM measurement_types WHERE name_he = 'מסילה עליונה/תחתונה' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 05430 מזוזה, 2, H
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length', 2, '05430'
FROM measurement_types WHERE name_he = 'מזוזה' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04950 שתל למזוזה, 3, H − 26
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length-26', 3, '04950'
FROM measurement_types WHERE name_he = 'שתל למזוזה' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 05624 מתאם בין מסילה לאטם פרצים, 2, 30
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, '30', 2, '05624'
FROM measurement_types WHERE name_he = 'מתאם בין מסילה לאטם פרצים' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04903 כנף – עליון/תחתון, 10, L/3 − 3
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width/3-3', 10, '04903'
FROM measurement_types WHERE name_he = 'כנף – עליון/תחתון' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04901 כנף – צד, 2, H − 55
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length-55', 2, '04901'
FROM measurement_types WHERE name_he = 'כנף – צד' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04902 כנף – שולב, 6, H − 55
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length-55', 6, '04902'
FROM measurement_types WHERE name_he = 'כנף – שולב' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04937 כנף צד לרשת, 2, H − 55
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length-55', 2, '04937'
FROM measurement_types WHERE name_he = 'כנף צד לרשת' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04949 מעבר לרשת – רוחב, 4, L/3 − 45
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width/3-45', 4, '04949'
FROM measurement_types WHERE name_he = 'מעבר לרשת – רוחב' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04949 מעבר לרשת – גובה, 4, H − 131
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length-131', 4, '04949'
FROM measurement_types WHERE name_he = 'מעבר לרשת – גובה' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 06505 מברשת לכנף רשת, 1, H − 55
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length-55', 1, '06505'
FROM measurement_types WHERE name_he = 'מברשת לכנף רשת' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 05967 הלבשה – רוחב, 2, L + 50
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width+50', 2, '05967'
FROM measurement_types WHERE name_he = 'הלבשה – רוחב' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 05967 הלבשה – גובה, 2, H + 50
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length+50', 2, '05967'
FROM measurement_types WHERE name_he = 'הלבשה – גובה' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 03029 זווית 25×10×2, 1, L − 27
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width-27', 1, '03029'
FROM measurement_types WHERE name_he = 'זווית 25×10×2' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- רוחב זיגוג + גובה זיגוג: שניהם ביחד כמות 3 (רוחב 2, גובה 1)
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width/3-39', 2, NULL
FROM measurement_types WHERE name_he = 'רוחב זיגוג' COLLATE utf8mb4_unicode_ci LIMIT 1;

INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length-124', 1, NULL
FROM measurement_types WHERE name_he = 'גובה זיגוג' COLLATE utf8mb4_unicode_ci LIMIT 1;
