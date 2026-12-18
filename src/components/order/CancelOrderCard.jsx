// src/components/order/CancelOrderCard.jsx
import { useState } from 'react';
import { cancelOrder } from '../../api/orderApi';

// Customers can cancel until the order ships (mirrors the backend rule).
const CUSTOMER_CANCELLABLE = ['PENDING', 'CONFIRMED'];

export default function CancelOrderCard({ order, onCancelled }) {
  const [confirming, setConfirming] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [error, setError] = useState('');

  if (!CUSTOMER_CANCELLABLE.includes(order.status)) return null;

  const handleCancel = async () => {
    setCancelling(true);
    setError('');
    try {
      const res = await cancelOrder(order.id);
      onCancelled(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not cancel this order. Please try again.');
      setConfirming(false);
    } finally {
      setCancelling(false);
    }
  };

  return (
    <div className="pop-card p-6">
      <h2 className="font-semibold text-ink text-lg mb-1">Need to cancel?</h2>
      <p className="text-sm text-ink-soft mb-4">
        You can cancel until your order ships.
        {order.paymentStatus === 'SUCCESS' && ' Your payment will be marked for refund.'}
      </p>

      {error && <div className="alert-error mb-3">{error}</div>}

      {confirming ? (
        <div className="flex flex-wrap gap-3">
          <button
            onClick={handleCancel}
            disabled={cancelling}
            className="btn btn-danger btn-sm"
          >
            {cancelling ? 'Cancelling...' : 'Yes, cancel order'}
          </button>
          <button
            onClick={() => setConfirming(false)}
            disabled={cancelling}
            className="btn btn-secondary btn-sm"
          >
            Keep order
          </button>
        </div>
      ) : (
        <button
          onClick={() => setConfirming(true)}
          className="btn btn-danger-soft btn-sm"
        >
          Cancel order
        </button>
      )}
    </div>
  );
}
