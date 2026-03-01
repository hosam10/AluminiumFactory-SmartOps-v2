-- ============================================================
-- מוצר: חלון כיס כפול - 3 נתיבים - כנפיים זהות (כנף זכוכית 4 מ"מ, כנף רשת, כנף תריס - קליל 1200)
-- n = (H−157.5)/45.5 = מספר שלבים בכנף. n1 = מקס 22. שלב תריס כמות n, מוט מוביל 45.5(n1−1)+20. זיגוג כמות 2.
-- ============================================================
SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci;

SET @category_id = (SELECT category_id FROM categories WHERE name = 'חלון' COLLATE utf8mb4_unicode_ci LIMIT 1);
INSERT INTO products (product_number, name, base_price, category_id)
VALUES ('kis-double-3-netivim-zchuchit-reshet-tris-1200', 'חלון כיס כפול - 3 נתיבים - כנפיים זהות (כנף זכוכית 4 מ"מ, כנף רשת, כנף תריס - קליל 1200)', 0.00, @category_id)
ON DUPLICATE KEY UPDATE name = VALUES(name), category_id = VALUES(category_id);

SET @product_id = (SELECT product_id FROM products WHERE product_number = 'kis-double-3-netivim-zchuchit-reshet-tris-1200' COLLATE utf8mb4_unicode_ci LIMIT 1);
DELETE FROM product_formulas WHERE product_id = @product_id;

-- 05267 מסילה עליונה/תחתונה, 2, 2L − 60
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, '2*width-60', 2, '05267'
FROM measurement_types WHERE name_he = 'מסילה עליונה/תחתונה' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04903 כנף – עליון/תחתון, 12, L/2 − 28
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width/2-28', 12, '04903'
FROM measurement_types WHERE name_he = 'כנף – עליון/תחתון' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04901 כנף – צד, 2, H − 65
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length-65', 2, '04901'
FROM measurement_types WHERE name_he = 'כנף – צד' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04937 כנף – צד ללא ידית, 10, H − 65
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length-65', 10, '04937'
FROM measurement_types WHERE name_he = 'כנף – צד ללא ידית' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04921 נושק, 3, H − 65
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length-65', 3, '04921'
FROM measurement_types WHERE name_he = 'נושק' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04934 פקק מברשת לכנף, 2, H − 65
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length-65', 2, '04934'
FROM measurement_types WHERE name_he = 'פקק מברשת לכנף' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 05000 פי מנוקב לתריס, 4, H − 155
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length-155', 4, '05000'
FROM measurement_types WHERE name_he = 'פי מנוקב לתריס' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 05270 בסיס לפי 05000, 4, H − 155
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length-155', 4, '05270'
FROM measurement_types WHERE name_he = 'בסיס לפי 05000' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 05271 מתאם תחתון לתריס, 2, L/2 − 81
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width/2-81', 2, '05271'
FROM measurement_types WHERE name_he = 'מתאם תחתון לתריס' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 05272 פקק עליון לתריס, 2, L/2 − 81
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width/2-81', 2, '05272'
FROM measurement_types WHERE name_he = 'פקק עליון לתריס' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 00115 זווית 10×10×1, 1, L/2 − 110
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width/2-110', 1, '00115'
FROM measurement_types WHERE name_he = 'זווית 10×10×1' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 05891 (04667) שלב תריס, כמות n, L/2 − 112.5
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width/2-112.5', 1, '05891'
FROM measurement_types WHERE name_he = 'שלב תריס' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 02157 מוט מוביל מנוקב (1 לכל כנף) — 45.5(n1−1)+20
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length', 2, '02157'
FROM measurement_types WHERE name_he = 'מוט מוביל מנוקב (1 לכל כנף)' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04949 מעבר לרשת – רוחב, 4, L/2 − 70
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width/2-70', 4, '04949'
FROM measurement_types WHERE name_he = 'מעבר לרשת – רוחב' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 04949 מעבר לרשת – גובה, 4, H − 141
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length-141', 4, '04949'
FROM measurement_types WHERE name_he = 'מעבר לרשת – גובה' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 06050 הלבשה – רוחב, 2, L + 46
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width+46', 2, '06050'
FROM measurement_types WHERE name_he = 'הלבשה – רוחב' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 06050 הלבשה – גובה, 2, H + 46
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length+46', 2, '06050'
FROM measurement_types WHERE name_he = 'הלבשה – גובה' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 83101 זוית גומי חיצונית, 2, H + 3
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length+3', 2, '83101'
FROM measurement_types WHERE name_he = 'זוית גומי חיצונית' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 03002 זוית 20×15×1.5, 1, L + 23
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width+23', 1, '03002'
FROM measurement_types WHERE name_he = 'זוית 20×15×1.5' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- 03095 זוית 40×30×2, 4, H − 68
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length-68', 4, '03095'
FROM measurement_types WHERE name_he = 'זוית 40×30×2' COLLATE utf8mb4_unicode_ci LIMIT 1;

-- רוחב זיגוג L/2−63, גובה זיגוג H−134, כמות 2
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width/2-63', 2, NULL
FROM measurement_types WHERE name_he = 'רוחב זיגוג' COLLATE utf8mb4_unicode_ci LIMIT 1;

INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length-134', 2, NULL
FROM measurement_types WHERE name_he = 'גובה זיגוג' COLLATE utf8mb4_unicode_ci LIMIT 1;
