// src/components/seller/VariantEditor.jsx
const QUICK_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
const MAX_VARIANTS = 60;

const inputClass =
  'input !py-1.5 !text-sm';

/**
 * Controlled editor for a product's size/colour variants.
 *
 * `variants` rows look like { id?, size, color, sku, stock } (all strings while editing).
 * Rows that already exist on the server keep their `id`, so saving updates them in place
 * instead of recreating them — cart items and past orders keep pointing at the right option.
 */
export default function VariantEditor({ variants, onChange, error }) {
  const update = (index, field, value) =>
    onChange(variants.map((row, i) => (i === index ? { ...row, [field]: value } : row)));

  const remove = (index) => onChange(variants.filter((_, i) => i !== index));

  const addRow = () => {
    if (variants.length >= MAX_VARIANTS) return;
    onChange([...variants, { size: '', color: '', sku: '', stock: '' }]);
  };

  // One click adds a row per missing size, reusing the colour of the last row if there is one.
  const addQuickSizes = () => {
    const existing = new Set(variants.map((v) => v.size.trim().toUpperCase()));
    const lastColor = variants.length ? variants[variants.length - 1].color : '';
    const fresh = QUICK_SIZES.filter((s) => !existing.has(s)).map((size) => ({
      size,
      color: lastColor,
      sku: '',
      stock: '',
    }));
    onChange([...variants, ...fresh].slice(0, MAX_VARIANTS));
  };

  const totalStock = variants.reduce((sum, v) => sum + (parseInt(v.stock, 10) || 0), 0);

  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <label className="label">Sizes &amp; colors (optional)</label>
        <span className="text-xs text-ink-soft">{variants.length}/{MAX_VARIANTS}</span>
      </div>
      <p className="text-xs text-ink-soft mb-3">
        Add a row per purchasable option. When options are set, total stock is the sum of the rows.
      </p>

      {variants.length > 0 && (
        <div className="space-y-2">
          <div className="hidden sm:grid grid-cols-[1fr_1fr_1fr_6rem_2rem] gap-2 text-xs text-ink-soft px-1">
            <span>Size</span>
            <span>Color</span>
            <span>SKU (optional)</span>
            <span>Stock</span>
            <span />
          </div>
          {variants.map((row, index) => (
            <div key={row.id ?? `new-${index}`} className="grid grid-cols-2 sm:grid-cols-[1fr_1fr_1fr_6rem_2rem] gap-2">
              <input
                value={row.size}
                onChange={(e) => update(index, 'size', e.target.value)}
                placeholder="Size e.g. M"
                maxLength={30}
                aria-label={`Variant ${index + 1} size`}
                className={inputClass}
              />
              <input
                value={row.color}
                onChange={(e) => update(index, 'color', e.target.value)}
                placeholder="Color e.g. Black"
                maxLength={40}
                aria-label={`Variant ${index + 1} color`}
                className={inputClass}
              />
              <input
                value={row.sku}
                onChange={(e) => update(index, 'sku', e.target.value)}
                placeholder="SKU"
                maxLength={60}
                aria-label={`Variant ${index + 1} SKU`}
                className={inputClass}
              />
              <input
                type="number"
                min="0"
                step="1"
                value={row.stock}
                onChange={(e) => update(index, 'stock', e.target.value)}
                placeholder="Stock"
                aria-label={`Variant ${index + 1} stock`}
                className={inputClass}
              />
              <button
                type="button"
                onClick={() => remove(index)}
                aria-label={`Remove variant ${index + 1}`}
                className="text-ink-soft hover:text-danger"
              >
                ✕
              </button>
            </div>
          ))}
          <p className="text-xs text-ink-soft px-1">Total stock: {totalStock}</p>
        </div>
      )}

      {error && <p className="field-error">{error}</p>}

      <div className="flex flex-wrap gap-4 mt-3">
        {variants.length < MAX_VARIANTS && (
          <button type="button" onClick={addRow} className="btn-link">
            + Add option
          </button>
        )}
        <button type="button" onClick={addQuickSizes} className="btn-link">
          + Add standard sizes (XS–XXL)
        </button>
      </div>
    </div>
  );
}
