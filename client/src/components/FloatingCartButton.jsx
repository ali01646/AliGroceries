import React from 'react';
import { formatPrice } from '../i18n';

function TrolleyIcon({ className = 'w-7 h-7' }) {
  return (
    <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="aliChrome" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#d4d4d8" />
          <stop offset="50%" stopColor="#71717a" />
          <stop offset="100%" stopColor="#3f3f46" />
        </linearGradient>
      </defs>

      {/* Handle & frame */}
      <path
        d="M10 14h5.5l6.5 24h26l5-16.5H18"
        stroke="url(#aliChrome)"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Red handle grip */}
      <rect
        x="5"
        y="11"
        width="7.5"
        height="4.8"
        rx="2.4"
        transform="rotate(24 5 11)"
        fill="#ef4444"
      />

      {/* Wire basket horizontal & vertical ribs */}
      <path
        d="M19.5 27h31.8M21 32.5h28.8"
        stroke="#52525b"
        strokeOpacity="0.85"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M25 21.5l2 16.5M31.5 21.5l1.2 16.5M38 21.5l.4 16.5M44.5 21.5l-.6 16.5M50.5 21.5l-1.5 16.5"
        stroke="#52525b"
        strokeOpacity="0.85"
        strokeWidth="1.3"
        strokeLinecap="round"
      />

      {/* Lower chassis */}
      <path
        d="M28 38l-6.5 6.5c-1.2 1.2-.4 3.2 1.3 3.2H49"
        stroke="url(#aliChrome)"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Red wheel forks */}
      <path d="M22.5 47.5h5l-1 4.5h-3z" fill="#ef4444" />
      <path d="M41.5 47.5h5l-1 4.5h-3z" fill="#ef4444" />

      {/* Wheels */}
      <circle cx="25" cy="53.5" r="3.8" fill="#27272a" />
      <circle cx="25" cy="53.5" r="1.4" fill="#d4d4d8" />
      <circle cx="44" cy="53.5" r="3.8" fill="#27272a" />
      <circle cx="44" cy="53.5" r="1.4" fill="#d4d4d8" />
    </svg>
  );
}

export default function FloatingCartButton({
  cartCount = 0,
  cartSubtotal = 0,
  lang = 'en',
  t,
  onClick,
}) {
  const isBn = lang === 'bn';
  const countText = isBn
    ? `${cartCount.toLocaleString('bn-BD')} টি পণ্য`
    : `${cartCount} ${cartCount === 1 ? 'item' : 'items'}`;

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`${t.cartTitle} (${countText})`}
      title={t.cartTitle}
      className="fixed bottom-20 right-5 z-40 flex items-center gap-2.5 pl-2.5 pr-4 py-2 rounded-2xl bg-zinc-900 dark:bg-zinc-900/95 hover:bg-zinc-800 text-white border border-red-500/40 shadow-xl shadow-black/30 backdrop-blur-md transition-all hover:-translate-y-0.5 active:scale-95 cursor-pointer group"
    >
      <div className="relative w-11 h-11 rounded-xl bg-gradient-to-br from-rose-50 via-red-50/90 to-rose-100 border border-red-300/70 flex items-center justify-center shrink-0 shadow-md shadow-red-950/20 group-hover:scale-105 transition-transform">
        <TrolleyIcon className="w-8 h-8" />
        <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1 rounded-full bg-red-600 text-white text-[11px] font-black flex items-center justify-center shadow ring-2 ring-zinc-900">
          {isBn ? cartCount.toLocaleString('bn-BD') : cartCount}
        </span>
      </div>

      <div className="text-left leading-tight">
        <div className="text-[11px] font-bold text-zinc-300">{countText}</div>
        <div className="text-sm font-extrabold text-amber-300">
          {formatPrice(cartSubtotal, lang)}
        </div>
      </div>
    </button>
  );
}
