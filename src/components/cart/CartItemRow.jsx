// src/components/cart/CartItemRow.jsx
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import QuantitySelector from '../product/QuantitySelector';
import { listItem } from '../../utils/motionVariants';
import useProductBlurb from '../../hooks/useProductBlurb';

import { formatPrice } from '../../utils/formatPrice';
export default function CartItemRow({ item, onQuantityChange, onRemove, onSaveForLater, isUpdating }) {
  const blurb = useProductBlurb(item.productId);
  const hasDiscount = item.discountPercent > 0;
  const lowStock = item.availableStock < item.quantity;
  const saved = hasDiscount ? Math.round((Number(item.originalPrice) - Number(item.unitPrice)) * item.quantity) : 0;

  return (
    <motion.div
      layout
      variants={listItem}
      initial="hidden"
      animate="show"
      exit="exit"
      className="flex gap-4 border-b border-gray-200 py-6 last:border-0 sm:gap-6"
    >
      <Link to={`/products/${item.productId}`} className="relative shrink-0">
        <div className="h-28 w-28 overflow-hidden rounded-xl bg-gray-100 ring-1 ring-black/5 sm:h-44 sm:w-44">
          {item.productImage ? (
            <img
              src={item.productImage}
              alt={item.productTitle}
              className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-sm text-gray-300">No image</div>
          )}
        </div>
        {hasDiscount && (
          <span className="absolute left-2 top-2 bg-[#2A0F4A] px-2 py-0.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-[#E6C877] dark:text-white">
            {item.discountPercent}% off
          </span>
        )}
      </Link>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <Link
              to={`/products/${item.productId}`}
              className="block truncate font-display text-lg font-semibold text-brand-deep transition-colors hover:text-link sm:text-xl"
            >
              {item.productTitle}
            </Link>
            {blurb && <p className="mt-1 line-clamp-2 text-sm text-gray-500">{blurb}</p>}
            {item.variantLabel && (
              <span className="mt-1 inline-block rounded-full bg-brand-purple/10 px-2.5 py-0.5 text-xs font-semibold text-brand-purple">
                {item.variantLabel}
              </span>
            )}
          </div>

          <motion.p
            key={item.subtotal}
            initial={{ scale: 1.12 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.3 }}
            className="shrink-0 text-lg font-semibold text-brand-deep sm:text-xl"
          >
            {formatPrice(item.subtotal)}
          </motion.p>
        </div>

        <div className="mt-2 flex flex-wrap items-baseline gap-x-2">
          <span className="text-base font-semibold text-ink">{formatPrice(item.unitPrice)}</span>
          {hasDiscount && <span className="text-sm text-gray-400 line-through">{formatPrice(item.originalPrice)}</span>}
          {saved > 0 && <span className="text-sm font-medium text-green-700">You save {formatPrice(saved)}</span>}
        </div>

        <p className="mt-1.5 flex items-center gap-1.5 text-sm text-gray-500">
          <svg viewBox="0 0 24 24" className="h-4 w-4 text-green-700" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M3 7h11v9H3zM14 10h4l3 3v3h-7M7 19a1.5 1.5 0 100-3 1.5 1.5 0 000 3zM17 19a1.5 1.5 0 100-3 1.5 1.5 0 000 3z" />
          </svg>
          Free delivery · 7-day returns
        </p>

        {lowStock && (
          <p className="mt-1.5 text-sm font-medium text-red-500">Only {item.availableStock} left in stock</p>
        )}

        <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-2 pt-4">
          <QuantitySelector
            quantity={item.quantity}
            onChange={(newQty) => onQuantityChange(item.id, newQty)}
            max={item.availableStock}
          />
          {onSaveForLater && (
            <button
              onClick={() => onSaveForLater(item.id)}
              disabled={isUpdating}
              className="text-sm font-semibold text-brand-purple hover:text-link hover:underline disabled:opacity-50"
            >
              Save for later
            </button>
          )}
          <button
            onClick={() => onRemove(item.id)}
            disabled={isUpdating}
            aria-label={`Remove ${item.productTitle}`}
            className="text-sm font-semibold text-gray-500 hover:text-red-500 hover:underline disabled:opacity-40"
          >
            Remove
          </button>
        </div>
      </div>
    </motion.div>
  );
}
