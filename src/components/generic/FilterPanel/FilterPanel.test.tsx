import { render, screen } from '@testing-library/react'
import { describe, test, expect, vi } from 'vitest'
import userEvent from '@testing-library/user-event'
import { FilterPanel } from './FilterPanel'
import type { FilterConfig } from '../../../types/filters'
 
// ─────────────────────────────────────────────────────────────────────────────
// Mock filter config — covers all four filter types
// ─────────────────────────────────────────────────────────────────────────────
 
type MockFilters = {
  name: string
  language: string
  minStars: number
  hasLicense: boolean
}
 
const mockConfig: FilterConfig<MockFilters> = {
  name: {
    type: 'text',
    label: 'Name',
    placeholder: 'Search by name',
  },
  language: {
    type: 'select',
    label: 'Language',
    options: [
      { label: 'TypeScript', value: 'typescript' },
      { label: 'JavaScript', value: 'javascript' },
    ],
  },
  minStars: {
    type: 'range',
    label: 'Min Stars',
    min: 0,
    max: 10000,
  },
  hasLicense: {
    type: 'boolean',
    label: 'Has License',
  },
}
 
const mockValues = {
  name: '',
  language: '',
  minStars: 0,
  hasLicense: false,
}
 
// ─────────────────────────────────────────────────────────────────────────────
// Tests
// ─────────────────────────────────────────────────────────────────────────────
 
describe('FilterPanel', () => {
 
  // ── Rendering ─────────────────────────────────────────────────────────────
 
  describe('rendering', () => {
 
    test('renders a label for each filter', () => {
      render(
        <FilterPanel
          config={mockConfig}
          values={mockValues}
          onChange={vi.fn()}
          onReset={vi.fn()}
        />
      )
      expect(screen.getByText('Name')).toBeInTheDocument()
      expect(screen.getByText('Language')).toBeInTheDocument()
      expect(screen.getByText('Min Stars')).toBeInTheDocument()
      expect(screen.getByText('Has License')).toBeInTheDocument()
    })
 
    test('renders text input for text filter type', () => {
      render(
        <FilterPanel
          config={mockConfig}
          values={mockValues}
          onChange={vi.fn()}
          onReset={vi.fn()}
        />
      )
      expect(
        screen.getByPlaceholderText('Search by name')
      ).toBeInTheDocument()
    })
 
    test('renders select input for select filter type', () => {
      render(
        <FilterPanel
          config={mockConfig}
          values={mockValues}
          onChange={vi.fn()}
          onReset={vi.fn()}
        />
      )
      expect(screen.getByRole('combobox')).toBeInTheDocument()
    })
 
    test('renders range input for range filter type', () => {
      render(
        <FilterPanel
          config={mockConfig}
          values={mockValues}
          onChange={vi.fn()}
          onReset={vi.fn()}
        />
      )
      expect(screen.getByRole('slider')).toBeInTheDocument()
    })
 
    test('renders checkbox for boolean filter type', () => {
      render(
        <FilterPanel
          config={mockConfig}
          values={mockValues}
          onChange={vi.fn()}
          onReset={vi.fn()}
        />
      )
      expect(screen.getByRole('checkbox')).toBeInTheDocument()
    })
 
    test('renders reset button', () => {
      render(
        <FilterPanel
          config={mockConfig}
          values={mockValues}
          onChange={vi.fn()}
          onReset={vi.fn()}
        />
      )
      expect(
        screen.getByRole('button', { name: /reset/i })
      ).toBeInTheDocument()
    })
 
  })
 
  // ── onChange ───────────────────────────────────────────────────────────────
 
  describe('onChange behaviour', () => {
 
    test('calls onChange with key and value when text input changes', async () => {
      const user = userEvent.setup()
      const handleChange = vi.fn()
      render(
        <FilterPanel
          config={mockConfig}
          values={mockValues}
          onChange={handleChange}
          onReset={vi.fn()}
        />
      )
      const input = screen.getByPlaceholderText('Search by name')
      await user.type(input, 'react')
      expect(handleChange).toHaveBeenCalledWith('name', 'r')
    })
 
    test('calls onChange with key and value when select changes', async () => {
      const user = userEvent.setup()
      const handleChange = vi.fn()
      render(
        <FilterPanel
          config={mockConfig}
          values={mockValues}
          onChange={handleChange}
          onReset={vi.fn()}
        />
      )
      const select = screen.getByRole('combobox')
      await user.selectOptions(select, 'typescript')
      expect(handleChange).toHaveBeenCalledWith('language', 'typescript')
    })
 
    test('calls onChange with boolean when checkbox changes', async () => {
      const user = userEvent.setup()
      const handleChange = vi.fn()
      render(
        <FilterPanel
          config={mockConfig}
          values={mockValues}
          onChange={handleChange}
          onReset={vi.fn()}
        />
      )
      const checkbox = screen.getByRole('checkbox')
      await user.click(checkbox)
      expect(handleChange).toHaveBeenCalledWith('hasLicense', true)
    })
 
  })
 
  // ── onReset ────────────────────────────────────────────────────────────────
 
  describe('onReset behaviour', () => {
 
    test('calls onReset when reset button is clicked', async () => {
      const user = userEvent.setup()
      const handleReset = vi.fn()
      render(
        <FilterPanel
          config={mockConfig}
          values={mockValues}
          onChange={vi.fn()}
          onReset={handleReset}
        />
      )
      const resetButton = screen.getByRole('button', { name: /reset/i })
      await user.click(resetButton)
      expect(handleReset).toHaveBeenCalledTimes(1)
    })
 
  })
 
  // ── Current Values ─────────────────────────────────────────────────────────
 
  describe('current values', () => {
 
    test('shows current text filter value', () => {
      render(
        <FilterPanel
          config={mockConfig}
          values={{ ...mockValues, name: 'react' }}
          onChange={vi.fn()}
          onReset={vi.fn()}
        />
      )
      const input = screen.getByPlaceholderText('Search by name')
      expect(input).toHaveValue('react')
    })
 
    test('shows current checkbox state', () => {
      render(
        <FilterPanel
          config={mockConfig}
          values={{ ...mockValues, hasLicense: true }}
          onChange={vi.fn()}
          onReset={vi.fn()}
        />
      )
      const checkbox = screen.getByRole('checkbox')
      expect(checkbox).toBeChecked()
    })
 
  })
 
})