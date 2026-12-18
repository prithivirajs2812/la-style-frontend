// src/components/layout/MobileTabBar.jsx
import { NavLink, useLocation } from 'react-router-dom';
import useAuthStore from '../../store/useAuthStore';
import useCartStore from '../../store/useCartStore';

const ico = { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', className: 'h-6 w-6', 'aria-hidden': true };

const ICONS = {
  home: (<svg {...ico}><path d="m3 11 9-8 9 8" /><path d="M5 10v10h14V10" /></svg>),
  shop: (<svg {...ico}><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" /><path d="M3 6h18" /><path d="M16 10a4 4 0 0 1-8 0" /></svg>),
  heart: (<svg {...ico}><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8Z" /></svg>),
  cart: (<svg {...ico}><circle cx="9" cy="21" r="1" /><circle cx="20" cy="21" r="1" /><path d="M1 1h4l2.7 13.4a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L23 6H6" /></svg>),
  user: (<svg {...ico}><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>),
};

// Pages where a persistent bottom bar would get in the way
const HIDDEN_ON = ['/login', '/register', '/checkout', '/admin', '/seller', '/my-products'];

export default function MobileTabBar() {
  const { pathname } = useLocation();
  const isAuthenticated = !!useAuthStore((s) => s.accessToken);
  const totalItems = useCartStore((s) => s.totalItems);

  if (HIDDEN_ON.some((p) => pathname === p || pathname.startsWith(`${p}/`))) return null;

  const tabs = [
    { to: '/', label: 'Home', icon: ICONS.home, end: true },
    { to: '/shop', label: 'Shop', icon: ICONS.shop },
    { to: '/wishlist', label: 'Wishlist', icon: ICONS.heart },
    { to: '/cart', label: 'Cart', icon: ICONS.cart, badge: totalItems },
    { to: isAuthenticated ? '/profile' : '/login', label: isAuthenticated ? 'Profile' : 'Login', icon: ICONS.user },
  ];

  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-gray-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
    >
      <ul className="grid grid-cols-5">
        {tabs.map((t) => (
          <li key={t.label}>
            <NavLink
              to={t.to}
              end={t.end}
              className={({ isActive }) =>
                `relative flex h-16 flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors active:scale-95 ${
                  isActive ? 'text-brand-pink' : 'text-gray-500'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span className="relative">
                    {t.icon}
                    {t.badge > 0 && (
                      <span className="absolute -right-2 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand-pink px-1 text-[10px] font-bold text-white">
                        {t.badge > 99 ? '99+' : t.badge}
                      </span>
                    )}
                  </span>
                  {t.label}
                  {isActive && <span className="absolute top-0 h-0.5 w-8 rounded-full bg-brand-pink" />}
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
