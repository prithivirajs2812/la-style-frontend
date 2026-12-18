// src/components/cart/PriceDetails.jsx
import { getTotals } from '../../utils/cartTotals';
import { formatPrice } from '../../utils/formatPrice';
// Price breakdown + trust badges shared by Cart and Checkout. Built from the cart's own fields.
const BADGES = [
  { icon: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM9 12l2 2 4-4', label: 'Secure payments' },
  { icon: 'M3 12a9 9 0 109-9M3 4v5h5', label: '7-day easy returns' },
  { icon: 'M3 7h11v9H3zM14 10h4l3 3v3h-7M7 19a1.5 1.5 0 100-3 1.5 1.5 0 000 3zM17 19a1.5 1.5 0 100-3 1.5 1.5 0 000 3z', label: 'Free delivery' },
];

function TrustBadges() {
  return (
    <ul className="mt-5 grid grid-cols-3 gap-2 border-t border-gray-200 pt-4">
      {BADGES.map((b) => (
        <li key={b.label} className="flex flex-col items-center gap-1 text-center">
          <svg viewBox="0 0 24 24" className="h-5 w-5 text-brand-purple" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d={b.icon} />
          </svg>
          <span className="text-[11px] font-medium leading-tight text-gray-600">{b.label}</span>
        </li>
      ))}
    </ul>
  );
}

export default function PriceDetails({ cart, children }) {
  const { mrp, discount, total, count } = getTotals(cart);

  return (
    <div className="pop-card price-panel h-fit p-6 md:sticky md:top-28">
      <h2 className="mb-4 font-display text-xl font-medium text-brand-deep">Price details</h2>

      <dl className="space-y-2.5 text-base text-gray-700">
        <div className="flex justify-between">
          <dt>Price ({count} {count === 1 ? 'item' : 'items'})</dt>
          <dd>{formatPrice(mrp)}</dd>
        </div>
        {discount > 0 && (
          <div className="flex justify-between">
            <dt>Discount</dt>
            <dd className="font-medium text-green-700">− {formatPrice(discount)}</dd>
          </div>
        )}
        <div className="flex justify-between">
          <dt>Delivery</dt>
          <dd className="font-medium text-green-700">FREE</dd>
        </div>
      </dl>

      <div className="mt-4 flex justify-between border-t border-dashed border-gray-300 pt-4 text-xl font-semibold text-brand-deep">
        <span>Total</span>
        <span>{formatPrice(total)}</span>
      </div>

      {discount > 0 && (
        <p className="mt-3 rounded-lg bg-green-50 px-3 py-2 text-sm font-semibold text-green-700">
          You will save {formatPrice(discount)} on this order
        </p>
      )}

      {children}
      <TrustBadges />
    </div>
  );
}
