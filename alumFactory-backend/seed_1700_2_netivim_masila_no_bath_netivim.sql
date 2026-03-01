-- Insert product "חלון הזזה 2 נתיבים עם מסילה תחתונה ללא אמבטיה ונתיב לרשת בינונית"
-- Run after: migration add_profile_number_to_product_formulas.sql
-- Run: mysql -u USER -p DATABASE < seed_1700_2_netivim_masila_no_bath_netivim.sql

SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Add measurement types if they don't exist
INSERT INTO measurement_types (name_he, description) VALUES
('מסילה עליונה', 'Upper Track'),
('מסילה תחתונה', 'Lower Track'),
('מזוזה', 'Mzoza'),
('כנף - עליון/תחתון', 'Wing - Up/Down'),
('כנף צד', 'Side Wing'),
('שולב', 'Sholev'),
('מעצור רשת רוחב', 'Mesh Stop Width'),
('מעצור רשת גובה', 'Mesh Stop Height'),
('כנף רשת עליון/תחתון', 'Net Wing Up/Down'),
('כנף רשת צד', 'Net Wing Side'),
('הלבשה רוחב', 'Dressing Width'),
('הלבשה -גובה', 'Dressing Height'),
('רוחב זיגוג', 'Width Glazing'),
('גובה זיגוג', 'Height Glazing')
ON DUPLICATE KEY UPDATE name_he = name_he;

SET @category_id = (SELECT category_id FROM categories WHERE name = 'חלון' COLLATE utf8mb4_unicode_ci LIMIT 1);
SELECT IF(@category_id IS NULL, 'ERROR: Category "חלון" not found!', CONCAT('Found category_id: ', @category_id)) AS status;

INSERT INTO products (product_number, name, base_price, category_id)
VALUES ('1700-2-masila-no-bath-netivim', 'חלון הזזה 2 נתיבים עם מסילה תחתונה ללא אמבטיה ונתיב לרשת בינונית', 0.00, @category_id)
ON DUPLICATE KEY UPDATE name = VALUES(name), category_id = VALUES(category_id);

SET @product_id = (SELECT product_id FROM products WHERE product_number = '1700-2-masila-no-bath-netivim' COLLATE utf8mb4_unicode_ci LIMIT 1);
SELECT IF(@product_id IS NULL, 'ERROR: Product not created!', CONCAT('Product ID: ', @product_id)) AS status;

DELETE FROM product_formulas WHERE product_id = @product_id;

-- 04953 מסילה עליונה, 1, width - 27
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width - 27', 1, '04953'
FROM measurement_types WHERE name_he = 'מסילה עליונה' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04964 מסילה תחתונה, 1, width - 27
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width - 27', 1, '04964'
FROM measurement_types WHERE name_he = 'מסילה תחתונה' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04954 מזוזה, 2, length (height)
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length', 2, '04954'
FROM measurement_types WHERE name_he = 'מזוזה' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04933 כנף - עליון/תחתון, 4, width/2 - 17.5
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width/2 - 17.5', 4, '04933'
FROM measurement_types WHERE name_he = 'כנף - עליון/תחתון' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04931 כנף צד, 2, length - 54.5
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length - 54.5', 2, '04931'
FROM measurement_types WHERE name_he = 'כנף צד' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04932 שולב, 2, length - 54.5
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length - 54.5', 2, '04932'
FROM measurement_types WHERE name_he = 'שולב' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 05235 מעצור רשת רוחב, 1, width
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width', 1, '05235'
FROM measurement_types WHERE name_he = 'מעצור רשת רוחב' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 05235 מעצור רשת גובה, 2, length
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length', 2, '05235'
FROM measurement_types WHERE name_he = 'מעצור רשת גובה' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04253 כנף רשת עליון/תחתון, 2, width/2-10
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width/2-10', 2, '04253'
FROM measurement_types WHERE name_he = 'כנף רשת עליון/תחתון' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04252 כנף רשת צד, 1, length-47
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length-47', 1, '04252'
FROM measurement_types WHERE name_he = 'כנף רשת צד' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 03356 הלבשה רוחב, 2, width+49.5
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width+49.5', 2, '03356'
FROM measurement_types WHERE name_he = 'הלבשה רוחב' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 03356 הלבשה -גובה, 2, length+49.5
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length+49.5', 2, '03356'
FROM measurement_types WHERE name_he = 'הלבשה -גובה' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- רוחב זיגוג: width/2-53, כמות 1
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT p.product_id, mt.type_id, 'width/2-53', 1, NULL
FROM products p
CROSS JOIN measurement_types mt
WHERE p.product_number = '1700-2-masila-no-bath-netivim' AND mt.name_he = 'רוחב זיגוג'
LIMIT 1;

-- גובה זיגוג: length-124, כמות 1 (זיגוג כמות 2 = רוחב+גובה)
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT p.product_id, mt.type_id, 'length-124', 1, NULL
FROM products p
CROSS JOIN measurement_types mt
WHERE p.product_number = '1700-2-masila-no-bath-netivim' AND mt.name_he = 'גובה זיגוג'
LIMIT 1;

-- Verify
SELECT p.product_number, p.name AS product_name, mt.name_he AS formula_label, pf.formula, pf.quantity, pf.profile_number AS מס_פרופיל
FROM products p
JOIN product_formulas pf ON p.product_id = pf.product_id
JOIN measurement_types mt ON pf.type_id = mt.type_id
WHERE p.product_number = '1700-2-masila-no-bath-netivim'
ORDER BY pf.product_id, mt.name_he;
