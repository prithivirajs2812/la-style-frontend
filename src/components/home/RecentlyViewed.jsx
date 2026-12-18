// src/components/home/RecentlyViewed.jsx
import { useState } from 'react';
import { getProductById } from '../../api/productApi';
import { getViewedIds } from '../../hooks/useRecentlyViewed';
import ProductRail from './ProductRail';

/** "Pick up where you left off" row; renders nothing for first-time visitors. */
export default function RecentlyViewed({ excludeIds = [], eyebrow = 'PICK UP WHERE YOU LEFT OFF', title = 'Recently Viewed' }) {
  const [ids] = useState(() => getViewedIds().filter((id) => !excludeIds.includes(id)));
  if (ids.length === 0) return null;

  // Re-fetch so prices and stock are current; products that no longer exist are dropped.
  const fetcher = () =>
    Promise.all(ids.map((id) => getProductById(id).then((r) => r.data).catch(() => null))).then((items) => ({
      data: items.filter(Boolean),
    }));

  return <ProductRail eyebrow={eyebrow} title={title} fetcher={fetcher} />;
}
