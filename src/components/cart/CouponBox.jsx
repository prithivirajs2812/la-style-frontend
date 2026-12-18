// src/components/cart/CouponBox.jsx
import { useState } from 'react';
import { getCouponDraft, setCouponDraft } from '../../utils/couponDraft';

/** Collapsed "Have a coupon?" in the price panel. The code is checked when the order is placed. */
export default function CouponBox() {
  const [saved, setSaved] = useState(getCouponDraft);
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState('');

  const save = (e) => {
    e.preventDefault();
    const code = value.trim().toUpperCase();
    if (!code) return;
    setCouponDraft(code);
    setSaved(code);
    setValue('');
    setOpen(false);
  };

  const remove = () => {
    setCouponDraft('');
    setSaved('');
  };

  if (saved) {
    return (
      <div className="mt-5 flex items-center justify-between gap-3 rounded-lg border border-dashed border-brand-purple/40 bg-brand-purple/5 px-3 py-2.5">
        <div className="min-w-0">
          <p className="truncate text-sm font-bold tracking-wide text-brand-deep">{saved}</p>
          <p className="text-xs text-gray-500">Applied when you place your order</p>
        </div>
        <button type="button" onClick={remove} className="shrink-0 text-sm font-semibold text-gray-500 hover:text-red-500 hover:underline">
          Remove
        </button>
      </div>
    );
  }

  return (
    <div className="mt-5">
      {!open ? (
        <button type="button" onClick={() => setOpen(true)} className="text-sm font-semibold text-brand-purple hover:text-brand-pink hover:underline">
          Have a coupon code?
        </button>
      ) : (
        <form onSubmit={save} className="flex gap-2">
          <input
            autoFocus
            value={value}
            onChange={(e) => setValue(e.target.value)}
            aria-label="Coupon code"
            placeholder="Enter code"
            className="pop-input min-w-0 flex-1 uppercase placeholder:normal-case"
          />
          <button type="submit" disabled={!value.trim()} className="btn btn-secondary btn-sm shrink-0 disabled:opacity-50">
            Save
          </button>
        </form>
      )}
    </div>
  );
}
