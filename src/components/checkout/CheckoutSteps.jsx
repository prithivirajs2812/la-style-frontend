// src/components/checkout/CheckoutSteps.jsx
// Cart → Checkout → Confirmation progress strip. `current` is 1, 2 or 3.
const STEPS = ['Cart', 'Checkout', 'Confirmation'];

export default function CheckoutSteps({ current = 1, className = 'mb-8' }) {
  return (
    <ol className={`flex items-center ${className}`} aria-label="Checkout progress">
      {STEPS.map((label, i) => {
        const n = i + 1;
        const done = n < current;
        const active = n === current;
        return (
          <li key={label} className="flex flex-1 items-center last:flex-none" aria-current={active ? 'step' : undefined}>
            <span className="flex items-center gap-2">
              <span
                className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold transition-colors ${
                  done
                    ? 'bg-[#2A0F4A] text-white dark:bg-[#5B21B6]'
                    : active
                      ? 'bg-white text-[#2A0F4A] ring-2 ring-[#C9A24A]'
                      : 'bg-gray-200 text-gray-500'
                }`}
              >
                {done ? (
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M5 12l5 5L20 7" />
                  </svg>
                ) : (
                  n
                )}
              </span>
              <span className={`hidden text-sm font-semibold sm:inline ${active ? 'text-brand-deep' : 'text-gray-500'}`}>
                {label}
              </span>
            </span>
            {n < STEPS.length && <span className={`mx-3 h-0.5 flex-1 rounded ${done ? 'bg-[#2A0F4A] dark:bg-[#5B21B6]' : 'bg-gray-200'}`} />}
          </li>
        );
      })}
    </ol>
  );
}
