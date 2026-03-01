-- ============================================================
-- מוצר: 1700 הזזה - 3 נתיבים (2 כנפיים זכוכית, כנף רשת)
-- L = רוחב, H = גובה. רוחב זיגוג L/2−53, גובה זיגוג H−137, כמות 2.
-- ============================================================
SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci;

-- סוגי מידה (הוספה אם חסרים)
INSERT INTO measurement_types (name_he, description) VALUES
('מסילה עליונה', 'Upper Track'),
('מסילה תחתונה', 'Lower Track'),
('מזוזה', 'Mzoza'),
('שתל למזוזה', 'Mzoza Insert'),
('כנף - עליון/תחתון', 'Wing - Up/Down'),
('כנף צד', 'Side Wing'),
('שולב', 'Sholev'),
('איש קטן וגדול', 'Small and Large Person'),
('כנף רשת – עליון/תחתון', 'Mesh Wing - Up/Down'),
('כנף רשת – צד', 'Mesh Wing - Side'),
('כנף רשת – שולב', 'Mesh Wing - Sholev'),
('מעבר לרשת רוחב', 'Passage to Mesh - Width'),
('מעבר לרשת גובה', 'Passage to Mesh - Height'),
('הלבשה פנימית רוחב', 'Inner Dressing Width'),
('הלבשה פנימית גובה', 'Inner Dressing Height'),
('הלבשה חיצונית רוחב', 'Outer Dressing Width'),
('הלבשה חיצונית גובה', 'Outer Dressing Height'),
('רוחב זיגוג', 'Glazing Width'),
('גובה זיגוג', 'Glazing Height')
ON DUPLICATE KEY UPDATE name_he = name_he;

SET @category_id = (SELECT category_id FROM categories WHERE name = 'חלון' COLLATE utf8mb4_unicode_ci LIMIT 1);
INSERT INTO products (product_number, name, base_price, category_id)
VALUES ('1700-3-2-kanafim-zchuchit-reshet', '1700 הזזה - 3 נתיבים (2 כנפיים זכוכית, כנף רשת)', 0.00, @category_id)
ON DUPLICATE KEY UPDATE name = VALUES(name), category_id = VALUES(category_id);

SET @product_id = (SELECT product_id FROM products WHERE product_number = '1700-3-2-kanafim-zchuchit-reshet' COLLATE utf8mb4_unicode_ci LIMIT 1);
DELETE FROM product_formulas WHERE product_id = @product_id;

-- 04924 מסילה עליונה, 1, L−27
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width-27', 1, '04924'
FROM measurement_types WHERE name_he = 'מסילה עליונה' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04925 מסילה תחתונה, 1, L−27
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width-27', 1, '04925'
FROM measurement_types WHERE name_he = 'מסילה תחתונה' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04923 מזוזה, 2, H
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length', 2, '04923'
FROM measurement_types WHERE name_he = 'מזוזה' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04950 שתל למזוזה, 2, H−44
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length-44', 2, '04950'
FROM measurement_types WHERE name_he = 'שתל למזוזה' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04933 כנף – עליון/תחתון, 4, L/2−17.5
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width/2-17.5', 4, '04933'
FROM measurement_types WHERE name_he = 'כנף - עליון/תחתון' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04931 כנף – צד, 2, H−68
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length-68', 2, '04931'
FROM measurement_types WHERE name_he = 'כנף צד' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04932 שולב, 2, H−68
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length-68', 2, '04932'
FROM measurement_types WHERE name_he = 'שולב' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 05624 איש קטן וגדול, 1, 30
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, '30', 1, '05624'
FROM measurement_types WHERE name_he = 'איש קטן וגדול' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04903 כנף רשת – עליון/תחתון, 2, L/2−29
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width/2-29', 2, '04903'
FROM measurement_types WHERE name_he = 'כנף רשת – עליון/תחתון' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04937 כנף רשת – צד, 1, H−68
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length-68', 1, '04937'
FROM measurement_types WHERE name_he = 'כנף רשת – צד' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 06037 כנף רשת – שולב, 1, H−68
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length-68', 1, '06037'
FROM measurement_types WHERE name_he = 'כנף רשת – שולב' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04949 מעבר לרשת רוחב, 2, L/2−71
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width/2-71', 2, '04949'
FROM measurement_types WHERE name_he = 'מעבר לרשת רוחב' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04949 מעבר לרשת גובה, 2, H−144
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length-144', 2, '04949'
FROM measurement_types WHERE name_he = 'מעבר לרשת גובה' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 03358 הלבשה פנימית רוחב, 2, L+50
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width+50', 2, '03358'
FROM measurement_types WHERE name_he = 'הלבשה פנימית רוחב' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 03358 הלבשה פנימית גובה, 2, H+50
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length+50', 2, '03358'
FROM measurement_types WHERE name_he = 'הלבשה פנימית גובה' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 03911 הלבשה חיצונית רוחב, 1, L−48
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width-48', 1, '03911'
FROM measurement_types WHERE name_he = 'הלבשה חיצונית רוחב' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 03911 הלבשה חיצונית גובה, 2, H
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length', 2, '03911'
FROM measurement_types WHERE name_he = 'הלבשה חיצונית גובה' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- רוחב הזיגוג L/2−53, כמות 2
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width/2-53', 2, NULL
FROM measurement_types WHERE name_he = 'רוחב זיגוג' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- גובה הזיגוג H−137, כמות 2
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length-137', 2, NULL
FROM measurement_types WHERE name_he = 'גובה זיגוג' COLLATE utf8mb4_unicode_ci LIMIT 1;
