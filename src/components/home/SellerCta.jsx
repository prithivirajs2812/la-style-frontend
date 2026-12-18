// src/components/home/SellerCta.jsx
import { Link } from 'react-router-dom';

export default function SellerCta() {
  return (
    <section className="w-full px-3 pb-10 pt-8 sm:px-4">
      <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-gradient-to-br from-brand-deep via-brand-purple to-brand-pink p-8 text-white md:flex-row md:items-center md:p-12">
        <div>
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-brand-gold">For sellers</p>
          <h2 className="font-display text-3xl font-bold md:text-4xl">Got something to sell?</h2>
          <p className="mt-2 max-w-xl text-white/85">
            Open your LA Style shop, list products with sizes and colours, and reach shoppers today.
          </p>
        </div>
        <Link
          to="/become-seller"
          className="shrink-0 rounded-full bg-white px-7 py-3 font-semibold text-brand-deep transition-transform"
        >
          Become a seller
        </Link>
      </div>
    </section>
  );
}
