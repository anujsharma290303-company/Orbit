import { render, screen } from '@testing-library/react'
import { beforeEach, describe, test, expect } from 'vitest'
import userEvent from '@testing-library/user-event'
import { StoryItem } from './StoryItem'
import { FavouritesProvider } from '../../../contexts/favourites/FavouritesProvider'
import type { HNItem } from '../../../types/hacker'

// ─────────────────────────────────────────────────────────────────────────────
// Mock data
// ─────────────────────────────────────────────────────────────────────────────

// Nov 14 2023 12:00:00 UTC — noon UTC so no timezone can shift the date
const mockStory: HNItem = {
  id: 42,
  type: 'story',
  by: 'pg',
  time: 1699963200, // 2023-11-14T12:00:00Z
  score: 342,
  title: 'Show HN: I built a thing',
  url: 'https://example.com',
  kids: [1, 2, 3],
  descendants: 42,
}

// ─────────────────────────────────────────────────────────────────────────────
// Wrapper
// ─────────────────────────────────────────────────────────────────────────────

function Wrapper({ children }: { children: React.ReactNode }) {
  return <FavouritesProvider>{children}</FavouritesProvider>
}

beforeEach(() => {
  localStorage.clear()
})

// ─────────────────────────────────────────────────────────────────────────────
// Tests
// ─────────────────────────────────────────────────────────────────────────────

describe('StoryItem', () => {

  // ── Rendering ─────────────────────────────────────────────────────

  describe('rendering', () => {

    test('renders title score author and time together', () => {
      render(<StoryItem story={mockStory} />, { wrapper: Wrapper })

      expect(screen.getByText('Show HN: I built a thing')).toBeInTheDocument()
      expect(screen.getByText('342')).toBeInTheDocument()
      expect(screen.getByText('pg')).toBeInTheDocument()
      expect(screen.getByText('Nov 14, 2023')).toBeInTheDocument()
    })

    test('renders comment count', () => {
      render(<StoryItem story={mockStory} />, { wrapper: Wrapper })
      expect(screen.getByText('42 comments')).toBeInTheDocument()
    })

    test('renders external link when url exists', () => {
      render(<StoryItem story={mockStory} />, { wrapper: Wrapper })
      const link = screen.getByRole('link', { name: /show hn/i })
      expect(link).toHaveAttribute('href', 'https://example.com')
    })

  })

  // ── Favourites ─────────────────────────────────────────────────────

  describe('favourites', () => {

    test('shows unfilled heart when story is not favourited', () => {
      render(<StoryItem story={mockStory} />, { wrapper: Wrapper })
      expect(
        screen.getByRole('button', { name: /add to favourites/i })
      ).toBeInTheDocument()
    })

    test('clicking heart adds story to favourites', async () => {
      const user = userEvent.setup()
      render(<StoryItem story={mockStory} />, { wrapper: Wrapper })

      await user.click(
        screen.getByRole('button', { name: /add to favourites/i })
      )

      expect(
        screen.getByRole('button', { name: /remove from favourites/i })
      ).toBeInTheDocument()
    })

    test('clicking heart removes story if already favourited', async () => {
      const user = userEvent.setup()
      render(<StoryItem story={mockStory} />, { wrapper: Wrapper })

      await user.click(
        screen.getByRole('button', { name: /add to favourites/i })
      )
      await user.click(
        screen.getByRole('button', { name: /remove from favourites/i })
      )

      expect(
        screen.getByRole('button', { name: /add to favourites/i })
      ).toBeInTheDocument()
    })

  })

})