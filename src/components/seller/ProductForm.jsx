// src/components/seller/ProductForm.jsx
import { useState } from 'react';
import { productSchema } from '../../schemas/productSchema';
import { validateForm } from '../../utils/validateForm';
import VariantEditor from './VariantEditor';

// Returns a user-facing message for the first problem in the variant rows, or ''.
function findVariantProblem(variants) {
  const seen = new Set();
  const seenSkus = new Set();
  for (const v of variants) {
    if (!v.size && !v.color) return 'Each option needs a size or a color.';
    if (Number.isNaN(v.stock) || v.stock < 0) return 'Each option needs a stock quantity of 0 or more.';
    const combo = `${v.size.toLowerCase()}|${v.color.toLowerCase()}`;
    if (seen.has(combo)) return `Duplicate option: ${[v.size, v.color].filter(Boolean).join(' / ')}.`;
    seen.add(combo);
    if (v.sku) {
      if (seenSkus.has(v.sku.toLowerCase())) return `Duplicate SKU: ${v.sku}.`;
      seenSkus.add(v.sku.toLowerCase());
    }
  }
  return '';
}

export default function ProductForm({ initialValue, categories, onSubmit, onCancel, submitting }) {
  const [form, setForm] = useState({
    title: initialValue?.title || '',
    description: initialValue?.description || '',
    price: initialValue?.price || '',
    stock: initialValue?.stock ?? '',
    image: initialValue?.image || '',
    categoryId: initialValue?.categoryId || '',
    images: (initialValue?.images || []).filter((img) => img !== initialValue?.image),
    discountPercent: initialValue?.discountPercent || '',
    variants: (initialValue?.variants || []).map((v) => ({
      id: v.id,
      size: v.size || '',
      color: v.color || '',
      sku: v.sku || '',
      stock: v.stock ?? '',
    })),
  });

  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});


// ...validateForm(productSchema, payload) as before...
// then in onSubmit call, include: images: cleanedImages,

  // Derived, not stored: falls back to the first category once categories
  // have loaded, without ever needing an effect to push a default into state.
  const effectiveCategoryId = form.categoryId || categories[0]?.id || '';

  const variantStockTotal = form.variants.reduce((sum, v) => sum + (parseInt(v.stock, 10) || 0), 0);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setFieldErrors({ ...fieldErrors, [e.target.name]: undefined });
  };

  
  const handleGalleryImageChange = (index, value) => {
  const next = [...form.images];
  next[index] = value;
  setForm({ ...form, images: next });
};

const handleAddGalleryImage = () => {
  if (form.images.length >= 8) return;
  setForm({ ...form, images: [...form.images, ''] });
};

const handleRemoveGalleryImage = (index) => {
  setForm({ ...form, images: form.images.filter((_, i) => i !== index) });
};

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const cleanedImages = form.images.map((url) => url.trim()).filter(Boolean);
    const resolvedCover = form.image.trim() || cleanedImages[0] || '';

    // Drop completely empty rows, then check the rest. Stock is derived from the variants.
    const cleanedVariants = form.variants
      .map((v) => ({
        id: v.id ?? null,
        size: v.size.trim(),
        color: v.color.trim(),
        sku: v.sku.trim(),
        stock: v.stock === '' ? NaN : parseInt(v.stock, 10),
      }))
      .filter((v) => v.size || v.color || v.sku || !Number.isNaN(v.stock));

    const variantProblem = findVariantProblem(cleanedVariants);
    if (variantProblem) {
      setFieldErrors({ variants: variantProblem });
      setError(variantProblem);
      return;
    }
    const hasVariants = cleanedVariants.length > 0;
    const derivedStock = hasVariants ? cleanedVariants.reduce((sum, v) => sum + v.stock, 0) : form.stock;

    const payload = {
      ...form,
      stock: derivedStock,
      image: resolvedCover,
      images: cleanedImages,
      categoryId: effectiveCategoryId,
    };
    const { success, errors } = validateForm(productSchema, payload);
    if (!success) {
      setFieldErrors(errors);
      setError(Object.values(errors)[0]);
      return;
    }
    setFieldErrors({});

    try {
      await onSubmit({
        ...form,
        image: resolvedCover,
        images: cleanedImages,
        price: parseFloat(form.price),
        stock: parseInt(derivedStock, 10),
        variants: cleanedVariants,
        categoryId: Number(effectiveCategoryId),
        discountPercent: form.discountPercent ? parseFloat(form.discountPercent) : null,
      });
    } catch (err) {
      const validationErrors = err.response?.data?.validationErrors;
      if (validationErrors) {
        setError(Object.values(validationErrors)[0]);
      } else {
        setError(err.response?.data?.message || 'Could not save product. Please try again.');
      }
    }
  };

  const inputClass = (field) =>
    `input ${fieldErrors[field] ? 'input-error' : ''}`;

  return (
    <form onSubmit={handleSubmit} className="card p-6 space-y-4" noValidate>
      {error && (
        <div className="alert-error">
          {error}
        </div>
      )}

      <div>
        <label className="label">Title</label>
        <input
          name="title"
          value={form.title}
          onChange={handleChange}
          maxLength={200}
          className={inputClass('title')}
        />
        {fieldErrors.title && <p className="field-error">{fieldErrors.title}</p>}
      </div>

      <div>
        <label className="label">Description</label>
        <textarea
          name="description"
          value={form.description}
          onChange={handleChange}
          maxLength={2000}
          rows={4}
          className={`${inputClass('description')} resize-none`}
        />
        {fieldErrors.description && <p className="field-error">{fieldErrors.description}</p>}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">Price (₹)</label>
          <input
            type="number"
            name="price"
            value={form.price}
            onChange={handleChange}
            min="0.01"
            step="0.01"
            className={inputClass('price')}
          />
          {fieldErrors.price && <p className="field-error">{fieldErrors.price}</p>}
        </div>
        <div>
          <label className="label">Stock</label>
          <input
            type="number"
            name="stock"
            value={form.variants.length > 0 ? variantStockTotal : form.stock}
            onChange={handleChange}
            min="0"
            step="1"
            disabled={form.variants.length > 0}
            title={form.variants.length > 0 ? 'Calculated from the sizes & colors below' : undefined}
            className={`${inputClass('stock')} disabled:bg-gray-50 disabled:text-gray-500`}
          />
          {fieldErrors.stock && <p className="field-error">{fieldErrors.stock}</p>}
        </div>

        <div>
          <label className="label">Discount % (optional)</label>
          <input
            type="number"
            name="discountPercent"
            value={form.discountPercent}
            onChange={handleChange}
            min="0"
            max="90"
            step="0.01"
            placeholder="e.g. 20 for 20% off"
            className={inputClass('discountPercent')}
          />
          {fieldErrors.discountPercent && <p className="field-error">{fieldErrors.discountPercent}</p>}
        </div>
      </div>

      <div>
        <label className="label">Category</label>
        <select
          name="categoryId"
          value={effectiveCategoryId}
          onChange={handleChange}
          className={`${inputClass('categoryId')}`}
        >
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>{cat.name}</option>
          ))}
        </select>
        {fieldErrors.categoryId && <p className="field-error">{fieldErrors.categoryId}</p>}
      </div>

     <div>
  <label className="label">Cover Image URL</label>
  <input
    name="image"
    value={form.image}
    onChange={handleChange}
    placeholder="https://..."
    className={inputClass('image')}
  />
  <p className="text-xs text-ink-soft mt-1">Shown on product cards, cart, and as the first gallery slide.</p>
  {fieldErrors.image && <p className="field-error">{fieldErrors.image}</p>}
</div>

<div>
  <div className="flex items-center justify-between mb-1">
    <label className="label">Additional Gallery Images (optional)</label>
    <span className="text-xs text-ink-soft">{form.images.length}/8</span>
  </div>
  <div className="space-y-2">
    {form.images.map((url, index) => (
      <div key={index} className="flex gap-2">
        <input
          value={url}
          onChange={(e) => handleGalleryImageChange(index, e.target.value)}
          placeholder="https://..."
          className="flex-1 input"
        />
        <button type="button" onClick={() => handleRemoveGalleryImage(index)} className="shrink-0 text-ink-soft hover:text-danger px-2">
          ✕
        </button>
      </div>
    ))}
  </div>
  {form.images.length < 8 && (
    <button type="button" onClick={handleAddGalleryImage} className="btn-link mt-2">
      + Add another image
    </button>
  )}
</div>

      <VariantEditor
        variants={form.variants}
        onChange={(variants) => {
          setForm({ ...form, variants });
          setFieldErrors({ ...fieldErrors, variants: undefined });
        }}
        error={fieldErrors.variants}
      />

      <div className="flex gap-3 pt-1">
        <button
          type="submit"
          disabled={submitting}
          className="btn"
        >
          {submitting ? 'Saving...' : initialValue ? 'Update Product' : 'Create Product'}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="btn btn-secondary"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
