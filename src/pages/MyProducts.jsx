// src/pages/MyProducts.jsx
import { formatPrice } from '../utils/formatPrice';
import { useState, useEffect } from 'react';
import { getMyProducts, createProduct, updateProduct, deleteProduct } from '../api/productApi';
import { getAllCategories } from '../api/categoryApi';
import ProductForm from '../components/seller/ProductForm';
import Pagination from '../components/product/Pagination';
import PanelPage from '../components/common/PanelPage';
import { TableSkeleton } from '../components/common/Skeleton';

export default function MyProducts() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [showForm, setShowForm] = useState(false);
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
          getMyProducts(page, 20),
          getAllCategories(),
        ]);
        if (!ignore) {
          setProducts(productsRes.data.content);
          setTotalPages(productsRes.data.totalPages);
          setCategories(categoriesRes.data);
        }
      } catch {
        if (!ignore) setError('Failed to load your products. Please try again.');
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    load();

    return () => {
      ignore = true;
    };
  }, [page]);

  const handleCreate = () => {
    setEditingProduct(null);
    setShowForm(true);
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    setShowForm(true);
  };

  const handleSubmit = async (data) => {
    setSubmitting(true);
    try {
      if (editingProduct) {
        await updateProduct(editingProduct.id, data);
      } else {
        await createProduct(data);
      }
      setShowForm(false);
      setEditingProduct(null);

      const res = await getMyProducts(page, 20);
      setProducts(res.data.content);
      setTotalPages(res.data.totalPages);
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

  if (loading) {
    return (
      <PanelPage title="My Products">
        <TableSkeleton />
      </PanelPage>
    );
  }

  return (
    <PanelPage
      title="My Products"
      actions={
        !showForm && (
            <button
                onClick={handleCreate}
                className="btn"
              >
                + Add Product
              </button>
        )
      }
    >

        {error && (
          <div className="alert-error mb-6">
            {error}
          </div>
        )}

        {showForm && (
          <div className="mb-8">
            <ProductForm
              initialValue={editingProduct}
              categories={categories}
              submitting={submitting}
              onSubmit={handleSubmit}
              onCancel={() => {
                setShowForm(false);
                setEditingProduct(null);
              }}
            />
          </div>
        )}

        {products.length === 0 ? (
          <p className="text-ink-soft text-center py-20">
            You haven't listed any products yet.
          </p>
        ) : (
          <>
            <div className="card overflow-x-auto">
              <table className="data-table">
                <thead>
                  <tr className="text-left">
                    <th className="py-3 px-6 font-medium">Product</th>
                    <th className="py-3 px-6 font-medium">Category</th>
                    <th className="py-3 px-6 font-medium text-right">Price</th>
                    <th className="py-3 px-6 font-medium text-right">Stock</th>
                    <th className="py-3 px-6 font-medium text-right">Discount</th>
                    <th className="py-3 px-6 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((product) => (
                    <tr key={product.id}>
                      <td className="py-3 px-6 font-medium text-ink">{product.title}</td>
                      <td className="py-3 px-6 text-ink-soft">{product.categoryName}</td>
                      <td className="py-3 px-6 text-right text-ink">{formatPrice(product.price)}</td>
                      <td className="py-3 px-6 text-right">
                        <span className={product.stock === 0 ? 'text-danger font-medium' : 'text-ink-soft'}>
                          {product.stock}
                        </span>
                      </td>
                      <td className="py-3 px-6 text-right">
                        {product.discountPercent > 0 ? (
                          <span className="text-brand-pink font-semibold">
                            {product.discountPercent}% OFF
                          </span>
                        ) : (
                          <span className="text-ink-soft">None</span>
                        )}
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
    </PanelPage>
  );
}