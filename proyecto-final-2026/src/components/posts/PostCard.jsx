import { useState, useEffect, useRef } from 'react'
import ReactionButtons from './ReactionButtons'
import RichContentRenderer from '../ui/RichContentRenderer'
import {
  getSubforumDotColor,
  IconBookmark,
  IconCheck,
  IconCode,
  IconComment,
  IconEdit,
  IconFlame,
  IconImage,
  IconQuestion,
  IconShare,
  IconTrash,
} from '../ui/ForumIcons'
import { formatDateTime, formatRelativeTime } from '../../utils/formatDate'
import {
  addRecentlyViewedPost,
  getSavedAuthor,
  isPostBookmarked,
  togglePostBookmark,
} from '../../utils/storage'

export const FLAIR_FILTER_OPTIONS = [
  { id: 'all', label: 'Todos' },
  { id: 'media', label: 'Multimedia' },
  { id: 'tech', label: 'Código' },
  { id: 'question', label: 'Preguntas' },
  { id: 'hot', label: 'Populares' },
]

function formatCleanUrlHost(url = '') {
  try {
    const parsed = new URL(url)
    return parsed.hostname.replace(/^www\./, '') || 'enlace externo'
  } catch {
    return 'enlace externo'
  }
}

export function extractPostMediaUrl(post) {
  if (!post) return null
  const direct = (post.imageUrl || '').trim()
  if (direct) return direct
  const text = post.content || ''
  const match = text.match(
    /\bhttps?:\/\/[^\s<>"')]+\.(?:png|jpe?g|gif|webp|avif|svg)(?:\?[^\s<>"')]*)?/i,
  )
  return match ? match[0] : null
}

export function computePostFlairs(post) {
  if (!post) return []
  const flairs = []
  const titleAndContent = `${post.title || ''} ${post.content || ''}`
  if (/[¿?]/.test(post.title || '')) {
    flairs.push({ id: 'question', label: 'Pregunta', variant: 'flair-slate' })
  }
  if (extractPostMediaUrl(post)) {
    flairs.push({ id: 'media', label: 'Multimedia', variant: 'flair-slate' })
  }
  if (
    /```|\b(react|vite|api|backend|frontend|js|javascript|css|html|codigo|código|bug)\b/i.test(
      titleAndContent,
    )
  ) {
    flairs.push({ id: 'tech', label: 'Código', variant: 'flair-slate' })
  }
  if ((post.likes || 0) >= 2 || (post.commentCount || 0) >= 1) {
    flairs.push({ id: 'hot', label: 'Popular', variant: 'flair-slate' })
  }
  return flairs
}

export function renderFlairIcon(flairId, size = 12) {
  if (flairId === 'question') return <IconQuestion size={size} />
  if (flairId === 'media') return <IconImage size={size} />
  if (flairId === 'tech') return <IconCode size={size} />
  if (flairId === 'hot') return <IconFlame size={size} />
  return <IconComment size={size} />
}

export function postMatchesFlairFilter(post, filterId = 'all') {
  if (!filterId || filterId === 'all') return true
  const flairs = computePostFlairs(post)
  return flairs.some((f) => f.id === filterId)
}

/**
 * Tarjeta de publicación uniforme y original para LCC-chan:
 * 1. Banda superior con etiqueta de subforo, autor, fecha y acciones de edición.
 * 2. Cuerpo siguiendo el orden estricto de la API: 1° title -> 2° content -> 3° imageUrl.
 * 3. Pie dividido con reacciones a la izquierda y utilidades (Guardar, Compartir) a la derecha.
 */
export default function PostCard({
  post,
  onOpenDetail,
  onSelectSubforum,
  onSelectAuthor,
  onLike,
  onDislike,
  onEdit,
  onDelete,
  onBookmarkChanged,
  isDetailView = false,
  layout = 'reddit',
}) {
  const [failedImageUrl, setFailedImageUrl] = useState(null)
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const [saved, setSaved] = useState(() =>
    post ? isPostBookmarked(post.subforum, post.id) : false,
  )
  const [copiedLink, setCopiedLink] = useState(false)
  const [isContentExpanded, setIsContentExpanded] = useState(false)
  const [activeAuthor, setActiveAuthor] = useState(getSavedAuthor)
  const [isScrollVisible, setIsScrollVisible] = useState(false)
  const cardRef = useRef(null)

  useEffect(() => {
    const el = cardRef.current
    if (!el || typeof IntersectionObserver === 'undefined') {
      setIsScrollVisible(true)
      return undefined
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setIsScrollVisible(true)
          observer.disconnect()
        }
      },
      { rootMargin: '40px 0px', threshold: 0.06 },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (post) {
      setSaved(isPostBookmarked(post.subforum, post.id))
    }
    const onBookmarksUpdate = () => {
      if (post) setSaved(isPostBookmarked(post.subforum, post.id))
    }
    const onAuthorUpdate = (e) => setActiveAuthor(e.detail || '')
    window.addEventListener('lcc-bookmarks-changed', onBookmarksUpdate)
    window.addEventListener('lcc-author-changed', onAuthorUpdate)
    return () => {
      window.removeEventListener('lcc-bookmarks-changed', onBookmarksUpdate)
      window.removeEventListener('lcc-author-changed', onAuthorUpdate)
    }
  }, [post])

  useEffect(() => {
    if (!lightboxOpen) return undefined
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setLightboxOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [lightboxOpen])

  if (!post) return null

  const mediaUrl = extractPostMediaUrl(post)
  const imageBroken = Boolean(mediaUrl && failedImageUrl === mediaUrl)
  const wasEdited =
    post.updatedAt && post.createdAt && post.updatedAt !== post.createdAt
  const isCurrentAuthor =
    Boolean(activeAuthor) &&
    activeAuthor.trim().toLowerCase() !== 'anónimo' &&
    activeAuthor.trim().toLowerCase() !== 'anonimo' &&
    Boolean(post.author) &&
    activeAuthor.trim().toLowerCase() === post.author.trim().toLowerCase()

  const handleToggleSave = (e) => {
    e.stopPropagation()
    const result = togglePostBookmark(post)
    setSaved(result.saved)
    if (onBookmarkChanged) onBookmarkChanged(result.saved, post)
  }

  const handleShareLink = (e) => {
    e.stopPropagation()
    const deepUrl = `${window.location.origin}${window.location.pathname}#/r/${encodeURIComponent(
      post.subforum,
    )}/posts/${post.id}`
    navigator.clipboard?.writeText(deepUrl)
    setCopiedLink(true)
    setTimeout(() => setCopiedLink(false), 1800)
  }

  const handleOpenPost = () => {
    if (!isDetailView && onOpenDetail) {
      addRecentlyViewedPost(post)
      onOpenDetail(post.id)
    }
  }

  const rawText = post.content || ''
  const isLongPost =
    !isDetailView && (rawText.length > 460 || rawText.split('\n').length > 8)
  const shouldClamp = isLongPost && !isContentExpanded

  return (
    <>
      <article
        ref={cardRef}
        className={`post-card layout-${layout} ${
          isDetailView ? 'post-card-detail' : ''
        } ${isScrollVisible ? 'post-scroll-visible' : 'post-scroll-hidden'}`}
        onClick={handleOpenPost}
      >
        <div className="post-main-column">
          {/* Cabecera estructurada de la publicación */}
          <div className="post-meta-bar">
            <div className="post-author-info">
              {post.subforum && (
                <button
                  type="button"
                  className="post-subforum-chip"
                  onClick={(e) => {
                    e.stopPropagation()
                    if (onSelectSubforum) onSelectSubforum(post.subforum)
                  }}
                  title={`Ir al subforo #${post.subforum}`}
                >
                  <span
                    className="notion-sticker-dot"
                    style={{ backgroundColor: getSubforumDotColor(post.subforum) }}
                    aria-hidden="true"
                  />
                  <span>{post.subforum}</span>
                </button>
              )}

              <span className="post-by-label">por</span>

              <button
                type="button"
                className="author-profile-pill"
                onClick={(e) => {
                  e.stopPropagation()
                  if (onSelectAuthor && post.author) onSelectAuthor(post.author)
                }}
                title={`Filtrar publicaciones firmadas por ${post.author}`}
              >
                <span className="post-author-name">{post.author}</span>
                {isCurrentAuthor && (
                  <span className="author-self-tag" title="Coincide con tu firma activa">
                    Tú
                  </span>
                )}
              </button>

              <span className="meta-dot">•</span>

              <span
                className="post-timestamp"
                title={formatDateTime(post.createdAt)}
              >
                {formatRelativeTime(post.createdAt)}
              </span>

              {wasEdited && (
                <span
                  className="post-edited-badge"
                  title={`Editado el ${formatDateTime(post.updatedAt)}`}
                >
                  (editado)
                </span>
              )}
            </div>

            {(onEdit || onDelete) && (
              <div
                className="post-id-actions"
                onClick={(e) => e.stopPropagation()}
              >
                {onEdit && (
                  <button
                    type="button"
                    className="btn-action-mini"
                    onClick={() => onEdit(post)}
                    title="Editar publicación"
                  >
                    <IconEdit size={14} />
                    <span>Editar</span>
                  </button>
                )}
                {onDelete && (
                  <button
                    type="button"
                    className="btn-action-mini btn-action-danger"
                    onClick={() => onDelete(post)}
                    title="Eliminar publicación"
                  >
                    <IconTrash size={14} />
                    <span>Eliminar</span>
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="post-body-inner">
            {/* 1° PRIMERO EL TÍTULO */}
            <h2 className="post-title">
              {!isDetailView ? (
                <button
                  type="button"
                  className="post-title-btn"
                  onClick={(e) => {
                    e.stopPropagation()
                    handleOpenPost()
                  }}
                >
                  {post.title}
                </button>
              ) : (
                post.title
              )}
            </h2>

            {/* 2° DEBAJO EL CONTENIDO EN TEXTO */}
            <div className="post-content-wrapper">
              <div
                className={`post-content ${
                  shouldClamp ? 'post-content-clamped' : ''
                }`}
              >
                <RichContentRenderer
                  content={post.content}
                  onSelectSubforum={onSelectSubforum}
                  onSelectAuthor={onSelectAuthor}
                />
              </div>
              {isLongPost && (
                <button
                  type="button"
                  className="post-expand-toggle-btn"
                  onClick={(e) => {
                    e.stopPropagation()
                    setIsContentExpanded((prev) => !prev)
                  }}
                >
                  {isContentExpanded ? 'Mostrar menos' : 'Leer publicación completa'}
                </button>
              )}
            </div>

            {/* 3° AL FINAL LA IMAGEN */}
            {mediaUrl && (
              <div
                className="reddit-media-container"
                onClick={(e) => e.stopPropagation()}
              >
                {!imageBroken ? (
                  <div
                    className="reddit-media-stage"
                    onClick={() => setLightboxOpen(true)}
                  >
                    <img
                      src={mediaUrl}
                      alt=""
                      aria-hidden="true"
                      referrerPolicy="no-referrer"
                      decoding="async"
                      className="reddit-media-backdrop"
                    />
                    <img
                      src={mediaUrl}
                      alt={post.title}
                      referrerPolicy="no-referrer"
                      decoding="async"
                      className="reddit-media-foreground"
                      onError={() => setFailedImageUrl(mediaUrl)}
                    />
                  </div>
                ) : (
                  <div className="post-image-fallback-compact">
                    <span className="fallback-compact-label">
                      <IconImage size={14} />
                      <span>
                        Enlace adjunto ({formatCleanUrlHost(mediaUrl)})
                      </span>
                    </span>
                    <a
                      href={mediaUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="fallback-compact-btn"
                      onClick={(e) => e.stopPropagation()}
                    >
                      Abrir enlace ↗
                    </a>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Pie de la tarjeta: Reacciones a la izquierda, utilidades a la derecha */}
          <div className="post-footer-bar">
            <div className="post-footer-left">
              <ReactionButtons
                likes={post.likes}
                dislikes={post.dislikes}
                onLike={() => onLike(post.id)}
                onDislike={() => onDislike(post.id)}
              />

              <button
                type="button"
                className="reddit-action-pill"
                onClick={(e) => {
                  e.stopPropagation()
                  if (!isDetailView && onOpenDetail) onOpenDetail(post.id)
                }}
                title="Ver comentarios"
              >
                <IconComment size={15} />
                <strong>{post.commentCount}</strong>
                <span className="action-pill-text">
                  {post.commentCount === 1 ? 'comentario' : 'comentarios'}
                </span>
              </button>
            </div>

            <div className="post-footer-right" onClick={(e) => e.stopPropagation()}>
              <button
                type="button"
                className={`reddit-action-pill ${saved ? 'pill-bookmarked' : ''}`}
                onClick={handleToggleSave}
                title={saved ? 'Quitar de guardados' : 'Guardar publicación'}
              >
                <IconBookmark size={14} filled={saved} />
                <span>{saved ? 'Guardado' : 'Guardar'}</span>
              </button>

              <button
                type="button"
                className="reddit-action-pill"
                onClick={handleShareLink}
                title="Copiar enlace"
              >
                {copiedLink ? <IconCheck size={14} /> : <IconShare size={14} />}
                <span>{copiedLink ? 'Copiado' : 'Compartir'}</span>
              </button>
            </div>
          </div>
        </div>
      </article>

      {/* Lightbox para ver la imagen del post en tamaño completo */}
      {lightboxOpen && mediaUrl && !imageBroken && (
        <div
          className="modal-backdrop"
          onClick={() => setLightboxOpen(false)}
          role="dialog"
          aria-modal="true"
        >
          <div className="lightbox-content" onClick={(e) => e.stopPropagation()}>
            <img
              src={mediaUrl}
              alt={post.title}
              referrerPolicy="no-referrer"
              className="lightbox-img"
            />
            <div className="lightbox-caption">
              <span>{post.title}</span>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setLightboxOpen(false)}
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
