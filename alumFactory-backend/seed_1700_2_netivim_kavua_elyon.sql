-- Insert product "1700 הזזה – 2 נתיבים עם קבוע עליון" (הרצה פעם אחת בלבד)
-- קבוע מלמעלה, חלון מלמטה. hight1 = fixed_length (אורך הקבוע), hight2 = length (אורך החלון)
-- אם המוצר כבר קיים במערכת – אל תריץ את הקובץ הזה שוב. השתמש ב: update_1700_2_netivim_kavua_elyon.sql
-- Run after: add_profile_number_to_product_formulas.sql, add_fixed_length_to_measurements.sql
-- Run once: mysql -u USER -p DATABASE < seed_1700_2_netivim_kavua_elyon.sql

SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Add measurement types if they don't exist
INSERT INTO measurement_types (name_he, description) VALUES
('מסילה תחתונה', 'Lower Track'),
('חיץ – מעבר לקבוע עליון', 'Divider - Passage to Upper Fixed'),
('מזוזה לכנף חיצונית', 'Mzoza External Wing'),
('מזוזה לכנף פנימית', 'Mzoza Internal Wing'),
('כנף - עליון/תחתון', 'Wing - Up/Down'),
('כנף צד', 'Side Wing'),
('שולב', 'Sholev'),
('קבוע – עליון', 'Fixed - Top'),
('קבוע – צד', 'Fixed - Side'),
('חציץ', 'Divider'),
('סרגל זיגוג לקבוע – רוחב', 'Glazing Bar for Fixed - Width'),
('סרגל זיגוג לקבוע – גובה', 'Glazing Bar for Fixed - Height'),
('הלבשה רוחב', 'Dressing Width'),
('הלבשה -גובה', 'Dressing Height'),
('רוחב זיגוג לחלון', 'Window Glazing Width'),
('גובה זיגוג לחלון', 'Window Glazing Height'),
('רוחב זיגוג לקבוע', 'Fixed Glazing Width'),
('גובה זיגוג לקבוע', 'Fixed Glazing Height')
ON DUPLICATE KEY UPDATE name_he = name_he;

SET @category_id = (SELECT category_id FROM categories WHERE name = 'חלון' COLLATE utf8mb4_unicode_ci LIMIT 1);
SELECT IF(@category_id IS NULL, 'ERROR: Category "חלון" not found!', CONCAT('Found category_id: ', @category_id)) AS status;

INSERT INTO products (product_number, name, base_price, category_id)
VALUES ('1700-2-kavua-elyon', '1700 הזזה – 2 נתיבים עם קבוע עליון', 0.00, @category_id)
ON DUPLICATE KEY UPDATE name = VALUES(name), category_id = VALUES(category_id);

SET @product_id = (SELECT product_id FROM products WHERE product_number = '1700-2-kavua-elyon' COLLATE utf8mb4_unicode_ci LIMIT 1);
SELECT IF(@product_id IS NULL, 'ERROR: Product not created!', CONCAT('Product ID: ', @product_id)) AS status;

DELETE FROM product_formulas WHERE product_id = @product_id;

-- 04909 מזוזה לכנף חיצונית, 1, hight (H = גובה חלון)
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'hight', 1, '04909'
FROM measurement_types WHERE name_he = 'מזוזה לכנף חיצונית' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04910 מזוזה לכנף פנימית, 1, hight
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'hight', 1, '04910'
FROM measurement_types WHERE name_he = 'מזוזה לכנף פנימית' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04956 מסילה תחתונה, 1, width-27
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width-27', 1, '04956'
FROM measurement_types WHERE name_he = 'מסילה תחתונה' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04903 כנף - עליון/תחתון, 4, width/2-17.5
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width/2-17.5', 4, '04903'
FROM measurement_types WHERE name_he = 'כנף - עליון/תחתון' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04901 כנף צד, 2, hight1-98.5 (H1 = קבוע בקבוע עליון)
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'hight1-98.5', 2, '04901'
FROM measurement_types WHERE name_he = 'כנף צד' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04902 שולב, 2, hight1-98.5
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'hight1-98.5', 2, '04902'
FROM measurement_types WHERE name_he = 'שולב' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04962 חיץ – מעבר לקבוע עליון, 1, width-27
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width-27', 1, '04962'
FROM measurement_types WHERE name_he = 'חיץ – מעבר לקבוע עליון' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04952 קבוע – עליון, 1, width-27
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width-27', 1, '04952'
FROM measurement_types WHERE name_he = 'קבוע – עליון' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04920 קבוע – צד, 2, hight2-17 (H2 = חלון בקבוע עליון)
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'hight2-17', 2, '04920'
FROM measurement_types WHERE name_he = 'קבוע – צד' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04707 חציץ, 1, hight2-7
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'hight2-7', 1, '04707'
FROM measurement_types WHERE name_he = 'חציץ' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- *** סרגל זיגוג לקבוע – רוחב, 4, width/2-44.5
-- הערה (רק למוצר 1700 הזזה - 2 נתיבים עם קבוע עליון): *** = בהתאם לעובי הזיגוג (ראה קטלוג קליל 4300)
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width/2-44.5', 4, '***'
FROM measurement_types WHERE name_he = 'סרגל זיגוג לקבוע – רוחב' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- *** סרגל זיגוג לקבוע – גובה, 4, hight2-22
-- הערה (רק למוצר 1700 הזזה - 2 נתיבים עם קבוע עליון): *** = בהתאם לעובי הזיגוג (ראה קטלוג קליל 4300)
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'hight2-22', 4, '***'
FROM measurement_types WHERE name_he = 'סרגל זיגוג לקבוע – גובה' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 03356 הלבשה רוחב, 2, width+49.5
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width+49.5', 2, '03356'
FROM measurement_types WHERE name_he = 'הלבשה רוחב' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 03356 הלבשה – גובה, 2, hight+49.5
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'hight+49.5', 2, '03356'
FROM measurement_types WHERE name_he = 'הלבשה -גובה' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- רוחב זיגוג לחלון, 1, width/2-53
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width/2-53', 1, NULL
FROM measurement_types WHERE name_he = 'רוחב זיגוג לחלון' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- גובה זיגוג לחלון, 1, fixedLength-168 (hight1-168)
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'fixedLength-168', 1, NULL
FROM measurement_types WHERE name_he = 'גובה זיגוג לחלון' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- רוחב זיגוג לקבוע, 1, width/2-55
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width/2-55', 1, NULL
FROM measurement_types WHERE name_he = 'רוחב זיגוג לקבוע' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- גובה זיגוג לקבוע, 1, length-27 (hight2-27)
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length-27', 1, NULL
FROM measurement_types WHERE name_he = 'גובה זיגוג לקבוע' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- Verify
SELECT p.product_number, p.name AS product_name, mt.name_he AS formula_label, pf.formula, pf.quantity, pf.profile_number AS מס_פרופיל
FROM products p
JOIN product_formulas pf ON p.product_id = pf.product_id
JOIN measurement_types mt ON pf.type_id = mt.type_id
WHERE p.product_number = '1700-2-kavua-elyon'
ORDER BY pf.product_id, mt.name_he;
