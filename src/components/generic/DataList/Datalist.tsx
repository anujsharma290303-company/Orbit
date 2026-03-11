import { type ReactNode } from "react";
import styles from "../DataList/Datalist.module.css";
import { DataListSkeleton } from "./Datalist.skeleton"; // ✅ import, remove Skeleton import
import { usePagination } from "../../../hooks/usePagination";
import { useSort } from "../../../hooks/useSort";

export interface PaginationConfig {
  pageSize: number;
  initialPage?: number;
  showControls?: boolean;
}

export interface DataListProps<T extends Record<string, unknown>> {
  data: T[];
  columns: ColumnConfig<T>[];
  keyExtractor: (item: T) => string;
  renderRow?: (item: T, index: number) => ReactNode;
  onSort?: (key: keyof T, direction: "asc" | "desc") => void;
  pagination?: PaginationConfig;
  emptyState?: ReactNode;
  isLoading?: boolean;
  skeletonCount?: number;
}

export interface ColumnConfig<T> {
  key: keyof T;
  header: string;
  render?: (value: T[keyof T], item: T) => ReactNode;
  sortable?: boolean;
  width?: string;
}
export function Datalist<T extends Record<string, unknown>>({
  data,
  columns,
  keyExtractor,
  renderRow,
  isLoading = false,
  skeletonCount = 5,
  emptyState,
  onSort,
  pagination,
}: DataListProps<T>) {
  const { sortedData, sortKey, sortDirection, toggleSort } = useSort(data);

  const {
    pageData,
    currentPage,
    totalPages,
    nextPage,
    prevPage,
    hasNext,
    hasPrev,
  } = usePagination({
    data: sortedData,
    pageSize: pagination?.pageSize ?? data.length,
    initialPage: pagination?.initialPage ?? 1,
  });

  const displayData = pagination ? pageData : sortedData;

  function handleSort(key: keyof T) {
    toggleSort(key);
    onSort?.(key, sortKey === key && sortDirection === "asc" ? "desc" : "asc");
  }

  return (
    <div className={styles.container}>
      <div className={styles.tableWrapper}>
        <table className={styles.table}>
          <thead>
            <tr>
              {columns.map((column) => (
                <th
                  key={String(column.key)}
                  className={styles.th}
                  style={{ width: column.width }}
                >
                  {column.sortable ? (
                    <button
                      className={styles.sortButton}
                      onClick={() => handleSort(column.key)}
                    >
                      {column.header}
                      {sortKey === column.key && (
                        <span className={styles.sortIcon}>
                          {sortDirection === "asc" ? "👆" : "👇"}
                        </span>
                      )}
                    </button>
                  ) : (
                    column.header
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {isLoading && (
              <DataListSkeleton columns={columns} rows={skeletonCount} />
            )}

            {!isLoading && data.length === 0 && (
              <tr>
                <td colSpan={columns.length} className={styles.emptyState}>
                  {emptyState}
                </td>
              </tr>
            )}

            {!isLoading &&
              displayData.map((item, index) => (
                <tr key={keyExtractor(item)} className={styles.row}>
                  {renderRow
                    ? renderRow(item, index)
                    : columns.map((column) => (
                        <td key={String(column.key)} className={styles.td}>
                          {column.render
                            ? column.render(item[column.key], item)
                            : String(item[column.key] ?? "")}
                        </td>
                      ))}
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      {pagination?.showControls && totalPages > 1 && (
        <div className={styles.pagination}>
          <button
            className={styles.pageButton}
            onClick={prevPage}
            disabled={!hasPrev}
          >
            Prev
          </button>
          <span className={styles.pageInfo}>
            {currentPage} / {totalPages}
          </span>
          <button
            className={styles.pageButton}
            onClick={nextPage}
            disabled={!hasNext}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
