// src/components/product/SizeGuideModal.jsx
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

import { SIZE_CHART } from '../../utils/sizeChart';

const TIPS = [
  ['Chest', 'Measure around the fullest part of your chest, keeping the tape level under your arms.'],
  ['Waist', 'Measure around your natural waistline, the narrowest part of your torso.'],
  ['Hips', 'Measure around the fullest part of your hips, about 20 cm below your waist.'],
];

export default function SizeGuideModal({ open, onClose, selectedSize }) {
  const [unit, setUnit] = useState('in');
  const closeRef = useRef(null);
  const lastFocus = useRef(null);

  useEffect(() => {
    if (!open) return;
    lastFocus.current = document.activeElement;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'Tab') {
        // keep focus inside the dialog
        const nodes = document.querySelectorAll('#size-guide-dialog button, #size-guide-dialog a[href]');
        if (!nodes.length) return;
        const first = nodes[0];
        const last = nodes[nodes.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
      lastFocus.current?.focus?.();
    };
  }, [open, onClose]);

  const val = (n) => (unit === 'in' ? n : Math.round(n * 2.54));

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[100] flex items-end justify-center bg-black/55 p-0 sm:items-center sm:p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          onMouseDown={(e) => e.target === e.currentTarget && onClose()}
        >
          <motion.div
            id="size-guide-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="size-guide-title"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-white p-6 shadow-2xl sm:rounded-3xl"
          >
            <div className="mb-4 flex items-start justify-between gap-4">
              <div>
                <h2 id="size-guide-title" className="font-display text-2xl font-medium text-brand-deep">
                  Size guide
                </h2>
                <p className="mt-1 text-sm text-gray-500">Body measurements. If you&apos;re between sizes, go one size up.</p>
              </div>
              <button
                ref={closeRef}
                type="button"
                onClick={onClose}
                aria-label="Close size guide"
                className="-mr-2 -mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-gray-500 hover:bg-gray-100"
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </div>

            <div role="group" aria-label="Units" className="mb-4 inline-flex rounded-full border border-gray-200 p-0.5 text-sm font-semibold">
              {['in', 'cm'].map((u) => (
                <button
                  key={u}
                  type="button"
                  aria-pressed={unit === u}
                  onClick={() => setUnit(u)}
                  className={`rounded-full px-4 py-1 ${unit === u ? 'bg-brand-deep text-white' : 'text-gray-600'}`}
                >
                  {u === 'in' ? 'Inches' : 'cm'}
                </button>
              ))}
            </div>

            <div className="overflow-hidden rounded-xl border border-gray-200">
              <table className="w-full text-center text-sm">
                <caption className="sr-only">Size chart in {unit === 'in' ? 'inches' : 'centimetres'}</caption>
                <thead className="bg-gray-50 text-xs uppercase tracking-wider text-gray-500">
                  <tr>
                    <th scope="col" className="px-3 py-2">Size</th>
                    <th scope="col" className="px-3 py-2">Chest</th>
                    <th scope="col" className="px-3 py-2">Waist</th>
                    <th scope="col" className="px-3 py-2">Hips</th>
                  </tr>
                </thead>
                <tbody>
                  {SIZE_CHART.map((r) => {
                    const mine = selectedSize && selectedSize.toUpperCase() === r.size;
                    return (
                      <tr key={r.size} className={`border-t border-gray-100 ${mine ? 'bg-brand-pink/10 font-semibold' : ''}`}>
                        <th scope="row" className="px-3 py-2.5 text-brand-deep">
                          {r.size}
                          {mine && <span className="ml-1 text-[10px] font-bold uppercase text-brand-pink">yours</span>}
                        </th>
                        <td className="px-3 py-2.5">{val(r.chest)}</td>
                        <td className="px-3 py-2.5">{val(r.waist)}</td>
                        <td className="px-3 py-2.5">{val(r.hips)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <h3 className="mb-2 mt-6 font-display text-lg font-[700] text-brand-deep">How to measure</h3>
            <dl className="space-y-2 text-sm">
              {TIPS.map(([k, v]) => (
                <div key={k} className="flex gap-3">
                  <dt className="w-14 shrink-0 font-semibold text-gray-800">{k}</dt>
                  <dd className="text-gray-600">{v}</dd>
                </div>
              ))}
            </dl>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
