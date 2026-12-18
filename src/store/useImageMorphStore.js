// src/store/useImageMorphStore.js
// Tiny store behind the card -> product-page image "fly" transition.
import { create } from 'zustand';

const useImageMorphStore = create((set) => ({
  active: null, // { id, src, from: {left, top, width, height}, startedAt }
  target: null, // rect of the product gallery's main image, once known
  start: (active) => set({ active: { ...active, startedAt: Date.now() }, target: null }),
  land: (target) => set((s) => (s.active ? { target } : s)),
  end: () => set({ active: null, target: null }),
}));

export default useImageMorphStore;
