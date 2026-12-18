// src/utils/formatPrice.js
// 3240 -> "₹3,240"   479.2 -> "₹479.20"   2319.2000000000003 -> "₹2,319.20"
export function formatPrice(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return '';
  const hasPaise = Math.abs(n - Math.round(n)) > 0.004;
  return `₹${n.toLocaleString('en-IN', {
    minimumFractionDigits: hasPaise ? 2 : 0,
    maximumFractionDigits: 2,
  })}`;
}
