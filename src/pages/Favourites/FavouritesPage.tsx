import { useState } from "react";
import { useFavourites } from "../../contexts/favourites/useFavourites";
import styles from "./FavouritesPage.module.css";
import { RepoCard } from "../../components/features/RepoCard/RepoCard";
import { StoryItem } from "../../components/features/StoryItem/StoryItem";

type Tab = "repos" | "stories";

const FavouritesPage = () => {
  const { repos, stories, reorderRepos, reorderStories } = useFavourites();
  const [activeTab, setActiveTab] = useState<Tab>("repos");
  const [draggingId, setDraggingId] = useState<number | null>(null);

  function reorderById<T extends { id: number }>(
    items: T[],
    draggedId: number,
    targetId: number,
  ): T[] {
    const draggedIndex = items.findIndex((item) => item.id === draggedId);
    const targetIndex = items.findIndex((item) => item.id === targetId);
    if (draggedIndex < 0 || targetIndex < 0 || draggedIndex === targetIndex) {
      return items;
    }

    const updated = [...items];
    const [dragged] = updated.splice(draggedIndex, 1);
    if (!dragged) {
      return items;
    }
    updated.splice(targetIndex, 0, dragged);
    return updated;
  }

  function handleExport() {
    const data = {
      repos,
      stories,
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });
    const url = window.URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "orbit-favourites.json";
    anchor.click();
    window.URL.revokeObjectURL(url);
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}>Favourites</h1>
        <button className={styles.exportButton} onClick={handleExport}>
          Export JSON
        </button>
      </div>

      <div className={styles.tabs}>
        <button
          className={`${styles.tab} ${activeTab === "repos" ? styles.activeTab : ""}`}
          data-active={activeTab === "repos"}
          onClick={() => setActiveTab("repos")}
        >
          Repos
        </button>
        <button
          className={`${styles.tab} ${activeTab === "stories" ? styles.activeTab : ""}`}
          data-active={activeTab === "stories"}
          onClick={() => setActiveTab("stories")}
        >
          Stories
        </button>
      </div>

      <div className={styles.content}>
        {activeTab === "repos" &&
          (repos.length === 0 ? (
            <p className={styles.emptyState}>No favourite repos yet</p>
          ) : (
            repos.map((repo) => (
              <div
                key={repo.id}
                className={`${styles.draggableItem} ${draggingId === repo.id ? styles.dragging : ""}`}
                draggable
                onDragStart={() => setDraggingId(repo.id)}
                onDragOver={(event) => event.preventDefault()}
                onDrop={() => {
                  if (draggingId === null) {
                    return;
                  }
                  reorderRepos(reorderById(repos, draggingId, repo.id));
                  setDraggingId(null);
                }}
                onDragEnd={() => setDraggingId(null)}
              >
                <RepoCard repo={repo} />
              </div>
            ))
          ))}
        {activeTab === "stories" &&
          (stories.length === 0 ? (
            <p className={styles.emptyState}>No favourite stories yet</p>
          ) : (
            stories.map((story) => (
              <div
                key={story.id}
                className={`${styles.draggableItem} ${draggingId === story.id ? styles.dragging : ""}`}
                draggable
                onDragStart={() => setDraggingId(story.id)}
                onDragOver={(event) => event.preventDefault()}
                onDrop={() => {
                  if (draggingId === null) {
                    return;
                  }
                  reorderStories(reorderById(stories, draggingId, story.id));
                  setDraggingId(null);
                }}
                onDragEnd={() => setDraggingId(null)}
              >
                <StoryItem story={story} />
              </div>
            ))
          ))}
      </div>
    </div>
  );
};

export default FavouritesPage;