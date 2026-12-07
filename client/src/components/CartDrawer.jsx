import React, { useState } from 'react';
import { X, Plus, Minus, Trash2, Tag, ArrowRight, ShoppingCart } from 'lucide-react';
import { formatPrice } from '../i18n';
import { api } from '../api';

export default function CartDrawer({
  isOpen,
  onClose,
  cart,
  lang,
  t,
  onUpdateQty,
  onRemove,
  promo,
  setPromo,
  onCheckout,
  storeSettings = { delivery_fee: 40, free_delivery_min: 1000 },
}) {
  const [promoInput, setPromoInput] = useState('');
  const [promoError, setPromoError] = useState('');
  const [checking, setChecking] = useState(false);

  if (!isOpen) return null;

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const discount = promo
    ? promo.type === 'percent'
      ? Math.round((subtotal * promo.value) / 100)
      : Math.min(subtotal, promo.value)
    : 0;
  const minFree = Number(storeSettings?.free_delivery_min ?? 1000);
  const feeRate = Number(storeSettings?.delivery_fee ?? 40);
  const deliveryFee = subtotal === 0 ? 0 : subtotal >= minFree ? 0 : feeRate;
  const total = Math.max(0, subtotal - discount + deliveryFee);
  const freeProgress = minFree > 0 ? Math.min(100, Math.round((subtotal / minFree) * 100)) : 100;

  async function handleApplyPromo(e) {
    e.preventDefault();
    if (!promoInput.trim()) return;
    setChecking(true);
    setPromoError('');
    try {
      const data = await api.validatePromo(promoInput.trim(), subtotal);
      setPromo(data.promo);
      setPromoInput('');
    } catch (err) {
      setPromoError(err.message);
    } finally {
      setChecking(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

      <div className="relative w-full max-w-md bg-white dark:bg-[#111117] h-full shadow-2xl border-l border-zinc-200 dark:border-zinc-800 flex flex-col">
        {/* Header */}
        <div className="px-5 py-4 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingCart className="w-5 h-5 text-red-600" />
            <h2 className="font-extrabold text-lg text-zinc-900 dark:text-white">{t.cartTitle}</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-500 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free delivery progress */}
        {cart.length > 0 && (
          <div className="px-5 py-3 bg-zinc-50 dark:bg-zinc-900/60 border-b border-zinc-200 dark:border-zinc-800">
            <div className="flex justify-between text-xs font-semibold mb-1.5 text-zinc-700 dark:text-zinc-300">
              <span>{t.freeDeliveryBanner}</span>
              <span>{freeProgress}%</span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-red-600 to-rose-500 transition-all duration-300"
                style={{ width: `${freeProgress}%` }}
              />
            </div>
          </div>
        )}

        {/* Items */}
        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-20 h-20 rounded-full bg-red-500/10 text-red-500 flex items-center justify-center text-4xl mb-4">
                🛒
              </div>
              <p className="font-bold text-base text-zinc-900 dark:text-white">{t.cartEmpty}</p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">{t.cartEmptySub}</p>
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={item.id}
                className="flex items-center gap-3 p-3 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/60 dark:bg-zinc-900/40"
              >
                <div className="w-14 h-14 rounded-xl bg-white dark:bg-zinc-800 overflow-hidden flex items-center justify-center text-2xl shrink-0">
                  {item.image_url ? (
                    <img
                      src={item.image_url}
                      alt={lang === 'bn' ? item.name_bn : item.name_en}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    item.emoji || '🛒'
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-bold text-sm text-zinc-900 dark:text-white truncate">
                    {lang === 'bn' ? item.name_bn : item.name_en}
                  </div>
                  <div className="text-xs text-zinc-500 dark:text-zinc-400">
                    {formatPrice(item.price, lang)} • {lang === 'bn' ? item.unit_bn : item.unit_en}
                  </div>
                  <div className="flex items-center gap-2 mt-2">
                    <div className="flex items-center gap-1 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg p-0.5">
                      <button
                        onClick={() => onUpdateQty(item.id, item.quantity - 1)}
                        className="w-6 h-6 flex items-center justify-center text-zinc-600 dark:text-zinc-300 hover:text-red-500 cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-5 text-center text-xs font-bold text-zinc-900 dark:text-white">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => onUpdateQty(item.id, Math.min(item.stock, item.quantity + 1))}
                        className="w-6 h-6 flex items-center justify-center text-zinc-600 dark:text-zinc-300 hover:text-red-500 cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="font-extrabold text-sm text-zinc-900 dark:text-white">
                    {formatPrice(item.price * item.quantity, lang)}
                  </div>
                  <button
                    onClick={() => onRemove(item.id)}
                    className="mt-2 text-zinc-400 hover:text-red-500 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4 ml-auto" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {cart.length > 0 && (
          <div className="p-5 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#0e0e14] space-y-4">
            {/* Promo */}
            <form onSubmit={handleApplyPromo} className="flex gap-2">
              <div className="relative flex-1">
                <Tag className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  placeholder={t.promoPlaceholder}
                  className="w-full pl-9 pr-3 py-2 rounded-xl text-xs bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white focus:outline-none focus:border-red-500"
                />
              </div>
              <button
                type="submit"
                disabled={checking}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-zinc-900 dark:bg-zinc-800 text-white hover:bg-red-600 transition-colors cursor-pointer"
              >
                {t.apply}
              </button>
            </form>
            {promoError && <p className="text-xs text-red-500 font-medium">{promoError}</p>}
            {promo && (
              <div className="flex items-center justify-between text-xs font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-3 py-1.5 rounded-lg">
                <span>
                  {t.promoApplied}: {promo.code}
                </span>
                <button onClick={() => setPromo(null)} className="underline cursor-pointer">
                  {t.cancel}
                </button>
              </div>
            )}

            {/* Totals */}
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-zinc-600 dark:text-zinc-400">
                <span>{t.subtotal}</span>
                <span>{formatPrice(subtotal, lang)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-600 dark:text-emerald-400 font-semibold">
                  <span>{t.discount}</span>
                  <span>-{formatPrice(discount, lang)}</span>
                </div>
              )}
              <div className="flex justify-between text-zinc-600 dark:text-zinc-400">
                <span>{t.deliveryFee}</span>
                <span>{deliveryFee === 0 ? t.free : formatPrice(deliveryFee, lang)}</span>
              </div>
              <div className="flex justify-between text-base font-extrabold text-zinc-900 dark:text-white pt-2 border-t border-zinc-200 dark:border-zinc-800">
                <span>{t.total}</span>
                <span className="text-red-600 dark:text-red-400">{formatPrice(total, lang)}</span>
              </div>
            </div>

            <button
              onClick={onCheckout}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-red-600/25 cursor-pointer transition-all"
            >
              <span>{t.checkoutBtn}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
