// src/components/home/ProductRail.jsx
import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import ProductCard from '../product/ProductCard';
import { ProductCardSkeleton } from '../common/Skeleton';

/**
 * Horizontal, swipeable row of products. `fetcher` returns an axios promise whose data is
 * either an array or a Spring page ({ content }). Hides itself when there is nothing to show.
 */
export default function ProductRail({ eyebrow, title, to, fetcher }) {
  const [state, setState] = useState({ loading: true, items: [] });
  const scroller = useRef(null);

  const scrollRail = (dir) => {
    const el = scroller.current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: 'smooth' });
  };

  useEffect(() => {
    let ignore = false;
    fetcher()
      .then((res) => {
        const d = res.data;
        const items = Array.isArray(d) ? d : d?.content || [];
        if (!ignore) setState({ loading: false, items });
      })
      .catch(() => {
        if (!ignore) setState({ loading: false, items: [] });
      });
    return () => {
      ignore = true;
    };
    // fetcher is a stable module-level closure per rail instance
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!state.loading && state.items.length === 0) return null;

  return (
    <section className="w-full px-3 pt-8 sm:px-4">
      <div className="mb-4 flex items-end justify-between">
        <div>
          <p className="eyebrow mb-1">{eyebrow}</p>
          <h2 className="font-display font-medium text-3xl text-brand-deep">{title}</h2>
        </div>
        {to && (
          <Link to={to} className="text-sm font-semibold text-brand-pink hover:underline">
            See all →
          </Link>
        )}
      </div>

      <div className="group/rail relative">
        <div
          ref={scroller}
          className="no-scrollbar -mx-3 flex snap-x scroll-px-3 gap-4 overflow-x-auto px-3 sm:-mx-4 sm:scroll-px-4 sm:px-4 pb-3"
        >
          {state.loading
            ? Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="w-44 shrink-0 sm:w-52">
                  <ProductCardSkeleton />
                </div>
              ))
            : state.items.map((p) => (
                <div key={p.id} className="w-44 shrink-0 snap-start sm:w-52">
                  <ProductCard product={p} compact />
                </div>
              ))}
        </div>

        {!state.loading && state.items.length > 4 && (
          <>
            <button
              type="button"
              aria-label="Previous products"
              onClick={() => scrollRail(-1)}
              className="absolute left-0 top-1/3 z-10 hidden h-10 w-10 -translate-x-1/2 items-center justify-center rounded-full bg-white text-brand-deep shadow-lg ring-1 ring-black/10 transition hover:text-brand-pink md:group-hover/rail:flex md:group-focus-within/rail:flex"
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M15 18l-6-6 6-6" />
              </svg>
            </button>

            <button
              type="button"
              aria-label="Next products"
              onClick={() => scrollRail(1)}
              className="absolute right-0 top-1/3 z-10 hidden h-10 w-10 translate-x-1/2 items-center justify-center rounded-full bg-white text-brand-deep shadow-lg ring-1 ring-black/10 transition hover:text-brand-pink md:group-hover/rail:flex md:group-focus-within/rail:flex"
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M9 18l6-6-6-6" />
              </svg>
            </button>
          </>
        )}
      </div>
    </section>
  );
}