import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { pool, initDatabase } from './db.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'fantail_atelier_secret_jwt_key_2026';

app.use(cors());
app.use(express.json());

// Initialize database tables & seed
initDatabase().catch(err => {
  console.error('Failed to init DB on startup:', err);
});

// Middleware for optional/required auth token
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Access token required' });

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ error: 'Invalid or expired session token' });
    req.user = user;
    next();
  });
}

function verifyAdmin(req, res, next) {
  authenticateToken(req, res, () => {
    if (req.user && req.user.role === 'admin') {
      next();
    } else {
      res.status(403).json({ error: 'Administrator clearance required' });
    }
  });
}

// Health check
app.get('/api/health', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT 1 + 1 AS solution');
    res.json({ status: 'ok', db: 'connected', solution: rows[0].solution });
  } catch (err) {
    res.status(500).json({ status: 'error', error: err.message });
  }
});

// ==========================================
// AUTHENTICATION ROUTES
// ==========================================

// Register
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password, phone, address, city, postal_code } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required' });
    }

    const cleanEmail = email.trim().toLowerCase();
    const [existing] = await pool.query('SELECT id FROM users WHERE email = ?', [cleanEmail]);
    if (existing.length > 0) {
      return res.status(400).json({ error: 'An account with this email already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const [result] = await pool.query(
      `INSERT INTO users (name, email, password, role, phone, address, city, postal_code, status) 
       VALUES (?, ?, ?, 'customer', ?, ?, ?, ?, 'active')`,
      [name, cleanEmail, hashedPassword, phone || '', address || '', city || 'Dhaka', postal_code || '']
    );

    const user = {
      id: result.insertId,
      name,
      email: cleanEmail,
      role: 'customer',
      phone: phone || '',
      address: address || '',
      city: city || 'Dhaka',
      postal_code: postal_code || '',
      status: 'active'
    };

    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
    res.status(201).json({ token, user, message: 'Account registered successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Login
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const cleanEmail = email.trim().toLowerCase();
    const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [cleanEmail]);

    if (rows.length === 0) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const user = rows[0];

    if (user.status === 'blocked') {
      return res.status(403).json({ error: 'This account has been suspended by management' });
    }

    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '7d' });

    delete user.password;
    res.json({ token, user, message: 'Welcome back to Fantail Atelier' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get Current User Profile
app.get('/api/auth/me', authenticateToken, async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT id, name, email, role, phone, address, city, postal_code, status, created_at FROM users WHERE id = ?', [req.user.id]);
    if (rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update Profile
app.put('/api/auth/profile', authenticateToken, async (req, res) => {
  try {
    const { name, phone, address, city, postal_code } = req.body;
    await pool.query(
      `UPDATE users SET name = ?, phone = ?, address = ?, city = ?, postal_code = ? WHERE id = ?`,
      [name, phone, address, city, postal_code, req.user.id]
    );
    const [rows] = await pool.query('SELECT id, name, email, role, phone, address, city, postal_code, status, created_at FROM users WHERE id = ?', [req.user.id]);
    res.json({ user: rows[0], message: 'Profile updated successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ==========================================
// CUSTOMER PANEL ROUTES
// ==========================================

app.get('/api/customer/orders', authenticateToken, async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM orders WHERE user_id = ? OR customer_email = ? ORDER BY created_at DESC',
      [req.user.id, req.user.email]
    );
    const parsed = rows.map(o => ({
      ...o,
      items: typeof o.items === 'string' ? JSON.parse(o.items) : o.items
    }));
    res.json(parsed);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ==========================================
// CATEGORIES & PRODUCTS
// ==========================================

app.get('/api/categories', async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT c.*, COUNT(p.id) as product_count 
      FROM categories c 
      LEFT JOIN products p ON p.category_slug = c.slug 
      GROUP BY c.id
      ORDER BY c.id ASC
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/products', async (req, res) => {
  try {
    const { category, search, sort, minPrice, maxPrice } = req.query;
    let query = 'SELECT * FROM products WHERE 1=1';
    const params = [];

    if (category && category !== 'all') {
      query += ' AND category_slug = ?';
      params.push(category);
    }

    if (search) {
      query += ' AND (title LIKE ? OR description LIKE ? OR material LIKE ?)';
      const term = `%${search}%`;
      params.push(term, term, term);
    }

    if (minPrice) {
      query += ' AND price >= ?';
      params.push(Number(minPrice));
    }

    if (maxPrice) {
      query += ' AND price <= ?';
      params.push(Number(maxPrice));
    }

    if (sort === 'price-asc') {
      query += ' ORDER BY price ASC';
    } else if (sort === 'price-desc') {
      query += ' ORDER BY price DESC';
    } else if (sort === 'rating') {
      query += ' ORDER BY rating DESC';
    } else if (sort === 'newest') {
      query += ' ORDER BY created_at DESC';
    } else {
      query += ' ORDER BY id ASC';
    }

    const [rows] = await pool.query(query, params);

    const parsed = rows.map(p => ({
      ...p,
      images: typeof p.images === 'string' ? JSON.parse(p.images) : p.images,
      colors: typeof p.colors === 'string' ? JSON.parse(p.colors) : p.colors,
      sizes: typeof p.sizes === 'string' ? JSON.parse(p.sizes) : p.sizes,
    }));

    res.json(parsed);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/products/:idOrSlug', async (req, res) => {
  try {
    const { idOrSlug } = req.params;
    const isId = !isNaN(Number(idOrSlug));
    const query = isId ? 'SELECT * FROM products WHERE id = ?' : 'SELECT * FROM products WHERE slug = ?';
    const [rows] = await pool.query(query, [idOrSlug]);

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }

    const product = rows[0];
    product.images = typeof product.images === 'string' ? JSON.parse(product.images) : product.images;
    product.colors = typeof product.colors === 'string' ? JSON.parse(product.colors) : product.colors;
    product.sizes = typeof product.sizes === 'string' ? JSON.parse(product.sizes) : product.sizes;

    const [reviews] = await pool.query('SELECT * FROM reviews WHERE product_id = ? ORDER BY id DESC', [product.id]);
    product.reviews = reviews;

    res.json(product);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Admin: Add Product
app.post('/api/products', async (req, res) => {
  try {
    const {
      title,
      category_slug,
      category_name,
      price,
      original_price,
      badge,
      material,
      description,
      images,
      colors,
      sizes,
      stock
    } = req.body;

    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '') + '-' + Date.now().toString().slice(-4);

    const [result] = await pool.query(
      `INSERT INTO products 
       (title, slug, category_slug, category_name, price, original_price, badge, material, description, images, colors, sizes, stock) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        title,
        slug,
        category_slug || 'essentials',
        category_name || 'Tees & Essentials',
        price,
        original_price || null,
        badge || null,
        material || '100% Organic Cotton',
        description || '',
        JSON.stringify(images || []),
        JSON.stringify(colors || [{ name: 'Default', hex: '#000000' }]),
        JSON.stringify(sizes || ['S', 'M', 'L', 'XL']),
        stock || 50
      ]
    );

    res.status(201).json({ id: result.insertId, slug, message: 'Product created successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Admin: Edit Product
app.put('/api/products/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const {
      title,
      category_slug,
      category_name,
      price,
      original_price,
      badge,
      material,
      description,
      images,
      colors,
      sizes,
      stock
    } = req.body;

    await pool.query(
      `UPDATE products 
       SET title = ?, category_slug = ?, category_name = ?, price = ?, original_price = ?, badge = ?, material = ?, description = ?, images = ?, colors = ?, sizes = ?, stock = ?
       WHERE id = ?`,
      [
        title,
        category_slug,
        category_name,
        price,
        original_price || null,
        badge || null,
        material,
        description,
        JSON.stringify(images),
        JSON.stringify(colors),
        JSON.stringify(sizes),
        stock,
        id
      ]
    );

    res.json({ message: 'Garment updated successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Admin: Delete Product
app.delete('/api/products/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query('DELETE FROM products WHERE id = ?', [id]);
    res.json({ message: 'Product removed from collection' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ==========================================
// ORDERS & PAYMENTS
// ==========================================

// Place Order
app.post('/api/orders', async (req, res) => {
  try {
    const {
      user_id,
      customer_name,
      customer_email,
      customer_phone,
      shipping_address,
      city,
      postal_code,
      payment_method,
      payment_status,
      transaction_id,
      total_amount,
      subtotal,
      shipping_fee,
      discount,
      items,
      notes
    } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ error: 'Order must contain at least one item' });
    }

    const randomDigits = Math.floor(100000 + Math.random() * 900000);
    const orderId = `FNT-${randomDigits}`;
    const finalTxId = transaction_id || `TXN-${Math.floor(10000000 + Math.random() * 90000000)}`;

    await pool.query(
      `INSERT INTO orders 
       (id, user_id, customer_name, customer_email, customer_phone, shipping_address, city, postal_code, payment_method, payment_status, transaction_id, total_amount, subtotal, shipping_fee, discount, status, items, notes) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        orderId,
        user_id || null,
        customer_name,
        customer_email,
        customer_phone,
        shipping_address,
        city,
        postal_code || '',
        payment_method || 'cod',
        payment_status || (payment_method === 'cod' ? 'Pending (COD)' : 'Paid (Verified)'),
        finalTxId,
        total_amount,
        subtotal,
        shipping_fee || 0,
        discount || 0,
        'Processing',
        JSON.stringify(items),
        notes || ''
      ]
    );

    // Deduct stock
    for (const item of items) {
      if (item.id) {
        await pool.query(
          'UPDATE products SET stock = GREATEST(0, stock - ?) WHERE id = ?',
          [item.quantity || 1, item.id]
        );
      }
    }

    res.status(201).json({
      orderId,
      status: 'Processing',
      transactionId: finalTxId,
      message: 'Order placed successfully',
      estimatedDelivery: '2-4 business days'
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get order by ID (Tracking)
app.get('/api/orders/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await pool.query('SELECT * FROM orders WHERE id = ?', [id.toUpperCase()]);

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Order not found' });
    }

    const order = rows[0];
    order.items = typeof order.items === 'string' ? JSON.parse(order.items) : order.items;
    res.json(order);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Admin: Get all orders
app.get('/api/orders', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM orders ORDER BY created_at DESC LIMIT 100');
    const parsed = rows.map(o => ({
      ...o,
      items: typeof o.items === 'string' ? JSON.parse(o.items) : o.items
    }));
    res.json(parsed);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Admin: Update order status
app.patch('/api/orders/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    await pool.query('UPDATE orders SET status = ? WHERE id = ?', [status, id]);
    res.json({ message: 'Order status updated', status });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ==========================================
// ADMIN: PAYMENTS MANAGEMENT
// ==========================================

app.get('/api/admin/payments', async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT 
        id as order_id, 
        customer_name, 
        customer_email, 
        payment_method, 
        payment_status, 
        transaction_id, 
        total_amount, 
        status as order_status, 
        created_at 
      FROM orders 
      ORDER BY created_at DESC
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.patch('/api/admin/payments/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { payment_status } = req.body;
    await pool.query('UPDATE orders SET payment_status = ? WHERE id = ?', [payment_status, id]);
    res.json({ message: 'Payment status updated', payment_status });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ==========================================
// ADMIN: USER MANAGEMENT
// ==========================================

app.get('/api/admin/users', async (req, res) => {
  try {
    const [users] = await pool.query(`
      SELECT 
        u.id, u.name, u.email, u.role, u.phone, u.city, u.status, u.created_at,
        COUNT(o.id) as order_count,
        COALESCE(SUM(o.total_amount), 0) as total_spent
      FROM users u
      LEFT JOIN orders o ON o.user_id = u.id OR o.customer_email = u.email
      GROUP BY u.id
      ORDER BY u.created_at DESC
    `);
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.patch('/api/admin/users/:id/role', async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body;
    await pool.query('UPDATE users SET role = ? WHERE id = ?', [role, id]);
    res.json({ message: 'User role updated', role });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.patch('/api/admin/users/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    await pool.query('UPDATE users SET status = ? WHERE id = ?', [status, id]);
    res.json({ message: 'User status updated', status });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/admin/users/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query('DELETE FROM users WHERE id = ?', [id]);
    res.json({ message: 'User account removed' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Newsletter
app.post('/api/newsletter', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email || !email.includes('@')) {
      return res.status(400).json({ error: 'Valid email required' });
    }
    await pool.query('INSERT IGNORE INTO newsletter (email) VALUES (?)', [email.toLowerCase()]);
    res.json({ message: 'Subscribed to Fantail Atelier newsletter' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Admin stats
app.get('/api/stats', async (req, res) => {
  try {
    const [totalOrders] = await pool.query('SELECT COUNT(*) as count, COALESCE(SUM(total_amount), 0) as revenue FROM orders');
    const [totalProducts] = await pool.query('SELECT COUNT(*) as count FROM products');
    const [lowStock] = await pool.query('SELECT COUNT(*) as count FROM products WHERE stock < 10');
    const [totalUsers] = await pool.query('SELECT COUNT(*) as count FROM users');

    res.json({
      totalOrders: totalOrders[0].count,
      totalRevenue: totalOrders[0].revenue,
      totalProducts: totalProducts[0].count,
      lowStock: lowStock[0].count,
      totalUsers: totalUsers[0].count
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Fantail Clothing API running on http://localhost:${PORT}`);
});
