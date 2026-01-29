import { useMemo, useState } from "react";

/**
 * usePagination(items, pageSize = 12)
 * - items: array (data to paginate)
 * - pageSize: number
 *
 * Returns:
 * {
 *   page, setPage,
 *   pagedData,
 *   totalCount,
 *   totalPages
 * }
 *
 * This is intentionally minimal and reusable.
 */
export default function usePagination(items = [], pageSize = 12) {
  const totalCount = Array.isArray(items) ? items.length : 0;
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));

  const [page, setPage] = useState(1);

  // Ensure page stays within bounds
  if (page > totalPages) {
    setPage(totalPages);
  }
  if (page < 1 && totalPages > 0) {
    setPage(1);
  }

  const pagedData = useMemo(() => {
    if (!Array.isArray(items) || items.length === 0) return [];
    const start = (page - 1) * pageSize;
    return items.slice(start, start + pageSize);
  }, [items, page, pageSize]);

  return {
    page,
    setPage,
    pagedData,
    totalCount,
    totalPages,
  };
}
