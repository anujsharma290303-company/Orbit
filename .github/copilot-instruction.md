# Orbit Project Rules

## Tech Stack

- React 18 + TypeScript
  -Vite
  -TanStack Query v5
  -React Router v6
  -CSS modules
  -Vitest + RTL
  -MSW for API mocking

## Folder Structure

src/
├── api/
│ ├── **tests**/
│ ├── countries.ts
│ ├── github.ts
│ ├── hackerNews.ts
│ └── weather.ts
│
├── components/
│ ├── features/
│ │ ├── CommentTree/
│ │ │ ├── CommentTree.module.css
│ │ │ ├── CommentTree.test.tsx
│ │ │ └── CommentTree.tsx
│ │ ├── LanguageBar/
│ │ │ ├── LanguageBar.module.css
│ │ │ ├── LanguageBar.test.tsx
│ │ │ └── LanguageBar.tsx
│ │ ├── RepoCard/
│ │ │ ├── RepoCard.module.css
│ │ │ ├── RepoCard.test.tsx
│ │ │ └── RepoCard.tsx
│ │ └── StoryItem/
│ │ ├── StoryItem.module.css
│ │ ├── StoryItem.test.tsx
│ │ └── StoryItem.tsx
│ │
│ └── generic/
│ ├── DataList/
│ │ ├── Datalist.module.css
│ │ ├── Datalist.skeleton.tsx
│ │ ├── Datalist.test.tsx
│ │ └── Datalist.tsx
│ ├── FilterPanel/
│ │ ├── FilterPanel.module.css
│ │ ├── FilterPanel.test.tsx
│ │ └── FilterPanel.tsx
│ ├── modal/
│ │ ├── Modal.module.css
│ │ ├── Modal.test.tsx
│ │ └── Modal.tsx
│ ├── SearchBar/
│ │ ├── SearchBar.module.css
│ │ ├── SearchBar.test.tsx
│ │ └── SearchBar.tsx
│ └── Skeleton/
│ ├── Skeleton.module.css
│ ├── Skeleton.test.tsx
│ └── Skeleton.tsx
│
├── contexts/
│ ├── **tests**/
│ ├── favourites/
│ │ ├── FavouritesContext.ts
│ │ ├── FavouritesProvider.tsx
│ │ ├── favouritesReducer.ts
│ │ └── useFavourites.ts
│ ├── SearchHistory/
│ │ ├── SearchHistory.ts
│ │ ├── SearchHistoryContext.tsx
│ │ └── SearchHistoryReducer.ts
│ └── Theme/
│ ├── ThemeContext.tsx
│ ├── ThemeProvider.tsx
│ ├── ThemeReducer.ts
│ └── useTheme.ts
│
├── hooks/
│ ├── **tests**/
│ ├── useDebounce.ts
│ ├── useFilter.ts
│ ├── usePagination.ts
│ ├── useSort.ts
│ └── useTypedQuery.ts
│
├── mocks/
│ ├── handlers.ts
│ └── server.ts
│
├── pages/
│ ├── Favourites/
│ ├── HackerNews/
│ ├── LandingPage/
│ ├── RepoDetail/
│ ├── SearchResults/
│ ├── Settings/
│ └── StoryDetail/
│
├── styles/
│ ├── animation.css
│ └── tokens.css
│
├── test/
│ ├── sanity.test.ts
│ └── setup.ts
│
├── types/
│ ├── country.ts
│ ├── error.ts
│ ├── filters.ts
│ ├── github.ts
│ ├── hacker.ts
│ └── weather.ts
│
├── utils/
│ ├── **tests**/
│ └── formatters/
│ ├── formatRelativeTime.ts
│ ├── numberFormatter.ts
│ └── truncateText.ts
│
├── App.tsx
└── main.tsx

## Code Rules

### Components

- Named exports only
- Props type defined above component
- Helper functions defined above component
- CSS Modules only, no inline styles except dynamic values
- Every component has ComponentName.tsx, ComponentName.module.css, ComponentName.test.tsx

### Contexts

- Always split into three files
- reducer.ts → types, initial state, reducer function
- Context.tsx → createContext and Provider only
- useContextName.ts → custom hook with error guard

### Testing

- TDD always — tests before implementation
- userEvent.setup() never fireEvent
- Correct providers in every test wrapper
- createWrapper() for QueryClient tests
- retry: false in test QueryClient
- MSW for all API mocking
- Merge tests that are not independently testable

### CSS

- Always CSS variables never hardcoded values
- Always include @media (max-width: 768px)
- Variables available:
  --space-xs, --space-sm, --space-md, --space-lg, --space-xl
  --text-xs, --text-sm, --text-md, --text-lg, --text-xl, --text-2xl
  --color-text-primary, --color-text-secondary, --color-accent
  --color-surface, --color-surface-raised
  --radius-sm, --radius-md, --radius-full
  --transition-fast

### API Services

- Located in src/api/
- Explicit return types on every function
- Throw Error with descriptive message on failure
