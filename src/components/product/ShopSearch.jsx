// src/components/product/ShopSearch.jsx
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getSearchSuggestions } from '../../api/productApi';
import useDebouncedValue from '../../hooks/useDebouncedValue';
import { addRecentSearch, clearRecentSearches, getRecentSearches, removeRecentSearch } from '../../utils/recentSearches';

/**
 * The big search box on Shop. While typing it suggests matching products; when focused and
 * empty it offers recent searches and popular categories. Fully keyboard operable.
 * Remount it (via `key`) when the URL's q changes so the draft never goes stale.
 */
export default function ShopSearch({ initial, onSearch, categories = [] }) {
  const navigate = useNavigate();
  const uid = useId();
  const listId = `${uid}-list`;
  const rootRef = useRef(null);
  const [draft, setDraft] = useState(initial);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [recent, setRecent] = useState(getRecentSearches);

  // tag each response with the query it answers, so a slow older request can't show stale results
  const debounced = useDebouncedValue(draft.trim(), 250);
  const [result, setResult] = useState({ q: '', items: [] });
  const suggestions = useMemo(
    () => (debounced.length >= 2 && result.q === debounced ? result.items : []),
    [debounced, result]
  );

  useEffect(() => {
    if (debounced.length < 2) return;
    const controller = new AbortController();
    getSearchSuggestions(debounced, { signal: controller.signal })
      .then((res) => setResult({ q: debounced, items: Array.isArray(res.data) ? res.data : [] }))
      .catch(() => {});
    return () => controller.abort();
  }, [debounced]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e) => rootRef.current && !rootRef.current.contains(e.target) && setOpen(false);
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [open]);

  const typing = draft.trim().length >= 2;

  // One flat list drives both rendering and arrow-key navigation.
  const options = useMemo(() => {
    if (typing) {
      return [
        ...suggestions.slice(0, 6).map((p) => ({ type: 'product', key: `p${p.id}`, product: p })),
        { type: 'query', key: 'q', text: draft.trim() },
      ];
    }
    return [
      ...recent.map((t) => ({ type: 'recent', key: `r${t}`, text: t })),
      ...categories.slice(0, 8).map((c) => ({ type: 'category', key: `c${c.id}`, category: c })),
    ];
  }, [typing, suggestions, draft, recent, categories]);

  const runSearch = (text) => {
    const t = text.trim();
    setOpen(false);
    if (t) setRecent(addRecentSearch(t));
    setDraft(t);
    onSearch(t);
  };

  const choose = (opt) => {
    if (opt.type === 'product') {
      setOpen(false);
      navigate(`/products/${opt.product.id}`);
    } else if (opt.type === 'category') {
      setOpen(false);
      navigate(`/shop?categoryId=${opt.category.id}`);
    } else {
      runSearch(opt.text);
    }
  };

  const onKeyDown = (e) => {
    if (e.key === 'Escape') {
      setOpen(false);
      setActive(-1);
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      if (!options.length) return;
      e.preventDefault();
      setOpen(true);
      const step = e.key === 'ArrowDown' ? 1 : -1;
      setActive((i) => (i + step + options.length) % options.length);
    } else if (e.key === 'Enter' && open && active >= 0 && options[active]) {
      e.preventDefault();
      choose(options[active]);
    }
  };

  const showPanel = open && options.length > 0;
  const optId = (i) => `${uid}-opt-${i}`;
  const recentCount = recent.length;

  return (
    <div ref={rootRef} className="relative mt-5 max-w-2xl">
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          runSearch(draft);
        }}
        className="pop-card flex h-12 items-center gap-3 !rounded-xl px-5 focus-within:ring-2 focus-within:ring-brand-pink/60"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#1E0B36" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path d="M20 20l-4-4" />
        </svg>
        <input
          role="combobox"
          aria-expanded={showPanel}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={showPanel && active >= 0 ? optId(active) : undefined}
          autoComplete="off"
          value={draft}
          onChange={(e) => {
            setDraft(e.target.value);
            setActive(-1);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
          placeholder="Search for something fun…"
          aria-label="Search products"
          className="min-w-0 flex-1 bg-transparent text-base font-medium text-brand-deep outline-none placeholder:text-brand-deep/50"
        />
        {draft && (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => {
              setDraft('');
              setActive(-1);
              setOpen(true);
            }}
            className="-mr-1 h-8 w-8 rounded-full text-lg text-gray-500 hover:bg-black/5"
          >
            ×
          </button>
        )}
        <button type="submit" className="pop-btn !px-4 !py-1.5 !text-xs">
          Search
        </button>
      </form>

      {showPanel && (
        <div className="absolute inset-x-0 top-full z-30 mt-2 max-h-[70vh] overflow-y-auto rounded-2xl border border-gray-200 bg-white p-2 shadow-xl">
          <ul id={listId} role="listbox" aria-label={typing ? 'Search suggestions' : 'Recent searches and categories'}>
            {options.map((o, i) => {
              const isActive = i === active;
              const base = `flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm ${isActive ? 'bg-brand-pink/10' : 'hover:bg-gray-50'}`;
              return (
                <li key={o.key} id={optId(i)} role="option" aria-selected={isActive}>
                  {!typing && i === 0 && recentCount > 0 && (
                    <div className="flex items-center justify-between px-3 pb-1 pt-1 text-xs font-bold uppercase tracking-wider text-gray-500">
                      Recent searches
                      <button
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => setRecent(clearRecentSearches())}
                        className="normal-case tracking-normal text-brand-purple hover:underline"
                      >
                        Clear
                      </button>
                    </div>
                  )}
                  {!typing && i === recentCount && (
                    <p className="px-3 pb-1 pt-3 text-xs font-bold uppercase tracking-wider text-gray-500">Popular categories</p>
                  )}

                  {o.type === 'recent' ? (
                    <div className={`${base} justify-between`}>
                      <button type="button" onClick={() => choose(o)} className="flex min-w-0 flex-1 items-center gap-3 text-left">
                        <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-gray-400" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                          <path d="M3 12a9 9 0 109-9M3 4v5h5M12 8v4l3 2" />
                        </svg>
                        <span className="truncate">{o.text}</span>
                      </button>
                      <button
                        type="button"
                        aria-label={`Remove ${o.text} from recent searches`}
                        onClick={() => setRecent(removeRecentSearch(o.text))}
                        className="h-7 w-7 shrink-0 rounded-full text-gray-400 hover:bg-gray-100 hover:text-gray-700"
                      >
                        ×
                      </button>
                    </div>
                  ) : (
                    <button type="button" onClick={() => choose(o)} className={base}>
                      {o.type === 'product' && (
                        <>
                          {o.product.image ? (
                            <img src={o.product.image} alt="" className="h-10 w-10 shrink-0 rounded-lg bg-gray-100 object-cover" />
                          ) : (
                            <span className="h-10 w-10 shrink-0 rounded-lg bg-gray-100" />
                          )}
                          <span className="line-clamp-1 font-medium text-brand-deep">{o.product.title}</span>
                        </>
                      )}
                      {o.type === 'query' && (
                        <>
                          <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-brand-purple" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
                            <circle cx="11" cy="11" r="7" />
                            <path d="M20 20l-4-4" />
                          </svg>
                          <span className="font-semibold text-brand-purple">
                            Search for &ldquo;{o.text}&rdquo;
                          </span>
                        </>
                      )}
                      {o.type === 'category' && <span className="font-medium text-brand-deep">{o.category.name}</span>}
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
