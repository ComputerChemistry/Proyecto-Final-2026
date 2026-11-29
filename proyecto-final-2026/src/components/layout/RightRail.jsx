import { useState, useEffect } from 'react'
import { SubforumEmblem } from '../ui/ForumIcons'
import { formatDateTime, formatRelativeTime } from '../../utils/formatDate'
import {
  clearRecentlyViewedPosts,
  getRecentlyViewedPosts,
} from '../../utils/storage'

/**
 * Columna Derecha Minimalista estilo Reddit (Right Rail):
 * 1. Información de la comunidad actual (solo cuando estás dentro de r/subforo).
 * 2. Panel único de PUBLICACIONES RECIENTES con miniatura cuadrada a la derecha y opción Limpiar.
 */
export default function RightRail({
  subforums = [],
  recentPosts = [],
  activeSubforumName,
  onSelectSubforum,
  onOpenPostDetail,
}) {
  const [recentlyViewed, setRecentlyViewed] = useState(getRecentlyViewedPosts)

  useEffect(() => {
    const onViewedChange = (e) => {
      setRecentlyViewed(e.detail || getRecentlyViewedPosts())
    }
    window.addEventListener('lcc-recent-viewed-changed', onViewedChange)
    return () =>
      window.removeEventListener('lcc-recent-viewed-changed', onViewedChange)
  }, [])

  const activeSubforum = activeSubforumName
    ? subforums.find((s) => s.name === activeSubforumName)
    : null

  const hasViewedHistory = recentlyViewed.length > 0
  const displayedRecentList = hasViewedHistory
    ? recentlyViewed.slice(0, 7)
    : recentPosts.slice(0, 7)

  return (
    <aside className="right-rail">
      {/* Ficha sobria del subforo activo (solo cuando se navega dentro de un subforo) */}
      {activeSubforum && (
        <div className="rail-card">
          <div className="rail-community-head">
            <SubforumEmblem name={activeSubforum.name} size={36} />
            <div>
              <h3 className="rail-community-title">r/{activeSubforum.name}</h3>
              <span className="text-muted" style={{ fontSize: '0.76rem' }}>
                Creado el {formatDateTime(activeSubforum.createdAt)}
              </span>
            </div>
          </div>

          <p className="rail-community-desc">{activeSubforum.description}</p>

          <div className="rail-kpi-grid">
            <div className="rail-kpi-box">
              <strong>{activeSubforum.postCount}</strong>
              <span>Publicaciones</span>
            </div>
            <div className="rail-kpi-box">
              <strong>{formatRelativeTime(activeSubforum.lastActivityAt)}</strong>
              <span>Última actividad</span>
            </div>
          </div>
        </div>
      )}

      {/* Panel único: PUBLICACIONES RECIENTES estilo Reddit */}
      <div className="rail-card rail-recent-panel">
        <div className="rail-card-header">
          <h4 className="rail-card-title">PUBLICACIONES RECIENTES</h4>
          {hasViewedHistory && (
            <button
              type="button"
              className="btn-link"
              onClick={() => clearRecentlyViewedPosts()}
              title="Limpiar historial reciente"
            >
              Limpiar
            </button>
          )}
        </div>

        {displayedRecentList.length === 0 ? (
          <p className="text-muted" style={{ fontSize: '0.82rem', margin: 0 }}>
            Aún no hay publicaciones recientes.
          </p>
        ) : (
          <div className="reddit-recent-list">
            {displayedRecentList.map((post) => (
              <div
                key={`rail-post-${post.subforum}-${post.id}`}
                className="reddit-recent-item"
                onClick={() =>
                  onOpenPostDetail && onOpenPostDetail(post.subforum, post.id)
                }
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && onOpenPostDetail) {
                    onOpenPostDetail(post.subforum, post.id)
                  }
                }}
              >
                <div className="reddit-recent-info">
                  <div className="reddit-recent-sub">
                    <SubforumEmblem name={post.subforum} size={18} />
                    <button
                      type="button"
                      className="recent-author-inline"
                      onClick={(e) => {
                        e.stopPropagation()
                        if (onSelectSubforum && post.subforum) {
                          onSelectSubforum(post.subforum)
                        }
                      }}
                    >
                      r/{post.subforum}
                    </button>
                    <span>•</span>
                    <span>
                      {formatRelativeTime(post.createdAt || post.viewedAt)}
                    </span>
                  </div>
                  <div className="reddit-recent-title">{post.title}</div>
                  <div className="reddit-recent-counts">
                    {post.likes ?? 0} likes • {post.commentCount ?? 0}{' '}
                    {post.commentCount === 1 ? 'comentario' : 'comentarios'}
                  </div>
                </div>

                {post.imageUrl && (
                  <img
                    src={post.imageUrl}
                    alt=""
                    className="reddit-recent-thumb"
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none'
                    }}
                  />
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </aside>
  )
}
