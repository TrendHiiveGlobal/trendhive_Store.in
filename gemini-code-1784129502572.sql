-- Phase 5: TrendHive D1 Database Schema

-- 1. Product Catalog Table
CREATE TABLE IF NOT EXISTS products (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  price REAL NOT NULL,
  category TEXT NOT NULL,
  image_url TEXT NOT NULL,
  stock_count INTEGER NOT NULL DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 2. Customer Orders Table
CREATE TABLE IF NOT EXISTS orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  customer_name TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  shipping_address TEXT NOT NULL,
  total_amount REAL NOT NULL,
  payment_method TEXT NOT NULL CHECK (payment_method IN ('COD', 'CARD', 'UPI')),
  order_status TEXT NOT NULL DEFAULT 'Pending' CHECK (order_status IN ('Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled')),
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 3. Order Items Table (Relational Junction)
CREATE TABLE IF NOT EXISTS order_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id INTEGER NOT NULL,
  product_id INTEGER NOT NULL,
  quantity INTEGER NOT NULL,
  unit_price REAL NOT NULL,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id)
);

-- 4. Admin Audit Logs
CREATE TABLE IF NOT EXISTS audit_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  action TEXT NOT NULL,
  details TEXT,
  performed_by TEXT DEFAULT 'Admin',
  timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Seed Initial Mock Data
INSERT INTO products (title, price, category, image_url, stock_count) VALUES 
('Classic Leather Journal', 899.00, 'Stationery', 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=400&q=80', 45),
('Ergonomic Wireless Mouse', 1499.00, 'Electronics', 'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?auto=format&fit=crop&w=400&q=80', 30),
('Precision Drafting Pen Set', 1250.00, 'Stationery', 'https://images.unsplash.com/photo-1511556532299-8f662fc26c06?auto=format&fit=crop&w=400&q=80', 12),
('Minimalist Felt Desk Pad', 1199.00, 'Office Decor', 'https://images.unsplash.com/photo-1632292224971-0d45778bd364?auto=format&fit=crop&w=400&q=80', 25);