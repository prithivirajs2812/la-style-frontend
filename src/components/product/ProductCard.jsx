// src/components/product/ProductCard.jsx
// One card design for every page: 4:5 editorial image, quiet type, gold/plum accents.
// `pop` is accepted for backwards compatibility but no longer changes the look.

import { useState } from 'react';
import { Link } from 'react-router-dom';
import QuickViewModal from './QuickViewModal';
import WishlistHeart from './WishlistHeart';
import { colorSwatches, colorToCss } from '../../utils/colors';
import { formatPrice } from '../../utils/formatPrice';
import { motion, useReducedMotion } from 'framer-motion';
import useImageMorphStore from '../../store/useImageMorphStore';
import { gridItem } from '../../utils/motionVariants';
import { stockState } from '../../utils/stock';

const MotionLink = motion.create(Link);
const NEW_WINDOW_MS = 14 * 24 * 60 * 60 * 1000;

const validImage = (img) => typeof img === 'string' && img.trim() !== '';

// The backend sends averageRating (null until a product has reviews) and reviewCount.
function ratingOf(product) {
  const r = Number(product.averageRating);
  return Number.isFinite(r) && r > 0 ? r : null;
}

function isNew(product) {
  const t = Date.parse(product.createdAt);
  return Number.isFinite(t) && Date.now() - t < NEW_WINDOW_MS;
}

export default function ProductCard({
  product,
  compact = false,
  isPriority = false,
  quickView = true,
}) {
  const [quickOpen, setQuickOpen] = useState(false);
  const reduceMotion = useReducedMotion();
  const startMorph = useImageMorphStore((st) => st.start);
  const hasDiscount = product.discountPercent > 0;
  const soldOut = product.stock === 0;
  const lowStock = stockState(product.stock).kind === 'low';

  // Cover image first, else the first valid gallery image.
  const imageUrl = validImage(product.image)
    ? product.image
    : Array.isArray(product.images)
      ? product.images.find(validImage)
      : null;

  // Second gallery photo, crossfaded in on hover (desktop).
  const hoverImageUrl = Array.isArray(product.images)
    ? product.images.find((img) => validImage(img) && img !== imageUrl)
    : null;

  const rating = ratingOf(product);
  const reviewCount = Number(product.reviewCount) || 0;
  const swatches = colorSwatches(product.variants);
  const canQuickView = quickView && !soldOut;

  return (
    <>
      <MotionLink
        to={`/products/${product.id}`}
        onClick={(e) => {
          // plain left-click only; new-tab clicks and reduced-motion visitors skip the flourish
          if (reduceMotion || !imageUrl || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
          const img = e.currentTarget.querySelector('img');
          if (!img) return;
          const r = img.parentElement.getBoundingClientRect();
          startMorph({
            id: String(product.id),
            src: imageUrl,
            from: { left: r.left, top: r.top, width: r.width, height: r.height },
          });
        }}
        variants={gridItem}
        whileTap={{ scale: 0.99 }}
        transition={{ type: 'spring', stiffness: 400, damping: 34 }}
        className="group relative block overflow-hidden rounded-[var(--radius-card)] border border-[var(--card-border)] bg-surface transition-shadow duration-300 hover:shadow-[var(--card-shadow)]"
      >
        {/* Badges: one language everywhere. Discount = plum + gold, New = outlined gold. */}
        <div className="absolute left-0 top-3 z-10 flex flex-col items-start gap-1.5">
          {hasDiscount && (
            <span className="bg-[#2A0F4A] px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#E6C877] dark:bg-[#5B21B6] dark:text-white">
              {product.discountPercent}% off
            </span>
          )}
          {!hasDiscount && isNew(product) && (
            <span className="border border-l-0 border-[#C9A24A] bg-surface px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-gold-ink">
              New
            </span>
          )}
        </div>

        {/* Image: 4:5 portrait, the fashion standard */}
        <div className="relative aspect-[4/5] overflow-hidden bg-surface-2">
          {imageUrl ? (
            <img
              src={imageUrl}
              alt={product.title}
              loading={isPriority ? 'eager' : 'lazy'}
              fetchPriority={isPriority ? 'high' : 'auto'}
              decoding="async"
              className={`h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03] ${soldOut ? 'opacity-60' : ''}`}
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-sm text-ink-soft">No image</div>
          )}
          {imageUrl && hoverImageUrl && (
            <img
              src={hoverImageUrl}
              alt=""
              loading="lazy"
              decoding="async"
              aria-hidden="true"
              className="absolute inset-0 hidden h-full w-full object-cover opacity-0 transition-opacity duration-500 ease-out group-hover:opacity-100 md:block"
            />
          )}

          {soldOut && (
            <span className="absolute inset-x-0 bottom-0 bg-surface/90 py-2 text-center text-xs font-semibold uppercase tracking-[0.16em] text-ink-soft">
              Sold out
            </span>
          )}

          {canQuickView && (
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setQuickOpen(true);
              }}
              aria-label={`Quick view ${product.title}`}
              className="absolute inset-x-3 bottom-3 z-10 flex h-10 items-center justify-center gap-2 rounded-md bg-surface/95 text-xs font-semibold uppercase tracking-[0.14em] text-ink shadow-sm backdrop-blur transition-all duration-300 hover:bg-[#2A0F4A] hover:text-white focus-visible:opacity-100 [@media(hover:hover)]:translate-y-2 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:translate-y-0 [@media(hover:hover)]:group-hover:opacity-100"
            >
              Quick view
            </button>
          )}
        </div>

        <WishlistHeart productId={product.id} title={product.title} className="absolute right-2.5 top-2.5 z-10" />

        {/* Details */}
        <div className={compact ? 'p-3' : 'p-4'}>
          {product.categoryName && (
            <p className="truncate text-[11px] font-semibold uppercase tracking-[0.16em] text-gold-ink">
              {product.categoryName}
            </p>
          )}

          <h3 className={`mt-1 line-clamp-2 break-words font-display font-medium leading-snug text-ink transition-colors duration-200 group-hover:text-link ${compact ? 'min-h-[2.5rem] text-[15px]' : 'min-h-[2.9rem] text-lg'}`}>
            {product.title}
          </h3>

          {(rating || swatches.length > 0) && (
            <div className="mt-1.5 flex items-center justify-between gap-2">
              {swatches.length > 0 ? (
                <div className="flex items-center gap-1.5" aria-label={`Colours: ${swatches.map((c) => c.name).join(', ')}`}>
                  {swatches.slice(0, 4).map((c) => {
                    const css = colorToCss(c.name);
                    return (
                      <span
                        key={c.name}
                        title={c.inStock ? c.name : `${c.name} (sold out)`}
                        className={`h-3.5 w-3.5 rounded-full border border-black/15 ${css ? '' : 'bg-gray-300'} ${c.inStock ? '' : 'opacity-40'}`}
                        style={css ? { backgroundColor: css } : undefined}
                      />
                    );
                  })}
                  {swatches.length > 4 && <span className="text-xs text-ink-soft">+{swatches.length - 4}</span>}
                </div>
              ) : (
                <span />
              )}
              {rating && (
                <span
                  className="flex items-center gap-1 text-xs font-medium text-ink-soft"
                  aria-label={`Rated ${rating.toFixed(1)} out of 5${reviewCount ? `, ${reviewCount} reviews` : ''}`}
                >
                  <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 text-[#C9A24A]" fill="currentColor" aria-hidden="true">
                    <path d="M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z" />
                  </svg>
                  {rating.toFixed(1)}
                  {reviewCount > 0 && <span className="font-normal opacity-80">({reviewCount})</span>}
                </span>
              )}
            </div>
          )}

          <div className={`flex flex-wrap items-baseline gap-x-2 gap-y-0.5 ${compact ? 'mt-2' : 'mt-3'}`}>
            <span className={`font-semibold text-ink ${compact ? 'text-base' : 'text-lg'}`}>
              {formatPrice(product.effectivePrice)}
            </span>
            {hasDiscount && (
              <span className="text-sm text-ink-soft line-through">{formatPrice(product.price)}</span>
            )}
            {lowStock && (
              <span className="ml-auto text-xs font-semibold text-[#9A5B00] dark:text-amber-300">
                Only {product.stock} left
              </span>
            )}
          </div>
        </div>
      </MotionLink>
      {quickOpen && <QuickViewModal productId={product.id} onClose={() => setQuickOpen(false)} />}
    </>
  );
}
