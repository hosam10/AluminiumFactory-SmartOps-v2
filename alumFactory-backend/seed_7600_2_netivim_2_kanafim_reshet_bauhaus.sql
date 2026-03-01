-- ============================================================
-- מוצר: דלת הז׎ה 7600 - 2 נתיבים, 2 כנפיים + רשת באוהאוס (3 חציצים בכל כנף, זיגוג 28 מ"מ)
-- מס' פרופיל | תיאור | כמות | מידת חיתוך
-- ============================================================
SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci;

INSERT INTO measurement_types (name_he, description) VALUES
('מסילה עליונה', 'Upper Track'),
('מזוזה', 'Mzoza'),
('מסילה תחתונה', 'Lower Track'),
('מכסה לכנף/תחתון (מאולגן)', 'Wing/Bottom Cover (Aligned)'),
('כנף עליון/תחתון', 'Wing Up/Down'),
('כנף – צד', 'Side Wing'),
('שולב', 'Sholev'),
('שולב מחוזק', 'Reinforced Sholev'),
('מכסה לשולב', 'Sholev Cover'),
('חציץ כנף', 'Wing Divider'),
('חציץ לרשת באוהאוס', 'Bauhaus Net Divider'),
('כנף לרשת באוהאוס רוחב', 'Bauhaus Net Wing Width'),
('כנף לרשת באוהאוס גובה', 'Bauhaus Net Wing Height'),
('כנף רשת מקצועית גובה', 'Pro Net Wing Height'),
('מעצור לרשת', 'Net Stopper'),
('הלבשה חיצונית – רוחב', 'External Dressing Width'),
('הלבשה חיצונית – גובה', 'External Dressing Height'),
('רוחב זיגוג', 'Glazing Width'),
('גובה זיגוג', 'Glazing Height'),
('גובה זיגוג פאנל 1', 'Glazing Height Panel 1'),
('גובה זיגוג פאנל 2', 'Glazing Height Panel 2'),
('גובה זיגוג פאנל 3', 'Glazing Height Panel 3'),
('גובה זיגוג פאנל 4', 'Glazing Height Panel 4')
ON DUPLICATE KEY UPDATE name_he = name_he;

SET @category_id = (SELECT category_id FROM categories WHERE name = 'חלון' COLLATE utf8mb4_unicode_ci LIMIT 1);
INSERT INTO products (product_number, name, base_price, category_id)
VALUES ('7600-2-netivim-2-kanafim-reshet-bauhaus', 'דלת הז׎ה 7600 - 2 נתיבים, 2 כנפיים + רשת באוהאוס (3 חציצים בכל כנף, זיגוג 28 מ"מ )', 0.00, @category_id)
ON DUPLICATE KEY UPDATE name = VALUES(name), category_id = VALUES(category_id);

SET @product_id = (SELECT product_id FROM products WHERE product_number = '7600-2-netivim-2-kanafim-reshet-bauhaus' COLLATE utf8mb4_unicode_ci LIMIT 1);
DELETE FROM product_formulas WHERE product_id = @product_id;

-- 07520 מסילה עליונה | 1 | L-27
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width-27', 1, '07520'
FROM measurement_types WHERE name_he = 'מסילה עליונה' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 07517 מזוזה | 2 | H
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length', 2, '07517'
FROM measurement_types WHERE name_he = 'מזוזה' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 07521 מסילה תחתונה | 1 | L-27
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width-27', 1, '07521'
FROM measurement_types WHERE name_he = 'מסילה תחתונה' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 07466 מכסה לכנף/תחתון (מאולגן) | 2 | L-27
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width-27', 2, '07466'
FROM measurement_types WHERE name_he = 'מכסה לכנף/תחתון (מאולגן)' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 07484 כנף – עליון/תחתון | 4 | L/2-33
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width/2-33', 4, '07484'
FROM measurement_types WHERE name_he = 'כנף עליון/תחתון' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 07484 כנף – צד | 2 | H-53
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length-53', 2, '07484'
FROM measurement_types WHERE name_he = 'כנף – צד' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 07486 שולב | 1 | H-56
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length-56', 1, '07486'
FROM measurement_types WHERE name_he = 'שולב' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 07488 שולב מחוזק | 1 | H-56
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length-56', 1, '07488'
FROM measurement_types WHERE name_he = 'שולב מחוזק' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 07465 מכסה לשולב | 2 | H-56
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length-56', 2, '07465'
FROM measurement_types WHERE name_he = 'מכסה לשולב' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 07490 חציץ כנף | 6 | L/2-82
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width/2-82', 6, '07490'
FROM measurement_types WHERE name_he = 'חציץ כנף' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 07584 חציץ לרשת באוהאוס | 1 | L/2-90.5
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width/2-90.5', 1, '07584'
FROM measurement_types WHERE name_he = 'חציץ לרשת באוהאוס' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 07553 כנף לרשת באוהאוס רוחב | 2 | L/2+5
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width/2+5', 2, '07553'
FROM measurement_types WHERE name_he = 'כנף לרשת באוהאוס רוחב' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 07553 כנף לרשת באוהאוס גובה | 1 | H-29
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length-29', 1, '07553'
FROM measurement_types WHERE name_he = 'כנף לרשת באוהאוס גובה' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 07554 כנף רשת מקצועית גובה | 1 | H-52.5
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length-52.5', 1, '07554'
FROM measurement_types WHERE name_he = 'כנף רשת מקצועית גובה' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 07524 מעצור לרשת | 2 | H
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length', 2, '07524'
FROM measurement_types WHERE name_he = 'מעצור לרשת' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 03911 הלבשה חיצונית – רוחב | 2 | L-23
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width-23', 2, '03911'
FROM measurement_types WHERE name_he = 'הלבשה חיצונית – רוחב' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 03911 הלבשה חיצונית – גובה | 2 | H
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length', 2, '03911'
FROM measurement_types WHERE name_he = 'הלבשה חיצונית – גובה' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- רוחב זיגוג L/2-67 (משותף), גובה זיגוג פאנל 1..4: H-84, H-11, H-11, H-73
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width/2-67', 1, NULL
FROM measurement_types WHERE name_he = 'רוחב זיגוג' COLLATE utf8mb4_unicode_ci LIMIT 1;

INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length-84', 1, NULL
FROM measurement_types WHERE name_he = 'גובה זיגוג פאנל 1' COLLATE utf8mb4_unicode_ci LIMIT 1;

INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length-11', 1, NULL
FROM measurement_types WHERE name_he = 'גובה זיגוג פאנל 2' COLLATE utf8mb4_unicode_ci LIMIT 1;

INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length-11', 1, NULL
FROM measurement_types WHERE name_he = 'גובה זיגוג פאנל 3' COLLATE utf8mb4_unicode_ci LIMIT 1;

INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length-73', 1, NULL
FROM measurement_types WHERE name_he = 'גובה זיגוג פאנל 4' COLLATE utf8mb4_unicode_ci LIMIT 1;
