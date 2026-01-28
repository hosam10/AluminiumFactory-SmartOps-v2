-- Initialize measurement types with Hebrew labels
-- Run this after creating your database schema

INSERT INTO measurement_types (name_he, description) VALUES
('ע"ת', 'Up/Down Mshkof'),
('מזוזה', 'Mzoza'),
('צד+שולב', 'Side+Sholev'),
('ע+ת כנף', 'Up/Down KNF'),
('רוחב רשת', 'Width RSHT/Net'),
('גובה רשת', 'Height RSHT/Net'),
('רוחב הלגשות', 'Width Hlbshot'),
('גובה הלגשות', 'Height Hlbshot'),
('רוחב זגג', 'Width Glass'),
('גובה זגג', 'Height Glass'),
('זווית', 'Angle'),
('תריס הזזה', 'Sliding Shutter'),
('תריס הזזה רוחב', 'Shutter Width'),
('תריס הזזה גובה', 'Shutter Height'),
('שלבים', 'Steps'),
('מצב 1', 'State 1'),
('מצב 2', 'State 2'),
('2', 'Door Option 2'),
('3', 'Door Option 3'),
('4', 'Door Option 4'),
('רוחב הלבשות', 'Width Hlbshot (Fixed)'),
('גובה הלבשות', 'Height Hlbshot (Fixed)')
ON DUPLICATE KEY UPDATE name_he = name_he;

