import { render, screen } from "@testing-library/react";
import { beforeEach, describe, test, expect, vi } from "vitest";
import userEvent from "@testing-library/user-event";
import { FavouritesProvider } from "../favourites/FavouritesProvider";
import { useFavourites } from "../favourites/useFavourites";
import {
  favouritesReducer,
  initialFavouritesState,
  type FavouritesAction,
} from "../favourites/favouritesReducer";
import type { GitHubRepo } from "../../types/github";
import type { HNItem } from "../../types/hacker";
// ─────────────────────────────────────────────────────────────────────────────
// Mock data
// ─────────────────────────────────────────────────────────────────────────────

const mockRepo: GitHubRepo = {
  id: 1,
  name: "react",
  full_name: "facebook/react",
  description: "The library for web and native UIs",
  html_url: "https://github.com/facebook/react",
  stargazers_count: 220000,
  forks_count: 45000,
  language: "JavaScript",
  license: { name: "MIT", spdx_id: "MIT" },
  owner: {
    login: "facebook",
    avatar_url: "https://avatars.githubusercontent.com/u/69631",
    html_url: "https://github.com/facebook",
  },
  updated_at: "2024-01-01T00:00:00Z",
  topics: ["react", "javascript"],
  open_issues_count: 800,
};

const mockRepo2: GitHubRepo = {
  ...mockRepo,
  id: 2,
  name: "vue",
  full_name: "vuejs/vue",
};

const mockStory: HNItem = {
  id: 42,
  type: "story",
  by: "pg",
  time: 1700000000,
  score: 342,
  title: "Show HN: I built a thing",
  url: "https://example.com",
  kids: [1, 2, 3],
  descendants: 42,
};

const mockStory2: HNItem = {
  ...mockStory,
  id: 43,
  title: "Ask HN: What are you building?",
};

// ─────────────────────────────────────────────────────────────────────────────
// Test consumer
// ─────────────────────────────────────────────────────────────────────────────

function TestConsumer() {
  const {
    repos,
    stories,
    addRepo,
    removeRepo,
    addStory,
    removeStory,
    clearAll,
    isFavouriteRepo,
    isFavouriteStory,
  } = useFavourites();

  return (
    <div>
      <span data-testid="repo-count">{repos.length}</span>
      <span data-testid="story-count">{stories.length}</span>
      <span data-testid="is-fav-repo">{String(isFavouriteRepo(1))}</span>
      <span data-testid="is-fav-story">{String(isFavouriteStory(42))}</span>

      <button onClick={() => addRepo(mockRepo)}>Add Repo</button>
      <button onClick={() => removeRepo(1)}>Remove Repo</button>
      <button onClick={() => addStory(mockStory)}>Add Story</button>
      <button onClick={() => removeStory(42)}>Remove Story</button>
      <button onClick={clearAll}>Clear All</button>
    </div>
  );
}

beforeEach(() => {
  localStorage.clear();
});

// ─────────────────────────────────────────────────────────────────────────────
// Reducer tests
// ─────────────────────────────────────────────────────────────────────────────

describe("favouritesReducer", () => {
  describe("ADD_REPO", () => {
    test("adds a repo to empty state", () => {
      const result = favouritesReducer(initialFavouritesState, {
        type: "ADD_REPO",
        payload: mockRepo,
      });
      expect(result.repos).toHaveLength(1);
      expect(result.repos[0]).toEqual(mockRepo);
    });

    test("does not add duplicate repo", () => {
      const stateWithRepo = {
        ...initialFavouritesState,
        repos: [mockRepo],
      };
      const result = favouritesReducer(stateWithRepo, {
        type: "ADD_REPO",
        payload: mockRepo,
      });
      expect(result.repos).toHaveLength(1);
    });

    test("does not affect stories", () => {
      const stateWithStory = {
        ...initialFavouritesState,
        stories: [mockStory],
      };
      const result = favouritesReducer(stateWithStory, {
        type: "ADD_REPO",
        payload: mockRepo,
      });
      expect(result.stories).toHaveLength(1);
    });
  });

  describe("REMOVE_REPO", () => {
    test("removes a repo by id", () => {
      const stateWithRepos = {
        ...initialFavouritesState,
        repos: [mockRepo, mockRepo2],
      };
      const result = favouritesReducer(stateWithRepos, {
        type: "REMOVE_REPO",
        payload: 1,
      });
      expect(result.repos).toHaveLength(1);
      expect(result.repos[0].id).toBe(2);
    });

    test("returns same state if repo not found", () => {
      const result = favouritesReducer(initialFavouritesState, {
        type: "REMOVE_REPO",
        payload: 999,
      });
      expect(result.repos).toHaveLength(0);
    });
  });

  describe("ADD_STORY", () => {
    test("adds a story to empty state", () => {
      const result = favouritesReducer(initialFavouritesState, {
        type: "ADD_STORY",
        payload: mockStory,
      });
      expect(result.stories).toHaveLength(1);
      expect(result.stories[0]).toEqual(mockStory);
    });

    test("does not add duplicate story", () => {
      const stateWithStory = {
        ...initialFavouritesState,
        stories: [mockStory],
      };
      const result = favouritesReducer(stateWithStory, {
        type: "ADD_STORY",
        payload: mockStory,
      });
      expect(result.stories).toHaveLength(1);
    });
  });

  describe("REMOVE_STORY", () => {
    test("removes a story by id", () => {
      const stateWithStories = {
        ...initialFavouritesState,
        stories: [mockStory, mockStory2],
      };
      const result = favouritesReducer(stateWithStories, {
        type: "REMOVE_STORY",
        payload: 42,
      });
      expect(result.stories).toHaveLength(1);
      expect(result.stories[0].id).toBe(43);
    });
  });

  describe("CLEAR_ALL", () => {
    test("clears all repos and stories", () => {
      const stateWithData = {
        repos: [mockRepo],
        stories: [mockStory],
      };
      const result = favouritesReducer(stateWithData, { type: "CLEAR_ALL" });
      expect(result.repos).toHaveLength(0);
      expect(result.stories).toHaveLength(0);
    });
  });

  describe("default", () => {
    test("returns current state for unknown action", () => {
      const unknownAction = { type: "UNKNOWN" } as unknown as FavouritesAction;
      const result = favouritesReducer(initialFavouritesState, {
        ...unknownAction,
      });
      expect(result).toEqual(initialFavouritesState);
    });
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// Provider tests
// ─────────────────────────────────────────────────────────────────────────────

describe("FavouritesProvider", () => {
  describe("initial state", () => {
    test("starts with empty repos and stories", () => {
      render(
        <FavouritesProvider>
          <TestConsumer />
        </FavouritesProvider>,
      );
      expect(screen.getByTestId("repo-count")).toHaveTextContent("0");
      expect(screen.getByTestId("story-count")).toHaveTextContent("0");
    });

    test("reads initial favourites from localStorage", () => {
      localStorage.setItem(
        "orbit-favourites",
        JSON.stringify({ repos: [mockRepo], stories: [mockStory] }),
      );

      render(
        <FavouritesProvider>
          <TestConsumer />
        </FavouritesProvider>,
      );

      expect(screen.getByTestId("repo-count")).toHaveTextContent("1");
      expect(screen.getByTestId("story-count")).toHaveTextContent("1");
    });

    test("falls back to empty state when localStorage data is invalid", () => {
      localStorage.setItem("orbit-favourites", "{not-valid-json}");

      render(
        <FavouritesProvider>
          <TestConsumer />
        </FavouritesProvider>,
      );

      expect(screen.getByTestId("repo-count")).toHaveTextContent("0");
      expect(screen.getByTestId("story-count")).toHaveTextContent("0");
    });
  });

  describe("addRepo", () => {
    test("adds a repo to favourites", async () => {
      const user = userEvent.setup();
      render(
        <FavouritesProvider>
          <TestConsumer />
        </FavouritesProvider>,
      );
      await user.click(screen.getByRole("button", { name: /add repo/i }));
      expect(screen.getByTestId("repo-count")).toHaveTextContent("1");
    });

    test("isFavouriteRepo returns true after adding", async () => {
      const user = userEvent.setup();
      render(
        <FavouritesProvider>
          <TestConsumer />
        </FavouritesProvider>,
      );
      await user.click(screen.getByRole("button", { name: /add repo/i }));
      expect(screen.getByTestId("is-fav-repo")).toHaveTextContent("true");
    });

    test("saves favourites to localStorage when state changes", async () => {
      const user = userEvent.setup();
      render(
        <FavouritesProvider>
          <TestConsumer />
        </FavouritesProvider>,
      );

      await user.click(screen.getByRole("button", { name: /add repo/i }));

      const saved = localStorage.getItem("orbit-favourites");
      expect(saved).not.toBeNull();
      expect(saved).toContain("\"repos\"");
      expect(saved).toContain("\"stories\"");
    });
  });

  describe("removeRepo", () => {
    test("removes a repo from favourites", async () => {
      const user = userEvent.setup();
      render(
        <FavouritesProvider>
          <TestConsumer />
        </FavouritesProvider>,
      );
      await user.click(screen.getByRole("button", { name: /add repo/i }));
      await user.click(screen.getByRole("button", { name: /remove repo/i }));
      expect(screen.getByTestId("repo-count")).toHaveTextContent("0");
    });

    test("isFavouriteRepo returns false after removing", async () => {
      const user = userEvent.setup();
      render(
        <FavouritesProvider>
          <TestConsumer />
        </FavouritesProvider>,
      );
      await user.click(screen.getByRole("button", { name: /add repo/i }));
      await user.click(screen.getByRole("button", { name: /remove repo/i }));
      expect(screen.getByTestId("is-fav-repo")).toHaveTextContent("false");
    });
  });

  describe("addStory", () => {
    test("adds a story to favourites", async () => {
      const user = userEvent.setup();
      render(
        <FavouritesProvider>
          <TestConsumer />
        </FavouritesProvider>,
      );
      await user.click(screen.getByRole("button", { name: /add story/i }));
      expect(screen.getByTestId("story-count")).toHaveTextContent("1");
    });

    test("isFavouriteStory returns true after adding", async () => {
      const user = userEvent.setup();
      render(
        <FavouritesProvider>
          <TestConsumer />
        </FavouritesProvider>,
      );
      await user.click(screen.getByRole("button", { name: /add story/i }));
      expect(screen.getByTestId("is-fav-story")).toHaveTextContent("true");
    });
  });

  describe("removeStory", () => {
    test("removes a story from favourites", async () => {
      const user = userEvent.setup();
      render(
        <FavouritesProvider>
          <TestConsumer />
        </FavouritesProvider>,
      );
      await user.click(screen.getByRole("button", { name: /add story/i }));
      await user.click(screen.getByRole("button", { name: /remove story/i }));
      expect(screen.getByTestId("story-count")).toHaveTextContent("0");
    });
  });

  describe("clearAll", () => {
    test("clears all repos and stories", async () => {
      const user = userEvent.setup();
      render(
        <FavouritesProvider>
          <TestConsumer />
        </FavouritesProvider>,
      );
      await user.click(screen.getByRole("button", { name: /add repo/i }));
      await user.click(screen.getByRole("button", { name: /add story/i }));
      await user.click(screen.getByRole("button", { name: /clear all/i }));
      expect(screen.getByTestId("repo-count")).toHaveTextContent("0");
      expect(screen.getByTestId("story-count")).toHaveTextContent("0");
    });
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// useFavourites hook
// ─────────────────────────────────────────────────────────────────────────────

describe("useFavourites", () => {
  test("throws error when used outside FavouritesProvider", () => {
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    expect(() => render(<TestConsumer />)).toThrow(
      "useFavourites must be used within a FavouritesProvider",
    );

    consoleSpy.mockRestore();
  });
});
