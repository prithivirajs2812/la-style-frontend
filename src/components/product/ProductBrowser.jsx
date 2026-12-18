// src/components/product/ProductBrowser.jsx
import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { filterProducts, getPriceRange } from '../../api/productApi';
import { getAllCategories } from '../../api/categoryApi';
import ProductCard from './ProductCard';
import Pagination from './Pagination';
import FilterSidebar from './FilterSidebar';
import ShopSearch from './ShopSearch';
import { ProductCardSkeleton } from '../common/Skeleton';
import PageHeading from '../common/PageHeading';
import { gridContainer } from '../../utils/motionVariants';

const PAGE_SIZE = 12;

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'rating', label: 'Top rated' },
  { value: 'discount', label: 'Biggest discount' },
];

// URL param names == API param names, so the URL is the single source of truth
// (shareable links, working back button, refresh keeps state).
const FILTER_KEYS = ['categoryId', 'minPrice', 'maxPrice', 'minRating', 'inStock', 'onSale'];

export default function ProductBrowser({ title, highlight, eyebrow }) {
  const [searchParams, setSearchParams] = useSearchParams();

  const q = searchParams.get('q') || '';
  const sortBy = searchParams.get('sortBy') || 'newest';
  const page = Math.max(parseInt(searchParams.get('page') || '0', 10) || 0, 0);

  // Legacy links used ?category=ID — keep them working.
  const filters = useMemo(() => {
    const f = {};
    FILTER_KEYS.forEach((key) => {
      f[key] = searchParams.get(key) || '';
    });
    if (!f.categoryId) f.categoryId = searchParams.get('category') || '';
    return f;
  }, [searchParams]);

  const hasActiveFilters = FILTER_KEYS.some((key) => filters[key] !== '');

  const [categories, setCategories] = useState([]);
  const [priceRange, setPriceRange] = useState(null);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Mobile filter sheet: Escape closes it and the page behind it doesn't scroll while it's open.
  useEffect(() => {
    if (!mobileFiltersOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setMobileFiltersOpen(false);
    };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [mobileFiltersOpen]);

  useEffect(() => {
    getAllCategories()
      .then((res) => setCategories(res.data))
      .catch(() => setCategories([]));
    getPriceRange()
      .then((res) => setPriceRange(res.data))
      .catch(() => setPriceRange(null));
  }, []);

  // Results are stored together with the request they belong to. "Loading" is then simply
  // "the stored result isn't for the current request", so no setState is needed to show
  // the skeleton and stale responses can never be displayed.
  const requestKey = JSON.stringify({ q, filters, sortBy, page });
  const [result, setResult] = useState({
    key: null,
    products: [],
    totalPages: 0,
    totalElements: 0,
    error: '',
  });

  useEffect(() => {
    const controller = new AbortController();

    filterProducts({ q, ...filters, sortBy, page, size: PAGE_SIZE }, { signal: controller.signal })
      .then((res) =>
        setResult({
          key: requestKey,
          products: res.data.content,
          totalPages: res.data.totalPages,
          totalElements: res.data.totalElements,
          error: '',
        })
      )
      .catch((err) => {
        if (controller.signal.aborted || err?.code === 'ERR_CANCELED') return;
        setResult({
          key: requestKey,
          products: [],
          totalPages: 0,
          totalElements: 0,
          error: 'Failed to load products. Please try again.',
        });
      });

    return () => controller.abort();
  }, [requestKey, q, filters, sortBy, page]);

  const loading = result.key !== requestKey;
  const { products, totalPages, totalElements, error } = result;

  // Merge changes into the current params; any filter/sort change resets to page 0.
  const updateParams = (changes, { keepPage = false } = {}) => {
    const next = new URLSearchParams(searchParams);
    next.delete('category'); // migrate legacy param
    if (changes.categoryId === undefined && filters.categoryId) next.set('categoryId', filters.categoryId);
    Object.entries(changes).forEach(([key, value]) => {
      if (value === '' || value === null || value === undefined || value === 'newest') next.delete(key);
      else next.set(key, value);
    });
    if (!keepPage) next.delete('page');
    setSearchParams(next);
  };

  const clearFilters = () => {
    const next = new URLSearchParams();
    if (q) next.set('q', q);
    if (sortBy !== 'newest') next.set('sortBy', sortBy);
    setSearchParams(next);
  };

  const removeChip = (key) => updateParams({ [key]: '' });

  const categoryName = categories.find((c) => String(c.id) === filters.categoryId)?.name;
  const chips = [
    categoryName && { key: 'categoryId', label: categoryName },
    (filters.minPrice || filters.maxPrice) && {
      key: 'price',
      label: `₹${filters.minPrice || 0} – ${filters.maxPrice ? `₹${filters.maxPrice}` : 'any'}`,
    },
    filters.minRating && { key: 'minRating', label: `${filters.minRating}★ & up` },
    filters.inStock === 'true' && { key: 'inStock', label: 'In stock' },
    filters.onSale === 'true' && { key: 'onSale', label: 'On sale' },
  ].filter(Boolean);

  return (
    <div className="page-pop">
      <PageHeading eyebrow={eyebrow} title={title} highlight={highlight}>
        <ShopSearch key={q} initial={q} categories={categories} onSearch={(value) => updateParams({ q: value })} />
      </PageHeading>

      <div className="mx-auto max-w-7xl px-6 pb-16">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setMobileFiltersOpen(true)}
              className="pop-btn pop-btn-light !py-1.5 !text-xs md:hidden"
              aria-haspopup="dialog"
              aria-expanded={mobileFiltersOpen}
            >
              Filters{chips.length > 0 ? ` (${chips.length})` : ''}
            </button>
            {!loading && !error && (
              <p className="text-base font-medium text-[#2A0F4A]">
                {totalElements} {totalElements === 1 ? 'product' : 'products'}
              </p>
            )}
          </div>

          <div className="flex items-center gap-3">
            <label htmlFor="sortBy" className="text-sm font-medium text-[#2A0F4A]">
              Sort by
            </label>
            <select
              id="sortBy"
              value={sortBy}
              onChange={(e) => updateParams({ sortBy: e.target.value })}
              className="pop-input !w-auto cursor-pointer !rounded-lg !py-1.5 text-sm shadow-sm"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {chips.length > 0 && (
          <div className="mb-6 flex flex-wrap gap-2">
            {chips.map((chip) => (
              <button
                key={chip.key}
                onClick={() =>
                  chip.key === 'price' ? updateParams({ minPrice: '', maxPrice: '' }) : removeChip(chip.key)
                }
                className="inline-flex items-center gap-2 rounded-full border border-[#D9CFE6] bg-white px-3 py-1 text-sm font-medium text-[#2A0F4A] hover:border-[#C9A24A]"
                aria-label={`Remove filter ${chip.label}`}
              >
                {chip.label}
                <span aria-hidden="true">×</span>
              </button>
            ))}
          </div>
        )}

        <div className="flex flex-col items-start gap-8 md:flex-row">
          {mobileFiltersOpen && (
            <div className="fixed inset-0 z-[70] bg-black/40 md:hidden" onClick={() => setMobileFiltersOpen(false)} aria-hidden="true" />
          )}
          {/* Phones: a bottom sheet. md and up: the normal sidebar. */}
          <div
            role={mobileFiltersOpen ? 'dialog' : undefined}
            aria-modal={mobileFiltersOpen ? 'true' : undefined}
            aria-label="Filters"
            className={`${
              mobileFiltersOpen
                ? 'fixed inset-x-0 bottom-0 z-[71] flex max-h-[85vh] flex-col overflow-hidden rounded-t-2xl bg-surface shadow-2xl'
                : 'hidden'
            } md:static md:z-auto md:block md:max-h-none md:w-auto md:overflow-visible md:rounded-none md:bg-transparent md:shadow-none`}
          >
            <div className="flex items-center justify-between border-b border-line/60 px-5 py-3 md:hidden">
              <p className="font-display text-lg font-medium text-ink">Filters</p>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
                className="flex h-9 w-9 items-center justify-center rounded-full text-xl text-ink hover:bg-surface-2"
              >
                <span aria-hidden="true">×</span>
              </button>
            </div>
            <div className="overflow-y-auto p-4 md:overflow-visible md:p-0">
              <FilterSidebar
                categories={categories}
                filters={filters}
                priceRange={priceRange}
                onChange={updateParams}
                onClear={clearFilters}
                hasActiveFilters={hasActiveFilters}
              />
            </div>
            <div className="border-t border-line/60 bg-surface px-4 py-3 md:hidden">
              <button type="button" onClick={() => setMobileFiltersOpen(false)} className="pop-btn w-full">
                Show {totalElements} {totalElements === 1 ? 'result' : 'results'}
              </button>
            </div>
          </div>

          <div className="min-w-0 w-full flex-1">
            <h2 className="sr-only">Products</h2>
            {error ? (
              <div className="pop-card px-5 py-4 text-lg font-bold text-red-700">{error}</div>
            ) : loading ? (
              <div className="grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
                {Array.from({ length: 8 }).map((_, i) => (
                  <ProductCardSkeleton key={i} />
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="pop-card px-6 py-14 text-center">
                <p className="text-2xl font-bold text-brand-deep">
                  {q ? `No products found for "${q}".` : 'No products match your filters.'}
                </p>
                <ul className="mx-auto mt-3 max-w-sm list-disc space-y-1 pl-5 text-left text-sm text-gray-600">
                  <li>Check the spelling or try a more general word.</li>
                  {hasActiveFilters && <li>Remove a filter or two to widen the results.</li>}
                </ul>
                {(hasActiveFilters || q) && (
                  <button onClick={clearFilters} className="pop-btn mt-6">
                    {hasActiveFilters ? 'Clear filters' : 'Clear search'}
                  </button>
                )}
                {categories.length > 0 && (
                  <div className="mt-8">
                    <p className="mb-3 text-xs font-bold uppercase tracking-wider text-gray-500">Or browse a category</p>
                    <div className="flex flex-wrap justify-center gap-2">
                      {categories.slice(0, 8).map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => setSearchParams({ categoryId: String(c.id) })}
                          className="rounded-full border border-[#D9CFE6] bg-white px-4 py-1.5 text-sm font-medium text-[#2A0F4A] hover:border-[#C9A24A]"
                        >
                          {c.name}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <>
                <motion.div
                  key={`${q}-${JSON.stringify(filters)}-${sortBy}-${page}`}
                  variants={gridContainer}
                  initial="hidden"
                  animate="show"
                  className="grid grid-cols-2 gap-4 pb-2 sm:gap-5 md:grid-cols-3 lg:grid-cols-4"
                >
                  {products.map((product) => (
                    <ProductCard key={product.id} product={product} pop />
                  ))}
                </motion.div>
                <Pagination
                  currentPage={page}
                  totalPages={totalPages}
                  onPageChange={(newPage) => updateParams({ page: String(newPage) }, { keepPage: true })}
                />
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
