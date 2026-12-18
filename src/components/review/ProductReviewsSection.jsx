// src/components/review/ProductReviewsSection.jsx
import ReviewList from './ReviewList';
import ReviewForm from './ReviewForm';
import Pagination from '../product/Pagination';

export default function ProductReviewsSection({ reviews: r, currentUserId, isAdmin }) {
  return (
    <section className="mt-16 max-w-3xl">

      <div className="flex items-center justify-between mb-4">

        <h2 className="font-display font-medium text-3xl text-brand-deep">
          Reviews
        </h2>

        {!r.showReviewForm && (
          <button
            onClick={r.handleWriteReview}
            className="text-base text-brand-pink font-semibold hover:underline transition-transform inline-block"
          >
            Write a Review
          </button>
        )}

      </div>

      {r.reviewError && (
        <div className="bg-red-50 text-red-600 text-base rounded-lg px-4 py-3 mb-4">
          {r.reviewError}
        </div>
      )}

      {r.showReviewForm && (
        <div className="mb-6 animate-pop-in">

          <ReviewForm
            initialValue={r.editingReview}
            submitting={r.submittingReview}
            onSubmit={r.handleSubmitReview}
            onCancel={r.cancelReviewForm}
          />

        </div>
      )}

      {r.reviewsLoading ? (
        <div className="animate-pulse space-y-4">

          {Array.from({ length: 2 }).map((_, i) => (
            <div
              key={i}
              className="h-20 bg-gray-100 rounded-xl"
            />
          ))}

        </div>
      ) : (
        <>
          <ReviewList
            reviews={r.reviews}
            currentUserId={currentUserId}
            onEdit={r.handleEditReview}
            onDelete={r.handleDeleteReview}
            isAdmin={isAdmin}
          />

          <Pagination
            currentPage={r.reviewPage}
            totalPages={r.reviewTotalPages}
            onPageChange={r.setReviewPage}
          />
        </>
      )}

    </section>
  );
}
