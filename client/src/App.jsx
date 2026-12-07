import React, { useEffect, useMemo, useState } from 'react';
import { Sparkles, ArrowDown, SlidersHorizontal, Heart, Tag } from 'lucide-react';
import { api } from './api';
import { translations } from './i18n';
import Navbar from './components/Navbar';
import ProductCard from './components/ProductCard';
import CartDrawer from './components/CartDrawer';
import CheckoutModal from './components/CheckoutModal';
import AuthModal from './components/AuthModal';
import OrdersModal from './components/OrdersModal';
import AdminDashboard from './components/AdminDashboard';
import CategorySidebar from './components/CategorySidebar';
import FlashDeals from './components/FlashDeals';
import ProductDetailModal from './components/ProductDetailModal';
import Footer from './components/Footer';
import PromoCarousel from './components/PromoCarousel';
import ScrollToTop from './components/ScrollToTop';
import FloatingCartButton from './components/FloatingCartButton';
import CategoryIcon from './components/CategoryIcon';
import WishlistDrawer from './components/WishlistDrawer';

export default function App() {
  const [lang, setLang] = useState(() => localStorage.getItem('ali_lang') || 'en');
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('ali_theme') !== 'light');
  const [zone, setZone] = useState(() => localStorage.getItem('ali_zone') || 'Dhaka - Dhanmondi');
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [storeSettings, setStoreSettings] = useState({ delivery_fee: 40, free_delivery_min: 1000 });
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedSubcategory, setSelectedSubcategory] = useState('all');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('featured');
  const [discountOnly, setDiscountOnly] = useState(false);
  const [wishlistOnly, setWishlistOnly] = useState(false);
  const [wishlist, setWishlist] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('ali_wishlist') || '[]');
    } catch {
      return [];
    }
  });
  const [loading, setLoading] = useState(true);

  const [cart, setCart] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('ali_cart') || '[]');
    } catch {
      return [];
    }
  });
  const [promo, setPromo] = useState(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [ordersOpen, setOrdersOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [activeView, setActiveView] = useState('store');

  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('ali_user') || 'null');
    } catch {
      return null;
    }
  });

  const t = translations[lang];

  useEffect(() => {
    localStorage.setItem('ali_lang', lang);
  }, [lang]);

  useEffect(() => {
    localStorage.setItem('ali_theme', darkMode ? 'dark' : 'light');
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  useEffect(() => {
    localStorage.setItem('ali_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('ali_zone', zone);
  }, [zone]);

  useEffect(() => {
    localStorage.setItem('ali_wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  async function fetchStoreData() {
    setLoading(true);
    try {
      const [catData, prodData, allProdData, settingsData] = await Promise.all([
        api.getCategories(),
        api.getProducts({
          category: selectedCategory,
          subcategory: selectedSubcategory,
          search,
          sort,
          discountOnly,
        }),
        api.getProducts(),
        api.getSettings().catch(() => ({ settings: null })),
      ]);
      setCategories(catData.categories || []);
      setProducts(prodData.products || []);
      setAllProducts(allProdData.products || []);
      if (settingsData?.settings) setStoreSettings(settingsData.settings);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchStoreData();
  }, [selectedCategory, selectedSubcategory, search, sort, discountOnly]);

  useEffect(() => {
    const token = localStorage.getItem('ali_token');
    if (!token) return;
    api
      .me()
      .then((d) => {
        if (d.user) {
          localStorage.setItem('ali_user', JSON.stringify(d.user));
          setUser(d.user);
        }
      })
      .catch(() => {
        localStorage.removeItem('ali_token');
        localStorage.removeItem('ali_user');
        setUser(null);
      });
  }, []);

  const cartMap = useMemo(() => {
    const map = {};
    for (const item of cart) map[item.id] = item.quantity;
    return map;
  }, [cart]);

  const cartCount = useMemo(() => cart.reduce((s, i) => s + i.quantity, 0), [cart]);

  const cartSubtotal = useMemo(
    () => cart.reduce((s, i) => s + Number(i.price) * i.quantity, 0),
    [cart]
  );

  function addToCart(product) {
    setCart((prev) => {
      const existing = prev.find((i) => i.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.id === product.id ? { ...i, quantity: Math.min(product.stock, i.quantity + 1) } : i
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  }

  function updateQty(productId, qty) {
    if (qty <= 0) {
      setCart((prev) => prev.filter((i) => i.id !== productId));
    } else {
      setCart((prev) => prev.map((i) => (i.id === productId ? { ...i, quantity: qty } : i)));
    }
  }

  function removeFromCart(productId) {
    setCart((prev) => prev.filter((i) => i.id !== productId));
  }

  function handleAuthSuccess({ user: authUser, token }) {
    localStorage.setItem('ali_token', token);
    localStorage.setItem('ali_user', JSON.stringify(authUser));
    setUser(authUser);
  }

  function handleLogout() {
    localStorage.removeItem('ali_token');
    localStorage.removeItem('ali_user');
    setUser(null);
    setActiveView('store');
  }

  function handleOrderPlaced() {
    setCart([]);
    setPromo(null);
    fetchStoreData();
  }

  function toggleWishlist(productId) {
    setWishlist((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  }

  function handleReorder(orderItems) {
    for (const item of orderItems) {
      const prod = products.find((p) => p.id === item.product_id);
      if (prod && prod.stock > 0) {
        setCart((prev) => {
          const existing = prev.find((i) => i.id === prod.id);
          if (existing) {
            return prev.map((i) =>
              i.id === prod.id
                ? { ...i, quantity: Math.min(prod.stock, i.quantity + item.quantity) }
                : i
            );
          }
          return [...prev, { ...prod, quantity: Math.min(prod.stock, item.quantity) }];
        });
      }
    }
    setCartOpen(true);
  }

  const displayedProducts = wishlistOnly
    ? products.filter((p) => wishlist.includes(p.id))
    : products;

  return (
    <div className="min-h-screen w-full overflow-x-hidden flex flex-col bg-zinc-50 dark:bg-[#09090d] text-zinc-900 dark:text-zinc-100">
      <Navbar
        t={t}
        lang={lang}
        setLang={setLang}
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        search={search}
        setSearch={setSearch}
        cartCount={cartCount}
        onOpenCart={() => setCartOpen(true)}
        wishlistCount={wishlist.length}
        onOpenWishlist={() => setWishlistOpen(true)}
        user={user}
        onOpenAuth={() => setAuthOpen(true)}
        onLogout={handleLogout}
        onOpenOrders={() => setOrdersOpen(true)}
        onOpenAdmin={() => setActiveView(activeView === 'admin' ? 'store' : 'admin')}
        activeView={activeView}
        setActiveView={setActiveView}
        categories={categories}
        selectedCategory={selectedCategory}
        selectedSubcategory={selectedSubcategory}
        onSelectCategory={(catId) => {
          setSelectedCategory(catId);
          setSelectedSubcategory('all');
        }}
        onSelectSubcategory={setSelectedSubcategory}
        zone={zone}
        setZone={setZone}
      />

      {activeView === 'admin' && (user?.role === 'admin' || user?.role === 'staff') ? (
        <main className="flex-1">
          <AdminDashboard
            user={user}
            lang={lang}
            t={t}
            categories={categories}
            products={allProducts.length > 0 ? allProducts : products}
            onRefreshProducts={fetchStoreData}
          />
        </main>
      ) : (
        <main className="flex-1">
          {/* Special Offers Image Carousel */}
          <PromoCarousel
            products={products}
            lang={lang}
            t={t}
            onAdd={addToCart}
            onSelect={setSelectedProduct}
          />

          {/* Hero */}
          <section className="relative overflow-hidden border-b border-zinc-200 dark:border-zinc-800/80 bg-gradient-to-br from-white via-rose-50/60 to-zinc-100 dark:from-[#0b0b10] dark:via-[#180a0f] dark:to-[#09090d]">
            <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-red-600/15 blur-3xl pointer-events-none" />
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 flex flex-col lg:flex-row items-center justify-between gap-10">
              <div className="max-w-2xl space-y-5">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-red-600/10 border border-red-500/30 text-red-600 dark:text-red-400 text-xs font-bold">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{t.heroBadge}</span>
                </div>

                <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight text-zinc-900 dark:text-white">
                  {t.heroTitle}
                </h1>

                <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-300 leading-relaxed">
                  {t.heroSubtitle}
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <a
                    href="#aisles"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white font-bold text-sm shadow-lg shadow-red-600/25 transition-all"
                  >
                    <span>{t.heroCta}</span>
                    <ArrowDown className="w-4 h-4" />
                  </a>
                  <span className="px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white/70 dark:bg-zinc-900/70 text-xs font-bold text-zinc-700 dark:text-zinc-300">
                    🎟️ {t.heroPromo}
                  </span>
                </div>
              </div>

              {/* Hero Visual Card */}
              <div className="grid grid-cols-2 gap-3 w-full max-w-sm shrink-0">
                {[
                  { img: '/images/products/deshi-tomato-1kg.jpg', label: lang === 'bn' ? 'তাজা সবজি' : 'Farm Produce', price: '৳65' },
                  { img: '/images/products/rui-fish-steak-1kg.jpg', label: lang === 'bn' ? 'রুই মাছ' : 'Fresh Fish', price: '৳390' },
                  { img: '/images/products/miniket-rice-5kg.jpg', label: lang === 'bn' ? 'মিনিকেট চাল' : 'Miniket Rice', price: '৳420' },
                  { img: '/images/products/sylhet-black-tea-400g.jpg', label: lang === 'bn' ? 'সিলেট চা' : 'Sylhet Tea', price: '৳220' },
                ].map((card, i) => (
                  <div
                    key={i}
                    className="p-2.5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white/85 dark:bg-[#13131a]/90 backdrop-blur-md shadow-sm flex flex-col items-center text-center gap-1.5"
                  >
                    <img
                      src={card.img}
                      alt={card.label}
                      className="w-full h-20 rounded-xl object-cover"
                    />
                    <span className="text-xs font-bold text-zinc-800 dark:text-zinc-200">{card.label}</span>
                    <span className="text-xs font-extrabold text-red-600 dark:text-red-400">{card.price}</span>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Flash Deals */}
          <FlashDeals
            products={products}
            lang={lang}
            t={t}
            onAdd={addToCart}
            onSelect={setSelectedProduct}
          />

          {/* Aisles & Mega-Store Layout */}
          <section id="aisles" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="flex flex-col lg:flex-row gap-8">
              {/* Desktop Category & Subcategory Sidebar */}
              <CategorySidebar
                categories={categories}
                selectedCategory={selectedCategory}
                selectedSubcategory={selectedSubcategory}
                onSelectCategory={(catId) => {
                  setSelectedCategory(catId);
                  setSelectedSubcategory('all');
                }}
                onSelectSubcategory={setSelectedSubcategory}
                lang={lang}
                t={t}
              />

              {/* Main Content Area */}
              <div className="flex-1 min-w-0 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-xl sm:text-2xl font-extrabold text-zinc-900 dark:text-white">
                      {(() => {
                        const activeCat = categories.find((c) => c.id === selectedCategory);
                        const activeSub = activeCat?.subcategories?.find((s) => s.id === selectedSubcategory);
                        if (activeSub) return lang === 'bn' ? activeSub.name_bn : activeSub.name_en;
                        if (activeCat) return lang === 'bn' ? activeCat.name_bn : activeCat.name_en;
                        return t.allProductsTitle;
                      })()}
                    </h2>
                    <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5 flex items-center gap-2">
                      <span>
                        {products.length} {lang === 'bn' ? 'টি পণ্য পাওয়া গেছে' : 'items available'}
                      </span>
                      {(selectedCategory !== 'all' || selectedSubcategory !== 'all' || search) && (
                        <button
                          onClick={() => {
                            setSelectedCategory('all');
                            setSelectedSubcategory('all');
                            setSearch('');
                          }}
                          className="text-red-600 dark:text-red-400 font-bold hover:underline cursor-pointer"
                        >
                          {lang === 'bn' ? 'ফিল্টার মুছুন' : 'Reset filters'}
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={() => setDiscountOnly(!discountOnly)}
                      className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border cursor-pointer transition-all ${
                        discountOnly
                          ? 'bg-red-600 border-red-600 text-white'
                          : 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300'
                      }`}
                    >
                      <Tag className="w-3.5 h-3.5" />
                      <span>{t.dealsOnly}</span>
                    </button>
                    <button
                      onClick={() => setWishlistOnly(!wishlistOnly)}
                      className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border cursor-pointer transition-all ${
                        wishlistOnly
                          ? 'bg-red-600 border-red-600 text-white'
                          : 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300'
                      }`}
                    >
                      <Heart className={`w-3.5 h-3.5 ${wishlistOnly ? 'fill-white' : ''}`} />
                      <span>
                        {t.wishlistTitle} ({wishlist.length})
                      </span>
                    </button>
                    <SlidersHorizontal className="w-4 h-4 text-red-500 ml-1" />
                    <select
                      value={sort}
                      onChange={(e) => setSort(e.target.value)}
                      className="px-3 py-2 rounded-xl text-xs font-bold bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200 focus:outline-none focus:border-red-500"
                    >
                      <option value="featured">{t.sortFeatured}</option>
                      <option value="price_asc">{t.sortPriceAsc}</option>
                      <option value="price_desc">{t.sortPriceDesc}</option>
                      <option value="rating">{t.sortRating}</option>
                    </select>
                  </div>
                </div>

                {/* Mobile/Tablet Category & Subcategory Pills */}
                <div className="lg:hidden space-y-2">
                  <div className="flex items-center gap-2 overflow-x-auto pb-1">
                    <button
                      onClick={() => {
                        setSelectedCategory('all');
                        setSelectedSubcategory('all');
                      }}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap cursor-pointer transition-all ${
                        selectedCategory === 'all'
                          ? 'bg-red-600 text-white shadow-md shadow-red-600/25'
                          : 'bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300'
                      }`}
                    >
                      <span className="text-base leading-none">🛒</span>
                      <span>{t.allCategories}</span>
                    </button>
                    {categories.map((cat) => (
                      <button
                        key={cat.id}
                        onClick={() => {
                          setSelectedCategory(cat.id);
                          setSelectedSubcategory('all');
                        }}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap cursor-pointer transition-all ${
                          selectedCategory === cat.id
                            ? 'bg-red-600 text-white shadow-md shadow-red-600/25'
                            : 'bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300'
                        }`}
                      >
                        <CategoryIcon categoryId={cat.id} fallbackEmoji={cat.icon} className="w-5 h-5" emojiClassName="text-base leading-none" />
                        <span>{lang === 'bn' ? cat.name_bn : cat.name_en}</span>
                      </button>
                    ))}
                  </div>

                  {/* Mobile Subcategory Pills */}
                  {(() => {
                    const activeCat = categories.find((c) => c.id === selectedCategory);
                    const subs = activeCat?.subcategories || [];
                    if (subs.length === 0) return null;
                    return (
                      <div className="flex items-center gap-2 overflow-x-auto pb-1">
                        <button
                          onClick={() => setSelectedSubcategory('all')}
                          className={`px-3 py-1.5 rounded-lg text-[11px] font-bold whitespace-nowrap cursor-pointer ${
                            selectedSubcategory === 'all'
                              ? 'bg-red-500/15 text-red-600 dark:text-red-400 border border-red-500/40'
                              : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400'
                          }`}
                        >
                          {lang === 'bn' ? 'সবগুলো' : 'All'}
                        </button>
                        {subs.map((sub) => (
                          <button
                            key={sub.id}
                            onClick={() => setSelectedSubcategory(sub.id)}
                            className={`px-3 py-1.5 rounded-lg text-[11px] font-bold whitespace-nowrap cursor-pointer ${
                              selectedSubcategory === sub.id
                                ? 'bg-red-500/15 text-red-600 dark:text-red-400 border border-red-500/40'
                                : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400'
                            }`}
                          >
                            {lang === 'bn' ? sub.name_bn : sub.name_en}
                          </button>
                        ))}
                      </div>
                    );
                  })()}
                </div>

                {/* Product Grid */}
                {loading ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                    {Array.from({ length: 6 }).map((_, i) => (
                      <div
                        key={i}
                        className="h-72 rounded-2xl bg-zinc-200/70 dark:bg-zinc-900 animate-pulse"
                      />
                    ))}
                  </div>
                ) : displayedProducts.length === 0 ? (
                  <div className="text-center py-16 text-zinc-500 dark:text-zinc-400">
                    {lang === 'bn' ? 'কোনো পণ্য পাওয়া যায়নি।' : 'No products matched your filter.'}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                    {displayedProducts.map((product) => (
                      <ProductCard
                        key={product.id}
                        product={product}
                        lang={lang}
                        t={t}
                        qtyInCart={cartMap[product.id] || 0}
                        onAdd={addToCart}
                        onUpdateQty={updateQty}
                        onSelect={setSelectedProduct}
                        isWishlisted={wishlist.includes(product.id)}
                        onToggleWishlist={toggleWishlist}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>
          </section>
        </main>
      )}

      {/* Footer */}
      <Footer
        lang={lang}
        t={t}
        categories={categories}
        onSelectCategory={(catId) => {
          setSelectedCategory(catId);
          setSelectedSubcategory('all');
        }}
        onOpenOrders={() => setOrdersOpen(true)}
        onOpenCart={() => setCartOpen(true)}
        onOpenWishlist={() => setWishlistOpen(true)}
        onOpenAuth={() => setAuthOpen(true)}
        user={user}
        setActiveView={setActiveView}
      />

      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        lang={lang}
        t={t}
        onAdd={addToCart}
        isWishlisted={selectedProduct ? wishlist.includes(selectedProduct.id) : false}
        onToggleWishlist={toggleWishlist}
        user={user}
        onReviewAdded={fetchStoreData}
      />

      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        cart={cart}
        lang={lang}
        t={t}
        onUpdateQty={updateQty}
        onRemove={removeFromCart}
        promo={promo}
        setPromo={setPromo}
        storeSettings={storeSettings}
        onCheckout={() => {
          setCartOpen(false);
          setCheckoutOpen(true);
        }}
      />

      <WishlistDrawer
        isOpen={wishlistOpen}
        onClose={() => setWishlistOpen(false)}
        items={(allProducts.length > 0 ? allProducts : products).filter((p) =>
          wishlist.includes(p.id)
        )}
        lang={lang}
        t={t}
        onAdd={addToCart}
        onRemove={toggleWishlist}
        onSelectProduct={setSelectedProduct}
      />

      <CheckoutModal
        isOpen={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        cart={cart}
        promo={promo}
        user={user}
        zone={zone}
        lang={lang}
        t={t}
        storeSettings={storeSettings}
        onOrderPlaced={handleOrderPlaced}
      />

      <AuthModal
        isOpen={authOpen}
        onClose={() => setAuthOpen(false)}
        t={t}
        onAuthSuccess={handleAuthSuccess}
      />

      <OrdersModal
        isOpen={ordersOpen}
        onClose={() => setOrdersOpen(false)}
        user={user}
        lang={lang}
        t={t}
        onReorder={handleReorder}
      />

      {activeView === 'store' && !cartOpen && !checkoutOpen && (
        <FloatingCartButton
          cartCount={cartCount}
          cartSubtotal={cartSubtotal}
          lang={lang}
          t={t}
          onClick={() => setCartOpen(true)}
        />
      )}

      <ScrollToTop lang={lang} />
    </div>
  );
}
