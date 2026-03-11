import React, { createContext, useContext, useReducer } from "react";
import {
  searchHistoryReducer,
  initialSearchHistoryState,
  type SearchEntry,
} from "./SearchHistoryReducer";

// ─────────────────────────────────────────────────────────────────────────────
// Context value type
// ─────────────────────────────────────────────────────────────────────────────

export type SearchHistoryContextValue = {
  searches: SearchEntry[];
  addSearch: (term: string) => void;
  removeSearch: (term: string) => void;
  clearHistory: () => void;
};

// ─────────────────────────────────────────────────────────────────────────────
// Context
// ─────────────────────────────────────────────────────────────────────────────

// eslint-disable-next-line react-refresh/only-export-components
export const SearchHistoryContext =
  createContext<SearchHistoryContextValue | null>(null);

// ─────────────────────────────────────────────────────────────────────────────
// Provider
// ─────────────────────────────────────────────────────────────────────────────

type SearchHistoryProviderProps = {
  children: React.ReactNode;
};

export function SearchHistoryProvider({ children }: SearchHistoryProviderProps) {
  const [state, dispatch] = useReducer(
    searchHistoryReducer,
    initialSearchHistoryState,
  );

  const value: SearchHistoryContextValue = {
    searches: state.searches,
    addSearch: (term) => dispatch({ type: "ADD_HISTORY", payload: term }),
    removeSearch: (term) => dispatch({ type: "REMOVE_HISTORY", payload: term }),
    clearHistory: () => dispatch({ type: "CLEAR_HISTORY" }),
  };

  return (
    <SearchHistoryContext.Provider value={value}>
      {children}
    </SearchHistoryContext.Provider>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Hook
// ─────────────────────────────────────────────────────────────────────────────

// eslint-disable-next-line react-refresh/only-export-components
export function useSearchHistory(): SearchHistoryContextValue {
  const context = useContext(SearchHistoryContext);
  if (!context) {
    throw new Error(
      "useSearchHistory must be used within a SearchHistoryProvider",
    );
  }
  return context;
}