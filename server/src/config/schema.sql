-- Database Schema for Restaurant Management System

CREATE DATABASE IF NOT EXISTS restaurant_db;
USE restaurant_db;

-- Users table (for authentication)
CREATE TABLE IF NOT EXISTS users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role ENUM('Admin', 'Khách hàng') DEFAULT 'Khách hàng',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Menu items table
CREATE TABLE IF NOT EXISTS menu_items (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL,
  category ENUM('starters', 'mains', 'desserts', 'drinks') NOT NULL,
  price VARCHAR(50) NOT NULL,
  description TEXT NOT NULL,
  status ENUM('active', 'inactive') DEFAULT 'active',
  image TEXT,
  featured BOOLEAN DEFAULT FALSE,
  rating DECIMAL(2,1) DEFAULT 4.5,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Reservations table (with online payment support)
CREATE TABLE IF NOT EXISTS reservations (
  id VARCHAR(50) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  guests INT NOT NULL,
  date DATE NOT NULL,
  time TIME NOT NULL,
  status ENUM('pending', 'confirmed', 'cancelled') DEFAULT 'pending',
  phone VARCHAR(20) NOT NULL,
  note TEXT,
  payment_method ENUM('cash', 'vnpay', 'momo', 'transfer') DEFAULT 'cash',
  payment_status ENUM('unpaid', 'paid', 'refunded') DEFAULT 'unpaid',
  deposit_amount VARCHAR(50),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Add payment columns if they don't exist (for existing databases)
SET @dbname = DATABASE();
SET @tablename = 'reservations';
SET @columnname = 'payment_method';
SET @preparedStatement = (SELECT IF(
  (
    SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS
    WHERE
      TABLE_SCHEMA = @dbname
      AND TABLE_NAME = @tablename
      AND COLUMN_NAME = @columnname
  ) > 0,
  'SELECT 1',
  CONCAT('ALTER TABLE ', @tablename, ' ADD COLUMN ', @columnname, ' ENUM(''cash'', ''vnpay'', ''momo'', ''transfer'') DEFAULT ''cash'' AFTER note')
));
PREPARE alterIfNotExists FROM @preparedStatement;
EXECUTE alterIfNotExists;
DEALLOCATE PREPARE alterIfNotExists;

SET @columnname = 'payment_status';
SET @preparedStatement = (SELECT IF(
  (
    SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS
    WHERE
      TABLE_SCHEMA = @dbname
      AND TABLE_NAME = @tablename
      AND COLUMN_NAME = @columnname
  ) > 0,
  'SELECT 1',
  CONCAT('ALTER TABLE ', @tablename, ' ADD COLUMN ', @columnname, ' ENUM(''unpaid'', ''paid'', ''refunded'') DEFAULT ''unpaid'' AFTER payment_method')
));
PREPARE alterIfNotExists FROM @preparedStatement;
EXECUTE alterIfNotExists;
DEALLOCATE PREPARE alterIfNotExists;

SET @columnname = 'deposit_amount';
SET @preparedStatement = (SELECT IF(
  (
    SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS
    WHERE
      TABLE_SCHEMA = @dbname
      AND TABLE_NAME = @tablename
      AND COLUMN_NAME = @columnname
  ) > 0,
  'SELECT 1',
  CONCAT('ALTER TABLE ', @tablename, ' ADD COLUMN ', @columnname, ' VARCHAR(50) AFTER payment_status')
));
PREPARE alterIfNotExists FROM @preparedStatement;
EXECUTE alterIfNotExists;
DEALLOCATE PREPARE alterIfNotExists;

-- Orders table
CREATE TABLE IF NOT EXISTS orders (
  id VARCHAR(50) PRIMARY KEY,
  user_id INT,
  customer_name VARCHAR(255) NOT NULL,
  customer_phone VARCHAR(20) NOT NULL,
  customer_email VARCHAR(255),
  total_amount VARCHAR(50) NOT NULL,
  status ENUM('pending', 'confirmed', 'preparing', 'ready', 'delivered', 'cancelled') DEFAULT 'pending',
  payment_method ENUM('cash', 'card', 'transfer') DEFAULT 'cash',
  note TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

-- Order items table
CREATE TABLE IF NOT EXISTS order_items (
  id INT PRIMARY KEY AUTO_INCREMENT,
  order_id VARCHAR(50) NOT NULL,
  menu_item_id INT NOT NULL,
  quantity INT NOT NULL,
  price VARCHAR(50) NOT NULL,
  note TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY (menu_item_id) REFERENCES menu_items(id) ON DELETE CASCADE
);

-- Payments table (for reservation deposits)
CREATE TABLE IF NOT EXISTS payments (
  id INT PRIMARY KEY AUTO_INCREMENT,
  transaction_ref VARCHAR(100) UNIQUE NOT NULL,
  reservation_id VARCHAR(50) NOT NULL,
  amount VARCHAR(50) NOT NULL,
  payment_method ENUM('vnpay', 'momo', 'transfer') DEFAULT 'vnpay',
  status ENUM('pending', 'completed', 'failed', 'refunded') DEFAULT 'pending',
  paid_at TIMESTAMP NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (reservation_id) REFERENCES reservations(id) ON DELETE CASCADE
);

-- Ensure payments table has required columns
SET @dbname = DATABASE();
SET @tablename = 'payments';
SET @columnname = 'reservation_id';
SET @preparedStatement = (SELECT IF(
  (
    SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS
    WHERE
      TABLE_SCHEMA = @dbname
      AND TABLE_NAME = @tablename
      AND COLUMN_NAME = @columnname
  ) > 0,
  'SELECT 1',
  CONCAT('ALTER TABLE ', @tablename, ' ADD COLUMN ', @columnname, ' VARCHAR(50) NOT NULL AFTER transaction_ref')
));
PREPARE alterIfNotExists FROM @preparedStatement;
EXECUTE alterIfNotExists;
DEALLOCATE PREPARE alterIfNotExists;

-- Chat conversations table
CREATE TABLE IF NOT EXISTS conversations (
  id VARCHAR(50) PRIMARY KEY,
  user_id INT,
  guest_name VARCHAR(255) NOT NULL,
  guest_phone VARCHAR(20),
  status ENUM('new', 'read', 'resolved') DEFAULT 'new',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

-- Chat messages table
CREATE TABLE IF NOT EXISTS messages (
  id INT PRIMARY KEY AUTO_INCREMENT,
  conversation_id VARCHAR(50) NOT NULL,
  sender ENUM('user', 'admin', 'bot') NOT NULL,
  text TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (conversation_id) REFERENCES conversations(id) ON DELETE CASCADE
);

-- Insert default admin user (password: admin123)
INSERT INTO users (email, password, role) 
VALUES ('admin@huongvi.vn', '$2a$10$rQ7H8p9X2Y3Z4A5B6C7D8E9F0G1H2I3J4K5L6M7N8O9P0Q1R2S3T4U5V6W7X8Y9Z0', 'Admin')
ON DUPLICATE KEY UPDATE email = email;

-- Insert sample menu items
INSERT INTO menu_items (name, category, price, description, status, image, featured, rating) VALUES
('Súp Hải Sản Vi Cá', 'starters', '250.000đ', 'Hải sản tươi sống, vi cá mập nấu chậm trong 12 giờ với nước dùng thượng hạng.', 'active', 'https://images.unsplash.com/photo-1604152135912-04a022e23696?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=800', FALSE, 4.8),
('Gỏi Cuốn Tôm Thịt Hoàng Gia', 'starters', '180.000đ', 'Tôm sú, thịt ba chỉ luộc thảo mộc, rau rừng, mắm nêm bí truyền.', 'active', 'https://images.unsplash.com/photo-1559314809-0d155014e29e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=800', FALSE, 4.6),
('Bò Wagyu Nướng Đá', 'mains', '1.250.000đ', 'Thăn bò Wagyu A5 nướng tại bàn trên đá núi lửa, muối Himalaya hồng.', 'active', 'https://images.unsplash.com/photo-1663530761401-15eefb544889?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=800', TRUE, 5.0),
('Cá Hồi Áp Chảo Sốt Chanh Dây', 'mains', '450.000đ', 'Cá hồi Na Uy, khoai tây nghiền nấm truffle, măng tây nướng.', 'active', 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=800', TRUE, 4.9),
('Sườn Cừu Úc Nướng Thảo Mộc', 'mains', '650.000đ', 'Sườn cừu ướp cỏ xạ hương và hương thảo, nướng vừa chín tới.', 'active', 'https://images.unsplash.com/photo-1432139555190-58524dae6a55?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=800', FALSE, 4.7),
('Panna Cotta Trái Cây Nhiệt Đới', 'desserts', '120.000đ', 'Kem sữa Ý béo ngậy ăn kèm mứt xoài chanh leo tươi.', 'active', 'https://images.unsplash.com/photo-1488477181946-6428a0291777?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=800', FALSE, 4.5),
('Bánh Tiramisu Ý', 'desserts', '150.000đ', 'Lớp phô mai Mascarpone mềm mịn cùng rượu Kahlua và cà phê Espresso.', 'active', 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=800', FALSE, 4.8),
('Trà Trái Cây Thảo Mộc', 'drinks', '85.000đ', 'Trà đen ủ lạnh với các loại trái cây tươi và mật ong hoa rừng.', 'active', 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=800', FALSE, 4.3),
('Vang Đỏ Bordeaux 2015', 'drinks', '280.000đ', 'Rượu vang Pháp hương vị nồng nàn, hậu vị kéo dài (Ly).', 'active', 'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=800', FALSE, 4.6);

-- Add email verification and password reset columns
SET @dbname = DATABASE();
SET @tablename = 'users';
SET @columnname = 'is_email_verified';
SET @preparedStatement = (SELECT IF(
  (
    SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS
    WHERE
      TABLE_SCHEMA = @dbname
      AND TABLE_NAME = @tablename
      AND COLUMN_NAME = @columnname
  ) > 0,
  'SELECT 1',
  CONCAT('ALTER TABLE ', @tablename, ' ADD COLUMN is_email_verified BOOLEAN DEFAULT FALSE, ADD COLUMN email_verification_token VARCHAR(255), ADD COLUMN reset_password_token VARCHAR(255), ADD COLUMN reset_password_expires DATETIME')
));
PREPARE alterIfNotExists FROM @preparedStatement;
EXECUTE alterIfNotExists;
DEALLOCATE PREPARE alterIfNotExists;