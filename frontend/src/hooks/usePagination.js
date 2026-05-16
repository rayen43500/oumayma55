import { useState, useCallback } from 'react';

export function usePagination(initialLimit = 10) {
  const [page, setPage] = useState(1);
  const [limit] = useState(initialLimit);
  const [total, setTotal] = useState(0);

  const pages = Math.ceil(total / limit) || 1;

  const next = useCallback(() => setPage((p) => Math.min(p + 1, pages)), [pages]);
  const prev = useCallback(() => setPage((p) => Math.max(p - 1, 1)), []);
  const reset = useCallback(() => setPage(1), []);

  return { page, limit, total, pages, setPage, setTotal, next, prev, reset };
}
