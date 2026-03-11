import styles from "./StoryItem.module.css";
import { Link } from "react-router-dom";
import { useFavourites } from "../../../contexts/favourites/useFavourites";
import type { HNItem } from "../../../types/hacker";

type StoryItemProps = {
  story: HNItem;
  titleLinkTo?: string;
};

function formatTime(unixTime: number): string {
  return new Date(unixTime * 1000).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function commentLabel(count: number): string {
  return count === 1 ? "1 comment" : `${count} comments`;
}

export function StoryItem({ story, titleLinkTo }: StoryItemProps) {
  const { isFavouriteStory, addStory, removeStory } = useFavourites();

  const isFavourited = isFavouriteStory(story.id);

  function handleFavouriteToggle() {
    if (isFavourited) {
      removeStory(story.id);
    } else {
      addStory(story);
    }
  }

  return (
    <div className={styles.container}>
      <div className={styles.score}>
        <span>{story.score}</span>
      </div>

      <div className={styles.content}>
        {titleLinkTo ? (
          <Link to={titleLinkTo} className={styles.title}>
            {story.title}
          </Link>
        ) : (
          <a
            href={story.url}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.title}
          >
            {story.title}
          </a>
        )}

        <div className={styles.meta}>
          <span className={styles.author}>{story.by}</span>
          <span className={styles.separator}>·</span>
          <span className={styles.time}>{formatTime(story.time)}</span>
          <span className={styles.separator}>·</span>
          <span className={styles.comments}>
            {commentLabel(story.descendants ?? 0)}
          </span>
        </div>
      </div>
      <button
        className={styles.favouriteButton}
        onClick={handleFavouriteToggle}
        aria-label={
          isFavourited ? "Remove from favourites" : "Add to favourites"
        }
      >
        {isFavourited ? "♥" : "♡"}
      </button>
    </div>
  );
}
