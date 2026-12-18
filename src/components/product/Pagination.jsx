// src/components/product/Pagination.jsx
export default function Pagination({ currentPage, totalPages, onPageChange }) {
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, i) => i);

  return (
    <div className="flex flex-wrap items-center justify-center gap-2 mt-12">
      <button
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 0}
        className="px-3 py-1.5 rounded-lg border border-[#D9CFE6] bg-white text-sm font-semibold text-brand-deep disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#F6F2FB] transition-colors"
      >
        Prev
      </button>

      {pages.map((page) => (
        <button
          key={page}
          onClick={() => onPageChange(page)}
          className={`w-9 h-9 rounded-lg border border-[#D9CFE6] text-sm font-semibold transition-colors ${
            page === currentPage
              ? 'bg-[#2A0F4A] border-[#2A0F4A] text-white'
              : 'bg-white text-brand-deep hover:bg-[#F6F2FB]'
          }`}
        >
          {page + 1}
        </button>
      ))}

      <button
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages - 1}
        className="px-3 py-1.5 rounded-lg border border-[#D9CFE6] bg-white text-sm font-semibold text-brand-deep disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#F6F2FB] transition-colors"
      >
        Next
      </button>
    </div>
  );
}