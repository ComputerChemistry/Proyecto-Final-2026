import { useState, useEffect, useMemo } from 'react'
import { PALETTES } from '../layout/Navbar'
import {
  getSubforumDotColor,
  IconBookmark,
  IconHome,
  IconPlus,
  IconSearch,
} from './ForumIcons'

export default function CommandPaletteModal({
  isOpen,
  onClose,
  subforums = [],
  authors = [],
  onNavigateHome,
  onOpenSavedTab,
  onOpenCreatePost,
  onOpenCreateSubforum,
  onSelectSubforum,
  onSelectAuthor,
  onThemeChange,
}) {
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)

  useEffect(() => {
    if (isOpen) {
      setQuery('')
      setActiveIndex(0)
    }
  }, [isOpen])

  const items = useMemo(() => {
    const q = query.trim().replace(/^[#@]/, '').toLowerCase()
    const all = [
      {
        id: 'act-post',
        group: 'Acciones',
        label: 'Crear nueva publicación',
        badge: 'POST',
        icon: 'plus',
        action: onOpenCreatePost,
      },
      {
        id: 'act-sub',
        group: 'Acciones',
        label: 'Crear nuevo subforo',
        badge: 'SUBFORO',
        icon: 'plus',
        action: onOpenCreateSubforum,
      },
      {
        id: 'act-home',
        group: 'Acciones',
        label: 'Ir a Publicaciones recientes',
        badge: 'INICIO',
        icon: 'home',
        action: onNavigateHome,
      },
      {
        id: 'act-saved',
        group: 'Acciones',
        label: 'Ver publicaciones guardadas',
        badge: 'GUARDADOS',
        icon: 'bookmark',
        action: onOpenSavedTab,
      },
      ...subforums.map((s) => ({
        id: `sub-${s.name}`,
        group: 'Subforos',
        label: `#${s.name}`,
        sub: s.description,
        dotColor: getSubforumDotColor(s.name),
        badge: `${s.postCount} posts`,
        action: () => onSelectSubforum(s.name),
      })),
      ...authors.map((a) => ({
        id: `usr-${a.name}`,
        group: 'Autores recientes',
        label: a.name,
        isAuthor: true,
        badge: `${a.postCount} posts`,
        action: () => onSelectAuthor(a.name),
      })),
      ...PALETTES.map((p) => ({
        id: `thm-${p.id}`,
        group: 'Apariencia',
        label: p.shortLabel,
        colorDot: p.dot,
        badge: p.id === 'dark' ? 'Oscuro' : 'Claro',
        action: () => onThemeChange(p.id),
      })),
    ]

    if (!q) return all
    return all.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q) ||
        (item.sub && item.sub.toLowerCase().includes(q)),
    )
  }, [
    query,
    subforums,
    authors,
    onOpenCreatePost,
    onOpenCreateSubforum,
    onNavigateHome,
    onOpenSavedTab,
    onSelectSubforum,
    onSelectAuthor,
    onThemeChange,
  ])

  useEffect(() => {
    setActiveIndex(0)
  }, [query])

  useEffect(() => {
    if (!isOpen) return undefined
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onClose()
      } else if (e.key === 'ArrowDown' && items.length > 0) {
        e.preventDefault()
        setActiveIndex((prev) => (prev + 1) % items.length)
      } else if (e.key === 'ArrowUp' && items.length > 0) {
        e.preventDefault()
        setActiveIndex((prev) => (prev - 1 + items.length) % items.length)
      } else if (e.key === 'Enter' && items[activeIndex]) {
        e.preventDefault()
        items[activeIndex].action()
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose, items, activeIndex])

  if (!isOpen) return null

  const groups = Array.from(new Set(items.map((i) => i.group)))

  return (
    <div
      className="modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Paleta de comandos rápidos"
    >
      <div
        className="cmd-palette-card"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="cmd-palette-search">
          <IconSearch size={17} />
          <input
            type="search"
            className="cmd-palette-input"
            placeholder="Ir a #subforo, autor, acción o tema..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoFocus
          />
          <kbd className="cmd-kbd">ESC</kbd>
        </div>

        <div className="cmd-palette-list">
          {items.length === 0 ? (
            <div className="cmd-palette-empty">
              No se encontraron comandos ni destinos para &ldquo;{query}&rdquo;
            </div>
          ) : (
            groups.map((grp) => (
              <div key={grp} className="cmd-group">
                <div className="cmd-group-title">{grp}</div>
                {items
                  .filter((i) => i.group === grp)
                  .map((item) => {
                    const flatIdx = items.findIndex((x) => x.id === item.id)
                    const isActive = flatIdx === activeIndex
                    return (
                      <button
                        key={item.id}
                        type="button"
                        className={`cmd-item ${isActive ? 'active' : ''}`}
                        onMouseEnter={() => setActiveIndex(flatIdx)}
                        onClick={() => {
                          item.action()
                          onClose()
                        }}
                      >
                        <div className="cmd-item-left">
                          {item.icon === 'plus' && <IconPlus size={14} />}
                          {item.icon === 'home' && <IconHome size={14} />}
                          {item.icon === 'bookmark' && <IconBookmark size={14} />}
                          {item.dotColor && (
                            <span
                              className="notion-sticker-dot"
                              style={{ backgroundColor: item.dotColor }}
                              aria-hidden="true"
                            />
                          )}
                          {item.isAuthor && (
                            <span className="sidebar-author-dot" aria-hidden="true" />
                          )}
                          {item.colorDot && (
                            <span
                              className="reddit-theme-swatch"
                              style={{ backgroundColor: item.colorDot }}
                              aria-hidden="true"
                            />
                          )}
                          <span className="cmd-item-label">{item.label}</span>
                        </div>
                        <span className="cmd-item-badge">{item.badge}</span>
                      </button>
                    )
                  })}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
