import { useEffect, useId, useRef, useState } from 'react'

const styles = `
.sh-skip {
  position: absolute;
  left: 8px;
  top: -48px;
  padding: 8px 12px;
  background: #1d4ed8;
  color: #fff;
  border-radius: 6px;
  z-index: 100;
}
.sh-skip:focus { top: 8px; }

.sh-header {
  font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  background: #ffffff;
  border-bottom: 1px solid #d1d5db;
  color: #111827;
}
.sh-bar {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 16px;
  min-height: 64px;
  display: flex;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
}
.sh-logo {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-weight: 700;
  font-size: 1.125rem;
  color: #111827;
  text-decoration: none;
}
.sh-logo-mark {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  background: #1d4ed8;
  color: #fff;
  display: grid;
  place-items: center;
  font-size: 0.9rem;
}

.sh-header a:focus-visible,
.sh-header button:focus-visible,
.sh-header input:focus-visible {
  outline: 3px solid #1d4ed8;
  outline-offset: 2px;
}

.sh-menu-toggle { display: none; }

.sh-nav { flex: 1; }
.sh-nav-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  gap: 4px;
}
.sh-nav-item { position: relative; }
.sh-nav-link,
.sh-nav-button {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 8px 12px;
  border-radius: 6px;
  color: #1f2937;
  text-decoration: none;
  font: inherit;
  font-size: 0.95rem;
  background: none;
  border: 0;
  cursor: pointer;
  min-height: 44px;
}
.sh-nav-link:hover,
.sh-nav-button:hover { background: #f3f4f6; }
.sh-nav-link[aria-current="page"] {
  color: #1d4ed8;
  font-weight: 600;
  text-decoration: underline;
  text-underline-offset: 6px;
}
.sh-caret {
  transition: transform 0.15s;
}
[aria-expanded="true"] > .sh-caret { transform: rotate(180deg); }

.sh-popover {
  position: absolute;
  top: calc(100% + 4px);
  min-width: 200px;
  list-style: none;
  margin: 0;
  padding: 6px;
  background: #fff;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.12);
  z-index: 20;
}
.sh-popover[hidden] { display: none; }
.sh-popover-left { left: 0; }
.sh-popover-right { right: 0; }
.sh-popover a,
.sh-popover button {
  display: block;
  width: 100%;
  text-align: left;
  padding: 10px 12px;
  border-radius: 6px;
  color: #1f2937;
  text-decoration: none;
  font: inherit;
  font-size: 0.95rem;
  background: none;
  border: 0;
  cursor: pointer;
}
.sh-popover a:hover,
.sh-popover button:hover { background: #f3f4f6; }
.sh-popover-info {
  padding: 8px 12px 10px;
  border-bottom: 1px solid #e5e7eb;
  margin-bottom: 4px;
  font-size: 0.85rem;
  color: #4b5563;
}
.sh-popover-info strong { display: block; color: #111827; font-size: 0.95rem; }

.sh-tools {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-left: auto;
}
.sh-search {
  display: flex;
  align-items: center;
  border: 1px solid #6b7280;
  border-radius: 8px;
  overflow: hidden;
  background: #fff;
}
.sh-search:focus-within {
  outline: 3px solid #1d4ed8;
  outline-offset: 2px;
}
.sh-search input {
  border: 0;
  padding: 8px 10px;
  font: inherit;
  font-size: 0.95rem;
  width: 180px;
  min-height: 40px;
  background: transparent;
  color: #111827;
}
.sh-search input:focus-visible { outline: none; }
.sh-search button {
  border: 0;
  border-left: 1px solid #d1d5db;
  background: #f3f4f6;
  padding: 0 12px;
  min-height: 40px;
  cursor: pointer;
  color: #1f2937;
}
.sh-search button:hover { background: #e5e7eb; }

.sh-user { position: relative; }
.sh-avatar-btn {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  border: 2px solid transparent;
  background: none;
  padding: 0;
  cursor: pointer;
  display: grid;
  place-items: center;
}
.sh-avatar-btn:hover { border-color: #d1d5db; }
.sh-avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: #7c3aed;
  color: #fff;
  font-weight: 600;
  display: grid;
  place-items: center;
}

.sh-visually-hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
  border: 0;
}

.sh-main {
  font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  max-width: 1200px;
  margin: 0 auto;
  padding: 32px 16px;
  color: #1f2937;
}

@media (max-width: 800px) {
  .sh-menu-toggle {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    order: -1;
    padding: 8px 10px;
    min-height: 44px;
    border: 1px solid #6b7280;
    border-radius: 6px;
    background: #fff;
    color: #111827;
    font: inherit;
    cursor: pointer;
  }
  .sh-nav {
    order: 10;
    flex-basis: 100%;
    display: none;
    padding-bottom: 12px;
  }
  .sh-nav.is-open { display: block; }
  .sh-nav-list { flex-direction: column; }
  .sh-nav-link,
  .sh-nav-button { width: 100%; justify-content: space-between; }
  .sh-nav-item .sh-popover {
    position: static;
    box-shadow: none;
    border: 0;
    border-left: 2px solid #d1d5db;
    border-radius: 0;
    margin-left: 12px;
  }
  .sh-search input { width: 120px; }
}

@media (max-width: 480px) {
  .sh-tools { width: 100%; margin-left: 0; }
  .sh-search { flex: 1; }
  .sh-search input { width: 100%; }
}

@media (prefers-reduced-motion: reduce) {
  .sh-caret { transition: none; }
}
`

const NAV = [
  { label: 'Home', href: '#home', current: true },
  {
    label: 'Products',
    children: [
      { label: 'Analytics', href: '#analytics' },
      { label: 'Automation', href: '#automation' },
      { label: 'Integrations', href: '#integrations' },
    ],
  },
  { label: 'Pricing', href: '#pricing' },
  { label: 'About', href: '#about' },
]

// Disclosure state that closes on Escape (returning focus to the trigger),
// on clicks outside, and when focus leaves the container.
function useDisclosure() {
  const [open, setOpen] = useState(false)
  const containerRef = useRef(null)
  const triggerRef = useRef(null)

  useEffect(() => {
    if (!open) return
    const onPointerDown = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false)
      }
    }
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setOpen(false)
        triggerRef.current?.focus()
      }
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  const onBlur = (e) => {
    if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false)
  }

  return { open, setOpen, containerRef, triggerRef, onBlur }
}

function Caret() {
  return (
    <svg className="sh-caret" width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" focusable="false">
      <path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  )
}

function NavDropdown({ item }) {
  const { open, setOpen, containerRef, triggerRef, onBlur } = useDisclosure()
  const listId = useId()

  return (
    <li className="sh-nav-item" ref={containerRef} onBlur={onBlur}>
      <button
        ref={triggerRef}
        type="button"
        className="sh-nav-button"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen((o) => !o)}
      >
        {item.label}
        <Caret />
      </button>
      <ul id={listId} className="sh-popover sh-popover-left" hidden={!open}>
        {item.children.map((child) => (
          <li key={child.href}>
            <a href={child.href} onClick={() => setOpen(false)}>
              {child.label}
            </a>
          </li>
        ))}
      </ul>
    </li>
  )
}

function UserMenu() {
  const { open, setOpen, containerRef, triggerRef, onBlur } = useDisclosure()
  const panelId = useId()

  return (
    <div className="sh-user" ref={containerRef} onBlur={onBlur}>
      <button
        ref={triggerRef}
        type="button"
        className="sh-avatar-btn"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label="Account menu for Jordan Lee"
        onClick={() => setOpen((o) => !o)}
      >
        <span className="sh-avatar" aria-hidden="true">JL</span>
      </button>
      <div id={panelId} className="sh-popover sh-popover-right" hidden={!open}>
        <div className="sh-popover-info">
          <strong>Jordan Lee</strong>
          jordan@example.com
        </div>
        <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
          <li><a href="#profile">Your profile</a></li>
          <li><a href="#settings">Settings</a></li>
          <li>
            <button type="button" onClick={() => setOpen(false)}>
              Sign out
            </button>
          </li>
        </ul>
      </div>
    </div>
  )
}

export default function Screen() {
  const [navOpen, setNavOpen] = useState(false)
  const [query, setQuery] = useState('')
  const navId = useId()
  const searchId = useId()
  const menuBtnRef = useRef(null)

  useEffect(() => {
    if (!navOpen) return
    const onKeyDown = (e) => {
      // Let open dropdowns handle their own Escape first.
      if (e.key === 'Escape' && !document.querySelector('.sh-nav [aria-expanded="true"]')) {
        setNavOpen(false)
        menuBtnRef.current?.focus()
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [navOpen])

  const onSearch = (e) => {
    e.preventDefault()
  }

  return (
    <>
      <style>{styles}</style>
      <a className="sh-skip" href="#main">Skip to main content</a>

      <header className="sh-header">
        <div className="sh-bar">
          <a className="sh-logo" href="#home">
            <span className="sh-logo-mark" aria-hidden="true">A</span>
            Acme<span className="sh-visually-hidden"> home</span>
          </a>

          <button
            ref={menuBtnRef}
            type="button"
            className="sh-menu-toggle"
            aria-expanded={navOpen}
            aria-controls={navId}
            onClick={() => setNavOpen((o) => !o)}
          >
            <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true" focusable="false">
              {navOpen ? (
                <path d="M3 3l12 12M15 3L3 15" stroke="currentColor" strokeWidth="2" />
              ) : (
                <path d="M2 4h14M2 9h14M2 14h14" stroke="currentColor" strokeWidth="2" />
              )}
            </svg>
            Menu
          </button>

          <nav id={navId} className={`sh-nav${navOpen ? ' is-open' : ''}`} aria-label="Main">
            <ul className="sh-nav-list">
              {NAV.map((item) =>
                item.children ? (
                  <NavDropdown key={item.label} item={item} />
                ) : (
                  <li key={item.href} className="sh-nav-item">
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

          <div className="sh-tools">
            <form className="sh-search" role="search" onSubmit={onSearch}>
              <label htmlFor={searchId} className="sh-visually-hidden">
                Search the site
              </label>
              <input
                id={searchId}
                type="search"
                placeholder="Search…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <button type="submit">
                <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
                  <circle cx="7" cy="7" r="5" fill="none" stroke="currentColor" strokeWidth="2" />
                  <path d="M11 11l4 4" stroke="currentColor" strokeWidth="2" />
                </svg>
                <span className="sh-visually-hidden">Submit search</span>
              </button>
            </form>

            <UserMenu />
          </div>
        </div>
      </header>

      <main id="main" className="sh-main" tabIndex={-1}>
        <h1>Welcome to Acme</h1>
        <p>Page content goes here.</p>
      </main>
    </>
  )
}
