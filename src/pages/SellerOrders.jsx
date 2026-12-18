// src/pages/SellerOrders.jsx
import { formatPrice } from '../utils/formatPrice';
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getSellerOrders } from '../api/orderApi';
import OrderStatusBadge from '../components/order/OrderStatusBadge';
import Pagination from '../components/product/Pagination';
import PanelPage from '../components/common/PanelPage';
import Skeleton from '../components/common/Skeleton';

export default function SellerOrders() {
  const [orders, setOrders] = useState([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let ignore = false;

    async function load() {
      setLoading(true);
      setError('');
      try {
        const res = await getSellerOrders(page, 10);
        if (!ignore) {
          setOrders(res.data.content);
          setTotalPages(res.data.totalPages);
        }
      } catch {
        if (!ignore) setError('Failed to load orders. Please try again.');
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    load();

    return () => {
      ignore = true;
    };
  }, [page]);

  if (loading) {
    return (
      <PanelPage title="Customer Orders" width="max-w-5xl">
        <div className="space-y-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-24 rounded-2xl" />
          ))}
        </div>
      </PanelPage>
    );
  }

  return (
    <PanelPage title="Customer Orders" width="max-w-5xl">
        {error && (
          <div className="alert-error mb-6">
            {error}
          </div>
        )}

        {orders.length === 0 ? (
          <p className="text-ink-soft text-center py-20">
            No orders yet for your products.
          </p>
        ) : (
          <>
            <div className="space-y-4">
              {orders.map((order) => (
                <Link
                  key={order.id}
                  to={`/orders/${order.id}`}
                  state={{ from: 'seller' }}
                  className="block card hover:shadow-md transition-shadow p-6"
                >
                  <div className="flex items-center justify-between flex-wrap gap-3">
                    <div>
                      <p className="font-semibold text-ink">Order #{order.id}</p>
                      <p className="text-sm text-ink-soft mt-1">
                        {new Date(order.createdAt).toLocaleDateString(undefined, {
                          year: 'numeric', month: 'long', day: 'numeric',
                        })}
                      </p>
                    </div>

                    <div className="flex items-center gap-4">
                      <span className="text-sm text-ink-soft">
                        {order.items?.length || 0} item{order.items?.length === 1 ? '' : 's'}
                      </span>
                      <span className="font-[700] text-ink">{formatPrice(order.sellerSubtotal)}</span>
                      <OrderStatusBadge status={order.status} />
                    </div>
                  </div>
                </Link>
              ))}
            </div>

            <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
          </>
        )}
    </PanelPage>
  );
}