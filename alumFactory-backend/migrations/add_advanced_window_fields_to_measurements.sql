-- הוספת עמודות לחלון מתקדמת: סוג זכוכית, צבע RAL, תמונת תצוגה
-- הרץ פעם אחת: mysql -u USER -p DATABASE < add_advanced_window_fields_to_measurements.sql

ALTER TABLE measurements
ADD COLUMN glass_type VARCHAR(120) NULL DEFAULT NULL
  COMMENT 'סוג זכוכית (4 מ"מ שקוף, בטחון 3+3, בידודית וכו)',

ADD COLUMN ral_color_code VARCHAR(20) NULL DEFAULT NULL
  COMMENT 'קוד צבע RAL (למשל RAL 9016)',

ADD COLUMN ral_color_name VARCHAR(80) NULL DEFAULT NULL
  COMMENT 'שם צבע RAL (למשל לבן קלאסי)',

ADD COLUMN image_base64 LONGTEXT NULL DEFAULT NULL
  COMMENT 'תמונת תצוגת החלון (base64 PNG)';
