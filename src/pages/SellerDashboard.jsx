// src/pages/SellerDashboard.jsx
import { formatPrice } from '../utils/formatPrice';
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getSellerDashboard } from '../api/dashboardApi';
import PanelPage from '../components/common/PanelPage';
import Skeleton, { TableSkeleton } from '../components/common/Skeleton';

export default function SellerDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let ignore = false;

    async function loadDashboard() {
      setLoading(true);
      setError('');
      try {
        const res = await getSellerDashboard();
        if (!ignore) setData(res.data);
      } catch {
        if (!ignore) setError('Failed to load your dashboard. Please try again.');
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    loadDashboard();

    return () => {
      ignore = true;
    };
  }, []);

  if (loading) {
    return (
      <PanelPage title="Seller Dashboard">
        <div className="mb-10 grid grid-cols-2 gap-5 md:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-24 rounded-2xl" />
          ))}
        </div>
        <TableSkeleton rows={4} />
      </PanelPage>
    );
  }

  if (error || !data) {
    return (
      <PanelPage title="Seller Dashboard">
        <div className="card mx-auto max-w-md p-6 text-center">
          <p className="alert-error mb-4">{error || 'Something went wrong.'}</p>
          <button onClick={() => window.location.reload()} className="btn btn-secondary btn-sm">
            Try again
          </button>
        </div>
      </PanelPage>
    );
  }

  return (
    <PanelPage
      title="Seller Dashboard"
      actions={
        <>
          <Link to="/seller/orders" className="btn-link">
            Customer Orders →
          </Link>
          <Link to="/seller/products" className="btn-link">
            Manage Products →
          </Link>
        </>
      }
    >
        <div className="grid grid-cols-2 md:grid-cols-4 gap-5 mb-10">
          <StatCard label="Total Orders" value={data.totalOrders} />
          <StatCard label="Total Revenue" value={formatPrice(data.totalRevenue)} />
          <StatCard label="Units Sold" value={data.totalUnitsSold} />
          <StatCard label="Products Listed" value={data.totalProducts} />
        </div>

        <div className="card p-6">
          <h2 className="font-semibold text-ink mb-4">Top Performing Products</h2>

          {data.topProducts.length === 0 ? (
            <p className="text-ink-soft text-sm py-6">
              No sales data yet. Once your products start selling, top performers will appear here.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="data-table">
                <thead>
                  <tr className="text-left">
                    <th className="py-2 font-medium">Product</th>
                    <th className="py-2 font-medium text-right">Units Sold</th>
                    <th className="py-2 font-medium text-right">Revenue</th>
                  </tr>
                </thead>
                <tbody>
                  {data.topProducts.map((product) => (
                    <tr key={product.productId}>
                      <td className="py-3">
                        <Link
                          to={`/products/${product.productId}`}
                          className="text-ink hover:text-link transition-colors font-medium"
                        >
                          {product.productTitle}
                        </Link>
                      </td>
                      <td className="py-3 text-right text-ink-soft">{product.unitsSold}</td>
                      <td className="py-3 text-right font-[700] text-ink">{formatPrice(product.revenue)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
    </PanelPage>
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