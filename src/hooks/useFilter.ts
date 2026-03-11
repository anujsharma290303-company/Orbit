import { useState } from "react";

type FilterConfig<T> = {
  [K in keyof T]?: {
    type: "text" | "select" | "range" | "boolean";
    label: string;
    options?: T[K][];
    min?: number;
    max?: number;
    placeholder?: string;
  };
};

export function useFilters<T>(config: FilterConfig<T>) {
  const [filters, setFilters] = useState<Partial<T>>({});

  function setFilter<K extends keyof T>(key: K, value: T[K]) {
    setFilters((prev) => ({ ...prev, [key]: value }));
  }

  function resetFilters() {
    setFilters({});
  }

  function filterFn(item: T): boolean {
    return (Object.keys(filters) as (keyof T)[]).every((key) => {
      const fieldConfig = config[key];

      if (fieldConfig?.type === "range") {
        const val = item[key] as number;
        const min = fieldConfig.min ?? -Infinity;
        const max = fieldConfig.max ?? Infinity;
        return val >= min && val <= max;
      }

      return item[key] === filters[key];
    });
  }

  return {
    filters,
    setFilter,
    resetFilters,
    filterFn,
  };
}
