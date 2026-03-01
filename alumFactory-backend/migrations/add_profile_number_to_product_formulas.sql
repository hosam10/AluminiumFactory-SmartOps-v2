-- Add profile_number (מס פרופיל) to product_formulas
-- Run once to add the column

ALTER TABLE product_formulas
ADD COLUMN profile_number VARCHAR(100) NULL DEFAULT NULL
COMMENT 'מס פרופיל';
