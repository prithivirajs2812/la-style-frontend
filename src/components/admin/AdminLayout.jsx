import { NavLink, useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
import useAuthStore from '../../store/useAuthStore';
import PanelPage from '../common/PanelPage';

const TABS = [
  { to: '/admin', label: 'Overview', end: true },
  { to: '/admin/users', label: 'Users' },
  { to: '/admin/sellers', label: 'Sellers' },
  { to: '/admin/products', label: 'Products' },
  { to: '/admin/categories', label: 'Categories' },
  { to: '/admin/coupons', label: 'Coupons' },
  { to: '/admin/banners', label: 'Banners' },
  { to: '/admin/messages', label: 'Messages' },
];

export default function AdminLayout({ children }) {
  const navigate = useNavigate();
  const accessToken = useAuthStore((state) => state.accessToken);
  const isAuthenticated = !!accessToken;

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, navigate]);

  if (!isAuthenticated) return null;

  return (
    <PanelPage
      title="Admin Panel"
      nav={
        <nav aria-label="Admin sections" className="no-scrollbar mb-8 flex gap-6 overflow-x-auto whitespace-nowrap border-b border-line">
          {TABS.map((tab) => (
            <NavLink
              key={tab.to}
              to={tab.to}
              end={tab.end}
              className={({ isActive }) =>
                `-mb-px border-b-2 pb-3 text-sm font-semibold transition-colors ${
                  isActive ? 'border-gold text-ink' : 'border-transparent text-ink-soft hover:text-ink'
                }`
              }
            >
              {tab.label}
            </NavLink>
          ))}
        </nav>
      }
    >
      {children}
    </PanelPage>
  );
}
