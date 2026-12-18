import { useState, useEffect, useRef } from 'react';
import { LinesSkeleton } from '../common/Skeleton';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { getAllCategories } from '../../api/categoryApi';
import { getTrendingProducts } from '../../api/productApi';

export default function ShopMegaMenu() {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [categories, setCategories] = useState([]);
  const [featured, setFeatured] = useState(null);
  const loaded = useRef(false);
  const closeTimer = useRef(null);
  const rootRef = useRef(null);

  // close after navigating
  useEffect(() => {
    setOpen(false); // eslint-disable-line react-hooks/set-state-in-effect
  }, [pathname]);

  const show = () => {
    clearTimeout(closeTimer.current);
    setOpen(true);
    if (loaded.current) return;
    loaded.current = true;
    getAllCategories()
      .then((res) => setCategories(Array.isArray(res.data) ? res.data : []))
      .catch(() => {});
    getTrendingProducts(1)
      .then((res) => {
        const d = res.data;
        const list = Array.isArray(d) ? d : d?.content || [];
        setFeatured(list[0] || null);
      })
      .catch(() => {});
  };
  // small delay so the pointer can travel from the link to the panel
  const hide = () => {
    clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setOpen(false), 120);
  };

  // Touch screens have no hover: the first tap on "Shop" opens the panel, the second goes to /shop.
  const onShopClick = (e) => {
    if (!open && window.matchMedia('(hover: none)').matches) {
      e.preventDefault();
      show();
    }
  };

  // tapping anywhere outside closes the panel (touch has no mouse-leave)
  useEffect(() => {
    if (!open) return;
    const onDown = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [open]);

  const image = featured?.image || (Array.isArray(featured?.images) ? featured.images[0] : null);

  return (
    <div
      ref={rootRef}
      className="relative"
      // touch browsers fire fake mouse/focus events just before a tap's click; ignore them so the
      // first tap can open the panel instead of navigating
      onMouseEnter={() => !window.matchMedia('(hover: none)').matches && show()}
      onMouseLeave={hide}
      onFocus={(e) => e.target.matches(':focus-visible') && show()}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) hide();
      }}
      onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}
    >
      <Link
        to="/shop"
        onClick={onShopClick}
        aria-haspopup="true"
        aria-expanded={open}
        className="hover:text-brand-pink transition-colors"
      >
        Shop
      </Link>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.15 }}
            className="absolute left-1/2 top-full z-50 w-[min(52rem,92vw)] -translate-x-1/2 pt-4 font-sans normal-case tracking-normal"
          >
            <div className="grid gap-6 rounded-2xl border border-gray-100 bg-white p-6 shadow-xl md:grid-cols-[1fr_16rem]">
              <div>
                <p className="mb-3 eyebrow">SHOP BY CATEGORY</p>
                {categories.length === 0 ? (
                  <LinesSkeleton rows={4} />
                ) : (
                  <ul className="grid grid-cols-2 gap-x-6 gap-y-1 sm:grid-cols-3">
                    {categories.map((c) => (
                      <li key={c.id}>
                        <Link
                          to={`/shop?categoryId=${c.id}`}
                          className="block rounded-lg px-3 py-2 text-base font-medium text-gray-700 transition-colors hover:bg-brand-pink/10 hover:text-brand-pink"
                        >
                          {c.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
                <Link to="/shop" className="mt-4 inline-block text-sm font-semibold text-brand-pink hover:underline">
                  View all products →
                </Link>
              </div>

              {featured && (
                <Link
                  to={`/products/${featured.id}`}
                  className="group relative block overflow-hidden rounded-xl bg-gray-100"
                >
                  {image && (
                    <img
                      src={image}
                      alt={featured.title}
                      className="h-56 w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  )}
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-4 text-white">
                    <p className="text-xs font-semibold uppercase tracking-wider  text-brand-pink">Featured</p>
                    <p className="truncate font-display text-lg font-semibold">{featured.title}</p>
                    <p className="text-sm">₹{featured.effectivePrice ?? featured.price}</p>
                  </div>
                </Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}