// src/components/common/Toaster.jsx
import { useEffect, useRef } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import useToastStore from '../../store/useToastStore';

const ICONS = {
  success: 'M5 13l4 4L19 7',
  error: 'M12 8v5m0 3.5v.01M10.3 3.9L2.4 17.5A2 2 0 004.1 20.5h15.8a2 2 0 001.7-3L13.7 3.9a2 2 0 00-3.4 0z',
  info: 'M12 11v5m0-8.5v.01M12 21a9 9 0 100-18 9 9 0 000 18z',
};
const TINT = { success: '#34D399', error: '#FB7185', info: '#A78BFA' };

function ToastItem({ toast, reduce }) {
  const dismiss = useToastStore((s) => s.dismiss);
  const timer = useRef(null);
  const remaining = useRef(toast.duration);
  const startedAt = useRef(0);

  const start = () => {
    clearTimeout(timer.current);
    startedAt.current = Date.now();
    timer.current = setTimeout(() => dismiss(toast.id), remaining.current);
  };
  const pause = () => {
    clearTimeout(timer.current);
    remaining.current = Math.max(1200, remaining.current - (Date.now() - startedAt.current));
  };

  useEffect(() => {
    start();
    return () => clearTimeout(timer.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <motion.div
      layout={!reduce}
      initial={reduce ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={reduce ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.97 }}
      transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
      drag={reduce ? false : 'x'}
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.6}
      onDragEnd={(_, info) => Math.abs(info.offset.x) > 80 && dismiss(toast.id)}
      onMouseEnter={pause}
      onMouseLeave={start}
      onFocus={pause}
      onBlur={start}
      role={toast.type === 'error' ? 'alert' : 'status'}
      className="toast-card pointer-events-auto flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm shadow-xl"
    >
      <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0" fill="none" stroke={TINT[toast.type]} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={ICONS[toast.type]} />
      </svg>
      <p className="min-w-0 flex-1 font-medium leading-snug">{toast.message}</p>
      {toast.action && (
        <button
          type="button"
          onClick={() => {
            toast.action.onClick();
            dismiss(toast.id);
          }}
          className="toast-action shrink-0 rounded-md px-2 py-1 text-sm font-bold underline-offset-4 hover:underline"
        >
          {toast.action.label}
        </button>
      )}
      <button
        type="button"
        onClick={() => dismiss(toast.id)}
        aria-label="Dismiss notification"
        className="toast-close -mr-1 shrink-0 rounded-md p-1"
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      </button>
    </motion.div>
  );
}

/** Mount once (App.jsx). Bottom-centre; on phones it sits above the tab bar. */
export default function Toaster() {
  const toasts = useToastStore((s) => s.toasts);
  const reduce = useReducedMotion();

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-20 z-[90] mx-auto flex w-full max-w-md flex-col gap-2 px-4 md:bottom-6"
    >
      <AnimatePresence initial={false}>
        {toasts.map((t) => (
          <ToastItem key={t.id} toast={t} reduce={reduce} />
        ))}
      </AnimatePresence>
    </div>
  );
}
