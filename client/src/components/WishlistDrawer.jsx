import React from 'react';
import { X, Heart, ShoppingCart, Trash2 } from 'lucide-react';
import { formatPrice } from '../i18n';

export default function WishlistDrawer({
  isOpen,
  onClose,
  items = [],
  lang,
  t,
  onAdd,
  onRemove,
  onSelectProduct,
}) {
  if (!isOpen) return null;

  const isBn = lang === 'bn';

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

      <div className="relative w-full max-w-md bg-white dark:bg-[#111117] h-full shadow-2xl border-l border-zinc-200 dark:border-zinc-800 flex flex-col">
        {/* Header */}
        <div className="px-5 py-4 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Heart className="w-5 h-5 text-red-600 fill-red-600" />
            <h2 className="font-extrabold text-lg text-zinc-900 dark:text-white">
              {t.wishlistTitle} ({items.length})
            </h2>
          </div>
          <button
            onClick={onClose}
            aria-label={t.close}
            className="p-2 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-500 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12 space-y-3">
              <div className="w-16 h-16 rounded-2xl bg-red-600/10 text-red-500 flex items-center justify-center">
                <Heart className="w-8 h-8" />
              </div>
              <div className="font-bold text-zinc-900 dark:text-white">
                {isBn ? 'আপনার পছন্দের তালিকা খালি' : 'Your wishlist is empty'}
              </div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 max-w-xs">
                {isBn
                  ? 'পছন্দের পণ্যগুলোর ❤️ আইকনে ক্লিক করে এখানে সংরক্ষণ করুন।'
                  : 'Tap the ❤️ icon on any product to save it here for later.'}
              </p>
            </div>
          ) : (
            items.map((item) => {
              const name = isBn ? item.name_bn : item.name_en;
              const unit = isBn ? item.unit_bn : item.unit_en;
              return (
                <div
                  key={item.id}
                  className="p-3 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#171720] flex items-center gap-3"
                >
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onSelectProduct?.(item);
                    }}
                    className="w-14 h-14 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 overflow-hidden flex items-center justify-center shrink-0 cursor-pointer"
                  >
                    {item.image_url ? (
                      <img src={item.image_url} alt={name} className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-2xl">{item.emoji || '🛒'}</span>
                    )}
                  </button>

                  <div className="flex-1 min-w-0">
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onSelectProduct?.(item);
                      }}
                      className="font-bold text-sm text-zinc-900 dark:text-white truncate block text-left hover:text-red-600 dark:hover:text-red-400 cursor-pointer w-full"
                    >
                      {name}
                    </button>
                    <div className="text-xs text-zinc-500 dark:text-zinc-400">{unit}</div>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-sm font-extrabold text-red-600 dark:text-red-400">
                        {formatPrice(item.price, lang)}
                      </span>
                      {item.original_price && item.original_price > item.price && (
                        <span className="text-[11px] text-zinc-400 line-through">
                          {formatPrice(item.original_price, lang)}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      disabled={item.stock <= 0}
                      onClick={() => onAdd(item)}
                      title={t.addToCart}
                      className="px-2.5 py-2 rounded-xl bg-red-600 hover:bg-red-500 disabled:opacity-40 text-white text-xs font-bold flex items-center gap-1 cursor-pointer transition-colors"
                    >
                      <ShoppingCart className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">{t.addToCart}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemove(item.id)}
                      title={t.delete}
                      aria-label={t.delete}
                      className="p-2 rounded-xl text-zinc-400 hover:text-red-500 hover:bg-red-500/10 cursor-pointer transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
