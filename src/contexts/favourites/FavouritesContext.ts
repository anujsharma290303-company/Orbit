import { createContext } from 'react'
import type { GitHubRepo } from "../../types/github"
import type { HNItem } from "../../types/hacker"

export type FavouritesContextValue = {
  repos: GitHubRepo[]
  stories: HNItem[]
  addRepo: (repo: GitHubRepo) => void
  removeRepo: (id: number) => void
  reorderRepos: (repos: GitHubRepo[]) => void
  addStory: (story: HNItem) => void
  removeStory: (id: number) => void
  reorderStories: (stories: HNItem[]) => void
  clearAll: () => void
  isFavouriteRepo: (id: number) => boolean
  isFavouriteStory: (id: number) => boolean
}   

export const FavouritesContext = createContext<FavouritesContextValue | null>(null)