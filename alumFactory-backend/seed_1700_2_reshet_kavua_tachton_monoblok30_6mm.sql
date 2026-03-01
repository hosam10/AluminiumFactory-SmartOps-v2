-- ============================================================
-- מוצר: חלון הז׎ה - 2 נתיבים עם נתיב לרשת בינונית, קבוע תחתון ומונובלוק 30 (זיגוג 6 מ"מ)
-- הרצה: פעם אחת (או אחרי עדכון – מוחק ומכניס מחדש נוסחאות)
-- הערה: H = גובה. H1 = גובה − אורך קבוע = אורך חלון. H2 = גובה − אורך חלון = אורך קבוע.
--        מזוזות: H−280 (hight-280). מסילה לתריס: H−240 (hight-240). שלב גלילה: כמות n−1.
-- ============================================================
SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci;

-- סוגי מידה (משותפים + ייחודיים למוצר זה)
INSERT INTO measurement_types (name_he, description) VALUES
('מסילה עליונה', 'Upper Track'),
('חציץ – מעבר לקבוע', 'Divider - Passage to Fixed'),
('מזוזה לכנף חיצונית', 'Mzoza External Wing'),
('מזוזה לכנף פנימית', 'Mzoza Internal Wing'),
('כנף - עליון/תחתון', 'Wing - Up/Down'),
('כנף צד', 'Side Wing'),
('שולב', 'Sholev'),
('קבוע – תחתון', 'Fixed - Bottom'),
('קבוע – צד', 'Fixed - Side'),
('חציץ', 'Divider'),
('סרגל זיגוג לקבוע – רוחב', 'Glazing Bar for Fixed - Width'),
('סרגל זיגוג לקבוע – גובה', 'Glazing Bar for Fixed - Height'),
('כנף רשת – עליון/תחתון', 'Mesh Wing - Up/Down'),
('כנף רשת – צד', 'Mesh Wing - Side'),
('ארגז תריס – רוחב', 'Shutter Box - Width'),
('ארגז תריס – גובה', 'Shutter Box - Height'),
('מכסה לארגז תריס', 'Shutter Box Cover'),
('סגר לארגז תריס', 'Shutter Box Lock'),
('ארגז תריס חיצוני', 'External Shutter Box'),
('ווסת לארגז תריס', 'Shutter Box Regulator'),
('מחבר', 'Connector'),
('מסילה לתריס', 'Shutter Track'),
('שלב גלילה', 'Rolling Step'),
('שלב תחתון', 'Bottom Step'),
('הלבשה – רוחב', 'Dressing - Width'),
('הלבשה – גובה', 'Dressing - Height'),
('זווית לחיבור ארגז תריס', 'Shutter Box Angle 3/4')
ON DUPLICATE KEY UPDATE name_he = name_he;

SET @category_id = (SELECT category_id FROM categories WHERE name = 'חלון' COLLATE utf8mb4_unicode_ci LIMIT 1);
INSERT INTO products (product_number, name, base_price, category_id)
VALUES ('1700-2-reshet-kavua-tachton-monoblok30-6mm', 'חלון הז׎ה - 2 נתיבים עם נתיב לרשת בינונית, קבוע תחתון ומונובלוק 30 (זיגוג 6 מ"מ)', 0.00, @category_id)
ON DUPLICATE KEY UPDATE name = VALUES(name), category_id = VALUES(category_id);

SET @product_id = (SELECT product_id FROM products WHERE product_number = '1700-2-reshet-kavua-tachton-monoblok30-6mm' COLLATE utf8mb4_unicode_ci LIMIT 1);
DELETE FROM product_formulas WHERE product_id = @product_id;

-- 04917 מסילה עליונה, 1, L−27
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width-27', 1, '04917'
FROM measurement_types WHERE name_he = 'מסילה עליונה' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04918 חיץ – מעבר לקבוע, 1, L−27
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width-27', 1, '04918'
FROM measurement_types WHERE name_he = 'חציץ – מעבר לקבוע' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04909 מזוזה לכנף חיצונית, 1, H−280
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'hight-280', 1, '04909'
FROM measurement_types WHERE name_he = 'מזוזה לכנף חיצונית' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04910 מזוזה לכנף פנימית, 1, H−280
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'hight-280', 1, '04910'
FROM measurement_types WHERE name_he = 'מזוזה לכנף פנימית' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04903 כנף – עליון/תחתון, 4, L/2−17.5
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width/2-17.5', 4, '04903'
FROM measurement_types WHERE name_he = 'כנף - עליון/תחתון' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04901 כנף – צד, 2, H1−76
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'hight1-76', 2, '04901'
FROM measurement_types WHERE name_he = 'כנף צד' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04902 שולב, 2, H1−76
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'hight1-76', 2, '04902'
FROM measurement_types WHERE name_he = 'שולב' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04952 קבוע – תחתון, 1, L−27
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width-27', 1, '04952'
FROM measurement_types WHERE name_he = 'קבוע – תחתון' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04920 קבוע – צד, 2, H2−17
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'hight2-17', 2, '04920'
FROM measurement_types WHERE name_he = 'קבוע – צד' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04707 חיץ, 1, H2−17
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'hight2-17', 1, '04707'
FROM measurement_types WHERE name_he = 'חציץ' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- *** סרגל זיגוג לקבוע – רוחב, 4, L/2−44.5
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width/2-44.5', 4, '***'
FROM measurement_types WHERE name_he = 'סרגל זיגוג לקבוע – רוחב' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- *** סרגל זיגוג לקבוע – גובה, 4, H2−22
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'hight2-22', 4, '***'
FROM measurement_types WHERE name_he = 'סרגל זיגוג לקבוע – גובה' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04253 כנף רשת – עליון/תחתון, 2, L/2−10
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width/2-10', 2, '04253'
FROM measurement_types WHERE name_he = 'כנף רשת – עליון/תחתון' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04252 כנף רשת – צד, 2, H1−73.5
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'hight1-73.5', 2, '04252'
FROM measurement_types WHERE name_he = 'כנף רשת – צד' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04728 ארגז תריס – רוחב, 2, L
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width', 2, '04728'
FROM measurement_types WHERE name_he = 'ארגז תריס – רוחב' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04728 ארגז תריס – גובה, 2, 280
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, '280', 2, '04728'
FROM measurement_types WHERE name_he = 'ארגז תריס – גובה' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04730 מכסה לארגז תריס, 1, L−56
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width-56', 1, '04730'
FROM measurement_types WHERE name_he = 'מכסה לארגז תריס' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 83101 סגר לארגז תריס, 1, L−73
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width-73', 1, '83101'
FROM measurement_types WHERE name_he = 'סגר לארגז תריס' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 03958 ארגז תריס חיצוני, 2, לפי הפתח
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, '1', 2, '03958'
FROM measurement_types WHERE name_he = 'ארגז תריס חיצוני' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 03959 ווסת לארגז תריס, 1, לפי הפתח
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, '1', 1, '03959'
FROM measurement_types WHERE name_he = 'ווסת לארגז תריס' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 03311 מחבר, 1, L−23
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width-23', 1, '03311'
FROM measurement_types WHERE name_he = 'מחבר' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04829 מסילה לתריס, 2, H−240
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'hight-240', 2, '04829'
FROM measurement_types WHERE name_he = 'מסילה לתריס' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04192 שלב גלילה, n−1, L−121
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width-121', 1, '04192'
FROM measurement_types WHERE name_he = 'שלב גלילה' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04736 שלב תחתון, 1, L−121
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width-121', 1, '04736'
FROM measurement_types WHERE name_he = 'שלב תחתון' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 03355 הלבשה – רוחב, 2, L+31.5
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width+31.5', 2, '03355'
FROM measurement_types WHERE name_he = 'הלבשה – רוחב' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 03355 הלבשה – גובה, 2, H+31.5
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'hight+31.5', 2, '03355'
FROM measurement_types WHERE name_he = 'הלבשה – גובה' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 00112 זווית לחיבור ארגז תריס, 3/4, 37
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, '37', 1, '00112'
FROM measurement_types WHERE name_he = 'זווית לחיבור ארגז תריס' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- ========== אופציונלי: בדיקה ==========
-- SELECT p.product_number, p.name, mt.name_he AS formula_label, pf.formula, pf.quantity, pf.profile_number
-- FROM products p
-- JOIN product_formulas pf ON p.product_id = pf.product_id
-- JOIN measurement_types mt ON pf.type_id = mt.type_id
-- WHERE p.product_number = '1700-2-reshet-kavua-tachton-monoblok30-6mm'
-- ORDER BY mt.name_he;
