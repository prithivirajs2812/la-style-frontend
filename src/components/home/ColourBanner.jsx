// src/components/home/ColourBanner.jsx
// A bright promo card that sits between "Shop by Category" and "Shop by Price" on wide screens
// and becomes a full-width band between them on smaller ones.
import { Link } from 'react-router-dom';

export default function ColourBanner() {
  return (
    <div className="w-full px-3 pt-8 sm:px-4 lg:w-56 lg:shrink-0 lg:px-2 xl:w-64">
      <Link
        to="/shop?sortBy=newest"
        aria-label="Shop the new season arrivals"
        className="banner-gradient group relative flex min-h-[9rem] flex-col items-center justify-center overflow-hidden rounded-2xl bg-[linear-gradient(135deg,#EC1E63,#B4237E,#6B21A8,#F5A524,#EC1E63)] p-6 text-center text-white shadow-lg transition-transform duration-200 hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-pink focus-visible:ring-offset-2 active:scale-95 lg:h-full lg:min-h-[19rem]"
      >
        {/* soft colour blobs */}
        <span aria-hidden="true" className="banner-blob pointer-events-none absolute -left-8 -top-8 h-32 w-32 rounded-full bg-[#F5C542]/50 blur-2xl" />
        <span aria-hidden="true" className="banner-blob pointer-events-none absolute -bottom-10 -right-8 h-36 w-36 rounded-full bg-[#22D3EE]/40 blur-2xl [animation-delay:-5s]" />

        <span className="relative text-[11px] font-bold uppercase tracking-[0.25em] text-white/85">New Season</span>
        <span className="relative mt-2 font-display text-3xl font-medium italic leading-[1.05] sm:text-4xl lg:text-[2rem] xl:text-4xl">
          Colour your wardrobe
        </span>
        <span className="relative mt-4 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2 text-sm font-bold text-[#6B21A8] dark:text-[#CDB0FF] shadow-md transition-all duration-200 group-hover:gap-3 group-hover:shadow-xl">
          Shop Now <span aria-hidden="true">→</span>
        </span>
      </Link>
    </div>
  );
}
