// src/components/home/TrendingProducts.jsx
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { getTrendingProducts } from '../../api/productApi';
import ProductCard from '../product/ProductCard';
import { ProductCardSkeleton } from '../common/Skeleton';
import { gridContainer } from '../../utils/motionVariants';

export default function TrendingProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let ignore = false;

    getTrendingProducts(10)
      .then((res) => {
        if (!ignore) setProducts(res.data);
      })
      .catch(() => {
        if (!ignore) setProducts([]);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, []);

  if (!loading && products.length === 0) return null;

  return (
    <section className="w-full px-3 pt-8 sm:px-4">
      <div className="flex items-end justify-between mb-4">
        <div>
          <p className="eyebrow mb-1">
            WHAT EVERYONE'S BUYING
          </p>
          <h2 className="font-display font-medium text-3xl text-brand-deep">Trending Now</h2>
        </div>
        <Link
          to="/shop"
          className="text-sm text-brand-pink font-semibold hover:underline hidden md:block"
        >
          View All →
        </Link>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {Array.from({ length: 10 }).map((_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      ) : (
        <motion.div
          variants={gridContainer}
          initial="hidden"
          animate="show"
          className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4"
        >
          {products.map((product) => (
            <ProductCard key={product.id} product={product} compact />
          ))}
        </motion.div>
      )}
    </section>
  );
}