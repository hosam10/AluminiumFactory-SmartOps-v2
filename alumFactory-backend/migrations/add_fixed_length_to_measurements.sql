-- Add fixed_length (אורך קבוע) for products with window + fixed section (e.g. 1700 הזזה - 2 נתיבים עם קבוע תחתון)
-- hight1 = length (window), hight2 = fixed_length (fixed section)
-- Run once: mysql -u USER -p DATABASE < add_fixed_length_to_measurements.sql

ALTER TABLE measurements
ADD COLUMN fixed_length DECIMAL(12,2) NULL DEFAULT NULL
COMMENT 'אורך קבוע (hight2) – used when product has both window and fixed section';
