-- Insert product "1700 - 4 כנפים - 2 נתיבים" with formulas and quantities
-- Run this script to add the new product to the database

SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Add missing measurement types if they don't exist
INSERT INTO measurement_types (name_he, description) VALUES
('מסילה עליונה', 'Upper Track'),
('מסילה תחתונה', 'Lower Track'),
('מזוזה לכנף חיצונית', 'Mzoza for External Wing'),
('מזוזה לכנף פנימית', 'Mzoza for Internal Wing'),
('כנף - עליון/תחתון', 'Wing - Up/Down'),
('כנף צד', 'Side Wing'),
('שולב', 'Sholev'),
('נושק לכנף', 'Noshek to Wing'),
('כנף רשת עליון/תחתון', 'Net Wing Up/Down'),
('כנף רשת צד', 'Net Wing Side'),
('נושק לרשת', 'Noshek to Net'),
('הלבשה רוחב', 'Width Dressing'),
('הלבשה -גובה', 'Height Dressing'),
('רוחב זיגוג', 'Width Glazing'),
('גובה זיגוג', 'Height Glazing')
ON DUPLICATE KEY UPDATE name_he = name_he;

-- Get category_id for "חלון"
SET @category_id = (SELECT category_id FROM categories WHERE name = 'חלון' COLLATE utf8mb4_unicode_ci LIMIT 1);

-- Check if category exists
SELECT IF(@category_id IS NULL, 'ERROR: Category "חלון" not found!', CONCAT('Found category_id: ', @category_id)) as status;

-- Insert the product (or get existing product_id if it already exists)
INSERT INTO products (product_number, name, base_price, category_id) 
VALUES ('1700-4-2', '1700 - 4 כנפים - 2 נתיבים', 0.00, @category_id)
ON DUPLICATE KEY UPDATE name = VALUES(name), category_id = VALUES(category_id);

-- Get the product_id
SET @product_id = (SELECT product_id FROM products WHERE name = '1700 - 4 כנפים - 2 נתיבים' COLLATE utf8mb4_unicode_ci LIMIT 1);

-- Check if product was created/found
SELECT IF(@product_id IS NULL, 'ERROR: Product not created/found!', CONCAT('Product ID: ', @product_id)) as status;

-- Delete existing formulas for this product (if updating)
DELETE FROM product_formulas WHERE product_id = @product_id;

-- Insert formulas with quantities and profile_number (מס פרופיל)
-- Note: Run migration add_profile_number_to_product_formulas.sql first

-- מסילה עליונה: width - 27, כמות: 1, מס פרופיל: 04911
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width - 27', 1, '04911'
FROM measurement_types
WHERE name_he = 'מסילה עליונה' COLLATE utf8mb4_unicode_ci;

-- מסילה תחתונה: width - 27, כמות: 1, מס פרופיל: 04957
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width - 27', 1, '04957'
FROM measurement_types
WHERE name_he = 'מסילה תחתונה' COLLATE utf8mb4_unicode_ci;

-- מזוזה לכנף פנימית: length (hight), כמות: 2, מס פרופיל: 04910
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length', 2, '04910'
FROM measurement_types
WHERE name_he = 'מזוזה לכנף פנימית' COLLATE utf8mb4_unicode_ci;

-- כנף - עליון/תחתון: width/4 - 10, כמות: 8, מס פרופיל: 04933
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width/4 - 10', 8, '04933'
FROM measurement_types
WHERE name_he = 'כנף - עליון/תחתון' COLLATE utf8mb4_unicode_ci;

-- כנף צד: length - 68, כמות: 4, מס פרופיל: 04931
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length - 68', 4, '04931'
FROM measurement_types
WHERE name_he = 'כנף צד' COLLATE utf8mb4_unicode_ci;

-- שולב: length - 68, כמות: 4, מס פרופיל: 04932
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length - 68', 4, '04932'
FROM measurement_types
WHERE name_he = 'שולב' COLLATE utf8mb4_unicode_ci;

-- נושק לכנף: length - 68, כמות: 1, מס פרופיל: 04921
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length - 68', 1, '04921'
FROM measurement_types
WHERE name_he = 'נושק לכנף' COLLATE utf8mb4_unicode_ci;

-- כנף רשת עליון/תחתון: width/4 - 6, כמות: 4, מס פרופיל: 04253
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width/4 - 6', 4, '04253'
FROM measurement_types
WHERE name_he = 'כנף רשת עליון/תחתון' COLLATE utf8mb4_unicode_ci;

-- כנף רשת צד: length - 66, כמות: 4, מס פרופיל: 04252
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length - 66', 4, '04252'
FROM measurement_types
WHERE name_he = 'כנף רשת צד' COLLATE utf8mb4_unicode_ci;

-- נושק לרשת: length - 66, כמות: 1, מס פרופיל: 04785
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length - 66', 1, '04785'
FROM measurement_types
WHERE name_he = 'נושק לרשת' COLLATE utf8mb4_unicode_ci;

-- הלבשה רוחב: width + 50, כמות: 2, מס פרופיל: 05967
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width + 50', 2, '05967'
FROM measurement_types
WHERE name_he = 'הלבשה רוחב' COLLATE utf8mb4_unicode_ci;

-- הלבשה -גובה: length + 50, כמות: 2, מס פרופיל: 05967
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length + 50', 2, '05967'
FROM measurement_types
WHERE name_he = 'הלבשה -גובה' COLLATE utf8mb4_unicode_ci
   OR name_he = 'הלבשה גובה' COLLATE utf8mb4_unicode_ci
   OR name_he = 'גובה הלבשות' COLLATE utf8mb4_unicode_ci;

-- רוחב זיגוג: width/4 - 45, כמות: 2 (no profile_number)
INSERT INTO product_formulas (product_id, type_id, formula, quantity)
SELECT @product_id, type_id, 'width/4 - 45', 2
FROM measurement_types
WHERE name_he = 'רוחב זיגוג' COLLATE utf8mb4_unicode_ci
   OR name_he = 'רוחב זגג' COLLATE utf8mb4_unicode_ci;

-- גובה זיגוג: length - 137, כמות: 2 (no profile_number)
INSERT INTO product_formulas (product_id, type_id, formula, quantity)
SELECT @product_id, type_id, 'length - 137', 2
FROM measurement_types
WHERE name_he = 'גובה זיגוג' COLLATE utf8mb4_unicode_ci
   OR name_he = 'גובה זגג' COLLATE utf8mb4_unicode_ci;

-- Verify the inserted product and formulas (including profile_number)
SELECT 
  p.product_id,
  p.product_number,
  p.name AS product_name,
  c.name AS category_name,
  mt.name_he AS formula_label,
  pf.formula,
  pf.quantity,
  pf.profile_number AS מס_פרופיל
FROM products p
LEFT JOIN categories c ON p.category_id = c.category_id
LEFT JOIN product_formulas pf ON p.product_id = pf.product_id
LEFT JOIN measurement_types mt ON pf.type_id = mt.type_id
WHERE p.name = '1700 - 4 כנפים - 2 נתיבים' COLLATE utf8mb4_unicode_ci
ORDER BY mt.name_he;
