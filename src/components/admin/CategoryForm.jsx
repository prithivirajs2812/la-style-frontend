// src/components/admin/CategoryForm.jsx
import { useState } from 'react';
import { categorySchema } from '../../schemas/categorySchema';
import { validateForm } from '../../utils/validateForm';

export default function CategoryForm({ initialValue, onSubmit, onCancel, submitting }) {
  const [form, setForm] = useState({
    name: initialValue?.name || '',
    image: initialValue?.image || '',
  });
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setFieldErrors({ ...fieldErrors, [e.target.name]: undefined });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const { success, errors } = validateForm(categorySchema, form);
    if (!success) {
      setFieldErrors(errors);
      setError(Object.values(errors)[0]);
      return;
    }
    setFieldErrors({});

    try {
      await onSubmit(form);
    } catch (err) {
      const validationErrors = err.response?.data?.validationErrors;
      if (validationErrors) {
        setError(Object.values(validationErrors)[0]);
      } else {
        setError(err.response?.data?.message || 'Could not save category.');
      }
    }
  };

  return (
    <form onSubmit={handleSubmit} className="card p-6 space-y-4" noValidate>
      {error && (
        <div className="alert-error">{error}</div>
      )}

      <div>
        <label className="label">Category Name</label>
        <input
          name="name"
          value={form.name}
          onChange={handleChange}
          maxLength={100}
          className={`input ${fieldErrors.name ? 'input-error' : ''}`}
        />
        {fieldErrors.name && <p className="field-error">{fieldErrors.name}</p>}
      </div>

      <div>
        <label className="label">Image URL (optional)</label>
        <input
          name="image"
          value={form.image}
          onChange={handleChange}
          placeholder="https://..."
          className={`input ${fieldErrors.image ? 'input-error' : ''}`}
        />
        {fieldErrors.image && <p className="field-error">{fieldErrors.image}</p>}
      </div>

      <div className="flex gap-3 pt-1">
        <button
          type="submit"
          disabled={submitting}
          className="btn"
        >
          {submitting ? 'Saving...' : initialValue ? 'Update Category' : 'Create Category'}
        </button>
        <button type="button" onClick={onCancel} className="btn btn-secondary">
          Cancel
        </button>
      </div>
    </form>
  );
}
