// src/components/cart/MiniCartDrawer.jsx
// Slide-in cart. Opens when the navbar cart icon is clicked (found by its href, so the Navbar
// itself is untouched) and after "Add to cart". Ctrl/⌘/middle-click on the icon still opens /cart.
import { useEffect, useRef, useState, useCallback } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { getCart, updateCartItem, removeCartItem } from '../../api/cartApi';
import useAuthStore from '../../store/useAuthStore';
import useCartStore from '../../store/useCartStore';
import useMiniCartStore from '../../store/useMiniCartStore';
import { getTotals } from '../../utils/cartTotals';

import { formatPrice } from '../../utils/formatPrice';
function Line({ item, busy, onQty, onRemove, onNavigate }) {
  return (
    <li className="flex gap-3 border-b border-gray-200 py-4 last:border-0">
      <Link to={`/products/${item.productId}`} onClick={onNavigate} className="h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-gray-100 ring-1 ring-black/5">
        {item.productImage && <img src={item.productImage} alt="" className="h-full w-full object-cover" />}
      </Link>

      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <Link
            to={`/products/${item.productId}`}
            onClick={onNavigate}
            className="truncate font-medium text-brand-deep hover:text-brand-pink"
          >
            {item.productTitle}
          </Link>
          <button
            type="button"
            onClick={() => onRemove(item.id)}
            disabled={busy}
            aria-label={`Remove ${item.productTitle}`}
            className="shrink-0 text-gray-400 hover:text-red-500 disabled:opacity-40"
          >
            ✕
          </button>
        </div>
        {item.variantLabel && <p className="text-xs text-gray-500">{item.variantLabel}</p>}

        <div className="mt-2 flex items-center justify-between">
          <div className="flex w-fit items-center rounded-lg border border-gray-300 text-sm">
            <button
              type="button"
              aria-label="Decrease quantity"
              onClick={() => onQty(item.id, item.quantity - 1)}
              disabled={busy || item.quantity <= 1}
              className="px-2.5 py-1 text-gray-600 hover:text-brand-pink disabled:opacity-30"
            >
              −
            </button>
            <span className="w-7 text-center font-medium">{item.quantity}</span>
            <button
              type="button"
              aria-label="Increase quantity"
              onClick={() => onQty(item.id, item.quantity + 1)}
              disabled={busy || item.quantity >= item.availableStock}
              className="px-2.5 py-1 text-gray-600 hover:text-brand-pink disabled:opacity-30"
            >
              +
            </button>
          </div>
          <p className="font-semibold text-brand-deep">{formatPrice(item.subtotal)}</p>
        </div>
      </div>
    </li>
  );
}

export default function MiniCartDrawer() {
  const { pathname } = useLocation();
  const isAuthenticated = !!useAuthStore((s) => s.accessToken);
  const setCartSummary = useCartStore((s) => s.setCart);
  const open = useMiniCartStore((s) => s.open);
  const openCart = useMiniCartStore((s) => s.openCart);
  const closeCart = useMiniCartStore((s) => s.closeCart);

  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);
  const closeRef = useRef(null);
  const pathRef = useRef(pathname);

  useEffect(() => {
    pathRef.current = pathname;
    closeCart(); // close after any navigation
  }, [pathname, closeCart]);

  // Intercept clicks on the navbar cart icon.
  useEffect(() => {
    const onClick = (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = e.target.closest?.('header a[href="/cart"]');
      if (!link || !isAuthenticated) return; // logged out: normal navigation (→ login)
      if (pathRef.current === '/cart' || pathRef.current === '/checkout') return;
      e.preventDefault();
      openCart();
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, [isAuthenticated, openCart]);

  // Fresh data every time it opens.
  useEffect(() => {
    if (!open) return undefined;
    let ignore = false;
    (async () => {
      setLoading(true);
      setError('');
      try {
        const res = await getCart();
        if (!ignore) {
          setCart(res.data);
          setCartSummary(res.data);
        }
      } catch {
        if (!ignore) setError('Could not load your cart.');
      } finally {
        if (!ignore) setLoading(false);
      }
    })();
    return () => {
      ignore = true;
    };
  }, [open, setCartSummary]);

  // Esc to close, lock page scroll, focus the close button.
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && closeCart();
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [open, closeCart]);

  const mutate = useCallback(
    async (itemId, fn, failMsg) => {
      setBusyId(itemId);
      setError('');
      try {
        const res = await fn();
        setCart(res.data);
        setCartSummary(res.data);
      } catch (err) {
        setError(err.response?.data?.message || failMsg);
      } finally {
        setBusyId(null);
      }
    },
    [setCartSummary]
  );

  const onQty = (id, qty) => mutate(id, () => updateCartItem(id, qty), 'Could not update quantity.');
  const onRemove = (id) => mutate(id, () => removeCartItem(id), 'Could not remove item.');

  const items = cart?.items || [];
  const { discount, total, count } = getTotals(cart);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[80]">
          <motion.div
            className="absolute inset-0 bg-black/50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={closeCart}
          />

          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Shopping cart"
            className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-white shadow-2xl"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'tween', duration: 0.28, ease: 'easeOut' }}
          >
            <header className="flex items-center justify-between border-b border-gray-200 px-5 py-4">
              <h2 className="font-display text-2xl font-medium text-brand-deep">
                Your Cart{count > 0 && <span className="ml-2 text-base font-semibold text-gray-500">({count})</span>}
              </h2>
              <button
                ref={closeRef}
                type="button"
                onClick={closeCart}
                aria-label="Close cart"
                className="flex h-9 w-9 items-center justify-center rounded-full text-gray-500 hover:bg-gray-100 hover:text-brand-pink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-pink"
              >
                ✕
              </button>
            </header>

            {error && <p className="mx-5 mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}

            <div className="min-h-0 flex-1 overflow-y-auto px-5">
              {loading && !cart ? (
                <div className="space-y-4 py-5" aria-busy="true">
                  {[0, 1, 2].map((i) => (
                    <div key={i} className="flex gap-3">
                      <div className="h-20 w-20 animate-pulse rounded-lg bg-gray-100" />
                      <div className="flex-1 space-y-2">
                        <div className="h-4 w-2/3 animate-pulse rounded bg-gray-100" />
                        <div className="h-4 w-1/3 animate-pulse rounded bg-gray-100" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center gap-3 py-16 text-center">
                  <span className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-purple/10 text-brand-purple">
                    <svg viewBox="0 0 24 24" className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M3 4h2l2.4 11.2a2 2 0 002 1.6h7.7a2 2 0 002-1.5L21 8H6M10 21a1 1 0 100-2 1 1 0 000 2zM18 21a1 1 0 100-2 1 1 0 000 2z" />
                    </svg>
                  </span>
                  <p className="font-display text-xl font-medium text-brand-deep">Your cart is empty</p>
                  <Link to="/shop" onClick={closeCart} className="pop-btn mt-2 text-center">
                    Start Shopping
                  </Link>
                </div>
              ) : (
                <ul>
                  {items.map((item) => (
                    <Line
                      key={item.id}
                      item={item}
                      busy={busyId === item.id}
                      onQty={onQty}
                      onRemove={onRemove}
                      onNavigate={closeCart}
                    />
                  ))}
                </ul>
              )}
            </div>

            {items.length > 0 && (
              <footer className="border-t border-gray-200 bg-white px-5 py-4">
                {discount > 0 && (
                  <p className="mb-2 rounded-lg bg-green-50 px-3 py-1.5 text-sm font-semibold text-green-700">
                    You&apos;re saving {formatPrice(discount)}
                  </p>
                )}
                <div className="flex items-center justify-between text-lg font-semibold text-brand-deep">
                  <span>Subtotal</span>
                  <span>{formatPrice(total)}</span>
                </div>
                <p className="mb-4 mt-0.5 text-xs text-gray-500">Free delivery · Taxes included</p>

                <div className="grid grid-cols-2 gap-3">
                  <Link to="/cart" onClick={closeCart} className="pop-btn pop-btn-light text-center">
                    View cart
                  </Link>
                  <Link to="/checkout" onClick={closeCart} className="pop-btn text-center">
                    Checkout
                  </Link>
                </div>
              </footer>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
