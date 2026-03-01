-- ============================================================
-- מוצר: חלון כיס - 2 נתיבים - כנפיים זהות (כנף זכוכית 4 מ"מ, כנף תריס - קליל 1200)
-- n = (H−157.5)/45.5, n1 מקס 22. שלב תריס כמות n, מוט מוביל 45.5(n1−1)+20. זיגוג כמות 1.
-- ============================================================
SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci;

INSERT INTO measurement_types (name_he, description) VALUES
('מסילה עליונה/תחתונה', 'Upper/Lower Track'),
('מזוזה', 'Mzoza'),
('כנף – עליון/תחתון', 'Wing - Up/Down'),
('כנף – צד', 'Side Wing'),
('כנף – צד ללא ידית', 'Side Wing No Handle'),
('פקק מברשת לכנף', 'Brush Cap for Wing'),
('זוית גומי חיצונית', 'External Rubber Angle'),
('פי מנוקב לתריס', 'Perforated Pipe for Shutter'),
('בסיס לפי 05000', 'Base for 05000'),
('מתאם תחתון לתריס', 'Bottom Adapter for Shutter'),
('פקק עליון לתריס', 'Top Cap for Shutter'),
('זווית 10×10×1', 'Angle 10x10x1'),
('שלב תריס', 'Shutter Slat'),
('מוט מוביל מנוקב (1 לכל כנף)', 'Perforated Guide Rod'),
('פנל', 'Panel'),
('בסיס עבור פנל 06179', 'Base for Panel 06179'),
('הלבשה – רוחב', 'Dressing - Width'),
('הלבשה – גובה', 'Dressing - Height'),
('זוית 20×15×1.5', 'Angle 20x15x1.5'),
('זוית 40×30×2', 'Angle 40x30x2'),
('זוית 25×20×1.5', 'Angle 25x20x1.5'),
('רוחב זיגוג', 'Glazing Width'),
('גובה זיגוג', 'Glazing Height')
ON DUPLICATE KEY UPDATE name_he = name_he;

SET @category_id = (SELECT category_id FROM categories WHERE name = 'חלון' COLLATE utf8mb4_unicode_ci LIMIT 1);
INSERT INTO products (product_number, name, base_price, category_id)
VALUES ('kis-2-netivim-zchuchit-tris-1200', 'חלון כיס - 2 נתיבים - כנפיים זהות (כנף זכוכית 4 מ"מ, כנף תריס - קליל 1200)', 0.00, @category_id)
ON DUPLICATE KEY UPDATE name = VALUES(name), category_id = VALUES(category_id);

SET @product_id = (SELECT product_id FROM products WHERE product_number = 'kis-2-netivim-zchuchit-tris-1200' COLLATE utf8mb4_unicode_ci LIMIT 1);
DELETE FROM product_formulas WHERE product_id = @product_id;

-- 05269 מסילה עליונה/תחתונה, 2, 2L − 170
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, '2*width-170', 2, '05269'
FROM measurement_types WHERE name_he = 'מסילה עליונה/תחתונה' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 05268 מזוזה, 1, H − 26
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length-26', 1, '05268'
FROM measurement_types WHERE name_he = 'מזוזה' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04903 כנף – עליון/תחתון, 4, L − 97
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width-97', 4, '04903'
FROM measurement_types WHERE name_he = 'כנף – עליון/תחתון' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04901 כנף – צד, 1, H − 65
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length-65', 1, '04901'
FROM measurement_types WHERE name_he = 'כנף – צד' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04937 כנף – צד ללא ידית, 3, H − 65
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length-65', 3, '04937'
FROM measurement_types WHERE name_he = 'כנף – צד ללא ידית' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04934 פקק מברשת לכנף, 1, H − 65
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length-65', 1, '04934'
FROM measurement_types WHERE name_he = 'פקק מברשת לכנף' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 01714 זוית גומי חיצונית, 1, H + 3
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length+3', 1, '01714'
FROM measurement_types WHERE name_he = 'זוית גומי חיצונית' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 05000 פי מנוקב לתריס, 2, H − 155
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length-155', 2, '05000'
FROM measurement_types WHERE name_he = 'פי מנוקב לתריס' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 05270 בסיס לפי 05000, 2, H − 155
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length-155', 2, '05270'
FROM measurement_types WHERE name_he = 'בסיס לפי 05000' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 05271 מתאם תחתון לתריס, 1, L − 149
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width-149', 1, '05271'
FROM measurement_types WHERE name_he = 'מתאם תחתון לתריס' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 05272 פקק עליון לתריס, 1, L − 149
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width-149', 1, '05272'
FROM measurement_types WHERE name_he = 'פקק עליון לתריס' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 00115 זווית 10×10×1, 1, L − 174
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width-174', 1, '00115'
FROM measurement_types WHERE name_he = 'זווית 10×10×1' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04667/05891 שלב תריס, n, L − 181.5 — כמות מחושבת באפליקציה n=floor((H-157.5)/45.5)
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width-181.5', 1, '05891'
FROM measurement_types WHERE name_he = 'שלב תריס' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 02157 מוט מוביל מנוקב — 45.5(n1−1)+20, כמות מהמסד או מחושב
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length', 2, '02157'
FROM measurement_types WHERE name_he = 'מוט מוביל מנוקב (1 לכל כנף)' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 06179 פנל, 1, H − 25
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length-25', 1, '06179'
FROM measurement_types WHERE name_he = 'פנל' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 06180 בסיס עבור פנל 06179, 1, H − 25
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length-25', 1, '06180'
FROM measurement_types WHERE name_he = 'בסיס עבור פנל 06179' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 02696 הלבשה – רוחב, 2, L + 60
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width+60', 2, '02696'
FROM measurement_types WHERE name_he = 'הלבשה – רוחב' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 02696 הלבשה – גובה, 2, H + 60
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length+60', 2, '02696'
FROM measurement_types WHERE name_he = 'הלבשה – גובה' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 03002 זוית 20×15×1.5, 1, L − 31
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width-31', 1, '03002'
FROM measurement_types WHERE name_he = 'זוית 20×15×1.5' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 03095 זוית 40×30×2, 1, H − 68
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length-68', 1, '03095'
FROM measurement_types WHERE name_he = 'זוית 40×30×2' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 03096 זוית 25×20×1.5, 1, H + 4
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length+4', 1, '03096'
FROM measurement_types WHERE name_he = 'זוית 25×20×1.5' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- רוחב זיגוג L−132, גובה זיגוג H−134, כמות 1
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width-132', 1, NULL
FROM measurement_types WHERE name_he = 'רוחב זיגוג' COLLATE utf8mb4_unicode_ci LIMIT 1;

INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length-134', 1, NULL
FROM measurement_types WHERE name_he = 'גובה זיגוג' COLLATE utf8mb4_unicode_ci LIMIT 1;
