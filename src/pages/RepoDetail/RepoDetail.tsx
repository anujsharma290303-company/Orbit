import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  getContributors,
  getIssues,
  getLanguages,
  getReadme,
  getRepo,
  getUser,
} from "../../api/github";
import { getLocationCoordinates, getWeather } from "../../api/weather";
import { getCountry } from "../../api/countries";
import { Skeleton } from "../../components/generic/Skeleton/Skeleton";
import { LanguageBar } from "../../components/features/LanguageBar/LanguageBar";
import { useFavourites } from "../../contexts/favourites/useFavourites";
import styles from "./RepoDetail.module.css";
import { useTypedQuery } from "../../hooks/useTypedQuery";

type RepoTab = "overview" | "activity" | "related";

const LANGUAGE_COLORS = [
  "var(--color-accent)",
  "var(--color-success)",
  "#a855f7",
  "#f97316",
  "#14b8a6",
];

function formatCount(value: number): string {
  return value.toLocaleString("en-US");
}

function parseCountryFromLocation(location: string): string | null {
  const parts = location.split(",").map((value) => value.trim()).filter(Boolean);
  if (parts.length === 0) {
    return null;
  }

  return parts[parts.length - 1];
}

function getSparklineBars(issueCount: number, contributorCount: number): number[] {
  const seed = Math.max(1, Math.min(8, issueCount + contributorCount));
  return [
    28 + seed * 3,
    38 + seed * 2,
    26 + seed * 2,
    48 + seed,
    34 + seed,
    52 + Math.max(1, contributorCount),
    42 + Math.min(12, issueCount),
  ];
}

function RepoDetailLoading() {
  return (
    <section className={styles.loading}>
      <Skeleton width="25%" height={14} />
      <Skeleton width="60%" height={34} />
      <Skeleton width="100%" height={120} />
    </section>
  );
}

const RepoDetail = () => {
  const { owner = "", name = "" } = useParams<{ owner: string; name: string }>();
  const navigate = useNavigate();
  const { isFavouriteRepo, addRepo, removeRepo } = useFavourites();

  const [activeTab, setActiveTab] = useState<RepoTab>("overview");
  const [isHeaderCollapsed, setIsHeaderCollapsed] = useState(false);

  useEffect(() => {
    function handleScroll() {
      setIsHeaderCollapsed(window.scrollY > 60);
    }

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  const repoResult = useTypedQuery(
    ["repo-detail", owner, name],
    () => getRepo(owner, name),
    {
      enabled: Boolean(owner && name),
      staleTime: 5 * 60 * 1000,
    },
  );

  const repo = repoResult.status === "success" ? repoResult.data : null;

  const readmeQuery = useQuery({
    queryKey: ["repo-readme", owner, name],
    queryFn: () => getReadme(owner, name),
    enabled: repoResult.status === "success",
    staleTime: 5 * 60 * 1000,
  });

  const languagesQuery = useQuery({
    queryKey: ["repo-languages", owner, name],
    queryFn: () => getLanguages(owner, name),
    enabled: repoResult.status === "success",
    staleTime: 5 * 60 * 1000,
  });

  const issuesQuery = useQuery({
    queryKey: ["repo-issues", owner, name],
    queryFn: () => getIssues(owner, name),
    enabled: repoResult.status === "success",
    staleTime: 5 * 60 * 1000,
  });

  const contributorsQuery = useQuery({
    queryKey: ["repo-contributors", owner, name],
    queryFn: () => getContributors(owner, name),
    enabled: repoResult.status === "success",
    staleTime: 5 * 60 * 1000,
  });

  const ownerQuery = useQuery({
    queryKey: ["repo-owner", owner],
    queryFn: () => getUser(owner),
    enabled: Boolean(owner),
    staleTime: 5 * 60 * 1000,
  });

  const geocodeQuery = useQuery({
    queryKey: ["repo-owner-location", ownerQuery.data?.location],
    queryFn: () => getLocationCoordinates(ownerQuery.data?.location ?? ""),
    enabled: Boolean(ownerQuery.data?.location),
    staleTime: 5 * 60 * 1000,
  });

  const weatherQuery = useQuery({
    queryKey: [
      "repo-owner-weather",
      geocodeQuery.data?.latitude,
      geocodeQuery.data?.longitude,
    ],
    queryFn: () =>
      getWeather(
        geocodeQuery.data?.latitude ?? 0,
        geocodeQuery.data?.longitude ?? 0,
      ),
    enabled: Boolean(geocodeQuery.data),
    staleTime: 5 * 60 * 1000,
  });

  const ownerCountry = useMemo(() => {
    const location = ownerQuery.data?.location;
    if (!location) {
      return null;
    }

    return geocodeQuery.data?.country ?? parseCountryFromLocation(location);
  }, [ownerQuery.data?.location, geocodeQuery.data?.country]);

  const countryQuery = useQuery({
    queryKey: ["repo-owner-country", ownerCountry],
    queryFn: () => getCountry(ownerCountry ?? ""),
    enabled: Boolean(ownerCountry),
    staleTime: 5 * 60 * 1000,
  });

  const languageSegments = useMemo(() => {
    const languages = languagesQuery.data;
    if (!languages) {
      return [];
    }

    const entries = Object.entries(languages);
    const total = entries.reduce((sum, [, value]) => sum + value, 0);
    if (total === 0) {
      return [];
    }

    return entries
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5)
      .map(([lang, bytes], index) => ({
        name: lang,
        percentage: Math.max(1, Math.round((bytes / total) * 100)),
        color: LANGUAGE_COLORS[index % LANGUAGE_COLORS.length],
      }));
  }, [languagesQuery.data]);

  if (repoResult.status === "loading") {
    return <RepoDetailLoading />;
  }

  if (repoResult.status === "error" || !repo) {
    return (
      <p role="alert" className={styles.error}>
        Failed to load repository details.
      </p>
    );
  }

  const isFavourited = isFavouriteRepo(repo.id);

  const sparklineBars = getSparklineBars(
    issuesQuery.data?.length ?? 0,
    contributorsQuery.data?.length ?? 0,
  );

  function handleBack() {
    window.sessionStorage.setItem("orbit-repo-detail-scroll", String(window.scrollY));
    navigate(-1);
  }

  function handleFavouriteToggle() {
    if (!repo) {
      return;
    }

    if (isFavourited) {
      removeRepo(repo.id);
      return;
    }

    addRepo(repo);
  }

  return (
    <section className={styles.page}>
      <header
        className={`${styles.stickyHeader} ${
          isHeaderCollapsed ? styles.stickyCollapsed : ""
        }`}
        data-collapsed={isHeaderCollapsed}
      >
        <button type="button" onClick={handleBack} className={styles.backButton}>
          ← Back
        </button>
        <p className={styles.headerTitle}>{repo.full_name}</p>
      </header>

      <div className={styles.hero}>
        <div>
          <p className={styles.owner}>{repo.owner.login}</p>
          <h1 className={styles.title}>{repo.name}</h1>
          {repo.description && <p className={styles.description}>{repo.description}</p>}

          {repo.topics.length > 0 && (
            <div className={styles.topics}>
              {repo.topics.map((topic) => (
                <span key={topic} className={styles.topicPill}>
                  {topic}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className={styles.heroMeta}>
          <p>★ {formatCount(repo.stargazers_count)}</p>
          <p>⑂ {formatCount(repo.forks_count)}</p>
          <button
            type="button"
            className={styles.favouriteButton}
            onClick={handleFavouriteToggle}
            aria-label={
              isFavourited ? "Remove from favourites" : "Add to favourites"
            }
          >
            {isFavourited ? "♥" : "♡"}
          </button>
        </div>
      </div>

      <nav className={styles.tabs}>
        <button
          type="button"
          className={`${styles.tabButton} ${activeTab === "overview" ? styles.activeTab : ""}`}
          onClick={() => setActiveTab("overview")}
        >
          Overview
        </button>
        <button
          type="button"
          className={`${styles.tabButton} ${activeTab === "activity" ? styles.activeTab : ""}`}
          onClick={() => setActiveTab("activity")}
        >
          Activity
        </button>
        <button
          type="button"
          className={`${styles.tabButton} ${activeTab === "related" ? styles.activeTab : ""}`}
          onClick={() => setActiveTab("related")}
        >
          Related
        </button>
      </nav>

      {activeTab === "overview" && (
        <div className={styles.panel}>
          <section>
            <h2 className={styles.sectionTitle}>README</h2>
            {readmeQuery.data ? (
              <pre className={styles.readme}>{readmeQuery.data.slice(0, 1200)}</pre>
            ) : (
              <p className={styles.placeholder}>README not available for this repository.</p>
            )}
          </section>

          <section>
            <h2 className={styles.sectionTitle}>Language breakdown</h2>
            {languageSegments.length > 0 ? (
              <LanguageBar languages={languageSegments} />
            ) : (
              <p className={styles.placeholder}>No language data available.</p>
            )}
          </section>

          <section>
            <h2 className={styles.sectionTitle}>Licence</h2>
            <span className={styles.licenceBadge}>{repo.license?.name ?? "No licence"}</span>
          </section>
        </div>
      )}

      {activeTab === "activity" && (
        <div className={styles.panel}>
          <section>
            <h2 className={styles.sectionTitle}>Recent issues</h2>
            {(issuesQuery.data?.length ?? 0) > 0 ? (
              <ul className={styles.issueList}>
                {issuesQuery.data?.map((issue) => (
                  <li key={issue.id}>
                    <a href={issue.html_url} target="_blank" rel="noopener noreferrer">
                      #{issue.number} {issue.title}
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <p className={styles.placeholder}>No recent issues.</p>
            )}
          </section>

          <section>
            <h2 className={styles.sectionTitle}>Contributors</h2>
            <div className={styles.contributors}>
              {contributorsQuery.data?.map((contributor) => (
                <img
                  key={contributor.id}
                  src={contributor.avatar_url}
                  alt={contributor.login}
                  className={styles.contributorAvatar}
                />
              ))}
            </div>
          </section>

          <section>
            <h2 className={styles.sectionTitle}>Commit activity</h2>
            <div className={styles.sparkline}>
              {sparklineBars.map((height, index) => (
                <span
                  key={`${height}-${index}`}
                  className={styles.sparkBar}
                  style={{ height: `${height}%` }}
                />
              ))}
            </div>
          </section>
        </div>
      )}

      {activeTab === "related" && (
        <div className={styles.panel}>
          <section className={styles.card}>
            <h2 className={styles.sectionTitle}>Weather</h2>
            {weatherQuery.data ? (
              <p>
                {weatherQuery.data.temperature}°C · wind {weatherQuery.data.windspeed} km/h
              </p>
            ) : (
              <p className={styles.placeholder}>Weather unavailable for owner location.</p>
            )}
          </section>

          <section className={styles.card}>
            <h2 className={styles.sectionTitle}>Country info</h2>
            {countryQuery.data ? (
              <div>
                <p>{countryQuery.data.name.common}</p>
                <p>Region: {countryQuery.data.region}</p>
                <p>Population: {formatCount(countryQuery.data.population)}</p>
              </div>
            ) : (
              <p className={styles.placeholder}>Country info unavailable.</p>
            )}
          </section>
        </div>
      )}
    </section>
  );
};

export default RepoDetail;