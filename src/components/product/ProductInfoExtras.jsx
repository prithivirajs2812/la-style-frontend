// src/components/product/ProductInfoExtras.jsx
// Extra detail blocks for the product page, built only from data the product already has.
import { Link } from 'react-router-dom';

import { formatPrice } from '../../utils/formatPrice';
export function Breadcrumb({ product }) {
  const crumbs = [
    { label: 'Home', to: '/' },
    { label: 'Shop', to: '/shop' },
    product.categoryName && {
      label: product.categoryName,
      to: product.categoryId ? `/shop?categoryId=${product.categoryId}` : '/shop',
    },
  ].filter(Boolean);

  return (
    <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center gap-1.5 text-sm text-gray-500">
      {crumbs.map((c) => (
        <span key={c.label} className="flex items-center gap-1.5">
          <Link to={c.to} className="hover:text-brand-pink hover:underline">{c.label}</Link>
          <span aria-hidden="true">›</span>
        </span>
      ))}
      <span className="max-w-[16rem] truncate font-medium text-brand-deep">{product.title}</span>
    </nav>
  );
}

export function PriceExtras({ product }) {
  const saved = Number(product.price) - Number(product.effectivePrice);
  return (
    <div className="mb-5 -mt-3 text-sm text-gray-500">
      {saved > 0 && (
        <p className="font-medium text-green-700">
          You save {formatPrice(Math.round(saved))} ({product.discountPercent}% off the M.R.P.)
        </p>
      )}
      <p>Inclusive of all taxes</p>
    </div>
  );
}

const PERKS = [
  { icon: 'M3 7h11v9H3zM14 10h4l3 3v3h-7M7 19a1.5 1.5 0 100-3 1.5 1.5 0 000 3zM17 19a1.5 1.5 0 100-3 1.5 1.5 0 000 3z', title: 'Free delivery', sub: 'On all orders' },
  { icon: 'M3 12a9 9 0 109-9M3 4v5h5', title: '7-day returns', sub: 'Easy return policy' },
  { icon: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM9 12l2 2 4-4', title: 'Secure payment', sub: '100% safe checkout' },
  { icon: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z', title: 'Quality checked', sub: 'Premium products' },
];

export function PerkTiles() {
  return (
    <ul className="mb-6 grid grid-cols-2 gap-3 border-y border-gray-200 py-5 sm:grid-cols-4">
      {PERKS.map((p) => (
        <li key={p.title} className="flex flex-col items-center gap-1.5 text-center">
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-purple/10 text-brand-purple">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d={p.icon} />
            </svg>
          </span>
          <span className="text-sm font-semibold text-brand-deep">{p.title}</span>
          <span className="text-xs text-gray-500">{p.sub}</span>
        </li>
      ))}
    </ul>
  );
}

export function SoldBy({ product }) {
  if (!product.sellerName) return null;
  return (
    <p className="mt-6 text-sm text-gray-500">
      Sold by <span className="font-semibold text-brand-purple">{product.sellerName}</span> · Fulfilled by LA Style
    </p>
  );
}

function unique(list) {
  return [...new Set(list.filter(Boolean))];
}

export function ProductDetailsSection({ product, variants }) {
  const sizes = unique(variants.map((v) => v.size));
  const colors = unique(variants.map((v) => v.color));

  // Turn the description into scannable points: one per line, otherwise one per sentence.
  const raw = (product.description || '').trim();
  const lines = raw.includes('\n') ? raw.split(/\n+/) : raw.split(/(?<=[.!?])\s+/);
  const points = lines.map((l) => l.replace(/^[-•*\s]+/, '').trim()).filter(Boolean);

  const rows = [
    ['Category', product.categoryName],
    ['Available sizes', sizes.join(', ')],
    ['Available colours', colors.join(', ')],
    ['Seller', product.sellerName],
    ['Availability', product.stock > 0 ? 'In stock' : 'Out of stock'],
    ['Product ID', `LA-${product.id}`],
    ['Listed on', product.createdAt ? new Date(product.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : ''],
  ].filter(([, v]) => v);

  return (
    <section className="mt-8 grid gap-6 md:grid-cols-2">
      <div className="pop-card p-6 md:p-8">
        <h2 className="font-display font-medium text-2xl text-brand-deep mb-4">About this item</h2>
        {points.length > 0 ? (
          <ul className="list-disc space-y-2 pl-5 text-gray-700 marker:text-brand-pink">
            {points.map((p, i) => <li key={i}>{p}</li>)}
          </ul>
        ) : (
          <p className="text-gray-500">No description provided.</p>
        )}
      </div>

      <div className="pop-card p-6 md:p-8">
        <h2 className="font-display font-medium text-2xl text-brand-deep mb-4">Product details</h2>
        <dl className="divide-y divide-gray-200 text-sm">
          {rows.map(([k, v]) => (
            <div key={k} className="grid grid-cols-[9rem_1fr] gap-3 py-2.5">
              <dt className="font-semibold text-gray-600">{k}</dt>
              <dd className="text-gray-800">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
