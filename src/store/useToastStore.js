// src/store/useToastStore.js
import { create } from 'zustand';

let nextId = 1;
const MAX_VISIBLE = 3;

/** Queue of visible toasts. Use the `toast` helpers from utils/toast.js instead of this directly. */
const useToastStore = create((set) => ({
  toasts: [],
  push: (t) => {
    const id = nextId++;
    set((s) => ({ toasts: [...s.toasts, { id, ...t }].slice(-MAX_VISIBLE) }));
    return id;
  },
  dismiss: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}));

export default useToastStore;
