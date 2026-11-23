import { useEffect, useRef, useState } from 'react'

const styles = `
.sh-root {
  --sh-bg: #ffffff;
  --sh-fg: #1a1f36;
  --sh-muted: #4a5068;
  --sh-border: #d5d9e3;
  --sh-accent: #1d4ed8;
  --sh-accent-bg: #eef2ff;
  --sh-focus: #1d4ed8;
  font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  color: var(--sh-fg);
  line-height: 1.5;
}
.sh-root *, .sh-root *::before, .sh-root *::after { box-sizing: border-box; }

.sh-visually-hidden {
  position: absolute !important;
  width: 1px; height: 1px;
  padding: 0; margin: -1px;
  overflow: hidden; clip: rect(0 0 0 0);
  white-space: nowrap; border: 0;
}

.sh-skip {
  position: absolute;
  left: 0.5rem; top: -100px;
  z-index: 100;
  background: var(--sh-fg);
  color: #fff;
  padding: 0.5rem 1rem;
  border-radius: 6px;
  text-decoration: none;
}
.sh-skip:focus { top: 0.5rem; }

.sh-header {
  position: relative;
  background: var(--sh-bg);
  border-bottom: 1px solid var(--sh-border);
}
.sh-bar {
  display: flex;
  align-items: center;
  gap: 1rem;
  max-width: 1200px;
  margin: 0 auto;
  padding: 0.5rem 1rem;
  min-height: 64px;
}

.sh-root a:focus-visible,
.sh-root button:focus-visible,
.sh-root input:focus-visible {
  outline: 3px solid var(--sh-focus);
  outline-offset: 2px;
}

.sh-logo {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  font-weight: 700;
  font-size: 1.125rem;
  color: var(--sh-fg);
  text-decoration: none;
  border-radius: 6px;
  flex-shrink: 0;
}
.sh-logo-mark {
  display: grid;
  place-items: center;
  width: 32px; height: 32px;
  border-radius: 8px;
  background: var(--sh-accent);
  color: #fff;
  font-size: 0.95rem;
}

.sh-menu-toggle {
  display: none;
  align-items: center;
  gap: 0.375rem;
  min-height: 44px;
  padding: 0 0.75rem;
  border: 1px solid var(--sh-border);
  border-radius: 8px;
  background: var(--sh-bg);
  color: var(--sh-fg);
  font: inherit;
  cursor: pointer;
}

.sh-nav { flex: 1; }
.sh-nav-list {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  list-style: none;
  margin: 0;
  padding: 0;
}
.sh-nav-item { position: relative; }

.sh-nav-link,
.sh-nav-button {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  min-height: 44px;
  padding: 0 0.75rem;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: var(--sh-fg);
  font: inherit;
  text-decoration: none;
  cursor: pointer;
}
.sh-nav-link:hover,
.sh-nav-button:hover { background: var(--sh-accent-bg); }
.sh-nav-link[aria-current="page"] {
  color: var(--sh-accent);
  font-weight: 600;
  text-decoration: underline;
  text-underline-offset: 6px;
  text-decoration-thickness: 2px;
}

.sh-chevron {
  width: 12px; height: 12px;
  transition: transform 0.15s ease;
}
[aria-expanded="true"] > .sh-chevron { transform: rotate(180deg); }

.sh-popup {
  position: absolute;
  top: calc(100% + 4px);
  z-index: 20;
  min-width: 200px;
  margin: 0;
  padding: 0.375rem;
  list-style: none;
  background: var(--sh-bg);
  border: 1px solid var(--sh-border);
  border-radius: 8px;
  box-shadow: 0 8px 24px rgba(26, 31, 54, 0.14);
}
.sh-popup[hidden] { display: none; }
.sh-popup-left { left: 0; }
.sh-popup-right { right: 0; }

.sh-popup-link,
.sh-popup-button {
  display: flex;
  align-items: center;
  width: 100%;
  min-height: 40px;
  padding: 0 0.75rem;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: var(--sh-fg);
  font: inherit;
  text-align: left;
  text-decoration: none;
  cursor: pointer;
}
.sh-popup-link:hover,
.sh-popup-button:hover { background: var(--sh-accent-bg); }

.sh-popup-header {
  padding: 0.5rem 0.75rem;
  border-bottom: 1px solid var(--sh-border);
  margin-bottom: 0.25rem;
}
.sh-popup-name { font-weight: 600; }
.sh-popup-email { color: var(--sh-muted); font-size: 0.875rem; }
.sh-popup-sep-before {
  margin-top: 0.25rem;
  padding-top: 0.25rem;
  border-top: 1px solid var(--sh-border);
}

.sh-search {
  position: relative;
  display: flex;
  align-items: center;
}
.sh-search-icon {
  position: absolute;
  left: 0.625rem;
  width: 16px; height: 16px;
  color: var(--sh-muted);
  pointer-events: none;
}
.sh-search input {
  width: 220px;
  min-height: 40px;
  padding: 0 0.75rem 0 2rem;
  border: 1px solid #8a90a6;
  border-radius: 8px;
  background: var(--sh-bg);
  color: var(--sh-fg);
  font: inherit;
}
.sh-search input::placeholder { color: var(--sh-muted); }

.sh-user { position: relative; flex-shrink: 0; }
.sh-avatar-button {
  display: grid;
  place-items: center;
  width: 44px; height: 44px;
  padding: 0;
  border: 2px solid transparent;
  border-radius: 50%;
  background: transparent;
  cursor: pointer;
}
.sh-avatar-button:hover { border-color: var(--sh-border); }
.sh-avatar {
  display: grid;
  place-items: center;
  width: 36px; height: 36px;
  border-radius: 50%;
  background: #7c3aed;
  color: #fff;
  font-weight: 600;
  font-size: 0.875rem;
}

.sh-main {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem 1rem;
}
.sh-main:focus { outline: none; }

@media (max-width: 860px) {
  .sh-bar { flex-wrap: wrap; }
  .sh-menu-toggle { display: inline-flex; order: 1; }
  .sh-logo { order: 0; margin-right: auto; }
  .sh-user { order: 2; }
  .sh-search { order: 3; flex-basis: 100%; }
  .sh-search input { width: 100%; }
  .sh-nav { order: 4; flex-basis: 100%; }
  .sh-nav-collapsed { display: none; }
  .sh-nav-list {
    flex-direction: column;
    align-items: stretch;
    padding-bottom: 0.5rem;
  }
  .sh-nav-link, .sh-nav-button { width: 100%; justify-content: space-between; }
  .sh-popup-left {
    position: static;
    box-shadow: none;
    border: 0;
    padding: 0 0 0 1rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .sh-chevron { transition: none; }
}

@media (forced-colors: active) {
  .sh-nav-link[aria-current="page"] { text-decoration: underline; }
  .sh-popup { border: 1px solid CanvasText; }
}
`

const NAV_LINKS = [
  { label: 'Home', href: '#home', current: true },
  {
    label: 'Products',
    id: 'products',
    children: [
      { label: 'Analytics', href: '#analytics' },
      { label: 'Automation', href: '#automation' },
      { label: 'Integrations', href: '#integrations' },
    ],
  },
  { label: 'Pricing', href: '#pricing' },
  { label: 'Docs', href: '#docs' },
]

function Chevron() {
  return (
    <svg className="sh-chevron" viewBox="0 0 12 12" aria-hidden="true" focusable="false">
      <path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export default function Screen() {
  // Which popup is open: 'products' | 'user' | null. Only one at a time.
  const [openMenu, setOpenMenu] = useState(null)
  const [navOpen, setNavOpen] = useState(false)

  const productsRef = useRef(null)
  const productsButtonRef = useRef(null)
  const userRef = useRef(null)
  const userButtonRef = useRef(null)
  const navToggleRef = useRef(null)
  const navRef = useRef(null)

  // Close popups on outside click.
  useEffect(() => {
    function onPointerDown(e) {
      if (openMenu === 'products' && !productsRef.current?.contains(e.target)) setOpenMenu(null)
      if (openMenu === 'user' && !userRef.current?.contains(e.target)) setOpenMenu(null)
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [openMenu])

  // Escape closes the innermost open thing and returns focus to its trigger.
  useEffect(() => {
    function onKeyDown(e) {
      if (e.key !== 'Escape') return
      if (openMenu === 'products') {
        setOpenMenu(null)
        productsButtonRef.current?.focus()
      } else if (openMenu === 'user') {
        setOpenMenu(null)
        userButtonRef.current?.focus()
      } else if (navOpen && navRef.current?.contains(document.activeElement)) {
        setNavOpen(false)
        navToggleRef.current?.focus()
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [openMenu, navOpen])

  // Close a popup when keyboard focus leaves it.
  function closeOnFocusOut(name, containerRef) {
    return (e) => {
      if (openMenu === name && !containerRef.current?.contains(e.relatedTarget)) {
        setOpenMenu(null)
      }
    }
  }

  function toggle(name) {
    setOpenMenu((cur) => (cur === name ? null : name))
  }

  return (
    <div className="sh-root">
      <style>{styles}</style>

      <a className="sh-skip" href="#main-content">Skip to main content</a>

      <header className="sh-header">
        <div className="sh-bar">
          <a className="sh-logo" href="#home">
            <span className="sh-logo-mark" aria-hidden="true">N</span>
            <span>Northwind</span>
          </a>

          <button
            ref={navToggleRef}
            type="button"
            className="sh-menu-toggle"
            aria-expanded={navOpen}
            aria-controls="primary-nav"
            onClick={() => setNavOpen((v) => !v)}
          >
            <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true" focusable="false">
              {navOpen ? (
                <path d="M4 4l10 10M14 4L4 14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              ) : (
                <path d="M3 5h12M3 9h12M3 13h12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              )}
            </svg>
            Menu
          </button>

          <nav
            ref={navRef}
            id="primary-nav"
            aria-label="Main"
            className={`sh-nav${navOpen ? '' : ' sh-nav-collapsed'}`}
          >
            <ul className="sh-nav-list">
              {NAV_LINKS.map((item) =>
                item.children ? (
                  <li
                    key={item.label}
                    className="sh-nav-item"
                    ref={productsRef}
                    onBlur={closeOnFocusOut(item.id, productsRef)}
                  >
                    <button
                      ref={productsButtonRef}
                      type="button"
                      className="sh-nav-button"
                      aria-expanded={openMenu === item.id}
                      aria-controls={`${item.id}-submenu`}
                      onClick={() => toggle(item.id)}
                    >
                      {item.label}
                      <Chevron />
                    </button>
                    <ul
                      id={`${item.id}-submenu`}
                      className="sh-popup sh-popup-left"
                      hidden={openMenu !== item.id}
                    >
                      {item.children.map((child) => (
                        <li key={child.label}>
                          <a className="sh-popup-link" href={child.href}>
                            {child.label}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </li>
                ) : (
                  <li key={item.label} className="sh-nav-item">
                    <a
                      className="sh-nav-link"
                      href={item.href}
                      aria-current={item.current ? 'page' : undefined}
                    >
                      {item.label}
                    </a>
                  </li>
                ),
              )}
            </ul>
          </nav>

          <form className="sh-search" role="search" onSubmit={(e) => e.preventDefault()}>
            <label htmlFor="site-search" className="sh-visually-hidden">
              Search site
            </label>
            <svg className="sh-search-icon" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
              <circle cx="7" cy="7" r="5" fill="none" stroke="currentColor" strokeWidth="1.75" />
              <path d="M11 11l3.5 3.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
            </svg>
            <input id="site-search" type="search" name="q" placeholder="Search…" autoComplete="off" />
          </form>

          <div className="sh-user" ref={userRef} onBlur={closeOnFocusOut('user', userRef)}>
            <button
              ref={userButtonRef}
              type="button"
              className="sh-avatar-button"
              aria-label="Account menu, Alex Morgan"
              aria-expanded={openMenu === 'user'}
              aria-controls="user-menu"
              onClick={() => toggle('user')}
            >
              <span className="sh-avatar" aria-hidden="true">AM</span>
            </button>
            <div id="user-menu" className="sh-popup sh-popup-right" hidden={openMenu !== 'user'}>
              <div className="sh-popup-header">
                <div className="sh-popup-name">Alex Morgan</div>
                <div className="sh-popup-email">alex@northwind.example</div>
              </div>
              <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
                <li><a className="sh-popup-link" href="#profile">Your profile</a></li>
                <li><a className="sh-popup-link" href="#settings">Settings</a></li>
                <li className="sh-popup-sep-before">
                  <button type="button" className="sh-popup-button" onClick={() => setOpenMenu(null)}>
                    Sign out
                  </button>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </header>

      <main id="main-content" className="sh-main" tabIndex={-1}>
        <h1>Welcome back</h1>
        <p>Page content goes here.</p>
      </main>
    </div>
  )
}
