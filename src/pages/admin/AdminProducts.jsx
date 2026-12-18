// src/pages/admin/AdminProducts.jsx
import { formatPrice } from '../../utils/formatPrice';
import { TableSkeleton } from '../../components/common/Skeleton';
import { useState, useEffect } from 'react';
import { getAllProducts, searchProducts, updateProduct, deleteProduct } from '../../api/productApi';
import { getAllCategories } from '../../api/categoryApi';
import AdminLayout from '../../components/admin/AdminLayout';
import ProductForm from '../../components/seller/ProductForm';
import Pagination from '../../components/product/Pagination';

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [keyword, setKeyword] = useState('');
  const [activeKeyword, setActiveKeyword] = useState('');

  const [editingProduct, setEditingProduct] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    let ignore = false;

    async function load() {
      setLoading(true);
      setError('');
      try {
        const [productsRes, categoriesRes] = await Promise.all([
          activeKeyword ? searchProducts(activeKeyword, page, 20) : getAllProducts(page, 20),
          getAllCategories(),
        ]);
        if (!ignore) {
          setProducts(productsRes.data.content);
          setTotalPages(productsRes.data.totalPages);
          setCategories(categoriesRes.data);
        }
      } catch {
        if (!ignore) setError('Failed to load products.');
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    load();

    return () => {
      ignore = true;
    };
  }, [page, activeKeyword]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(0);
    setActiveKeyword(keyword.trim());
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
  };

  const handleSubmit = async (data) => {
    setSubmitting(true);
    try {
      const res = await updateProduct(editingProduct.id, data);
      setProducts((prev) => prev.map((p) => (p.id === res.data.id ? res.data : p)));
      setEditingProduct(null);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (productId) => {
    setDeletingId(productId);
    setError('');
    try {
      await deleteProduct(productId);
      setProducts((prev) => prev.filter((p) => p.id !== productId));
    } catch (err) {
      setError(err.response?.data?.message || 'Could not delete product.');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <AdminLayout>
      <form onSubmit={handleSearchSubmit} className="flex gap-3 mb-6">
        <input
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          placeholder="Search products by title..."
          className="flex-1 max-w-sm input"
        />
        <button
          type="submit"
          className="btn"
        >
          Search
        </button>
        {activeKeyword && (
          <button
            type="button"
            onClick={() => {
              setKeyword('');
              setActiveKeyword('');
              setPage(0);
            }}
            className="btn-link btn-link-muted"
          >
            Clear
          </button>
        )}
      </form>

      {error && (
        <div className="alert-error mb-4">{error}</div>
      )}

      {editingProduct && (
        <div className="mb-8">
          <ProductForm
            initialValue={editingProduct}
            categories={categories}
            submitting={submitting}
            onSubmit={handleSubmit}
            onCancel={() => setEditingProduct(null)}
          />
        </div>
      )}

      {loading ? (
        <TableSkeleton />
      ) : products.length === 0 ? (
        <p className="text-ink-soft text-center py-20">No products found.</p>
      ) : (
        <>
          <div className="card overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr className="text-left">
                  <th className="py-3 px-6 font-medium">Product</th>
                  <th className="py-3 px-6 font-medium">Seller</th>
                  <th className="py-3 px-6 font-medium">Category</th>
                  <th className="py-3 px-6 font-medium text-right">Price</th>
                  <th className="py-3 px-6 font-medium text-right">Stock</th>
                  <th className="py-3 px-6 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr key={product.id}>
                    <td className="py-3 px-6 font-medium text-ink">{product.title}</td>
                    <td className="py-3 px-6 text-ink-soft">{product.sellerName}</td>
                    <td className="py-3 px-6 text-ink-soft">{product.categoryName}</td>
                    <td className="py-3 px-6 text-right text-ink">{formatPrice(product.price)}</td>
                    <td className="py-3 px-6 text-right">
                      <span className={product.stock === 0 ? 'text-danger font-medium' : 'text-ink-soft'}>
                        {product.stock}
                      </span>
                    </td>
                    <td className="py-3 px-6 text-right">
                      <button
                        onClick={() => handleEdit(product)}
                        className="btn-link mr-4"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(product.id)}
                        disabled={deletingId === product.id}
                        className="btn-link btn-link-danger"
                      >
                        {deletingId === product.id ? 'Deleting...' : 'Delete'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
        </>
      )}
    </AdminLayout>
  );
}
