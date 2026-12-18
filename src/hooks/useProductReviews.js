// src/hooks/useProductReviews.js
// Review state, loading and CRUD handlers for the product page.
import { useState, useEffect } from 'react';
import {
  getReviewsForProduct,
  getRatingSummary,
  createReview,
  updateReview,
  deleteReview,
} from '../api/reviewApi';

export default function useProductReviews({ id, isAuthenticated, navigate }) {
  const [reviews, setReviews] = useState([]);
  const [reviewPage, setReviewPage] = useState(0);
  const [reviewTotalPages, setReviewTotalPages] = useState(0);
  const [summary, setSummary] = useState(null);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [editingReview, setEditingReview] = useState(null);
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewError, setReviewError] = useState('');

  const reloadReviews = async () => {
    setReviewsLoading(true);

    try {
      const [reviewsRes, summaryRes] = await Promise.all([
        getReviewsForProduct(id, reviewPage, 10),
        getRatingSummary(id),
      ]);

      setReviews(reviewsRes.data.content);
      setReviewTotalPages(reviewsRes.data.totalPages);
      setSummary(summaryRes.data);
    } catch {
      setReviewError('Failed to load reviews.');
    } finally {
      setReviewsLoading(false);
    }
  };

  useEffect(() => {
    let ignore = false;

    async function loadReviews() {
      setReviewsLoading(true);
      setReviewError('');

      try {
        const [reviewsRes, summaryRes] = await Promise.all([
          getReviewsForProduct(id, reviewPage, 10),
          getRatingSummary(id),
        ]);

        if (!ignore) {
          setReviews(reviewsRes.data.content);
          setReviewTotalPages(reviewsRes.data.totalPages);
          setSummary(summaryRes.data);
        }
      } catch {
        if (!ignore) {
          setReviewError('Failed to load reviews.');
        }
      } finally {
        if (!ignore) {
          setReviewsLoading(false);
        }
      }
    }

    loadReviews();

    return () => {
      ignore = true;
    };
  }, [id, reviewPage]);

  const handleWriteReview = () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    setEditingReview(null);
    setShowReviewForm(true);
  };

  const handleSubmitReview = async (data) => {
    setSubmittingReview(true);

    try {
      if (editingReview) {
        await updateReview(editingReview.id, { ...data, productId: Number(id) });
      } else {
        await createReview({ ...data, productId: Number(id) });
      }

      setShowReviewForm(false);
      setEditingReview(null);

      await reloadReviews();
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleEditReview = (review) => {
    setEditingReview(review);
    setShowReviewForm(true);
  };

  const handleDeleteReview = async (reviewId) => {
    try {
      await deleteReview(reviewId);
      await reloadReviews();
    } catch {
      setReviewError('Could not delete review. Please try again.');
    }
  };

  const cancelReviewForm = () => {
    setShowReviewForm(false);
    setEditingReview(null);
  };

  return {
    reviews,
    reviewPage,
    setReviewPage,
    reviewTotalPages,
    summary,
    reviewsLoading,
    showReviewForm,
    editingReview,
    submittingReview,
    reviewError,
    handleWriteReview,
    handleSubmitReview,
    handleEditReview,
    handleDeleteReview,
    cancelReviewForm,
  };
}
