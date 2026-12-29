CREATE SEQUENCE IF NOT EXISTS erp_ids START WITH 1000000 INCREMENT BY 1;

CREATE TABLE IF NOT EXISTS category (
    id BIGINT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS brand (
    id BIGINT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS warehouse (
    id BIGINT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS department (
    id BIGINT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS product (
    id BIGINT PRIMARY KEY,
    sku VARCHAR(255) NOT NULL UNIQUE,
    product_name VARCHAR(255) NOT NULL,
    category_id BIGINT NOT NULL,
    brand_id BIGINT NOT NULL,
    price DECIMAL(19,2) NOT NULL,
    cost DECIMAL(19,2) NOT NULL,
    status VARCHAR(255) NOT NULL,
    active BOOLEAN NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL,
    CONSTRAINT fk_product_category FOREIGN KEY (category_id) REFERENCES category(id),
    CONSTRAINT fk_product_brand FOREIGN KEY (brand_id) REFERENCES brand(id)
);
CREATE INDEX IF NOT EXISTS idx_product_name ON product(product_name);

CREATE TABLE IF NOT EXISTS inventory (
    id BIGINT PRIMARY KEY,
    warehouse_id BIGINT NOT NULL,
    product_id BIGINT NOT NULL,
    quantity INT NOT NULL,
    reserved_quantity INT NOT NULL,
    reorder_level INT NOT NULL,
    location VARCHAR(255),
    last_updated TIMESTAMP WITH TIME ZONE NOT NULL,
    CONSTRAINT uk_inventory_warehouse_product UNIQUE (warehouse_id, product_id),
    CONSTRAINT fk_inventory_warehouse FOREIGN KEY (warehouse_id) REFERENCES warehouse(id),
    CONSTRAINT fk_inventory_product FOREIGN KEY (product_id) REFERENCES product(id)
);

CREATE TABLE IF NOT EXISTS customer (
    id BIGINT PRIMARY KEY,
    customer_code VARCHAR(255) NOT NULL UNIQUE,
    customer_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(255),
    country VARCHAR(255) NOT NULL,
    city VARCHAR(255) NOT NULL,
    customer_type VARCHAR(255) NOT NULL,
    loyalty_level VARCHAR(255) NOT NULL,
    registered_at TIMESTAMP WITH TIME ZONE NOT NULL
);

CREATE TABLE IF NOT EXISTS employee (
    id BIGINT PRIMARY KEY,
    employee_code VARCHAR(255) NOT NULL UNIQUE,
    full_name VARCHAR(255) NOT NULL,
    department_id BIGINT NOT NULL,
    position_name VARCHAR(255) NOT NULL,
    salary DECIMAL(19,2) NOT NULL,
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(255),
    hire_date DATE NOT NULL,
    employment_status VARCHAR(255) NOT NULL,
    performance_score INT NOT NULL,
    CONSTRAINT fk_employee_department FOREIGN KEY (department_id) REFERENCES department(id)
);

CREATE TABLE IF NOT EXISTS sales_order (
    id BIGINT PRIMARY KEY,
    order_number VARCHAR(255) NOT NULL UNIQUE,
    customer_id BIGINT NOT NULL,
    order_date DATE NOT NULL,
    total_amount DECIMAL(19,2) NOT NULL,
    discount DECIMAL(19,2) NOT NULL,
    tax DECIMAL(19,2) NOT NULL,
    final_amount DECIMAL(19,2) NOT NULL,
    payment_status VARCHAR(255) NOT NULL,
    order_status VARCHAR(255) NOT NULL,
    CONSTRAINT fk_order_customer FOREIGN KEY (customer_id) REFERENCES customer(id)
);
CREATE INDEX IF NOT EXISTS idx_order_status ON sales_order(order_status);

CREATE TABLE IF NOT EXISTS order_item (
    id BIGINT PRIMARY KEY,
    sales_order_id BIGINT NOT NULL,
    product_id BIGINT NOT NULL,
    quantity INT NOT NULL,
    unit_price DECIMAL(19,2) NOT NULL,
    CONSTRAINT fk_order_item_order FOREIGN KEY (sales_order_id) REFERENCES sales_order(id),
    CONSTRAINT fk_order_item_product FOREIGN KEY (product_id) REFERENCES product(id)
);

CREATE TABLE IF NOT EXISTS financial_transaction (
    id BIGINT PRIMARY KEY,
    transaction_date DATE NOT NULL,
    department_id BIGINT NOT NULL,
    category VARCHAR(255) NOT NULL,
    revenue DECIMAL(19,2) NOT NULL,
    expense DECIMAL(19,2) NOT NULL,
    tax DECIMAL(19,2) NOT NULL,
    CONSTRAINT fk_fin_department FOREIGN KEY (department_id) REFERENCES department(id)
);
CREATE INDEX IF NOT EXISTS idx_fin_date ON financial_transaction(transaction_date);
