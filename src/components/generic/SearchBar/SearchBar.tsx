import styles from "../SearchBar/SearchBar.module.css";
import { useState, useEffect } from "react";
import { useDebounce } from "../../../hooks/useDebounce";
import { useRef } from "react";
type SearchBarProps = {
  placeholder?: string;
  onChange: (value: string) => void;
  onSubmit?: (value: string) => void;
  query?: string;
  setQuery?: (value: string) => void;
};

export function SearchBar({
  placeholder = "Search...",
  onChange,
  onSubmit,
  query,
  setQuery,
}: SearchBarProps) {
  const [internalValue, setInternalValue] = useState("");
  const value = query ?? internalValue;
  const debouncedValue = useDebounce(value, 300);
  const isMounted = useRef(false);

  useEffect(() => {
    if (!isMounted.current) {
      isMounted.current = true;
      return;
    }
    onChange(debouncedValue);
  }, [debouncedValue, onChange]);
  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      onSubmit?.(value);
    }
    if (e.key === "Escape") {
      if (setQuery) {
        setQuery("");
      } else {
        setInternalValue("");
      }
    }
  }

  function handleClear() {
    if (setQuery) {
      setQuery("");
      return;
    }

    setInternalValue("");
  }

  return (
    <div className={styles.container}>
      <input
        type="text"
        value={value}
        placeholder={placeholder}
        onChange={(e) => {
          if (setQuery) {
            setQuery(e.target.value);
            return;
          }

          setInternalValue(e.target.value);
        }}
        onKeyDown={handleKeyDown}
        className={styles.input}
      />
      {value && (
        <button
          type="button"
          onClick={handleClear}
          className={styles.clearButton}
          aria-label="Clear search"
        >
          ✕
        </button>
      )}
    </div>
  );
}
