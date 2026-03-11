export type SearchEntry = {
  term: string;
  timestamp: number;
};
export type SearchHistoryState = {
  searches: SearchEntry[];
};

export type SearchHistoryAction =
  | { type: "ADD_HISTORY"; payload: string }
  | { type: "REMOVE_HISTORY"; payload: string }
  | { type: "CLEAR_HISTORY" };

const MAX_HISTORY = 20;

export const initialSearchHistoryState: SearchHistoryState = {
  searches: [],
};

export function searchHistoryReducer(
  state: SearchHistoryState,
  action: SearchHistoryAction,
): SearchHistoryState {
  switch (action.type) {
    case "ADD_HISTORY": {
      if (state.searches.some((s) => s.term === action.payload)) {
        return state;
      }
      const newEntry: SearchEntry = {
        term: action.payload,
        timestamp: Date.now(),
      };
      const updatedSearches = [newEntry, ...state.searches];
      return {
        searches: updatedSearches.slice(0, MAX_HISTORY),
      };
    }
    case "REMOVE_HISTORY":
      return {
        searches: state.searches.filter((s) => s.term !== action.payload),
      };
    case "CLEAR_HISTORY":
      return {
        searches: [],
      };
    default:
      return state;
  }
}
