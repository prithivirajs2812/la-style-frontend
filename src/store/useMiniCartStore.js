// src/store/useMiniCartStore.js
import { create } from 'zustand';

/** Open/closed state of the slide-in mini cart. */
const useMiniCartStore = create((set) => ({
  open: false,
  openCart: () => set({ open: true }),
  closeCart: () => set({ open: false }),
}));

export default useMiniCartStore;
