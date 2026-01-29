import { useMemo } from "react";
import "../../styles/components.css";

/**
 * Generic pagination component
 *
 * Props:
 *  - currentPage: number (1-based)
 *  - pageSize: number
 *  - totalItems: number
 *  - onPageChange: (page: number) => void
 *  - previousLabel, nextLabel: strings (for i18n)
 *  - noEntriesLabel: string
 *  - rangeLabel: function(from, to, total) => string  (for "Showing X–Y of Z")
 */
export default function Pagination({
  currentPage,
  pageSize,
  totalItems,
  onPageChange,
  previousLabel = "Previous",
  nextLabel = "Next",
  noEntriesLabel = "No entries",
  rangeLabel,
}) {
  const { totalPages, startIndex, endIndex } = useMemo(() => {
    const pages = Math.max(1, Math.ceil((totalItems || 0) / (pageSize || 1)));
    const start =
      totalItems === 0 ? 0 : (currentPage - 1) * pageSize + 1;
    const end = Math.min(currentPage * pageSize, totalItems);
    return { totalPages: pages, startIndex: start, endIndex: end };
  }, [currentPage, pageSize, totalItems]);

  const goToPage = (page) => {
    if (page < 1 || page > totalPages || page === currentPage) return;
    onPageChange?.(page);
  };

  // Default "Showing X–Y of Z entries" text if no custom formatter
  const rangeText =
    totalItems === 0
      ? noEntriesLabel
      : rangeLabel
      ? rangeLabel(startIndex, endIndex, totalItems)
      : `Showing ${startIndex}–${endIndex} of ${totalItems} entries`;

  return (
    <div className="pagination-footer">
      <div className="pagination-info">{rangeText}</div>

      <div className="pagination-controls">
        {/* Previous */}
        <button
          type="button"
          className="page-btn prev-btn"
          disabled={currentPage <= 1}
          onClick={() => goToPage(currentPage - 1)}
        >
          {previousLabel}
        </button>

        {/* Simple 1..N page numbers */}
        {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
          <button
            key={page}
            type="button"
            className={`page-btn ${page === currentPage ? "active" : ""}`}
            onClick={() => goToPage(page)}
          >
            {page}
          </button>
        ))}

        {/* Next */}
        <button
          type="button"
          className="page-btn next-btn"
          disabled={currentPage >= totalPages}
          onClick={() => goToPage(currentPage + 1)}
        >
          {nextLabel}
        </button>
      </div>
    </div>
  );
}
