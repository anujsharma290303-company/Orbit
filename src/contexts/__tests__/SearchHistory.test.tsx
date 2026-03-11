import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import {
  searchHistoryReducer,
  initialSearchHistoryState,
  type SearchEntry,
  type SearchHistoryAction,
} from "../SearchHistory/SearchHistoryReducer";
import type { SearchHistoryState } from "../SearchHistory/SearchHistoryReducer";
import {
  SearchHistoryProvider,
  useSearchHistory,
} from "../SearchHistory/SearchHistoryContext";
import userEvent from "@testing-library/user-event";

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────

const reduce = (
  state: SearchHistoryState,
  action: Parameters<typeof searchHistoryReducer>[1],
) => searchHistoryReducer(state, action);

const stateWith = (terms: string[]): SearchHistoryState => ({
  searches: terms.map((term, index) => ({
    term,
    timestamp: Date.now() - index * 1000,
  })),
});

const FULL_HISTORY: SearchEntry[] = Array.from({ length: 20 }, (_, i) => ({
  term: `s${i + 1}`,
  timestamp: Date.now() - i * 1000,
}));

// ─────────────────────────────────────────────────────────────────────────────
// Test consumer component
// ─────────────────────────────────────────────────────────────────────────────

function TestConsumer() {
  const { searches, addSearch, removeSearch, clearHistory } = useSearchHistory();
  return (
    <>
      <div>
        <span data-testid="search-count">{searches.length}</span>
        <span data-testid="searches">{searches.map(s => s.term).join(", ")}</span>
      </div>
      <button onClick={() => addSearch("react")}>Add React</button>
      <button onClick={() => addSearch("vue")}>Add Vue</button>
      <button onClick={() => removeSearch("react")}>Remove React</button>
      <button onClick={clearHistory}>Clear History</button>
    </>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Tests
// ─────────────────────────────────────────────────────────────────────────────

describe("searchHistoryReducer", () => {
  describe("ADD_HISTORY", () => {
    it("adds a search term to empty state", () => {
      const result = reduce(initialSearchHistoryState, {
        type: "ADD_HISTORY",
        payload: "react",
      });

      expect(result.searches).toHaveLength(1);
      expect(result.searches[0].term).toBe("react");
      expect(result.searches[0].timestamp).toBeGreaterThan(0);
    });

    it("prepends new search term to the front", () => {
      const result = reduce(stateWith(["vue"]), {
        type: "ADD_HISTORY",
        payload: "react",
      });

      expect(result.searches.map(s => s.term)).toEqual(["react", "vue"]);
    });

    it("ignores duplicate search terms", () => {
      const result = reduce(stateWith(["react"]), {
        type: "ADD_HISTORY",
        payload: "react",
      });

      expect(result.searches.map(s => s.term)).toEqual(["react"]);
    });

    it("drops the oldest entry when the 20-item limit is reached", () => {
      const result = reduce({ searches: FULL_HISTORY }, {
        type: "ADD_HISTORY",
        payload: "new",
      });

      expect(result.searches).toHaveLength(20);
      expect(result.searches[0].term).toBe("new");
      expect(result.searches.map(s => s.term)).toEqual([
        "new", "s1", "s2", "s3", "s4", "s5", "s6", "s7", "s8", "s9",
        "s10", "s11", "s12", "s13", "s14", "s15", "s16", "s17", "s18", "s19",
      ]);
    });
  });

  describe("REMOVE_HISTORY", () => {
    it("removes an existing search term", () => {
      const result = reduce(stateWith(["react", "vue", "svelte"]), {
        type: "REMOVE_HISTORY",
        payload: "vue",
      });

      expect(result.searches.map(s => s.term)).toEqual(["react", "svelte"]);
    });

    it("leaves state unchanged when term does not exist", () => {
      const result = reduce(stateWith(["react", "vue", "svelte"]), {
        type: "REMOVE_HISTORY",
        payload: "typescript",
      });

      expect(result.searches.map(s => s.term)).toEqual(["react", "vue", "svelte"]);
    });
  });

  describe("CLEAR_HISTORY", () => {
    it("clears all search terms", () => {
      const result = reduce(stateWith(["react", "vue", "svelte"]), {
        type: "CLEAR_HISTORY",
      });

      expect(result.searches).toEqual([]);
    });

    it("returns current state for unknown action", () => {
      const unknownAction = { type: "UNKNOWN" } as unknown as SearchHistoryAction;
      const result = reduce(stateWith(["react", "vue", "svelte"]), {
        ...unknownAction,
      });

      expect(result.searches.map(s => s.term)).toEqual(["react", "vue", "svelte"]);
    });
  });

  describe("SearchHistoryProvider", () => {
    it("starts with empty searches array", () => {
      render(
        <SearchHistoryProvider>
          <TestConsumer />
        </SearchHistoryProvider>,
      );

      expect(screen.getByTestId("search-count").textContent).toBe("0");
      expect(screen.getByTestId("searches").textContent).toBe("");
    });

    it("does not add duplicate search term", async () => {
      const user = userEvent.setup();
      render(
        <SearchHistoryProvider>
          <TestConsumer />
        </SearchHistoryProvider>,
      );

      await user.click(screen.getByRole("button", { name: /add react/i }));
      await user.click(screen.getByRole("button", { name: /add react/i }));
      expect(screen.getByTestId("search-count")).toHaveTextContent("1");
    });

    it("adds new search at front of list", async () => {
      const user = userEvent.setup();
      render(
        <SearchHistoryProvider>
          <TestConsumer />
        </SearchHistoryProvider>,
      );

      await user.click(screen.getByRole("button", { name: /add vue/i }));
      await user.click(screen.getByRole("button", { name: /add react/i }));
      expect(screen.getByTestId("searches")).toHaveTextContent("react, vue");
    });

    it("removes a search term", async () => {
      const user = userEvent.setup();
      render(
        <SearchHistoryProvider>
          <TestConsumer />
        </SearchHistoryProvider>,
      );

      await user.click(screen.getByRole("button", { name: /add react/i }));
      await user.click(screen.getByRole("button", { name: /remove react/i }));
      expect(screen.getByTestId("search-count")).toHaveTextContent("0");
    });

    it("clears all searches", async () => {
      const user = userEvent.setup();
      render(
        <SearchHistoryProvider>
          <TestConsumer />
        </SearchHistoryProvider>,
      );

      await user.click(screen.getByRole("button", { name: /add react/i }));
      await user.click(screen.getByRole("button", { name: /add vue/i }));
      await user.click(screen.getByRole("button", { name: /clear history/i }));
      expect(screen.getByTestId("search-count")).toHaveTextContent("0");
    });
  });
});

describe("useSearchHistory", () => {
  it("throws error when used outside SearchHistoryProvider", () => {
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<TestConsumer />)).toThrow(
      "useSearchHistory must be used within a SearchHistoryProvider",
    );
    consoleSpy.mockRestore();
  });
});