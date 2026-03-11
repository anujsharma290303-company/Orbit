import { Skeleton } from "../Skeleton/Skeleton";
import type { ColumnConfig } from "./Datalist";

type DataListSkeletonProps<T> = {
  columns: ColumnConfig<T>[];
  rows?: number;
};

export function DataListSkeleton<T>({
  columns,
  rows = 5,
}: DataListSkeletonProps<T>) {
  return (
    <>
      {Array.from({ length: rows }).map((_, index) => (
        <tr key={index} data-testid="skeleton-row">
          {columns.map((col) => (
            <td key={String(col.key)}>
              <Skeleton width={col.width ?? "100%"} height={16} />
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}

