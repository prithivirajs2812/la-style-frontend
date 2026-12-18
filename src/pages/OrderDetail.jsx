// src/pages/OrderDetail.jsx
import OrderPlacedHero from '../components/order/OrderPlacedHero';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { useState, useEffect } from 'react';
import { useParams, useLocation, useNavigate, Link } from 'react-router-dom';
import { getOrderById } from '../api/orderApi';
import useAuthStore from '../store/useAuthStore';
import PopTitle from '../components/common/PopTitle';
import OrderTimeline from '../components/order/OrderTimeline';
import OrderStatusBadge from '../components/order/OrderStatusBadge';
import OrderStatusUpdater from '../components/order/OrderStatusUpdater';
import CancelOrderCard from '../components/order/CancelOrderCard';

import { formatPrice } from '../utils/formatPrice';
function OrderDetailInner() {
  const { id } = useParams();
  useDocumentTitle(`Order #${id}`);
  const location = useLocation();
  const navigate = useNavigate();
  const accessToken = useAuthStore((state) => state.accessToken);
  const roles = useAuthStore((state) => state.roles) || [];
  const isAuthenticated = !!accessToken;
  const canManageStatus = roles.includes('ROLE_ADMIN') || roles.includes('ROLE_SELLER');

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notFound, setNotFound] = useState(false);

  // read once, then clear it from history so a refresh doesn't replay the celebration
  const [justPlaced] = useState(() => !!location.state?.justPlaced);
  const fromSeller = location.state?.from === 'seller';

  useEffect(() => {
    if (justPlaced) navigate(location.pathname, { replace: true, state: {} });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    if (!isAuthenticated) return;

    let ignore = false;

    async function loadOrder() {
      setLoading(true);
      setError('');
      setNotFound(false);
      try {
        const res = await getOrderById(id);
        if (!ignore) setOrder(res.data);
      } catch (err) {
        if (ignore) return;
        if (err.response?.status === 404) {
          setNotFound(true);
        } else {
          setError('Failed to load order details. Please try again.');
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    loadOrder();

    return () => {
      ignore = true;
    };
  }, [id, isAuthenticated]);

  if (!isAuthenticated) return null;

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-20 text-center text-[#2A0F4A] text-xl font-bold">
        Loading order details...
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-20 text-center">
        <p className="mb-4 text-2xl font-bold text-[#2A0F4A]">Order not found.</p>
        <Link to="/orders" className="text-lg font-bold text-brand-deep underline underline-offset-4 hover:text-brand-pink">
          Back to My Orders
        </Link>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-20 text-center">
        <p className="text-red-500 text-lg mb-4">{error}</p>
        <Link to="/orders" className="text-lg font-bold text-brand-deep underline underline-offset-4 hover:text-brand-pink">
          Back to My Orders
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-6 py-10">
      {justPlaced && <OrderPlacedHero order={order} />}

      <div className="flex items-center justify-between flex-wrap gap-3 mb-8">
        <div>
          <PopTitle>Order #{order.id}</PopTitle>
          <p className="mt-3 text-lg text-[#4B3A66]">
            Placed on{' '}
            {new Date(order.createdAt).toLocaleDateString(undefined, {
              year: 'numeric', month: 'long', day: 'numeric',
            })}
          </p>
        </div>
        <OrderStatusBadge status={order.status} />
      </div>

      <OrderTimeline
        status={order.status}
        history={order.statusHistory}
        createdAt={order.createdAt}
        updatedAt={order.updatedAt}
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
        <div className="md:col-span-2 pop-card h-fit px-6 divide-y divide-gray-100">
          {order.items.map((item, i) => (
            <div
              key={i}
              className="flex items-center gap-4 py-5"
            >
              <div className="w-20 h-20 bg-gray-100 rounded-xl overflow-hidden shrink-0">
                {item.productImage ? (
                  <img src={item.productImage} alt={item.productTitle} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-300 text-sm">
                    No image
                  </div>
                )}
              </div>

              <div className="flex-1 min-w-0">
                <Link
                  to={`/products/${item.productId}`}
                  className="font-medium text-gray-800 text-lg hover:text-brand-pink transition-colors truncate block"
                >
                  {item.productTitle}
                </Link>
                {item.variantLabel && <p className="text-sm text-gray-500 mt-0.5">{item.variantLabel}</p>}
                <p className="text-base text-gray-500 mt-1">
                  {formatPrice(item.priceAtPurchase)} × {item.quantity}
                </p>
              </div>

              <div className="font-semibold text-lg text-brand-deep shrink-0">
                {formatPrice(item.lineTotal)}
              </div>
            </div>
          ))}
        </div>

        <div className="space-y-6">
          <div className="pop-card p-6 h-fit space-y-4">
            <div>
              <h2 className="font-semibold text-gray-800 text-lg mb-2">Payment</h2>
              <p className="text-base text-gray-600">
                Method: <span className="font-medium">{order.paymentMethod}</span>
              </p>
              <p className="text-base text-gray-600">
                Status: <span className="font-medium">{order.paymentStatus}</span>
              </p>
            </div>

            <div className="border-t border-gray-100 pt-4 flex justify-between font-semibold text-xl text-brand-deep">
              <span>Total</span>
              <span>{formatPrice(order.totalAmount)}</span>
            </div>
          </div>

          {canManageStatus ? (
            <OrderStatusUpdater order={order} onStatusChanged={setOrder} />
          ) : (
            <CancelOrderCard order={order} onCancelled={setOrder} />
          )}
        </div>
      </div>

      <Link
        to={fromSeller ? '/seller/orders' : '/orders'}
        className="inline-block mt-8 text-lg font-bold text-brand-deep underline underline-offset-4 hover:text-brand-pink"
      >
        ← {fromSeller ? 'Back to Customer Orders' : 'Back to My Orders'}
      </Link>
    </div>
  );
}

export default function OrderDetail() {
  return (
    <div className="page-pop">
      <OrderDetailInner />
    </div>
  );
}
