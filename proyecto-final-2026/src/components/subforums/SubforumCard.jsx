import { getSubforumDotColor } from '../ui/ForumIcons'
import { formatDateTime, formatRelativeTime } from '../../utils/formatDate'

export default function SubforumCard({ subforum, onSelect }) {
  return (
    <article
      className="subforum-card"
      onClick={() => onSelect(subforum.name)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onSelect(subforum.name)
        }
      }}
    >
      <div className="subforum-card-inner">
        <div className="subforum-card-top">
          <div className="subforum-identity">
            <div>
              <h3 className="subforum-title subforum-title-with-dot">
                <span
                  className="notion-sticker-dot"
                  style={{ backgroundColor: getSubforumDotColor(subforum.name) }}
                  aria-hidden="true"
                />
                <span>{subforum.name}</span>
              </h3>
              <span
                className="subforum-activity"
                title={`Última actividad: ${formatDateTime(subforum.lastActivityAt)}`}
              >
                Activo {formatRelativeTime(subforum.lastActivityAt)}
              </span>
            </div>
          </div>
          <div className="subforum-stats-pill">
            <strong>{subforum.postCount}</strong>
            <span>{subforum.postCount === 1 ? 'post' : 'posts'}</span>
          </div>
        </div>

        <p className="subforum-description">{subforum.description}</p>

        <div className="subforum-card-footer">
          <span className="text-muted">Creado {formatDateTime(subforum.createdAt)}</span>
          <span className="subforum-enter-link">Abrir subforo →</span>
        </div>
      </div>
    </article>
  )
}
