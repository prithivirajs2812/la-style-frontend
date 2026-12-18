// src/pages/Orders.jsx
import { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { getMyOrders } from '../api/orderApi';
import useBuyAgain from '../hooks/useBuyAgain';
import useAuthStore from '../store/useAuthStore';
import OrderStatusBadge from '../components/order/OrderStatusBadge';
import Pagination from '../components/product/Pagination';
import Skeleton from '../components/common/Skeleton';
import PopTitle from '../components/common/PopTitle';
import EmptyState from '../components/common/EmptyState';

import { formatPrice } from '../utils/formatPrice';
function PageBackground({ children }) {
  return (
    <div className="page-pop relative overflow-hidden">
      <div className="relative">{children}</div>
    </div>
  );
}

const PAGE_SIZE = 10;
const FETCH_LIMIT = 100; // newest 100 orders are loaded once, then filtered/searched/paged in the browser

const FILTERS = [
  { key: 'all', label: 'All', match: () => true },
  { key: 'active', label: 'In progress', match: (s) => ['PENDING', 'CONFIRMED', 'SHIPPED'].includes(s) },
  { key: 'delivered', label: 'Delivered', match: (s) => s === 'DELIVERED' },
  { key: 'closed', label: 'Cancelled / returned', match: (s) => ['CANCELLED', 'RETURNED'].includes(s) },
];

function Thumbs({ items }) {
  const shown = items.filter((i) => i.productImage).slice(0, 4);
  if (shown.length === 0) return <span />;
  return (
    <div className="flex items-center -space-x-2" aria-hidden="true">
      {shown.map((it, i) => (
        <img key={i} src={it.productImage} alt="" loading="lazy" className="h-11 w-11 rounded-lg border-2 border-white bg-gray-100 object-cover" />
      ))}
      {items.length > shown.length && (
        <span className="flex h-11 w-11 items-center justify-center rounded-lg border-2 border-white bg-gray-100 text-xs font-semibold text-gray-600">
          +{items.length - shown.length}
        </span>
      )}
    </div>
  );
}

export default function Orders() {
  const navigate = useNavigate();
  const accessToken = useAuthStore((state) => state.accessToken);
  const isAuthenticated = !!accessToken;
  const { buyAgain, busyId } = useBuyAgain();

  const [searchParams, setSearchParams] = useSearchParams();
  const page = Math.max(parseInt(searchParams.get('page') || '0', 10) || 0, 0);
  const statusKey = FILTERS.some((f) => f.key === searchParams.get('status')) ? searchParams.get('status') : 'all';
  const [search, setSearch] = useState('');

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Effect 1: auth guard only — nothing else in here.
  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, navigate]);

  // Effect 2: data fetching — only runs once we know we're authenticated.
  useEffect(() => {
    if (!isAuthenticated) return;

    let ignore = false;

    async function loadOrders() {
      setLoading(true);
      setError('');
      try {
        const res = await getMyOrders(0, FETCH_LIMIT);
        if (!ignore) setOrders(res.data.content);
      } catch {
        if (!ignore) setError('Failed to load your orders. Please try again.');
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    loadOrders();

    return () => {
      ignore = true;
    };
  }, [isAuthenticated]);

  const counts = useMemo(
    () => Object.fromEntries(FILTERS.map((f) => [f.key, orders.filter((o) => f.match(o.status)).length])),
    [orders]
  );

  const term = search.trim().toLowerCase().replace(/^#/, '');
  const filtered = useMemo(() => {
    const f = FILTERS.find((x) => x.key === statusKey);
    return orders.filter((o) => {
      if (!f.match(o.status)) return false;
      if (!term) return true;
      return String(o.id).includes(term) || (o.items || []).some((i) => (i.productTitle || '').toLowerCase().includes(term));
    });
  }, [orders, statusKey, term]);

  const totalPages = Math.max(Math.ceil(filtered.length / PAGE_SIZE), 1);
  const safePage = Math.min(page, totalPages - 1);
  const visible = filtered.slice(safePage * PAGE_SIZE, (safePage + 1) * PAGE_SIZE);

  const setStatus = (key) => {
    const next = new URLSearchParams();
    if (key !== 'all') next.set('status', key);
    setSearchParams(next);
  };
  const handlePageChange = (newPage) => {
    const next = new URLSearchParams(searchParams);
    next.set('page', newPage);
    setSearchParams(next);
  };
  const clearAll = () => {
    setSearch('');
    setSearchParams({});
  };

  if (!isAuthenticated) return null;

  return (
    <PageBackground>
      <div className="max-w-5xl mx-auto px-6 py-10">
        <PopTitle className="mb-6">My Orders</PopTitle>

        {error && (
          <div className="alert-error mb-6">
            {error}
          </div>
        )}

        {!loading && orders.length > 0 && (
          <div className="mb-6 space-y-4">
            <div role="group" aria-label="Filter orders by status" className="flex flex-wrap gap-2">
              {FILTERS.map((f) => (
                <button
                  key={f.key}
                  type="button"
                  aria-pressed={statusKey === f.key}
                  onClick={() => setStatus(f.key)}
                  className={`rounded-full border px-4 py-1.5 text-sm font-semibold transition-colors ${
                    statusKey === f.key
                      ? 'border-brand-deep bg-brand-deep text-white'
                      : 'border-[#D9CFE6] bg-white text-[#2A0F4A] hover:border-[#C9A24A]'
                  }`}
                >
                  {f.label} <span className="opacity-70">({counts[f.key]})</span>
                </button>
              ))}
            </div>

            <form role="search" onSubmit={(e) => e.preventDefault()} className="pop-card flex h-11 max-w-md items-center gap-3 !rounded-xl px-4">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#1E0B36" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <path d="M20 20l-4-4" />
              </svg>
              <input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  if (page) handlePageChange(0);
                }}
                aria-label="Search your orders by order number or product"
                placeholder="Order number or product name"
                className="min-w-0 flex-1 bg-transparent text-base text-brand-deep outline-none placeholder:text-brand-deep/50"
              />
              {search && (
                <button type="button" onClick={() => setSearch('')} aria-label="Clear search" className="text-gray-500 hover:text-brand-deep">
                  ×
                </button>
              )}
            </form>
          </div>
        )}

        {loading ? (
          <div className="space-y-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-28 rounded-2xl" />
            ))}
          </div>
        ) : orders.length === 0 ? (
          <EmptyState
            art="parcel"
            eyebrow="NO ORDERS YET"
            title="Nothing on its way"
            text="When you place an order you can track it, review it and buy it again from here."
            actions={[{ label: 'Start shopping', to: '/shop' }]}
          />
        ) : filtered.length === 0 ? (
          <div className="pop-card px-6 py-14 text-center">
            <p className="text-xl font-bold text-brand-deep">No orders match.</p>
            <p className="mt-1 text-gray-500">Try another status or a different search.</p>
            <button type="button" onClick={clearAll} className="pop-btn mt-6">
              Show all orders
            </button>
          </div>
        ) : (
          <>
            <p className="mb-3 text-sm text-gray-500" aria-live="polite">
              Showing {filtered.length} order{filtered.length === 1 ? '' : 's'}
            </p>
            <div className="space-y-4">
              {visible.map((order) => (
                <article key={order.id} className="pop-card p-0 transition-shadow hover:shadow-md">
                  <Link to={`/orders/${order.id}`} className="block p-6 pb-4">
                    <div className="flex items-center justify-between flex-wrap gap-3">
                      <div>
                        <p className="font-semibold text-gray-800">Order #{order.id}</p>
                        <p className="text-sm text-gray-500 mt-1">
                          {new Date(order.createdAt).toLocaleDateString(undefined, {
                            year: 'numeric', month: 'long', day: 'numeric',
                          })}
                        </p>
                      </div>

                      <div className="flex items-center gap-4">
                        <span className="text-sm text-gray-500">
                          {order.items?.length || 0} item{order.items?.length === 1 ? '' : 's'}
                        </span>
                        <span className="font-semibold text-brand-deep">{formatPrice(order.totalAmount)}</span>
                        <OrderStatusBadge status={order.status} />
                      </div>
                    </div>
                  </Link>

                  <div className="mx-6 flex items-center justify-between gap-3 border-t border-gray-100 py-3">
                    <Thumbs items={order.items || []} />
                    <div className="flex items-center gap-2">
                      <Link to={`/orders/${order.id}`} className="pop-btn pop-btn-light !px-4 !py-2 !text-xs">
                        {['PENDING', 'CONFIRMED', 'SHIPPED'].includes(order.status) ? 'Track' : 'Details'}
                      </Link>
                      <button
                        type="button"
                        onClick={() => buyAgain(order)}
                        disabled={busyId === order.id}
                        className="pop-btn !px-4 !py-2 !text-xs"
                      >
                        {busyId === order.id ? 'Adding…' : 'Buy again'}
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            <Pagination currentPage={safePage} totalPages={totalPages} onPageChange={handlePageChange} />
          </>
        )}
      </div>
    </PageBackground>
  );
}
