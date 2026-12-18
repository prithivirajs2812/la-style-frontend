// src/pages/admin/AdminCategories.jsx
import { TableSkeleton } from '../../components/common/Skeleton';
import { useState, useEffect } from 'react';
import { getAllCategories, createCategory, updateCategory, deleteCategory } from '../../api/categoryApi';
import AdminLayout from '../../components/admin/AdminLayout';
import CategoryForm from '../../components/admin/CategoryForm';

export default function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [showForm, setShowForm] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    let ignore = false;

    async function load() {
      setLoading(true);
      setError('');
      try {
        const res = await getAllCategories();
        if (!ignore) setCategories(res.data);
      } catch {
        if (!ignore) setError('Failed to load categories.');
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
    setEditingCategory(null);
    setShowForm(true);
  };

  const handleEdit = (category) => {
    setEditingCategory(category);
    setShowForm(true);
  };

  const handleSubmit = async (data) => {
    setSubmitting(true);
    try {
      if (editingCategory) {
        const res = await updateCategory(editingCategory.id, data);
        setCategories((prev) => prev.map((c) => (c.id === res.data.id ? res.data : c)));
      } else {
        const res = await createCategory(data);
        setCategories((prev) => [...prev, res.data]);
      }
      setShowForm(false);
      setEditingCategory(null);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (categoryId) => {
    setDeletingId(categoryId);
    setError('');
    try {
      await deleteCategory(categoryId);
      setCategories((prev) => prev.filter((c) => c.id !== categoryId));
    } catch (err) {
      // Backend rejects deletion of categories that still have products —
      // surface that message directly since it tells the admin exactly what to do.
      setError(err.response?.data?.message || 'Could not delete category.');
    } finally {
      setDeletingId(null);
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
                + New Category
              </button>
            )}
          </div>

          {error && (
            <div className="alert-error mb-4">{error}</div>
          )}

          {showForm && (
            <div className="mb-8">
              <CategoryForm
                initialValue={editingCategory}
                submitting={submitting}
                onSubmit={handleSubmit}
                onCancel={() => {
                  setShowForm(false);
                  setEditingCategory(null);
                }}
              />
            </div>
          )}

          {categories.length === 0 ? (
            <p className="text-ink-soft text-center py-20">No categories created yet.</p>
          ) : (
            <div className="card overflow-x-auto">
              <table className="data-table">
                <thead>
                  <tr className="text-left">
                    <th className="py-3 px-6 font-medium">Name</th>
                    <th className="py-3 px-6 font-medium">Products</th>
                    <th className="py-3 px-6 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {categories.map((category) => (
                    <tr key={category.id}>
                      <td className="py-3 px-6 font-medium text-ink">{category.name}</td>
                      <td className="py-3 px-6 text-ink-soft">{category.productCount}</td>
                      <td className="py-3 px-6 text-right">
                        <button
                          onClick={() => handleEdit(category)}
                          className="btn-link mr-4"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(category.id)}
                          disabled={deletingId === category.id}
                          className="btn-link btn-link-danger"
                        >
                          {deletingId === category.id ? 'Deleting...' : 'Delete'}
                        </button>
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
