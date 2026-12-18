// src/hooks/useAddToCart.js
import { useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { addToCart } from '../api/cartApi';
import useAuthStore from '../store/useAuthStore';
import useCartStore from '../store/useCartStore';
import { flyToCart } from '../utils/flyToCart';
import useMiniCartStore from '../store/useMiniCartStore';

/** Shared "add to cart" action: auth check, API call, badge sync and the fly-to-cart animation. */
export default function useAddToCart() {
  const navigate = useNavigate();
  const isAuthenticated = !!useAuthStore((s) => s.accessToken);
  const setCart = useCartStore((s) => s.setCart);
  const openMiniCart = useMiniCartStore((s) => s.openCart);
  const [adding, setAdding] = useState(false);

  const add = useCallback(
    async ({ productId, quantity = 1, variantId = null, fromEl, imageUrl }) => {
      if (!isAuthenticated) {
        navigate('/login');
        return { ok: false, redirected: true };
      }
      setAdding(true);
      try {
        const res = await addToCart(productId, quantity, variantId);
        setCart(res.data);
        flyToCart({ fromEl, imageUrl });
        // let the thumbnail land in the cart icon, then slide the mini cart open
        setTimeout(openMiniCart, fromEl ? 700 : 150);
        return { ok: true };
      } catch (err) {
        return {
          ok: false,
          message: err.response?.data?.message || 'Could not add to cart. Please try again.',
        };
      } finally {
        setAdding(false);
      }
    },
    [isAuthenticated, navigate, setCart, openMiniCart]
  );

  return { add, adding };
}
