// src/pages/admin/AdminSellers.jsx
import { TableSkeleton } from '../../components/common/Skeleton';
import { useState, useEffect } from 'react';
import { getAllSellers, getPendingSellers, verifySeller } from '../../api/adminApi';
import AdminLayout from '../../components/admin/AdminLayout';
import Pagination from '../../components/product/Pagination';

export default function AdminSellers() {
  const [filter, setFilter] = useState('all');
  const [sellers, setSellers] = useState([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [verifyingId, setVerifyingId] = useState(null);

  useEffect(() => {
    let ignore = false;

    async function load() {
      setLoading(true);
      setError('');
      try {
        const res = filter === 'pending'
          ? await getPendingSellers(page, 20)
          : await getAllSellers(page, 20);
        if (!ignore) {
          setSellers(res.data.content);
          setTotalPages(res.data.totalPages);
        }
      } catch {
        if (!ignore) setError('Failed to load sellers.');
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    load();

    return () => {
      ignore = true;
    };
  }, [filter, page]);

  const handleFilterChange = (newFilter) => {
    setFilter(newFilter);
    setPage(0);
  };

  const handleVerify = async (sellerId) => {
    setVerifyingId(sellerId);
    setError('');
    try {
      const res = await verifySeller(sellerId);
      setSellers((prev) =>
        filter === 'pending'
          ? prev.filter((s) => s.id !== sellerId)
          : prev.map((s) => (s.id === sellerId ? res.data : s))
      );
    } catch (err) {
      setError(err.response?.data?.message || 'Could not verify seller.');
    } finally {
      setVerifyingId(null);
    }
  };

  return (
    <AdminLayout>
      <div className="flex gap-3 mb-6">
        {[
          { key: 'all', label: 'All Sellers' },
          { key: 'pending', label: 'Pending Verification' },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => handleFilterChange(tab.key)}
            className="chip"
            aria-pressed={filter === tab.key}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <TableSkeleton />
      ) : (
        <>
          {error && (
            <div className="alert-error mb-4">{error}</div>
          )}

          {sellers.length === 0 ? (
            <p className="text-ink-soft text-center py-20">
              {filter === 'pending' ? 'No sellers awaiting verification.' : 'No sellers yet.'}
            </p>
          ) : (
            <>
              <div className="card overflow-x-auto">
                <table className="data-table">
                  <thead>
                    <tr className="text-left">
                      <th className="py-3 px-6 font-medium">Business Name</th>
                      <th className="py-3 px-6 font-medium">GST Number</th>
                      <th className="py-3 px-6 font-medium">Owner Email</th>
                      <th className="py-3 px-6 font-medium">Status</th>
                      <th className="py-3 px-6 font-medium text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sellers.map((seller) => (
                      <tr key={seller.id}>
                        <td className="py-3 px-6 font-medium text-ink">{seller.businessName}</td>
                        <td className="py-3 px-6 text-ink-soft">{seller.gstNumber}</td>
                        <td className="py-3 px-6 text-ink-soft">{seller.ownerEmail}</td>
                        <td className="py-3 px-6">
                          <span className={seller.verified ? 'text-ok' : 'text-amber-700'}>
                            {seller.verified ? 'Verified' : 'Pending'}
                          </span>
                        </td>
                        <td className="py-3 px-6 text-right">
                          {!seller.verified && (
                            <button
                              onClick={() => handleVerify(seller.id)}
                              disabled={verifyingId === seller.id}
                              className="btn-link"
                            >
                              {verifyingId === seller.id ? 'Verifying...' : 'Verify'}
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
            </>
          )}
        </>
      )}
    </AdminLayout>
  );
}