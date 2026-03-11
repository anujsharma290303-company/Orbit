import type { GitHubRepo } from "../../types/github"
import type { HNItem } from "../../types/hacker"

export type FavouritesState = {
  repos: GitHubRepo[]
  stories: HNItem[]
}

export type FavouritesAction =
  | { type: 'ADD_REPO'; payload: GitHubRepo }
  | { type: 'REMOVE_REPO'; payload: number }
  | { type: 'REORDER_REPOS'; payload: GitHubRepo[] }
  | { type: 'ADD_STORY'; payload: HNItem }
  | { type: 'REMOVE_STORY'; payload: number }
  | { type: 'REORDER_STORIES'; payload: HNItem[] }
  | { type: 'CLEAR_ALL' }

export const initialFavouritesState: FavouritesState = {
  repos: [],
  stories: [],
}

export function favouritesReducer(
  state: FavouritesState,
  action: FavouritesAction,
): FavouritesState {
  switch (action.type) {
    case 'ADD_REPO':
      // ✅ guard against duplicates
      if (state.repos.some((r) => r.id === action.payload.id)) return state
      return { ...state, repos: [...state.repos, action.payload] }

    case 'REMOVE_REPO':
      return {
        ...state,
        repos: state.repos.filter((r) => r.id !== action.payload),
      }

    case 'REORDER_REPOS':
      return {
        ...state,
        repos: action.payload,
      }

    case 'ADD_STORY':
      // ✅ guard against duplicates
      if (state.stories.some((s) => s.id === action.payload.id)) return state
      return { ...state, stories: [...state.stories, action.payload] }

    case 'REMOVE_STORY':
      return {
        ...state,
        stories: state.stories.filter((s) => s.id !== action.payload),
      }

    case 'REORDER_STORIES':
      return {
        ...state,
        stories: action.payload,
      }

    case 'CLEAR_ALL':
      return initialFavouritesState

    default:
      return state
  }
}