import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import { categories, products, reviews } from './seedData.js';

dotenv.config();

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'fantail_user',
  password: process.env.DB_PASSWORD || 'fantail_pass',
  database: process.env.DB_NAME || 'fantail_db',
  port: Number(process.env.DB_PORT) || 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
};

export const pool = mysql.createPool(dbConfig);

export async function initDatabase() {
  try {
    const connection = await pool.getConnection();
    console.log('✅ Connected to MySQL database:', dbConfig.database);

    // 1. Users Table (Customer & Admin)
    await connection.query(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        role VARCHAR(50) DEFAULT 'customer',
        phone VARCHAR(50) NULL,
        address TEXT NULL,
        city VARCHAR(100) NULL,
        postal_code VARCHAR(50) NULL,
        status VARCHAR(50) DEFAULT 'active',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    // 2. Categories Table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS categories (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        slug VARCHAR(100) UNIQUE NOT NULL,
        description TEXT,
        image_url VARCHAR(500),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    // 3. Products Table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS products (
        id INT AUTO_INCREMENT PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        slug VARCHAR(255) UNIQUE NOT NULL,
        category_slug VARCHAR(100),
        category_name VARCHAR(100),
        price DECIMAL(10, 2) NOT NULL,
        original_price DECIMAL(10, 2) NULL,
        badge VARCHAR(50) NULL,
        material VARCHAR(255) NULL,
        description TEXT,
        images JSON NOT NULL,
        colors JSON NOT NULL,
        sizes JSON NOT NULL,
        stock INT DEFAULT 50,
        rating DECIMAL(3, 2) DEFAULT 4.8,
        reviews_count INT DEFAULT 10,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    // 4. Orders Table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS orders (
        id VARCHAR(50) PRIMARY KEY,
        user_id INT NULL,
        customer_name VARCHAR(255) NOT NULL,
        customer_email VARCHAR(255) NOT NULL,
        customer_phone VARCHAR(50) NOT NULL,
        shipping_address TEXT NOT NULL,
        city VARCHAR(100) NOT NULL,
        postal_code VARCHAR(50) NULL,
        payment_method VARCHAR(50) DEFAULT 'cod',
        payment_status VARCHAR(50) DEFAULT 'Paid',
        transaction_id VARCHAR(100) NULL,
        total_amount DECIMAL(10, 2) NOT NULL,
        subtotal DECIMAL(10, 2) NOT NULL,
        shipping_fee DECIMAL(10, 2) DEFAULT 0.00,
        discount DECIMAL(10, 2) DEFAULT 0.00,
        status VARCHAR(50) DEFAULT 'Processing',
        items JSON NOT NULL,
        notes TEXT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    // Ensure user_id column exists
    await connection.query(`
      ALTER TABLE orders ADD COLUMN IF NOT EXISTS user_id INT NULL;
    `);

    // 5. Reviews Table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS reviews (
        id INT AUTO_INCREMENT PRIMARY KEY,
        product_id INT NOT NULL,
        user_name VARCHAR(100) NOT NULL,
        rating INT NOT NULL,
        comment TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    // 6. Newsletter Table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS newsletter (
        id INT AUTO_INCREMENT PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    // Seed default Admin & Customer if not present
    const [adminCheck] = await connection.query('SELECT id FROM users WHERE email = ?', ['admin@fantail.clothing']);
    if (adminCheck.length === 0) {
      const hashedAdminPassword = await bcrypt.hash('admin123', 10);
      await connection.query(
        `INSERT INTO users (name, email, password, role, phone, address, city, status) 
         VALUES (?, ?, ?, 'admin', '+880 1700 999999', 'Atelier Studio HQ, Gulshan-2', 'Dhaka', 'active')`,
        ['Atelier Administrator', 'admin@fantail.clothing', hashedAdminPassword]
      );
      console.log('👤 Default Admin seeded: admin@fantail.clothing / admin123');
    }

    const [customerCheck] = await connection.query('SELECT id FROM users WHERE email = ?', ['customer@fantail.clothing']);
    if (customerCheck.length === 0) {
      const hashedCustomerPassword = await bcrypt.hash('customer123', 10);
      await connection.query(
        `INSERT INTO users (name, email, password, role, phone, address, city, status) 
         VALUES (?, ?, ?, 'customer', '+880 1711 223344', 'House 14, Road 5, Dhanmondi', 'Dhaka', 'active')`,
        ['Tanvir Rahman', 'customer@fantail.clothing', hashedCustomerPassword]
      );
      console.log('👤 Default Customer seeded: customer@fantail.clothing / customer123');
    }

    // Ensure categories are populated
    for (const cat of categories) {
      await connection.query(
        'INSERT IGNORE INTO categories (name, slug, description, image_url) VALUES (?, ?, ?, ?)',
        [cat.name, cat.slug, cat.description, cat.image_url]
      );
    }

    // Seed or update products
    for (const p of products) {
      const [existing] = await connection.query('SELECT id FROM products WHERE slug = ?', [p.slug]);
      if (existing.length === 0) {
        await connection.query(
          `INSERT INTO products 
           (title, slug, category_slug, category_name, price, original_price, badge, material, description, images, colors, sizes, stock, rating, reviews_count) 
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            p.title,
            p.slug,
            p.category_slug,
            p.category_name,
            p.price,
            p.original_price,
            p.badge,
            p.material,
            p.description,
            JSON.stringify(p.images),
            JSON.stringify(p.colors),
            JSON.stringify(p.sizes),
            p.stock,
            p.rating,
            p.reviews_count
          ]
        );
      }
    }

    // Seed reviews
    const [existingReviews] = await connection.query('SELECT COUNT(*) as count FROM reviews');
    if (existingReviews[0].count === 0) {
      for (const r of reviews) {
        await connection.query(
          'INSERT INTO reviews (product_id, user_name, rating, comment) VALUES (?, ?, ?, ?)',
          [r.product_id, r.user_name, r.rating, r.comment]
        );
      }
    }

    connection.release();
    console.log('✨ MySQL database tables ready & auth accounts synchronized.');
  } catch (error) {
    console.error('❌ Database initialization error:', error.message);
    throw error;
  }
}
