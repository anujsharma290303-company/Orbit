import React, { useEffect, useReducer } from 'react'
import { FavouritesContext } from './FavouritesContext'
import type { FavouritesContextValue } from './FavouritesContext'
import {
  favouritesReducer,
  initialFavouritesState,
  type FavouritesState,
} from './favouritesReducer'

const FAVOURITES_STORAGE_KEY = 'orbit-favourites'

type FavouritesProviderProps = {
  children: React.ReactNode
}

function getInitialFavouritesState(): FavouritesState {
  try {
    const storedFavourites = window.localStorage.getItem(FAVOURITES_STORAGE_KEY)
    if (!storedFavourites) {
      return initialFavouritesState
    }

    const parsedFavourites = JSON.parse(storedFavourites) as Partial<FavouritesState>
    if (!Array.isArray(parsedFavourites.repos) || !Array.isArray(parsedFavourites.stories)) {
      return initialFavouritesState
    }

    return {
      repos: parsedFavourites.repos,
      stories: parsedFavourites.stories,
    }
  } catch {
    return initialFavouritesState
  }
}

export function FavouritesProvider({ children }: FavouritesProviderProps) {
  const [state, dispatch] = useReducer(
    favouritesReducer,
    initialFavouritesState,
    getInitialFavouritesState,
  )

  useEffect(() => {
    try {
      window.localStorage.setItem(FAVOURITES_STORAGE_KEY, JSON.stringify(state))
    } catch {
      return
    }
  }, [state])

  const value: FavouritesContextValue = {
    repos: state.repos,
    stories: state.stories,
    addRepo: (repo) => dispatch({ type: 'ADD_REPO', payload: repo }),
    removeRepo: (id) => dispatch({ type: 'REMOVE_REPO', payload: id }),
    reorderRepos: (repos) => dispatch({ type: 'REORDER_REPOS', payload: repos }),
    addStory: (story) => dispatch({ type: 'ADD_STORY', payload: story }),
    removeStory: (id) => dispatch({ type: 'REMOVE_STORY', payload: id }),
    reorderStories: (stories) => dispatch({ type: 'REORDER_STORIES', payload: stories }),
    clearAll: () => dispatch({ type: 'CLEAR_ALL' }),
    isFavouriteRepo: (id) => state.repos.some((r) => r.id === id),
    isFavouriteStory: (id) => state.stories.some((s) => s.id === id),
  }

  return (
    <FavouritesContext.Provider value={value}>
      {children}
    </FavouritesContext.Provider>
  )
}