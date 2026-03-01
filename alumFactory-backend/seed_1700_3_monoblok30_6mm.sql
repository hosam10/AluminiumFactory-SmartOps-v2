-- ============================================================
-- מוצר: חלון הזזה 1700 - 3 נתיבים עם מונובלוק 30 (זיגוג 6 מ"מ)
-- הרצה: פעם אחת (או אחרי עדכון – מוחק ומכניס מחדש נוסחאות)
-- הערה: H = גובה כולל, H1 = גובה חלון (גובה − 280). שלב גלילה: כמות n−1.
-- ============================================================
SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci;

-- סוגי מידה (משותפים + ייחודיים למוצר זה)
INSERT INTO measurement_types (name_he, description) VALUES
('מסילה עליונה', 'Upper Track'),
('מסילה תחתונה', 'Lower Track'),
('מזוזה מורחקת', 'Remote Mzoza'),
('תפס למרחקיה במזוזה מורחקת  (1 לכל 500 מ"מ)', 'Remote Mzoza Bracket per 500mm'),
('כנף – עליון/תחתון', 'Wing - Up/Down'),
('כנף – צד', 'Side Wing'),
('שולב', 'Sholev'),
('איש קטן וגדול', 'Small and Large Person'),
('ארגז תריס – רוחב', 'Shutter Box - Width'),
('ארגז תריס – גובה', 'Shutter Box - Height'),
('מכסה לארגז תריס', 'Shutter Box Cover'),
('סגר עליון לארגז תריס', 'Upper Lock for Shutter Box'),
('ארגז תריס חיצוני', 'External Shutter Box'),
('מחבר', 'Connector'),
('מסילה לתריס', 'Shutter Track'),
('שלב גלילה', 'Rolling Step'),
('שלב תחתון לנעילה', 'Bottom Lock Step'),
('הלבשה פנימית – רוחב', 'Internal Dressing - Width'),
('הלבשה פנימית – גובה', 'Internal Dressing - Height'),
('הלבשה חיצונית', 'External Dressing'),
('רוחב זיגוג', 'Glazing Width'),
('גובה זיגוג', 'Glazing Height'),
('זווית לחיבור ארגז תריס', 'Shutter Box Angle 3/4')
ON DUPLICATE KEY UPDATE name_he = name_he;

SET @category_id = (SELECT category_id FROM categories WHERE name = 'חלון' COLLATE utf8mb4_unicode_ci LIMIT 1);
INSERT INTO products (product_number, name, base_price, category_id)
VALUES ('1700-3-monoblok30-6mm', 'חלון הזזה 1700 - 3 נתיבים עם מונובלוק 30 (זיגוג 6 מ"מ)', 0.00, @category_id)
ON DUPLICATE KEY UPDATE name = VALUES(name), category_id = VALUES(category_id);

SET @product_id = (SELECT product_id FROM products WHERE product_number = '1700-3-monoblok30-6mm' COLLATE utf8mb4_unicode_ci LIMIT 1);
DELETE FROM product_formulas WHERE product_id = @product_id;

-- 04924 מסילה עליונה, 1, L − 73
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width-73', 1, '04924'
FROM measurement_types WHERE name_he = 'מסילה עליונה' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04925 מסילה תחתונה, 1, L − 73
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width-73', 1, '04925'
FROM measurement_types WHERE name_he = 'מסילה תחתונה' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04926 מזוזה מורחקת, 2, H1
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'hight1', 2, '04926'
FROM measurement_types WHERE name_he = 'מזוזה מורחקת' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04927 תפס למרחקיה במזוזה מורחקת (1 לכל 500 מ"מ), —, 60
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, '60', 1, '04927'
FROM measurement_types WHERE name_he = 'תפס למרחקיה במזוזה מורחקת  (1 לכל 500 מ"מ)' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04903 כנף – עליון/תחתון, 6, L/3 − 19
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width/3-19', 6, '04903'
FROM measurement_types WHERE name_he = 'כנף – עליון/תחתון' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04901 כנף – צד, 2, H1 − 68
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'hight1-68', 2, '04901'
FROM measurement_types WHERE name_he = 'כנף – צד' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04902 שולב, 4, H1 − 68
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'hight1-68', 4, '04902'
FROM measurement_types WHERE name_he = 'שולב' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 05624 איש קטן וגדול, 1, 30
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, '30', 1, '05624'
FROM measurement_types WHERE name_he = 'איש קטן וגדול' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04728 ארגז תריס – רוחב, 2, L both side
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width', 2, '04728'
FROM measurement_types WHERE name_he = 'ארגז תריס – רוחב' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04728 ארגז תריס – גובה, 2, 280 both side
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, '280', 2, '04728'
FROM measurement_types WHERE name_he = 'ארגז תריס – גובה' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04730 מכסה לארגז תריס, 1, L − 56
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width-56', 1, '04730'
FROM measurement_types WHERE name_he = 'מכסה לארגז תריס' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04922 סגר עליון לארגז תריס, 1, L − 73
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width-73', 1, '04922'
FROM measurement_types WHERE name_he = 'סגר עליון לארגז תריס' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 03958 ארגז תריס חיצוני, 2, לפי הפתח
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, '1', 2, '03958'
FROM measurement_types WHERE name_he = 'ארגז תריס חיצוני' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 03311 מחבר, 1, L − 23
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width-23', 1, '03311'
FROM measurement_types WHERE name_he = 'מחבר' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04732 מסילה לתריס, 2, H1 + 40
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'hight1+40', 2, '04732'
FROM measurement_types WHERE name_he = 'מסילה לתריס' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04192 שלב גלילה, n−1, L − 116
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width-116', 1, '04192'
FROM measurement_types WHERE name_he = 'שלב גלילה' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04736 שלב תחתון לנעילה, 1, L − 116
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width-116', 1, '04736'
FROM measurement_types WHERE name_he = 'שלב תחתון לנעילה' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 03358 הלבשה פנימית – רוחב, 2, L + 50 both side
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width+50', 2, '03358'
FROM measurement_types WHERE name_he = 'הלבשה פנימית – רוחב' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 03358 הלבשה פנימית – גובה, 2, H + 50 both side
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'hight+50', 2, '03358'
FROM measurement_types WHERE name_he = 'הלבשה פנימית – גובה' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 03357 הלבשה חיצונית, 2, H1 + 40
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'hight1+40', 2, '03357'
FROM measurement_types WHERE name_he = 'הלבשה חיצונית' COLLATE utf8mb4_unicode_ci LIMIT 1;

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
-- WHERE p.product_number = '1700-3-monoblok30-6mm'
-- ORDER BY mt.name_he;
