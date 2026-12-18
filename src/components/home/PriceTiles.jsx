// src/components/home/PriceTiles.jsx
import { Link } from 'react-router-dom';

const BANDS = [
  { label: 'Under ₹499', hint: 'Easy picks', params: 'maxPrice=499' },
  { label: '₹500 – ₹999', hint: 'Everyday style', params: 'minPrice=500&maxPrice=999' },
  { label: '₹1,000 – ₹1,999', hint: 'Step it up', params: 'minPrice=1000&maxPrice=1999' },
  { label: '₹2,000 & above', hint: 'Treat yourself', params: 'minPrice=2000' },
];

export default function PriceTiles() {
  return (
    <section className="w-full px-3 pt-8 sm:px-4 lg:min-w-0 lg:flex-1">
      <p className="eyebrow mb-1">YOUR BUDGET</p>
      <h2 className="font-display font-medium text-3xl text-brand-deep mb-4">Shop by Price</h2>
      <div className="grid grid-cols-2 gap-3 sm:gap-4 2xl:grid-cols-4">
        {BANDS.map((b) => (
          <Link
            key={b.label}
            to={`/shop?${b.params}`}
            className="group flex flex-col gap-1 rounded-2xl border border-brand-deep/10 bg-white p-5 text-brand-deep shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-brand-pink hover:text-brand-pink hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-pink focus-visible:ring-offset-2 active:translate-y-0 active:scale-95"
          >
            <span className="font-display text-xl font-bold leading-tight sm:text-2xl">{b.label}</span>
            <span className="flex items-center justify-between text-sm text-brand-deep/60 group-hover:text-brand-pink">
              {b.hint}
              <span className="transition-transform duration-200 group-hover:translate-x-1">→</span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
