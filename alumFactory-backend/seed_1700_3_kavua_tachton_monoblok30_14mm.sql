-- ============================================================
-- מוצר: חלון הזזה 1700 - 3 נתיבים עם קבוע תחתון ומונובלוק 30 (זיגוג 14 מ"מ)
-- H = גובה (length), H1 = גובה − אורך קבוע = אורך חלון, H2 = אורך קבוע. שלב גלילה: כמות n−1.
-- ============================================================
SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci;

-- סוגי מידה (משותפים + ייחודיים למוצר זה)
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
('ארגז תריס – רוחב', 'Shutter Box - Width'),
('ארגז תריס – גובה', 'Shutter Box - Height'),
('מכסה לארגז תריס', 'Shutter Box Cover'),
('ארגז תריס חיצוני', 'External Shutter Box'),
('ווסת לארגז תריס', 'Shutter Box Regulator'),
('מחבר', 'Connector'),
('מסילה לתריס', 'Shutter Track'),
('שלב גלילה', 'Rolling Step'),
('שלב תחתון לנעילה', 'Bottom Lock Step'),
('הלבשה פנימית – רוחב', 'Internal Dressing - Width'),
('הלבשה פנימית – גובה', 'Internal Dressing - Height'),
('רוחב זיגוג', 'Glazing Width'),
('גובה זיגוג', 'Glazing Height'),
('זווית לחיבור ארגז תריס', 'Shutter Box Angle 3/4')
ON DUPLICATE KEY UPDATE name_he = name_he;

SET @category_id = (SELECT category_id FROM categories WHERE name = 'חלון' COLLATE utf8mb4_unicode_ci LIMIT 1);
INSERT INTO products (product_number, name, base_price, category_id)
VALUES ('1700-3-kavua-tachton-monoblok30-14mm', 'חלון הזזה 1700 - 3 נתיבים עם קבוע תחתון ומונובלוק 30 (זיגוג 14 מ"מ)', 0.00, @category_id)
ON DUPLICATE KEY UPDATE name = VALUES(name), category_id = VALUES(category_id);

SET @product_id = (SELECT product_id FROM products WHERE product_number = '1700-3-kavua-tachton-monoblok30-14mm' COLLATE utf8mb4_unicode_ci LIMIT 1);
DELETE FROM product_formulas WHERE product_id = @product_id;

-- 04924 מסילה עליונה, 1, L − 27
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width-27', 1, '04924'
FROM measurement_types WHERE name_he = 'מסילה עליונה' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04928 חיץ – מעבר לקבוע, 1, L − 27
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width-27', 1, '04928'
FROM measurement_types WHERE name_he = 'חציץ – מעבר לקבוע' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04923 מזוזה, 2, H − 280
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length-280', 2, '04923'
FROM measurement_types WHERE name_he = 'מזוזה' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04933 כנף – עליון/תחתון, 6, L/3 − 3
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width/3-3', 6, '04933'
FROM measurement_types WHERE name_he = 'כנף - עליון/תחתון' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04931 כנף – צד, 2, H1 − 80.5
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'hight1-80.5', 2, '04931'
FROM measurement_types WHERE name_he = 'כנף צד' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04932 שולב, 4, H1 − 80.5
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'hight1-80.5', 4, '04932'
FROM measurement_types WHERE name_he = 'שולב' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 05624 איש קטן וגדול, 1, 30
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, '30', 1, '05624'
FROM measurement_types WHERE name_he = 'איש קטן וגדול' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04919 קבוע – תחתון, 1, L − 27
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width-27', 1, '04919'
FROM measurement_types WHERE name_he = 'קבוע – תחתון' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04920 קבוע – צד, 2, H2 − 17
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'hight2-17', 2, '04920'
FROM measurement_types WHERE name_he = 'קבוע – צד' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04707 חיץ, 2, H2 − 17
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'hight2-17', 2, '04707'
FROM measurement_types WHERE name_he = 'חציץ' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- *** סרגל זיגוג לקבוע – רוחב, 6, L/3 − 39
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width/3-39', 6, '***'
FROM measurement_types WHERE name_he = 'סרגל זיגוג לקבוע – רוחב' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- *** סרגל זיגוג לקבוע – גובה, 6, H2 − 22
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'hight2-22', 6, '***'
FROM measurement_types WHERE name_he = 'סרגל זיגוג לקבוע – גובה' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04728 ארגז תריס – רוחב, 2, L
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width', 2, '04728'
FROM measurement_types WHERE name_he = 'ארגז תריס – רוחב' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04728 ארגז תריס – גובה, 2, 280
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, '280', 2, '04728'
FROM measurement_types WHERE name_he = 'ארגז תריס – גובה' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04730 מכסה לארגז תריס, 1, L − 56
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width-56', 1, '04730'
FROM measurement_types WHERE name_he = 'מכסה לארגז תריס' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 03958 ארגז תריס חיצוני, 2, לפי הפתח
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, '1', 2, '03958'
FROM measurement_types WHERE name_he = 'ארגז תריס חיצוני' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 03959 ווסת לארגז תריס, 1, לפי הפתח
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, '1', 1, '03959'
FROM measurement_types WHERE name_he = 'ווסת לארגז תריס' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 03311 מחבר, 1, L − 23
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width-23', 1, '03311'
FROM measurement_types WHERE name_he = 'מחבר' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04188 מסילה לתריס, 2, H1 + H2 + 40
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'hight1+hight2+40', 2, '04188'
FROM measurement_types WHERE name_he = 'מסילה לתריס' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04192 שלב גלילה, n−1, L − 121
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width-121', 1, '04192'
FROM measurement_types WHERE name_he = 'שלב גלילה' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04736 שלב תחתון לנעילה, 1, L − 121
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width-121', 1, '04736'
FROM measurement_types WHERE name_he = 'שלב תחתון לנעילה' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 03358 הלבשה פנימית – רוחב, 2, L + 50
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width+50', 2, '03358'
FROM measurement_types WHERE name_he = 'הלבשה פנימית – רוחב' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 03358 הלבשה פנימית – גובה, 2, H + 50
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length+50', 2, '03358'
FROM measurement_types WHERE name_he = 'הלבשה פנימית – גובה' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- רוחב זיגוג, כמות 3, L/3 − 54
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width/3-54', 3, NULL
FROM measurement_types WHERE name_he = 'רוחב זיגוג' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- גובה זיגוג, כמות 3, H1 − 137
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'hight1-137', 3, NULL
FROM measurement_types WHERE name_he = 'גובה זיגוג' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 00112 זווית לחיבור ארגז תריס, 3/4, 37
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, '37', 1, '00112'
FROM measurement_types WHERE name_he = 'זווית לחיבור ארגז תריס' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- ========== אופציונלי: בדיקה ==========
-- SELECT p.product_number, p.name, mt.name_he AS formula_label, pf.formula, pf.quantity, pf.profile_number
-- FROM products p
-- JOIN product_formulas pf ON p.product_id = pf.product_id
-- JOIN measurement_types mt ON pf.type_id = mt.type_id
-- WHERE p.product_number = '1700-3-kavua-tachton-monoblok30-14mm'
-- ORDER BY mt.name_he;
