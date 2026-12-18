// src/components/layout/Navbar.jsx
import { useState, useRef, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import logo from '../../assets/logo.png';
import useAuthStore from '../../store/useAuthStore';
import useCartStore from '../../store/useCartStore';
import { logoutUser } from '../../api/authApi';
import { getCart } from '../../api/cartApi';
import { getSearchSuggestions } from '../../api/productApi';
import useDebouncedValue from '../../hooks/useDebouncedValue';
import NotificationBell from './NotificationBell';
import ShopMegaMenu from './ShopMegaMenu';

// Crisp line icons (replace the old animated GIFs: lighter, sharper, and they follow text colour in dark mode).
const ICON_PROPS = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.6,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
  className: 'h-6 w-6 sm:h-[26px] sm:w-[26px]',
};
const SearchIcon = () => (
  <svg {...ICON_PROPS}><circle cx="11" cy="11" r="6.5" /><path d="M20 20l-4.2-4.2" /></svg>
);
const BagIcon = () => (
  <svg {...ICON_PROPS}><path d="M5 8h14l-1 12H6z" /><path d="M9 8V6.5a3 3 0 016 0V8" /></svg>
);
const UserIcon = () => (
  <svg {...ICON_PROPS}><circle cx="12" cy="8.5" r="3.8" /><path d="M4.5 20c.9-3.6 3.9-5.5 7.5-5.5s6.6 1.9 7.5 5.5" /></svg>
);

const RECENT_KEY = 'lastyle.recentSearches';
const readRecent = () => {
  try {
    const v = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]');
    return Array.isArray(v) ? v.filter((x) => typeof x === 'string').slice(0, 5) : [];
  } catch {
    return [];
  }
};
const saveRecent = (q) => {
  try {
    const next = [q, ...readRecent().filter((x) => x.toLowerCase() !== q.toLowerCase())].slice(0, 5);
    localStorage.setItem(RECENT_KEY, JSON.stringify(next));
    return next;
  } catch {
    return [q];
  }
};

export default function Navbar() {
  const user = useAuthStore((state) => state.user);
  const accessToken = useAuthStore((state) => state.accessToken);
  const isAuthenticated = !!accessToken;
  const refreshToken = useAuthStore((state) => state.refreshToken);
  const logout = useAuthStore((state) => state.logout);
  const roles = useAuthStore((state) => state.roles) || [];
  const navigate = useNavigate();
  const location = useLocation();

  const totalItems = useCartStore((state) => state.totalItems);
  const setCart = useCartStore((state) => state.setCart);
  const clearCart = useCartStore((state) => state.clear);

  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileNavPath, setMobileNavPath] = useState(null);
  const mobileNavOpen = mobileNavPath === location.pathname;
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [recent, setRecent] = useState(readRecent);
  const [activeIdx, setActiveIdx] = useState(-1);
  const menuRef = useRef(null);
  const searchRef = useRef(null);

  // Autocomplete: debounce keystrokes, and tag each response with the query it answers so a
  // slow earlier request can never overwrite the suggestions for what's currently typed.
  const debouncedQuery = useDebouncedValue(searchQuery.trim(), 250);
  const [suggestionResult, setSuggestionResult] = useState({ q: '', items: [] });
  const suggestions =
    debouncedQuery.length >= 2 && suggestionResult.q === debouncedQuery ? suggestionResult.items : [];

  useEffect(() => {
    if (debouncedQuery.length < 2) return;
    const controller = new AbortController();
    getSearchSuggestions(debouncedQuery, { signal: controller.signal })
      .then((res) => setSuggestionResult({ q: debouncedQuery, items: res.data }))
      .catch(() => {
        // Suggestions are a nicety — ignore failures and aborted requests.
      });
    return () => controller.abort();
  }, [debouncedQuery]);

  // Hydrate the badge once on login/refresh; every cart mutation elsewhere
  // (ProductDetail, Cart page) keeps it in sync after that via setCart.
  useEffect(() => {
    if (!isAuthenticated) return;

    let ignore = false;

    getCart()
      .then((res) => {
        if (!ignore) setCart(res.data);
      })
      .catch(() => {
        // Non-critical — badge just stays at its last known value.
      });

    return () => {
      ignore = true;
    };
  }, [isAuthenticated, setCart]);

  useEffect(() => {
    function handleClickOutside(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setSearchOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = async () => {
    try {
      await logoutUser(refreshToken);
    } catch (err) {
      console.error('Logout request failed:', err);
    }
    logout();
    clearCart();
    setMenuOpen(false);
    navigate('/');
  };

  useEffect(() => {
    if (!mobileNavOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setMobileNavPath(null);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [mobileNavOpen]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setRecent(saveRecent(searchQuery.trim()));
    navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    setSearchOpen(false);
    setSearchQuery('');
  };

  return (
    <>
    <aside aria-label="Store announcement" className="bg-brand-deep px-3 py-2 text-center text-[11px] font-medium tracking-[0.06em] text-purple-100 sm:px-4 sm:text-xs sm:tracking-[0.14em]">
      <span className="uppercase">Free delivery on every order</span>
      <span className="mx-2 text-brand-gold" aria-hidden="true">·</span>
      <span className="uppercase">7-day easy returns</span>
    </aside>
    <header className="w-full border-b border-line/60 bg-white sticky top-0 z-50">
      <div className="max-w-7xl mx-auto flex items-center justify-between px-3 min-[400px]:px-4 sm:px-6 py-2">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setMobileNavPath(mobileNavOpen ? null : location.pathname)}
            aria-label={mobileNavOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileNavOpen}
            aria-controls="mobile-nav"
            className="md:hidden flex h-9 w-9 items-center justify-center rounded-lg text-brand-deep hover:text-brand-pink"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
              {mobileNavOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 6l12 12M18 6L6 18" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 7h16M4 12h16M4 17h16" />
              )}
            </svg>
          </button>
          <Link to="/" className="flex items-center">
            <img src={logo} alt="LA Style" className="h-10 min-[400px]:h-11 sm:h-14 w-auto" />
          </Link>
        </div>

        <nav className="font-script  hidden md:flex gap-8 font-medium text-gray-700">
          <Link to="/" className="hover:text-link transition-colors">Home</Link>
          <ShopMegaMenu />
          <Link to="/deals" className="hover:text-link transition-colors">Deals</Link>
          <Link to="/about" className="hover:text-link transition-colors">About Us</Link>
          <Link to="/contact" className="hover:text-link transition-colors">Contact</Link>
        </nav>

        <div className="flex items-center gap-1 min-[400px]:gap-2 sm:gap-2 text-gray-700">
          <div className="sm:relative" ref={searchRef}>
            <button
              onClick={() => setSearchOpen((prev) => !prev)}
              aria-label="Search"
              aria-expanded={searchOpen}
              className="flex h-10 w-10 items-center justify-center rounded-full hover:text-link transition-colors"
            >
              <SearchIcon />
            </button>

            {searchOpen && (() => {
              const typing = searchQuery.trim().length >= 2;
              // One flat list drives both the rendering and the arrow-key navigation.
              const options = typing
                ? suggestions.map((item) => ({ key: `p${item.id}`, kind: 'product', item }))
                : recent.map((q) => ({ key: `r${q}`, kind: 'recent', q }));
              const closeSearch = () => {
                setSearchOpen(false);
                setSearchQuery('');
                setActiveIdx(-1);
              };
              const choose = (opt) => {
                if (opt.kind === 'product') {
                  navigate(`/products/${opt.item.id}`);
                } else {
                  setRecent(saveRecent(opt.q));
                  navigate(`/search?q=${encodeURIComponent(opt.q)}`);
                }
                closeSearch();
              };
              const onKeyDown = (e) => {
                if (e.key === 'ArrowDown' && options.length) {
                  e.preventDefault();
                  setActiveIdx((i) => (i + 1) % options.length);
                } else if (e.key === 'ArrowUp' && options.length) {
                  e.preventDefault();
                  setActiveIdx((i) => (i <= 0 ? options.length - 1 : i - 1));
                } else if (e.key === 'Enter' && activeIdx >= 0 && options[activeIdx]) {
                  e.preventDefault();
                  choose(options[activeIdx]);
                } else if (e.key === 'Escape') {
                  closeSearch();
                }
              };
              return (
                <form
                  onSubmit={handleSearchSubmit}
                  role="search"
                  className="absolute inset-x-3 top-full z-50 mt-1 rounded-xl border border-line/70 bg-white p-2 shadow-lg sm:inset-x-auto sm:right-0 sm:top-auto sm:mt-2 sm:w-80"
                >
                  <input
                    autoFocus
                    type="search"
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setActiveIdx(-1);
                    }}
                    onKeyDown={onKeyDown}
                    placeholder="Search products..."
                    aria-label="Search products"
                    role="combobox"
                    aria-expanded={options.length > 0}
                    aria-controls="search-options"
                    aria-autocomplete="list"
                    aria-activedescendant={activeIdx >= 0 ? `search-opt-${activeIdx}` : undefined}
                    autoComplete="off"
                    className="w-full rounded-lg border border-line px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--link)]"
                  />

                  {options.length > 0 && (
                    <div className="mt-2">
                      {!typing && (
                        <p className="px-2 pb-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-gold-ink">
                          Recent searches
                        </p>
                      )}
                      <ul id="search-options" role="listbox" aria-label={typing ? 'Search suggestions' : 'Recent searches'} className="max-h-80 overflow-y-auto">
                        {options.map((opt, idx) => (
                          <li
                            key={opt.key}
                            id={`search-opt-${idx}`}
                            role="option"
                            aria-selected={idx === activeIdx}
                          >
                            <button
                              type="button"
                              onClick={() => choose(opt)}
                              onMouseEnter={() => setActiveIdx(idx)}
                              className={`flex w-full items-center gap-3 rounded-lg px-2 py-1.5 text-left ${idx === activeIdx ? 'bg-surface-2' : 'hover:bg-surface-2'}`}
                            >
                              {opt.kind === 'product' ? (
                                <>
                                  {opt.item.image ? (
                                    <img src={opt.item.image} alt="" className="h-10 w-8 rounded object-cover bg-surface-2" />
                                  ) : (
                                    <span className="h-10 w-8 rounded bg-surface-2" />
                                  )}
                                  <span className="line-clamp-2 text-sm text-ink">{opt.item.title}</span>
                                </>
                              ) : (
                                <>
                                  <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-ink-soft" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                    <circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" />
                                  </svg>
                                  <span className="truncate text-sm text-ink">{opt.q}</span>
                                </>
                              )}
                            </button>
                          </li>
                        ))}
                      </ul>
                      {typing && (
                        <button type="submit" className="w-full px-2 py-2 text-left text-xs font-semibold text-link hover:underline">
                          See all results for &ldquo;{searchQuery.trim()}&rdquo;
                        </button>
                      )}
                    </div>
                  )}
                </form>
              );
            })()}
          </div>

          <Link to="/cart" aria-label={isAuthenticated && totalItems > 0 ? `Cart, ${totalItems} item${totalItems === 1 ? '' : 's'}` : 'Cart'} className="relative flex h-10 w-10 items-center justify-center rounded-full hover:text-link transition-colors">
            <BagIcon />
            {isAuthenticated && totalItems > 0 && (
              <span className="absolute top-0 right-0 bg-brand-pink text-white text-[11px] font-bold rounded-full h-[18px] min-w-[18px] px-1 flex items-center justify-center">
                {totalItems > 9 ? '9+' : totalItems}
              </span>
            )}
          </Link>

          {isAuthenticated && <NotificationBell />}

          {isAuthenticated ? (
            <div className="relative" ref={menuRef}>
              <button
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-label="Account menu"
                aria-expanded={menuOpen}
                aria-haspopup="menu"
                className="flex h-10 items-center gap-2 rounded-full px-2 hover:text-link transition-colors"
              >
                <UserIcon />
                <span className="hidden lg:inline font-medium text-sm capitalize text-brand-deep">
                  {user?.email?.split('@')[0]}
                </span>
              </button>

              {menuOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-gray-100 py-2 z-50">
                  <Link to="/profile" onClick={() => setMenuOpen(false)} className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                    My Profile
                  </Link>
                  <Link to="/orders" onClick={() => setMenuOpen(false)} className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                    My Orders
                  </Link>
                  <Link to="/wishlist" onClick={() => setMenuOpen(false)} className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                    My Wishlist
                  </Link>
                  {roles.includes('ROLE_SELLER') && (
                    <Link to="/seller/dashboard" onClick={() => setMenuOpen(false)} className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                      Seller Dashboard
                    </Link>
                  )}
                  {roles.includes('ROLE_ADMIN') && (
                    <Link to="/admin" onClick={() => setMenuOpen(false)} className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                      Admin Panel
                    </Link>
                  )}
                  <hr className="my-1 border-gray-100" />
                  <button onClick={handleLogout} className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50">
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link to="/login" aria-label="Account" className="flex h-10 w-10 items-center justify-center rounded-full hover:text-link transition-colors">
              <UserIcon />
            </Link>
          )}
        </div>
      </div>

      <AnimatePresence initial={false}>
        {mobileNavOpen && (
          <motion.nav
            id="mobile-nav"
            aria-label="Main"
            key="mobile-nav"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className="md:hidden overflow-hidden border-t border-gray-100 bg-white"
          >
            <div className="flex flex-col px-4 py-2 font-script text-gray-700">
              {[
                ['/', 'Home'],
                ['/shop', 'Shop'],
                ['/deals', 'Deals'],
                ['/about', 'About Us'],
                ['/contact', 'Contact'],
              ].map(([to, label]) => (
                <Link
                  key={to}
                  to={to}
                  onClick={() => setMobileNavPath(null)}
                  className="rounded-lg px-3 py-3 text-base hover:bg-brand-cream hover:text-link transition-colors"
                >
                  {label}
                </Link>
              ))}
              {!isAuthenticated && (
                <div className="mt-1 flex gap-3 border-t border-gray-100 px-3 pb-2 pt-3">
                  <Link to="/login" onClick={() => setMobileNavPath(null)} className="text-base text-brand-pink hover:underline">
                    Login
                  </Link>
                  <Link to="/register" onClick={() => setMobileNavPath(null)} className="text-base text-brand-pink hover:underline">
                    Register
                  </Link>
                </div>
              )}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
    </>
  );
}