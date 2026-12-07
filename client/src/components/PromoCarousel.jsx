import React, { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Sparkles, ShoppingCart, Eye } from 'lucide-react';
import { formatPrice } from '../i18n';

export default function PromoCarousel({ products = [], lang, t, onAdd, onSelect }) {
  const isBn = lang === 'bn';

  const slides = useMemo(() => {
    const discounted = products
      .filter((p) => p.original_price && p.original_price > p.price && p.image_url)
      .map((p) => ({
        ...p,
        discountPct: Math.round(((p.original_price - p.price) / p.original_price) * 100),
      }))
      .sort((a, b) => b.discountPct - a.discountPct)
      .slice(0, 5);

    return discounted;
  }, [products]);

  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (slides.length <= 1 || paused) return;
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % slides.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [slides.length, paused]);

  useEffect(() => {
    if (current >= slides.length && slides.length > 0) {
      setCurrent(0);
    }
  }, [slides.length, current]);

  if (slides.length === 0) return null;

  const active = slides[current];
  const gradients = [
    'from-red-950 via-rose-900 to-zinc-950',
    'from-zinc-950 via-red-900/90 to-amber-950',
    'from-rose-950 via-zinc-900 to-red-950',
    'from-emerald-950 via-zinc-900 to-red-950',
    'from-amber-950 via-red-950 to-zinc-950',
  ];
  const bgGradient = gradients[current % gradients.length];

  function prevSlide() {
    setCurrent((prev) => (prev - 1 + slides.length) % slides.length);
  }

  function nextSlide() {
    setCurrent((prev) => (prev + 1) % slides.length);
  }

  return (
    <section
      className="border-b border-zinc-200 dark:border-zinc-800/80 bg-zinc-100 dark:bg-[#09090d]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-5">
        <div
          className={`relative overflow-hidden rounded-3xl bg-gradient-to-r ${bgGradient} text-white shadow-xl border border-white/10`}
        >
          {/* Decorative glow */}
          <div className="absolute -top-20 -left-20 w-72 h-72 rounded-full bg-red-500/20 blur-3xl pointer-events-none" />
          <div className="absolute -bottom-20 -right-20 w-72 h-72 rounded-full bg-amber-500/15 blur-3xl pointer-events-none" />

          <div className="relative grid grid-cols-1 md:grid-cols-12 items-center gap-6 p-5 sm:p-8 lg:px-12 lg:py-8">
            {/* Left Copy */}
            <div className="md:col-span-7 space-y-3 sm:space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-600 text-white text-xs font-extrabold shadow-md shadow-red-600/30">
                  <Sparkles className="w-3.5 h-3.5" />
                  {isBn ? `বিশেষ ছাড় • -${active.discountPct}%` : `Special Offer • -${active.discountPct}% OFF`}
                </span>
                {(active.badge_bn || active.badge_en) && (
                  <span className="px-2.5 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] font-bold text-amber-300">
                    {isBn ? active.badge_bn : active.badge_en}
                  </span>
                )}
              </div>

              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight leading-tight">
                {isBn ? active.name_bn : active.name_en}
              </h2>

              <p className="text-xs sm:text-sm text-zinc-200/90 max-w-xl line-clamp-2">
                {isBn ? active.desc_bn : active.desc_en}
              </p>

              <div className="flex flex-wrap items-baseline gap-3 pt-1">
                <span className="text-2xl sm:text-3xl font-black text-amber-300">
                  {formatPrice(active.price, lang)}
                </span>
                <span className="text-sm sm:text-base text-zinc-300/75 line-through">
                  {formatPrice(active.original_price, lang)}
                </span>
                <span className="text-xs font-semibold text-zinc-300">
                  / {isBn ? active.unit_bn : active.unit_en}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <button
                  onClick={() => onAdd(active)}
                  disabled={active.stock <= 0}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white text-xs sm:text-sm font-bold shadow-lg shadow-red-600/30 transition-all cursor-pointer"
                >
                  <ShoppingCart className="w-4 h-4" />
                  <span>{active.stock <= 0 ? t.outOfStock : isBn ? 'ঝুড়িতে যোগ করুন' : 'Grab Offer'}</span>
                </button>
                <button
                  onClick={() => onSelect(active)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white text-xs sm:text-sm font-bold transition-all cursor-pointer"
                >
                  <Eye className="w-4 h-4" />
                  <span>{isBn ? 'বিস্তারিত' : 'Details'}</span>
                </button>
              </div>
            </div>

            {/* Right Product Image */}
            <div className="md:col-span-5 flex justify-center">
              <button
                onClick={() => onSelect(active)}
                className="relative group w-full max-w-xs sm:max-w-sm h-44 sm:h-56 rounded-2xl overflow-hidden border-2 border-white/15 shadow-2xl cursor-pointer"
              >
                <img
                  src={active.image_url}
                  alt={isBn ? active.name_bn : active.name_en}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute top-3 right-3 px-2.5 py-1 rounded-xl bg-red-600 text-white text-xs font-black shadow-lg">
                  -{active.discountPct}%
                </div>
              </button>
            </div>
          </div>

          {/* Prev / Next Controls */}
          {slides.length > 1 && (
            <>
              <button
                onClick={prevSlide}
                aria-label="Previous slide"
                className="hidden sm:flex absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/45 hover:bg-black/70 border border-white/15 text-white items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                onClick={nextSlide}
                aria-label="Next slide"
                className="hidden sm:flex absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/45 hover:bg-black/70 border border-white/15 text-white items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>

              {/* Dots */}
              <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5">
                {slides.map((s, idx) => (
                  <button
                    key={s.id}
                    onClick={() => setCurrent(idx)}
                    aria-label={`Slide ${idx + 1}`}
                    className={`h-2 rounded-full transition-all cursor-pointer ${
                      idx === current ? 'w-6 bg-red-500' : 'w-2 bg-white/40 hover:bg-white/70'
                    }`}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
