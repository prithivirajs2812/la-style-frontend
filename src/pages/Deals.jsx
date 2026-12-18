// src/pages/Deals.jsx
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { getDeals } from '../api/productApi';
import ProductCard from '../components/product/ProductCard';
import Pagination from '../components/product/Pagination';
import { ProductCardSkeleton } from '../components/common/Skeleton';
import { gridContainer } from '../utils/motionVariants';
import PopTitle from '../components/common/PopTitle';

export default function Deals() {
  const [products, setProducts] = useState([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let ignore = false;

    async function load() {
      setLoading(true);
      setError('');
      try {
        const res = await getDeals(page, 12);
        if (!ignore) {
          setProducts(res.data.content);
          setTotalPages(res.data.totalPages);
        }
      } catch {
        if (!ignore) setError('Failed to load deals. Please try again.');
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    load();

    return () => {
      ignore = true;
    };
  }, [page]);

  return (
    <div className="page-pop">
      <div className="max-w-7xl mx-auto px-6 py-10">
        <PopTitle className="mb-2">Deals</PopTitle>
        <p className="mb-8 text-lg text-[#4B3A66]">Discounted products, updated as sellers add new offers.</p>

        {error && (
          <div className="alert-error mb-6">
            {error}
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <ProductCardSkeleton key={i} />
            ))}
          </div>
        ) : products.length === 0 ? (
          <p className="pop-card py-16 text-center text-xl font-bold text-brand-deep">No active deals right now — check back soon!</p>
        ) : (
          <>
            <motion.div
              variants={gridContainer}
              initial="hidden"
              animate="show"
              className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6"
            >
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </motion.div>
            <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
          </>
        )}
      </div>
    </div>
  );
}