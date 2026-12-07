import React, { useState } from 'react';
import {
  Search,
  ShoppingCart,
  Sun,
  Moon,
  User,
  LogOut,
  ShieldCheck,
  PackageSearch,
  Globe,
  Menu,
  X,
  ChevronDown,
  ChevronRight,
  Layers,
  MapPin,
  Heart,
} from 'lucide-react';
import CategoryIcon from './CategoryIcon';

const ZONES = [
  'Dhaka - Dhanmondi',
  'Dhaka - Gulshan & Banani',
  'Dhaka - Uttara',
  'Dhaka - Mirpur',
  'Chattogram - GEC',
  'Sylhet - Zindabazar',
];

export default function Navbar({
  t,
  lang,
  setLang,
  darkMode,
  setDarkMode,
  search,
  setSearch,
  cartCount,
  onOpenCart,
  wishlistCount = 0,
  onOpenWishlist,
  user,
  onOpenAuth,
  onLogout,
  onOpenOrders,
  onOpenAdmin,
  activeView,
  setActiveView,
  categories = [],
  selectedCategory,
  selectedSubcategory,
  onSelectCategory,
  onSelectSubcategory,
  zone,
  setZone,
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [expandedCat, setExpandedCat] = useState(null);

  const totalCount = categories.reduce((sum, c) => sum + (Number(c.product_count) || 0), 0);

  function handleMobileSelectCategory(catId, subId = 'all') {
    setActiveView('store');
    onSelectCategory?.(catId);
    onSelectSubcategory?.(subId);
    setMobileMenuOpen(false);
    setTimeout(() => {
      document.getElementById('aisles')?.scrollIntoView({ behavior: 'smooth' });
    }, 80);
  }

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b border-zinc-200/80 dark:border-zinc-800/80 bg-white/85 dark:bg-[#0b0b0f]/85 backdrop-blur-xl">
        <div className="bg-gradient-to-r from-red-700 via-red-600 to-rose-600 text-white text-[11px] sm:text-xs py-1.5 px-3 text-center font-medium tracking-wide truncate">
          {t.freeDeliveryBanner} • {t.heroPromo}
        </div>

        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2 sm:gap-3">
          {/* Brand */}
          <button
            onClick={() => setActiveView('store')}
            className="flex items-center gap-2 sm:gap-2.5 text-left group cursor-pointer min-w-0"
          >
            <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl p-1.5 bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-md shadow-red-600/15 group-hover:scale-105 transition-transform flex items-center justify-center shrink-0">
              <img
                src="/logo.png"
                alt={t.brandName}
                className="w-full h-full object-contain"
              />
            </div>
            <div className="min-w-0">
              <div className="font-extrabold text-base sm:text-lg leading-tight tracking-tight text-zinc-900 dark:text-white truncate">
                {t.brandName}
              </div>
              <div className="text-[11px] font-medium text-red-600 dark:text-red-400 leading-tight hidden sm:block truncate">
                {t.brandTagline}
              </div>
            </div>
          </button>

          {/* Desktop Search */}
          {activeView === 'store' && (
            <div className="hidden md:flex flex-1 max-w-md relative">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t.searchPlaceholder}
                className="w-full pl-10 pr-4 py-2 rounded-xl text-sm bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-red-500/60 focus:border-red-500 transition-all"
              />
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Delivery Zone (Desktop lg+) */}
            {setZone && (
              <div className="hidden xl:flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900 text-xs font-semibold text-zinc-700 dark:text-zinc-200">
                <MapPin className="w-3.5 h-3.5 text-red-500 shrink-0" />
                <select
                  value={zone}
                  onChange={(e) => setZone(e.target.value)}
                  aria-label={t.deliveryZone}
                  className="bg-transparent text-xs font-bold focus:outline-none cursor-pointer max-w-[130px]"
                >
                  {ZONES.map((z) => (
                    <option key={z} value={z} className="bg-white dark:bg-zinc-900">
                      {z}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Language Toggle (visible on all screen sizes including mobile) */}
            <button
              onClick={() => setLang(lang === 'en' ? 'bn' : 'en')}
              title="Switch Language"
              className="flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-2 rounded-xl text-xs font-bold border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-200 hover:border-red-500/50 cursor-pointer transition-colors"
            >
              <Globe className="w-3.5 h-3.5 text-red-500" />
              <span>{lang === 'en' ? 'বাংলা' : 'EN'}</span>
            </button>

            {/* Desktop Controls (hidden on mobile < md, moved into Mobile Menu) */}

            {/* Theme Toggle (visible on tablet sm+ and desktop, and also inside mobile/tablet menu) */}
            <button
              onClick={() => setDarkMode(!darkMode)}
              title={darkMode ? t.lightMode : t.darkMode}
              className="hidden sm:flex p-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 hover:border-red-500/50 cursor-pointer transition-colors"
            >
              {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-red-600" />}
            </button>

            <button
              onClick={onOpenOrders}
              className="hidden md:flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 hover:border-red-500/50 cursor-pointer transition-colors"
            >
              <PackageSearch className="w-4 h-4 text-red-500" />
              <span>{user ? t.myOrders : t.trackOrder}</span>
            </button>

            {(user?.role === 'admin' || user?.role === 'staff') && (
              <button
                onClick={onOpenAdmin}
                className={`hidden md:flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold cursor-pointer transition-all ${
                  activeView === 'admin'
                    ? 'bg-red-600 text-white shadow-md shadow-red-600/25'
                    : 'border border-red-500/40 bg-red-500/10 text-red-600 dark:text-red-400 hover:bg-red-500/20'
                }`}
              >
                <ShieldCheck className="w-4 h-4" />
                <span className="hidden lg:inline">{t.adminPanel}</span>
              </button>
            )}

            {user ? (
              <div className="hidden md:flex items-center gap-1.5">
                <div className="hidden lg:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                  <User className="w-3.5 h-3.5 text-red-500" />
                  <span className="max-w-[90px] truncate">{user.name}</span>
                </div>
                <button
                  onClick={onLogout}
                  title={t.logout}
                  className="p-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-300 hover:text-red-500 cursor-pointer transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={onOpenAuth}
                className="hidden md:flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-200 hover:border-red-500/50 cursor-pointer transition-colors"
              >
                <User className="w-4 h-4 text-red-500" />
                <span>{t.login}</span>
              </button>
            )}

            {/* Wishlist (always visible) */}
            <button
              onClick={onOpenWishlist}
              aria-label={t.wishlistTitle}
              title={t.wishlistTitle}
              className="relative flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-200 hover:border-red-500/50 text-xs font-bold cursor-pointer transition-colors"
            >
              <Heart className={`w-4 h-4 text-red-500 ${wishlistCount > 0 ? 'fill-red-500' : ''}`} />
              <span className="hidden lg:inline">{t.wishlistTitle}</span>
              {wishlistCount > 0 && (
                <span className="px-1.5 py-0.5 text-[11px] rounded-full bg-red-600 text-white font-extrabold leading-none">
                  {wishlistCount}
                </span>
              )}
            </button>

            {/* Cart (always visible) */}
            <button
              onClick={onOpenCart}
              aria-label={t.cartTitle}
              className="relative flex items-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white text-xs font-bold shadow-lg shadow-red-600/25 cursor-pointer transition-all"
            >
              <ShoppingCart className="w-4 h-4" />
              <span className="hidden sm:inline">{t.cartTitle}</span>
              {cartCount > 0 && (
                <span className="px-1.5 py-0.5 text-[11px] rounded-full bg-white text-red-600 font-extrabold leading-none">
                  {cartCount}
                </span>
              )}
            </button>

            {/* Mobile Menu Button (right side on small screens) */}
            <button
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open Menu"
              className="md:hidden p-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 hover:border-red-500/50 cursor-pointer transition-colors"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Mobile Search */}
        {activeView === 'store' && (
          <div className="md:hidden px-3 pb-3">
            <div className="relative">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t.searchPlaceholder}
                className="w-full pl-10 pr-4 py-2 rounded-xl text-sm bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-red-500/60"
              />
            </div>
          </div>
        )}
      </header>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex justify-end">
          <div
            className="fixed inset-0 bg-black/65 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />

          <div className="relative w-full max-w-xs bg-white dark:bg-[#111117] h-full shadow-2xl border-l border-zinc-200 dark:border-zinc-800 flex flex-col">
            {/* Drawer Header */}
            <div className="px-4 py-4 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <img src="/logo.png" alt={t.brandName} className="w-8 h-8 object-contain" />
                <div>
                  <div className="font-extrabold text-sm text-zinc-900 dark:text-white">{t.brandName}</div>
                  <div className="text-[10px] text-red-500 font-semibold">{t.brandTagline}</div>
                </div>
              </div>
              <button
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close Menu"
                className="p-2 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-500 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto p-4 space-y-5">
              {/* Quick Preferences: Language & Theme */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setLang(lang === 'en' ? 'bn' : 'en')}
                  className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-bold border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 cursor-pointer"
                >
                  <Globe className="w-4 h-4 text-red-500" />
                  <span>{lang === 'en' ? 'বাংলা ভাষা' : 'English'}</span>
                </button>
                <button
                  onClick={() => setDarkMode(!darkMode)}
                  className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-bold border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 cursor-pointer"
                >
                  {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-red-600" />}
                  <span>{darkMode ? t.lightMode : t.darkMode}</span>
                </button>
              </div>

              {/* Delivery Zone in Mobile Menu */}
              {setZone && (
                <div className="flex items-center gap-2 px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900">
                  <MapPin className="w-4 h-4 text-red-500 shrink-0" />
                  <select
                    value={zone}
                    onChange={(e) => setZone(e.target.value)}
                    className="w-full bg-transparent text-xs font-bold text-zinc-800 dark:text-zinc-100 focus:outline-none"
                  >
                    {ZONES.map((z) => (
                      <option key={z} value={z} className="bg-white dark:bg-zinc-900">
                        {z}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Account & Feature Links */}
              <div className="space-y-1.5">
                <div className="text-[11px] font-extrabold uppercase tracking-wider text-zinc-400 px-1">
                  {lang === 'bn' ? 'অ্যাকাউন্ট ও সেবা' : 'Account & Features'}
                </div>

                {user ? (
                  <div className="p-3 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
                    <div className="flex items-center gap-2 min-w-0">
                      <User className="w-4 h-4 text-red-500 shrink-0" />
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-zinc-900 dark:text-white truncate">{user.name}</div>
                        <div className="text-[10px] text-zinc-500 truncate">{user.email}</div>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        onLogout();
                        setMobileMenuOpen(false);
                      }}
                      className="p-1.5 rounded-lg text-zinc-500 hover:text-red-500 cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onOpenAuth();
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-bold bg-red-600 text-white cursor-pointer"
                  >
                    <User className="w-4 h-4" />
                    <span>{t.login} / {t.register}</span>
                  </button>
                )}

                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenOrders();
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-bold bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200 cursor-pointer"
                >
                  <PackageSearch className="w-4 h-4 text-red-500" />
                  <span>{user ? t.myOrders : t.trackOrder}</span>
                </button>

                {(user?.role === 'admin' || user?.role === 'staff') && (
                  <button
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onOpenAdmin();
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-bold bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-400 cursor-pointer"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>{t.adminPanel}</span>
                  </button>
                )}
              </div>

              {/* Categories & Subcategories */}
              <div className="space-y-1.5">
                <div className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-zinc-400 px-1">
                  <Layers className="w-3.5 h-3.5 text-red-500" />
                  <span>{lang === 'bn' ? 'ক্যাটাগরি অনুযায়ী দেখুন' : 'Browse by Category'}</span>
                </div>

                <button
                  onClick={() => handleMobileSelectCategory('all', 'all')}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                    selectedCategory === 'all'
                      ? 'bg-red-600 text-white'
                      : 'bg-zinc-50 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-200'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <span className="text-lg leading-none">🛒</span>
                    <span>{t.allCategories}</span>
                  </span>
                  <span className="text-[11px] opacity-80">{totalCount}</span>
                </button>

                <div className="space-y-1">
                  {categories.map((cat) => {
                    const isCatActive = selectedCategory === cat.id;
                    const isOpen = expandedCat === cat.id || isCatActive;
                    const subs = cat.subcategories || [];

                    return (
                      <div key={cat.id} className="rounded-xl border border-zinc-200/70 dark:border-zinc-800/80 overflow-hidden">
                        <div className="flex items-center justify-between bg-zinc-50/70 dark:bg-zinc-900/60">
                          <button
                            onClick={() => handleMobileSelectCategory(cat.id, 'all')}
                            className={`flex-1 flex items-center gap-2 px-3 py-2.5 text-left text-xs font-bold cursor-pointer min-w-0 ${
                              isCatActive && selectedSubcategory === 'all'
                                ? 'text-red-600 dark:text-red-400'
                                : 'text-zinc-800 dark:text-zinc-200'
                            }`}
                          >
                            <CategoryIcon categoryId={cat.id} fallbackEmoji={cat.icon} className="w-5 h-5" emojiClassName="text-lg leading-none" />
                            <span className="truncate">{lang === 'bn' ? cat.name_bn : cat.name_en}</span>
                          </button>
                          {subs.length > 0 && (
                            <button
                              onClick={() => setExpandedCat(isOpen ? null : cat.id)}
                              className="p-2.5 text-zinc-500 cursor-pointer"
                            >
                              {isOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                            </button>
                          )}
                        </div>

                        {isOpen && subs.length > 0 && (
                          <div className="bg-white dark:bg-[#0d0d12] px-3 py-1.5 space-y-1 border-t border-zinc-200/60 dark:border-zinc-800/60">
                            {subs.map((sub) => (
                              <button
                                key={sub.id}
                                onClick={() => handleMobileSelectCategory(cat.id, sub.id)}
                                className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                                  selectedSubcategory === sub.id
                                    ? 'bg-red-600/15 text-red-600 dark:text-red-400 font-bold'
                                    : 'text-zinc-600 dark:text-zinc-400'
                                }`}
                              >
                                <span className="truncate">{lang === 'bn' ? sub.name_bn : sub.name_en}</span>
                                <span className="text-[10px] opacity-75">{sub.product_count || 0}</span>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
