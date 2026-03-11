import { useState } from "react";

export function usePagination<T>({
  data,
  pageSize,
  initialPage = 1,
}: {
  data: T[];
  pageSize: number;
  initialPage?: number;
}) {
  const [currentPage, setCurrentPage] = useState(initialPage);
  const totalPages = Math.ceil(data.length / pageSize);
  const start = (currentPage - 1) * pageSize;
  const pageData = data.slice(start, start + pageSize);

  function nextPage() {
    setCurrentPage((next) => Math.min(next + 1, totalPages));
  }
  function prevPage() {
    setCurrentPage((prev) => Math.max(prev - 1, 1));
  }
  function goToPage(page: number) {
    setCurrentPage(Math.max(1, Math.min(page, totalPages)));
  }
  const hasNext = currentPage < totalPages;
  const hasPrev = currentPage > 1;

  return {
    pageData,
    currentPage,
    totalPages,
    nextPage,
    prevPage,
    goToPage,
    hasNext,
    hasPrev,
  };
}