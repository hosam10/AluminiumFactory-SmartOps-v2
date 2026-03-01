-- ============================================================
-- מוצר: 1700 הזזה - 2 נתיבים עם נתיב לרשת בינונית ומונובלוק 30 - עם תריס
-- הרצה: פעם אחת (או אחרי עדכון – מוחק ומכניס מחדש נוסחאות)
-- הערה: H = גובה כולל (גובה רגיל), H1 = גובה חלון (גובה − 280). רק במוצר זה.
--        הלבשה – גובה והלבשה חיצונית: H רגיל (hight), לא H1.
--        n = מספר שלבים (שלב גלילה: כמות n-1 × (width-116))
-- ============================================================
SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci;

-- סוגי מידה (משותפים + ייחודיים למוצר זה – כך שהקובץ עובד גם בלי seeds אחרים)
INSERT INTO measurement_types (name_he, description) VALUES
('מסילה עליונה', 'Upper Track'),
('מסילה תחתונה', 'Lower Track'),
('כנף - עליון/תחתון', 'Wing - Up/Down'),
('כנף צד', 'Side Wing'),
('שולב', 'Sholev'),
('מזוזה מורחקת עבור כנף חיצונית', 'Remote Mzoza for External Wing'),
('מזוזה מורחקת עבור כנף פנימית', 'Remote Mzoza for Internal Wing'),
('תפס למרחיקה במזוזה מורחקת (1 לכל 500 מ"מ)', 'Remote Mzoza Bracket per 500mm'),
('כנף רשת – עליון/תחתון', 'Mesh Wing - Up/Down'),
('כנף רשת – צד', 'Mesh Wing - Side'),
('ארגז תריס – רוחב', 'Shutter Box - Width'),
('ארגז תריס – גובה', 'Shutter Box - Height'),
('מכסה לארגז תריס', 'Shutter Box Cover'),
('סגר לארגז תריס', 'Shutter Box Lock'),
('ארגז תריס חיצוני', 'External Shutter Box'),
('מחבר', 'Connector'),
('מסילה לתריס', 'Shutter Track'),
('שלב גלילה', 'Rolling Step'),
('שלב תחתון לנעילה', 'Bottom Lock Step'),
('הלבשה – רוחב', 'Dressing - Width'),
('הלבשה – גובה', 'Dressing - Height'),
('הלבשה חיצונית', 'External Dressing'),
('זווית לחיבור ארגז תריס', 'Shutter Box Angle 3/4'),
('רוחב זיגוג', 'Glazing Width'),
('גובה זיגוג', 'Glazing Height')
ON DUPLICATE KEY UPDATE name_he = name_he;

SET @category_id = (SELECT category_id FROM categories WHERE name = 'חלון' COLLATE utf8mb4_unicode_ci LIMIT 1);
INSERT INTO products (product_number, name, base_price, category_id)
VALUES ('1700-2-reshet-monoblok30-tris', '1700 הזזה - 2 נתיבים עם נתיב לרשת בינונית ומונובלוק 30 - עם תריס', 0.00, @category_id)
ON DUPLICATE KEY UPDATE name = VALUES(name), category_id = VALUES(category_id);

SET @product_id = (SELECT product_id FROM products WHERE product_number = '1700-2-reshet-monoblok30-tris' COLLATE utf8mb4_unicode_ci LIMIT 1);
DELETE FROM product_formulas WHERE product_id = @product_id;

-- 04917 מסילה עליונה, 1, width-73
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width-73', 1, '04917'
FROM measurement_types WHERE name_he = 'מסילה עליונה' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04957 מסילה תחתונה, 1, width-73
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width-73', 1, '04957'
FROM measurement_types WHERE name_he = 'מסילה תחתונה' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04914 מזוזה מורחקת עבור כנף חיצונית, 1, H1
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'hight1', 1, '04914'
FROM measurement_types WHERE name_he = 'מזוזה מורחקת עבור כנף חיצונית' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04915 מזוזה מורחקת עבור כנף פנימית, 1, H1
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'hight1', 1, '04915'
FROM measurement_types WHERE name_he = 'מזוזה מורחקת עבור כנף פנימית' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04916 תפס למרחיקה במזוזה מורחקת (1 לכל 500 מ"מ), 1, 60
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, '60', 1, '04916'
FROM measurement_types WHERE name_he = 'תפס למרחיקה במזוזה מורחקת (1 לכל 500 מ"מ)' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04903 כנף – עליון/תחתון, 4, width/2-41
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width/2-41', 4, '04903'
FROM measurement_types WHERE name_he = 'כנף - עליון/תחתון' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04901 כנף – צד, 2, H1-68
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'hight1-68', 2, '04901'
FROM measurement_types WHERE name_he = 'כנף צד' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04902 שולב, 2, H1-68
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'hight1-68', 2, '04902'
FROM measurement_types WHERE name_he = 'שולב' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04253 כנף רשת – עליון/תחתון, 2, width/2-33
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width/2-33', 2, '04253'
FROM measurement_types WHERE name_he = 'כנף רשת – עליון/תחתון' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04252 כנף רשת – צד, 2, H1-66
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'hight1-66', 2, '04252'
FROM measurement_types WHERE name_he = 'כנף רשת – צד' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04728 ארגז תריס – רוחב, 2, width
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width', 2, '04728'
FROM measurement_types WHERE name_he = 'ארגז תריס – רוחב' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04728 ארגז תריס – גובה, 2, 280
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, '280', 2, '04728'
FROM measurement_types WHERE name_he = 'ארגז תריס – גובה' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04730 מכסה לארגז תריס, 1, width-56
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width-56', 1, '04730'
FROM measurement_types WHERE name_he = 'מכסה לארגז תריס' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04922 סגר לארגז תריס, 1, width-73
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width-73', 1, '04922'
FROM measurement_types WHERE name_he = 'סגר לארגז תריס' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 03958 ארגז תריס חיצוני, 2 לפי הפתח (כמות 2, נוסחה 1)
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, '1', 2, '03958'
FROM measurement_types WHERE name_he = 'ארגז תריס חיצוני' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 03311 מחבר, 1, width-23
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width-23', 1, '03311'
FROM measurement_types WHERE name_he = 'מחבר' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04732 מסילה לתריס, 2, H1+40
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'hight1+40', 2, '04732'
FROM measurement_types WHERE name_he = 'מסילה לתריס' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04192 שלב גלילה, n-1 × (width-116) – במערכת: נוסחה width-116, כמות 1 (n = מספר שלבים)
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width-116', 1, '04192'
FROM measurement_types WHERE name_he = 'שלב גלילה' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04736 שלב תחתון לנעילה, 1, width-116
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width-116', 1, '04736'
FROM measurement_types WHERE name_he = 'שלב תחתון לנעילה' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 03358 הלבשה – רוחב, 2, width+50
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width+50', 2, '03358'
FROM measurement_types WHERE name_he = 'הלבשה – רוחב' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 03358 הלבשה – גובה, 2, H רגיל (גובה כולל) – לא H1. נוסחה: hight+50
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'hight+50', 2, '03358'
FROM measurement_types WHERE name_he = 'הלבשה – גובה' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 03357 הלבשה חיצונית, 2, H רגיל (גובה כולל) – לא H1. נוסחה: hight-300
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'hight-300', 2, '03357'
FROM measurement_types WHERE name_he = 'הלבשה חיצונית' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 00112 זווית לחיבור ארגז תריס, שם 3/4, ערך 37
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, '37', 1, '00112'
FROM measurement_types WHERE name_he = 'זווית לחיבור ארגז תריס' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- רוחב זיגוג, width/2-76 (לזווית תריס)
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width/2-76', 1, NULL
FROM measurement_types WHERE name_he = 'רוחב זיגוג' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- גובה זיגוג, H1-137 (לזווית תריס)
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'hight1-137', 1, NULL
FROM measurement_types WHERE name_he = 'גובה זיגוג' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- מחיקת הישנות: נוסחאות וסוגי מידה שלא בשימוש
DELETE pf FROM product_formulas pf
JOIN measurement_types mt ON pf.type_id = mt.type_id
WHERE mt.name_he IN ('רוחב זיגוג לזווית תריס', 'גובה זיגוג לזווית תריס');
DELETE FROM measurement_types
WHERE name_he IN ('רוחב זיגוג לזווית תריס', 'גובה זיגוג לזווית תריס');

-- ========== אופציונלי: בדיקה ==========
-- SELECT p.product_number, p.name, mt.name_he AS formula_label, pf.formula, pf.quantity, pf.profile_number
-- FROM products p
-- JOIN product_formulas pf ON p.product_id = pf.product_id
-- JOIN measurement_types mt ON pf.type_id = mt.type_id
-- WHERE p.product_number = '1700-2-reshet-monoblok30-tris'
-- ORDER BY pf.product_id, mt.name_he;
