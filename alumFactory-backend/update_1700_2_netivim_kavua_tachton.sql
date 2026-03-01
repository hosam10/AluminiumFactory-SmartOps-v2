-- עדכון נוסחאות למוצר "1700 הזזה - 2 נתיבים עם קבוע תחתון" (כשהמוצר כבר קיים)
-- UPDATE formulas for product "1700 הזזה - 2 נתיבים עם קבוע תחתון" – use when product already exists.
-- Run: mysql -u USER -p DATABASE < update_1700_2_netivim_kavua_tachton.sql

SET NAMES utf8mb4;

-- וידוא שסוגי המדידה קיימים (למוצר קבוע תחתון)
INSERT INTO measurement_types (name_he, description) VALUES
('מסילה עליונה', 'Upper Track'),
('חציץ – מעבר לקבוע', 'Divider - Passage to Fixed'),
('כנף - עליון/תחתון', 'Wing - Up/Down'),
('כנף צד', 'Side Wing'),
('שולב', 'Sholev'),
('קבוע – תחתון', 'Fixed - Bottom'),
('קבוע – צד', 'Fixed - Side'),
('חציץ', 'Divider'),
('סרגל זיגוג לקבוע – רוחב', 'Glazing Bar for Fixed - Width'),
('סרגל זיגוג לקבוע – גובה', 'Glazing Bar for Fixed - Height'),
('הלבשה רוחב', 'Dressing Width'),
('הלבשה -גובה', 'Dressing Height')
ON DUPLICATE KEY UPDATE name_he = name_he;

-- וידוא שהמוצר קיים (אם לא – נוצר כאן)
SET @category_id = (SELECT category_id FROM categories WHERE name = 'חלון' LIMIT 1);
INSERT INTO products (product_number, name, base_price, category_id)
VALUES ('1700-2-kavua-tachton', '1700 הזזה - 2 נתיבים עם קבוע תחתון', 0.00, @category_id)
ON DUPLICATE KEY UPDATE name = VALUES(name), category_id = VALUES(category_id);

SET @product_id = (SELECT product_id FROM products WHERE product_number = '1700-2-kavua-tachton' LIMIT 1);
SELECT IF(@product_id IS NULL, 'ERROR: Product not found after insert!', CONCAT('Product id: ', @product_id)) AS status;

DELETE FROM product_formulas WHERE product_id = @product_id;

-- 04911 מסילה עליונה, 1, width-27
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width-27', 1, '04911'
FROM measurement_types WHERE name_he = 'מסילה עליונה' LIMIT 1;

-- 04918 חציץ – מעבר לקבוע, 1, width-27
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width-27', 1, '04918'
FROM measurement_types WHERE name_he = 'חציץ – מעבר לקבוע' LIMIT 1;

-- 04909 מזוזה לכנף חיצונית, 1, hight (H = גובה חלון)
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'hight', 1, '04909'
FROM measurement_types WHERE name_he = 'מזוזה לכנף חיצונית' LIMIT 1;

-- 04910 מזוזה לכנף פנימית, 1, hight
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'hight', 1, '04910'
FROM measurement_types WHERE name_he = 'מזוזה לכנף פנימית' LIMIT 1;

-- 04903 כנף - עליון/תחתון, 4, width/2-17.5
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width/2-17.5', 4, '04903'
FROM measurement_types WHERE name_he = 'כנף - עליון/תחתון' LIMIT 1;

-- 04901 כנף צד, 2, hight1-76 (H1 = חלון בקבוע תחתון)
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'hight1-76', 2, '04901'
FROM measurement_types WHERE name_he = 'כנף צד' LIMIT 1;

-- 04902 שולב, 2, hight-76
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'hight-76', 2, '04902'
FROM measurement_types WHERE name_he = 'שולב' LIMIT 1;

-- 04952 קבוע – תחתון, 1, width-27
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width-27', 1, '04952'
FROM measurement_types WHERE name_he = 'קבוע – תחתון' LIMIT 1;

-- 04920 קבוע – צד, 2, hight2-17 (H2 = קבוע בקבוע תחתון)
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'hight2-17', 2, '04920'
FROM measurement_types WHERE name_he = 'קבוע – צד' LIMIT 1;

-- 04707 חציץ, 1, hight2-17
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'hight2-17', 1, '04707'
FROM measurement_types WHERE name_he = 'חציץ' LIMIT 1;

-- *** סרגל זיגוג לקבוע – רוחב, 4, width/2-44.5
-- הערה (רק למוצר 1700 הזזה - 2 נתיבים עם קבוע תחתון): *** = בהתאם לעובי הזיגוג (ראה קטלוג קליל 4300)
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width/2-44.5', 4, '***'
FROM measurement_types WHERE name_he = 'סרגל זיגוג לקבוע – רוחב' LIMIT 1;

-- *** סרגל זיגוג לקבוע – גובה, 4, hight2-22
-- הערה (רק למוצר 1700 הזזה - 2 נתיבים עם קבוע תחתון): *** = בהתאם לעובי הזיגוג (ראה קטלוג קליל 4300)
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'hight2-22', 4, '***'
FROM measurement_types WHERE name_he = 'סרגל זיגוג לקבוע – גובה' LIMIT 1;

-- 03356 הלבשה רוחב, 2, width+49.5
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width+49.5', 2, '03356'
FROM measurement_types WHERE name_he = 'הלבשה רוחב' LIMIT 1;

-- 03356 הלבשה – גובה, 2, hight+49.5
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'hight+49.5', 2, '03356'
FROM measurement_types WHERE name_he = 'הלבשה -גובה' LIMIT 1;

-- רוחב זיגוג לחלון, 1, width/2
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width/2', 1, NULL
FROM measurement_types WHERE name_he = 'רוחב זיגוג לחלון' LIMIT 1;

-- גובה זיגוג לחלון, 1, length-145
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'length-145', 1, NULL
FROM measurement_types WHERE name_he = 'גובה זיגוג לחלון' LIMIT 1;

-- רוחב זיגוג לקבוע, 1, width/2-55
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width/2-55', 1, NULL
FROM measurement_types WHERE name_he = 'רוחב זיגוג לקבוע' LIMIT 1;

-- גובה זיגוג לקבוע, 1, fixedLength-27
INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'fixedLength-27', 1, NULL
FROM measurement_types WHERE name_he = 'גובה זיגוג לקבוע' LIMIT 1;

-- Verify
SELECT p.product_number, p.name AS product_name, mt.name_he AS formula_label, pf.formula, pf.quantity, pf.profile_number AS מס_פרופיל
FROM products p
JOIN product_formulas pf ON p.product_id = pf.product_id
JOIN measurement_types mt ON pf.type_id = mt.type_id
WHERE p.product_number = '1700-2-kavua-tachton'
ORDER BY pf.product_id, mt.name_he;
