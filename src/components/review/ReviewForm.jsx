// src/components/review/ReviewForm.jsx
import { useState } from 'react';
import StarRating from './StarRating';
import { reviewSchema } from '../../schemas/reviewSchema';
import { validateForm } from '../../utils/validateForm';

export default function ReviewForm({ initialValue, onSubmit, onCancel, submitting }) {
  const [rating, setRating] = useState(initialValue?.rating || 0);
  const [comment, setComment] = useState(initialValue?.comment || '');
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const payload = { rating, comment: comment.trim() };
    const { success, errors } = validateForm(reviewSchema, payload);
    if (!success) {
      setFieldErrors(errors);
      setError(Object.values(errors)[0]);
      return;
    }
    setFieldErrors({});

    try {
      await onSubmit(payload);
    } catch (err) {
      const validationErrors = err.response?.data?.validationErrors;
      if (validationErrors) {
        setError(Object.values(validationErrors)[0]);
      } else {
        setError(err.response?.data?.message || 'Could not submit your review. Please try again.');
      }
    }
  };

  return (
    <form onSubmit={handleSubmit} className="border border-gray-200 rounded-xl p-4 space-y-3" noValidate>
      {error && (
        <div className="bg-red-50 text-red-600 text-sm rounded-lg px-4 py-2.5">
          {error}
        </div>
      )}

      <div>
        <p className="text-sm font-medium text-gray-700 mb-1">Your rating</p>
        <StarRating value={rating} onChange={setRating} size="lg" />
        {fieldErrors.rating && <p className="field-error">{fieldErrors.rating}</p>}
      </div>

      <div>
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          maxLength={1000}
          rows={3}
          placeholder="Share your thoughts about this product (optional)"
          className={`input resize-none ${fieldErrors.comment ? 'input-error' : ''}`}
        />
        {fieldErrors.comment && <p className="field-error">{fieldErrors.comment}</p>}
      </div>

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={submitting}
          className="pop-btn text-center disabled:opacity-60"
        >
          {submitting ? 'Submitting...' : initialValue ? 'Update Review' : 'Submit Review'}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="text-sm text-gray-500 hover:text-gray-700"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
