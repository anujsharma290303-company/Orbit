import { useNavigate } from "react-router-dom";
import { useSearchHistory } from "../../contexts/SearchHistory/SearchHistoryContext";
import { useEffect, useRef, useState } from "react";
import styles from "./LandingPage.module.css";
import { SearchBar } from "../../components/generic/SearchBar/SearchBar";
import { useDebounce } from "../../hooks/useDebounce";
import { getTrendingRepositories } from "../../api/github";
import { RepoCard } from "../../components/features/RepoCard/RepoCard";
import { useTypedQuery } from "../../hooks/useTypedQuery";

type Scope = "repos" | "users" | "hn";

const LandingPage = () => {
  const navigate = useNavigate();
  const { searches, addSearch } = useSearchHistory();
  const [scope, setScope] = useState<Scope>("repos");
  const [query, setQuery] = useState("");
  const [pendingSearch, setPendingSearch] = useState<{
    query: string;
    scope: Scope;
  } | null>(null);
  const processedSearchRef = useRef<string | null>(null);
  const debouncedPendingQuery = useDebounce(pendingSearch?.query ?? "", 300);

  const trendingResult = useTypedQuery(
    ["landing", "trending", "repos"],
    getTrendingRepositories,
    { staleTime: 5 * 60 * 1000 },
  );

  useEffect(() => {
    if (!pendingSearch) {
      return;
    }

    if (debouncedPendingQuery !== pendingSearch.query) {
      return;
    }

    const trimmedQuery = debouncedPendingQuery.trim();
    const searchKey = `${pendingSearch.scope}:${trimmedQuery}`;
    if (processedSearchRef.current === searchKey) {
      return;
    }

    if (!trimmedQuery) {
      return;
    }

    processedSearchRef.current = searchKey;
    addSearch(trimmedQuery);
    navigate(
      `/search?q=${encodeURIComponent(trimmedQuery)}&scope=${pendingSearch.scope}`,
    );
  }, [addSearch, debouncedPendingQuery, navigate, pendingSearch]);

  function handleSearch(submittedQuery: string) {
    const trimmedQuery = submittedQuery.trim();
    setQuery(submittedQuery);
    if (!trimmedQuery) {
      processedSearchRef.current = null;
      setPendingSearch(null);
      return;
    }
    processedSearchRef.current = null;
    setPendingSearch({ query: trimmedQuery, scope });
  }

  function handleRecentSearch(term: string) {
    addSearch(term);
    navigate(`/search?q=${encodeURIComponent(term)}&scope=${scope}`);
  }

  return (
    <div className={styles.container}>

      {/* ── Hero ──────────────────────────────────────────────── */}
      <div className={styles.hero}>
        <h1 className={styles.title}>Welcome to Orbit</h1>
        <p className={styles.subtitle}>
          Search GitHub repos and HackerNews stories
        </p>
      </div>

      {/* ── Search ────────────────────────────────────────────── */}
      <div className={styles.searchWrapper}>
        <select
          className={styles.scopeSelector}
          value={scope}
          onChange={(e) => setScope(e.target.value as Scope)}
          aria-label="Search scope"
        >
          <option value="repos">Repos</option>
          <option value="users">Users</option>
          <option value="hn">HN</option>
        </select>
        <SearchBar
          query={query}
          setQuery={setQuery}
          onChange={() => {}}
          onSubmit={handleSearch}
          placeholder={`Search ${scope}...`}
        />
      </div>

      {/* ── Recent searches ───────────────────────────────────── */}
      {searches.length > 0 && (
        <div className={styles.recentSearches}>
          <p className={styles.recentTitle}>Recent searches</p>
          <ul className={styles.recentList}>
           {searches.map((entry) => (
              <li key={entry.term}>
                <button
                  className={styles.recentButton}
                  onClick={() => handleRecentSearch(entry.term)}
                >
                  {entry.term}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <section className={styles.trendingSection}>
        <h2 className={styles.trendingTitle}>Trending repositories</h2>
        {trendingResult.status === "loading" && (
          <p className={styles.trendingInfo}>Loading trending repositories…</p>
        )}
        {trendingResult.status === "error" && (
          <p role="alert" className={styles.trendingInfo}>
            Failed to load trending repositories.
          </p>
        )}
        {trendingResult.status === "success" &&
          trendingResult.data.length === 0 && (
            <p className={styles.trendingInfo}>
              No trending repositories available right now.
            </p>
          )}
        {trendingResult.status === "success" && (
          <div className={styles.trendingList}>
            {trendingResult.data.map((repo, index) => (
              <div
                key={repo.id}
                className={styles.trendingItem}
                style={{ animationDelay: `${index * 70}ms` }}
              >
                <RepoCard repo={repo} />
              </div>
            ))}
          </div>
        )}
      </section>

    </div>
  );
};

export default LandingPage;