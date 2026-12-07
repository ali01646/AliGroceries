import React from 'react';
import {
  Phone,
  Mail,
  MapPin,
  Clock,
  Truck,
  ShieldCheck,
  CreditCard,
} from 'lucide-react';
import { BkashIcon, NagadIcon } from './PaymentIcons';
import CategoryIcon from './CategoryIcon';

export default function Footer({
  lang,
  t,
  categories = [],
  onSelectCategory,
  onOpenOrders,
  onOpenCart,
  onOpenWishlist,
  onOpenAuth,
  user,
  setActiveView,
}) {
  const isBn = lang === 'bn';

  function handleCategoryClick(catId) {
    setActiveView('store');
    onSelectCategory(catId);
    setTimeout(() => {
      document.getElementById('aisles')?.scrollIntoView({ behavior: 'smooth' });
    }, 60);
  }

  return (
    <footer className="border-t border-zinc-200 dark:border-zinc-800/80 bg-white dark:bg-[#0b0b0f] text-zinc-600 dark:text-zinc-400">
      {/* Top Trust Strip */}
      <div className="border-b border-zinc-200/80 dark:border-zinc-800/70 bg-zinc-50/70 dark:bg-[#0f0f15]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-red-600/10 text-red-600 dark:text-red-400 flex items-center justify-center shrink-0">
              <Truck className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-bold text-zinc-900 dark:text-white">
                {isBn ? '৪৫ মিনিটে এক্সপ্রেস ডেলিভারি' : '45-Min Express Delivery'}
              </div>
              <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                {t.freeDeliveryBanner}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-600/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-bold text-zinc-900 dark:text-white">
                {isBn ? '১০০% তাজা ও খাঁটি পণ্যের নিশ্চয়তা' : '100% Fresh & Authentic'}
              </div>
              <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                {isBn ? 'সরাসরি খামার ও বিশ্বস্ত উৎস থেকে সংগৃহীত' : 'Sourced daily from trusted farms'}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
              <CreditCard className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-bold text-zinc-900 dark:text-white">
                {isBn ? 'সহজ ও নিরাপদ পেমেন্ট' : 'Flexible Payment Options'}
              </div>
              <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                {isBn ? 'ক্যাশ অন ডেলিভারি, বিকাশ, নগদ ও কার্ড' : 'Cash on Delivery, bKash/Nagad & Cards'}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        {/* Brand */}
        <div className="space-y-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl p-1.5 bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-center justify-center">
              <img src="/logo.png" alt={t.brandName} className="w-full h-full object-contain" />
            </div>
            <div>
              <div className="font-extrabold text-base text-zinc-900 dark:text-white">
                {t.brandName}
              </div>
              <div className="text-[11px] font-medium text-red-600 dark:text-red-400">
                {t.brandTagline}
              </div>
            </div>
          </div>
          <p className="text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
            {isBn
              ? 'আলী মুদিখানা — আপনার প্রতিদিনের তাজা শাকসবজি, মাছ-মাংস, চাল-ডাল ও গৃহস্থালি পণ্যের বিশ্বস্ত অনলাইন সুপারশপ।'
              : 'AliGroceries is your trusted online supershop for farm-fresh produce, river fish, aromatic rice, and daily kitchen essentials.'}
          </p>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-red-600/10 border border-red-500/20 text-[11px] font-bold text-red-600 dark:text-red-400">
            🎟️ {t.heroPromo}
          </div>
        </div>

        {/* Popular Categories */}
        <div>
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-zinc-900 dark:text-white mb-3">
            {isBn ? 'জনপ্রিয় ক্যাটাগরি' : 'Popular Aisles'}
          </h3>
          <ul className="space-y-2 text-xs">
            {categories.slice(0, 6).map((cat) => (
              <li key={cat.id}>
                <button
                  onClick={() => handleCategoryClick(cat.id)}
                  className="inline-flex items-center gap-2 hover:text-red-600 dark:hover:text-red-400 transition-colors cursor-pointer text-left"
                >
                  <CategoryIcon categoryId={cat.id} fallbackEmoji={cat.icon} className="w-4 h-4" />
                  <span>{isBn ? cat.name_bn : cat.name_en}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Customer Service */}
        <div>
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-zinc-900 dark:text-white mb-3">
            {isBn ? 'গ্রাহক সেবা ও অ্যাকাউন্ট' : 'Customer Care'}
          </h3>
          <ul className="space-y-2 text-xs">
            <li>
              <button
                onClick={onOpenOrders}
                className="hover:text-red-600 dark:hover:text-red-400 transition-colors cursor-pointer"
              >
                {t.trackOrder} / {t.myOrders}
              </button>
            </li>
            <li>
              <button
                onClick={onOpenCart}
                className="hover:text-red-600 dark:hover:text-red-400 transition-colors cursor-pointer"
              >
                {t.cartTitle}
              </button>
            </li>
            <li>
              <button
                onClick={onOpenWishlist}
                className="hover:text-red-600 dark:hover:text-red-400 transition-colors cursor-pointer"
              >
                {t.wishlistTitle}
              </button>
            </li>
            <li>
              <button
                onClick={() => handleCategoryClick('all')}
                className="hover:text-red-600 dark:hover:text-red-400 transition-colors cursor-pointer"
              >
                {t.allCategories}
              </button>
            </li>
            {!user && (
              <li>
                <button
                  onClick={onOpenAuth}
                  className="hover:text-red-600 dark:hover:text-red-400 transition-colors cursor-pointer"
                >
                  {t.login} / {t.register}
                </button>
              </li>
            )}
          </ul>
        </div>

        {/* Contact & Hours */}
        <div className="space-y-2.5">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-zinc-900 dark:text-white mb-3">
            {isBn ? 'যোগাযোগ ও ডেলিভারি' : 'Contact & Hours'}
          </h3>
          <div className="flex items-start gap-2 text-xs">
            <Phone className="w-3.5 h-3.5 text-red-500 mt-0.5 shrink-0" />
            <span>+880 1700-000001 ({isBn ? 'হটলাইন' : 'Hotline'})</span>
          </div>
          <div className="flex items-start gap-2 text-xs">
            <Mail className="w-3.5 h-3.5 text-red-500 mt-0.5 shrink-0" />
            <span>support@aligroceries.com</span>
          </div>
          <div className="flex items-start gap-2 text-xs">
            <Clock className="w-3.5 h-3.5 text-red-500 mt-0.5 shrink-0" />
            <span>{isBn ? 'প্রতিদিন সকাল ৭টা – রাত ১১টা' : 'Daily: 7:00 AM – 11:00 PM'}</span>
          </div>
          <div className="flex items-start gap-2 text-xs">
            <MapPin className="w-3.5 h-3.5 text-red-500 mt-0.5 shrink-0" />
            <span>{isBn ? 'ঢাকা, চট্টগ্রাম ও সিলেট' : 'Dhaka, Chattogram & Sylhet'}</span>
          </div>
        </div>
      </div>

      {/* Bottom Copyright Bar */}
      <div className="border-t border-zinc-200/80 dark:border-zinc-800/70 py-4 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-zinc-500 dark:text-zinc-400">
          <span>{t.footerText}</span>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mr-1">
              Pay With
            </span>
            {/* bKash */}
            <span
              title="bKash"
              aria-label="bKash"
              className="w-10 h-7 rounded-lg bg-[#E2136E]/12 border border-[#E2136E]/35 flex items-center justify-center"
            >
              <BkashIcon className="w-5 h-5" />
            </span>
            {/* Nagad */}
            <span
              title="Nagad"
              aria-label="Nagad"
              className="w-10 h-7 rounded-lg bg-[#F7941D]/12 border border-[#F7941D]/35 flex items-center justify-center"
            >
              <NagadIcon className="w-5 h-5" />
            </span>
            {/* Visa Card */}
            <span
              title="Visa Card"
              aria-label="Visa Card"
              className="w-10 h-7 rounded-lg bg-[#1A1F71]/12 dark:bg-blue-500/15 border border-blue-500/30 flex items-center justify-center"
            >
              <svg viewBox="0 0 28 18" className="w-6 h-4" aria-hidden="true">
                <rect x="1" y="2" width="26" height="14" rx="2.5" fill="#1A1F71" />
                <path d="M1 5.5h26" stroke="#F7B600" strokeWidth="2" />
                <rect x="4" y="9" width="5" height="3.5" rx="0.8" fill="#F7B600" />
                <path d="M13 11.5h10" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" opacity="0.85" />
              </svg>
            </span>
            {/* Mastercard */}
            <span
              title="Mastercard"
              aria-label="Mastercard"
              className="w-10 h-7 rounded-lg bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-center justify-center"
            >
              <svg viewBox="0 0 24 16" className="w-5 h-3.5" aria-hidden="true">
                <circle cx="9" cy="8" r="5.5" fill="#EB001B" />
                <circle cx="15" cy="8" r="5.5" fill="#F79E1B" fillOpacity="0.88" />
              </svg>
            </span>
            {/* Dutch-Bangla Bank */}
            <span
              title="Dutch-Bangla Bank"
              aria-label="Dutch-Bangla Bank"
              className="w-10 h-7 rounded-lg bg-[#008751]/12 border border-[#008751]/35 flex items-center justify-center"
            >
              <svg viewBox="0 0 24 24" className="w-4 h-4" aria-hidden="true">
                <circle cx="12" cy="12" r="9" fill="#008751" />
                <path
                  fill="#ED1C24"
                  d="M7.5 14.5c1.5-4 4.5-6.5 9-7-1 4-3.5 6.5-9 7z"
                />
                <circle cx="15" cy="9" r="1.6" fill="#FFFFFF" />
              </svg>
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
