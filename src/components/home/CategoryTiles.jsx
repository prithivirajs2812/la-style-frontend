// src/components/home/CategoryTiles.jsx
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getAllCategories } from '../../api/categoryApi';

/** Category boxes: the name set centred in the display serif; each opens the Shop filtered to that category. */
export default function CategoryTiles() {
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    let ignore = false;
    getAllCategories()
      .then((res) => {
        if (!ignore) setCategories(Array.isArray(res.data) ? res.data : []);
      })
      .catch(() => {});
    return () => {
      ignore = true;
    };
  }, []);

  if (categories.length === 0) return null;

  return (
    <section className="w-full px-3 pt-8 sm:px-4 lg:w-[32%] lg:shrink-0 2xl:w-[36%]">
      <p className="eyebrow mb-1">BROWSE</p>
      <h2 className="font-display font-medium text-3xl text-brand-deep mb-4">Shop by Category</h2>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-2 2xl:grid-cols-3">
        {categories.map((c) => (
          <Link
            key={c.id}
            to={`/shop?categoryId=${c.id}`}
            className="group flex h-20 w-full flex-col items-center justify-center rounded-2xl border border-brand-deep/10 bg-white px-2 text-center text-brand-deep shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-brand-pink hover:text-brand-pink hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-pink focus-visible:ring-offset-2 active:translate-y-0 active:scale-95"
          >
            <span className="line-clamp-2 break-words font-display text-[15px] font-[700] uppercase leading-tight tracking-[0.1em] sm:text-base">
              {c.name}
            </span>
            {/* thin gold rule that widens on hover */}
            <span className="mt-2 h-px w-6 bg-[#C9A24A] transition-all duration-300 group-hover:w-12 group-hover:bg-brand-pink" />
          </Link>
        ))}
      </div>
    </section>
  );
}
