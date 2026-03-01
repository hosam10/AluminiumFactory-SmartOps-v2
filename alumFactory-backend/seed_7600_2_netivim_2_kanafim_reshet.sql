    -- ============================================================
    -- מוצר: חלון הזזה 7600 – 2 נתיבים, 2 כנפיים + רשת קלה (מסילה תחתונה 45 מ"מ זיגוג 8 מ"מ)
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
    ('מכסה לשולב', 'Sholev Cover'),
    ('מכסה למסילה תחתונה', 'Lower Track Cover'),
    ('כנף רשת – עליון/תחתון', 'Net Wing Up/Down'),
    ('כנף רשת – צד', 'Net Wing Side'),
    ('מעצור לרשת', 'Net Stopper'),
    ('הלבשה חיצונית – רוחב', 'External Dressing Width'),
    ('הלבשה חיצונית – גובה', 'External Dressing Height'),
    ('רוחב זיגוג', 'Glazing Width'),
    ('גובה זיגוג', 'Glazing Height')
    ON DUPLICATE KEY UPDATE name_he = name_he;

    SET @category_id = (SELECT category_id FROM categories WHERE name = 'חלון' COLLATE utf8mb4_unicode_ci LIMIT 1);
    INSERT INTO products (product_number, name, base_price, category_id)
    VALUES ('7600-2-netivim-2-kanafim-reshet', 'חלון הזזה 7600 – 2 נתיבים, 2 כנפיים + רשת קלה (מסילה תחתונה 45 מ"מ זיגוג 8 מ"מ)', 0.00, @category_id)
    ON DUPLICATE KEY UPDATE name = VALUES(name), category_id = VALUES(category_id);

    SET @product_id = (SELECT product_id FROM products WHERE product_number = '7600-2-netivim-2-kanafim-reshet' COLLATE utf8mb4_unicode_ci LIMIT 1);
    DELETE FROM product_formulas WHERE product_id = @product_id;

    -- 07520 מסילה עליונה | 1 | L-27
    INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
    SELECT @product_id, type_id, 'width-27', 1, '07520'
    FROM measurement_types WHERE name_he = 'מסילה עליונה' COLLATE utf8mb4_unicode_ci LIMIT 1;

    -- 07517 מזוזה | 2 | H
    INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
    SELECT @product_id, type_id, 'length', 2, '07517'
    FROM measurement_types WHERE name_he = 'מזוזה' COLLATE utf8mb4_unicode_ci LIMIT 1;

    -- 07522 מסילה תחתונה | 1 | L-27
    INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
    SELECT @product_id, type_id, 'width-27', 1, '07522'
    FROM measurement_types WHERE name_he = 'מסילה תחתונה' COLLATE utf8mb4_unicode_ci LIMIT 1;

    -- 07466 מכסה לכנף/תחתון (מאולגן) | 2 | L-27
    INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
    SELECT @product_id, type_id, 'width-27', 2, '07466'
    FROM measurement_types WHERE name_he = 'מכסה לכנף/תחתון (מאולגן)' COLLATE utf8mb4_unicode_ci LIMIT 1;

    -- 07516 כנף – עליון/תחתון | 4 | L/2-33
    INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
    SELECT @product_id, type_id, 'width/2-33', 4, '07516'
    FROM measurement_types WHERE name_he = 'כנף עליון/תחתון' COLLATE utf8mb4_unicode_ci LIMIT 1;

    -- 07516 כנף – צד | 2 | H-69
    INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
    SELECT @product_id, type_id, 'length-69', 2, '07516'
    FROM measurement_types WHERE name_he = 'כנף – צד' COLLATE utf8mb4_unicode_ci LIMIT 1;

    -- 07464 שולב | 2 | H-72
    INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
    SELECT @product_id, type_id, 'length-72', 2, '07464'
    FROM measurement_types WHERE name_he = 'שולב' COLLATE utf8mb4_unicode_ci LIMIT 1;

    -- 07465 מכסה לשולב | 2 | H-72
    INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
    SELECT @product_id, type_id, 'length-72', 2, '07465'
    FROM measurement_types WHERE name_he = 'מכסה לשולב' COLLATE utf8mb4_unicode_ci LIMIT 1;

    -- 07529 מכסה למסילה תחתונה | 1 | L-31
    INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
    SELECT @product_id, type_id, 'width-31', 1, '07529'
    FROM measurement_types WHERE name_he = 'מכסה למסילה תחתונה' COLLATE utf8mb4_unicode_ci LIMIT 1;

    -- 04253 כנף רשת – עליון/תחתון | 2 | L/2-11
    INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
    SELECT @product_id, type_id, 'width/2-11', 2, '04253'
    FROM measurement_types WHERE name_he = 'כנף רשת – עליון/תחתון' COLLATE utf8mb4_unicode_ci LIMIT 1;

    -- 04252 כנף רשת – צד | 2 | H-47.5
    INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
    SELECT @product_id, type_id, 'length-47.5', 2, '04252'
    FROM measurement_types WHERE name_he = 'כנף רשת – צד' COLLATE utf8mb4_unicode_ci LIMIT 1;

    -- 07524 מעצור לרשת | 2 | H
    INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
    SELECT @product_id, type_id, 'length', 2, '07524'
    FROM measurement_types WHERE name_he = 'מעצור לרשת' COLLATE utf8mb4_unicode_ci LIMIT 1;

    -- 03911 הלבשה חיצונית – רוחב | 3 | L-23
    INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
    SELECT @product_id, type_id, 'width-23', 3, '03911'
    FROM measurement_types WHERE name_he = 'הלבשה חיצונית – רוחב' COLLATE utf8mb4_unicode_ci LIMIT 1;

    -- 03911 הלבשה חיצונית – גובה | 2 | H
    INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
    SELECT @product_id, type_id, 'length', 2, '03911'
    FROM measurement_types WHERE name_he = 'הלבשה חיצונית – גובה' COLLATE utf8mb4_unicode_ci LIMIT 1;

    -- רוחב זיגוג L/2-67, גובה זיגוג H-162, כמות 2
    INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
    SELECT @product_id, type_id, 'width/2-67', 2, NULL
    FROM measurement_types WHERE name_he = 'רוחב זיגוג' COLLATE utf8mb4_unicode_ci LIMIT 1;

    INSERT INTO product_formulas (product_id, type_id, formula, quantity, profile_number)
    SELECT @product_id, type_id, 'length-162', 2, NULL
    FROM measurement_types WHERE name_he = 'גובה זיגוג' COLLATE utf8mb4_unicode_ci LIMIT 1;
