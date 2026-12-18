// src/components/common/Skeleton.jsx

/**
 * A single shimmering placeholder block. Compose these to build
 * skeleton layouts (product cards, list rows, stat tiles, etc).
 * Uses the `.skeleton-shimmer` class defined in index.css.
 */
export default function Skeleton({ className = '' }) {
  return <div className={`skeleton-shimmer rounded-xl ${className}`} />;
}

/** Ready-made skeleton matching ProductCard's shape, for grid loading states. */
export function ProductCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-[var(--radius-card)] border border-[var(--card-border)] bg-surface" aria-hidden="true">
      <Skeleton className="aspect-[4/5] rounded-none" />
      <div className="p-4 space-y-2">
        <Skeleton className="h-3 w-1/3" />
        <Skeleton className="h-5 w-4/5" />
        <Skeleton className="h-5 w-1/3 mt-1" />
      </div>
    </div>
  );
}

/** Table/list placeholder for admin and seller screens. */
export function TableSkeleton({ rows = 6 }) {
  return (
    <div role="status" aria-busy="true" aria-label="Loading" className="space-y-3 py-4">
      <Skeleton className="h-9 w-48" />
      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
        <Skeleton className="h-11 rounded-none" />
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="flex items-center gap-4 border-t border-gray-100 px-4 py-3">
            <Skeleton className="h-10 w-10 shrink-0 rounded-lg" />
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="ml-auto h-4 w-1/6" />
            <Skeleton className="hidden h-4 w-1/6 sm:block" />
          </div>
        ))}
      </div>
    </div>
  );
}

/** A few text rows, for small panels (notifications, addresses, menus). */
export function LinesSkeleton({ rows = 3, className = '' }) {
  return (
    <div role="status" aria-busy="true" aria-label="Loading" className={`space-y-3 ${className}`}>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="space-y-1.5">
          <Skeleton className="h-3.5 w-4/5" />
          <Skeleton className="h-3 w-1/2" />
        </div>
      ))}
    </div>
  );
}

/** Matches the product page layout: gallery on the left, details on the right. */
export function ProductDetailSkeleton() {
  return (
    <div role="status" aria-busy="true" aria-label="Loading product" className="mx-auto grid max-w-7xl gap-10 px-6 py-10 md:grid-cols-2">
      <div className="space-y-3">
        <Skeleton className="aspect-square w-full" />
        <div className="flex gap-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-20 w-20" />
          ))}
        </div>
      </div>
      <div className="space-y-4">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-9 w-4/5" />
        <Skeleton className="h-5 w-32" />
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-24 w-full" />
        <div className="flex gap-3">
          <Skeleton className="h-12 w-12" />
          <Skeleton className="h-12 w-12" />
          <Skeleton className="h-12 w-12" />
        </div>
        <Skeleton className="h-12 w-full" />
      </div>
    </div>
  );
}

/** Two-column modal body placeholder for quick view. */
export function QuickViewSkeleton() {
  return (
    <div role="status" aria-busy="true" aria-label="Loading product" className="space-y-3">
      <Skeleton className="h-3 w-20" />
      <Skeleton className="h-7 w-4/5" />
      <Skeleton className="h-6 w-28" />
      <Skeleton className="h-16 w-full" />
      <Skeleton className="h-11 w-full" />
    </div>
  );
}
