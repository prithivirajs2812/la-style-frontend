// src/pages/admin/AdminOverview.jsx
import { formatPrice } from '../../utils/formatPrice';
import { TableSkeleton } from '../../components/common/Skeleton';
import { useState, useEffect } from 'react';
import { getAdminDashboard } from '../../api/adminApi';
import AdminLayout from '../../components/admin/AdminLayout';

export default function AdminOverview() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('');

  useEffect(() => {
    let ignore = false;

    async function load() {
      setLoading(true);
      setError('');
      try {
        const res = await getAdminDashboard();
        if (!ignore) setData(res.data);
      } catch{
        if (!ignore) setError('Failed to load dashboard.');
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    load();

    return () => {
      ignore = true;
    };
  }, []);

  return (
    <AdminLayout>
      {loading ? (
        <TableSkeleton />
      ) : error || !data ? (
        <div className="text-center text-danger py-20">{error}</div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-5">
          <StatCard label="Total Users" value={data.totalUsers} />
          <StatCard label="Total Sellers" value={data.totalSellers} />
          <StatCard label="Total Products" value={data.totalProducts} />
          <StatCard label="Total Orders" value={data.totalOrders} />
          <StatCard label="Total Revenue" value={formatPrice(data.totalRevenue)} />
        </div>
      )}
    </AdminLayout>
  );
}

function StatCard({ label, value }) {
  return (
    <div className="card p-5">
      <p className="stat-label">{label}</p>
      <p className="stat-value">{value}</p>
    </div>
  );
}