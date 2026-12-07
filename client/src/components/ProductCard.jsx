import React from 'react';
import { Plus, Minus, Star, ShoppingCart, Heart } from 'lucide-react';
import { formatPrice } from '../i18n';

export default function ProductCard({
  product,
  lang,
  t,
  qtyInCart,
  onAdd,
  onUpdateQty,
  onSelect,
  isWishlisted,
  onToggleWishlist,
}) {
  const name = lang === 'bn' ? product.name_bn : product.name_en;
  const unit = lang === 'bn' ? product.unit_bn : product.unit_en;
  const badge = lang === 'bn' ? product.badge_bn : product.badge_en;
  const discountPct =
    product.original_price && product.original_price > product.price
      ? Math.round(((product.original_price - product.price) / product.original_price) * 100)
      : 0;

  return (
    <div className="group flex flex-col rounded-2xl border border-zinc-200 dark:border-zinc-800/90 bg-white dark:bg-[#13131a] overflow-hidden hover:border-red-500/50 hover:shadow-xl hover:shadow-red-600/10 transition-all duration-300">
      {/* Visual header */}
      <button
        onClick={() => onSelect(product)}
        className="relative h-44 w-full flex items-center justify-center bg-zinc-100 dark:bg-[#1a1a24] cursor-pointer overflow-hidden"
      >
        {product.image_url ? (
          <>
            <img
              src={product.image_url}
              alt={name}
              loading="lazy"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-black/20 pointer-events-none" />
          </>
        ) : (
          <div
            className="w-24 h-24 rounded-full flex items-center justify-center text-5xl shadow-inner group-hover:scale-110 transition-transform duration-300"
            style={{
              background: `radial-gradient(circle, ${product.accent_color || '#dc2626'}22 0%, transparent 72%)`,
            }}
          >
            {product.emoji || '🛒'}
          </div>
        )}

        {badge && (
          <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[11px] font-bold bg-zinc-900/85 dark:bg-white/10 text-white backdrop-blur-md border border-white/10">
            {badge}
          </span>
        )}

        {discountPct > 0 && (
          <span className="absolute top-3 right-3 px-2 py-1 rounded-full text-[11px] font-extrabold bg-red-600 text-white shadow-md">
            -{discountPct}%
          </span>
        )}

        {onToggleWishlist && (
          <span
            role="button"
            tabIndex={0}
            onClick={(e) => {
              e.stopPropagation();
              onToggleWishlist(product.id);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.stopPropagation();
                onToggleWishlist(product.id);
              }
            }}
            title={t.wishlistTitle}
            className={`absolute bottom-2.5 right-2.5 p-2 rounded-full backdrop-blur-md border transition-all cursor-pointer ${
              isWishlisted
                ? 'bg-red-600 border-red-500 text-white shadow-md'
                : 'bg-black/45 border-white/15 text-white hover:bg-red-600/80'
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${isWishlisted ? 'fill-white' : ''}`} />
          </span>
        )}
      </button>

      {/* Body */}
      <div className="p-4 flex flex-col flex-1 justify-between gap-3">
        <div>
          <div className="flex items-center justify-between gap-2 text-xs text-zinc-500 dark:text-zinc-400 mb-1">
            <span className="font-medium">{unit}</span>
            <span className="flex items-center gap-1 text-amber-500 font-semibold">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              {product.rating}
            </span>
          </div>

          <button
            onClick={() => onSelect(product)}
            className="text-left font-bold text-base text-zinc-900 dark:text-zinc-100 group-hover:text-red-600 dark:group-hover:text-red-400 transition-colors line-clamp-1 cursor-pointer"
          >
            {name}
          </button>

          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 line-clamp-2">
            {lang === 'bn' ? product.desc_bn : product.desc_en}
          </p>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-zinc-100 dark:border-zinc-800/80">
          <div>
            <div className="text-lg font-extrabold text-zinc-900 dark:text-white">
              {formatPrice(product.price, lang)}
            </div>
            {product.original_price && product.original_price > product.price && (
              <div className="text-xs text-zinc-400 line-through">
                {formatPrice(product.original_price, lang)}
              </div>
            )}
          </div>

          {product.stock <= 0 ? (
            <span className="px-3 py-1.5 rounded-xl text-xs font-bold bg-zinc-200 dark:bg-zinc-800 text-zinc-500">
              {t.outOfStock}
            </span>
          ) : qtyInCart > 0 ? (
            <div className="flex items-center gap-1.5 bg-red-600 text-white rounded-xl p-1 shadow-md shadow-red-600/25">
              <button
                onClick={() => onUpdateQty(product.id, qtyInCart - 1)}
                className="w-7 h-7 rounded-lg hover:bg-red-700 flex items-center justify-center cursor-pointer"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="w-6 text-center text-xs font-extrabold">{qtyInCart}</span>
              <button
                onClick={() => onUpdateQty(product.id, Math.min(product.stock, qtyInCart + 1))}
                className="w-7 h-7 rounded-lg hover:bg-red-700 flex items-center justify-center cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => onAdd(product)}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold shadow-md shadow-red-600/20 cursor-pointer transition-all active:scale-95"
            >
              <ShoppingCart className="w-3.5 h-3.5" />
              <span>{t.addToCart}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
