// src/components/common/CommandPalette.jsx
// Ctrl/Cmd + K: jump to any page or product. Combobox pattern: focus stays in the input and
// the highlighted row is announced through aria-activedescendant.
import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { getSearchSuggestions } from '../../api/productApi';
import useDebouncedValue from '../../hooks/useDebouncedValue';

const PAGES = [
  { label: 'Shop all', to: '/shop', hint: 'Browse everything' },
  { label: 'Deals', to: '/deals', hint: 'Current offers' },
  { label: 'Wishlist', to: '/wishlist', hint: 'Saved items' },
  { label: 'Cart', to: '/cart', hint: 'Your bag' },
  { label: 'Orders', to: '/orders', hint: 'Track and review' },
  { label: 'Profile', to: '/profile', hint: 'Account details' },
  { label: 'About', to: '/about', hint: 'Our story' },
  { label: 'Contact', to: '/contact', hint: 'Get in touch' },
  { label: 'Shipping & delivery', to: '/policy/shipping', hint: 'Policy' },
  { label: 'Returns & refunds', to: '/policy/returns', hint: 'Policy' },
];

export default function CommandPalette() {
  const navigate = useNavigate();
  const reduceMotion = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIdx, setActiveIdx] = useState(0);
  const [result, setResult] = useState({ q: '', items: [] });
  const inputRef = useRef(null);
  const returnFocusRef = useRef(null);
  const debounced = useDebouncedValue(query.trim(), 200);

  // global shortcut
  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((o) => {
          if (!o) returnFocusRef.current = document.activeElement;
          return !o;
        });
        setQuery('');
        setActiveIdx(0);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // lock scroll + focus input while open, give focus back on close
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    inputRef.current?.focus();
    return () => {
      document.body.style.overflow = prev;
      returnFocusRef.current?.focus?.();
    };
  }, [open]);

  // product suggestions (stale answers are ignored via the q check)
  useEffect(() => {
    if (!open || debounced.length < 2) return;
    const controller = new AbortController();
    getSearchSuggestions(debounced, { signal: controller.signal })
      .then((res) => setResult({ q: debounced, items: Array.isArray(res.data) ? res.data : [] }))
      .catch(() => {});
    return () => controller.abort();
  }, [debounced, open]);

  const options = useMemo(() => {
    const q = query.trim().toLowerCase();
    const pages = PAGES.filter((p) => !q || p.label.toLowerCase().includes(q)).map((p) => ({
      key: p.to,
      kind: 'page',
      label: p.label,
      hint: p.hint,
      go: () => navigate(p.to),
    }));
    const products =
      debounced.length >= 2 && result.q === debounced
        ? result.items.slice(0, 6).map((p) => ({
            key: `p${p.id}`,
            kind: 'product',
            label: p.title,
            image: p.image,
            go: () => navigate(`/products/${p.id}`),
          }))
        : [];
    const searchRow =
      q.length >= 2
        ? [{ key: 'search', kind: 'search', label: `Search for “${query.trim()}”`, go: () => navigate(`/search?q=${encodeURIComponent(query.trim())}`) }]
        : [];
    return [...products, ...pages, ...searchRow];
  }, [query, debounced, result, navigate]);

  const safeIdx = Math.min(activeIdx, Math.max(options.length - 1, 0));

  const choose = (opt) => {
    setOpen(false);
    opt.go();
  };

  const onInputKey = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      setOpen(false);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIdx((safeIdx + 1) % Math.max(options.length, 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIdx((safeIdx - 1 + options.length) % Math.max(options.length, 1));
    } else if (e.key === 'Enter' && options[safeIdx]) {
      e.preventDefault();
      choose(options[safeIdx]);
    } else if (e.key === 'Tab') {
      e.preventDefault(); // single focus stop; arrows move through results
    }
  };

  useEffect(() => {
    document.getElementById(`cmdk-opt-${safeIdx}`)?.scrollIntoView({ block: 'nearest' });
  }, [safeIdx]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[95] flex items-start justify-center px-4 pt-[12vh]">
          <motion.div
            className="absolute inset-0 bg-[#1b0a33]/55 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.18 }}
            onClick={() => setOpen(false)}
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Command palette"
            className="relative w-full max-w-xl overflow-hidden rounded-2xl border border-line bg-surface shadow-2xl"
            initial={reduceMotion ? false : { opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: reduceMotion ? 0 : 0.18, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="flex items-center gap-3 border-b border-line px-4">
              <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0 text-ink-soft" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
                <circle cx="11" cy="11" r="6.5" /><path d="M16 16l4 4" />
              </svg>
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActiveIdx(0);
                }}
                onKeyDown={onInputKey}
                role="combobox"
                aria-expanded="true"
                aria-controls="cmdk-list"
                aria-activedescendant={options.length ? `cmdk-opt-${safeIdx}` : undefined}
                aria-label="Search products and pages"
                placeholder="Search products, or jump to a page…"
                autoComplete="off"
                className="h-14 w-full bg-transparent text-base text-ink placeholder:text-ink-soft focus:outline-none"
              />
              <kbd className="hidden shrink-0 rounded border border-line px-1.5 py-0.5 text-[11px] text-ink-soft sm:block">Esc</kbd>
            </div>

            <ul id="cmdk-list" role="listbox" aria-label="Results" className="max-h-[50vh] overflow-y-auto p-2">
              {options.map((opt, idx) => (
                <li key={opt.key} role="presentation">
                  <button
                    type="button"
                    id={`cmdk-opt-${idx}`}
                    role="option"
                    aria-selected={idx === safeIdx}
                    tabIndex={-1}
                    onClick={() => choose(opt)}
                    onMouseEnter={() => setActiveIdx(idx)}
                    className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left ${idx === safeIdx ? 'bg-surface-2' : ''}`}
                  >
                    {opt.kind === 'product' ? (
                      opt.image ? (
                        <img src={opt.image} alt="" className="h-10 w-8 rounded object-cover bg-surface-2" />
                      ) : (
                        <span className="h-10 w-8 rounded bg-surface-2" />
                      )
                    ) : (
                      <span className="flex h-8 w-8 items-center justify-center rounded-md bg-surface-2 text-gold-ink" aria-hidden="true">
                        {opt.kind === 'search' ? '↵' : '→'}
                      </span>
                    )}
                    <span className="min-w-0 flex-1 truncate text-sm text-ink">{opt.label}</span>
                    {opt.hint && <span className="hidden shrink-0 text-xs text-ink-soft sm:block">{opt.hint}</span>}
                  </button>
                </li>
              ))}
              {options.length === 0 && (
                <li role="presentation" className="px-3 py-6 text-center text-sm text-ink-soft">
                  Nothing matches “{query.trim()}”.
                </li>
              )}
            </ul>

            <div className="flex items-center gap-4 border-t border-line px-4 py-2 text-[11px] text-ink-soft">
              <span>↑↓ to move</span>
              <span>↵ to open</span>
              <span className="ml-auto">Ctrl K to toggle</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
