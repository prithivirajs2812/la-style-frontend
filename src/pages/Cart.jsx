// src/pages/Cart.jsx
import toast from '../utils/toast';
import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import {
  getCart,
  updateCartItem,
  removeCartItem,
  clearCart,
  saveForLater,
  moveToCart,
} from '../api/cartApi';
import useAuthStore from '../store/useAuthStore';
import useCartStore from '../store/useCartStore';
import CartItemRow from '../components/cart/CartItemRow';
import SavedItemRow from '../components/cart/SavedItemRow';
import Skeleton from '../components/common/Skeleton';
import EmptyState from '../components/common/EmptyState';
import PopTitle from '../components/common/PopTitle';
import CheckoutSteps from '../components/checkout/CheckoutSteps';
import PriceDetails from '../components/cart/PriceDetails';
import ProductRail from '../components/home/ProductRail';
import { CHECKOUT_LOOK } from '../config/checkoutLook';
import CartBackdrop from '../components/cart/CartBackdrop';
import TrustStrip from '../components/cart/TrustStrip';
import CouponBox from '../components/cart/CouponBox';
import RecentlyViewed from '../components/home/RecentlyViewed';
import { getTrendingProducts, getProductById, filterProducts } from '../api/productApi';

export default function Cart() {
  const navigate = useNavigate();
  const accessToken = useAuthStore((state) => state.accessToken);
  const isAuthenticated = !!accessToken;
  const setCartSummary = useCartStore((state) => state.setCart);

  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingItemId, setUpdatingItemId] = useState(null);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    if (!isAuthenticated) return;

    let ignore = false;

    async function loadCart() {
      setLoading(true);
      setError('');
      try {
        const res = await getCart();
        if (!ignore) {
          setCart(res.data);
          setCartSummary(res.data);
        }
      } catch {
        if (!ignore) setError('Failed to load your cart. Please try again.');
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    loadCart();

    return () => {
      ignore = true;
    };
  }, [isAuthenticated, setCartSummary]);

  const handleQuantityChange = async (itemId, newQuantity) => {
    setUpdatingItemId(itemId);
    setError('');
    try {
      const res = await updateCartItem(itemId, newQuantity);
      setCart(res.data);
      setCartSummary(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not update quantity.');
    } finally {
      setUpdatingItemId(null);
    }
  };

  const handleRemove = async (itemId) => {
    setUpdatingItemId(itemId);
    setError('');
    try {
      const res = await removeCartItem(itemId);
      setCart(res.data);
      setCartSummary(res.data);
      toast.success('Removed from your cart');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not remove item.');
    } finally {
      setUpdatingItemId(null);
    }
  };

  const handleClearCart = async () => {
    setError('');
    try {
      await clearCart();
      toast.success('Cart cleared');
      setCart((prev) => ({ ...prev, items: [], totalItems: 0, totalAmount: 0 }));
      setCartSummary({ totalItems: 0 });
    } catch (err) {
      setError(err.response?.data?.message || 'Could not clear cart.');
    }
  };

  const handleSaveForLater = async (itemId) => {
    setUpdatingItemId(itemId);
    setError('');
    try {
      const res = await saveForLater(itemId);
      setCart(res.data);
      setCartSummary(res.data);
      toast.success('Saved for later');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save item for later.');
    } finally {
      setUpdatingItemId(null);
    }
  };

  const handleMoveToCart = async (itemId) => {
    setUpdatingItemId(itemId);
    setError('');
    try {
      const res = await moveToCart(itemId);
      setCart(res.data);
      setCartSummary(res.data);
      toast.success('Moved back to your cart');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not move item to cart.');
    } finally {
      setUpdatingItemId(null);
    }
  };

  const firstProductId = cart?.items?.[0]?.productId;
  const cartProductIds = (cart?.items || []).map((i) => i.productId).join(',');

  // "Complete the look": more from the first item's category, falling back to trending.
  const fetchPicks = useCallback(async () => {
    const inCart = new Set(cartProductIds.split(',').map(Number));
    try {
      if (firstProductId) {
        const { data: p } = await getProductById(firstProductId);
        if (p?.categoryId) {
          const res = await filterProducts({ categoryId: p.categoryId, size: 12 });
          const d = res.data;
          const items = (Array.isArray(d) ? d : d?.content || []).filter((x) => !inCart.has(x.id));
          if (items.length >= 3) return { data: items };
        }
      }
    } catch { /* fall through to trending */ }
    return getTrendingProducts(12);
  }, [firstProductId, cartProductIds]);

  if (!isAuthenticated) return null;


  if (loading) {
    return (
      <div className="page-pop">
        <div className="max-w-6xl mx-auto px-6 py-10">
          <Skeleton className="h-10 w-48 mb-8" />
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_24rem] items-start gap-6">
            <div className="min-w-0 pop-card p-6 space-y-4">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="flex items-center gap-4">
                  <Skeleton className="w-24 h-24 shrink-0" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-5 w-2/3" />
                    <Skeleton className="h-4 w-1/3" />
                  </div>
                </div>
              ))}
            </div>
            <Skeleton className="h-56" />
          </div>
        </div>
      </div>
    );
  }

  if (error && !cart) {
    return (
      <div className="page-pop max-w-5xl mx-auto px-6 py-20 text-center">
        <p className="text-red-500 text-lg mb-4">{error}</p>
        <button
          onClick={() => window.location.reload()}
          className="press text-brand-pink font-semibold hover:underline transition-transform inline-block"
        >
          Try again
        </button>
      </div>
    );
  }

  const isEmpty = !cart || cart.items.length === 0;
  const savedItems = cart?.savedItems || [];

  return (
    // Flat — no gradient. This is a transactional flow; keep it clean.
    <div className="page-pop relative isolate" data-look={CHECKOUT_LOOK}>
    <CartBackdrop />
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-4 md:py-6">
      <div className="mb-5 grid items-center gap-3 md:grid-cols-[1fr_auto_1fr]">
        <PopTitle compact>Your Cart</PopTitle>
        <CheckoutSteps current={1} className="w-full md:w-[26rem]" />
      </div>

      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        {!isEmpty && (
          <p className="text-base text-gray-600">
            {cart.totalItems} {cart.totalItems === 1 ? 'item' : 'items'} ·{' '}
            <Link to="/shop" className="font-semibold text-brand-pink hover:underline">Continue shopping</Link>
          </p>
        )}
      </div>

      {error && (
        <div className="animate-pop-in bg-red-50 text-red-600 text-base rounded-lg px-4 py-3 mb-6">
          {error}
        </div>
      )}

      {isEmpty && savedItems.length === 0 ? (
        <div className="animate-pop-in">
          <EmptyState
            art="bag"
            eyebrow="YOUR BAG"
            title="Your cart is empty"
            text="Nothing here yet. Pick something you love and it will show up here."
            actions={[{ label: 'Start shopping', to: '/shop' }]}
          />
          <ProductRail eyebrow="TRENDING NOW" title="Popular picks" fetcher={fetchPicks} />
        </div>
      ) : (
        <>
          {isEmpty ? (
            <div className="text-center py-16 mb-6 animate-pop-in pop-card">
              <p className="text-gray-500 text-lg mb-6">Your cart is empty.</p>
              <Link
                to="/shop"
                className="pop-btn text-center inline-block shadow-md"
              >
                Continue Shopping
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_24rem] items-start gap-6">
              <div className="min-w-0">
              <div className="pop-card px-5 md:px-6">
                <AnimatePresence initial={false}>
                  {cart.items.map((item) => (
                    <CartItemRow
                      key={item.id}
                      item={item}
                      onQuantityChange={handleQuantityChange}
                      onRemove={handleRemove}
                      onSaveForLater={handleSaveForLater}
                      isUpdating={updatingItemId === item.id}
                    />
                  ))}
                </AnimatePresence>

                <div className="py-4">
                  <button
                    onClick={handleClearCart}
                    className="text-base text-gray-500 hover:text-red-500 transition-colors"
                  >
                    Clear cart
                  </button>
                </div>
              </div>
              <TrustStrip />
              </div>

              <PriceDetails cart={cart}>
                <CouponBox />
                <button
                  onClick={() => navigate('/checkout')}
                  className="pop-btn mt-6 w-full text-center text-lg shadow-md"
                >
                  Proceed to Checkout
                </button>
              </PriceDetails>
            </div>
          )}

          {savedItems.length > 0 && (
            <div className="mt-10">
              <h2 className="font-display font-medium text-2xl text-brand-deep mb-4">
                Saved for Later ({savedItems.length})
              </h2>
              <div className="pop-card px-6">
                <AnimatePresence initial={false}>
                  {savedItems.map((item) => (
                    <SavedItemRow
                      key={item.id}
                      item={item}
                      onMoveToCart={handleMoveToCart}
                      onRemove={handleRemove}
                      isUpdating={updatingItemId === item.id}
                    />
                  ))}
                </AnimatePresence>
              </div>
            </div>
          )}
          {!isEmpty && <ProductRail key={cartProductIds} eyebrow="COMPLETE THE LOOK" title="Pairs well with your cart" fetcher={fetchPicks} />}
          {!isEmpty && (
            <RecentlyViewed
              key={cartProductIds}
              excludeIds={cartProductIds.split(',').map(Number)}
              eyebrow="PICK UP WHERE YOU LEFT OFF"
              title="Recently viewed"
            />
          )}
        </>
      )}
    </div>
    </div>
  );
}