// src/components/order/OrderTimeline.jsx
import { motion } from 'framer-motion';

const FLOW = [
  { status: 'PENDING', label: 'Placed' },
  { status: 'CONFIRMED', label: 'Confirmed' },
  { status: 'SHIPPED', label: 'Shipped' },
  { status: 'DELIVERED', label: 'Delivered' },
];

const CheckIcon = () => (
  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m5 12 5 5L20 7" />
  </svg>
);

/**
 * Progress line for an order. Cancelled orders show Placed -> Cancelled in red;
 * returned orders show the full journey plus a Returned step.
 */
function fmt(value) {
  if (!value) return null;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  return {
    day: d.toLocaleDateString(undefined, { day: 'numeric', month: 'short' }),
    time: d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' }),
  };
}

export default function OrderTimeline({ status, history = [], createdAt, updatedAt }) {
  let steps;
  let current; // index of the step that is "now"
  let failed = false;

  if (status === 'CANCELLED') {
    steps = [{ label: 'Placed' }, { label: 'Cancelled' }];
    current = 1;
    failed = true;
  } else if (status === 'RETURNED') {
    steps = [...FLOW, { label: 'Returned' }];
    current = FLOW.length;
  } else {
    steps = FLOW;
    current = Math.max(0, FLOW.findIndex((s) => s.status === status));
  }

  // When each step was reached: the history if we have it; older orders fall back to the
  // placed date and (for the current step) the last-updated time.
  const statusKeys = status === 'CANCELLED'
    ? ['PENDING', 'CANCELLED']
    : status === 'RETURNED'
      ? [...FLOW.map((f) => f.status), 'RETURNED']
      : FLOW.map((f) => f.status);
  const when = (i) => {
    const hit = Array.isArray(history) ? history.find((h) => h.status === statusKeys[i]) : null;
    if (hit) return fmt(hit.changedAt);
    if (i === 0) return fmt(createdAt);
    if (i === current) return fmt(updatedAt);
    return null;
  };

  const lastIndex = steps.length - 1;
  const pct = lastIndex === 0 ? 100 : (current / lastIndex) * 100;
  const accent = failed ? 'bg-red-500' : 'bg-brand-pink';

  return (
    <ol
      aria-label={`Order progress: ${steps[current].label}`}
      className="relative mb-8 grid rounded-2xl border border-gray-200 bg-white px-3 py-6 shadow-sm sm:px-8"
      style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}
    >
      {/* track + animated fill, running between the first and last dot centres */}
      <div
        className="absolute top-[2.15rem] h-1 -translate-y-1/2 rounded-full bg-gray-200"
        style={{ left: `${50 / steps.length}%`, right: `${50 / steps.length}%` }}
        aria-hidden="true"
      >
        <motion.div
          className={`h-full rounded-full ${accent}`}
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.9, ease: 'easeOut' }}
        />
      </div>

      {steps.map((step, i) => {
        const done = i < current || (i === current && status === 'DELIVERED');
        const isNow = i === current;
        return (
          <li key={step.label} className="relative flex flex-col items-center gap-2 text-center" aria-current={isNow ? 'step' : undefined}>
            <motion.span
              initial={{ scale: 0.6 }}
              animate={{ scale: 1 }}
              transition={{ delay: i * 0.12, type: 'spring', stiffness: 400, damping: 18 }}
              className={`relative z-10 flex h-8 w-8 items-center justify-center rounded-full border-2 text-white ${
                i <= current ? `${accent} border-transparent` : 'border-gray-300 bg-white'
              } ${isNow && !done ? (failed ? 'ring-4 ring-red-100' : 'ring-4 ring-pink-100') : ''}`}
            >
              {i <= current && (failed && isNow ? <span className="text-sm font-bold">✕</span> : <CheckIcon />)}
            </motion.span>
            <span className={`text-xs font-medium sm:text-sm ${i <= current ? 'text-brand-deep' : 'text-gray-400'}`}>
              {step.label}
            </span>
            {i <= current && when(i) && (
              <span className="-mt-1 text-[11px] leading-tight text-gray-500 sm:text-xs">
                {when(i).day}
                <br />
                {when(i).time}
              </span>
            )}
          </li>
        );
      })}
    </ol>
  );
}
