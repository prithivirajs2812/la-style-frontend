// src/components/common/WishlistSync.jsx
import { useEffect } from 'react';
import useAuthStore from '../../store/useAuthStore';
import useWishlistStore from '../../store/useWishlistStore';

/** Loads the shopper's saved products once after login, and clears them on logout. Renders nothing. */
export default function WishlistSync() {
  const isAuthenticated = !!useAuthStore((s) => s.accessToken);
  const load = useWishlistStore((s) => s.load);
  const clear = useWishlistStore((s) => s.clear);

  useEffect(() => {
    if (isAuthenticated) load();
    else clear();
  }, [isAuthenticated, load, clear]);

  return null;
}
