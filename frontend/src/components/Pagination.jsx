import React from 'react';

function Pagination({ currentPage, totalPages, onPageChange }) {
  if (totalPages <= 1) {
    return (
      <div className="pagination">
        <span className="page-info">
          Page {currentPage} of {totalPages}
        </span>
      </div>
    );
  }

  const pageNumbers = [];
  for (let i = 1; i <= totalPages; i += 1) {
    pageNumbers.push(i);
  }

  return (
    <nav className="pagination" aria-label="Todo pagination">
      <button
        type="button"
        className="btn btn-secondary btn-small"
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
      >
        Previous
      </button>

      <div className="page-numbers">
        {pageNumbers.map((page) => (
          <button
            key={page}
            type="button"
            className={`btn btn-small page-btn ${
              page === currentPage ? 'active' : ''
            }`}
            onClick={() => onPageChange(page)}
            aria-current={page === currentPage ? 'page' : undefined}
          >
            {page}
          </button>
        ))}
      </div>

      <button
        type="button"
        className="btn btn-secondary btn-small"
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
      >
        Next
      </button>

      <span className="page-info">
        Page {currentPage} of {totalPages}
      </span>
    </nav>
  );
}

export default Pagination;
