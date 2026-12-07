# AliGroceries (আলী মুদিখানা) 🛒

A bilingual (**English & বাংলা**) full-stack online grocery supershop built with **React 19**, **Vite 6**, **Tailwind CSS v4**, **Express**, and **Node.js `node:sqlite`**.

---

## ✨ Key Features

### 🛍️ Storefront & Shopping Experience
- **Bilingual UI (`EN` / `বাংলা`) & Theme Toggle:** Instant English/Bengali language switching and Dark/Light mode persisted in `localStorage`.
- **Special Offers Carousel & Flash Deals:** Auto-playing promotional banner (`PromoCarousel`) below the header and countdown `FlashDeals` section.
- **Category & Subcategory Tree:** 10 grocery categories with custom SVG icons and 25 subcategories, plus search, sorting, discount filter, and delivery zone selector.
- **Multi-Image Product Gallery & Reviews:** Product detail modal with multi-image carousel/thumbnails, customer ratings, and live review submission.
- **Dedicated Wishlist & Floating Trolley Basket:** Slide-over `WishlistDrawer` accessible from the header/footer, plus a sticky `FloatingCartButton` showing live item count and subtotal.
- **Express Checkout & Printable Receipt:** Supports promo codes, delivery slots (`Express`, `Evening`, `Tomorrow Morning`), order tracking by code, reorder, and printable invoices.

### 💳 Sandbox / Demo Payment Gateway
- Realistic multi-step payment modal (`DemoPaymentModal`) for **bKash / Nagad** (OTP/PIN) and **Debit / Credit Card** (Visa/Mastercard) with 1-click demo fill and failure simulation — without charging real money.
- Modular backend adapter (`server/src/paymentGateway.js`) controlled by `PAYMENT_MODE` (`demo` by default; ready to plug in live SSLCommerz / bKash / Stripe credentials).

### 🛡️ Modern Admin & Staff RBAC Dashboard
- **Role-Based Access Control (RBAC):** Create staff/employee accounts with granular permissions (`view_analytics`, `manage_orders`, `manage_products`, `manage_promos`, `manage_customers`, `manage_reviews`, `manage_settings`, `manage_staff`), edit permissions, suspend, or remove staff.
- **Overview & Analytics:** KPI cards, 7-day sales bar chart, order status breakdown, and low-stock alerts with 1-click `+10` restock.
- **Orders Management:** Search, status filter, full Order Detail Modal, automatic stock restoration on cancellation, and invoice printing.
- **Grocery Product Uploader:** Add/Edit products with weight/volume/count unit presets (`kg`, `g`, `Liter`, `ml`, `pc`, `bundle`), EN/BN descriptions, badges, and multi-image upload (URL or local files).
- **Reviews Moderation & Store Settings:** Moderate/delete customer reviews and configure delivery fee & free-delivery minimum order from the dashboard.

---

## 🧱 Tech Stack

- **Frontend:** React 19, Vite 6, Tailwind CSS v4, Lucide React
- **Backend:** Node.js, Express 4, CORS, built-in `node:sqlite` (`DatabaseSync`)
- **Auth & Security:** `crypto.scryptSync` password hashing, custom HMAC-SHA256 JWT tokens, RBAC permission middleware

---

## 📁 Project Structure

```text
AliGroceries/
├── client/                 # React + Vite frontend
│   ├── public/images/      # Product & brand assets
│   └── src/
│       ├── components/     # UI modals, drawers, AdminDashboard, icons
│       ├── utils/          # Printable receipt helper
│       ├── api.js          # API client
│       ├── i18n.js         # EN / BN translations & currency formatting
│       └── App.jsx
├── server/                 # Express + SQLite backend
│   ├── data/               # SQLite DB directory (auto-seeded)
│   └── src/
│       ├── auth.js         # Password hashing, JWT & RBAC middleware
│       ├── db.js           # SQLite schema & catalog seeding
│       ├── paymentGateway.js # Sandbox / live payment adapter
│       └── index.js        # REST API routes
├── .gitignore
├── package.json            # Root scripts
└── README.md
```

---

## 🚀 Getting Started

### 1. Install Dependencies
```bash
npm run install:all
```

### 2. Run in Development
Start the backend API (`http://localhost:5000`) and Vite frontend (`http://localhost:5173`):
```bash
npm run dev:server
npm run dev:client
```

### 3. Production Build & Start
```bash
npm run build
npm start
```

---

## ⚙️ Environment Variables (Optional)

| Variable | Default | Description |
| --- | --- | --- |
| `PORT` | `5000` | Backend API server port |
| `JWT_SECRET` | Dev fallback *(required in production)* | Secret key for signing JWT tokens |
| `PAYMENT_MODE` | `demo` | Payment gateway mode (`demo` or `live`) |

---

## 🔑 Demo Accounts & Promo Codes

- **Admin:** `admin@aligroceries.com` / `admin123`
- **Customer:** `customer@aligroceries.com` / `customer123`
- **Promo Codes:** `ALI10` (10% off min ৳300), `FRESH50` (৳50 off min ৳250)
