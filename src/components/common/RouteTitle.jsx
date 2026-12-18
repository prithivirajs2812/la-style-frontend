// src/components/common/RouteTitle.jsx
import { useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { SITE_NAME } from '../../hooks/useDocumentTitle';

const TITLES = {
  '/login': 'Login',
  '/register': 'Create account',
  '/shop': 'Shop',
  '/cart': 'Your cart',
  '/checkout': 'Checkout',
  '/orders': 'My orders',
  '/profile': 'My profile',
  '/wishlist': 'Wishlist',
  '/become-seller': 'Become a seller',
  '/not-authorized': 'Access denied',
  '/deals': 'Top deals',
  '/search': 'Search',
  '/about': 'About us',
  '/contact': 'Contact us',
  '/seller/dashboard': 'Seller dashboard',
  '/seller/products': 'My products',
  '/seller/orders': 'Seller orders',
  '/admin': 'Admin',
  '/admin/users': 'Admin · Users',
  '/admin/sellers': 'Admin · Sellers',
  '/admin/products': 'Admin · Products',
  '/admin/categories': 'Admin · Categories',
  '/admin/coupons': 'Admin · Coupons',
  '/admin/banners': 'Admin · Banners',
  '/admin/messages': 'Admin · Messages',
};

// Product and order detail pages set their own, more specific title.
const SELF_TITLED = [/^\/products\/[^/]+$/, /^\/orders\/[^/]+$/];

export default function RouteTitle() {
  const { pathname } = useLocation();
  const clean = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
  const selfTitled = SELF_TITLED.some((re) => re.test(clean));

  useEffect(() => {
    if (selfTitled) return;
    document.title =
      clean === '/'
        ? `${SITE_NAME} – Your Style. Your Statement.`
        : `${TITLES[clean] ?? 'Page not found'} – ${SITE_NAME}`;
  }, [clean, selfTitled]);

  return null;
}
