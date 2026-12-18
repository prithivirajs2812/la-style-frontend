// src/utils/variants.js
// Helpers for products that come in sizes / colours. A variant looks like
// { id, size, color, sku, stock, label }; either size or color may be null.

/** Distinct, non-empty values of `field` ('size' | 'color') in the order they were entered. */
export function optionValues(variants, field) {
  return [...new Set(variants.map((v) => v[field]).filter(Boolean))];
}

/** The variant matching the current selection, or undefined until every option is chosen. */
export function findSelectedVariant(variants, { size, color }) {
  const needsSize = optionValues(variants, 'size').length > 0;
  const needsColor = optionValues(variants, 'color').length > 0;
  if ((needsSize && !size) || (needsColor && !color)) return undefined;

  return variants.find((v) => (v.size || '') === (size || '') && (v.color || '') === (color || ''));
}

/** True if at least one in-stock variant is compatible with the partial selection. */
export function isOptionAvailable(variants, { size, color }) {
  return variants.some(
    (v) => v.stock > 0 && (!size || v.size === size) && (!color || v.color === color)
  );
}
