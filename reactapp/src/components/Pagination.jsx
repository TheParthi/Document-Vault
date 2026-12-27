import React from 'react';

const Pagination = ({ 
  currentPage, 
  totalPages, 
  onPageChange, 
  itemsPerPage = 10, 
  totalItems = 0,
  showInfo = true,
  size = 'md' // 'sm', 'md', 'lg'
}) => {
  const getVisiblePages = () => {
    const delta = 2;
    const range = [];
    const rangeWithDots = [];

    for (let i = Math.max(2, currentPage - delta); i <= Math.min(totalPages - 1, currentPage + delta); i++) {
      range.push(i);
    }

    if (currentPage - delta > 2) {
      rangeWithDots.push(1, '...');
    } else {
      rangeWithDots.push(1);
    }

    rangeWithDots.push(...range);

    if (currentPage + delta < totalPages - 1) {
      rangeWithDots.push('...', totalPages);
    } else {
      rangeWithDots.push(totalPages);
    }

    return rangeWithDots;
  };

  const getSizeClasses = () => {
    switch (size) {
      case 'sm':
        return { btn: 'btn-sm', text: 'small' };
      case 'lg':
        return { btn: 'btn-lg', text: 'fs-5' };
      default:
        return { btn: '', text: '' };
    }
  };

  const sizeClasses = getSizeClasses();
  const visiblePages = getVisiblePages();
  const startItem = (currentPage - 1) * itemsPerPage + 1;
  const endItem = Math.min(currentPage * itemsPerPage, totalItems);

  if (totalPages <= 1) return null;

  return (
    <div className="d-flex flex-column flex-md-row justify-content-between align-items-center mt-4">
      {/* Items Info */}
      {showInfo && (
        <div className={`sigma-text-muted mb-3 mb-md-0 ${sizeClasses.text}`}>
          Showing <span className="sigma-text-gold fw-semibold">{startItem}</span> to{' '}
          <span className="sigma-text-gold fw-semibold">{endItem}</span> of{' '}
          <span className="sigma-text-gold fw-semibold">{totalItems}</span> entries
        </div>
      )}

      {/* Pagination Controls */}
      <nav aria-label="Pagination Navigation">
        <ul className="pagination mb-0 sigma-pagination">
          {/* Previous Button */}
          <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
            <button
              className={`page-link sigma-page-link ${sizeClasses.btn}`}
              onClick={() => onPageChange(currentPage - 1)}
              disabled={currentPage === 1}
              aria-label="Previous page"
            >
              <i className="fas fa-chevron-left"></i>
            </button>
          </li>

          {/* Page Numbers */}
          {visiblePages.map((page, index) => (
            <li key={index} className={`page-item ${page === currentPage ? 'active' : ''} ${page === '...' ? 'disabled' : ''}`}>
              {page === '...' ? (
                <span className={`page-link sigma-page-link ${sizeClasses.btn}`}>...</span>
              ) : (
                <button
                  className={`page-link sigma-page-link ${sizeClasses.btn} ${page === currentPage ? 'active' : ''}`}
                  onClick={() => onPageChange(page)}
                  aria-label={`Go to page ${page}`}
                  aria-current={page === currentPage ? 'page' : undefined}
                >
                  {page}
                </button>
              )}
            </li>
          ))}

          {/* Next Button */}
          <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
            <button
              className={`page-link sigma-page-link ${sizeClasses.btn}`}
              onClick={() => onPageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              aria-label="Next page"
            >
              <i className="fas fa-chevron-right"></i>
            </button>
          </li>
        </ul>
      </nav>
    </div>
  );
};

export default Pagination;