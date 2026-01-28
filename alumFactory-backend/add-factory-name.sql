-- Add factory_name column to users table
ALTER TABLE users 
ADD COLUMN factory_name VARCHAR(255) NULL AFTER full_name;
