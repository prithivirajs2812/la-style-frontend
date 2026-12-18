// src/utils/stock.js
/** Show the "Only N left" nudge at or below this many units. */
export const LOW_STOCK_THRESHOLD = 5;

/** -> { kind: 'out' | 'low' | 'in', left } for a unit count (undefined/null counts as in stock). */
export function stockState(stock) {
  if (stock === 0 || (typeof stock === 'number' && stock < 0)) return { kind: 'out', left: 0 };
  if (typeof stock === 'number' && stock <= LOW_STOCK_THRESHOLD) return { kind: 'low', left: stock };
  return { kind: 'in', left: stock };
}
