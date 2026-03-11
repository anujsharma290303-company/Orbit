import { useMemo, useRef, useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { useInfiniteQuery } from "@tanstack/react-query";
import { searchRepositories, searchUsers } from "../../api/github";
import { getStoriesByType, getItemsById } from "../../api/hackerNews";
import type { GitHubRepo, GitHubUser } from "../../types/github";
import type { HNItem } from "../../types/hacker";
import { RepoCard } from "../../components/features/RepoCard/RepoCard";
import { StoryItem } from "../../components/features/StoryItem/StoryItem";
import { FilterPanel } from "../../components/generic/FilterPanel/FilterPanel";
import type { FilterConfig } from "../../types/filters";
import { Datalist as DataList } from "../../components/generic/DataList/Datalist";
import { Skeleton } from "../../components/generic/Skeleton/Skeleton";
import styles from "./SearchResults.module.css";

type Scope = "repos" | "users" | "hn";
type RepoSortOption = "stars" | "forks" | "updated";

type RepoFilters = {
  language: string;
  minStars: number;
  dateRange: number;
  hasIssues: boolean;
  licence: string;
};

type SearchPage<T> = {
  items: T[];
  nextPage?: number;
};

const PAGE_SIZE = 10;
const FIVE_MINUTES = 5 * 60 * 1000;
const DEFAULT_REPO_FILTERS: RepoFilters = {
  language: "",
  minStars: 0,
  dateRange: 3650,
  hasIssues: false,
  licence: "",
};

function parseScope(value: string | null): Scope {
  if (value === "users") {
    return "users";
  }

  if (value === "hn") {
    return "hn";
  }

  return "repos";
}

function formatDateRange(days: number): string {
  if (days >= 3650) {
    return "Any time";
  }

  return `Last ${days} days`;
}

function compareRepos(a: GitHubRepo, b: GitHubRepo, sortBy: RepoSortOption) {
  if (sortBy === "stars") {
    return b.stargazers_count - a.stargazers_count;
  }

  if (sortBy === "forks") {
    return b.forks_count - a.forks_count;
  }

  return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime();
}

function filterRepos(repos: GitHubRepo[], filters: RepoFilters): GitHubRepo[] {
  const cutoff = Date.now() - filters.dateRange * 24 * 60 * 60 * 1000;

  return repos.filter((repo) => {
    const languageMatch =
      filters.language.trim() === "" ||
      (repo.language ?? "")
        .toLowerCase()
        .includes(filters.language.trim().toLowerCase());

    const starsMatch = repo.stargazers_count >= filters.minStars;
    const dateMatch =
      filters.dateRange >= 3650 || new Date(repo.updated_at).getTime() >= cutoff;
    const issuesMatch = !filters.hasIssues || repo.open_issues_count > 0;
    const licenceMatch =
      filters.licence === "" || repo.license?.spdx_id === filters.licence;

    return languageMatch && starsMatch && dateMatch && issuesMatch && licenceMatch;
  });
}

function getRepoFilterConfig(repos: GitHubRepo[]): FilterConfig<RepoFilters> {
  const licenceOptions = Array.from(
    new Map(
      repos
        .filter((repo) => repo.license?.spdx_id)
        .map((repo) => [repo.license!.spdx_id, repo.license!.name]),
    ).entries(),
  ).map(([value, label]) => ({ value, label }));

  return {
    language: {
      type: "text",
      label: "Language",
      placeholder: "e.g. TypeScript",
    },
    minStars: {
      type: "range",
      label: "Minimum stars",
      min: 0,
      max: 500000,
    },
    dateRange: {
      type: "range",
      label: "Date range (days)",
      min: 1,
      max: 3650,
    },
    hasIssues: {
      type: "boolean",
      label: "Has issues",
    },
    licence: {
      type: "select",
      label: "Licence type",
      options: licenceOptions,
    },
  };
}

function SearchResultSkeletonRows() {
  return (
    <div className={styles.skeletonList}>
      {Array.from({ length: 5 }).map((_, index) => (
        <div key={index} className={styles.skeletonCard}>
          <div className={styles.skeletonHeader}>
            <Skeleton width={28} height={28} borderRadius="9999px" />
            <Skeleton width="40%" height={16} />
          </div>
          <Skeleton width="90%" height={14} />
          <Skeleton width="65%" height={14} />
          <div className={styles.skeletonStats}>
            <Skeleton width={90} height={14} />
            <Skeleton width={90} height={14} />
            <Skeleton width={90} height={14} />
          </div>
        </div>
      ))}
    </div>
  );
}

export function SearchResultsPage() {
  const [searchParams] = useSearchParams();
  const query = (searchParams.get("q") ?? "").trim();
  const scope = parseScope(searchParams.get("scope"));
  const searchKey = `${scope}:${query}`;

  const [filterState, setFilterState] = useState<{
    key: string;
    values: RepoFilters;
  }>({
    key: searchKey,
    values: DEFAULT_REPO_FILTERS,
  });
  const [sortBy, setSortBy] = useState<RepoSortOption>("stars");
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  const filters =
    filterState.key === searchKey ? filterState.values : DEFAULT_REPO_FILTERS;

  const repoQuery = useInfiniteQuery({
    queryKey: ["search-results", scope, query],
    initialPageParam: 1,
    queryFn: async ({ pageParam }) => {
      const page = Number(pageParam);
      const start = (page - 1) * PAGE_SIZE;
      const end = page * PAGE_SIZE;

      const allRepos = await searchRepositories(query);
      return {
        items: allRepos.slice(start, end),
        nextPage: end < allRepos.length ? page + 1 : undefined,
      } satisfies SearchPage<GitHubRepo>;
    },
    getNextPageParam: (lastPage) => lastPage.nextPage,
    enabled: query.length > 0 && scope === "repos",
    staleTime: FIVE_MINUTES,
    retry: false,
  });

  const userQuery = useInfiniteQuery({
    queryKey: ["search-results", scope, query],
    initialPageParam: 1,
    queryFn: async ({ pageParam }) => {
      const page = Number(pageParam);
      const start = (page - 1) * PAGE_SIZE;
      const end = page * PAGE_SIZE;

      const allUsers = await searchUsers(query);
      return {
        items: allUsers.slice(start, end),
        nextPage: end < allUsers.length ? page + 1 : undefined,
      } satisfies SearchPage<GitHubUser>;
    },
    getNextPageParam: (lastPage) => lastPage.nextPage,
    enabled: query.length > 0 && scope === "users",
    staleTime: FIVE_MINUTES,
    retry: false,
  });

  const hnQuery = useInfiniteQuery({
    queryKey: ["search-results", "hn", query],
    initialPageParam: 1,
    queryFn: async ({ pageParam }) => {
      const page = Number(pageParam);
      const allIds = await getStoriesByType("top");
      const start = (page - 1) * PAGE_SIZE;
      const end = page * PAGE_SIZE;
      const pageIds = allIds.slice(start, end);
      const items = await Promise.all(pageIds.map(getItemsById));
      const filtered = items.filter((item) =>
        item.title?.toLowerCase().includes(query.toLowerCase()),
      );

      return {
        items: filtered,
        nextPage: end < allIds.length ? page + 1 : undefined,
      } satisfies SearchPage<HNItem>;
    },
    getNextPageParam: (lastPage) => lastPage.nextPage,
    enabled: query.length > 0 && scope === "hn",
    staleTime: FIVE_MINUTES,
    retry: false,
  });

  const searchQuery =
    scope === "repos" ? repoQuery : scope === "users" ? userQuery : hnQuery;

  useEffect(() => {
    if (!sentinelRef.current || !searchQuery.hasNextPage) {
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      const firstEntry = entries[0];
      if (firstEntry?.isIntersecting && !searchQuery.isFetchingNextPage) {
        searchQuery.fetchNextPage();
      }
    });

    observer.observe(sentinelRef.current);

    return () => {
      observer.disconnect();
    };
  }, [searchQuery]);

  const repoResults = useMemo(() => {
    return repoQuery.data?.pages.flatMap((page) => page.items) ?? [];
  }, [repoQuery.data]);

  const userResults = useMemo(() => {
    return userQuery.data?.pages.flatMap((page) => page.items) ?? [];
  }, [userQuery.data]);

  const hnResults = useMemo(() => {
    return hnQuery.data?.pages.flatMap((page) => page.items) ?? [];
  }, [hnQuery.data]);

  const repos = useMemo(
    () => (scope === "repos" ? repoResults : []),
    [repoResults, scope],
  );

  const users = useMemo(
    () => (scope === "users" ? userResults : []),
    [userResults, scope],
  );

  const filteredAndSortedRepos = useMemo(() => {
    const filtered = filterRepos(repos, filters);
    return [...filtered].sort((a, b) => compareRepos(a, b, sortBy));
  }, [repos, filters, sortBy]);

  const filterConfig = useMemo(() => getRepoFilterConfig(repos), [repos]);

  function setFilterValue<K extends keyof RepoFilters>(
    key: K,
    value: RepoFilters[K],
  ) {
    setFilterState((previous) => {
      const baseFilters =
        previous.key === searchKey ? previous.values : DEFAULT_REPO_FILTERS;

      return {
        key: searchKey,
        values: {
          ...baseFilters,
          [key]: value,
        },
      };
    });
  }

  if (query.length === 0) {
    return <p className={styles.info}>Enter a search query to see results.</p>;
  }

  if (searchQuery.isPending) {
    return (
      <section className={styles.page}>
        <aside className={styles.sidebar}>
          <FilterPanel
            config={filterConfig}
            values={filters}
            onChange={(key, value) => setFilterValue(key, value as never)}
            onReset={() =>
              setFilterState({ key: searchKey, values: DEFAULT_REPO_FILTERS })
            }
          />
        </aside>
        <div className={styles.results}>
          <SearchResultSkeletonRows />
        </div>
      </section>
    );
  }

  if (searchQuery.isError) {
    return (
      <p role="alert" className={styles.error}>
        Failed to load search results.
      </p>
    );
  }

  const hasNoResults =
    scope === "repos"
      ? filteredAndSortedRepos.length === 0
      : scope === "users"
        ? users.length === 0
        : hnResults.length === 0;

  const resultCount =
    scope === "repos"
      ? filteredAndSortedRepos.length
      : scope === "users"
        ? users.length
        : hnResults.length;

  return (
    <section className={styles.page}>
      <aside className={styles.sidebar}>
        <FilterPanel
          config={filterConfig}
          values={filters}
          onChange={(key, value) => setFilterValue(key, value as never)}
          onReset={() =>
            setFilterState({ key: searchKey, values: DEFAULT_REPO_FILTERS })
          }
        />
      </aside>

      <div className={styles.results}>
        <div className={styles.toolbar}>
          <p className={styles.summary}>
            {resultCount} result{resultCount === 1 ? "" : "s"}
            {scope === "repos" && filters.dateRange ? ` · ${formatDateRange(filters.dateRange)}` : ""}
          </p>

          <label className={styles.sortControl}>
            Sort
            <select
              value={sortBy}
              onChange={(event) => setSortBy(event.target.value as RepoSortOption)}
              aria-label="Sort results"
            >
              <option value="stars">Most starred</option>
              <option value="forks">Most forked</option>
              <option value="updated">Recently updated</option>
            </select>
          </label>
        </div>

        {hasNoResults && (
          <p className={styles.info}>No results found for “{query}”.</p>
        )}

        {!hasNoResults && scope === "repos" && (
          <div className={styles.repoList}>
            {filteredAndSortedRepos.map((repo) => (
              <RepoCard key={repo.id} repo={repo} />
            ))}
          </div>
        )}

        {!hasNoResults && scope === "users" && (
          <DataList
            data={users}
            columns={[
              { key: "login", header: "User" },
              { key: "type", header: "Type" },
              {
                key: "html_url",
                header: "Profile",
                render: (value) => (
                  <a href={String(value)} target="_blank" rel="noopener noreferrer">
                    Open Profile
                  </a>
                ),
              },
            ]}
            keyExtractor={(item) => String(item.id)}
            emptyState="No users found"
          />
        )}

        {!hasNoResults && scope === "hn" && (
          <div className={styles.repoList}>
            {hnResults.map((story) => (
              <StoryItem key={story.id} story={story} />
            ))}
          </div>
        )}

        <div ref={sentinelRef} className={styles.sentinel} data-testid="infinite-sentinel" />

        {searchQuery.isFetchingNextPage && (
          <div className={styles.loadingMore}>
            <Skeleton width="100%" height={16} />
          </div>
        )}
      </div>
    </section>
  );
}

export default SearchResultsPage;