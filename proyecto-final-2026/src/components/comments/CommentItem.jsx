import RichContentRenderer from '../ui/RichContentRenderer'
import { IconReply } from '../ui/ForumIcons'
import { formatDateTime, formatRelativeTime } from '../../utils/formatDate'
import { getSavedAuthor } from '../../utils/storage'

export default function CommentItem({
  comment,
  postAuthor,
  onSelectAuthor,
  onSelectSubforum,
  onReply,
}) {
  const activeAuthor = getSavedAuthor()
  const isCurrentUser =
    Boolean(activeAuthor) &&
    activeAuthor.trim().toLowerCase() !== 'anónimo' &&
    activeAuthor.trim().toLowerCase() !== 'anonimo' &&
    Boolean(comment?.author) &&
    activeAuthor.trim().toLowerCase() === comment.author.trim().toLowerCase()
  const isOriginalPoster =
    Boolean(postAuthor) &&
    Boolean(comment?.author) &&
    postAuthor.trim().toLowerCase() === comment.author.trim().toLowerCase()

  return (
    <div className={`comment-item ${isOriginalPoster ? 'comment-item-op' : ''}`}>
      <div className="comment-header">
        <div className="comment-author-box">
          <button
            type="button"
            className="author-profile-pill"
            onClick={() =>
              onSelectAuthor && comment.author && onSelectAuthor(comment.author)
            }
            title={`Ver publicaciones firmadas por ${comment.author}`}
          >
            <strong className="comment-author">{comment.author}</strong>
            {isOriginalPoster && (
              <span
                className="op-author-badge"
                title="Autor original de esta publicación"
              >
                Autor del hilo
              </span>
            )}
            {isCurrentUser && <span className="author-self-tag">Tú</span>}
          </button>
          <span className="meta-dot">•</span>
          <span className="comment-time" title={formatDateTime(comment.createdAt)}>
            {formatRelativeTime(comment.createdAt)}
          </span>
        </div>

        <div className="comment-header-actions">
          {onReply && comment?.author && (
            <button
              type="button"
              className="comment-reply-btn"
              onClick={() => onReply(comment.author)}
              title={`Responder citando a ${comment.author}`}
            >
              <IconReply size={12} />
              <span>Responder</span>
            </button>
          )}
          <span className="comment-id">
            #{String(comment.id).padStart(3, '0')}
          </span>
        </div>
      </div>
      <div className="comment-content">
        <RichContentRenderer
          content={comment.content}
          onSelectAuthor={onSelectAuthor}
          onSelectSubforum={onSelectSubforum}
        />
      </div>
    </div>
  )
}
