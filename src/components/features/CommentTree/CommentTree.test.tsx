import { render, screen, waitFor } from '@testing-library/react'
import { describe, test, expect } from 'vitest'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { http, HttpResponse } from 'msw'
import { server } from '../../../mocks/server'
import { CommentTree } from './CommentTree'
import type { HNItem } from '../../../types/hacker'

// ─────────────────────────────────────────────────────────────────────────────
// Mock data
// ─────────────────────────────────────────────────────────────────────────────

// Nov 14 2023 12:00:00 UTC — noon UTC so no timezone can shift the date
const BASE_TIME = 1699963200 // 2023-11-14T12:00:00Z

const mockComment: HNItem = {
  id: 1,
  type: 'comment',
  by: 'user1',
  time: BASE_TIME,
  text: '<p>This is a comment</p>',
  kids: [],
}

const mockCommentWithKids: HNItem = {
  id: 2,
  type: 'comment',
  by: 'user2',
  time: BASE_TIME,
  text: '<p>Parent comment</p>',
  kids: [3],
}

const mockChildComment: HNItem = {
  id: 3,
  type: 'comment',
  by: 'user3',
  time: BASE_TIME,
  text: '<p>Child comment</p>',
  kids: [],
}

// ─────────────────────────────────────────────────────────────────────────────
// Per-test handler that routes by id
// ─────────────────────────────────────────────────────────────────────────────

function useCommentHandlers() {
  server.use(
    http.get('https://hacker-news.firebaseio.com/v0/item/:id.json', ({ params }) => {
      const id = Number(params.id)
      if (id === 1) return HttpResponse.json(mockComment)
      if (id === 2) return HttpResponse.json(mockCommentWithKids)
      if (id === 3) return HttpResponse.json(mockChildComment)
      return HttpResponse.json(null)
    })
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// Test wrapper — fresh QueryClient per test to avoid cache bleed
// ─────────────────────────────────────────────────────────────────────────────

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  })

  return function Wrapper({ children }: { children: React.ReactNode }) {
    return (
      <QueryClientProvider client={queryClient}>
        {children}
      </QueryClientProvider>
    )
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Tests
// ─────────────────────────────────────────────────────────────────────────────

describe('CommentTree', () => {

  // ── Loading state ──────────────────────────────────────────────────

  describe('loading state', () => {

    test('shows skeleton while fetching', () => {
      useCommentHandlers()
      render(
        <CommentTree id={1} />,
        { wrapper: createWrapper() }
      )
      expect(screen.getByTestId('comment-skeleton')).toBeInTheDocument()
    })

  })

  // ── Rendering ──────────────────────────────────────────────────────

  describe('rendering', () => {

    test('renders author text and time together', async () => {
      useCommentHandlers()
      render(
        <CommentTree id={1} />,
        { wrapper: createWrapper() }
      )
      await waitFor(() => {
        expect(screen.getByText('user1')).toBeInTheDocument()
        expect(screen.getByText('This is a comment')).toBeInTheDocument()
        expect(screen.getByText('Nov 14, 2023')).toBeInTheDocument()
      })
    })

    test('renders reply count when kids exist', async () => {
      useCommentHandlers()
      render(
        <CommentTree id={2} />,
        { wrapper: createWrapper() }
      )
      await waitFor(() => {
        expect(screen.getByText('1 reply')).toBeInTheDocument()
      })
    })

  })

  // ── Expand/Collapse ────────────────────────────────────────────────

  describe('expand/collapse', () => {

    test('replies collapsed by default', async () => {
      useCommentHandlers()
      render(
        <CommentTree id={2} />,
        { wrapper: createWrapper() }
      )
      await waitFor(() => {
        expect(screen.getByText('1 reply')).toBeInTheDocument()
      })
      expect(screen.queryByText('user3')).not.toBeInTheDocument()
    })

    test('expanding shows replies and collapsing hides them', async () => {
      useCommentHandlers()
      const user = userEvent.setup()
      render(
        <CommentTree id={2} />,
        { wrapper: createWrapper() }
      )

      await waitFor(() => {
        expect(screen.getByText('1 reply')).toBeInTheDocument()
      })

      await user.click(screen.getByText('1 reply'))

      await waitFor(() => {
        expect(screen.getByText('user3')).toBeInTheDocument()
      })

      await user.click(screen.getByText('Hide 1 reply'))

      expect(screen.queryByText('user3')).not.toBeInTheDocument()
    })

  })

  // ── Recursion ──────────────────────────────────────────────────────

  describe('recursion', () => {

    test('renders child comments with increased depth', async () => {
      useCommentHandlers()
      const user = userEvent.setup()
      render(
        <CommentTree id={2} depth={0} />,
        { wrapper: createWrapper() }
      )

      await waitFor(() => {
        expect(screen.getByText('1 reply')).toBeInTheDocument()
      })

      await user.click(screen.getByText('1 reply'))

      await waitFor(() => {
        const childComment = screen.getByText('user3').closest('[style]')
        expect(childComment).toHaveStyle({ marginLeft: '16px' })
      })
    })

  })

  // ── Error state ────────────────────────────────────────────────────

  describe('error state', () => {

    test('shows error message when fetch fails', async () => {
      server.use(
        http.get(
          'https://hacker-news.firebaseio.com/v0/item/:id.json',
          () => HttpResponse.error()
        )
      )

      render(
        <CommentTree id={1} />,
        { wrapper: createWrapper() }
      )

      await waitFor(() => {
        expect(screen.getByTestId('comment-error')).toBeInTheDocument()
      })
    })

  })

})