import { useEffect, useMemo, useRef, useState, type TouchEvent } from "react";
import { useQueries, useQueryClient } from "@tanstack/react-query";
import {
  getItemsById,
  getStoriesByType,
  type HNFeedType,
} from "../../api/hackerNews";
import { StoryItem } from "../../components/features/StoryItem/StoryItem";
import { Skeleton } from "../../components/generic/Skeleton/Skeleton";
import type { HNItem } from "../../types/hacker";
import { CommentTree } from "../../components/features/CommentTree/CommentTree";
import styles from "./HackerNewsPage.module.css";
import { useTypedQuery } from "../../hooks/useTypedQuery";

const TOP_STORIES_LIMIT = 30;
const REFRESH_MS = 2 * 60 * 1000;
const INITIAL_SKELETON_COUNT = 8;
const PULL_THRESHOLD = 70;

const FEED_TABS: Array<{ label: string; value: HNFeedType }> = [
  { label: "Top", value: "top" },
  { label: "New", value: "new" },
  { label: "Best", value: "best" },
  { label: "Ask HN", value: "ask" },
  { label: "Show HN", value: "show" },
];

type StoryQueryResult = {
  story: HNItem | undefined;
  isPending: boolean;
  isError: boolean;
};

function mapStoryQueries(
  queries: Array<{ data: HNItem | undefined; isPending: boolean; isError: boolean }>,
): StoryQueryResult[] {
  return queries.map((query) => ({
    story: query.data,
    isPending: query.isPending,
    isError: query.isError,
  }));
}

export function HackerNewsPage() {
  const queryClient = useQueryClient();
  const [activeFeed, setActiveFeed] = useState<HNFeedType>("top");
  const [expandedStories, setExpandedStories] = useState<Record<number, boolean>>({});
  const [newStoriesCount, setNewStoriesCount] = useState(0);
  const [pullDistance, setPullDistance] = useState(0);
  const previousIdsRef = useRef<number[]>([]);
  const touchStartYRef = useRef<number | null>(null);

  const feedResult = useTypedQuery(
    ["hn", activeFeed, "stories"],
    () => getStoriesByType(activeFeed),
    {
      staleTime: REFRESH_MS,
      refetchInterval: REFRESH_MS,
    },
  );

  const storyIds =
    feedResult.status === "success"
      ? feedResult.data.slice(0, TOP_STORIES_LIMIT)
      : [];
  const isTopStoriesPending = feedResult.status === "loading";
  const isTopStoriesError = feedResult.status === "error";

  useEffect(() => {
    if (storyIds.length === 0) {
      return;
    }

    const previousIds = previousIdsRef.current;
    if (previousIds.length > 0) {
      const knownIds = new Set(previousIds);
      const unseenCount = storyIds.filter((id) => !knownIds.has(id)).length;
      if (unseenCount > 0) {
        setNewStoriesCount(unseenCount);
      }
    }

    previousIdsRef.current = storyIds;
  }, [storyIds]);

  const storyQueries = useQueries({
    queries: storyIds.map((id) => ({
      queryKey: ["hn", "item", id],
      queryFn: () => getItemsById(id),
      staleTime: REFRESH_MS,
      enabled: Boolean(storyIds?.length),
    })),
  });

  const normalizedQueries = useMemo(
    () => mapStoryQueries(storyQueries),
    [storyQueries],
  );

  const stories = normalizedQueries
    .map((query) => query.story)
    .filter((story): story is HNItem => Boolean(story));

  const pendingCount = normalizedQueries.filter((query) => query.isPending).length;
  const hasStoryError = normalizedQueries.some((query) => query.isError);

  function toggleComments(storyId: number) {
    setExpandedStories((previous) => ({
      ...previous,
      [storyId]: !previous[storyId],
    }));
  }

  function applyNewStories() {
    setNewStoriesCount(0);
    void queryClient.refetchQueries({
      queryKey: ["hn", activeFeed, "stories"],
      exact: true,
    });
  }

  function handleTouchStart(event: TouchEvent<HTMLElement>) {
    if (event.currentTarget.scrollTop > 0) {
      return;
    }
    touchStartYRef.current = event.touches[0]?.clientY ?? null;
  }

  function handleTouchMove(event: TouchEvent<HTMLElement>) {
    if (touchStartYRef.current === null) {
      return;
    }
    const currentY = event.touches[0]?.clientY ?? touchStartYRef.current;
    const delta = currentY - touchStartYRef.current;
    if (delta > 0) {
      setPullDistance(Math.min(delta, 110));
    }
  }

  function handleTouchEnd() {
    if (pullDistance >= PULL_THRESHOLD) {
      void queryClient.refetchQueries({
        queryKey: ["hn", activeFeed, "stories"],
        exact: true,
      });
    }
    touchStartYRef.current = null;
    setPullDistance(0);
  }

  if (isTopStoriesError || (hasStoryError && stories.length === 0)) {
    return (
      <section className={styles.container}>
        <p role="alert" className={styles.error}>
          Failed to load Hacker News stories.
        </p>
      </section>
    );
  }

  const showInitialLoading = isTopStoriesPending && !storyIds.length;
  const skeletonCount = showInitialLoading ? INITIAL_SKELETON_COUNT : pendingCount;

  return (
    <section className={styles.container}>
      <h1 className={styles.title}>Top Hacker News Stories</h1>
      <div className={styles.tabs} role="tablist" aria-label="Hacker News feeds">
        {FEED_TABS.map((tab) => (
          <button
            key={tab.value}
            role="tab"
            aria-selected={activeFeed === tab.value}
            className={`${styles.tab} ${activeFeed === tab.value ? styles.activeTab : ""}`}
            onClick={() => {
              setActiveFeed(tab.value);
              setExpandedStories({});
              setNewStoriesCount(0);
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {newStoriesCount > 0 && (
        <button className={styles.newStoriesBanner} onClick={applyNewStories}>
          {newStoriesCount} new stories
        </button>
      )}

      <div
        className={styles.storyList}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        {pullDistance > 0 && (
          <div className={styles.pullIndicator}>
            {pullDistance >= PULL_THRESHOLD ? "Release to refresh" : "Pull to refresh"}
          </div>
        )}

        {stories.map((story, index) => (
          <article key={story.id} className={styles.storyBlock}>
            <div className={styles.rank}>#{index + 1}</div>
            <StoryItem story={story} titleLinkTo={`/hn/${story.id}`} />
            {(story.kids?.length ?? 0) > 0 && (
              <button
                className={styles.commentToggle}
                onClick={() => toggleComments(story.id)}
                aria-expanded={Boolean(expandedStories[story.id])}
              >
                {expandedStories[story.id] ? "Hide comments" : `View comments (${story.kids?.length ?? 0})`}
              </button>
            )}

            {expandedStories[story.id] && (
              <div className={styles.commentTree}>
                {(story.kids ?? []).slice(0, 10).map((commentId) => (
                  <CommentTree key={commentId} id={commentId} />
                ))}
              </div>
            )}
          </article>
        ))}

        {Array.from({ length: skeletonCount }).map((_, index) => (
          <div
            key={`story-skeleton-${index}`}
            className={styles.skeletonRow}
            data-testid="story-skeleton"
          >
            <Skeleton width="100%" height={84} borderRadius="var(--radius-md)" />
          </div>
        ))}
      </div>
    </section>
  );
};
