import type React from 'react'
import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { RepoCard } from './RepoCard'
import { FavouritesProvider } from '../../../contexts/favourites/FavouritesProvider'
import type { GitHubRepo } from '../../../types/github'

const mockRepo: GitHubRepo = {
  id: 1,
  name: 'react',
  full_name: 'facebook/react',
  description: 'The library for web and native UIs',
  html_url: 'https://github.com/facebook/react',
  stargazers_count: 220000,
  forks_count: 45000,
  language: 'JavaScript',
  license: { name: 'MIT License', spdx_id: 'MIT' },
  owner: {
    login: 'facebook',
    avatar_url: 'https://avatars.githubusercontent.com/u/69631',
    html_url: 'https://github.com/facebook',
  },
  updated_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  topics: ['react', 'javascript'],
  open_issues_count: 800,
}

function Wrapper({ children }: { children: React.ReactNode }) {
  return (
    <MemoryRouter>
      <FavouritesProvider>{children}</FavouritesProvider>
    </MemoryRouter>
  )
}

beforeEach(() => {
  localStorage.clear()
})

describe('RepoCard', () => {
  describe('rendering', () => {
    it('shows repo name owner stars forks and language', () => {
      render(<RepoCard repo={mockRepo} />, { wrapper: Wrapper })

      expect(screen.getByRole('link', { name: 'react' })).toBeInTheDocument()
      expect(screen.getByText('facebook')).toBeInTheDocument()
      expect(screen.getByAltText('facebook')).toBeInTheDocument()
      expect(screen.getByText('220,000')).toBeInTheDocument()
      expect(screen.getByText('45,000')).toBeInTheDocument()
      expect(screen.getByText('JavaScript')).toBeInTheDocument()
    })

    it('renders updated text with relative time', () => {
      render(<RepoCard repo={mockRepo} />, { wrapper: Wrapper })

      expect(screen.getByText(/Updated\s+\d+\s+days ago/i)).toBeInTheDocument()
    })
  })

  describe('favourite', () => {
    it('clicking heart adds to favourites', async () => {
      const user = userEvent.setup()
      render(<RepoCard repo={mockRepo} />, { wrapper: Wrapper })

      await user.click(screen.getByRole('button', { name: /add to favourites/i }))

      expect(
        screen.getByRole('button', { name: /remove from favourites/i })
      ).toBeInTheDocument()
    })

    it('clicking heart again removes from favourites', async () => {
      const user = userEvent.setup()
      render(<RepoCard repo={mockRepo} />, { wrapper: Wrapper })

      await user.click(screen.getByRole('button', { name: /add to favourites/i }))
      await user.click(screen.getByRole('button', { name: /remove from favourites/i }))

      expect(screen.getByRole('button', { name: /add to favourites/i })).toBeInTheDocument()
    })
  })

  describe('navigation', () => {
    it('clicking repo name navigates to /repo/:owner/:name', async () => {
      const user = userEvent.setup()

      render(
        <MemoryRouter initialEntries={['/']}>
          <FavouritesProvider>
            <Routes>
              <Route path="/" element={<RepoCard repo={mockRepo} />} />
              <Route path="/repo/:owner/:name" element={<div>Repo detail page</div>} />
            </Routes>
          </FavouritesProvider>
        </MemoryRouter>
      )

      await user.click(screen.getByRole('link', { name: 'react' }))

      expect(screen.getByText('Repo detail page')).toBeInTheDocument()
    })
  })
})