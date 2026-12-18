// src/store/useWishlistStore.js
import { create } from 'zustand';
import { getWishlist, addToWishlist, removeFromWishlist } from '../api/wishlistApi';

/**
 * Which products the signed-in shopper has saved, shared by every heart button on the site.
 * `ids` is a { [productId]: true } map. Toggling is optimistic and rolls back on failure.
 */
const useWishlistStore = create((set, get) => ({
  ids: {},
  loaded: false,
  pending: {},

  load: async () => {
    try {
      const res = await getWishlist();
      const ids = {};
      (Array.isArray(res.data) ? res.data : []).forEach((item) => {
        ids[item.productId] = true;
      });
      set({ ids, loaded: true });
    } catch {
      /* non-critical: hearts just start empty */
    }
  },

  clear: () => set({ ids: {}, loaded: false, pending: {} }),

  /** Update the local state only (for pages that talk to the API themselves). */
  mark: (productId, saved) =>
    set((s) => {
      const ids = { ...s.ids };
      if (saved) ids[productId] = true;
      else delete ids[productId];
      return { ids };
    }),

  /** Returns { ok, saved }. Ignores taps while the same product is already being saved. */
  toggle: async (productId) => {
    if (get().pending[productId]) return { ok: false, saved: !!get().ids[productId] };
    const was = !!get().ids[productId];
    set((s) => ({ pending: { ...s.pending, [productId]: true } }));
    get().mark(productId, !was);
    try {
      if (was) await removeFromWishlist(productId);
      else await addToWishlist(productId);
      return { ok: true, saved: !was };
    } catch {
      get().mark(productId, was); // roll back
      return { ok: false, saved: was };
    } finally {
      set((s) => {
        const pending = { ...s.pending };
        delete pending[productId];
        return { pending };
      });
    }
  },
}));

export default useWishlistStore;
