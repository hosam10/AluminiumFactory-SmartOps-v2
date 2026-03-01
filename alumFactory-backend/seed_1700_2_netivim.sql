-- Add רוחב זיגוג (width/2-53) and גובה זיגוג (length-137) to product "1700 - 2 נתיבים"
-- Run this script to add/update these formulas in the database

SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Ensure measurement types exist
INSERT INTO measurement_types (name_he, description) VALUES
('רוחב זיגוג', 'Width Glazing'),
('גובה זיגוג', 'Height Glazing')
ON DUPLICATE KEY UPDATE name_he = name_he;

-- Get category_id for "חלון"
SET @category_id = (SELECT category_id FROM categories WHERE name = 'חלון' COLLATE utf8mb4_unicode_ci LIMIT 1);

-- Insert the product if it doesn't exist (or get existing product_id)
INSERT INTO products (product_number, name, base_price, category_id)
VALUES ('1700-2', '1700 - 2 נתיבים', 0.00, @category_id)
ON DUPLICATE KEY UPDATE name = VALUES(name), category_id = VALUES(category_id);

SET @product_id = (SELECT product_id FROM products WHERE name = '1700 - 2 נתיבים' COLLATE utf8mb4_unicode_ci LIMIT 1);

SELECT IF(@product_id IS NULL, 'ERROR: Product not found!', CONCAT('Product ID: ', @product_id)) AS status;

-- Remove existing רוחב זיגוג / גובה זיגוג formulas for this product (so we can re-insert)
DELETE pf FROM product_formulas pf
JOIN measurement_types mt ON pf.type_id = mt.type_id
WHERE pf.product_id = @product_id
  AND (mt.name_he = 'רוחב זיגוג' COLLATE utf8mb4_unicode_ci
       OR mt.name_he = 'רוחב זגג' COLLATE utf8mb4_unicode_ci
       OR mt.name_he = 'גובה זיגוג' COLLATE utf8mb4_unicode_ci
       OR mt.name_he = 'גובה זגג' COLLATE utf8mb4_unicode_ci);

-- רוחב זיגוג: width/2 - 53
INSERT INTO product_formulas (product_id, type_id, formula, quantity)
SELECT @product_id, type_id, 'width/2 - 53', 1
FROM measurement_types
WHERE name_he = 'רוחב זיגוג' COLLATE utf8mb4_unicode_ci
   OR name_he = 'רוחב זגג' COLLATE utf8mb4_unicode_ci
LIMIT 1;

-- גובה זיגוג: length - 137
INSERT INTO product_formulas (product_id, type_id, formula, quantity)
SELECT @product_id, type_id, 'length - 137', 1
FROM measurement_types
WHERE name_he = 'גובה זיגוג' COLLATE utf8mb4_unicode_ci
   OR name_he = 'גובה זגג' COLLATE utf8mb4_unicode_ci
LIMIT 1;

-- Verify
SELECT
  p.product_id,
  p.name AS product_name,
  mt.name_he AS formula_label,
  pf.formula,
  pf.quantity
FROM products p
JOIN product_formulas pf ON p.product_id = pf.product_id
JOIN measurement_types mt ON pf.type_id = mt.type_id
WHERE p.name = '1700 - 2 נתיבים' COLLATE utf8mb4_unicode_ci
ORDER BY mt.name_he;
