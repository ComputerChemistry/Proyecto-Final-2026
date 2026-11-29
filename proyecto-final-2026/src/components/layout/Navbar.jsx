import { useState, useEffect, useRef, useMemo } from 'react'
import Modal from '../ui/Modal'
import {
  IconCards,
  IconClose,
  IconGlobe,
  IconLogo,
  IconMenu,
  IconPalette,
  IconPlus,
  IconSearch,
  IconSparkles,
  IconTheater,
  IconUnisonLogo,
  IconUser,
  LCC_OFFICIAL_URL,
  SubforumEmblem,
  UNISON_OFFICIAL_URL,
  UserAvatar,
} from '../ui/ForumIcons'
import { getSavedAuthor, saveAuthor } from '../../utils/storage'

export const PALETTES = [
  {
    id: 'dark',
    shortLabel: 'Modo Oscuro',
    label: 'Modo Oscuro',
    dot: '#0ea5e9',
    colors: ['#0c1017', '#131923', '#0ea5e9'],
    desc: 'Tema oscuro uniforme de alto contraste',
  },
  {
    id: 'light',
    shortLabel: 'Modo Claro',
    label: 'Modo Claro',
    dot: '#0284c7',
    colors: ['#f3f6fa', '#ffffff', '#0284c7'],
    desc: 'Tema claro uniforme para lectura diurna',
  },
]

export const LAYOUT_MODES = [
  {
    id: 'reddit',
    label: 'Editorial Stream',
    desc: 'Tarjetas dinámicas con silueta visual adaptada por categoría y escenario multimedia',
  },
  {
    id: 'bento',
    label: 'Bento Box Grid',
    desc: 'Mosaico modular asimétrico de 2 columnas con tarjetas destacadas',
  },
  {
    id: 'compact',
    label: 'Terminal Compacto',
    desc: 'Vista técnica densa de filas para exploración rápida de hilos',
  },
]

/**
 * Resalta visualmente la subcadena coincidente dentro de cada sugerencia del autocompletado.
 */
function HighlightMatch({ text = '', query = '' }) {
  const cleanQ = query.replace(/^([rs]|u)\//i, '').replace(/^@/, '').trim()
  if (!cleanQ || !text) return <>{text}</>

  const lowerText = text.toLowerCase()
  const lowerQ = cleanQ.toLowerCase()
  const idx = lowerText.indexOf(lowerQ)
  if (idx === -1) return <>{text}</>

  const before = text.slice(0, idx)
  const match = text.slice(idx, idx + cleanQ.length)
  const after = text.slice(idx + cleanQ.length)

  return (
    <>
      {before}
      <mark className="autocomplete-highlight">{match}</mark>
      {after}
    </>
  )
}

export default function Navbar({
  theme,
  onThemeChange,
  layout,
  onLayoutChange,
  isTheaterMode = false,
  onToggleTheaterMode,
  searchQuery,
  onSearchChange,
  subforums = [],
  recentPosts = [],
  authors = [],
  onSelectSubforum,
  onOpenPostDetail,
  onSelectAuthor,
  onOpenCommandPalette,
  onNavigateHome,
  onOpenCreatePost,
  onOpenCreateSubforum,
  onToggleMobileMenu,
  onNotify,
}) {
  const [isDesignModalOpen, setIsDesignModalOpen] = useState(false)
  const [isIdentityModalOpen, setIsIdentityModalOpen] = useState(false)
  const [activeAlias, setActiveAlias] = useState(getSavedAuthor)
  const [aliasInput, setAliasInput] = useState(getSavedAuthor)

  // Estados del Autocompletado Interactivo de Búsqueda
  const [isSearchFocused, setIsSearchFocused] = useState(false)
  const [searchScope, setSearchScope] = useState('all') // 'all' | 'subforums' | 'authors' | 'posts'
  const [highlightedIndex, setHighlightedIndex] = useState(0)
  const searchContainerRef = useRef(null)
  const searchInputRef = useRef(null)

  useEffect(() => {
    const onAuthorChanged = (e) => {
      setActiveAlias(e.detail || '')
      setAliasInput(e.detail || '')
    }
    window.addEventListener('lcc-author-changed', onAuthorChanged)
    return () => window.removeEventListener('lcc-author-changed', onAuthorChanged)
  }, [])

  // Cerrar dropdown de autocompletado al hacer clic fuera del buscador
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(e.target)
      ) {
        setIsSearchFocused(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const currentPalette = PALETTES.find((p) => p.id === theme) || PALETTES[0]
  const displayAlias = activeAlias || authors[0]?.name || ''

  // Detectar prefijo inteligente (r/, s/, u/, @) y filtrar Subforos, Usuarios y Posts en tiempo real
  const autocompleteData = useMemo(() => {
    const raw = (searchQuery || '').trim()
    const isSubforumPrefix = /^[rs]\//i.test(raw)
    const isAuthorPrefix = /^(u\/|@)/i.test(raw)
    const cleanTerm = raw
      .replace(/^([rs]|u)\//i, '')
      .replace(/^@/, '')
      .trim()
      .toLowerCase()

    const effectiveScope = isSubforumPrefix
      ? 'subforums'
      : isAuthorPrefix
        ? 'authors'
        : searchScope

    const matchedSubforums =
      effectiveScope === 'all' || effectiveScope === 'subforums'
        ? subforums
            .filter((s) => {
              if (!cleanTerm) return true
              return (
                (s.name || '').toLowerCase().includes(cleanTerm) ||
                (s.description || '').toLowerCase().includes(cleanTerm)
              )
            })
            .slice(0, 6)
        : []

    const matchedAuthors =
      effectiveScope === 'all' || effectiveScope === 'authors'
        ? authors
            .filter((a) => {
              if (!cleanTerm) return true
              return (a.name || '').toLowerCase().includes(cleanTerm)
            })
            .slice(0, 6)
        : []

    const matchedPosts =
      (effectiveScope === 'all' || effectiveScope === 'posts') &&
      !isSubforumPrefix &&
      !isAuthorPrefix
        ? recentPosts
            .filter((p) => {
              if (!cleanTerm) return true
              return (
                (p.title || '').toLowerCase().includes(cleanTerm) ||
                (p.author || '').toLowerCase().includes(cleanTerm) ||
                (p.subforum || '').toLowerCase().includes(cleanTerm)
              )
            })
            .slice(0, cleanTerm ? 5 : 3)
        : []

    // Lista plana ordenada para navegación con flechas del teclado (↑ / ↓ / Enter / Tab)
    const flatItems = [
      ...matchedSubforums.map((s) => ({
        type: 'subforum',
        key: `ac-sub-${s.name}`,
        fillValue: `r/${s.name}`,
        data: s,
      })),
      ...matchedAuthors.map((a) => ({
        type: 'author',
        key: `ac-usr-${a.name}`,
        fillValue: `u/${a.name}`,
        data: a,
      })),
      ...matchedPosts.map((p) => ({
        type: 'post',
        key: `ac-post-${p.subforum}-${p.id}`,
        fillValue: p.title,
        data: p,
      })),
    ]

    return {
      cleanTerm,
      effectiveScope,
      matchedSubforums,
      matchedAuthors,
      matchedPosts,
      flatItems,
    }
  }, [searchQuery, searchScope, subforums, authors, recentPosts])

  // Reiniciar índice activo cuando cambian los resultados
  useEffect(() => {
    setHighlightedIndex(0)
  }, [searchQuery, searchScope])

  const executeAutocompleteItem = (item) => {
    if (!item) return
    setIsSearchFocused(false)
    if (item.type === 'subforum') {
      if (onSelectSubforum) onSelectSubforum(item.data.name)
    } else if (item.type === 'author') {
      if (onSelectAuthor) onSelectAuthor(item.data.name)
    } else if (item.type === 'post') {
      if (onOpenPostDetail) {
        onOpenPostDetail(item.data.subforum, item.data.id)
      }
    }
  }

  const handleSearchKeyDown = (e) => {
    const items = autocompleteData.flatItems
    if (!isSearchFocused && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      setIsSearchFocused(true)
      return
    }

    if (e.key === 'Escape') {
      setIsSearchFocused(false)
      searchInputRef.current?.blur()
      return
    }

    if (items.length === 0) return

    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setHighlightedIndex((prev) => (prev + 1) % items.length)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setHighlightedIndex((prev) => (prev - 1 + items.length) % items.length)
    } else if (e.key === 'Tab' && isSearchFocused && items[highlightedIndex]) {
      // Tab autocompleta el nombre del subforo o usuario en el input sin salir
      e.preventDefault()
      const target = items[highlightedIndex]
      if (onSearchChange) {
        onSearchChange(
          target.type === 'subforum'
            ? target.data.name
            : target.type === 'author'
              ? target.data.name
              : target.fillValue,
        )
      }
    } else if (e.key === 'Enter' && isSearchFocused && items[highlightedIndex]) {
      e.preventDefault()
      executeAutocompleteItem(items[highlightedIndex])
    }
  }

  const handleSaveIdentity = (e) => {
    e.preventDefault()
    const clean = aliasInput.trim()
    saveAuthor(clean)
    setActiveAlias(clean)
    setIsIdentityModalOpen(false)
    if (onNotify) {
      onNotify(
        clean ? `Identidad activa: u/${clean}` : 'Identidad activa restablecida',
      )
    }
  }

  return (
    <>
      <header className="apple-nav-stack">
        {/* Fila 1: Apple Global Nav (44px, Surface Black #000000, enlaces en 12px) */}
        <nav className="apple-global-nav" aria-label="Barra global institucional">
          <div className="apple-global-nav-inner">
            <div className="apple-global-left">
              <button
                type="button"
                className="apple-global-link"
                onClick={onNavigateHome}
              >
                <IconLogo size={18} />
                <span>LCC-chan</span>
              </button>
              <span className="apple-global-sep hide-mobile">/</span>
              <button
                type="button"
                className="apple-global-link hide-mobile"
                onClick={onNavigateHome}
              >
                Inicio
              </button>
              <button
                type="button"
                className="apple-global-link hide-mobile"
                onClick={onOpenCreateSubforum}
              >
                Crear subforo
              </button>
              <a
                href={LCC_OFFICIAL_URL}
                target="_blank"
                rel="noreferrer"
                className="apple-global-link hide-mobile"
              >
                Ciencias de la Computación ↗
              </a>
              <a
                href={UNISON_OFFICIAL_URL}
                target="_blank"
                rel="noreferrer"
                className="apple-global-link hide-mobile"
              >
                UNISON ↗
              </a>
            </div>

            <div className="apple-global-right">
              <button
                type="button"
                className="apple-global-link hide-mobile"
                onClick={onOpenCommandPalette}
                title="Paleta de comandos (Ctrl + K)"
              >
                Comandos ⌘K
              </button>
              <button
                type="button"
                className="apple-global-link"
                onClick={() =>
                  onThemeChange(theme === 'light' ? 'dark' : 'light')
                }
                title={
                  theme === 'light'
                    ? 'Cambiar a Modo Oscuro'
                    : 'Cambiar a Modo Claro'
                }
              >
                <IconPalette size={13} />
                <span>{theme === 'light' ? 'Modo Claro' : 'Modo Oscuro'}</span>
              </button>
            </div>
          </div>
        </nav>

        {/* Fila 2: Apple Sub-Nav Frosted (52px, translúcida con backdrop-filter saturate(180%) blur(20px)) */}
        <div className="glass-navbar apple-subnav-frosted">
          <div className="glass-navbar-inner">
            {/* Izquierda: Menú móvil + Wordmark Editorial LCC-chan en escala Tagline (21px/600) */}
            <div className="navbar-brand-group">
              <button
                type="button"
                className="mobile-menu-trigger-btn"
                onClick={onToggleMobileMenu}
                aria-label="Abrir menú lateral"
                title="Menú"
              >
                <IconMenu size={18} />
              </button>

              <div
                className="navbar-brand-clickable"
                onClick={onNavigateHome}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') onNavigateHome()
                }}
                title="Ir al inicio de LCC-chan"
              >
                <div className="brand-wordmark" aria-label="LCC-chan">
                  <span className="brand-lcc-keycap">LCC</span>
                  <span className="brand-chan-script">chan</span>
                </div>
                <span className="brand-dept-tag hide-mobile">Foro UNISON</span>
              </div>
            </div>

          {/* Centro: Buscador Global con Autocompletado en Vivo de Subforos, Usuarios y Posts */}
          <div className="reddit-navbar-center" ref={searchContainerRef}>
            <div
              className={`reddit-search-pill ${
                isSearchFocused ? 'search-pill-open' : ''
              }`}
            >
              <IconSearch size={17} />
              <input
                ref={searchInputRef}
                type="search"
                className="reddit-search-input"
                placeholder="Buscar en LCC-chan..."
                value={searchQuery || ''}
                onFocus={() => setIsSearchFocused(true)}
                onChange={(e) => {
                  setIsSearchFocused(true)
                  if (onSearchChange) onSearchChange(e.target.value)
                }}
                onKeyDown={handleSearchKeyDown}
                autoComplete="off"
              />
              {searchQuery && (
                <button
                  type="button"
                  className="search-clear-btn"
                  onClick={() => {
                    if (onSearchChange) onSearchChange('')
                    searchInputRef.current?.focus()
                  }}
                  title="Limpiar búsqueda"
                >
                  <IconClose size={13} />
                </button>
              )}
              <button
                type="button"
                className="search-cmd-trigger"
                onClick={onOpenCommandPalette}
                title="Abrir Paleta de Comandos Rápida (Ctrl + K)"
              >
                ⌘K
              </button>
            </div>

            {/* Panel Flotante de Autocompletado de Subforos, Usuarios y Publicaciones */}
            {isSearchFocused && (
              <div
                className="search-autocomplete-dropdown"
                role="listbox"
                aria-label="Sugerencias de autocompletado"
              >
                {/* Pestañas de Filtro Rápido dentro del Autocompletado */}
                <div className="autocomplete-tabs-bar">
                  <div className="autocomplete-tabs-group">
                    {[
                      { id: 'all', label: 'Todo', icon: <IconSparkles size={12} /> },
                      {
                        id: 'subforums',
                        label: `Subforos (${subforums.length})`,
                        icon: <IconGlobe size={12} />,
                      },
                      {
                        id: 'authors',
                        label: `Usuarios (${authors.length})`,
                        icon: <IconUser size={12} />,
                      },
                      { id: 'posts', label: 'Posts', icon: <IconCards size={12} /> },
                    ].map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        className={`autocomplete-scope-chip ${
                          searchScope === tab.id ? 'active' : ''
                        }`}
                        onMouseDown={(e) => {
                          e.preventDefault()
                          setSearchScope(tab.id)
                        }}
                      >
                        {tab.icon}
                        <span>{tab.label}</span>
                      </button>
                    ))}
                  </div>
                  <span className="autocomplete-kbd-hint hide-mobile">
                    <kbd>↑↓</kbd> navegar • <kbd>Tab</kbd> completar •{' '}
                    <kbd>↵</kbd> ir
                  </span>
                </div>

                <div className="autocomplete-results-scroll">
                  {autocompleteData.flatItems.length === 0 ? (
                    <div className="autocomplete-empty-state">
                      <span>
                        No se encontraron subforos ni usuarios para{' '}
                        <strong>&ldquo;{searchQuery}&rdquo;</strong>
                      </span>
                      <small>
                        Prueba escribiendo <code>r/</code> para ver comunidades o{' '}
                        <code>u/</code> para ver autores.
                      </small>
                    </div>
                  ) : (
                    <>
                      {/* Sección 1: Autocompletado de Subforos / Comunidades */}
                      {autocompleteData.matchedSubforums.length > 0 && (
                        <div className="autocomplete-group">
                          <div className="autocomplete-group-header">
                            <span>COMUNIDADES / SUBFOROS</span>
                            <span className="autocomplete-group-count">
                              {autocompleteData.matchedSubforums.length}
                            </span>
                          </div>
                          {autocompleteData.matchedSubforums.map((sub) => {
                            const itemIdx =
                              autocompleteData.flatItems.findIndex(
                                (it) => it.key === `ac-sub-${sub.name}`,
                              )
                            const isActive = itemIdx === highlightedIndex
                            return (
                              <button
                                key={`ac-sub-${sub.name}`}
                                type="button"
                                className={`autocomplete-item ${
                                  isActive ? 'active' : ''
                                }`}
                                onMouseEnter={() =>
                                  setHighlightedIndex(itemIdx)
                                }
                                onMouseDown={(e) => {
                                  e.preventDefault()
                                  executeAutocompleteItem({
                                    type: 'subforum',
                                    data: sub,
                                  })
                                }}
                              >
                                <div className="autocomplete-item-left">
                                  <SubforumEmblem name={sub.name} size={28} />
                                  <div className="autocomplete-item-text">
                                    <div className="autocomplete-item-title">
                                      <span className="ac-prefix">r/</span>
                                      <HighlightMatch
                                        text={sub.name}
                                        query={searchQuery}
                                      />
                                    </div>
                                    <span className="autocomplete-item-sub">
                                      <HighlightMatch
                                        text={
                                          sub.description ||
                                          'Comunidad activa de LCC-chan'
                                        }
                                        query={searchQuery}
                                      />
                                    </span>
                                  </div>
                                </div>
                                <div className="autocomplete-item-right">
                                  <span className="autocomplete-pill-badge">
                                    {sub.postCount || 0} posts
                                  </span>
                                  <span className="autocomplete-action-arrow">
                                    Ir →
                                  </span>
                                </div>
                              </button>
                            )
                          })}
                        </div>
                      )}

                      {/* Sección 2: Autocompletado de Usuarios / Perfiles */}
                      {autocompleteData.matchedAuthors.length > 0 && (
                        <div className="autocomplete-group">
                          <div className="autocomplete-group-header">
                            <span>USUARIOS Y PERFILES</span>
                            <span className="autocomplete-group-count">
                              {autocompleteData.matchedAuthors.length}
                            </span>
                          </div>
                          {autocompleteData.matchedAuthors.map((author) => {
                            const itemIdx =
                              autocompleteData.flatItems.findIndex(
                                (it) => it.key === `ac-usr-${author.name}`,
                              )
                            const isActive = itemIdx === highlightedIndex
                            return (
                              <button
                                key={`ac-usr-${author.name}`}
                                type="button"
                                className={`autocomplete-item ${
                                  isActive ? 'active' : ''
                                }`}
                                onMouseEnter={() =>
                                  setHighlightedIndex(itemIdx)
                                }
                                onMouseDown={(e) => {
                                  e.preventDefault()
                                  executeAutocompleteItem({
                                    type: 'author',
                                    data: author,
                                  })
                                }}
                              >
                                <div className="autocomplete-item-left">
                                  <UserAvatar name={author.name} size={28} />
                                  <div className="autocomplete-item-text">
                                    <div className="autocomplete-item-title">
                                      <span className="ac-prefix ac-prefix-user">
                                        u/
                                      </span>
                                      <HighlightMatch
                                        text={author.name}
                                        query={searchQuery}
                                      />
                                    </div>
                                    <span className="autocomplete-item-sub">
                                      Historial completo • {author.postCount}{' '}
                                      {author.postCount === 1
                                        ? 'publicación'
                                        : 'publicaciones'}
                                    </span>
                                  </div>
                                </div>
                                <div className="autocomplete-item-right">
                                  <span className="autocomplete-pill-badge ac-karma-badge">
                                    🔥{' '}
                                    {author.netKarma >= 0
                                      ? `+${author.netKarma}`
                                      : author.netKarma}{' '}
                                    karma
                                  </span>
                                  <span className="autocomplete-action-arrow">
                                    Perfil →
                                  </span>
                                </div>
                              </button>
                            )
                          })}
                        </div>
                      )}

                      {/* Sección 3: Autocompletado de Publicaciones */}
                      {autocompleteData.matchedPosts.length > 0 && (
                        <div className="autocomplete-group">
                          <div className="autocomplete-group-header">
                            <span>PUBLICACIONES COINCIDENTES</span>
                            <span className="autocomplete-group-count">
                              {autocompleteData.matchedPosts.length}
                            </span>
                          </div>
                          {autocompleteData.matchedPosts.map((post) => {
                            const itemIdx =
                              autocompleteData.flatItems.findIndex(
                                (it) =>
                                  it.key ===
                                  `ac-post-${post.subforum}-${post.id}`,
                              )
                            const isActive = itemIdx === highlightedIndex
                            return (
                              <button
                                key={`ac-post-${post.subforum}-${post.id}`}
                                type="button"
                                className={`autocomplete-item ${
                                  isActive ? 'active' : ''
                                }`}
                                onMouseEnter={() =>
                                  setHighlightedIndex(itemIdx)
                                }
                                onMouseDown={(e) => {
                                  e.preventDefault()
                                  executeAutocompleteItem({
                                    type: 'post',
                                    data: post,
                                  })
                                }}
                              >
                                <div className="autocomplete-item-left">
                                  <SubforumEmblem
                                    name={post.subforum}
                                    size={24}
                                  />
                                  <div className="autocomplete-item-text">
                                    <div className="autocomplete-item-title">
                                      <HighlightMatch
                                        text={post.title}
                                        query={searchQuery}
                                      />
                                    </div>
                                    <span className="autocomplete-item-sub">
                                      en <strong>r/{post.subforum}</strong> • por{' '}
                                      u/{post.author}
                                    </span>
                                  </div>
                                </div>
                                <div className="autocomplete-item-right">
                                  <span className="autocomplete-pill-badge">
                                    ▲ {post.likes || 0}
                                  </span>
                                  <span className="autocomplete-action-arrow">
                                    Abrir →
                                  </span>
                                </div>
                              </button>
                            )
                          })}
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Derecha: Firma Pearl Capsule y CTA Action Blue Pill (#0066cc) */}
          <div className="reddit-navbar-right">
            <button
              type="button"
              className="glass-nav-pill"
              onClick={() => {
                setAliasInput(activeAlias || '')
                setIsIdentityModalOpen(true)
              }}
              title="Configurar tu firma por defecto para publicar y comentar sin cuenta"
            >
              <IconUser size={14} />
              <span className="nav-btn-truncate hide-mobile">
                Firma: {activeAlias || 'Anónimo'}
              </span>
            </button>

            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={onOpenCreatePost}
              title="Crear una nueva publicación"
            >
              <IconPlus size={14} />
              <span>Publicar</span>
            </button>
          </div>
          </div>
        </div>
      </header>

      {/* Modal de Firma por Defecto (Sin Cuentas — Basado en el campo `author` de la API) */}
      <Modal
        isOpen={isIdentityModalOpen}
        onClose={() => setIsIdentityModalOpen(false)}
        size="sm"
        title="Firma de Autor (Sin registro de cuenta)"
        subtitle="El foro es abierto y no usa cuentas. Guarda aquí una firma opcional (1 a 50 caracteres) para pre-llenar el campo author al publicar o comentar."
      >
        <form onSubmit={handleSaveIdentity} className="form-stack">
          <div className="form-group">
            <div className="form-label-row">
              <label className="form-label" htmlFor="active-alias-input">
                Firma por defecto (<code>author</code>):
              </label>
              <button
                type="button"
                className="btn-link"
                onClick={() => setAliasInput('Anónimo')}
              >
                Usar &ldquo;Anónimo&rdquo;
              </button>
            </div>
            <input
              id="active-alias-input"
              type="text"
              className="form-input"
              placeholder="Escribe tu nombre, alias o Anónimo..."
              value={aliasInput}
              onChange={(e) => setAliasInput(e.target.value)}
              maxLength={50}
            />
          </div>

          {authors.length > 0 && (
            <div className="form-group">
              <span className="form-label">
                Autores con publicaciones recientes (clic para ver sus posts):
              </span>
              <div className="filter-chips">
                {authors.map((a) => (
                  <button
                    key={a.name}
                    type="button"
                    className="filter-chip"
                    onClick={() => {
                      setIsIdentityModalOpen(false)
                      if (onSelectAuthor) onSelectAuthor(a.name)
                    }}
                  >
                    {a.name} ({a.postCount})
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="modal-footer-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setIsIdentityModalOpen(false)}
            >
              Cancelar
            </button>
            <button type="submit" className="btn btn-primary">
              Guardar firma
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal de Apariencia con las 10 Paletas */}
      <Modal
        isOpen={isDesignModalOpen}
        onClose={() => setIsDesignModalOpen(false)}
        size="lg"
        title="Estudio Visual Glassmorphism — 10 Paletas"
        subtitle="Selecciona cualquiera de las 10 paletas translúcidas de alta legibilidad."
      >
        <div className="design-studio-stack">
          <div>
            <h4 className="studio-section-title">10 Paletas de Colores</h4>
            <div className="palettes-grid-clean">
              {PALETTES.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className={`palette-option-card ${theme === p.id ? 'active' : ''}`}
                  onClick={() => onThemeChange(p.id)}
                >
                  <div className="palette-option-header">
                    <span className="palette-option-title">{p.label}</span>
                    <div className="palette-swatches">
                      {p.colors.map((hex) => (
                        <span
                          key={hex}
                          className="swatch-circle"
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </div>
                  </div>
                  <span className="palette-option-desc">{p.desc}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <h4 className="studio-section-title">Densidad de Tarjetas</h4>
            <div className="layouts-grid-clean">
              {LAYOUT_MODES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  className={`palette-option-card ${layout === m.id ? 'active' : ''}`}
                  onClick={() => onLayoutChange(m.id)}
                >
                  <strong className="palette-option-title">{m.label}</strong>
                  <span className="palette-option-desc">{m.desc}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="modal-footer-actions">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setIsDesignModalOpen(false)}
            >
              Aplicar
            </button>
          </div>
        </div>
      </Modal>
    </>
  )
}
