// src/components/cart/SavedItemRow.jsx
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { listItem } from '../../utils/motionVariants';

import { formatPrice } from '../../utils/formatPrice';
export default function SavedItemRow({ item, onMoveToCart, onRemove, isUpdating }) {
  const hasDiscount = item.discountPercent > 0;
  const outOfStock = item.availableStock <= 0;

  return (
    <motion.div
      layout
      variants={listItem}
      initial="hidden"
      animate="show"
      exit="exit"
      className="flex items-center gap-4 py-5 border-b border-gray-100 last:border-0"
    >
      <Link to={`/products/${item.productId}`} className="shrink-0">
        <div className="w-24 h-24 bg-gray-100 rounded-xl overflow-hidden transition-transform duration-300 hover:scale-105">
          {item.productImage ? (
            <img src={item.productImage} alt={item.productTitle} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-300 text-sm">
              No image
            </div>
          )}
        </div>
      </Link>

      <div className="flex-1 min-w-0">
        <Link
          to={`/products/${item.productId}`}
          className="font-medium text-gray-800 text-lg hover:text-brand-pink transition-colors truncate block"
        >
          {item.productTitle}
        </Link>
        {item.variantLabel && <p className="text-sm text-gray-500 mt-0.5">{item.variantLabel}</p>}
        <div className="flex items-center gap-2 mt-1">
          <p className="text-base text-gray-500">{formatPrice(item.unitPrice)}</p>
          {hasDiscount && (
            <p className="text-sm text-gray-400 line-through">{formatPrice(item.originalPrice)}</p>
          )}
          <p className="text-sm text-gray-400">× {item.quantity}</p>
        </div>
        {outOfStock ? (
          <p className="text-sm text-red-500 mt-1">Out of stock</p>
        ) : (
          <button
            onClick={() => onMoveToCart(item.id)}
            disabled={isUpdating}
            className="text-xs text-brand-pink font-semibold hover:underline mt-1.5 disabled:opacity-50"
          >
            {isUpdating ? 'Moving...' : 'Move to Cart'}
          </button>
        )}
      </div>

      <button
        onClick={() => onRemove(item.id)}
        disabled={isUpdating}
        aria-label="Remove item"
        className="press text-gray-400 hover:text-red-500 hover:scale-125 transition-all duration-200 disabled:opacity-40 shrink-0"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
        </svg>
      </button>
    </motion.div>
  );
}
