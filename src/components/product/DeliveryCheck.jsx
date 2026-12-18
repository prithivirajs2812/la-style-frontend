// src/components/product/DeliveryCheck.jsx
import { useState } from 'react';
import { PIN_KEY, isValidPin, estimateDelivery, fmtDay } from '../../utils/delivery';

function readSaved() {
  try {
    const v = localStorage.getItem(PIN_KEY);
    return v && isValidPin(v) ? v : '';
  } catch {
    return '';
  }
}

/** "Check delivery" box: enter a PIN code, get an estimated delivery window. Remembers the PIN. */
export default function DeliveryCheck() {
  const [pin, setPin] = useState(readSaved);
  const [result, setResult] = useState(() => estimateDelivery(readSaved()));
  const [error, setError] = useState('');

  const submit = (e) => {
    e.preventDefault();
    const value = pin.trim();
    if (!isValidPin(value)) {
      setResult(null);
      setError('Enter a valid 6-digit PIN code.');
      return;
    }
    setError('');
    setResult(estimateDelivery(value));
    try {
      localStorage.setItem(PIN_KEY, value);
    } catch {
      /* private mode: just don't remember it */
    }
  };

  return (
    <section aria-labelledby="delivery-check-title" className="mb-6 rounded-2xl border border-gray-200 bg-white p-4">
      <h2 id="delivery-check-title" className="mb-2 flex items-center gap-2 text-base font-semibold text-gray-800">
        <svg viewBox="0 0 24 24" className="h-5 w-5 text-brand-purple" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M3 7h11v9H3zM14 10h4l3 3v3h-7M7 19a1.5 1.5 0 100-3 1.5 1.5 0 000 3zM17 19a1.5 1.5 0 100-3 1.5 1.5 0 000 3z" />
        </svg>
        Check delivery
      </h2>

      <form onSubmit={submit} noValidate className="flex gap-2">
        <label htmlFor="pincode" className="sr-only">
          PIN code
        </label>
        <input
          id="pincode"
          inputMode="numeric"
          autoComplete="postal-code"
          maxLength={6}
          value={pin}
          onChange={(e) => {
            setPin(e.target.value.replace(/\D/g, ''));
            setError('');
          }}
          placeholder="Enter PIN code"
          aria-invalid={!!error}
          aria-describedby={error ? 'pincode-error' : undefined}
          className={`min-w-0 flex-1 rounded-lg border px-3 py-2 text-base ${error ? 'border-red-300' : 'border-gray-300'}`}
        />
        <button type="submit" className="pop-btn !px-5 !py-2">
          Check
        </button>
      </form>

      {error && (
        <p id="pincode-error" role="alert" className="mt-2 text-sm text-red-600">
          {error}
        </p>
      )}

      {result && !error && (
        <div role="status" className="mt-3 space-y-1 text-sm">
          <p className="font-semibold text-gray-800">
            Estimated delivery: {fmtDay(result.from)} – {fmtDay(result.to)}
          </p>
          <p className="text-gray-500">Free delivery · Cash on delivery available · 7-day returns</p>
        </div>
      )}
    </section>
  );
}
