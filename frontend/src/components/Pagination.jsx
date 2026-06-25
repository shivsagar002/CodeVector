import React from "react";

export default function Pagination({
  currentPage,
  hasNextPage,
  onPageChange,
  disabled,
}) {
  if (currentPage === 1 && !hasNextPage) return null;

  return (
    <nav className="pagination-wrap" aria-label="Product pagination">
      <button
        className="pagination-btn arrow"
        onClick={() => onPageChange(currentPage - 1)}
        disabled={disabled || currentPage === 1}
        aria-label="Previous page"
        style={{ gap: "8px", padding: "0 16px", minWidth: "100px" }}
      >
        &laquo; Prev
      </button>

      <span 
        className="pagination-label"
        style={{ 
          color: "var(--color-text-secondary)", 
          fontWeight: 600, 
          fontSize: "14px",
          letterSpacing: "0.02em" 
        }}
      >
        Page {currentPage}
      </span>

      <button
        className="pagination-btn arrow"
        onClick={() => onPageChange(currentPage + 1)}
        disabled={disabled || !hasNextPage}
        aria-label="Next page"
        style={{ gap: "8px", padding: "0 16px", minWidth: "100px" }}
      >
        Next &raquo;
      </button>
    </nav>
  );
}
