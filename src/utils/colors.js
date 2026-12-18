// src/utils/colors.js
// Variant colours are free text ("Red", "Navy Blue", "Off white"). Turn a name into a CSS colour
// for the little swatch dots; unknown names return null so the caller can show a neutral dot.

export function colorToCss(name) {
  if (!name || typeof document === 'undefined') return null;
  const raw = String(name).trim().toLowerCase();
  const tries = [raw, raw.replace(/\s+/g, ''), raw.split(/\s+/).pop(), raw.split(/\s+/)[0]];
  for (const candidate of tries) {
    if (candidate && window.CSS?.supports?.('color', candidate)) return candidate;
  }
  return null;
}

/** Distinct colours of a product's variants, each with whether any size is still in stock. */
export function colorSwatches(variants) {
  if (!Array.isArray(variants)) return [];
  const map = new Map();
  variants.forEach((v) => {
    if (!v.color) return;
    const prev = map.get(v.color) || { name: v.color, inStock: false };
    prev.inStock = prev.inStock || v.stock > 0;
    map.set(v.color, prev);
  });
  return [...map.values()];
}
