-- ============================================================
-- מוצר: חלון הזזה 1700 - 4 נתיבים -2 כנפיים זכוכית 6 מ"מ, 2 כנפיים תריס קליל 1200
-- n = (H − 157.5) / 45.5 (מספר שלבים בכנף), n1 = min(n, 22). שלב תריס כמות 2n, מוט מוביל 45.5(n1−1)+20.
-- ============================================================
SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci;

INSERT INTO measurement_types (name_he, description) VALUES
('מסילה עליונה/תחתונה', 'Upper/Lower Track'),
('מזוזה', 'Mzoza'),
('שתל למזוזה', 'Still for Mzoza'),
('כנף – עליון/תחתון', 'Wing - Up/Down'),
('כנף – צד', 'Side Wing'),
('כנף – שולב', 'Wing - Sholev'),
('כנף תריס – צד', 'Shutter Wing - Side'),
('כנף תריס – שולב', 'Shutter Wing - Sholev'),
('מתאם לתריס – צד', 'Shutter Adapter - Side'),
('פי לתריס', 'Shutter Pipe'),
('מתאם לתריס – עליון', 'Shutter Adapter - Top'),
('מתאם לתריס – תחתון', 'Shutter Adapter - Bottom'),
('שלב תריס', 'Shutter Slat'),
('מוט מוביל מנוקב (1 לכל כנף)', 'Perforated Guide Rod'),
('הלבשה – רוחב', 'Dressing - Width'),
('הלבשה – גובה', 'Dressing - Height'),
('זווית 25×10×2', 'Angle 25x10x2'),
('זווית 10×10×1', 'Angle 10x10x1'),
('רוחב זיגוג', 'Glazing Width'),
('גובה זיגוג', 'Glazing Height')
ON DUPLICATE KEY UPDATE name_he = name_he;

SET @category_id = (SELECT category_id FROM categories WHERE name = 'חלון' COLLATE utf8mb4_unicode_ci LIMIT 1);
INSERT INTO products (product_number, name, base_price, category_id)
VALUES ('1700-4-2glass-2tris-1200', 'חלון הזזה 1700 - 4 נתיבים -2 כנפיים זכוכית 6 מ"מ, 2 כנפיים תריס קליל 1200', 0.00, @category_id)
ON DUPLICATE KEY UPDATE name = VALUES(name), category_id = VALUES(category_id);

SET @product_id = (SELECT product_id FROM products WHERE product_number = '1700-4-2glass-2tris-1200' COLLATE utf8mb4_unicode_ci LIMIT 1);
DELETE FROM product_formulas WHERE product_id = @product_id;

-- 06476 מסילה עליונה/תחתונה, 2, L − 27
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width-27', 2, '06476'
FROM measurement_types WHERE name_he = 'מסילה עליונה/תחתונה' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 06477 מזוזה, 2, H
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length', 2, '06477'
FROM measurement_types WHERE name_he = 'מזוזה' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04950 שול למזוזה, 4, H − 26
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length-26', 4, '04950'
FROM measurement_types WHERE name_he = 'שול למזוזה' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04903 כנף – עליון/תחתון, 8, L/2 − 17.5
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width/2-17.5', 8, '04903'
FROM measurement_types WHERE name_he = 'כנף – עליון/תחתון' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04901 כנף – צד, 2, H − 55
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length-55', 2, '04901'
FROM measurement_types WHERE name_he = 'כנף – צד' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04902 כנף – שולב, 2, H − 55
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length-55', 2, '04902'
FROM measurement_types WHERE name_he = 'כנף – שולב' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04937 כנף תריס – צד, 2, H − 55
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length-55', 2, '04937'
FROM measurement_types WHERE name_he = 'כנף תריס – צד' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 06037 כנף תריס – שולב, 2, H − 55
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length-55', 2, '06037'
FROM measurement_types WHERE name_he = 'כנף תריס – שולב' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 05270 מתאם לתריס – צד, 4, H − 145
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length-145', 4, '05270'
FROM measurement_types WHERE name_he = 'מתאם לתריס – צד' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 05000 פי לתריס, 4, H − 145
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length-145', 4, '05000'
FROM measurement_types WHERE name_he = 'פי לתריס' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 05272 מתאם לתריס – עליון, 2, L/2 − 70.5
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width/2-70.5', 2, '05272'
FROM measurement_types WHERE name_he = 'מתאם לתריס – עליון' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 05271 מתאם לתריס – תחתון, 2, L/2 − 70.5
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width/2-70.5', 2, '05271'
FROM measurement_types WHERE name_he = 'מתאם לתריס – תחתון' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 05891 (04667) שלב תריס, 2n, L/2 − 103 — כמות מחושבת באפליקציה: 2*floor((H-157.5)/45.5)
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width/2-103', 1, '05891'
FROM measurement_types WHERE name_he = 'שלב תריס' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 02157 מוט מוביל מנוקב — 45.5(n1−1)+20, כמות 2 (1 לכל כנף). ערך מחושב באפליקציה.
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length', 2, '02157'
FROM measurement_types WHERE name_he = 'מוט מוביל מנוקב (1 לכל כנף)' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 05967 הלבשה – רוחב, 2, L + 50
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width+50', 2, '05967'
FROM measurement_types WHERE name_he = 'הלבשה – רוחב' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 05967 הלבשה – גובה, 2, H + 50
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length+50', 2, '05967'
FROM measurement_types WHERE name_he = 'הלבשה – גובה' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 03029 זווית 25×10×2, 1, L − 27
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width-27', 1, '03029'
FROM measurement_types WHERE name_he = 'זווית 25×10×2' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 00115 זווית 10×10×1, 1, L/2 − 95
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width/2-95', 1, '00115'
FROM measurement_types WHERE name_he = 'זווית 10×10×1' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- רוחב זיגוג L/2−53, גובה זיגוג H−124, כמות 2 (2 כנפיים זכוכית)
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width/2-53', 2, NULL
FROM measurement_types WHERE name_he = 'רוחב זיגוג' COLLATE utf8mb4_unicode_ci LIMIT 1;

INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length-124', 2, NULL
FROM measurement_types WHERE name_he = 'גובה זיגוג' COLLATE utf8mb4_unicode_ci LIMIT 1;

