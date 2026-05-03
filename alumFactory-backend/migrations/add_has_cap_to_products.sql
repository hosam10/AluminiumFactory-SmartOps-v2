-- כובע (כיסוי קצה לפרופיל) – דגל לכל מוצר
ALTER TABLE products
  ADD COLUMN has_cap TINYINT(1) NOT NULL DEFAULT 0
  COMMENT 'מוצר עם כובע'
  AFTER category_id;
