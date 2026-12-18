// src/components/product/StickyAddBar.jsx
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { formatPrice } from '../../utils/formatPrice';

/**
 * Slim bar with price + Add to Cart that appears once the page's main Add to Cart button
 * has scrolled out of view. On phones it sits above the bottom tab bar.
 */
export default function StickyAddBar({ targetRef, title, price, imageUrl, label, disabled, onAdd }) {
  const [show, setShow] = useState(false);
  const btnRef = useRef(null);

  useEffect(() => {
    // Plain scroll check instead of IntersectionObserver: an observer only fires when the
    // button crosses the viewport edge, so jumping straight past it (End key, fast flick)
    // would never show the bar.
    let frame = 0;
    const update = () => {
      frame = 0;
      const el = targetRef.current;
      if (el) setShow(el.getBoundingClientRect().bottom < 0);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [targetRef]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 80, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 340, damping: 30 }}
          className="fixed inset-x-0 bottom-16 z-30 border-t border-gray-200 bg-white/95 shadow-[0_-8px_24px_rgba(0,0,0,.08)] backdrop-blur md:bottom-0"
        >
          <div className="mx-auto flex max-w-7xl items-center gap-3 px-3 py-2.5 sm:px-6">
            <div className="h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-gray-100">
              {imageUrl && <img src={imageUrl} alt="" className="h-full w-full object-cover" />}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-gray-800">{title}</p>
              <p className="text-base font-bold text-brand-deep">{formatPrice(price)}</p>
            </div>
            <button
              ref={btnRef}
              type="button"
              disabled={disabled}
              onClick={() => onAdd(btnRef.current)}
              className="shrink-0 rounded-full bg-brand-deep px-6 py-2.5 text-sm font-semibold text-white transition-all hover:bg-brand-purple active:scale-95 disabled:opacity-60"
            >
              {label}
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
