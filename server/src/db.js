import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { hashPassword } from './auth.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.join(__dirname, '..', 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.join(dataDir, 'aligroceries.db');
export const db = new DatabaseSync(dbPath);

db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    phone TEXT,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'customer',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS categories (
    id TEXT PRIMARY KEY,
    name_en TEXT NOT NULL,
    name_bn TEXT NOT NULL,
    icon TEXT NOT NULL,
    sort_order INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS subcategories (
    id TEXT PRIMARY KEY,
    category_id TEXT NOT NULL,
    name_en TEXT NOT NULL,
    name_bn TEXT NOT NULL,
    sort_order INTEGER NOT NULL DEFAULT 0,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    slug TEXT UNIQUE NOT NULL,
    category_id TEXT NOT NULL,
    subcategory_id TEXT,
    name_en TEXT NOT NULL,
    name_bn TEXT NOT NULL,
    desc_en TEXT NOT NULL,
    desc_bn TEXT NOT NULL,
    unit_en TEXT NOT NULL,
    unit_bn TEXT NOT NULL,
    price REAL NOT NULL,
    original_price REAL,
    stock INTEGER NOT NULL DEFAULT 50,
    rating REAL NOT NULL DEFAULT 4.8,
    reviews_count INTEGER NOT NULL DEFAULT 24,
    badge_en TEXT,
    badge_bn TEXT,
    emoji TEXT NOT NULL DEFAULT '🛒',
    image_url TEXT,
    accent_color TEXT NOT NULL DEFAULT '#ef4444',
    is_featured INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (category_id) REFERENCES categories(id)
  );

  CREATE TABLE IF NOT EXISTS promo_codes (
    code TEXT PRIMARY KEY,
    type TEXT NOT NULL CHECK(type IN ('percent', 'fixed')),
    value REAL NOT NULL,
    min_order REAL NOT NULL DEFAULT 0,
    active INTEGER NOT NULL DEFAULT 1
  );

  CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_code TEXT UNIQUE NOT NULL,
    user_id INTEGER,
    customer_name TEXT NOT NULL,
    customer_phone TEXT NOT NULL,
    delivery_address TEXT NOT NULL,
    delivery_slot TEXT NOT NULL,
    payment_method TEXT NOT NULL,
    promo_code TEXT,
    subtotal REAL NOT NULL,
    discount REAL NOT NULL DEFAULT 0,
    delivery_fee REAL NOT NULL DEFAULT 0,
    total REAL NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending',
    notes TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS order_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER NOT NULL,
    product_id INTEGER NOT NULL,
    name_en TEXT NOT NULL,
    name_bn TEXT NOT NULL,
    unit_price REAL NOT NULL,
    quantity INTEGER NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id)
  );

  CREATE TABLE IF NOT EXISTS reviews (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    product_id INTEGER NOT NULL,
    reviewer_name TEXT NOT NULL,
    rating INTEGER NOT NULL CHECK(rating >= 1 AND rating <= 5),
    comment TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS store_settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );
`);

try {
  db.exec('ALTER TABLE orders ADD COLUMN delivery_zone TEXT');
} catch {
  // column already exists
}

try {
  db.exec('ALTER TABLE products ADD COLUMN image_url TEXT');
} catch {
  // column already exists
}

try {
  db.exec('ALTER TABLE products ADD COLUMN subcategory_id TEXT');
} catch {
  // column already exists
}

try {
  db.exec('ALTER TABLE products ADD COLUMN images_json TEXT');
} catch {
  // column already exists
}

try {
  db.exec("ALTER TABLE users ADD COLUMN permissions_json TEXT NOT NULL DEFAULT '[]'");
} catch {
  // column already exists
}

try {
  db.exec('ALTER TABLE users ADD COLUMN is_active INTEGER NOT NULL DEFAULT 1');
} catch {
  // column already exists
}

try {
  db.exec("ALTER TABLE orders ADD COLUMN payment_status TEXT NOT NULL DEFAULT 'unpaid'");
} catch {
  // column already exists
}

try {
  db.exec('ALTER TABLE orders ADD COLUMN transaction_id TEXT');
} catch {
  // column already exists
}

function seedCatalog() {
  const categories = [
    { id: 'produce', name_en: 'Fresh Produce', name_bn: 'তাজা শাকসবজি ও ফল', icon: '🥬', sort_order: 1 },
    { id: 'rice-grains', name_en: 'Rice, Dal & Grains', name_bn: 'চাল, ডাল ও শস্য', icon: '🌾', sort_order: 2 },
    { id: 'meat-fish', name_en: 'Meat & Fish', name_bn: 'মাছ ও মাংস', icon: '🐟', sort_order: 3 },
    { id: 'dairy-eggs', name_en: 'Dairy & Eggs', name_bn: 'দুধ, ডিম ও ডেইরি', icon: '🥛', sort_order: 4 },
    { id: 'spices-oil', name_en: 'Spices, Oil & Salt', name_bn: 'মসলা, তেল ও লবণ', icon: '🌶️', sort_order: 5 },
    { id: 'bakery-snacks', name_en: 'Tea, Coffee & Snacks', name_bn: 'চা, কফি ও নাশতা', icon: '☕', sort_order: 6 },
    { id: 'beverages', name_en: 'Beverages & Honey', name_bn: 'পানীয় ও মধু', icon: '🧃', sort_order: 7 },
    { id: 'personal-care', name_en: 'Personal Care', name_bn: 'পার্সোনাল কেয়ার', icon: '🧴', sort_order: 8 },
    { id: 'baby-care', name_en: 'Baby & Kids', name_bn: 'বেবি কেয়ার', icon: '👶', sort_order: 9 },
    { id: 'household', name_en: 'Home & Cleaning', name_bn: 'গৃহস্থালি ও ক্লিনিং', icon: '🧼', sort_order: 10 },
  ];

  const upsertCat = db.prepare(`
    INSERT INTO categories (id, name_en, name_bn, icon, sort_order)
    VALUES (?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      name_en = excluded.name_en,
      name_bn = excluded.name_bn,
      icon = excluded.icon,
      sort_order = excluded.sort_order
  `);
  for (const c of categories) {
    upsertCat.run(c.id, c.name_en, c.name_bn, c.icon, c.sort_order);
  }

  const subcategories = [
    { id: 'fresh-vegetables', category_id: 'produce', name_en: 'Fresh Vegetables', name_bn: 'তাজা সবজি', sort_order: 1 },
    { id: 'fresh-fruits', category_id: 'produce', name_en: 'Fresh Fruits', name_bn: 'তাজা ফলমূল', sort_order: 2 },
    { id: 'herbs-greens', category_id: 'produce', name_en: 'Leafy Greens & Herbs', name_bn: 'শাক ও কাঁচামরিচ', sort_order: 3 },
    { id: 'premium-rice', category_id: 'rice-grains', name_en: 'Miniket & Daily Rice', name_bn: 'মিনিকেট ও নিত্য চাল', sort_order: 1 },
    { id: 'aromatic-rice', category_id: 'rice-grains', name_en: 'Polao & Chinigura', name_bn: 'পোলাও ও চিনিগুঁড়া', sort_order: 2 },
    { id: 'lentils-pulses', category_id: 'rice-grains', name_en: 'Dal & Lentils', name_bn: 'মসুর ও ডাল', sort_order: 3 },
    { id: 'flour-semolina', category_id: 'rice-grains', name_en: 'Atta, Maida & Suji', name_bn: 'আটা ও ময়দা', sort_order: 4 },
    { id: 'river-fish', category_id: 'meat-fish', name_en: 'River & Sea Fish', name_bn: 'নদী ও সাগরের মাছ', sort_order: 1 },
    { id: 'poultry-chicken', category_id: 'meat-fish', name_en: 'Chicken & Poultry', name_bn: 'মুরগির মাংস', sort_order: 2 },
    { id: 'beef-mutton', category_id: 'meat-fish', name_en: 'Beef & Mutton', name_bn: 'গরু ও খাসির মাংস', sort_order: 3 },
    { id: 'fresh-milk', category_id: 'dairy-eggs', name_en: 'Milk & Cream', name_bn: 'তরল ও গুঁড়া দুধ', sort_order: 1 },
    { id: 'farm-eggs', category_id: 'dairy-eggs', name_en: 'Farm & Deshi Eggs', name_bn: 'ডিম', sort_order: 2 },
    { id: 'butter-ghee-curd', category_id: 'dairy-eggs', name_en: 'Ghee, Butter & Curd', name_bn: 'ঘি, মাখন ও দই', sort_order: 3 },
    { id: 'cooking-oils', category_id: 'spices-oil', name_en: 'Soyabean & Mustard Oil', name_bn: 'সয়াবিন ও সরিষার তেল', sort_order: 1 },
    { id: 'ground-spices', category_id: 'spices-oil', name_en: 'Turmeric, Chili & Spices', name_bn: 'হলুদ, মরিচ ও মসলা', sort_order: 2 },
    { id: 'salt-sugar', category_id: 'spices-oil', name_en: 'Salt, Sugar & Gur', name_bn: 'লবণ ও চিনি', sort_order: 3 },
    { id: 'tea-coffee', category_id: 'bakery-snacks', name_en: 'Tea & Coffee', name_bn: 'চা ও কফি', sort_order: 1 },
    { id: 'biscuits-bakery', category_id: 'bakery-snacks', name_en: 'Biscuits & Bakery', name_bn: 'বিস্কুট ও বেকারি', sort_order: 2 },
    { id: 'noodles-chips', category_id: 'bakery-snacks', name_en: 'Noodles & Quick Meals', name_bn: 'নুডলস ও নাশতা', sort_order: 3 },
    { id: 'juices-drinks', category_id: 'beverages', name_en: 'Juices & Drinks', name_bn: 'জুস ও পানীয়', sort_order: 1 },
    { id: 'honey-syrups', category_id: 'beverages', name_en: 'Raw Honey & Syrups', name_bn: 'খাঁটি মধু', sort_order: 2 },
    { id: 'bath-body', category_id: 'personal-care', name_en: 'Bath Soap & Body', name_bn: 'সাবান ও বডি কেয়ার', sort_order: 1 },
    { id: 'hair-oral', category_id: 'personal-care', name_en: 'Shampoo & Hair Care', name_bn: 'শ্যাম্পু ও হেয়ার কেয়ার', sort_order: 2 },
    { id: 'baby-food', category_id: 'baby-care', name_en: 'Baby Cereal & Food', name_bn: 'শিশু খাদ্য', sort_order: 1 },
    { id: 'dish-laundry', category_id: 'household', name_en: 'Dishwash & Detergent', name_bn: 'ডিশওয়াশ ও ডিটারজেন্ট', sort_order: 1 },
  ];

  const upsertSub = db.prepare(`
    INSERT INTO subcategories (id, category_id, name_en, name_bn, sort_order)
    VALUES (?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      category_id = excluded.category_id,
      name_en = excluded.name_en,
      name_bn = excluded.name_bn,
      sort_order = excluded.sort_order
  `);
  for (const s of subcategories) {
    upsertSub.run(s.id, s.category_id, s.name_en, s.name_bn, s.sort_order);
  }

  const products = [
    {
      slug: 'miniket-rice-5kg',
      category_id: 'rice-grains',
      subcategory_id: 'premium-rice',
      name_en: 'Premium Miniket Rice',
      name_bn: 'প্রিমিয়াম মিনিকেট চাল',
      desc_en: 'Aged, slender-grain polished Miniket rice from Dinajpur. Cooks fluffy and non-sticky for everyday meals.',
      desc_bn: 'দিনাজপুরের বাছাইকৃত পুরনো মিনিকেট চাল। ঝরঝরে ও সুস্বাদু ভাতের জন্য সেরা।',
      unit_en: '5 kg',
      unit_bn: '৫ কেজি',
      price: 420,
      original_price: 460,
      stock: 65,
      rating: 4.9,
      reviews_count: 142,
      badge_en: 'Bestseller',
      badge_bn: 'সেরা বিক্রিত',
      emoji: '🍚',
      is_featured: 1,
    },
    {
      slug: 'chinigura-aromatic-rice-1kg',
      category_id: 'rice-grains',
      subcategory_id: 'aromatic-rice',
      name_en: 'Chinigura Polao Rice',
      name_bn: 'চিনিগুঁড়া পোলাও চাল',
      desc_en: 'Fragrant, short-grain aromatic rice ideal for biryani, polao, and festive dishes.',
      desc_bn: 'সুগন্ধি চিনিগুঁড়া চাল, পোলাও, বিরিয়ানি ও পায়েসের জন্য আদর্শ।',
      unit_en: '1 kg',
      unit_bn: '১ কেজি',
      price: 155,
      original_price: 175,
      stock: 80,
      rating: 4.8,
      reviews_count: 96,
      badge_en: 'Aromatic',
      badge_bn: 'সুগন্ধি',
      emoji: '🌾',
      is_featured: 1,
    },
    {
      slug: 'masoor-dal-1kg',
      category_id: 'rice-grains',
      subcategory_id: 'lentils-pulses',
      name_en: 'Deshi Masoor Dal (Red Lentils)',
      name_bn: 'দেশি মসুর ডাল',
      desc_en: 'Clean, unpolished small-grain red lentils rich in protein, cooks quickly and smoothly.',
      desc_bn: 'পরিষ্কার ও বাছাইকৃত দেশি ছোট দানার মসুর ডাল।',
      unit_en: '1 kg',
      unit_bn: '১ কেজি',
      price: 145,
      original_price: 160,
      stock: 90,
      rating: 4.8,
      reviews_count: 74,
      badge_en: 'Protein Rich',
      badge_bn: 'পুষ্টিকর',
      emoji: '🫘',
      is_featured: 0,
    },
    {
      slug: 'whole-wheat-atta-2kg',
      category_id: 'rice-grains',
      subcategory_id: 'flour-semolina',
      name_en: 'Chakki Fresh Whole Wheat Atta',
      name_bn: 'চাক্কি ফ্রেশ আটা',
      desc_en: 'Stone-milled whole wheat flour for soft, fluffy rotis and parathas.',
      desc_bn: 'নরম ও সুস্বাদু রুটি ও পরোটার জন্য খাঁটি গমের আটা।',
      unit_en: '2 kg',
      unit_bn: '২ কেজি',
      price: 130,
      original_price: 145,
      stock: 75,
      rating: 4.7,
      reviews_count: 53,
      badge_en: 'Daily Staple',
      badge_bn: 'নিত্যপণ্য',
      emoji: '🌾',
      is_featured: 0,
    },
    {
      slug: 'deshi-tomato-1kg',
      category_id: 'produce',
      subcategory_id: 'fresh-vegetables',
      name_en: 'Fresh Red Tomatoes',
      name_bn: 'তাজা লাল টমেটো',
      desc_en: 'Farm-picked ripe red tomatoes, juicy and rich in flavor for curries and salads.',
      desc_bn: 'ক্ষেত থেকে সংগৃহীত তাজা ও রসালো লাল টমেটো, রান্না ও সালাদের জন্য উপযুক্ত।',
      unit_en: '1 kg',
      unit_bn: '১ কেজি',
      price: 65,
      original_price: 80,
      stock: 120,
      rating: 4.7,
      reviews_count: 58,
      badge_en: 'Farm Fresh',
      badge_bn: 'তাজা',
      emoji: '🍅',
      is_featured: 1,
    },
    {
      slug: 'deshi-onion-1kg',
      category_id: 'produce',
      subcategory_id: 'fresh-vegetables',
      name_en: 'Deshi Red Onion',
      name_bn: 'দেশি লাল পেঁয়াজ',
      desc_en: 'Crisp, pungent Pabna red onions sorted and cleaned for daily cooking.',
      desc_bn: 'পাবনার বাছাইকৃত ঝাঁঝালো দেশি লাল পেঁয়াজ।',
      unit_en: '1 kg',
      unit_bn: '১ কেজি',
      price: 95,
      original_price: 110,
      stock: 140,
      rating: 4.8,
      reviews_count: 112,
      badge_en: 'Daily Essential',
      badge_bn: 'নিত্যপণ্য',
      emoji: '🧅',
      is_featured: 0,
    },
    {
      slug: 'potato-1kg',
      category_id: 'produce',
      subcategory_id: 'fresh-vegetables',
      name_en: 'Munshiganj Diamond Potato',
      name_bn: 'মুন্সিগঞ্জের ডায়মন্ড আলু',
      desc_en: 'Clean, soil-free golden potatoes ideal for curries, fries, and mashed dishes.',
      desc_bn: 'বাছাইকৃত পরিষ্কার গোল আলু, ভাজি ও তরকারির জন্য সেরা।',
      unit_en: '1 kg',
      unit_bn: '১ কেজি',
      price: 55,
      original_price: 65,
      stock: 160,
      rating: 4.7,
      reviews_count: 89,
      badge_en: 'Best Value',
      badge_bn: 'সাশ্রয়ী',
      emoji: '🥔',
      is_featured: 0,
    },
    {
      slug: 'rajshahi-mango-1kg',
      category_id: 'produce',
      subcategory_id: 'fresh-fruits',
      name_en: 'Sweet Rajshahi Mango',
      name_bn: 'রাজশাহীর মিষ্টি আম',
      desc_en: 'Naturally ripened, carbide-free juicy mangoes sourced directly from Rajshahi orchards.',
      desc_bn: 'কার্বাইডমুক্ত ও প্রাকৃতিকভাবে পাকা রাজশাহীর সুমিষ্ট আম।',
      unit_en: '1 kg',
      unit_bn: '১ কেজি',
      price: 160,
      original_price: 190,
      stock: 45,
      rating: 4.9,
      reviews_count: 84,
      badge_en: 'Organic',
      badge_bn: 'অর্গানিক',
      emoji: '🥭',
      is_featured: 1,
    },
    {
      slug: 'red-spinach-1bundle',
      category_id: 'produce',
      subcategory_id: 'herbs-greens',
      name_en: 'Fresh Red Spinach (Lal Shak)',
      name_bn: 'তাজা লাল শাক',
      desc_en: 'Tender, iron-rich morning-harvested red spinach bundle.',
      desc_bn: 'সকালে তোলা কচি ও পুষ্টিকর তাজা লাল শাকের আঁটি।',
      unit_en: '1 bundle',
      unit_bn: '১ আঁটি',
      price: 30,
      original_price: 40,
      stock: 50,
      rating: 4.8,
      reviews_count: 41,
      badge_en: 'Morning Pick',
      badge_bn: 'সকালের তাজা',
      emoji: '🥬',
      is_featured: 0,
    },
    {
      slug: 'green-chili-250g',
      category_id: 'produce',
      subcategory_id: 'herbs-greens',
      name_en: 'Fresh Green Chili (Kacha Morich)',
      name_bn: 'তাজা কাঁচা মরিচ',
      desc_en: 'Aromatic, spicy green chilies picked fresh for everyday Bangladeshi cooking.',
      desc_bn: 'ঝাঁঝালো ও সুগন্ধি তাজা কাঁচা মরিচ।',
      unit_en: '250 g',
      unit_bn: '২৫০ গ্রাম',
      price: 45,
      original_price: 55,
      stock: 100,
      rating: 4.7,
      reviews_count: 63,
      badge_en: 'Fresh',
      badge_bn: 'তাজা',
      emoji: '🌶️',
      is_featured: 0,
    },
    {
      slug: 'rui-fish-steak-1kg',
      category_id: 'meat-fish',
      subcategory_id: 'river-fish',
      name_en: 'Fresh Rui Fish (Cut)',
      name_bn: 'তাজা রুই মাছ (কাটা)',
      desc_en: 'Cleaned and evenly cut Padma river Rui steaks, packed chilled for freshness.',
      desc_bn: 'পরিষ্কার করে কাটা তাজা পদ্মার রুই মাছ, রান্নার জন্য সম্পূর্ণ প্রস্তুত।',
      unit_en: '1 kg',
      unit_bn: '১ কেজি',
      price: 390,
      original_price: 430,
      stock: 32,
      rating: 4.9,
      reviews_count: 73,
      badge_en: 'Chilled',
      badge_bn: 'তাজা কাটা',
      emoji: '🐟',
      is_featured: 1,
    },
    {
      slug: 'hilsha-fish-1kg',
      category_id: 'meat-fish',
      subcategory_id: 'river-fish',
      name_en: 'Padma Silver Hilsa (Ilish)',
      name_bn: 'পদ্মার তাজা ইলিশ',
      desc_en: 'Authentic silver Hilsa fish rich in flavor, cleaned and chilled.',
      desc_bn: 'সুস্বাদু ও তাজা পদ্মার রুপালি ইলিশ মাছ।',
      unit_en: '1 kg',
      unit_bn: '১ কেজি',
      price: 1350,
      original_price: 1500,
      stock: 18,
      rating: 5.0,
      reviews_count: 118,
      badge_en: 'Premium',
      badge_bn: 'প্রিমিয়াম',
      emoji: '🐟',
      is_featured: 1,
    },
    {
      slug: 'broiler-chicken-1kg',
      category_id: 'meat-fish',
      subcategory_id: 'poultry-chicken',
      name_en: 'Halal Chicken Curry Cut',
      name_bn: 'হালাল মুরগি (কারি কাট)',
      desc_en: 'Skinless, hygienic halal chicken cut into medium curry pieces.',
      desc_bn: 'পরিচ্ছন্ন ও হালাল উপায়ে কাটা চামড়াছাড়া মুরগির মাংস।',
      unit_en: '1 kg',
      unit_bn: '১ কেজি',
      price: 295,
      original_price: 320,
      stock: 40,
      rating: 4.8,
      reviews_count: 67,
      badge_en: '100% Halal',
      badge_bn: '১০০% হালাল',
      emoji: '🍗',
      is_featured: 0,
    },
    {
      slug: 'beef-curry-cut-1kg',
      category_id: 'meat-fish',
      subcategory_id: 'beef-mutton',
      name_en: 'Fresh Halal Beef (Bone-In)',
      name_bn: 'তাজা গরুর মাংস (হাড়সহ)',
      desc_en: 'Tender, freshly butchered halal beef curry cut, hygienically packed.',
      desc_bn: 'তাজা ও হালাল উপায়ে প্রক্রিয়াজাত গরুর মাংস।',
      unit_en: '1 kg',
      unit_bn: '১ কেজি',
      price: 760,
      original_price: 800,
      stock: 25,
      rating: 4.9,
      reviews_count: 91,
      badge_en: '100% Halal',
      badge_bn: '১০০% হালাল',
      emoji: '🥩',
      is_featured: 0,
    },
    {
      slug: 'farm-brown-eggs-12pcs',
      category_id: 'dairy-eggs',
      subcategory_id: 'farm-eggs',
      name_en: 'Farm Fresh Brown Eggs',
      name_bn: 'খামারের তাজা লাল ডিম',
      desc_en: 'Protein-rich, clean brown eggs packed safely in a 12-piece protective tray.',
      desc_bn: 'পুষ্টিকর ও বাছাইকৃত ১২টি লাল ডিমের সুরক্ষিত প্যাক।',
      unit_en: '12 pcs',
      unit_bn: '১২ পিস',
      price: 150,
      original_price: 165,
      stock: 90,
      rating: 4.8,
      reviews_count: 130,
      badge_en: 'Top Rated',
      badge_bn: 'জনপ্রিয়',
      emoji: '🥚',
      is_featured: 1,
    },
    {
      slug: 'pure-pasteurized-milk-1l',
      category_id: 'dairy-eggs',
      subcategory_id: 'fresh-milk',
      name_en: 'Pure Pasteurized Milk',
      name_bn: 'খাঁটি পাস্তুরিত দুধ',
      desc_en: 'Rich, creamy full-cream cow milk, hygienically pasteurized and sealed.',
      desc_bn: 'খাঁটি ও পুষ্টিকর ফুল-ক্রিম গরুর দুধ, স্বাস্থ্যসম্মতভাবে পাস্তুরিত।',
      unit_en: '1 Liter',
      unit_bn: '১ লিটার',
      price: 98,
      original_price: 105,
      stock: 75,
      rating: 4.7,
      reviews_count: 89,
      badge_en: 'Cold Chain',
      badge_bn: 'তাজা',
      emoji: '🥛',
      is_featured: 0,
    },
    {
      slug: 'pure-deshi-ghee-400g',
      category_id: 'dairy-eggs',
      subcategory_id: 'butter-ghee-curd',
      name_en: 'Sirajganj Pure Cow Ghee',
      name_bn: 'সিরাজগঞ্জের খাঁটি গাওয়া ঘি',
      desc_en: 'Granular, aromatic pure cow ghee crafted traditionally in Sirajganj.',
      desc_bn: 'সিরাজগঞ্জের ঐতিহ্যবাহী সুগন্ধি ও দানাদার খাঁটি গাওয়া ঘি।',
      unit_en: '400 g',
      unit_bn: '৪০০ গ্রাম',
      price: 580,
      original_price: 640,
      stock: 30,
      rating: 4.9,
      reviews_count: 104,
      badge_en: '100% Pure',
      badge_bn: 'খাঁটি',
      emoji: '🧈',
      is_featured: 1,
    },
    {
      slug: 'soyabean-oil-5l',
      category_id: 'spices-oil',
      subcategory_id: 'cooking-oils',
      name_en: 'Fortified Soyabean Oil',
      name_bn: 'ভিটামিন সমৃদ্ধ সয়াবিন তেল',
      desc_en: 'Light, cholesterol-free cooking oil enriched with Vitamin A & D.',
      desc_bn: 'ভিটামিন এ ও ডি সমৃদ্ধ কোলেস্টেরলমুক্ত খাঁটি সয়াবিন তেল।',
      unit_en: '5 Liter',
      unit_bn: '৫ লিটার',
      price: 840,
      original_price: 890,
      stock: 50,
      rating: 4.9,
      reviews_count: 154,
      badge_en: 'Value Pack',
      badge_bn: 'সাশ্রয়ী',
      emoji: '🫙',
      is_featured: 1,
    },
    {
      slug: 'mustard-oil-1l',
      category_id: 'spices-oil',
      subcategory_id: 'cooking-oils',
      name_en: 'Cold-Pressed Mustard Oil',
      name_bn: 'ঘানি ভাঙা খাঁটি সরিষার তেল',
      desc_en: 'Pungent, traditional ghani-pressed mustard oil for authentic bhorta and curries.',
      desc_bn: 'ভর্তা ও রান্নার জন্য ঝাঁঝালো ঘানি ভাঙা খাঁটি সরিষার তেল।',
      unit_en: '1 Liter',
      unit_bn: '১ লিটার',
      price: 290,
      original_price: 320,
      stock: 60,
      rating: 4.8,
      reviews_count: 77,
      badge_en: 'Ghani Pressed',
      badge_bn: 'ঘানি ভাঙা',
      emoji: '🫒',
      is_featured: 0,
    },
    {
      slug: 'kashmiri-chili-powder-200g',
      category_id: 'spices-oil',
      subcategory_id: 'ground-spices',
      name_en: 'Pure Red Chili Powder',
      name_bn: 'খাঁটি লাল মরিচের গুঁড়া',
      desc_en: 'Stone-ground vibrant red chili powder with authentic heat and rich color.',
      desc_bn: 'বাছাইকৃত শুকনো মরিচ থেকে তৈরি খাঁটি ও ঝাঁঝালো মরিচের গুঁড়া।',
      unit_en: '200 g',
      unit_bn: '২০০ গ্রাম',
      price: 115,
      original_price: 130,
      stock: 95,
      rating: 4.8,
      reviews_count: 61,
      badge_en: 'No Preservatives',
      badge_bn: 'ভেজালমুক্ত',
      emoji: '🌶️',
      is_featured: 0,
    },
    {
      slug: 'turmeric-powder-200g',
      category_id: 'spices-oil',
      subcategory_id: 'ground-spices',
      name_en: 'Pure Turmeric Powder (Holud)',
      name_bn: 'খাঁটি হলুদের গুঁড়া',
      desc_en: 'High-curcumin aromatic turmeric powder with zero artificial color.',
      desc_bn: 'কৃত্রিম রংমুক্ত খাঁটি ও সুগন্ধি হলুদের গুঁড়া।',
      unit_en: '200 g',
      unit_bn: '২০০ গ্রাম',
      price: 95,
      original_price: 110,
      stock: 85,
      rating: 4.8,
      reviews_count: 49,
      badge_en: 'Pure Spice',
      badge_bn: 'খাঁটি মসলা',
      emoji: '🟡',
      is_featured: 0,
    },
    {
      slug: 'iodized-salt-1kg',
      category_id: 'spices-oil',
      subcategory_id: 'salt-sugar',
      name_en: 'Vacuum Evaporated Iodized Salt',
      name_bn: 'আয়োডিনযুক্ত পরিশোধিত লবণ',
      desc_en: 'Free-flowing, pure white iodized table and cooking salt.',
      desc_bn: 'ঝরঝরে ও স্বাস্থ্যসম্মত আয়োডিনযুক্ত খাঁটি লবণ।',
      unit_en: '1 kg',
      unit_bn: '১ কেজি',
      price: 42,
      original_price: 48,
      stock: 200,
      rating: 4.7,
      reviews_count: 64,
      badge_en: 'Essential',
      badge_bn: 'নিত্যপণ্য',
      emoji: '🧂',
      is_featured: 0,
    },
    {
      slug: 'sylhet-black-tea-400g',
      category_id: 'bakery-snacks',
      subcategory_id: 'tea-coffee',
      name_en: 'Sylhet Premium Black Tea',
      name_bn: 'সিলেটের প্রিমিয়াম চা পাতা',
      desc_en: 'Strong, brisk, aromatic BOP grade tea leaves hand-plucked from Sylhet gardens.',
      desc_bn: 'সিলেটের চা বাগান থেকে সংগৃহীত কড়া লিকার ও চমৎকার সুবাসের চা পাতা।',
      unit_en: '400 g',
      unit_bn: '৪০০ গ্রাম',
      price: 220,
      original_price: 250,
      stock: 70,
      rating: 4.9,
      reviews_count: 108,
      badge_en: 'Sylhet Special',
      badge_bn: 'সিলেট স্পেশাল',
      emoji: '🍵',
      is_featured: 1,
    },
    {
      slug: 'arabica-coffee-100g',
      category_id: 'bakery-snacks',
      subcategory_id: 'tea-coffee',
      name_en: 'Classic Instant Arabica Coffee',
      name_bn: 'ক্লাসিক ইনস্ট্যান্ট কফি',
      desc_en: 'Rich, smooth roasted Arabica coffee granules for an instant morning boost.',
      desc_bn: 'সতেজ ও সমৃদ্ধ স্বাদের রোস্টেড অ্যারাবিকা ইনস্ট্যান্ট কফি।',
      unit_en: '100 g',
      unit_bn: '১০০ গ্রাম',
      price: 340,
      original_price: 380,
      stock: 45,
      rating: 4.8,
      reviews_count: 55,
      badge_en: 'Rich Aroma',
      badge_bn: 'দারুণ সুবাস',
      emoji: '☕',
      is_featured: 0,
    },
    {
      slug: 'crispy-butter-biscuits-300g',
      category_id: 'bakery-snacks',
      subcategory_id: 'biscuits-bakery',
      name_en: 'Artisan Butter Cookies',
      name_bn: 'মচমচে বাটার বিস্কুট',
      desc_en: 'Golden baked butter cookies that pair wonderfully with evening tea.',
      desc_bn: 'বিকালের চায়ের সাথে পরিবেশনের জন্য মচমচে ও সুস্বাদু বাটার বিস্কুট।',
      unit_en: '300 g',
      unit_bn: '৩০০ গ্রাম',
      price: 135,
      original_price: 150,
      stock: 60,
      rating: 4.6,
      reviews_count: 43,
      badge_en: 'Tea Time',
      badge_bn: 'টি টাইম',
      emoji: '🍪',
      is_featured: 0,
    },
    {
      slug: 'instant-noodles-pack',
      category_id: 'bakery-snacks',
      subcategory_id: 'noodles-chips',
      name_en: 'Masala Instant Noodles (8-Pack)',
      name_bn: 'মসলা ইনস্ট্যান্ট নুডলস (৮ প্যাক)',
      desc_en: 'Quick 2-minute masala noodles loved by kids and adults alike.',
      desc_bn: 'ঝটপট ২ মিনিটে তৈরি সুস্বাদু মসলা নুডলস ফ্যামিলি প্যাক।',
      unit_en: '8 packs',
      unit_bn: '৮ প্যাক',
      price: 165,
      original_price: 185,
      stock: 80,
      rating: 4.7,
      reviews_count: 92,
      badge_en: 'Family Pack',
      badge_bn: 'ফ্যামিলি প্যাক',
      emoji: '🍜',
      is_featured: 0,
    },
    {
      slug: 'sundarban-raw-honey-500g',
      category_id: 'beverages',
      subcategory_id: 'honey-syrups',
      name_en: 'Sundarbans Raw Honey',
      name_bn: 'সুন্দরবনের খাঁটি মধু',
      desc_en: '100% pure, unfiltered wildflower honey harvested from the Sundarbans.',
      desc_bn: 'সুন্দরবন থেকে সংগৃহীত ১০০% খাঁটি ও প্রাকৃতিক চাকের মধু।',
      unit_en: '500 g',
      unit_bn: '৫০০ গ্রাম',
      price: 490,
      original_price: 550,
      stock: 35,
      rating: 4.9,
      reviews_count: 92,
      badge_en: '100% Pure',
      badge_bn: '১০০% খাঁটি',
      emoji: '🍯',
      is_featured: 0,
    },
    {
      slug: 'fresh-mango-juice-1l',
      category_id: 'beverages',
      subcategory_id: 'juices-drinks',
      name_en: 'Cold-Pressed Mango Nectar',
      name_bn: 'তাজা আমের জুস',
      desc_en: 'Refreshing, chilled mango nectar made with real mango pulp.',
      desc_bn: 'আসল আমের পাল্পে তৈরি ঠান্ডা ও সতেজ আমের জুস।',
      unit_en: '1 Liter',
      unit_bn: '১ লিটার',
      price: 140,
      original_price: 160,
      stock: 55,
      rating: 4.7,
      reviews_count: 37,
      badge_en: 'Chilled',
      badge_bn: 'সতেজ',
      emoji: '🧃',
      is_featured: 0,
    },
    {
      slug: 'orange-juice-1l',
      category_id: 'beverages',
      subcategory_id: 'juices-drinks',
      name_en: '100% Valencia Orange Juice',
      name_bn: 'তাজা কমলার জুস',
      desc_en: 'Vitamin-C rich refreshing orange juice with no added sugar.',
      desc_bn: 'ভিটামিন সি সমৃদ্ধ ও চিনিমুক্ত তাজা কমলার জুস।',
      unit_en: '1 Liter',
      unit_bn: '১ লিটার',
      price: 210,
      original_price: 240,
      stock: 40,
      rating: 4.8,
      reviews_count: 34,
      badge_en: 'No Sugar',
      badge_bn: 'চিনিমুক্ত',
      emoji: '🍊',
      is_featured: 0,
    },
    {
      slug: 'herbal-bath-soap-3pcs',
      category_id: 'personal-care',
      subcategory_id: 'bath-body',
      name_en: 'Neem & Sandalwood Bath Soap',
      name_bn: 'নিম ও চন্দন বাথ সোপ (৩ পিস)',
      desc_en: 'Gentle herbal moisturizing bath soap pack for daily skin protection.',
      desc_bn: 'ত্বকের সুরক্ষায় নিম ও চন্দন সমৃদ্ধ প্রাকৃতিক বাথ সোপ।',
      unit_en: '3 × 100 g',
      unit_bn: '৩ × ১০০ গ্রাম',
      price: 160,
      original_price: 180,
      stock: 65,
      rating: 4.7,
      reviews_count: 46,
      badge_en: 'Combo 3x',
      badge_bn: 'কম্বো প্যাক',
      emoji: '🧼',
      is_featured: 0,
    },
    {
      slug: 'coconut-shampoo-350ml',
      category_id: 'personal-care',
      subcategory_id: 'hair-oral',
      name_en: 'Silky Shine Herbal Shampoo',
      name_bn: 'হার্বাল সিল্কি শাইন শ্যাম্পু',
      desc_en: 'Nourishing coconut & aloe vera shampoo for smooth, strong hair.',
      desc_bn: 'চুল ঝলমলে ও মজবুত রাখতে নারকেল ও অ্যালোভেরা সমৃদ্ধ শ্যাম্পু।',
      unit_en: '350 ml',
      unit_bn: '৩৫০ মিলি',
      price: 285,
      original_price: 320,
      stock: 50,
      rating: 4.8,
      reviews_count: 52,
      badge_en: 'Hair Care',
      badge_bn: 'হেয়ার কেয়ার',
      emoji: '🧴',
      is_featured: 0,
    },
    {
      slug: 'baby-cereal-300g',
      category_id: 'baby-care',
      subcategory_id: 'baby-food',
      name_en: 'Wheat & Honey Baby Cereal',
      name_bn: 'শিশুদের গম ও মধুর সিরিয়াল',
      desc_en: 'Fortified with iron, calcium, and 18 vitamins for growing toddlers.',
      desc_bn: 'শিশুদের পুষ্টির জন্য আয়রন, ক্যালসিয়াম ও ভিটামিন সমৃদ্ধ সিরিয়াল।',
      unit_en: '300 g',
      unit_bn: '৩০০ গ্রাম',
      price: 390,
      original_price: 420,
      stock: 35,
      rating: 4.9,
      reviews_count: 68,
      badge_en: 'Pediatric Safe',
      badge_bn: 'নিরাপদ পুষ্টি',
      emoji: '👶',
      is_featured: 0,
    },
    {
      slug: 'lemon-dishwash-liquid-500ml',
      category_id: 'household',
      subcategory_id: 'dish-laundry',
      name_en: 'Active Lemon Dishwash',
      name_bn: 'লেমন ডিশওয়াশ লিকুইড',
      desc_en: 'Grease-cutting concentrated dishwashing gel with fresh lemon scent.',
      desc_bn: 'তৈলাক্ত দাগ দূরকারী তাজা লেবুর সুবাসযুক্ত ডিশওয়াশ জেল।',
      unit_en: '500 ml',
      unit_bn: '৫০০ মিলি',
      price: 145,
      original_price: 165,
      stock: 85,
      rating: 4.7,
      reviews_count: 51,
      badge_en: 'Household',
      badge_bn: 'গৃহস্থালি',
      emoji: '🍋',
      is_featured: 0,
    },
    {
      slug: 'laundry-detergent-1kg',
      category_id: 'household',
      subcategory_id: 'dish-laundry',
      name_en: 'Power Clean Detergent Powder',
      name_bn: 'পাওয়ার ক্লিন ডিটারজেন্ট পাউডার',
      desc_en: 'Deep stain-removal washing powder gentle on colors and hands.',
      desc_bn: 'কাপড়ের জেদি দাগ দূর করতে কার্যকরী ডিটারজেন্ট পাউডার।',
      unit_en: '1 kg',
      unit_bn: '১ কেজি',
      price: 185,
      original_price: 210,
      stock: 70,
      rating: 4.8,
      reviews_count: 60,
      badge_en: 'Stain Fighter',
      badge_bn: 'ডিটারজেন্ট',
      emoji: '🧺',
      is_featured: 0,
    },
  ];

  const upsertProd = db.prepare(`
    INSERT INTO products (
      slug, category_id, subcategory_id, name_en, name_bn, desc_en, desc_bn,
      unit_en, unit_bn, price, original_price, stock, rating,
      reviews_count, badge_en, badge_bn, emoji, image_url, accent_color, is_featured
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '#dc2626', ?)
    ON CONFLICT(slug) DO UPDATE SET
      category_id = excluded.category_id,
      subcategory_id = excluded.subcategory_id,
      image_url = COALESCE(products.image_url, excluded.image_url)
  `);

  for (const p of products) {
    upsertProd.run(
      p.slug, p.category_id, p.subcategory_id, p.name_en, p.name_bn, p.desc_en, p.desc_bn,
      p.unit_en, p.unit_bn, p.price, p.original_price, p.stock, p.rating,
      p.reviews_count, p.badge_en, p.badge_bn, p.emoji, `/images/products/${p.slug}.jpg`, p.is_featured
    );
  }

  const promoCount = db.prepare('SELECT COUNT(*) AS count FROM promo_codes').get().count;
  if (promoCount === 0) {
    const insertPromo = db.prepare(
      'INSERT INTO promo_codes (code, type, value, min_order, active) VALUES (?, ?, ?, ?, 1)'
    );
    insertPromo.run('ALI10', 'percent', 10, 300);
    insertPromo.run('FRESH50', 'fixed', 50, 250);
  }

  const userCount = db.prepare('SELECT COUNT(*) AS count FROM users').get().count;
  if (userCount === 0) {
    const insertUser = db.prepare(
      'INSERT INTO users (name, email, phone, password_hash, role) VALUES (?, ?, ?, ?, ?)'
    );
    insertUser.run('Ali Admin', 'admin@aligroceries.com', '01700000001', hashPassword('admin123'), 'admin');
    insertUser.run('Rahim Uddin', 'customer@aligroceries.com', '01700000002', hashPassword('customer123'), 'customer');
  }

  const upsertSetting = db.prepare(
    'INSERT OR IGNORE INTO store_settings (key, value) VALUES (?, ?)'
  );
  upsertSetting.run('delivery_fee', '40');
  upsertSetting.run('free_delivery_min', '1000');
}

seedCatalog();
