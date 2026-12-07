import React, { useEffect, useState } from 'react';
import { X, Search, Package, RotateCcw, Printer } from 'lucide-react';
import { api } from '../api';
import { formatPrice } from '../i18n';
import { printOrderReceipt } from '../utils/printReceipt';

export default function OrdersModal({ isOpen, onClose, user, lang, t, onReorder }) {
  const [orders, setOrders] = useState([]);
  const [trackCode, setTrackCode] = useState('');
  const [tracked, setTracked] = useState(null);
  const [trackError, setTrackError] = useState('');

  useEffect(() => {
    if (isOpen && user) {
      api.getMyOrders().then((d) => setOrders(d.orders || [])).catch(() => {});
    }
  }, [isOpen, user]);

  if (!isOpen) return null;

  const statusLabel = (status) => {
    const map = {
      pending: t.statusPending,
      processing: t.statusProcessing,
      out_for_delivery: t.statusOutForDelivery,
      delivered: t.statusDelivered,
      cancelled: t.statusCancelled,
    };
    return map[status] || status;
  };

  async function handleTrack(e) {
    e.preventDefault();
    if (!trackCode.trim()) return;
    setTrackError('');
    setTracked(null);
    try {
      const data = await api.trackOrder(trackCode.trim());
      setTracked(data.order);
    } catch (err) {
      setTrackError(err.message);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/65 backdrop-blur-sm" onClick={onClose} />

      <div className="relative w-full max-w-2xl rounded-3xl bg-white dark:bg-[#13131a] border border-zinc-200 dark:border-zinc-800 shadow-2xl overflow-hidden max-h-[85vh] flex flex-col">
        <div className="px-6 py-4 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Package className="w-5 h-5 text-red-600" />
            <h2 className="font-extrabold text-lg text-zinc-900 dark:text-white">
              {user ? t.myOrders : t.trackOrder}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-500 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-6">
          {/* Public Order Tracker */}
          <form onSubmit={handleTrack} className="flex gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                value={trackCode}
                onChange={(e) => setTrackCode(e.target.value)}
                placeholder={t.trackPlaceholder}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl text-sm bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white focus:outline-none focus:border-red-500"
              />
            </div>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-sm font-bold cursor-pointer"
            >
              {t.trackBtn}
            </button>
          </form>

          {trackError && <p className="text-xs text-red-500 font-semibold">{trackError}</p>}

          {tracked && (
            <div className="p-4 rounded-2xl border border-red-500/40 bg-red-500/5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-extrabold text-red-600 dark:text-red-400">{tracked.order_code}</span>
                <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-red-600 text-white">
                  {statusLabel(tracked.status)}
                </span>
              </div>
              <div className="text-xs text-zinc-600 dark:text-zinc-300">
                {tracked.delivery_slot} • {formatPrice(tracked.total, lang)}
              </div>
            </div>
          )}

          {/* User Order History */}
          {user && (
            <div className="space-y-3">
              {orders.length === 0 ? (
                <p className="text-sm text-zinc-500 dark:text-zinc-400 text-center py-6">{t.noOrders}</p>
              ) : (
                orders.map((order) => (
                  <div
                    key={order.id}
                    className="p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="font-extrabold text-sm text-zinc-900 dark:text-white">
                          {order.order_code}
                        </span>
                        <span className="text-xs text-zinc-500 ml-2">{order.delivery_slot}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                            order.payment_status === 'paid'
                              ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                              : 'bg-zinc-200 dark:bg-zinc-800 text-zinc-500'
                          }`}
                        >
                          {order.payment_status === 'paid' ? 'Paid' : 'COD'}
                        </span>
                        <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-red-600/15 text-red-600 dark:text-red-400">
                          {statusLabel(order.status)}
                        </span>
                      </div>
                    </div>
                    {order.transaction_id && (
                      <div className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400">
                        TXN: {order.transaction_id}
                      </div>
                    )}
                    <div className="text-xs text-zinc-600 dark:text-zinc-400">
                      {order.items?.map((i) => `${lang === 'bn' ? i.name_bn : i.name_en} ×${i.quantity}`).join(', ')}
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t border-zinc-200/70 dark:border-zinc-800">
                      <div className="text-sm font-extrabold text-zinc-900 dark:text-white">
                        {t.total}: {formatPrice(order.total, lang)}
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => printOrderReceipt(order, lang)}
                          className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 cursor-pointer"
                        >
                          <Printer className="w-3.5 h-3.5 text-red-500" />
                          <span>{t.printReceipt}</span>
                        </button>
                        {onReorder && (
                          <button
                            onClick={() => {
                              onReorder(order.items || []);
                              onClose();
                            }}
                            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-red-600 hover:bg-red-500 text-white cursor-pointer"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            <span>{t.reorder}</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
