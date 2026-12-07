# AGENT.md — AI Agent Guide for AliGroceries

This file provides context, conventions, and verification steps for AI coding agents working on **AliGroceries (আলী মুদিখানা)**.

---

## 1. Architecture & Tech Stack

- **Frontend (`client/`):** React 19, Vite 6, Tailwind CSS v4 (`@tailwindcss/vite`), Lucide React.
  - Dev server runs on `http://localhost:5173` and proxies `/api` to `http://localhost:5000` (`client/vite.config.js`).
- **Backend (`server/`):** Node.js (ESM), Express 4, built-in `node:sqlite` (`DatabaseSync`).
  - API server runs on `http://localhost:5000`.
  - No external ORM or JWT library; uses `node:crypto` (`scryptSync` + HMAC-SHA256) in `server/src/auth.js`.

---

## 2. Key Files & Responsibilities

### Backend (`server/src/`)
- `db.js` — SQLite schema (`users`, `categories`, `subcategories`, `products`, `promo_codes`, `orders`, `order_items`, `reviews`, `store_settings`), idempotent `ALTER TABLE` migrations, and initial catalog/demo seeding.
- `auth.js` — `ALL_PERMISSIONS`, password hashing, JWT signing/verification, and RBAC middleware (`requireAuth`, `requirePanelAccess`, `requirePermission`).
- `paymentGateway.js` — Sandbox/Live payment gateway adapter controlled by `PAYMENT_MODE` (`demo` by default).
- `index.js` — All REST API routes (auth, catalog, reviews, promo validation, orders, demo payments, and RBAC-protected admin/staff routes).

### Frontend (`client/src/`)
- `App.jsx` — Root state (language, dark/light theme, delivery zone, cart, wishlist, auth user, store settings) and view switching (`store` vs `admin`).
- `api.js` — Fetch wrapper attaching `Bearer` token from `localStorage` (`ali_token`).
- `i18n.js` — `translations.en` / `translations.bn` and `formatPrice(amount, lang)`.
- `components/`:
  - **Storefront:** `Navbar.jsx`, `PromoCarousel.jsx`, `FlashDeals.jsx`, `CategorySidebar.jsx`, `CategoryIcon.jsx`, `ProductCard.jsx`, `ProductDetailModal.jsx`, `Footer.jsx`, `ScrollToTop.jsx`
  - **Cart, Wishlist & Checkout:** `CartDrawer.jsx`, `WishlistDrawer.jsx`, `FloatingCartButton.jsx`, `CheckoutModal.jsx`, `DemoPaymentModal.jsx`, `OrdersModal.jsx`, `PaymentIcons.jsx`
  - **Admin & Staff Panel:** `AdminDashboard.jsx` (Overview analytics, Orders + detail modal, Products + unit presets + multi-image gallery, Promos, Customers, Reviews moderation, Store settings, Staff RBAC management)

---

## 3. Coding Conventions & Rules

1. **Bilingual First (`EN` & `BN`):**
   - Any new UI text must support both English and Bengali (via `i18n.js` or `lang === 'bn'`).
   - Product/category DB fields store both `*_en` and `*_bn`.
2. **Theme & Visual Consistency:**
   - Support both Light and Dark mode (`dark:` utility classes; dark backgrounds `#09090d` / `#13131a`, primary accent `red-600` / `rose-600`).
3. **Database Schema Safety:**
   - Existing environments have `server/data/aligroceries.db`. Always add idempotent `try { db.exec('ALTER TABLE ...'); } catch {}` migrations in `server/src/db.js` when adding columns.
4. **RBAC Security:**
   - Protect every admin/staff endpoint with `requireAuth`, `requirePanelAccess`, and `requirePermission('<perm>')`.
   - Keep `ALL_PERMISSIONS` in `server/src/auth.js` and `PERMISSION_META` in `client/src/components/AdminDashboard.jsx` in sync.
5. **Payment Gateway:**
   - Keep payment verification routed through `server/src/paymentGateway.js` so switching between `demo` and `live` remains modular.
6. **Git Hygiene:**
   - Never commit `node_modules/`, `client/dist/`, `.env*`, or `server/data/*.db*`.

---

## 4. Verification Commands

Run these after making changes:

```bash
# Backend syntax checks
node --check server/src/auth.js
node --check server/src/db.js
node --check server/src/paymentGateway.js
node --check server/src/index.js

# Frontend production build check
npm --prefix client run build
```

To run locally in development:
```bash
npm run dev:server
npm run dev:client
```
