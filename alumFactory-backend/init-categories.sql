-- Initialize categories table with default categories
-- Run this after creating your database schema

INSERT INTO categories (name) VALUES
('חלון'),
('קייפ'),
('דלת'),
('קבוע')
ON DUPLICATE KEY UPDATE name = name;
