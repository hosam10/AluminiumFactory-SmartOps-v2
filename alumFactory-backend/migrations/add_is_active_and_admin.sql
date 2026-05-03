-- Add is_active to users: 0 = cannot login, 1 = can login. Default 1.
-- Run once. If column already exists, ignore the error.
SET NAMES utf8mb4;

ALTER TABLE users ADD COLUMN is_active TINYINT(1) NOT NULL DEFAULT 1;
