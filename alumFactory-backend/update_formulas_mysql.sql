-- ============================================================
-- עדכון נוסחאות H, H1, H2 – הרץ את כל הקובץ ב-MySQL (phpMyAdmin / Workbench)
-- ============================================================
SET NAMES utf8mb4;

-- ========== 1. מוצר: 1700 הזזה – 2 נתיבים עם קבוע עליון ==========
INSERT INTO measurement_types (name_he, description) VALUES
('חיץ – מעבר לקבוע עליון', 'Divider - Passage to Upper Fixed'),
('קבוע – עליון', 'Fixed - Top')
ON DUPLICATE KEY UPDATE name_he = name_he;

SET @category_id = (SELECT category_id FROM categories WHERE name = 'חלון' LIMIT 1);
INSERT INTO products (product_number, name, base_price, category_id)
VALUES ('1700-2-kavua-elyon', '1700 הזזה – 2 נתיבים עם קבוע עליון', 0.00, @category_id)
ON DUPLICATE KEY UPDATE name = VALUES(name), category_id = VALUES(category_id);

SET @product_id = (SELECT product_id FROM products WHERE product_number = '1700-2-kavua-elyon' LIMIT 1);
DELETE FROM product_formulas WHERE product_id = @product_id;

INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'hight', 1, '04909'
FROM measurement_types WHERE name_he = 'מזוזה לכנף חיצונית' LIMIT 1;

INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'hight', 1, '04910'
FROM measurement_types WHERE name_he = 'מזוזה לכנף פנימית' LIMIT 1;

INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width-27', 1, '04956'
FROM measurement_types WHERE name_he = 'מסילה תחתונה' LIMIT 1;

INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width/2-17.5', 4, '04903'
FROM measurement_types WHERE name_he = 'כנף - עליון/תחתון' LIMIT 1;

INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'hight1-98.5', 2, '04901'
FROM measurement_types WHERE name_he = 'כנף צד' LIMIT 1;

INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'hight1-98.5', 2, '04902'
FROM measurement_types WHERE name_he = 'שולב' LIMIT 1;

INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width-27', 1, '04962'
FROM measurement_types WHERE name_he = 'חיץ – מעבר לקבוע עליון' LIMIT 1;

INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width-27', 1, '04952'
FROM measurement_types WHERE name_he = 'קבוע – עליון' LIMIT 1;

INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'hight2-17', 2, '04920'
FROM measurement_types WHERE name_he = 'קבוע – צד' LIMIT 1;

INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'hight2-7', 1, '04707'
FROM measurement_types WHERE name_he = 'חציץ' LIMIT 1;

INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width/2-44.5', 4, '***'
FROM measurement_types WHERE name_he = 'סרגל זיגוג לקבוע – רוחב' LIMIT 1;

INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'hight2-22', 4, '***'
FROM measurement_types WHERE name_he = 'סרגל זיגוג לקבוע – גובה' LIMIT 1;

INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width+49.5', 2, '03356'
FROM measurement_types WHERE name_he = 'הלבשה רוחב' LIMIT 1;

INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'hight+49.5', 2, '03356'
FROM measurement_types WHERE name_he = 'הלבשה -גובה' LIMIT 1;

-- (רק 14 שורות לפי המפרט – ללא רוחב/גובה זיגוג לחלון/לקבוע)

-- ========== 2. מוצר: 1700 הזזה - 2 נתיבים עם קבוע תחתון ==========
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

INSERT INTO products (product_number, name, base_price, category_id)
VALUES ('1700-2-kavua-tachton', '1700 הזזה - 2 נתיבים עם קבוע תחתון', 0.00, @category_id)
ON DUPLICATE KEY UPDATE name = VALUES(name), category_id = VALUES(category_id);

SET @product_id = (SELECT product_id FROM products WHERE product_number = '1700-2-kavua-tachton' LIMIT 1);
DELETE FROM product_formulas WHERE product_id = @product_id;

INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width-27', 1, '04911'
FROM measurement_types WHERE name_he = 'מסילה עליונה' LIMIT 1;

INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width-27', 1, '04918'
FROM measurement_types WHERE name_he = 'חציץ – מעבר לקבוע' LIMIT 1;

INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'hight', 1, '04909'
FROM measurement_types WHERE name_he = 'מזוזה לכנף חיצונית' LIMIT 1;

INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'hight', 1, '04910'
FROM measurement_types WHERE name_he = 'מזוזה לכנף פנימית' LIMIT 1;

INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width/2-17.5', 4, '04903'
FROM measurement_types WHERE name_he = 'כנף - עליון/תחתון' LIMIT 1;

INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'hight1-76', 2, '04901'
FROM measurement_types WHERE name_he = 'כנף צד' LIMIT 1;

INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'hight-76', 2, '04902'
FROM measurement_types WHERE name_he = 'שולב' LIMIT 1;

INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width-27', 1, '04952'
FROM measurement_types WHERE name_he = 'קבוע – תחתון' LIMIT 1;

INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'hight2-17', 2, '04920'
FROM measurement_types WHERE name_he = 'קבוע – צד' LIMIT 1;

INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'hight2-17', 1, '04707'
FROM measurement_types WHERE name_he = 'חציץ' LIMIT 1;

INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width/2-44.5', 4, '***'
FROM measurement_types WHERE name_he = 'סרגל זיגוג לקבוע – רוחב' LIMIT 1;

INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'hight2-22', 4, '***'
FROM measurement_types WHERE name_he = 'סרגל זיגוג לקבוע – גובה' LIMIT 1;

INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'width+49.5', 2, '03356'
FROM measurement_types WHERE name_he = 'הלבשה רוחב' LIMIT 1;

INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
SELECT @product_id, type_id, 'hight+49.5', 2, '03356'
FROM measurement_types WHERE name_he = 'הלבשה -גובה' LIMIT 1;

-- (רק 14 שורות לפי המפרט – הלבשה גובה: כמות 2, נוסחה hight+49.5)

-- ========== סיום – בדיקה (אופציונלי) ==========
-- הרץ את השאילתה הבאה כדי לראות את הנוסחאות שעודכנו:
/*
SELECT p.name AS product_name, mt.name_he AS formula_label, pf.formula, pf.quantity, pf.profile_number
FROM products p
JOIN product_formulas pf ON p.product_id = pf.product_id
JOIN measurement_types mt ON pf.type_id = mt.type_id
WHERE p.product_number IN ('1700-2-kavua-elyon', '1700-2-kavua-tachton')
ORDER BY p.product_number, mt.name_he;
*/
