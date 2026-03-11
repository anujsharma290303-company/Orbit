import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { getItemsById } from '../../../api/hackerNews'
import { Skeleton } from '../../generic/Skeleton/Skeleton'
import styles from './CommentTree.module.css'


type CommentTreeProps = {
  id: number
  depth?: number
}

function formatTime(unixTime: number): string {
  return new Date(unixTime * 1000).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

function replyLabel(count: number): string {
  return count === 1 ? '1 reply' : `${count} replies`
}

export function CommentTree({ id, depth = 0 }: CommentTreeProps) {

  const [isExpanded, setIsExpanded] = useState(false)

  const { data: comment, isLoading, isError } = useQuery({
    queryKey: ['comment', id],
    queryFn: () => getItemsById(id),
  })

  if (isLoading) {
    return (
      <div data-testid="comment-skeleton">
        <Skeleton width="100%" height={16} />
        <Skeleton width="80%" height={16} />
      </div>
    )
  }

  if (isError || !comment) {
    return (
      <div data-testid="comment-error">
        Failed to load comment
      </div>
    )
  }

  const hasKids = comment.kids && comment.kids.length > 0

  return (
    <div
      className={styles.comment}
      style={{ marginLeft: `${depth * 16}px` }}
    >


      <div className={styles.header}>
        <span className={styles.author}>{comment.by}</span>
        <span className={styles.time}>{formatTime(comment.time)}</span>
      </div>


      <div
        className={styles.text}
        dangerouslySetInnerHTML={{ __html: comment.text ?? '' }}
      />


      {hasKids && (
        <button
          className={styles.toggleButton}
          onClick={() => setIsExpanded((prev) => !prev)}
        >
          {isExpanded
            ? `Hide ${replyLabel(comment.kids!.length)}`
            : replyLabel(comment.kids!.length)
          }
        </button>
      )}

      {hasKids && isExpanded && (
        <div className={styles.children}>
          {comment.kids!.map((kidId) => (
            <CommentTree
              key={kidId}
              id={kidId}
              depth={depth + 1}
            />
          ))}
        </div>
      )}

    </div>
  )
}