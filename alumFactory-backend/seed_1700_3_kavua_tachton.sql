-- ============================================================
-- מוצר: 1700 הזזה - 3 נתיבים עם קבוע תחתון
-- H = גובה (length). H1 = גובה − אורך קבוע = אורך חלון. H2 = גובה − אורך חלון = אורך קבוע.
-- רוחב זיגוג L/3-39, גובה זיגוג H1-150 כמות 3. רוחב זיגוג לקבוע L/3-49, גובה זיגוג לקבוע H2-27 כמות 3.
-- ============================================================
SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci;

-- סוגי מידה (הוספה אם חסרים)
INSERT INTO measurement_types (name_he, description) VALUES
('מסילה עליונה', 'Upper Track'),
('חציץ – מעבר לקבוע', 'Divider - Passage to Fixed'),
('מזוזה', 'Mzoza'),
('כנף - עליון/תחתון', 'Wing - Up/Down'),
('כנף צד', 'Side Wing'),
('שולב', 'Sholev'),
('איש קטן וגדול', 'Small and Large Person'),
('קבוע – תחתון', 'Fixed - Bottom'),
('קבוע – צד', 'Fixed - Side'),
('חציץ', 'Divider'),
('סרגל זיגוג לקבוע – רוחב', 'Glazing Bar for Fixed - Width'),
('סרגל זיגוג לקבוע – גובה', 'Glazing Bar for Fixed - Height'),
('הלבשה פנימית רוחב', 'Inner Dressing Width'),
('הלבשה פנימית גובה', 'Inner Dressing Height'),
('הלבשה חיצונית רוחב', 'Outer Dressing Width'),
('הלבשה חיצונית גובה', 'Outer Dressing Height'),
('רוחב זיגוג', 'Glazing Width'),
('גובה זיגוג', 'Glazing Height'),
('רוחב זיגוג לקבוע', 'Fixed Glazing Width'),
('גובה זיגוג לקבוע', 'Fixed Glazing Height')
ON DUPLICATE KEY UPDATE name_he = name_he;

SET @category_id = (SELECT category_id FROM categories WHERE name = 'חלון' COLLATE utf8mb4_unicode_ci LIMIT 1);
INSERT INTO products (product_number, name, base_price, category_id)
VALUES ('1700-3-kavua-tachton', '1700 הזזה - 3 נתיבים עם קבוע תחתון', 0.00, @category_id)
ON DUPLICATE KEY UPDATE name = VALUES(name), category_id = VALUES(category_id);

SET @product_id = (SELECT product_id FROM products WHERE product_number = '1700-3-kavua-tachton' COLLATE utf8mb4_unicode_ci LIMIT 1);
DELETE FROM product_formulas WHERE product_id = @product_id;

-- 04924 מסילה עליונה, 1, L−27
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width-27', 1, '04924'
FROM measurement_types WHERE name_he = 'מסילה עליונה' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04928 חיץ – מעבר לקבוע, 1, L−27
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width-27', 1, '04928'
FROM measurement_types WHERE name_he = 'חציץ – מעבר לקבוע' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04923 מזוזה, 2, H
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length', 2, '04923'
FROM measurement_types WHERE name_he = 'מזוזה' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04933 כנף – עליון/תחתון, 6, L/3−3
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width/3-3', 6, '04933'
FROM measurement_types WHERE name_he = 'כנף - עליון/תחתון' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04931 כנף – צד, 2, H1−80.5
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'hight1-80.5', 2, '04931'
FROM measurement_types WHERE name_he = 'כנף צד' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04932 שולב, 4, H1−80.5
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'hight1-80.5', 4, '04932'
FROM measurement_types WHERE name_he = 'שולב' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 05624 איש קטן וגדול, 1, 30
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, '30', 1, '05624'
FROM measurement_types WHERE name_he = 'איש קטן וגדול' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04919 קבוע – תחתון, 1, L−27
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width-27', 1, '04919'
FROM measurement_types WHERE name_he = 'קבוע – תחתון' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04920 קבוע – צד, 2, H2−17
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'hight2-17', 2, '04920'
FROM measurement_types WHERE name_he = 'קבוע – צד' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04707 חיץ, 2, H2−17
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'hight2-17', 2, '04707'
FROM measurement_types WHERE name_he = 'חציץ' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- *** סרגל זיגוג לקבוע – רוחב, 6, L/3−39
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width/3-39', 6, '***'
FROM measurement_types WHERE name_he = 'סרגל זיגוג לקבוע – רוחב' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- *** סרגל זיגוג לקבוע – גובה, 6, H2−22
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'hight2-22', 6, '***'
FROM measurement_types WHERE name_he = 'סרגל זיגוג לקבוע – גובה' COLLATE utf8mb4_unicode_ci LIMIT 1;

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

-- רוחב זיגוג L/3-39, כמות 3
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width/3-39', 3, NULL
FROM measurement_types WHERE name_he = 'רוחב זיגוג' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- גובה זיגוג H1-150, כמות 3
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'hight1-150', 3, NULL
FROM measurement_types WHERE name_he = 'גובה זיגוג' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- רוחב זיגוג לקבוע L/3-49, כמות 3
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width/3-49', 3, NULL
FROM measurement_types WHERE name_he = 'רוחב זיגוג לקבוע' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- גובה זיגוג לקבוע H2-27, כמות 3
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'hight2-27', 3, NULL
FROM measurement_types WHERE name_he = 'גובה זיגוג לקבוע' COLLATE utf8mb4_unicode_ci LIMIT 1;
