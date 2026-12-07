import React, { useEffect, useState } from 'react';
import { Flame, Clock, ShoppingCart } from 'lucide-react';
import { formatPrice } from '../i18n';

export default function FlashDeals({ products, lang, t, onAdd, onSelect }) {
  const [secondsLeft, setSecondsLeft] = useState(4 * 3600 + 22 * 60 + 15);

  useEffect(() => {
    const id = setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 4 * 3600));
    }, 1000);
    return () => clearInterval(id);
  }, []);

  const deals = products.filter((p) => p.original_price && p.original_price > p.price).slice(0, 6);
  if (deals.length === 0) return null;

  const hrs = String(Math.floor(secondsLeft / 3600)).padStart(2, '0');
  const mins = String(Math.floor((secondsLeft % 3600) / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
      <div className="rounded-3xl border border-red-500/25 bg-gradient-to-r from-red-600/10 via-rose-500/5 to-transparent dark:from-red-950/35 dark:via-[#14141c] dark:to-[#111117] p-4 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-red-600 text-white flex items-center justify-center shadow-md shadow-red-600/30">
              <Flame className="w-5 h-5" />
            </div>
            <h2 className="text-lg sm:text-xl font-extrabold text-zinc-900 dark:text-white">
              {t.flashDealsTitle}
            </h2>
          </div>

          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-zinc-900 dark:bg-black/60 text-white text-xs font-bold border border-red-500/30">
            <Clock className="w-3.5 h-3.5 text-red-400" />
            <span className="text-zinc-300">{t.flashEndsIn}:</span>
            <span className="font-mono text-red-400 tracking-wider">
              {hrs}:{mins}:{secs}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {deals.map((p) => {
            const pct = Math.round(((p.original_price - p.price) / p.original_price) * 100);
            return (
              <div
                key={p.id}
                className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#13131a] p-2.5 flex flex-col justify-between gap-2 hover:border-red-500/50 transition-all"
              >
                <button onClick={() => onSelect(p)} className="relative text-left cursor-pointer group">
                  <img
                    src={p.image_url}
                    alt={lang === 'bn' ? p.name_bn : p.name_en}
                    className="w-full h-24 rounded-xl object-cover group-hover:scale-105 transition-transform"
                  />
                  <span className="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded-md text-[10px] font-extrabold bg-red-600 text-white">
                    -{pct}%
                  </span>
                  <div className="mt-2 font-bold text-xs text-zinc-900 dark:text-white line-clamp-1">
                    {lang === 'bn' ? p.name_bn : p.name_en}
                  </div>
                </button>

                <div className="flex items-center justify-between gap-1 pt-1">
                  <div>
                    <div className="text-sm font-extrabold text-red-600 dark:text-red-400">
                      {formatPrice(p.price, lang)}
                    </div>
                    <div className="text-[10px] text-zinc-400 line-through">
                      {formatPrice(p.original_price, lang)}
                    </div>
                  </div>
                  <button
                    onClick={() => onAdd(p)}
                    title={t.addToCart}
                    className="p-2 rounded-xl bg-red-600 hover:bg-red-500 text-white cursor-pointer"
                  >
                    <ShoppingCart className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
