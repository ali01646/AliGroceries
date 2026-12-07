import React, { useState } from 'react';
import { X, CheckCircle2, Truck, Printer } from 'lucide-react';
import { BkashIcon, NagadIcon, CashOnDeliveryHandIcon } from './PaymentIcons';
import DemoPaymentModal from './DemoPaymentModal';
import { api } from '../api';
import { formatPrice } from '../i18n';
import { printOrderReceipt } from '../utils/printReceipt';

export default function CheckoutModal({
  isOpen,
  onClose,
  cart,
  promo,
  user,
  zone,
  lang,
  t,
  onOrderPlaced,
  storeSettings = { delivery_fee: 40, free_delivery_min: 1000 },
}) {
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [address, setAddress] = useState('');
  const [slot, setSlot] = useState('Express (45 mins)');
  const [payment, setPayment] = useState('cod');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState(null);
  const [gatewayOpen, setGatewayOpen] = useState(false);

  if (!isOpen) return null;

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const discount = promo
    ? promo.type === 'percent'
      ? Math.round((subtotal * promo.value) / 100)
      : Math.min(subtotal, promo.value)
    : 0;
  const minFree = Number(storeSettings?.free_delivery_min ?? 1000);
  const feeRate = Number(storeSettings?.delivery_fee ?? 40);
  const deliveryFee = subtotal >= minFree ? 0 : feeRate;
  const total = Math.max(0, subtotal - discount + deliveryFee);

  async function submitOrder(paymentResult = null) {
    setError('');
    setSubmitting(true);
    try {
      const payload = {
        customer_name: name,
        customer_phone: phone,
        delivery_address: address,
        delivery_zone: zone,
        delivery_slot: slot,
        payment_method: paymentResult?.provider || payment,
        payment_status: paymentResult?.payment_status || 'unpaid',
        transaction_id: paymentResult?.transaction_id || null,
        promo_code: promo?.code || null,
        notes,
        items: cart.map((i) => ({ product_id: i.id, quantity: i.quantity })),
      };
      const data = await api.placeOrder(payload);
      setConfirmedOrder(data.order);
      onOrderPlaced(data.order);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (payment === 'bkash' || payment === 'card') {
      setGatewayOpen(true);
      return;
    }
    await submitOrder();
  }

  function handleClose() {
    setConfirmedOrder(null);
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/65 backdrop-blur-sm" onClick={handleClose} />

      <div className="relative w-full max-w-lg rounded-3xl bg-white dark:bg-[#13131a] border border-zinc-200 dark:border-zinc-800 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        <div className="px-6 py-4 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
          <h2 className="font-extrabold text-lg text-zinc-900 dark:text-white">
            {confirmedOrder ? t.orderSuccessTitle : t.checkoutTitle}
          </h2>
          <button
            onClick={handleClose}
            className="p-2 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-500 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto">
          {confirmedOrder ? (
            <div className="text-center py-4 space-y-4">
              <div className="w-16 h-16 rounded-full bg-emerald-500/15 text-emerald-500 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <div>
                <h3 className="text-xl font-extrabold text-zinc-900 dark:text-white">
                  {t.orderSuccessTitle}
                </h3>
                <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">{t.orderSuccessSub}</p>
              </div>
              <div className="p-4 rounded-2xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 space-y-1.5">
                <div className="text-xs text-zinc-500 dark:text-zinc-400">{t.orderCodeLabel}</div>
                <div className="text-2xl font-black tracking-wider text-red-600 dark:text-red-400">
                  {confirmedOrder.order_code}
                </div>
                <div className="text-sm font-bold text-zinc-900 dark:text-white">
                  {t.total}: {formatPrice(confirmedOrder.total, lang)}
                </div>
                {confirmedOrder.transaction_id && (
                  <div className="pt-2 border-t border-zinc-200 dark:border-zinc-800 text-xs">
                    <span className="inline-block px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 font-bold mb-1">
                      Paid (Sandbox)
                    </span>
                    <div className="font-mono text-[11px] text-zinc-600 dark:text-zinc-300">
                      TXN: {confirmedOrder.transaction_id}
                    </div>
                  </div>
                )}
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => printOrderReceipt(confirmedOrder, lang)}
                  className="flex-1 py-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-100 dark:bg-zinc-900 text-zinc-900 dark:text-white font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Printer className="w-4 h-4 text-red-500" />
                  <span>{t.printReceipt}</span>
                </button>
                <button
                  onClick={handleClose}
                  className="flex-1 py-3 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-sm cursor-pointer"
                >
                  {t.close}
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-500 text-xs font-semibold">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                    {t.fullName}
                  </label>
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white focus:outline-none focus:border-red-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                    {t.phone}
                  </label>
                  <input
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="017XXXXXXXX"
                    className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white focus:outline-none focus:border-red-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                  {t.address}
                </label>
                <textarea
                  required
                  rows={2}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white focus:outline-none focus:border-red-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                  <Truck className="w-3.5 h-3.5 inline mr-1 text-red-500" />
                  {t.deliverySlot}
                </label>
                <select
                  value={slot}
                  onChange={(e) => setSlot(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white focus:outline-none focus:border-red-500"
                >
                  <option value="Express (45 mins)">{t.slotExpress}</option>
                  <option value="Evening (5 PM - 8 PM)">{t.slotEvening}</option>
                  <option value="Tomorrow Morning (8 AM - 11 AM)">{t.slotMorning}</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1.5">
                  {t.paymentMethod}
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    {
                      id: 'cod',
                      label: t.payCod,
                      renderIcon: () => <CashOnDeliveryHandIcon className="w-8 h-7" />,
                    },
                    {
                      id: 'bkash',
                      label: t.payBkash,
                      renderIcon: () => (
                        <span className="flex items-center gap-1.5" aria-hidden="true">
                          <BkashIcon className="w-5 h-5" />
                          <NagadIcon className="w-5 h-5" />
                        </span>
                      ),
                    },
                    {
                      id: 'card',
                      label: t.payCard,
                      renderIcon: () => (
                        /* Combined Debit / Credit / Visa / Mastercard icon */
                        <svg viewBox="0 0 36 22" className="w-8 h-5" aria-hidden="true">
                          {/* Back card (Visa style) */}
                          <rect x="1" y="2" width="24" height="15" rx="2.5" fill="#1A1F71" stroke="#3B82F6" strokeWidth="0.8" />
                          <path d="M1 5.5h24" stroke="#F7B600" strokeWidth="1.8" />
                          <rect x="3.5" y="9" width="4.5" height="3" rx="0.6" fill="#F7B600" />
                          {/* Front overlapping card (Mastercard style) */}
                          <rect x="11" y="6" width="24" height="15" rx="2.5" fill="#27272A" stroke="#71717A" strokeWidth="0.8" />
                          <rect x="13.5" y="9.5" width="4.5" height="3" rx="0.6" fill="#D4D4D8" />
                          <circle cx="26.5" cy="16" r="3.2" fill="#EB001B" />
                          <circle cx="30" cy="16" r="3.2" fill="#F79E1B" fillOpacity="0.9" />
                        </svg>
                      ),
                    },
                  ].map((m) => (
                    <button
                      type="button"
                      key={m.id}
                      onClick={() => setPayment(m.id)}
                      className={`p-2.5 rounded-xl border text-xs font-bold flex flex-col items-center justify-center gap-1.5 cursor-pointer transition-all ${
                        payment === m.id
                          ? 'border-red-600 bg-red-600/10 text-red-600 dark:text-red-400'
                          : 'border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400'
                      }`}
                    >
                      {m.renderIcon()}
                      <span className="text-center leading-tight">{m.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                  {t.orderNotes}
                </label>
                <input
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl text-sm bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white focus:outline-none focus:border-red-500"
                />
              </div>

              <div className="p-3.5 rounded-2xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
                <span className="font-bold text-sm text-zinc-700 dark:text-zinc-300">{t.total}</span>
                <span className="text-xl font-extrabold text-red-600 dark:text-red-400">
                  {formatPrice(total, lang)}
                </span>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white font-bold text-sm shadow-lg shadow-red-600/25 cursor-pointer disabled:opacity-60"
              >
                {submitting ? t.placingOrder : t.placeOrder}
              </button>
            </form>
          )}
        </div>
      </div>

      <DemoPaymentModal
        isOpen={gatewayOpen}
        onClose={() => setGatewayOpen(false)}
        method={payment}
        amount={total}
        customerName={name}
        customerPhone={phone}
        lang={lang}
        onSuccess={async (paymentResult) => {
          setGatewayOpen(false);
          await submitOrder(paymentResult);
        }}
      />
    </div>
  );
}
