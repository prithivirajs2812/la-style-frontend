import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  optimizeDeps: {
    // Force these into the initial dependency scan instead of letting Vite
    // discover them lazily mid-session — lazy discovery is what causes the
    // "does not provide an export named 'createContext'" error, since it
    // creates a second optimize-deps pass whose react.js can end up mismatched
    // with whatever react.js chunk the browser already has cached.
    include: ['swiper/react', 'swiper/modules'],
  },
})