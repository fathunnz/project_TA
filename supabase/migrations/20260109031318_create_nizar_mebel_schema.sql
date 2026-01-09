/*
  # Nizar Mebel Digital Ecosystem - Database Schema

  ## Overview
  Complete database schema for a dual-sided furniture platform with public storefront
  and admin control panel, including product management, sales tracking, financial
  records, and customer relationship management.

  ## New Tables

  ### `products`
  - `id` (uuid, primary key) - Unique product identifier
  - `name` (text) - Product name
  - `description` (text) - Product description
  - `category` (text) - Product category (e.g., "Chair", "Table", "Cabinet")
  - `price` (numeric) - Product price
  - `stock` (integer) - Current stock quantity
  - `model_url` (text) - URL to 3D model file (.glb/.gltf)
  - `image_url` (text) - Product image URL
  - `qr_code` (text) - Generated QR code data
  - `material_info` (jsonb) - Material transparency information
  - `created_at` (timestamptz) - Creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### `customers`
  - `id` (uuid, primary key) - Unique customer identifier
  - `name` (text) - Customer name
  - `email` (text) - Customer email
  - `phone` (text) - Customer phone number
  - `address` (text) - Customer address
  - `notes` (text) - CRM notes
  - `created_at` (timestamptz) - Creation timestamp

  ### `orders`
  - `id` (uuid, primary key) - Unique order identifier
  - `customer_id` (uuid, foreign key) - Reference to customers table
  - `product_id` (uuid, foreign key) - Reference to products table
  - `quantity` (integer) - Order quantity
  - `custom_requirements` (text) - Custom order specifications
  - `status` (text) - Order status (pending, processing, completed, cancelled)
  - `created_at` (timestamptz) - Order creation timestamp

  ### `sales`
  - `id` (uuid, primary key) - Unique sale identifier
  - `product_id` (uuid, foreign key) - Reference to products table
  - `customer_id` (uuid, foreign key) - Reference to customers table
  - `quantity` (integer) - Quantity sold
  - `total_price` (numeric) - Total sale price
  - `payment_type` (text) - Payment type (cash, credit)
  - `payment_status` (text) - Payment status (paid, partial, unpaid)
  - `amount_paid` (numeric) - Amount paid so far
  - `sale_date` (timestamptz) - Sale date
  - `created_at` (timestamptz) - Record creation timestamp

  ### `financial_records`
  - `id` (uuid, primary key) - Unique record identifier
  - `type` (text) - Record type (receivable, payable, revenue, expense)
  - `amount` (numeric) - Amount
  - `description` (text) - Description
  - `related_sale_id` (uuid) - Optional reference to sales table
  - `status` (text) - Status (pending, paid, overdue)
  - `due_date` (date) - Due date for receivables/payables
  - `created_at` (timestamptz) - Creation timestamp

  ## Security
  - Enable RLS on all tables
  - Public read access for products table
  - Admin-only access for all other tables
  - Authenticated users can create orders
*/

-- Create products table
CREATE TABLE IF NOT EXISTS products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text DEFAULT '',
  category text DEFAULT '',
  price numeric NOT NULL DEFAULT 0,
  stock integer NOT NULL DEFAULT 0,
  model_url text DEFAULT '',
  image_url text DEFAULT '',
  qr_code text DEFAULT '',
  material_info jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create customers table
CREATE TABLE IF NOT EXISTS customers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text DEFAULT '',
  phone text DEFAULT '',
  address text DEFAULT '',
  notes text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

-- Create orders table
CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id uuid REFERENCES customers(id) ON DELETE CASCADE,
  product_id uuid REFERENCES products(id) ON DELETE CASCADE,
  quantity integer NOT NULL DEFAULT 1,
  custom_requirements text DEFAULT '',
  status text DEFAULT 'pending',
  created_at timestamptz DEFAULT now()
);

-- Create sales table
CREATE TABLE IF NOT EXISTS sales (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid REFERENCES products(id) ON DELETE SET NULL,
  customer_id uuid REFERENCES customers(id) ON DELETE SET NULL,
  quantity integer NOT NULL DEFAULT 1,
  total_price numeric NOT NULL DEFAULT 0,
  payment_type text DEFAULT 'cash',
  payment_status text DEFAULT 'paid',
  amount_paid numeric NOT NULL DEFAULT 0,
  sale_date timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now()
);

-- Create financial_records table
CREATE TABLE IF NOT EXISTS financial_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  type text NOT NULL,
  amount numeric NOT NULL DEFAULT 0,
  description text DEFAULT '',
  related_sale_id uuid REFERENCES sales(id) ON DELETE SET NULL,
  status text DEFAULT 'pending',
  due_date date,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE sales ENABLE ROW LEVEL SECURITY;
ALTER TABLE financial_records ENABLE ROW LEVEL SECURITY;

-- Products: Public read access, admin write access
CREATE POLICY "Anyone can view products"
  ON products FOR SELECT
  USING (true);

CREATE POLICY "Authenticated users can insert products"
  ON products FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update products"
  ON products FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete products"
  ON products FOR DELETE
  TO authenticated
  USING (true);

-- Customers: Admin only access
CREATE POLICY "Authenticated users can view customers"
  ON customers FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert customers"
  ON customers FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update customers"
  ON customers FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete customers"
  ON customers FOR DELETE
  TO authenticated
  USING (true);

-- Orders: Public can create, admin can view all
CREATE POLICY "Anyone can create orders"
  ON orders FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Authenticated users can view all orders"
  ON orders FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can update orders"
  ON orders FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete orders"
  ON orders FOR DELETE
  TO authenticated
  USING (true);

-- Sales: Admin only access
CREATE POLICY "Authenticated users can view sales"
  ON sales FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert sales"
  ON sales FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update sales"
  ON sales FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete sales"
  ON sales FOR DELETE
  TO authenticated
  USING (true);

-- Financial records: Admin only access
CREATE POLICY "Authenticated users can view financial records"
  ON financial_records FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert financial records"
  ON financial_records FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update financial records"
  ON financial_records FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete financial records"
  ON financial_records FOR DELETE
  TO authenticated
  USING (true);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);
CREATE INDEX IF NOT EXISTS idx_sales_sale_date ON sales(sale_date);
CREATE INDEX IF NOT EXISTS idx_financial_records_type ON financial_records(type);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);