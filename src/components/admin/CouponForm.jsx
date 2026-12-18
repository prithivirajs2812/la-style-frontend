// src/components/admin/CouponForm.jsx
import { useState } from 'react';
import { couponSchema } from '../../schemas/couponSchema';
import { validateForm } from '../../utils/validateForm';

export default function CouponForm({ initialValue, onSubmit, onCancel, submitting }) {
  const [form, setForm] = useState({
    code: initialValue?.code || '',
    discountPercent: initialValue?.discountPercent || '',
    expiryDate: initialValue?.expiryDate ? initialValue.expiryDate.slice(0, 16) : '',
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

    const { success, errors } = validateForm(couponSchema, form);
    if (!success) {
      setFieldErrors(errors);
      setError(Object.values(errors)[0]);
      return;
    }
    setFieldErrors({});

    try {
      await onSubmit({
        code: form.code,
        discountPercent: parseFloat(form.discountPercent),
        expiryDate: form.expiryDate ? new Date(form.expiryDate).toISOString() : null,
      });
    } catch (err) {
      const validationErrors = err.response?.data?.validationErrors;
      if (validationErrors) {
        setError(Object.values(validationErrors)[0]);
      } else {
        setError(err.response?.data?.message || 'Could not save coupon.');
      }
    }
  };

  return (
    <form onSubmit={handleSubmit} className="card p-6 space-y-4" noValidate>
      {error && (
        <div className="alert-error">{error}</div>
      )}

      <div>
        <label className="label">Coupon Code</label>
        <input
          name="code"
          value={form.code}
          onChange={handleChange}
          maxLength={30}
          className={`input uppercase ${fieldErrors.code ? 'input-error' : ''}`}
        />
        {fieldErrors.code && <p className="field-error">{fieldErrors.code}</p>}
      </div>

      <div>
        <label className="label">Discount Percent</label>
        <input
          type="number"
          name="discountPercent"
          value={form.discountPercent}
          onChange={handleChange}
          min="0.01"
          max="100"
          step="0.01"
          className={`input ${fieldErrors.discountPercent ? 'input-error' : ''}`}
        />
        {fieldErrors.discountPercent && <p className="field-error">{fieldErrors.discountPercent}</p>}
      </div>

      <div>
        <label className="label">Expiry Date (optional)</label>
        <input
          type="datetime-local"
          name="expiryDate"
          value={form.expiryDate}
          onChange={handleChange}
          className="input"
        />
      </div>

      <div className="flex gap-3 pt-1">
        <button
          type="submit"
          disabled={submitting}
          className="btn"
        >
          {submitting ? 'Saving...' : initialValue ? 'Update Coupon' : 'Create Coupon'}
        </button>
        <button type="button" onClick={onCancel} className="btn btn-secondary">
          Cancel
        </button>
      </div>
    </form>
  );
}
