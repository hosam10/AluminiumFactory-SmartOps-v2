-- ============================================================
-- מוצר: חלון הז׎ה – 2 נתיבים עם מסילה תחתונה ללא אמבטיה, נתיב לרשת בינונית ומונובלוק 40
-- הרצה: פעם אחת (או אחרי עדכון – מוחק ומכניס מחדש נוסחאות)
-- הערה: H = גובה כולל, H1 = גובה חלון (גובה − 280). שלב גלילה: כמות n−1.
-- ============================================================
SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci;

-- סוגי מידה (משותפים + ייחודיים למוצר זה)
INSERT INTO measurement_types (name_he, description) VALUES
('מסילה עליונה', 'Upper Track'),
('מסילה תחתונה', 'Lower Track'),
('מזוזה מורחקת', 'Remote Mzoza'),
('כנף - עליון/תחתון', 'Wing - Up/Down'),
('כנף צד', 'Side Wing'),
('שולב', 'Sholev'),
('מעצור רשת', 'Mesh Stop'),
('כנף רשת – עליון/תחתון', 'Mesh Wing - Up/Down'),
('כנף רשת – צד', 'Mesh Wing - Side'),
('ארגז תריס – רוחב', 'Shutter Box - Width'),
('ארגז תריס – גובה', 'Shutter Box - Height'),
('סרגל זיגוג ארגז תריס – רוחב', 'Shutter Box Glazing Bar - Width'),
('סרגל זיגוג ארגז תריס – גובה', 'Shutter Box Glazing Bar - Height'),
('סגר לארגז תריס', 'Shutter Box Lock'),
('ארגז תריס חיצוני', 'External Shutter Box'),
('מחבר', 'Connector'),
('מסילה לתריס', 'Shutter Track'),
('שלב גלילה', 'Rolling Step'),
('שלב תחתון לגלילה', 'Bottom Rolling Step'),
('הלבשה – רוחב', 'Dressing - Width'),
('הלבשה – גובה', 'Dressing - Height'),
('זווית לחיבור ארגז תריס', 'Shutter Box Angle 3/4'),
('רוחב זיגוג', 'Glazing Width'),
('גובה זיגוג', 'Glazing Height')
ON DUPLICATE KEY UPDATE name_he = name_he;

SET @category_id = (SELECT category_id FROM categories WHERE name = 'חלון' COLLATE utf8mb4_unicode_ci LIMIT 1);
INSERT INTO products (product_number, name, base_price, category_id)
VALUES ('1700-2-masila-tachton-no-bath-reshet-monoblok40-tris', 'חלון הז׎ה – 2 נתיבים עם מסילה תחתונה ללא אמבטיה, נתיב לרשת בינונית ומונובלוק 40', 0.00, @category_id)
ON DUPLICATE KEY UPDATE name = VALUES(name), category_id = VALUES(category_id);

SET @product_id = (SELECT product_id FROM products WHERE product_number = '1700-2-masila-tachton-no-bath-reshet-monoblok40-tris' COLLATE utf8mb4_unicode_ci LIMIT 1);
DELETE FROM product_formulas WHERE product_id = @product_id;

-- 04953 מסילה עליונה, 1
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width-73', 1, '04953'
FROM measurement_types WHERE name_he = 'מסילה עליונה' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04964 מסילה תחתונה, 1
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width-73', 1, '04964'
FROM measurement_types WHERE name_he = 'מסילה תחתונה' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 05233 מזוזה מורחקת, 2, H1
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'hight1', 2, '05233'
FROM measurement_types WHERE name_he = 'מזוזה מורחקת' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04933 כנף – עליון/תחתון, 4, width/2-41
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width/2-41', 4, '04933'
FROM measurement_types WHERE name_he = 'כנף - עליון/תחתון' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04931 כנף – צד, 2, H1-55
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'hight1-55', 2, '04931'
FROM measurement_types WHERE name_he = 'כנף צד' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04932 שולב, 2, H1-55
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'hight1-55', 2, '04932'
FROM measurement_types WHERE name_he = 'שולב' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 05235 מעצור רשת, 1, width-73
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width-73', 1, '05235'
FROM measurement_types WHERE name_he = 'מעצור רשת' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04253 כנף רשת – עליון/תחתון, 2, width/2-33
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width/2-33', 2, '04253'
FROM measurement_types WHERE name_he = 'כנף רשת – עליון/תחתון' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04252 כנף רשת – צד, 2, H1-47
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'hight1-47', 2, '04252'
FROM measurement_types WHERE name_he = 'כנף רשת – צד' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 06027 ארגז תריס – רוחב, 2, width
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width', 2, '06027'
FROM measurement_types WHERE name_he = 'ארגז תריס – רוחב' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 06027 ארגז תריס – גובה, 2, 280
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, '280', 2, '06027'
FROM measurement_types WHERE name_he = 'ארגז תריס – גובה' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04321 סרגל זיגוג ארגז תריס – רוחב, 2, width-44
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width-44', 2, '04321'
FROM measurement_types WHERE name_he = 'סרגל זיגוג ארגז תריס – רוחב' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04321 סרגל זיגוג ארגז תריס – גובה, 2, 209 (קבוע)
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, '209', 2, '04321'
FROM measurement_types WHERE name_he = 'סרגל זיגוג ארגז תריס – גובה' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 83101 סגר לארגז תריס, 1, width-52
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width-52', 1, '83101'
FROM measurement_types WHERE name_he = 'סגר לארגז תריס' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 03958 ארגז תריס חיצוני, 2
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, '1', 2, '03958'
FROM measurement_types WHERE name_he = 'ארגז תריס חיצוני' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 03311 מחבר, 1
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width-23', 1, '03311'
FROM measurement_types WHERE name_he = 'מחבר' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04239 מסילה לתריס, 2, H1+40
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'hight1+40', 2, '04239'
FROM measurement_types WHERE name_he = 'מסילה לתריס' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04273 שלב גלילה, n−1 (כמות 1, נוסחה width-105)
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width-105', 1, '04273'
FROM measurement_types WHERE name_he = 'שלב גלילה' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04717 שלב תחתון לגלילה, 1, width-105
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width-105', 1, '04717'
FROM measurement_types WHERE name_he = 'שלב תחתון לגלילה' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 03358 הלבשה – רוחב, 2
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width+50', 2, '03358'
FROM measurement_types WHERE name_he = 'הלבשה – רוחב' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 03358 הלבשה – גובה, 2, H (hight+50)
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'hight+50', 2, '03358'
FROM measurement_types WHERE name_he = 'הלבשה – גובה' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 00123 זווית לחיבור ארגז תריס, 3/4 (ערך 47)
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, '47', 1, '00123'
FROM measurement_types WHERE name_he = 'זווית לחיבור ארגז תריס' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- רוחב זיגוג, width/2-76, 1 (מס פרופיל לפי קטלוג זיגוג)
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width/2-76', 1, '—'
FROM measurement_types WHERE name_he = 'רוחב זיגוג' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- גובה זיגוג, H1-124, 1 (מס פרופיל לפי קטלוג זיגוג)
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'hight1-124', 1, '—'
FROM measurement_types WHERE name_he = 'גובה זיגוג' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- ========== אופציונלי: בדיקה ==========
-- SELECT p.product_number, p.name, mt.name_he AS formula_label, pf.formula, pf.quantity, pf.profile_number
-- FROM products p
-- JOIN product_formulas pf ON p.product_id = pf.product_id
-- JOIN measurement_types mt ON pf.type_id = mt.type_id
-- WHERE p.product_number = '1700-2-masila-tachton-no-bath-reshet-monoblok40-tris'
-- ORDER BY mt.name_he;
