-- Link customers to user (employer). Run once: mysql -u USER -p DATABASE < add_user_id_to_customers.sql
-- After running, each customer belongs to one user; list/create/update/delete filter by user.

ALTER TABLE customers
ADD COLUMN user_id INT NULL
COMMENT 'מעסיק – משתמש שהלקוח שייך אליו';

-- Backfill: assign existing customers to first user
SET @first_user = (SELECT user_id FROM users ORDER BY user_id ASC LIMIT 1);
UPDATE customers SET user_id = COALESCE(@first_user, 1) WHERE user_id IS NULL;

ALTER TABLE customers
MODIFY COLUMN user_id INT NOT NULL;

-- Optional: foreign key (if users.user_id exists and you want referential integrity)
-- ALTER TABLE customers ADD CONSTRAINT fk_customers_user FOREIGN KEY (user_id) REFERENCES users(user_id);
