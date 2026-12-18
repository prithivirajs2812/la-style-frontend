// src/components/order/OrderPlacedHero.jsx
import { motion, useReducedMotion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { formatPrice } from '../../utils/formatPrice';

const CONFETTI = [
  { x: -150, y: -90, r: 200, c: '#EC1E63' },
  { x: -95, y: -140, r: -160, c: '#F5C542' },
  { x: -30, y: -165, r: 120, c: '#6B21A8' },
  { x: 40, y: -150, r: -220, c: '#34D399' },
  { x: 100, y: -125, r: 180, c: '#F5C542' },
  { x: 155, y: -80, r: -140, c: '#EC1E63' },
  { x: -125, y: -30, r: 90, c: '#A78BFA' },
  { x: 130, y: -35, r: -100, c: '#6B21A8' },
];

/** The "your order is in" moment shown once right after checkout. */
export default function OrderPlacedHero({ order }) {
  const reduce = useReducedMotion();
  const count = order.items?.reduce((n, i) => n + (i.quantity || 1), 0) || 0;
  const payLabel = order.paymentMethod === 'COD' ? 'Pay on delivery' : order.paymentMethod;

  return (
    <motion.section
      initial={reduce ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.23, 1, 0.32, 1] }}
      aria-labelledby="order-placed-title"
      className="mb-8 overflow-hidden rounded-3xl border border-emerald-200 bg-gradient-to-b from-emerald-50 to-white px-6 py-8 text-center shadow-sm md:py-10"
    >
      <div className="relative mx-auto mb-5 flex h-20 w-20 items-center justify-center">
        {!reduce &&
          CONFETTI.map((c, i) => (
            <motion.span
              key={i}
              aria-hidden="true"
              className="absolute left-1/2 top-1/2 h-2 w-2 rounded-sm"
              style={{ background: c.c }}
              initial={{ x: 0, y: 0, opacity: 1, rotate: 0, scale: 1 }}
              animate={{ x: c.x, y: c.y, opacity: 0, rotate: c.r, scale: 0.6 }}
              transition={{ duration: 0.9, delay: 0.25, ease: [0.23, 1, 0.32, 1] }}
            />
          ))}
        <motion.span
          className="absolute inset-0 rounded-full bg-emerald-500"
          initial={reduce ? false : { scale: 0.4, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 300, damping: 18 }}
        />
        <svg viewBox="0 0 24 24" className="relative h-10 w-10" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <motion.path
            d="M5 12.5l4.5 4.5L19 7.5"
            initial={reduce ? false : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.4, delay: 0.2, ease: 'easeOut' }}
          />
        </svg>
      </div>

      <h2 id="order-placed-title" className="font-display text-3xl font-medium text-emerald-900 md:text-4xl">
        Order placed. Thank you!
      </h2>
      <p className="mx-auto mt-2 max-w-md text-base text-emerald-900/75">
        We&apos;ve received your order and will update you here as it moves along.
      </p>

      <dl className="mx-auto mt-6 grid max-w-xl grid-cols-1 gap-3 text-left sm:grid-cols-3">
        {[
          ['Order number', `#${order.id}`],
          ['Items', `${count} item${count === 1 ? '' : 's'}`],
          ['Total', formatPrice(order.totalAmount)],
        ].map(([k, v]) => (
          <div key={k} className="rounded-xl border border-emerald-100 bg-white px-4 py-3">
            <dt className="text-xs font-semibold uppercase tracking-wider text-emerald-800/70">{k}</dt>
            <dd className="mt-0.5 text-lg font-bold text-brand-deep">{v}</dd>
          </div>
        ))}
      </dl>
      {payLabel && <p className="mt-3 text-sm text-emerald-900/70">Payment: {payLabel}</p>}

      <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
        <Link to="/shop" className="pop-btn inline-block text-center">
          Continue shopping
        </Link>
        <Link to="/orders" className="pop-btn pop-btn-light inline-block text-center">
          View all orders
        </Link>
      </div>
    </motion.section>
  );
}
