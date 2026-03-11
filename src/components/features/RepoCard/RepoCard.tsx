
import { Link } from 'react-router-dom'
import styles from './RepoCard.module.css'
import { useFavourites } from '../../../contexts/favourites/useFavourites'
import type { GitHubRepo } from '../../../types/github'
import { formatRelativeTime } from '../../../utils/formatters'

type RepoCardProps = {
  repo: GitHubRepo
}

function formatCount(count: number): string {
  return count.toLocaleString('en-US')
}

export function RepoCard({ repo }: RepoCardProps) {
  const { isFavouriteRepo, addRepo, removeRepo } = useFavourites()
  const isFavourited = isFavouriteRepo(repo.id)

  function handleFavouriteToggle() {
    if (isFavourited) {
      removeRepo(repo.id)
      return
    }

    addRepo(repo)
  }

  return (
    <article className={styles.container}>
      <button
        type="button"
        className={styles.favouriteButton}
        onClick={handleFavouriteToggle}
        aria-label={isFavourited ? 'Remove from favourites' : 'Add to favourites'}
      >
        {isFavourited ? '♥' : '♡'}
      </button>

      <header className={styles.header}>
        <img
          src={repo.owner.avatar_url}
          alt={repo.owner.login}
          className={styles.avatar}
        />
        <div className={styles.identity}>
          <Link to={`/repo/${repo.owner.login}/${repo.name}`} className={styles.name}>
            {repo.name}
          </Link>
          <p className={styles.owner}>{repo.owner.login}</p>
        </div>
      </header>

      {repo.description && <p className={styles.description}>{repo.description}</p>}

      <div className={styles.stats}>
        <span className={styles.stat}>
          <span className={styles.statIcon} aria-hidden="true">★</span>
          {formatCount(repo.stargazers_count)}
        </span>
        <span className={styles.stat}>
          <span className={styles.statIcon} aria-hidden="true">⑂</span>
          {formatCount(repo.forks_count)}
        </span>
        {repo.language && (
          <span className={styles.language}>
            <span className={styles.languageDot} aria-hidden="true" />
            {repo.language}
          </span>
        )}
      </div>

      <p className={styles.updated}>Updated {formatRelativeTime(repo.updated_at)}</p>
    </article>
  )
}