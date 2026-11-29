import {
  IconBookmark,
  IconComment,
  IconGlobe,
  IconUser,
} from './ForumIcons'

function renderEmptyGlyph(icon) {
  if (typeof icon !== 'string') return icon
  if (icon === '🔖') return <IconBookmark size={26} />
  if (icon === '🌐') return <IconGlobe size={26} />
  if (icon === '👤') return <IconUser size={26} />
  return <IconComment size={26} />
}

export default function EmptyState({
  icon = 'comment',
  title,
  description,
  actionLabel,
  onAction,
}) {
  return (
    <div className="empty-state">
      <div className="empty-state-icon" aria-hidden="true">
        {renderEmptyGlyph(icon)}
      </div>
      <h3 className="empty-state-title">{title}</h3>
      {description && <p className="empty-state-desc">{description}</p>}
      {actionLabel && onAction && (
        <button type="button" className="btn btn-primary" onClick={onAction}>
          {actionLabel}
        </button>
      )}
    </div>
  )
}
