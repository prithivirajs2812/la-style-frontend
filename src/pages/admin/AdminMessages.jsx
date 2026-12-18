// src/pages/admin/AdminMessages.jsx
import { TableSkeleton } from '../../components/common/Skeleton';
import { useState, useEffect } from 'react';
import { getAllContactMessages, markContactMessageAsRead } from '../../api/contactApi';
import AdminLayout from '../../components/admin/AdminLayout';
import Pagination from '../../components/product/Pagination';

export default function AdminMessages() {
  const [messages, setMessages] = useState([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [markingId, setMarkingId] = useState(null);

  useEffect(() => {
    let ignore = false;

    async function load() {
      setLoading(true);
      setError('');
      try {
        const res = await getAllContactMessages(page, 20);
        if (!ignore) {
          setMessages(res.data.content);
          setTotalPages(res.data.totalPages);
        }
      } catch {
        if (!ignore) setError('Failed to load messages.');
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    load();

    return () => {
      ignore = true;
    };
  }, [page]);

  const handleMarkRead = async (id) => {
    setMarkingId(id);
    try {
      const res = await markContactMessageAsRead(id);
      setMessages((prev) => prev.map((m) => (m.id === id ? res.data : m)));
    } catch {
      setError('Could not update message.');
    } finally {
      setMarkingId(null);
    }
  };

  return (
    <AdminLayout>
      {loading ? (
        <TableSkeleton />
      ) : (
        <>
          {error && (
            <div className="alert-error mb-4">{error}</div>
          )}

          {messages.length === 0 ? (
            <p className="text-ink-soft text-center py-20">No messages yet.</p>
          ) : (
            <>
              <div className="space-y-3">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`card p-5 ${!msg.read ? '!border-l-4 !border-l-brand-pink' : ''}`}
                  >
                    <div className="flex items-start justify-between gap-4 mb-2">
                      <div>
                        <p className="font-semibold text-ink">{msg.name}</p>
                        <p className="text-sm text-ink-soft">{msg.email}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-xs text-ink-soft">
                          {new Date(msg.createdAt).toLocaleDateString(undefined, {
                            year: 'numeric', month: 'short', day: 'numeric',
                          })}
                        </p>
                        {!msg.read && (
                          <button
                            onClick={() => handleMarkRead(msg.id)}
                            disabled={markingId === msg.id}
                            className="btn-link !text-xs mt-1"
                          >
                            {markingId === msg.id ? 'Marking...' : 'Mark as read'}
                          </button>
                        )}
                      </div>
                    </div>
                    <p className="text-sm text-ink-soft leading-relaxed">{msg.message}</p>
                  </div>
                ))}
              </div>

              <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
            </>
          )}
        </>
      )}
    </AdminLayout>
  );
}