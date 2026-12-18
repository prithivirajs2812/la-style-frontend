// src/utils/cartTotals.js
// Price breakdown from the cart's own fields (list price vs. what the customer pays).
export function getTotals(cart) {
  const items = cart?.items || [];
  const mrp = items.reduce((sum, i) => sum + Number(i.originalPrice ?? i.unitPrice) * i.quantity, 0);
  const total = Number(cart?.totalAmount ?? 0);
  const discount = Math.max(0, Math.round(mrp - total));
  return { mrp: Math.round(mrp), discount, total, count: cart?.totalItems ?? items.reduce((s, i) => s + i.quantity, 0) };
}
