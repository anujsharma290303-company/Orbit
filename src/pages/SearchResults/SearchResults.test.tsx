import { describe, it, expect, vi, beforeEach } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { FavouritesProvider } from "../../contexts/favourites/FavouritesProvider";
import SearchResultsPage from "./SearchResults";
import type { GitHubRepo, GitHubUser } from "../../types/github";
import { searchRepositories, searchUsers } from "../../api/github";

vi.mock("../../api/github", () => ({
  searchRepositories: vi.fn(),
  searchUsers: vi.fn(),
}));

const mockedSearchRepositories = vi.mocked(searchRepositories);
const mockedSearchUsers = vi.mocked(searchUsers);

function createRepo(overrides: Partial<GitHubRepo> = {}): GitHubRepo {
  return {
    id: 1,
    name: "alpha",
    full_name: "org/alpha",
    description: "alpha repo",
    html_url: "https://github.com/org/alpha",
    stargazers_count: 200,
    forks_count: 50,
    language: "TypeScript",
    license: { name: "MIT License", spdx_id: "MIT" },
    owner: {
      login: "org",
      avatar_url: "https://example.com/avatar.png",
      html_url: "https://github.com/org",
    },
    updated_at: new Date().toISOString(),
    topics: [],
    open_issues_count: 5,
    ...overrides,
  };
}

function createUser(overrides: Partial<GitHubUser> = {}): GitHubUser {
  return {
    id: 11,
    login: "octocat",
    avatar_url: "https://example.com/u.png",
    html_url: "https://github.com/octocat",
    type: "User",
    ...overrides,
  };
}

function renderSearchResults(path = "/search?q=react&scope=repos") {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        staleTime: 0,
      },
    },
  });

  return render(
    <MemoryRouter initialEntries={[path]}>
      <QueryClientProvider client={queryClient}>
        <FavouritesProvider>
          <SearchResultsPage />
        </FavouritesProvider>
      </QueryClientProvider>
    </MemoryRouter>,
  );
}

function createDeferred<T>() {
  let resolveFn: (value: T) => void = () => {};
  const promise = new Promise<T>((resolve) => {
    resolveFn = resolve;
  });

  return {
    promise,
    resolve: resolveFn,
  };
}

let intersectionCallback: IntersectionObserverCallback | null = null;

class IntersectionObserverMock {
  constructor(callback: IntersectionObserverCallback) {
    intersectionCallback = callback;
  }

  observe = vi.fn();
  unobserve = vi.fn();
  disconnect = vi.fn();
}

Object.defineProperty(window, "IntersectionObserver", {
  writable: true,
  value: IntersectionObserverMock,
});

function triggerIntersection() {
  if (!intersectionCallback) {
    return;
  }

  intersectionCallback(
    [{ isIntersecting: true } as IntersectionObserverEntry],
    {} as IntersectionObserver,
  );
}

describe("SearchResultsPage", () => {
  beforeEach(() => {
    mockedSearchRepositories.mockReset();
    mockedSearchUsers.mockReset();
    intersectionCallback = null;
  });

  it("loading state shows skeleton while fetching", async () => {
    const deferred = createDeferred<GitHubRepo[]>();
    mockedSearchRepositories.mockReturnValueOnce(deferred.promise);

    renderSearchResults();

    expect(screen.getAllByRole("presentation", { hidden: true }).length).toBeGreaterThan(0);

    deferred.resolve([createRepo()]);
    await waitFor(() => {
      expect(screen.getByRole("link", { name: "alpha" })).toBeInTheDocument();
    });
  });

  it("rendering shows results after loading", async () => {
    mockedSearchRepositories.mockResolvedValueOnce([
      createRepo({ id: 1, name: "alpha", stargazers_count: 100 }),
      createRepo({ id: 2, name: "beta", stargazers_count: 300 }),
    ]);

    renderSearchResults();

    expect(await screen.findByRole("link", { name: "beta" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "alpha" })).toBeInTheDocument();
  });

  it("error state shows error message when fetch fails", async () => {
    mockedSearchRepositories.mockRejectedValue(new Error("network"));

    renderSearchResults();

    expect(await screen.findByRole("alert")).toHaveTextContent(
      /failed to load search results/i,
    );
  });

  it("empty state shows no results message", async () => {
    mockedSearchRepositories.mockResolvedValueOnce([]);

    renderSearchResults();

    expect(await screen.findByText(/no results found/i)).toBeInTheDocument();
  });

  it("filtering by language and minimum stars works", async () => {
    const user = userEvent.setup();

    mockedSearchRepositories.mockResolvedValueOnce([
      createRepo({ id: 1, name: "ts-strong", language: "TypeScript", stargazers_count: 500 }),
      createRepo({ id: 2, name: "js-low", language: "JavaScript", stargazers_count: 30 }),
    ]);

    renderSearchResults();

    await screen.findByRole("link", { name: "ts-strong" });

    await user.type(screen.getByPlaceholderText(/typeScript/i), "TypeScript");

    const sliders = screen.getAllByRole("slider");
    fireEvent.change(sliders[0], { target: { value: 300 } });

    expect(screen.getByRole("link", { name: "ts-strong" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "js-low" })).not.toBeInTheDocument();
  });

  it("sorting by stars and forks works", async () => {
    const user = userEvent.setup();

    mockedSearchRepositories.mockResolvedValueOnce([
      createRepo({ id: 1, name: "alpha", stargazers_count: 100, forks_count: 200 }),
      createRepo({ id: 2, name: "beta", stargazers_count: 300, forks_count: 10 }),
    ]);

    renderSearchResults();

    await screen.findByRole("link", { name: "beta" });

    const sortSelect = screen.getByRole("combobox", { name: /sort results/i });
    await user.selectOptions(sortSelect, "forks");

    const links = screen.getAllByRole("link").map((link) => link.textContent);
    expect(links.indexOf("alpha")).toBeLessThan(links.indexOf("beta"));

    await user.selectOptions(sortSelect, "stars");
    const linksAfterStars = screen.getAllByRole("link").map((link) => link.textContent);
    expect(linksAfterStars.indexOf("beta")).toBeLessThan(
      linksAfterStars.indexOf("alpha"),
    );
  });

  it("pagination loads more on scroll", async () => {
    const repos = Array.from({ length: 15 }).map((_, index) =>
      createRepo({ id: index + 1, name: `repo-${index + 1}` }),
    );

    mockedSearchRepositories.mockResolvedValue(repos);

    renderSearchResults();

    await screen.findByRole("link", { name: "repo-10" });
    expect(screen.queryByRole("link", { name: "repo-12" })).not.toBeInTheDocument();

    triggerIntersection();

    await waitFor(() => {
      expect(screen.getByRole("link", { name: "repo-12" })).toBeInTheDocument();
    });
  });

  it("uses user search endpoint when scope is users", async () => {
    mockedSearchUsers.mockResolvedValueOnce([
      createUser({ id: 1, login: "alice" }),
      createUser({ id: 2, login: "bob" }),
    ]);

    renderSearchResults("/search?q=dev&scope=users");

    expect(await screen.findByText("alice")).toBeInTheDocument();
    expect(screen.getByText("bob")).toBeInTheDocument();
    expect(mockedSearchRepositories).not.toHaveBeenCalled();
  });
});