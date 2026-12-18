// src/components/home/banner/Countdown.jsx
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

const pad = (n) => String(n).padStart(2, '0');

function Unit({ value, label }) {
  return (
    <div className="flex flex-col items-center">
      <div className="relative h-12 w-12 md:h-14 md:w-14 overflow-hidden rounded-xl bg-black/25 backdrop-blur-sm ring-1 ring-white/25">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={value}
            initial={{ y: '-100%', opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: '100%', opacity: 0 }}
            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
            className="absolute inset-0 flex items-center justify-center font-display text-2xl md:text-3xl font-medium tabular-nums"
          >
            {value}
          </motion.span>
        </AnimatePresence>
      </div>
      <span className="mt-1 text-[10px] uppercase tracking-widest text-white/80">{label}</span>
    </div>
  );
}

/**
 * Ticking "ends in" timer with flipping digits. Calls onExpire once when it hits zero so the
 * carousel can drop the slide without a page refresh.
 */
export default function Countdown({ endsAt, onExpire }) {
  const target = new Date(endsAt).getTime();
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => {
      const current = Date.now();
      setNow(current);
      if (current >= target) {
        clearInterval(id);
        onExpire?.();
      }
    }, 1000);
    return () => clearInterval(id);
  }, [target, onExpire]);

  const remaining = Math.max(0, target - now);
  if (remaining === 0 || Number.isNaN(target)) return null;

  const totalSeconds = Math.floor(remaining / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return (
    <div role="timer" aria-label="Offer ends in" className="flex items-end gap-2">
      <span className="mr-1 mb-5 text-xs md:text-sm font-ui text-white/85">Ends in</span>
      {days > 0 && <Unit value={pad(days)} label="days" />}
      <Unit value={pad(hours)} label="hrs" />
      <Unit value={pad(minutes)} label="min" />
      <Unit value={pad(seconds)} label="sec" />
    </div>
  );
}
