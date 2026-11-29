import { useState } from 'react'
import {
  getSubforumDotColor,
  IconBookmark,
  IconClose,
  IconFlame,
  IconGlobe,
  IconHome,
  IconLogo,
  IconPlus,
  IconSearch,
  IconUnisonLogo,
  LCC_OFFICIAL_URL,
  UNISON_OFFICIAL_URL,
} from '../ui/ForumIcons'

export default function Sidebar({
  subforums = [],
  authors = [],
  bookmarksCount = 0,
  activeSubforumName,
  activeAuthorName,
  homeTab = 'for-you',
  onSelectHomeTab,
  onSelectSubforum,
  onSelectAuthor,
  onNavigateHome,
  onOpenCreateSubforum,
  isMobileOpen = false,
  onCloseMobile,
}) {
  const [filterText, setFilterText] = useState('')

  const filtered = filterText.trim()
    ? subforums.filter((s) =>
        s.name.toLowerCase().includes(filterText.trim().toLowerCase()),
      )
    : subforums

  return (
    <aside className={`sidebar ${isMobileOpen ? 'sidebar-mobile-open' : ''}`}>
      <div className="mobile-drawer-header">
        <strong className="drawer-header-brand">
          <span>Navegación</span>
        </strong>
        <button
          type="button"
          className="mobile-drawer-close"
          onClick={onCloseMobile}
          aria-label="Cerrar menú lateral"
        >
          <IconClose size={15} />
        </button>
      </div>

      <div className="sidebar-flat-container">
        <div className="sidebar-section-header">
          <span className="sidebar-section-title">Vistas</span>
        </div>

        <ul className="sidebar-nav-list">
          <li>
            <button
              type="button"
              className={`sidebar-nav-item ${
                !activeSubforumName && !activeAuthorName && homeTab === 'for-you'
                  ? 'active'
                  : ''
              }`}
              onClick={() => {
                onNavigateHome()
                if (onSelectHomeTab) onSelectHomeTab('for-you')
              }}
            >
              <span className="sidebar-nav-label">
                <IconHome size={17} />
                <span>Publicaciones recientes</span>
              </span>
            </button>
          </li>

          <li>
            <button
              type="button"
              className={`sidebar-nav-item ${
                !activeSubforumName && !activeAuthorName && homeTab === 'popular'
                  ? 'active'
                  : ''
              }`}
              onClick={() => {
                onNavigateHome()
                if (onSelectHomeTab) onSelectHomeTab('popular')
              }}
            >
              <span className="sidebar-nav-label">
                <IconFlame size={17} />
                <span>Más votadas</span>
              </span>
            </button>
          </li>

          <li>
            <button
              type="button"
              className={`sidebar-nav-item ${
                !activeSubforumName && !activeAuthorName && homeTab === 'saved'
                  ? 'active'
                  : ''
              }`}
              onClick={() => {
                onNavigateHome()
                if (onSelectHomeTab) onSelectHomeTab('saved')
              }}
            >
              <span className="sidebar-nav-label">
                <IconBookmark size={16} />
                <span>Guardadas</span>
              </span>
              {bookmarksCount > 0 && (
                <span className="sidebar-badge">{bookmarksCount}</span>
              )}
            </button>
          </li>

          <li>
            <button
              type="button"
              className={`sidebar-nav-item ${
                !activeSubforumName && !activeAuthorName && homeTab === 'explore'
                  ? 'active'
                  : ''
              }`}
              onClick={() => {
                onNavigateHome()
                if (onSelectHomeTab) onSelectHomeTab('explore')
              }}
            >
              <span className="sidebar-nav-label">
                <IconGlobe size={16} />
                <span>Directorio de subforos</span>
              </span>
            </button>
          </li>
        </ul>

        <div className="sidebar-divider" />

        <div className="sidebar-section-header">
          <span className="sidebar-section-title">
            Subforos ({subforums.length})
          </span>
          <button
            type="button"
            className="sidebar-header-action"
            onClick={onOpenCreateSubforum}
            title="Crear nuevo subforo"
          >
            <IconPlus size={13} />
            <span>Crear</span>
          </button>
        </div>

        {subforums.length > 4 && (
          <div className="sidebar-search-box">
            <IconSearch size={14} />
            <input
              type="search"
              className="sidebar-search-input"
              placeholder="Filtrar subforo..."
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
            />
          </div>
        )}

        {filtered.length === 0 ? (
          <p className="sidebar-empty">Sin subforos registrados.</p>
        ) : (
          <ul className="sidebar-nav-list">
            {filtered.map((sub) => (
              <li key={sub.name}>
                <button
                  type="button"
                  className={`sidebar-nav-item ${
                    activeSubforumName === sub.name ? 'active' : ''
                  }`}
                  onClick={() => onSelectSubforum(sub.name)}
                >
                  <span className="sidebar-nav-label">
                    <span
                      className="notion-sticker-dot"
                      style={{ backgroundColor: getSubforumDotColor(sub.name) }}
                      aria-hidden="true"
                    />
                    <span className="sidebar-subforum-name">{sub.name}</span>
                  </span>
                  <span className="sidebar-badge">{sub.postCount}</span>
                </button>
              </li>
            ))}
          </ul>
        )}

        {authors.length > 0 && (
          <>
            <div className="sidebar-divider" />
            <div className="sidebar-section-header">
              <span className="sidebar-section-title">
                Filtrar por autor ({authors.length})
              </span>
            </div>
            <ul className="sidebar-nav-list">
              {authors.slice(0, 6).map((a) => (
                <li key={a.name}>
                  <button
                    type="button"
                    className={`sidebar-nav-item ${
                      activeAuthorName &&
                      activeAuthorName.toLowerCase() === a.name.toLowerCase()
                        ? 'active'
                        : ''
                    }`}
                    onClick={() => onSelectAuthor && onSelectAuthor(a.name)}
                    title={`Ver las ${a.postCount} publicaciones firmadas por ${a.name}`}
                  >
                    <span className="sidebar-nav-label">
                      <span className="sidebar-author-dot" aria-hidden="true" />
                      <span className="sidebar-subforum-name">{a.name}</span>
                    </span>
                    <span className="sidebar-badge">{a.postCount}</span>
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}

        <div className="sidebar-divider" />

        <div className="sidebar-section-header">
          <span className="sidebar-section-title">Institucional</span>
        </div>
        <ul className="sidebar-nav-list">
          <li>
            <a
              href={LCC_OFFICIAL_URL}
              target="_blank"
              rel="noreferrer"
              className="sidebar-nav-item sidebar-resource-link"
              title="Portal oficial de Ciencias de la Computación — UNISON"
            >
              <span className="sidebar-nav-label">
                <IconLogo size={20} />
                <span className="sidebar-subforum-name">
                  Ciencias de la Computación
                </span>
              </span>
            </a>
          </li>
          <li>
            <a
              href={UNISON_OFFICIAL_URL}
              target="_blank"
              rel="noreferrer"
              className="sidebar-nav-item sidebar-resource-link"
              title="Portal de la Universidad de Sonora"
            >
              <span className="sidebar-nav-label">
                <IconUnisonLogo size={20} />
                <span className="sidebar-subforum-name">
                  Universidad de Sonora
                </span>
              </span>
            </a>
          </li>
        </ul>
      </div>
    </aside>
  )
}
