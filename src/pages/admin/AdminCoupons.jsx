// src/pages/admin/AdminCoupons.jsx
import { TableSkeleton } from '../../components/common/Skeleton';
import { useState, useEffect } from 'react';
import { getAllCoupons, createCoupon, updateCoupon, deactivateCoupon } from '../../api/couponApi';
import AdminLayout from '../../components/admin/AdminLayout';
import CouponForm from '../../components/admin/CouponForm';

export default function AdminCoupons() {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [showForm, setShowForm] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [deactivatingId, setDeactivatingId] = useState(null);

  useEffect(() => {
    let ignore = false;

    async function load() {
      setLoading(true);
      setError('');
      try {
        const res = await getAllCoupons();
        if (!ignore) setCoupons(res.data);
      } catch {
        if (!ignore) setError('Failed to load coupons.');
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    load();

    return () => {
      ignore = true;
    };
  }, []);

  const handleCreate = () => {
    setEditingCoupon(null);
    setShowForm(true);
  };

  const handleEdit = (coupon) => {
    setEditingCoupon(coupon);
    setShowForm(true);
  };

  const handleSubmit = async (data) => {
    setSubmitting(true);
    try {
      if (editingCoupon) {
        const res = await updateCoupon(editingCoupon.id, data);
        setCoupons((prev) => prev.map((c) => (c.id === res.data.id ? res.data : c)));
      } else {
        const res = await createCoupon(data);
        setCoupons((prev) => [res.data, ...prev]);
      }
      setShowForm(false);
      setEditingCoupon(null);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeactivate = async (couponId) => {
    setDeactivatingId(couponId);
    setError('');
    try {
      const res = await deactivateCoupon(couponId);
      setCoupons((prev) => prev.map((c) => (c.id === couponId ? res.data : c)));
    } catch (err) {
      setError(err.response?.data?.message || 'Could not deactivate coupon.');
    } finally {
      setDeactivatingId(null);
    }
  };

  return (
    <AdminLayout>
      {loading ? (
        <TableSkeleton />
      ) : (
        <>
          <div className="flex justify-end mb-6">
            {!showForm && (
              <button
                onClick={handleCreate}
                className="btn"
              >
                + New Coupon
              </button>
            )}
          </div>

          {error && (
            <div className="alert-error mb-4">{error}</div>
          )}

          {showForm && (
            <div className="mb-8">
              <CouponForm
                initialValue={editingCoupon}
                submitting={submitting}
                onSubmit={handleSubmit}
                onCancel={() => {
                  setShowForm(false);
                  setEditingCoupon(null);
                }}
              />
            </div>
          )}

          {coupons.length === 0 ? (
            <p className="text-ink-soft text-center py-20">No coupons created yet.</p>
          ) : (
            <div className="card overflow-x-auto">
              <table className="data-table">
                <thead>
                  <tr className="text-left">
                    <th className="py-3 px-6 font-medium">Code</th>
                    <th className="py-3 px-6 font-medium">Discount</th>
                    <th className="py-3 px-6 font-medium">Expiry</th>
                    <th className="py-3 px-6 font-medium">Status</th>
                    <th className="py-3 px-6 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {coupons.map((coupon) => (
                    <tr key={coupon.id}>
                      <td className="py-3 px-6 font-medium text-ink">{coupon.code}</td>
                      <td className="py-3 px-6 text-ink-soft">{coupon.discountPercent}%</td>
                      <td className="py-3 px-6 text-ink-soft">
                        {coupon.expiryDate
                          ? new Date(coupon.expiryDate).toLocaleDateString(undefined, {
                              year: 'numeric', month: 'short', day: 'numeric',
                            })
                          : 'No expiry'}
                      </td>
                      <td className="py-3 px-6">
                        <span className={coupon.active ? 'text-ok' : 'text-ink-soft'}>
                          {coupon.active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="py-3 px-6 text-right">
                        <button
                          onClick={() => handleEdit(coupon)}
                          className="btn-link mr-4"
                        >
                          Edit
                        </button>
                        {coupon.active && (
                          <button
                            onClick={() => handleDeactivate(coupon.id)}
                            disabled={deactivatingId === coupon.id}
                            className="btn-link btn-link-danger"
                          >
                            {deactivatingId === coupon.id ? 'Deactivating...' : 'Deactivate'}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </AdminLayout>
  );
}