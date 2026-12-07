import express from 'express';
import cors from 'cors';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { db } from './db.js';
import {
  ALL_PERMISSIONS,
  parsePermissions,
  hashPassword,
  verifyPassword,
  signToken,
  optionalAuth,
  requireAuth,
  requirePanelAccess,
  requirePermission,
} from './auth.js';
import { verifyGatewayPayment, PAYMENT_MODE } from './paymentGateway.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = Number(process.env.PORT) || 5000;

app.use(cors());
app.use(express.json({ limit: '5mb' }));

function getStoreSettings() {
  const rows = db.prepare('SELECT key, value FROM store_settings').all();
  const map = {};
  for (const r of rows) map[r.key] = r.value;
  return {
    delivery_fee: Math.max(0, Number(map.delivery_fee ?? 40)),
    free_delivery_min: Math.max(0, Number(map.free_delivery_min ?? 1000)),
  };
}

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'AliGroceries API', time: new Date().toISOString() });
});

app.get('/api/settings', (_req, res) => {
  res.json({ settings: getStoreSettings() });
});

function sanitizeUser(row) {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone || '',
    role: row.role,
    is_active: row.is_active !== undefined ? Boolean(row.is_active) : true,
    permissions:
      row.role === 'admin'
        ? ALL_PERMISSIONS
        : row.role === 'staff'
          ? parsePermissions(row.permissions_json)
          : [],
  };
}

// Auth routes
app.post('/api/auth/register', (req, res) => {
  const { name, email, phone, password } = req.body || {};
  if (!name || !email || !password || password.length < 6) {
    return res.status(400).json({ error: 'Name, valid email, and password (6+ chars) are required' });
  }
  const normalizedEmail = String(email).trim().toLowerCase();
  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(normalizedEmail);
  if (existing) {
    return res.status(409).json({ error: 'Email is already registered' });
  }
  const passwordHash = hashPassword(password);
  const result = db
    .prepare('INSERT INTO users (name, email, phone, password_hash, role) VALUES (?, ?, ?, ?, ?)')
    .run(name.trim(), normalizedEmail, phone?.trim() || '', passwordHash, 'customer');

  const user = {
    id: Number(result.lastInsertRowid),
    name: name.trim(),
    email: normalizedEmail,
    phone: phone?.trim() || '',
    role: 'customer',
    is_active: true,
    permissions: [],
  };
  const token = signToken({ id: user.id, email: user.email, role: user.role, name: user.name });
  res.status(201).json({ user, token });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }
  const normalizedEmail = String(email).trim().toLowerCase();
  const row = db.prepare('SELECT * FROM users WHERE email = ?').get(normalizedEmail);
  if (!row || !verifyPassword(password, row.password_hash)) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }
  if (!row.is_active) {
    return res.status(403).json({ error: 'This account has been deactivated. Contact admin.' });
  }
  const user = sanitizeUser(row);
  const token = signToken({ id: user.id, email: user.email, role: user.role, name: user.name });
  res.json({ user, token });
});

app.get('/api/auth/me', requireAuth, (req, res) => {
  const row = db
    .prepare('SELECT id, name, email, phone, role, permissions_json, is_active, created_at FROM users WHERE id = ?')
    .get(req.user.id);
  if (!row) return res.status(404).json({ error: 'User not found' });
  res.json({ user: { ...sanitizeUser(row), created_at: row.created_at } });
});

// Categories & Subcategories
app.get('/api/categories', (_req, res) => {
  const categories = db.prepare(`
    SELECT c.*, COUNT(p.id) AS product_count
    FROM categories c
    LEFT JOIN products p ON p.category_id = c.id
    GROUP BY c.id
    ORDER BY c.sort_order ASC
  `).all();

  const subcategories = db.prepare(`
    SELECT s.*, COUNT(p.id) AS product_count
    FROM subcategories s
    LEFT JOIN products p ON p.subcategory_id = s.id
    GROUP BY s.id
    ORDER BY s.sort_order ASC
  `).all();

  const subByCat = {};
  for (const s of subcategories) {
    if (!subByCat[s.category_id]) subByCat[s.category_id] = [];
    subByCat[s.category_id].push(s);
  }

  const enriched = categories.map((c) => ({
    ...c,
    subcategories: subByCat[c.id] || [],
  }));
  res.json({ categories: enriched });
});

function hydrateProduct(p) {
  if (!p) return p;
  let images = [];
  if (p.images_json) {
    try {
      const parsed = JSON.parse(p.images_json);
      if (Array.isArray(parsed)) {
        images = parsed.map((u) => String(u).trim()).filter(Boolean);
      }
    } catch {
      images = [];
    }
  }
  if (images.length === 0 && p.image_url) {
    images = [p.image_url];
  }
  return { ...p, images };
}

function normalizeImagesInput(p) {
  let list = [];
  if (Array.isArray(p.images)) {
    list = p.images.map((u) => String(u).trim()).filter(Boolean);
  } else if (typeof p.images === 'string' && p.images.trim()) {
    list = p.images
      .split(/[\n,]+/)
      .map((u) => u.trim())
      .filter(Boolean);
  }
  if (p.image_url && String(p.image_url).trim()) {
    const primary = String(p.image_url).trim();
    if (!list.includes(primary)) list.unshift(primary);
  }
  const unique = [...new Set(list)];
  return {
    primaryUrl: unique[0] || null,
    imagesJson: unique.length > 0 ? JSON.stringify(unique) : null,
  };
}

// Products
app.get('/api/products', (req, res) => {
  const { category, subcategory, search, sort, featured, discountOnly, maxPrice } = req.query;
  const conditions = [];
  const params = [];

  if (category && category !== 'all') {
    conditions.push('category_id = ?');
    params.push(String(category));
  }
  if (subcategory && subcategory !== 'all') {
    conditions.push('subcategory_id = ?');
    params.push(String(subcategory));
  }
  if (featured === '1' || featured === 'true') {
    conditions.push('is_featured = 1');
  }
  if (discountOnly === '1' || discountOnly === 'true') {
    conditions.push('original_price IS NOT NULL AND original_price > price');
  }
  if (maxPrice && Number(maxPrice) > 0) {
    conditions.push('price <= ?');
    params.push(Number(maxPrice));
  }
  if (search && String(search).trim()) {
    const q = `%${String(search).trim()}%`;
    conditions.push('(name_en LIKE ? OR name_bn LIKE ? OR desc_en LIKE ? OR desc_bn LIKE ?)');
    params.push(q, q, q, q);
  }

  let orderBy = 'is_featured DESC, id ASC';
  if (sort === 'price_asc') orderBy = 'price ASC';
  else if (sort === 'price_desc') orderBy = 'price DESC';
  else if (sort === 'rating') orderBy = 'rating DESC, reviews_count DESC';

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const sql = `SELECT * FROM products ${whereClause} ORDER BY ${orderBy}`;
  const products = db.prepare(sql).all(...params).map(hydrateProduct);
  res.json({ products });
});

app.get('/api/products/:id', (req, res) => {
  const product = db.prepare('SELECT * FROM products WHERE id = ?').get(Number(req.params.id));
  if (!product) return res.status(404).json({ error: 'Product not found' });
  res.json({ product: hydrateProduct(product) });
});

// Product Reviews
app.get('/api/products/:id/reviews', (req, res) => {
  const reviews = db
    .prepare('SELECT * FROM reviews WHERE product_id = ? ORDER BY id DESC LIMIT 20')
    .all(Number(req.params.id));
  res.json({ reviews });
});

app.post('/api/products/:id/reviews', optionalAuth, (req, res) => {
  const productId = Number(req.params.id);
  const product = db.prepare('SELECT * FROM products WHERE id = ?').get(productId);
  if (!product) return res.status(404).json({ error: 'Product not found' });

  const { reviewer_name, rating, comment } = req.body || {};
  const cleanRating = Math.min(5, Math.max(1, Math.round(Number(rating) || 5)));
  const name = (reviewer_name || req.user?.name || 'Verified Shopper').trim();
  if (!comment || !comment.trim()) {
    return res.status(400).json({ error: 'Review comment is required' });
  }

  const result = db
    .prepare('INSERT INTO reviews (product_id, reviewer_name, rating, comment) VALUES (?, ?, ?, ?)')
    .run(productId, name, cleanRating, comment.trim());

  const stats = db
    .prepare('SELECT COUNT(*) AS cnt, AVG(rating) AS avg_rating FROM reviews WHERE product_id = ?')
    .get(productId);
  const newCount = product.reviews_count + 1;
  const newAvg = Number(((product.rating * product.reviews_count + cleanRating) / newCount).toFixed(1));
  db.prepare('UPDATE products SET rating = ?, reviews_count = ? WHERE id = ?').run(newAvg, newCount, productId);

  const created = db.prepare('SELECT * FROM reviews WHERE id = ?').get(Number(result.lastInsertRowid));
  res.status(201).json({ review: created, rating: newAvg, reviews_count: newCount, total_user_reviews: stats.cnt });
});

// Promo validation
app.post('/api/promo/validate', (req, res) => {
  const { code, subtotal } = req.body || {};
  const cleanCode = String(code || '').trim().toUpperCase();
  const promo = db.prepare('SELECT * FROM promo_codes WHERE code = ? AND active = 1').get(cleanCode);
  if (!promo) {
    return res.status(404).json({ error: 'Invalid or expired promo code' });
  }
  const sub = Number(subtotal) || 0;
  if (sub < promo.min_order) {
    return res.status(400).json({
      error: `Minimum order of ৳${promo.min_order} required for ${promo.code}`,
      min_order: promo.min_order,
    });
  }
  const discount =
    promo.type === 'percent' ? Math.round((sub * promo.value) / 100) : Math.min(sub, promo.value);
  res.json({ promo: { code: promo.code, type: promo.type, value: promo.value }, discount });
});

// Demo / Sandbox Payment Verification
app.post('/api/payments/demo/verify', async (req, res) => {
  try {
    const { method, amount, provider, details, simulate } = req.body || {};
    const result = await verifyGatewayPayment({ method, amount, provider, details, simulate });
    if (!result.verified) {
      return res.status(402).json({ error: result.error || 'Payment declined' });
    }
    res.json(result);
  } catch (err) {
    res.status(400).json({ error: err.message || 'Payment verification error' });
  }
});

// Place order
app.post('/api/orders', optionalAuth, (req, res) => {
  const {
    customer_name,
    customer_phone,
    delivery_address,
    delivery_zone,
    delivery_slot,
    payment_method,
    payment_status,
    transaction_id,
    promo_code,
    notes,
    items,
  } = req.body || {};

  if (!customer_name || !customer_phone || !delivery_address || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Customer info, address, and cart items are required' });
  }

  try {
    db.exec('BEGIN');
    let subtotal = 0;
    const resolvedItems = [];

    for (const item of items) {
      const qty = Math.max(1, Math.floor(Number(item.quantity) || 0));
      const product = db.prepare('SELECT * FROM products WHERE id = ?').get(Number(item.product_id));
      if (!product) {
        throw new Error(`Product #${item.product_id} not found`);
      }
      if (product.stock < qty) {
        throw new Error(`Insufficient stock for ${product.name_en}`);
      }
      subtotal += product.price * qty;
      resolvedItems.push({ product, qty });
    }

    let discount = 0;
    let appliedPromo = null;
    if (promo_code && String(promo_code).trim()) {
      const cleanCode = String(promo_code).trim().toUpperCase();
      const promo = db.prepare('SELECT * FROM promo_codes WHERE code = ? AND active = 1').get(cleanCode);
      if (!promo) {
        throw new Error('Invalid or expired promo code');
      }
      if (subtotal < promo.min_order) {
        throw new Error(`Minimum order of ৳${promo.min_order} required for ${promo.code}`);
      }
      discount =
        promo.type === 'percent' ? Math.round((subtotal * promo.value) / 100) : Math.min(subtotal, promo.value);
      appliedPromo = promo.code;
    }

    const storeSettings = getStoreSettings();
    const deliveryFee = subtotal >= storeSettings.free_delivery_min ? 0 : storeSettings.delivery_fee;
    const total = Math.max(0, subtotal - discount + deliveryFee);
    const orderCode = `ALI-${Date.now().toString(36).toUpperCase().slice(-5)}${Math.floor(10 + Math.random() * 89)}`;

    const resolvedPayMethod = payment_method || 'cod';
    const resolvedPayStatus =
      resolvedPayMethod !== 'cod' && payment_status === 'paid' && transaction_id ? 'paid' : 'unpaid';
    const resolvedTxnId = resolvedPayStatus === 'paid' ? String(transaction_id).trim() : null;

    const orderResult = db
      .prepare(`
        INSERT INTO orders (
          order_code, user_id, customer_name, customer_phone, delivery_address, delivery_zone,
          delivery_slot, payment_method, payment_status, transaction_id, promo_code, subtotal, discount, delivery_fee, total, status, notes
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?)
      `)
      .run(
        orderCode,
        req.user?.id || null,
        customer_name.trim(),
        customer_phone.trim(),
        delivery_address.trim(),
        delivery_zone || 'Dhaka - Dhanmondi',
        delivery_slot || 'Express (45 mins)',
        resolvedPayMethod,
        resolvedPayStatus,
        resolvedTxnId,
        appliedPromo,
        subtotal,
        discount,
        deliveryFee,
        total,
        notes?.trim() || ''
      );

    const orderId = Number(orderResult.lastInsertRowid);
    const insertItem = db.prepare(`
      INSERT INTO order_items (order_id, product_id, name_en, name_bn, unit_price, quantity)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    const updateStock = db.prepare('UPDATE products SET stock = stock - ? WHERE id = ?');

    for (const { product, qty } of resolvedItems) {
      insertItem.run(orderId, product.id, product.name_en, product.name_bn, product.price, qty);
      updateStock.run(qty, product.id);
    }

    db.exec('COMMIT');

    const createdOrder = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId);
    const createdItems = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(orderId);
    res.status(201).json({ order: { ...createdOrder, items: createdItems } });
  } catch (err) {
    db.exec('ROLLBACK');
    res.status(400).json({ error: err.message || 'Could not place order' });
  }
});

// My orders
app.get('/api/orders/my', requireAuth, (req, res) => {
  const orders = db
    .prepare('SELECT * FROM orders WHERE user_id = ? ORDER BY id DESC')
    .all(req.user.id);
  const getItems = db.prepare('SELECT * FROM order_items WHERE order_id = ?');
  const enriched = orders.map((o) => ({ ...o, items: getItems.all(o.id) }));
  res.json({ orders: enriched });
});

// Public order tracking
app.get('/api/orders/track/:code', (req, res) => {
  const order = db
    .prepare('SELECT id, order_code, customer_name, delivery_slot, payment_method, payment_status, transaction_id, subtotal, discount, delivery_fee, total, status, created_at FROM orders WHERE order_code = ?')
    .get(String(req.params.code).trim().toUpperCase());
  if (!order) return res.status(404).json({ error: 'Order not found' });
  const items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(order.id);
  res.json({ order: { ...order, items } });
});

// Admin & Staff endpoints
app.get('/api/admin/stats', requireAuth, requirePanelAccess, requirePermission('view_analytics'), (_req, res) => {
  const totalOrders = db.prepare('SELECT COUNT(*) AS count FROM orders').get().count;
  const totalRevenue = db.prepare("SELECT COALESCE(SUM(total), 0) AS sum FROM orders WHERE status != 'cancelled'").get().sum;
  const totalProducts = db.prepare('SELECT COUNT(*) AS count FROM products').get().count;
  const lowStock = db.prepare('SELECT COUNT(*) AS count FROM products WHERE stock <= 15').get().count;
  const pendingOrders = db.prepare("SELECT COUNT(*) AS count FROM orders WHERE status = 'pending'").get().count;
  const totalCustomers = db.prepare("SELECT COUNT(*) AS count FROM users WHERE role = 'customer'").get().count;

  const statusRows = db
    .prepare('SELECT status, COUNT(*) AS count FROM orders GROUP BY status')
    .all();
  const statusBreakdown = {
    pending: 0,
    processing: 0,
    out_for_delivery: 0,
    delivered: 0,
    cancelled: 0,
  };
  for (const r of statusRows) {
    statusBreakdown[r.status] = r.count;
  }

  const dailyRevenue = db
    .prepare(`
      SELECT substr(created_at, 1, 10) AS day,
             COUNT(*) AS orders,
             COALESCE(SUM(CASE WHEN status != 'cancelled' THEN total ELSE 0 END), 0) AS revenue
      FROM orders
      GROUP BY substr(created_at, 1, 10)
      ORDER BY day DESC
      LIMIT 7
    `)
    .all()
    .reverse();

  const lowStockProducts = db
    .prepare('SELECT id, name_en, name_bn, stock, emoji, image_url FROM products WHERE stock <= 15 ORDER BY stock ASC LIMIT 8')
    .all();

  res.json({
    stats: {
      totalOrders,
      totalRevenue,
      totalProducts,
      lowStock,
      pendingOrders,
      totalCustomers,
      statusBreakdown,
      dailyRevenue,
      lowStockProducts,
    },
  });
});

app.get('/api/admin/orders', requireAuth, requirePanelAccess, requirePermission('manage_orders'), (_req, res) => {
  const orders = db.prepare('SELECT * FROM orders ORDER BY id DESC').all();
  const getItems = db.prepare('SELECT * FROM order_items WHERE order_id = ?');
  const enriched = orders.map((o) => ({ ...o, items: getItems.all(o.id) }));
  res.json({ orders: enriched });
});

app.patch('/api/admin/orders/:id/status', requireAuth, requirePanelAccess, requirePermission('manage_orders'), (req, res) => {
  const { status } = req.body || {};
  const allowed = ['pending', 'processing', 'out_for_delivery', 'delivered', 'cancelled'];
  if (!allowed.includes(status)) {
    return res.status(400).json({ error: 'Invalid status' });
  }
  const orderId = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId);
  if (!existing) return res.status(404).json({ error: 'Order not found' });

  try {
    db.exec('BEGIN');
    if (existing.status !== 'cancelled' && status === 'cancelled') {
      const items = db.prepare('SELECT product_id, quantity FROM order_items WHERE order_id = ?').all(orderId);
      const restoreStock = db.prepare('UPDATE products SET stock = stock + ? WHERE id = ?');
      for (const item of items) {
        restoreStock.run(item.quantity, item.product_id);
      }
    } else if (existing.status === 'cancelled' && status !== 'cancelled') {
      const items = db.prepare('SELECT product_id, quantity, name_en FROM order_items WHERE order_id = ?').all(orderId);
      const deductStock = db.prepare('UPDATE products SET stock = stock - ? WHERE id = ? AND stock >= ?');
      for (const item of items) {
        const upd = deductStock.run(item.quantity, item.product_id, item.quantity);
        if (upd.changes === 0) {
          throw new Error(`Insufficient stock to reactivate order item: ${item.name_en}`);
        }
      }
    }

    db.prepare('UPDATE orders SET status = ? WHERE id = ?').run(status, orderId);
    db.exec('COMMIT');

    const updated = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId);
    res.json({ order: updated });
  } catch (err) {
    db.exec('ROLLBACK');
    res.status(400).json({ error: err.message || 'Could not update order status' });
  }
});

app.post('/api/admin/products', requireAuth, requirePanelAccess, requirePermission('manage_products'), (req, res) => {
  const p = req.body || {};
  if (!p.name_en || !p.name_bn || !p.category_id || !p.price) {
    return res.status(400).json({ error: 'English name, Bengali name, category, and price are required' });
  }
  const slug =
    (p.slug || p.name_en)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') +
    '-' +
    Date.now().toString(36).slice(-4);

  const { primaryUrl, imagesJson } = normalizeImagesInput(p);

  const result = db
    .prepare(`
      INSERT INTO products (
        slug, category_id, subcategory_id, name_en, name_bn, desc_en, desc_bn,
        unit_en, unit_bn, price, original_price, stock, rating,
        reviews_count, badge_en, badge_bn, emoji, image_url, images_json, accent_color, is_featured
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 4.8, 0, ?, ?, ?, ?, ?, ?, ?)
    `)
    .run(
      slug,
      p.category_id,
      p.subcategory_id || null,
      p.name_en.trim(),
      p.name_bn.trim(),
      (p.desc_en || p.name_en).trim(),
      (p.desc_bn || p.name_bn).trim(),
      (p.unit_en || '1 pc').trim(),
      (p.unit_bn || '১ পিস').trim(),
      Number(p.price),
      p.original_price ? Number(p.original_price) : null,
      Number(p.stock ?? 30),
      p.badge_en || null,
      p.badge_bn || null,
      p.emoji || '🛒',
      primaryUrl,
      imagesJson,
      p.accent_color || '#dc2626',
      p.is_featured ? 1 : 0
    );

  const created = db.prepare('SELECT * FROM products WHERE id = ?').get(Number(result.lastInsertRowid));
  res.status(201).json({ product: hydrateProduct(created) });
});

app.put('/api/admin/products/:id', requireAuth, requirePanelAccess, requirePermission('manage_products'), (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Product not found' });
  const p = req.body || {};
  const hasImageUpdate = p.images !== undefined || p.image_url !== undefined;
  const { primaryUrl, imagesJson } = hasImageUpdate
    ? normalizeImagesInput(p)
    : { primaryUrl: existing.image_url, imagesJson: existing.images_json };

  db.prepare(`
    UPDATE products SET
      category_id = ?, subcategory_id = ?, name_en = ?, name_bn = ?, desc_en = ?, desc_bn = ?,
      unit_en = ?, unit_bn = ?, price = ?, original_price = ?, stock = ?,
      badge_en = ?, badge_bn = ?, emoji = ?, image_url = ?, images_json = ?, is_featured = ?
    WHERE id = ?
  `).run(
    p.category_id ?? existing.category_id,
    p.subcategory_id !== undefined ? (p.subcategory_id || null) : existing.subcategory_id,
    p.name_en ?? existing.name_en,
    p.name_bn ?? existing.name_bn,
    p.desc_en ?? existing.desc_en,
    p.desc_bn ?? existing.desc_bn,
    p.unit_en ?? existing.unit_en,
    p.unit_bn ?? existing.unit_bn,
    p.price !== undefined ? Number(p.price) : existing.price,
    p.original_price !== undefined ? (p.original_price ? Number(p.original_price) : null) : existing.original_price,
    p.stock !== undefined ? Number(p.stock) : existing.stock,
    p.badge_en !== undefined ? p.badge_en : existing.badge_en,
    p.badge_bn !== undefined ? p.badge_bn : existing.badge_bn,
    p.emoji ?? existing.emoji,
    primaryUrl,
    imagesJson,
    p.is_featured !== undefined ? (p.is_featured ? 1 : 0) : existing.is_featured,
    id
  );
  const updated = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
  res.json({ product: hydrateProduct(updated) });
});

app.delete('/api/admin/products/:id', requireAuth, requirePanelAccess, requirePermission('manage_products'), (req, res) => {
  const id = Number(req.params.id);
  const result = db.prepare('DELETE FROM products WHERE id = ?').run(id);
  if (result.changes === 0) return res.status(404).json({ error: 'Product not found' });
  res.json({ deleted: true });
});

// Admin Promo Management
app.get('/api/admin/promos', requireAuth, requirePanelAccess, requirePermission('manage_promos'), (_req, res) => {
  const promos = db.prepare('SELECT * FROM promo_codes ORDER BY code ASC').all();
  res.json({ promos });
});

app.post('/api/admin/promos', requireAuth, requirePanelAccess, requirePermission('manage_promos'), (req, res) => {
  const { code, type, value, min_order } = req.body || {};
  const cleanCode = String(code || '').trim().toUpperCase();
  if (!cleanCode || !['percent', 'fixed'].includes(type) || !Number(value)) {
    return res.status(400).json({ error: 'Valid code, type (percent/fixed), and value required' });
  }
  db.prepare(`
    INSERT INTO promo_codes (code, type, value, min_order, active)
    VALUES (?, ?, ?, ?, 1)
    ON CONFLICT(code) DO UPDATE SET type = excluded.type, value = excluded.value, min_order = excluded.min_order, active = 1
  `).run(cleanCode, type, Number(value), Number(min_order) || 0);
  const promo = db.prepare('SELECT * FROM promo_codes WHERE code = ?').get(cleanCode);
  res.status(201).json({ promo });
});

app.patch('/api/admin/promos/:code', requireAuth, requirePanelAccess, requirePermission('manage_promos'), (req, res) => {
  const cleanCode = String(req.params.code).trim().toUpperCase();
  const existing = db.prepare('SELECT * FROM promo_codes WHERE code = ?').get(cleanCode);
  if (!existing) return res.status(404).json({ error: 'Promo not found' });
  const nextActive = existing.active ? 0 : 1;
  db.prepare('UPDATE promo_codes SET active = ? WHERE code = ?').run(nextActive, cleanCode);
  res.json({ promo: { ...existing, active: nextActive } });
});

// Customers List
app.get('/api/admin/customers', requireAuth, requirePanelAccess, requirePermission('manage_customers'), (_req, res) => {
  const customers = db
    .prepare(`
      SELECT u.id, u.name, u.email, u.phone, u.created_at,
             COUNT(o.id) AS order_count,
             COALESCE(SUM(CASE WHEN o.status != 'cancelled' THEN o.total ELSE 0 END), 0) AS total_spent
      FROM users u
      LEFT JOIN orders o ON o.user_id = u.id
      WHERE u.role = 'customer'
      GROUP BY u.id
      ORDER BY total_spent DESC, u.id DESC
    `)
    .all();
  res.json({ customers });
});

// Staff / Employee RBAC Management
app.get('/api/admin/staff', requireAuth, requirePanelAccess, requirePermission('manage_staff'), (_req, res) => {
  const rows = db
    .prepare("SELECT id, name, email, phone, role, permissions_json, is_active, created_at FROM users WHERE role IN ('admin', 'staff') ORDER BY CASE WHEN role = 'admin' THEN 0 ELSE 1 END, id DESC")
    .all();
  res.json({
    staff: rows.map((r) => ({ ...sanitizeUser(r), created_at: r.created_at })),
    availablePermissions: ALL_PERMISSIONS,
  });
});

app.post('/api/admin/staff', requireAuth, requirePanelAccess, requirePermission('manage_staff'), (req, res) => {
  const { name, email, phone, password, permissions } = req.body || {};
  if (!name || !email || !password || String(password).length < 6) {
    return res.status(400).json({ error: 'Name, email, and password (6+ chars) are required' });
  }
  const normalizedEmail = String(email).trim().toLowerCase();
  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(normalizedEmail);
  if (existing) {
    return res.status(409).json({ error: 'Email is already registered' });
  }

  const cleanPerms = Array.isArray(permissions)
    ? permissions.filter((p) => ALL_PERMISSIONS.includes(p))
    : [];

  const result = db
    .prepare('INSERT INTO users (name, email, phone, password_hash, role, permissions_json, is_active) VALUES (?, ?, ?, ?, ?, ?, 1)')
    .run(
      name.trim(),
      normalizedEmail,
      phone?.trim() || '',
      hashPassword(password),
      'staff',
      JSON.stringify(cleanPerms)
    );

  const created = db
    .prepare('SELECT id, name, email, phone, role, permissions_json, is_active, created_at FROM users WHERE id = ?')
    .get(Number(result.lastInsertRowid));
  res.status(201).json({ staff: { ...sanitizeUser(created), created_at: created.created_at } });
});

app.patch('/api/admin/staff/:id', requireAuth, requirePanelAccess, requirePermission('manage_staff'), (req, res) => {
  const id = Number(req.params.id);
  const target = db.prepare('SELECT * FROM users WHERE id = ? AND role IN (\'admin\', \'staff\')').get(id);
  if (!target) return res.status(404).json({ error: 'Staff member not found' });

  const { permissions, is_active } = req.body || {};
  if (target.id === req.user.id && is_active === false) {
    return res.status(400).json({ error: 'You cannot deactivate your own account' });
  }
  if (target.role === 'admin' && is_active === false) {
    return res.status(400).json({ error: 'Cannot deactivate primary admin account' });
  }

  const nextPerms =
    target.role === 'admin'
      ? ALL_PERMISSIONS
      : Array.isArray(permissions)
        ? permissions.filter((p) => ALL_PERMISSIONS.includes(p))
        : parsePermissions(target.permissions_json);

  const nextActive = is_active !== undefined ? (is_active ? 1 : 0) : target.is_active;

  db.prepare('UPDATE users SET permissions_json = ?, is_active = ? WHERE id = ?').run(
    JSON.stringify(nextPerms),
    nextActive,
    id
  );

  const updated = db
    .prepare('SELECT id, name, email, phone, role, permissions_json, is_active, created_at FROM users WHERE id = ?')
    .get(id);
  res.json({ staff: { ...sanitizeUser(updated), created_at: updated.created_at } });
});

app.delete('/api/admin/staff/:id', requireAuth, requirePanelAccess, requirePermission('manage_staff'), (req, res) => {
  const id = Number(req.params.id);
  const target = db.prepare('SELECT * FROM users WHERE id = ? AND role IN (\'admin\', \'staff\')').get(id);
  if (!target) return res.status(404).json({ error: 'Staff member not found' });
  if (target.id === req.user.id) {
    return res.status(400).json({ error: 'You cannot remove your own account' });
  }
  if (target.role === 'admin') {
    return res.status(400).json({ error: 'Cannot remove an admin account' });
  }
  db.prepare('DELETE FROM users WHERE id = ?').run(id);
  res.json({ deleted: true });
});

// Reviews Moderation
app.get('/api/admin/reviews', requireAuth, requirePanelAccess, requirePermission('manage_reviews'), (_req, res) => {
  const reviews = db
    .prepare(`
      SELECT r.*, p.name_en AS product_name_en, p.name_bn AS product_name_bn
      FROM reviews r
      JOIN products p ON p.id = r.product_id
      ORDER BY r.id DESC
      LIMIT 100
    `)
    .all();
  res.json({ reviews });
});

app.delete('/api/admin/reviews/:id', requireAuth, requirePanelAccess, requirePermission('manage_reviews'), (req, res) => {
  const id = Number(req.params.id);
  const review = db.prepare('SELECT * FROM reviews WHERE id = ?').get(id);
  if (!review) return res.status(404).json({ error: 'Review not found' });

  db.prepare('DELETE FROM reviews WHERE id = ?').run(id);

  const product = db.prepare('SELECT id, rating, reviews_count FROM products WHERE id = ?').get(review.product_id);
  if (product && product.reviews_count > 1) {
    const newCount = product.reviews_count - 1;
    const newAvg = Number(
      Math.max(1, Math.min(5, (product.rating * product.reviews_count - review.rating) / newCount)).toFixed(1)
    );
    db.prepare('UPDATE products SET rating = ?, reviews_count = ? WHERE id = ?').run(newAvg, newCount, product.id);
  }
  res.json({ deleted: true });
});

// Store & Delivery Settings
app.get('/api/admin/settings', requireAuth, requirePanelAccess, requirePermission('manage_settings'), (_req, res) => {
  res.json({ settings: getStoreSettings() });
});

app.put('/api/admin/settings', requireAuth, requirePanelAccess, requirePermission('manage_settings'), (req, res) => {
  const { delivery_fee, free_delivery_min } = req.body || {};
  const fee = Math.max(0, Number(delivery_fee));
  const minOrder = Math.max(0, Number(free_delivery_min));
  if (Number.isNaN(fee) || Number.isNaN(minOrder)) {
    return res.status(400).json({ error: 'Valid numeric delivery fee and minimum order required' });
  }
  const upsert = db.prepare(`
    INSERT INTO store_settings (key, value) VALUES (?, ?)
    ON CONFLICT(key) DO UPDATE SET value = excluded.value
  `);
  upsert.run('delivery_fee', String(fee));
  upsert.run('free_delivery_min', String(minOrder));
  res.json({ settings: getStoreSettings() });
});

// Serve built frontend in production
const clientDist = path.join(__dirname, '..', '..', 'client', 'dist');
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/')) return next();
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`AliGroceries API running on http://localhost:${PORT}`);
});
