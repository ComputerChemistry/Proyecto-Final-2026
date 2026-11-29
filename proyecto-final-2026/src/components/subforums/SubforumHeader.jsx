import {
  getSubforumDotColor,
  IconClock,
  IconEdit,
  IconPlus,
} from '../ui/ForumIcons'
import { formatDateTime, formatRelativeTime } from '../../utils/formatDate'

export default function SubforumHeader({
  subforum,
  onEditDescription,
  onCreatePost,
  onBackHome,
}) {
  if (!subforum) return null

  return (
    <header className="workspace-header-bar subforum-clean-header">
      <div className="workspace-title-block">
        <div className="author-filter-title-row">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={onBackHome}
          >
            ← Inicio
          </button>
          <h1 className="workspace-title subforum-title-with-dot">
            <span
              className="notion-sticker-dot notion-sticker-dot-lg"
              style={{ backgroundColor: getSubforumDotColor(subforum.name) }}
              aria-hidden="true"
            />
            <span>{subforum.name}</span>
          </h1>
        </div>

        <p className="subforum-clean-description">{subforum.description}</p>

        <div className="subforum-clean-meta">
          <span>
            <strong>{subforum.postCount}</strong>{' '}
            {subforum.postCount === 1 ? 'publicación' : 'publicaciones'}
          </span>
          <span aria-hidden="true">•</span>
          <span title={formatDateTime(subforum.lastActivityAt)}>
            Actividad {formatRelativeTime(subforum.lastActivityAt)}
          </span>
          <span aria-hidden="true">•</span>
          <span>
            <IconClock size={12} /> Creado {formatDateTime(subforum.createdAt)}
          </span>
        </div>
      </div>

      <div className="workspace-controls-row">
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={onEditDescription}
          title="Editar descripción del subforo"
        >
          <IconEdit size={14} />
          <span>Editar descripción</span>
        </button>
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={onCreatePost}
          title="Crear nueva publicación en este subforo"
        >
          <IconPlus size={14} />
          <span>Publicar</span>
        </button>
      </div>
    </header>
  )
}
