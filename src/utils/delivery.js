// src/utils/delivery.js
// Delivery estimate from an Indian PIN code.
//
// PLACEHOLDER LOGIC: the backend has no serviceability/shipping API yet, so the estimate is
// a simple rule of thumb by PIN prefix. When a real endpoint exists, replace estimateDelivery()
// with a call to it and keep the same return shape.

export const PIN_KEY = 'lastyle.pincode';
export const isValidPin = (v) => /^[1-9]\d{5}$/.test(v);

// First three digits of major metro hubs: fastest.
const METRO = ['110', '400', '560', '600', '700', '500', '411', '380', '122', '201'];
// North-east, J&K, islands: slowest.
const REMOTE_PREFIX = ['78', '79', '18', '19', '74'];

export function estimateDelivery(pin, from = new Date()) {
  if (!isValidPin(pin)) return null;
  let min = 4;
  let max = 6;
  if (METRO.includes(pin.slice(0, 3))) [min, max] = [2, 4];
  else if (REMOTE_PREFIX.some((p) => pin.startsWith(p))) [min, max] = [6, 9];

  const add = (n) => {
    const d = new Date(from);
    d.setDate(d.getDate() + n);
    return d;
  };
  return { min, max, from: add(min), to: add(max) };
}

export const fmtDay = (d) => d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
