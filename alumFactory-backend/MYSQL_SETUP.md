# MySQL Database Setup Guide

## Step 1: Create Database

In phpMyAdmin or MySQL command line:

```sql
CREATE DATABASE IF NOT EXISTS alum_Factory;
USE alum_Factory;
```

## Step 2: Create Tables

Run your SQL schema to create all tables:

```sql
-- CUSTOMERS
CREATE TABLE customers (
  customer_id BIGINT PRIMARY KEY AUTO_INCREMENT,
  name        VARCHAR(120) NOT NULL,
  phone       VARCHAR(30)  NOT NULL,
  address     VARCHAR(255) NOT NULL,
  availability ENUM('Available','Unavailable') NOT NULL DEFAULT 'Available',
  created_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CATEGORIES (optional)
CREATE TABLE categories (
  category_id BIGINT PRIMARY KEY AUTO_INCREMENT,
  name        VARCHAR(120) NOT NULL UNIQUE
);

-- PRODUCTS
CREATE TABLE products (
  product_id      BIGINT PRIMARY KEY AUTO_INCREMENT,
  product_number  VARCHAR(60) NOT NULL UNIQUE,
  name            VARCHAR(160) NOT NULL,
  base_price      DECIMAL(10,2) NOT NULL,
  category_id     BIGINT NULL,
  created_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_products_category
    FOREIGN KEY (category_id) REFERENCES categories(category_id)
    ON UPDATE CASCADE ON DELETE SET NULL
);

-- ORDERS
CREATE TABLE orders (
  order_id     BIGINT PRIMARY KEY AUTO_INCREMENT,
  customer_id  BIGINT NOT NULL,
  order_name   VARCHAR(160) NOT NULL,
  order_date   DATE NOT NULL,
  status       ENUM('Pending','InProgress','Done','Canceled') NOT NULL DEFAULT 'Pending',
  total_price  DECIMAL(10,2) NULL,
  created_at   TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_orders_customer
    FOREIGN KEY (customer_id) REFERENCES customers(customer_id)
    ON UPDATE CASCADE ON DELETE RESTRICT
);

-- MEASUREMENT TYPES
CREATE TABLE measurement_types (
  type_id      BIGINT PRIMARY KEY AUTO_INCREMENT,
  name_he      VARCHAR(120) NOT NULL UNIQUE,
  description  VARCHAR(255) NULL
);

-- PRODUCT FORMULAS
CREATE TABLE product_formulas (
  formula_id  BIGINT PRIMARY KEY AUTO_INCREMENT,
  product_id  BIGINT NOT NULL,
  type_id     BIGINT NOT NULL,
  formula     TEXT NOT NULL,
  output_unit VARCHAR(30) NULL,
  CONSTRAINT uq_product_type UNIQUE (product_id, type_id),
  CONSTRAINT fk_pf_product
    FOREIGN KEY (product_id) REFERENCES products(product_id)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT fk_pf_type
    FOREIGN KEY (type_id) REFERENCES measurement_types(type_id)
    ON UPDATE CASCADE ON DELETE RESTRICT
);

-- MEASUREMENTS
CREATE TABLE measurements (
  measurement_id  BIGINT PRIMARY KEY AUTO_INCREMENT,
  order_id        BIGINT NOT NULL,
  product_id      BIGINT NOT NULL,
  type_id         BIGINT NULL,
  width           DECIMAL(10,2) NOT NULL,
  length          DECIMAL(10,2) NOT NULL,
  computed_value  DECIMAL(12,3) NULL,
  notes           VARCHAR(255) NULL,
  created_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT fk_m_order
    FOREIGN KEY (order_id) REFERENCES orders(order_id)
    ON UPDATE CASCADE ON DELETE CASCADE,

  CONSTRAINT fk_m_product
    FOREIGN KEY (product_id) REFERENCES products(product_id)
    ON UPDATE CASCADE ON DELETE RESTRICT,

  CONSTRAINT fk_m_type
    FOREIGN KEY (type_id) REFERENCES measurement_types(type_id)
    ON UPDATE CASCADE ON DELETE SET NULL,

  CONSTRAINT chk_positive_dims CHECK (width > 0 AND length > 0)
);
```

## Step 3: Initialize Measurement Types

Run the `INIT_DATABASE.sql` file or execute:

```sql
INSERT INTO measurement_types (name_he, description) VALUES
('ע+ת משקוף', 'Up/Down Mshkof'),
('מזוזה', 'Mzoza'),
('צד+שולב', 'Side+Sholev'),
('ע+ת כנף', 'Up/Down KNF'),
('רוחב רשת', 'Width RSHT/Net'),
('גובה רשת', 'Height RSHT/Net'),
('רוחב הלגשות', 'Width Hlbshot'),
('גובה הלגשות', 'Height Hlbshot'),
('רוחב זגג', 'Width Glass'),
('גובה זגג', 'Height Glass')
ON DUPLICATE KEY UPDATE name_he = name_he;
```

## Step 4: Configure Backend

Update `.env` file:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=alum_Factory
```

## Step 5: Test Connection

Start the backend server:

```bash
npm run dev
```

Check the health endpoint: `http://localhost:3000/api/health`

You should see: `{"status":"OK","message":"AlumFactory API is running","database":"connected"}`

