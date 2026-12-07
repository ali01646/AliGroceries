import React, { useEffect, useMemo, useState } from 'react';
import { X, Star, ShoppingCart, Heart, Send, ChevronLeft, ChevronRight } from 'lucide-react';
import { api } from '../api';
import { formatPrice } from '../i18n';

export default function ProductDetailModal({
  product,
  onClose,
  lang,
  t,
  onAdd,
  isWishlisted,
  onToggleWishlist,
  user,
  onReviewAdded,
}) {
  const [reviews, setReviews] = useState([]);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewerName, setReviewerName] = useState(user?.name || '');
  const [submitting, setSubmitting] = useState(false);
  const [activeImgIdx, setActiveImgIdx] = useState(0);

  const images = useMemo(() => {
    if (!product) return [];
    if (Array.isArray(product.images) && product.images.length > 0) {
      return product.images;
    }
    return product.image_url ? [product.image_url] : [];
  }, [product]);

  useEffect(() => {
    setActiveImgIdx(0);
    if (!product) return;
    api.getReviews(product.id).then((d) => setReviews(d.reviews || [])).catch(() => {});
  }, [product]);

  if (!product) return null;

  async function handleSubmitReview(e) {
    e.preventDefault();
    if (!comment.trim()) return;
    setSubmitting(true);
    try {
      const data = await api.addReview(product.id, {
        reviewer_name: reviewerName || user?.name || 'Shopper',
        rating,
        comment,
      });
      setReviews((prev) => [data.review, ...prev]);
      setComment('');
      onReviewAdded?.();
    } catch {
      // ignore
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/65 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-lg rounded-3xl bg-white dark:bg-[#13131a] border border-zinc-200 dark:border-zinc-800 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        <div className="relative h-56 shrink-0 flex items-center justify-center bg-zinc-100 dark:bg-[#1a1a24] overflow-hidden">
          {images.length > 0 ? (
            <img
              src={images[activeImgIdx] || images[0]}
              alt={lang === 'bn' ? product.name_bn : product.name_en}
              className="w-full h-full object-cover transition-all duration-300"
            />
          ) : (
            <span className="text-6xl">{product.emoji}</span>
          )}

          {images.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => setActiveImgIdx((i) => (i - 1 + images.length) % images.length)}
                aria-label="Previous image"
                className="absolute left-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/55 hover:bg-black/75 text-white cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setActiveImgIdx((i) => (i + 1) % images.length)}
                aria-label="Next image"
                className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/55 hover:bg-black/75 text-white cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
              <span className="absolute bottom-3 right-3 px-2 py-0.5 rounded-lg bg-black/65 text-white text-[11px] font-bold">
                {activeImgIdx + 1} / {images.length}
              </span>
            </>
          )}

          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-xl bg-black/55 text-white cursor-pointer hover:bg-black/75"
          >
            <X className="w-4 h-4" />
          </button>
          <button
            onClick={() => onToggleWishlist(product.id)}
            className={`absolute top-4 left-4 p-2 rounded-xl border cursor-pointer ${
              isWishlisted
                ? 'bg-red-600 border-red-500 text-white'
                : 'bg-black/55 border-white/15 text-white'
            }`}
          >
            <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-white' : ''}`} />
          </button>
        </div>

        {/* Multi-image thumbnail strip */}
        {images.length > 1 && (
          <div className="px-5 py-2.5 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#0e0e14] flex items-center gap-2 overflow-x-auto shrink-0">
            {images.map((src, idx) => (
              <button
                key={`${src}-${idx}`}
                type="button"
                onClick={() => setActiveImgIdx(idx)}
                className={`w-12 h-12 rounded-xl overflow-hidden border-2 shrink-0 cursor-pointer transition-all ${
                  idx === activeImgIdx
                    ? 'border-red-600 ring-2 ring-red-600/30 scale-105'
                    : 'border-zinc-200 dark:border-zinc-800 opacity-70 hover:opacity-100'
                }`}
              >
                <img src={src} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        )}

        <div className="p-6 overflow-y-auto space-y-5">
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
              <span>{lang === 'bn' ? product.unit_bn : product.unit_en}</span>
              <span className="flex items-center gap-1 text-amber-500 font-bold">
                <Star className="w-3.5 h-3.5 fill-amber-400" />
                {product.rating} ({product.reviews_count} {t.reviews})
              </span>
            </div>

            <h3 className="text-xl font-extrabold text-zinc-900 dark:text-white">
              {lang === 'bn' ? product.name_bn : product.name_en}
            </h3>
            <p className="text-sm text-zinc-600 dark:text-zinc-300">
              {lang === 'bn' ? product.desc_bn : product.desc_en}
            </p>

            <div className="flex items-center justify-between pt-3 border-t border-zinc-200 dark:border-zinc-800">
              <div>
                <div className="text-2xl font-extrabold text-red-600 dark:text-red-400">
                  {formatPrice(product.price, lang)}
                </div>
                <div className="text-xs text-zinc-500">
                  {product.stock > 0 ? `${product.stock} ${t.left}` : t.outOfStock}
                </div>
              </div>
              <button
                disabled={product.stock <= 0}
                onClick={() => {
                  onAdd(product);
                  onClose();
                }}
                className="flex items-center gap-2 px-5 py-3 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-sm cursor-pointer disabled:opacity-50"
              >
                <ShoppingCart className="w-4 h-4" />
                <span>{t.addToCart}</span>
              </button>
            </div>
          </div>

          {/* Reviews Section */}
          <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800 space-y-3">
            <h4 className="text-sm font-extrabold text-zinc-900 dark:text-white">{t.customerReviews}</h4>

            <form onSubmit={handleSubmitReview} className="space-y-2 p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-900/70 border border-zinc-200 dark:border-zinc-800">
              <div className="flex items-center justify-between gap-2">
                <input
                  value={reviewerName}
                  onChange={(e) => setReviewerName(e.target.value)}
                  placeholder={t.fullName}
                  className="flex-1 px-3 py-1.5 rounded-lg text-xs bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white"
                />
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      type="button"
                      key={n}
                      onClick={() => setRating(n)}
                      className="cursor-pointer"
                    >
                      <Star
                        className={`w-4 h-4 ${n <= rating ? 'fill-amber-400 text-amber-400' : 'text-zinc-400'}`}
                      />
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex gap-2">
                <input
                  required
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder={t.writeReview}
                  className="flex-1 px-3 py-1.5 rounded-lg text-xs bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{t.submitReview}</span>
                </button>
              </div>
            </form>

            <div className="space-y-2 max-h-40 overflow-y-auto">
              {reviews.length === 0 ? (
                <p className="text-xs text-zinc-500 dark:text-zinc-400">{t.noReviewsYet}</p>
              ) : (
                reviews.map((r) => (
                  <div
                    key={r.id}
                    className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-900/50 border border-zinc-200/70 dark:border-zinc-800/70 text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-zinc-900 dark:text-white">{r.reviewer_name}</span>
                      <span className="flex items-center gap-0.5 text-amber-500 font-bold">
                        <Star className="w-3 h-3 fill-amber-400" /> {r.rating}
                      </span>
                    </div>
                    <p className="text-zinc-600 dark:text-zinc-300">{r.comment}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
