import { useEffect, useRef, useState, type FocusEvent } from 'react'
import { assetUrl } from '@/assets'
import { isNavGroup, nav, navHighlightId, navSpyIds, type NavMenuEntry } from '@/content'
import { useNavOffset } from '@/hooks/useNavOffset'
import { headerOffsetPx, restartAtTop, scrollToSection } from '@/navigation/navigate'

const MARK_SRC = assetUrl('/brand/levron-mark.png')

const SPY_IDS = navSpyIds()

/** Floating pill navbar; fullscreen menu on narrow viewports. */
export function SiteHeader() {
  const navRef = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState('home')
  const [open, setOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const navActive = navHighlightId(active)
  useNavOffset(navRef)

  const go = (id: string) => {
    setActive(id)
    setOpen(false)
    setMenuOpen(false)
    scrollToSection(id)
  }

  const goStart = () => {
    setActive('home')
    setOpen(false)
    restartAtTop()
  }

  useEffect(() => {
    let raf = 0
    const update = () => {
      raf = 0
      const marker = headerOffsetPx()
      let current = 'home'
      let currentTop = -Infinity
      for (const id of SPY_IDS) {
        const top = document.getElementById(id)?.getBoundingClientRect().top
        if (top !== undefined && top <= marker && top >= currentTop) {
          current = id
          currentTop = top
        }
      }
      setActive(current)
    }

    const onScroll = () => {
      if (raf) return
      raf = requestAnimationFrame(update)
    }

    update()
    const lenis = window.__levronLenis
    lenis?.on('scroll', onScroll)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      if (raf) cancelAnimationFrame(raf)
      lenis?.off('scroll', onScroll)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  useEffect(() => {
    if (!menuOpen) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    const onPointer = (event: PointerEvent) => {
      if (!navRef.current?.contains(event.target as Node)) setMenuOpen(false)
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('pointerdown', onPointer)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('pointerdown', onPointer)
    }
  }, [menuOpen])

  useEffect(() => {
    if (!open) return
    const prev = document.documentElement.style.overflow
    document.documentElement.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.documentElement.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <header className={open ? 'lv-nav-shell is-open' : 'lv-nav-shell'}>
      <div className="lv-nav" ref={navRef}>
        <button
          type="button"
          className="lv-nav__logo"
          onClick={goStart}
          aria-label="LEVRON GLOBAL INVESTMENTS, back to start"
        >
          <img src={MARK_SRC} alt="" width={360} height={359} />
          <span>LEVRON</span>
        </button>
        <nav className="lv-nav__links" aria-label="Main">
          {nav.map((item) =>
            item.menu ? (
              <div
                key={item.id}
                className={menuOpen ? 'lv-nav__drop is-open' : 'lv-nav__drop'}
                onMouseEnter={() => setMenuOpen(true)}
                onMouseLeave={() => setMenuOpen(false)}
                onBlur={(event: FocusEvent<HTMLDivElement>) => {
                  if (!event.currentTarget.contains(event.relatedTarget)) setMenuOpen(false)
                }}
              >
                <button
                  type="button"
                  className={navActive === item.id ? 'is-active' : undefined}
                  aria-current={navActive === item.id ? 'true' : undefined}
                  aria-expanded={menuOpen}
                  aria-controls="lv-platform-menu"
                  onClick={() => setMenuOpen(true)}
                >
                  {item.label}
                  <span className="lv-nav__caret" aria-hidden />
                </button>
                <div id="lv-platform-menu" className="lv-nav__panel" aria-hidden={!menuOpen}>
                  <div className="lv-nav__panel-card">
                    {item.menu.map((entry) => (
                      <MenuEntries key={entryLabel(entry)} entry={entry} active={active} onGo={go} />
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <button
                key={item.id}
                type="button"
                className={navActive === item.id ? 'is-active' : undefined}
                aria-current={navActive === item.id ? 'true' : undefined}
                onClick={() => go(item.id)}
              >
                {item.label}
              </button>
            ),
          )}
        </nav>
        <button
          type="button"
          className="lv-nav__toggle"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          aria-controls="lv-nav-menu"
          onClick={() => setOpen((v) => !v)}
        >
          <span aria-hidden />
          <span aria-hidden />
        </button>
      </div>
      <nav
        id="lv-nav-menu"
        className="lv-nav__screen"
        aria-label="Main menu"
        aria-hidden={!open}
      >
        {nav.map((item) =>
          item.menu ? (
            <div key={item.id} className="lv-nav__screen-group">
              <span className={navActive === item.id ? 'lv-nav__screen-label is-active' : 'lv-nav__screen-label'}>
                {item.label}
              </span>
              {item.menu.map((entry) => (
                <MenuEntries key={entryLabel(entry)} entry={entry} active={active} onGo={go} screen />
              ))}
            </div>
          ) : (
            <button
              key={item.id}
              type="button"
              className={navActive === item.id ? 'is-active' : undefined}
              tabIndex={open ? 0 : -1}
              onClick={() => go(item.id)}
            >
              {item.label}
            </button>
          ),
        )}
      </nav>
    </header>
  )
}

function entryLabel(entry: NavMenuEntry) {
  return isNavGroup(entry) ? entry.label : entry.id
}

function MenuEntries({
  entry,
  active,
  onGo,
  screen = false,
}: {
  entry: NavMenuEntry
  active: string
  onGo: (id: string) => void
  screen?: boolean
}) {
  if (!isNavGroup(entry)) {
    return (
      <button type="button" className={active === entry.id ? 'is-active' : undefined} onClick={() => onGo(entry.id)}>
        {entry.label}
      </button>
    )
  }

  return (
    <div className={screen ? 'lv-nav__screen-block' : 'lv-nav__group'}>
      <span className="lv-nav__group-label">{entry.label}</span>
      <div className="lv-nav__sub">
        {entry.children.map((child) => (
          <button
            key={child.id}
            type="button"
            className={active === child.id ? 'is-active' : undefined}
            onClick={() => onGo(child.id)}
          >
            {child.label}
          </button>
        ))}
      </div>
    </div>
  )
}