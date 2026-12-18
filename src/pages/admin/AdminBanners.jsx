// src/pages/admin/AdminBanners.jsx
import { TableSkeleton } from '../../components/common/Skeleton';
import { useState, useEffect } from 'react';
import { getAllBanners, createBanner, updateBanner, setBannerActive, deleteBanner } from '../../api/bannerApi';
import AdminLayout from '../../components/admin/AdminLayout';
import BannerForm from '../../components/admin/BannerForm';
import { getBannerStatus, getTheme } from '../../utils/bannerThemes';
import useNow from '../../hooks/useNow';

const STATUS_STYLES = {
  LIVE: 'bg-ok-soft text-ok',
  SCHEDULED: 'bg-blue-50 text-blue-700',
  ENDED: 'bg-surface-2 text-ink-soft',
  PAUSED: 'bg-amber-50 text-amber-700',
};
const STATUS_LABELS = { LIVE: 'Live', SCHEDULED: 'Scheduled', ENDED: 'Ended', PAUSED: 'Paused' };

const formatDate = (iso) =>
  new Date(iso).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });

function scheduleText(banner) {
  if (!banner.startsAt && !banner.endsAt) return 'Always';
  if (banner.startsAt && banner.endsAt) return `${formatDate(banner.startsAt)} → ${formatDate(banner.endsAt)}`;
  return banner.startsAt ? `From ${formatDate(banner.startsAt)}` : `Until ${formatDate(banner.endsAt)}`;
}

export default function AdminBanners() {
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [showForm, setShowForm] = useState(false);
  const [editingBanner, setEditingBanner] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const now = useNow();

  useEffect(() => {
    let ignore = false;

    async function load() {
      setLoading(true);
      setError('');
      try {
        const res = await getAllBanners();
        if (!ignore) setBanners(res.data);
      } catch {
        if (!ignore) setError('Failed to load banners.');
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    load();

    return () => {
      ignore = true;
    };
  }, []);

  const sortBanners = (list) => [...list].sort((a, b) => a.displayOrder - b.displayOrder || b.id - a.id);

  const handleSubmit = async (data) => {
    setSubmitting(true);
    try {
      if (editingBanner) {
        const res = await updateBanner(editingBanner.id, data);
        setBanners((prev) => sortBanners(prev.map((b) => (b.id === res.data.id ? res.data : b))));
      } else {
        const res = await createBanner(data);
        setBanners((prev) => sortBanners([res.data, ...prev]));
      }
      setShowForm(false);
      setEditingBanner(null);
    } finally {
      setSubmitting(false);
    }
  };

  const runAction = async (id, action, onDone) => {
    setBusyId(id);
    setError('');
    try {
      const res = await action();
      onDone(res);
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong. Please try again.');
    } finally {
      setBusyId(null);
      setConfirmDeleteId(null);
    }
  };

  const handleToggleActive = (banner) =>
    runAction(
      banner.id,
      () => setBannerActive(banner.id, !banner.active),
      (res) => setBanners((prev) => prev.map((b) => (b.id === banner.id ? res.data : b)))
    );

  const handleDelete = (banner) =>
    runAction(
      banner.id,
      () => deleteBanner(banner.id),
      () => setBanners((prev) => prev.filter((b) => b.id !== banner.id))
    );

  return (
    <AdminLayout>
      {loading ? (
        <TableSkeleton />
      ) : (
        <>
          <div className="flex items-center justify-between mb-6">
            <p className="text-sm text-ink-soft">
              The big animated promo section on the home page. Up to 8 live banners rotate automatically.
            </p>
            {!showForm && (
              <button
                onClick={() => {
                  setEditingBanner(null);
                  setShowForm(true);
                }}
                className="btn shrink-0"
              >
                + New Banner
              </button>
            )}
          </div>

          {error && <div className="alert-error mb-4">{error}</div>}

          {showForm && (
            <div className="mb-8">
              <BannerForm
                // Fresh state per banner so switching from one edit to another never keeps stale fields.
                key={editingBanner?.id ?? 'new'}
                initialValue={editingBanner}
                submitting={submitting}
                onSubmit={handleSubmit}
                onCancel={() => {
                  setShowForm(false);
                  setEditingBanner(null);
                }}
              />
            </div>
          )}

          {banners.length === 0 ? (
            <p className="text-ink-soft text-center py-20">No banners yet. Create one to light up the home page.</p>
          ) : (
            <div className="card overflow-x-auto">
              <table className="data-table">
                <thead>
                  <tr className="text-left">
                    <th className="py-3 px-6 font-medium">Banner</th>
                    <th className="py-3 px-6 font-medium">Schedule</th>
                    <th className="py-3 px-6 font-medium">Position</th>
                    <th className="py-3 px-6 font-medium">Status</th>
                    <th className="py-3 px-6 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {banners.map((banner) => {
                    const status = getBannerStatus(banner, now);
                    const busy = busyId === banner.id;
                    return (
                      <tr key={banner.id}>
                        <td className="py-3 px-6">
                          <div className="flex items-center gap-3">
                            <span
                              className="h-9 w-14 shrink-0 rounded-lg"
                              style={{ backgroundImage: getTheme(banner.theme).gradient }}
                              aria-hidden="true"
                            />
                            <div className="min-w-0">
                              <p className="font-medium text-ink truncate max-w-xs">{banner.title}</p>
                              {banner.badgeText && <p className="text-xs text-ink-soft">{banner.badgeText}</p>}
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-6 text-ink-soft whitespace-nowrap">{scheduleText(banner)}</td>
                        <td className="py-3 px-6 text-ink-soft">{banner.displayOrder}</td>
                        <td className="py-3 px-6">
                          <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${STATUS_STYLES[status]}`}>
                            {STATUS_LABELS[status]}
                          </span>
                        </td>
                        <td className="py-3 px-6 text-right whitespace-nowrap">
                          <button
                            onClick={() => {
                              setEditingBanner(banner);
                              setShowForm(true);
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }}
                            className="btn-link mr-4"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleToggleActive(banner)}
                            disabled={busy}
                            className="text-ink-soft hover:text-ink disabled:opacity-50 mr-4"
                          >
                            {banner.active ? 'Pause' : 'Activate'}
                          </button>
                          {confirmDeleteId === banner.id ? (
                            <span className="text-ink-soft">
                              Delete?{' '}
                              <button
                                onClick={() => handleDelete(banner)}
                                disabled={busy}
                                className="font-semibold text-danger hover:underline disabled:opacity-50"
                              >
                                Yes
                              </button>{' '}
                              /{' '}
                              <button onClick={() => setConfirmDeleteId(null)} className="hover:underline">
                                No
                              </button>
                            </span>
                          ) : (
                            <button
                              onClick={() => setConfirmDeleteId(banner.id)}
                              className="text-ink-soft hover:text-danger"
                            >
                              Delete
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </AdminLayout>
  );
}
