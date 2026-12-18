// src/components/product/QuickViewModal.jsx
import { QuickViewSkeleton } from '../common/Skeleton';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { getProductById } from '../../api/productApi';
import { formatPrice } from '../../utils/formatPrice';
import { findSelectedVariant } from '../../utils/variants';
import useAddToCart from '../../hooks/useAddToCart';
import VariantSelector from './VariantSelector';
import QuantitySelector from './QuantitySelector';

function firstImage(p) {
  if (typeof p?.image === 'string' && p.image.trim()) return p.image;
  return Array.isArray(p?.images) ? p.images.find((i) => typeof i === 'string' && i.trim()) : null;
}

/**
 * Pop-up to pick size/colour and add to cart without leaving the list.
 * Fetches the full product when opened (list responses don't carry variants).
 */
export default function QuickViewModal({ productId, onClose }) {
  const [state, setState] = useState({ loading: true, product: null, error: false });
  const [size, setSize] = useState('');
  const [color, setColor] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState(null); // { type, text }
  const { add, adding } = useAddToCart();
  const closeRef = useRef(null);
  const addBtnRef = useRef(null);

  useEffect(() => {
    let ignore = false;
    getProductById(productId)
      .then((res) => !ignore && setState({ loading: false, product: res.data, error: false }))
      .catch(() => !ignore && setState({ loading: false, product: null, error: true }));
    return () => {
      ignore = true;
    };
  }, [productId]);

  // Esc to close, lock page scroll, focus the close button
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  const { product } = state;
  const variants = Array.isArray(product?.variants) ? product.variants : [];
  const hasVariants = variants.length > 0;
  const selected = hasVariants ? findSelectedVariant(variants, { size, color }) : null;
  const stock = selected ? selected.stock : product?.stock ?? 0;
  const needsOptions = hasVariants && !selected;
  const img = firstImage(product);
  const hasDiscount = product?.discountPercent > 0;

  const setOption = (setter) => (value) => {
    setter(value);
    setQuantity(1);
    setMessage(null);
  };

  const handleAdd = async () => {
    if (needsOptions) {
      setMessage({ type: 'error', text: 'Please choose all options first.' });
      return;
    }
    const result = await add({
      productId: product.id,
      quantity,
      variantId: selected?.id ?? null,
      fromEl: addBtnRef.current,
      imageUrl: img,
    });
    if (result.redirected) {
      onClose();
    } else if (result.ok) {
      setMessage({ type: 'success', text: 'Added to cart!' });
    } else {
      setMessage({ type: 'error', text: result.message });
    }
  };

  return createPortal(
    <AnimatePresence>
      <motion.div
        key="qv"
        className="fixed inset-0 z-[60] flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-6"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onMouseDown={(e) => e.target === e.currentTarget && onClose()}
      >
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Quick view"
          className="relative grid max-h-[92vh] w-full max-w-3xl grid-cols-1 overflow-y-auto rounded-t-3xl bg-white shadow-2xl sm:grid-cols-2 sm:rounded-3xl"
          initial={{ y: 40, opacity: 0, scale: 0.98 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          transition={{ type: 'spring', stiffness: 320, damping: 28 }}
        >
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close quick view"
            className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-lg text-brand-deep shadow hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-pink"
          >
            ✕
          </button>

          <div className="h-44 bg-gray-100 sm:h-auto sm:min-h-[420px]">
            {img ? (
              <img src={img} alt={product?.title || ''} className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full min-h-48 items-center justify-center text-gray-300">
                {state.loading ? '' : 'No image'}
              </div>
            )}
          </div>

          <div className="flex flex-col p-6">
            {state.loading && <QuickViewSkeleton />}
            {state.error && <p className="text-red-600">Could not load this product.</p>}

            {product && (
              <>
                <p className="text-xs uppercase tracking-wide text-gray-400">{product.categoryName}</p>
                <h2 className="mt-1 pr-10 font-display text-2xl font-bold text-brand-deep">{product.title}</h2>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="text-2xl font-bold text-brand-deep">{formatPrice(product.effectivePrice)}</span>
                  {hasDiscount && (
                    <>
                      <span className="text-sm text-gray-400 line-through">{formatPrice(product.price)}</span>
                      <span className="text-sm font-semibold text-brand-pink">{product.discountPercent}% off</span>
                    </>
                  )}
                </div>

                {product.stock > 0 ? (
                  <div className="mt-5">
                    {hasVariants && (
                      <VariantSelector
                        variants={variants}
                        size={size}
                        color={color}
                        onSizeChange={setOption(setSize)}
                        onColorChange={setOption(setColor)}
                      />
                    )}
                    <p className="mb-2 text-base font-medium text-gray-700">Quantity</p>
                    <QuantitySelector quantity={quantity} onChange={setQuantity} max={stock} />

                    <p
                      role="status"
                      className={`mt-3 min-h-5 text-sm ${message?.type === 'error' ? 'text-red-600' : 'text-green-700'}`}
                    >
                      {message?.text}
                    </p>

                    <button
                      ref={addBtnRef}
                      type="button"
                      onClick={handleAdd}
                      disabled={adding || stock <= 0}
                      className="mt-2 w-full rounded-full bg-brand-deep px-6 py-3 text-base font-semibold text-white transition-all hover:bg-brand-purple active:scale-95 disabled:opacity-60"
                    >
                      {adding ? 'Adding…' : needsOptions ? 'Select options' : 'Add to Cart'}
                    </button>
                  </div>
                ) : (
                  <p className="mt-5 font-medium text-red-500">Out of stock</p>
                )}

                <Link
                  to={`/products/${product.id}`}
                  onClick={onClose}
                  className="mt-4 text-sm font-semibold text-brand-pink hover:underline"
                >
                  View full details →
                </Link>
              </>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>,
    document.body
  );
}
