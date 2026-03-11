import { useNavigate, useParams } from "react-router-dom";
import { getItemsById } from "../../api/hackerNews";
import { CommentTree } from "../../components/features/CommentTree/CommentTree";
import { Skeleton } from "../../components/generic/Skeleton/Skeleton";
import { useTypedQuery } from "../../hooks/useTypedQuery";
import styles from "./StoryDetail.module.css";

function formatRelative(unixTime: number): string {
  const secondsAgo = Math.max(0, Math.floor(Date.now() / 1000) - unixTime);
  const hours = Math.floor(secondsAgo / 3600);
  if (hours < 1) {
    return "just now";
  }
  if (hours < 24) {
    return `${hours}h ago`;
  }
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

const StoryDetail = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const storyId = Number(id);

  const storyResult = useTypedQuery(
    ["hn", "item", storyId],
    () => getItemsById(storyId),
    {
      enabled: Number.isFinite(storyId) && storyId > 0,
      staleTime: 2 * 60 * 1000,
    },
  );

  const story = storyResult.status === "success" ? storyResult.data : null;

  if (storyResult.status === "loading") {
    return (
      <section className={styles.loading}>
        <Skeleton width="30%" height={14} />
        <Skeleton width="80%" height={26} />
        <Skeleton width="100%" height={90} />
      </section>
    );
  }

  if (storyResult.status === "error" || !story) {
    return (
      <p role="alert" className={styles.error}>
        Failed to load story.
      </p>
    );
  }

  return (
    <section className={styles.page}>
      <button type="button" onClick={() => navigate(-1)} className={styles.backButton}>
        ← Back
      </button>

      <header className={styles.header}>
        <h1 className={styles.title}>{story.title ?? "Untitled story"}</h1>
        <p className={styles.meta}>
          {story.score ?? 0} points · {story.by} · {formatRelative(story.time)}
        </p>
        {story.url && (
          <a
            href={story.url}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.link}
          >
            Open original link
          </a>
        )}
      </header>

      <section className={styles.comments}>
        <h2 className={styles.commentsTitle}>Comments</h2>
        {(story.kids?.length ?? 0) === 0 && <p className={styles.empty}>No comments yet.</p>}
        {(story.kids ?? []).map((commentId) => (
          <CommentTree key={commentId} id={commentId} />
        ))}
      </section>
    </section>
  );
};

export default StoryDetail;