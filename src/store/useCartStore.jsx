// src/store/useCartStore.jsx
import { create } from 'zustand';

// Not persisted (unlike useAuthStore) — the badge count should always come
// from the server response of whichever cart call just ran, never from a
// stale value left over in localStorage from a previous session or user.
const useCartStore = create((set) => ({
  totalItems: 0,

  // Call this with any CartResponse (getCart, addItem, updateItem, removeItem,
  // saveForLater, moveToCart all return one) to keep the badge in sync.
  setCart: (cartResponse) => set({ totalItems: cartResponse?.totalItems ?? 0 }),

  clear: () => set({ totalItems: 0 }),
}));

export default useCartStore;
