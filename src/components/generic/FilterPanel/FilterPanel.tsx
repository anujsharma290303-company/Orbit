import styles from "./FilterPanel.module.css";
import type { FilterConfig, FilterValues } from "../../../types/filters";

export type FilterPanelProps<T extends object> = {
  config: FilterConfig<T>;
  values: FilterValues<T>;
  onChange: (key: keyof T, value: unknown) => void;
  onReset: () => void;
};

export function FilterPanel<T extends object>({
  config,
  values,
  onChange,
  onReset,
}: FilterPanelProps<T>) {
  return (
    <div className={styles.container}>
      {(Object.keys(config) as Array<keyof T>).map((key) => {
        const filter = config[key];
        if (!filter) return null;

        return (
          <div key={String(key)} className={styles.filterGroup}>
            <label className={styles.label}>{filter.label}</label>

            {/* ── text ────────────────────────────────────── */}
            {filter.type === "text" && (
              <input
                type="text"
                className={styles.input}
                value={(values[key] as string) ?? ""}
                placeholder={filter.placeholder ?? ""}
                onChange={(e) => onChange(key, e.target.value)}
              />
            )}

            {/* ── select ──────────────────────────────────── */}
            {filter.type === "select" && (
              <select
                className={styles.select}
                value={(values[key] as string) ?? ""}
                onChange={(e) => onChange(key, e.target.value)}
              >
                <option value="">All</option>
                {filter.options?.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            )}

            {/* ── range ───────────────────────────────────── */}
            {filter.type === "range" && (
              <div className={styles.rangeWrapper}>
                <input
                  type="range"
                  className={styles.range}
                  value={(values[key] as number) ?? filter.min ?? 0}
                  min={filter.min ?? 0}
                  max={filter.max ?? 100}
                  onChange={(e) => onChange(key, Number(e.target.value))}
                />
                <span className={styles.rangeValue}>
                  {(values[key] as number) ?? filter.min ?? 0}
                </span>
              </div>
            )}

            {/* ── boolean ─────────────────────────────────── */}
            {filter.type === "boolean" && (
              <input
                type="checkbox"
                className={styles.checkbox}
                checked={(values[key] as boolean) ?? false}
                onChange={(e) => onChange(key, e.target.checked)}
              />
            )}
          </div>
        );
      })}

      <button type="button" className={styles.resetButton} onClick={onReset}>
        Reset Filters
      </button>
    </div>
  );
}
