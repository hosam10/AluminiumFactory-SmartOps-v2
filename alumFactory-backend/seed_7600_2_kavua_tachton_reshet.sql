-- ============================================================
-- מוצר: חלון הזזה 7600 - 2 נתיבים, 2 כנפיים עם קבוע תחתון + רשת קלה ( זיגוג 6 מ"מ )
-- מס' פרופיל | תיאור | כמות | מידת חיתוך
-- ============================================================
SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci;

INSERT INTO measurement_types (name_he, description) VALUES
('מסילה עליונה', 'Upper Track'),
('מזוזה', 'Mzoza'),
('מסילה תחתונה', 'Lower Track'),
('מסילת מעבר לקבוע – 2 נתיבים', 'Track passage to fixed - 2 lanes'),
('מכסה לכנף/תחתון (מאולגן)', 'Wing/Bottom Cover (Aligned)'),
('כנף עליון/תחתון', 'Wing Up/Down'),
('כנף – צד', 'Side Wing'),
('שולב', 'Sholev'),
('מכסה לשולב', 'Sholev Cover'),
('שתל למזוזה', 'Mzoza Insert'),
('צד לקבוע', 'Side for Fixed'),
('חציץ', 'Divider'),
('סרגל זיגוג לקבוע רוחב', 'Fixed Glazing Bar Width'),
('סרגל זיגוג לקבוע גובה', 'Fixed Glazing Bar Height'),
('מכסה למסילה תחתונה', 'Lower Track Cover'),
('כנף רשת – עליון/תחתון', 'Net Wing Up/Down'),
('כנף רשת – צד', 'Net Wing Side'),
('מעצור לרשת', 'Net Stopper'),
('הלבשה חיצונית – רוחב', 'External Dressing Width'),
('הלבשה חיצונית – גובה', 'External Dressing Height'),
('רוחב זיגוג', 'Glazing Width'),
('גובה זיגוג', 'Glazing Height'),
('רוחב זיגוג לקבוע', 'Fixed Glazing Width'),
('גובה זיגוג לקבוע', 'Fixed Glazing Height')
ON DUPLICATE KEY UPDATE name_he = name_he;

SET @category_id = (SELECT category_id FROM categories WHERE name = 'חלון' COLLATE utf8mb4_unicode_ci LIMIT 1);
INSERT INTO products (product_number, name, base_price, category_id)
VALUES ('7600-2-kavua-tachton-reshet', 'חלון הזזה 7600 - 2 נתיבים, 2 כנפיים עם קבוע תחתון + רשת קלה ( זיגוג 6 מ"מ )', 0.00, @category_id)
ON DUPLICATE KEY UPDATE name = VALUES(name), category_id = VALUES(category_id);

SET @product_id = (SELECT product_id FROM products WHERE product_number = '7600-2-kavua-tachton-reshet' COLLATE utf8mb4_unicode_ci LIMIT 1);
DELETE FROM product_formulas WHERE product_id = @product_id;

-- 07520 מסילה עליונה | 1 | L-27
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width-27', 1, '07520'
FROM measurement_types WHERE name_he = 'מסילה עליונה' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 07518 מזוזה | 2 | H
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length', 2, '07518'
FROM measurement_types WHERE name_he = 'מזוזה' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 07491 מסילה תחתונה | 1 | L-27
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width-27', 1, '07491'
FROM measurement_types WHERE name_he = 'מסילה תחתונה' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 07492 מסילת מעבר לקבוע – 2 נתיבים | 1 | L-27
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width-27', 1, '07492'
FROM measurement_types WHERE name_he = 'מסילת מעבר לקבוע – 2 נתיבים' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 07466 מכסה לכנף/תחתון (מאולגן) | 2 | L-27
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width-27', 2, '07466'
FROM measurement_types WHERE name_he = 'מכסה לכנף/תחתון (מאולגן)' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 07516 כנף – עליון/תחתון | 4 | L/2-33
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width/2-33', 4, '07516'
FROM measurement_types WHERE name_he = 'כנף עליון/תחתון' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 07516 כנף – צד | 2 | H1-70
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'hight1-70', 2, '07516'
FROM measurement_types WHERE name_he = 'כנף – צד' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 07464 שולב | 2 | H1-73
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'hight1-73', 2, '07464'
FROM measurement_types WHERE name_he = 'שולב' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 07465 מכסה לשולב | 2 | H1-73
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'hight1-73', 2, '07465'
FROM measurement_types WHERE name_he = 'מכסה לשולב' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 05922 שתל למזוזה | 2 | H1-92.5
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'hight1-92.5', 2, '05922'
FROM measurement_types WHERE name_he = 'שתל למזוזה' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 07493 צד לקבוע | 2 | H2-26.5
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'hight2-26.5', 2, '07493'
FROM measurement_types WHERE name_he = 'צד לקבוע' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 07341 חציץ | 1 | H2-26.5
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'hight2-26.5', 1, '07341'
FROM measurement_types WHERE name_he = 'חציץ' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 07375 סרגל זיגוג לקבוע רוחב | 2 | L/2-31
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width/2-31', 2, '07375'
FROM measurement_types WHERE name_he = 'סרגל זיגוג לקבוע רוחב' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 07375 סרגל זיגוג לקבוע גובה | 2 | H2-26.5
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'hight2-26.5', 2, '07375'
FROM measurement_types WHERE name_he = 'סרגל זיגוג לקבוע גובה' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 07529 מכסה למסילה תחתונה | 2 | L-31
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width-31', 2, '07529'
FROM measurement_types WHERE name_he = 'מכסה למסילה תחתונה' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04253 כנף רשת – עליון/תחתון | 2 | L/2-11
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width/2-11', 2, '04253'
FROM measurement_types WHERE name_he = 'כנף רשת – עליון/תחתון' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04252 כנף רשת – צד | 2 | H1-36
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'hight1-36', 2, '04252'
FROM measurement_types WHERE name_he = 'כנף רשת – צד' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 07524 מעצור לרשת | 2 | H1-9
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'hight1-9', 2, '07524'
FROM measurement_types WHERE name_he = 'מעצור לרשת' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 03911 הלבשה חיצונית – רוחב | 3 | L-23
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width-23', 3, '03911'
FROM measurement_types WHERE name_he = 'הלבשה חיצונית – רוחב' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 03911 הלבשה חיצונית – גובה | 2 | H2+9
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'hight2+9', 2, '03911'
FROM measurement_types WHERE name_he = 'הלבשה חיצונית – גובה' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- רוחב זיגוג L/2-67, גובה זיגוג H1-163
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width/2-67', 1, NULL
FROM measurement_types WHERE name_he = 'רוחב זיגוג' COLLATE utf8mb4_unicode_ci LIMIT 1;

INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'hight1-163', 1, NULL
FROM measurement_types WHERE name_he = 'גובה זיגוג' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- רוחב זיגוג לקבוע L/2-37, גובה זיגוג לקבוע H2-28.5
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width/2-37', 1, NULL
FROM measurement_types WHERE name_he = 'רוחב זיגוג לקבוע' COLLATE utf8mb4_unicode_ci LIMIT 1;

INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'hight2-28.5', 1, NULL
FROM measurement_types WHERE name_he = 'גובה זיגוג לקבוע' COLLATE utf8mb4_unicode_ci LIMIT 1;
