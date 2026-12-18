// src/hooks/useBuyAgain.js
import { useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { addToCart } from '../api/cartApi';
import useCartStore from '../store/useCartStore';
import toast from '../utils/toast';

/** Re-adds every item of a past order to the cart (same variant and quantity). */
export default function useBuyAgain() {
  const navigate = useNavigate();
  const setCart = useCartStore((s) => s.setCart);
  const [busyId, setBusyId] = useState(null);

  const buyAgain = useCallback(
    async (order) => {
      const items = order.items || [];
      if (items.length === 0) return;
      setBusyId(order.id);

      let lastCart = null;
      let added = 0;
      const failed = [];
      // one at a time: the backend cart returns the full cart after each add
      for (const item of items) {
        try {
          const res = await addToCart(item.productId, item.quantity || 1, item.variantId ?? null);
          lastCart = res.data;
          added += 1;
        } catch {
          failed.push(item.productTitle || 'An item');
        }
      }
      if (lastCart) setCart(lastCart);
      setBusyId(null);

      const viewCart = { label: 'View cart', onClick: () => navigate('/cart') };
      if (added === 0) {
        toast.error('None of these items are available right now.');
      } else if (failed.length > 0) {
        toast.info(`Added ${added} of ${items.length} items. ${failed[0]}${failed.length > 1 ? ` and ${failed.length - 1} more are` : ' is'} unavailable.`, {
          action: viewCart,
          duration: 6000,
        });
      } else {
        toast.success(added === 1 ? 'Added to your cart' : `Added ${added} items to your cart`, { action: viewCart });
      }
    },
    [navigate, setCart]
  );

  return { buyAgain, busyId };
}
