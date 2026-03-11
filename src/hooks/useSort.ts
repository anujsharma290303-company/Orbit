import { useState, useMemo } from "react";

export function useSort<T extends Record<string, unknown>>(
  data: T[],
): {
  sortedData: T[];
  sortKey: keyof T | null;
  sortDirection: "asc" | "desc";
  toggleSort: (key: keyof T) => void;
} {
  const [sortKey, setSortKey] = useState<keyof T | null>(null);
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");
  const sortedData = useMemo(() => {
    if (!sortKey) return data;
    return [...data].sort((a, b) => {
      const aVal = a[sortKey];
      const bVal = b[sortKey];
      if (aVal === bVal) return 0;

      if (sortDirection === "asc") {
        return aVal! > bVal! ? 1 : -1;
      } else {
        return aVal! < bVal! ? 1 : -1;
      }
    });
  }, [sortKey, data, sortDirection]);
  function toggleSort(key: keyof T) {
    if (key === sortKey) {
      setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDirection("asc");
    }
  }
  return {
    sortedData,
    sortKey,
    sortDirection,
    toggleSort,
  };
}
