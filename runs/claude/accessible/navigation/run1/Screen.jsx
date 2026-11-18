import { useEffect, useId, useRef, useState } from 'react'

const NAV_LINKS = [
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
  { label: 'Support', href: '#support' },
]

const USER_LINKS = [
  { label: 'Your profile', href: '#profile' },
  { label: 'Settings', href: '#settings' },
  { label: 'Sign out', href: '#sign-out' },
]

const styles = `
.sh-root {
  --sh-text: #1b1b1f;
  --sh-muted: #4a4a55;
  --sh-bg: #ffffff;
  --sh-border: #767680;
  --sh-accent: #0b4f8a;
  --sh-accent-bg: #e8f0f9;
  --sh-focus: #1a5fb4;
  font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  color: var(--sh-text);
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
  padding: 0.75rem 1rem;
  background: var(--sh-accent);
  color: #fff;
  font-weight: 600;
  border-radius: 4px;
}
.sh-skip:focus { top: 0.5rem; }

.sh-root a:focus-visible,
.sh-root button:focus-visible,
.sh-root input:focus-visible {
  outline: 3px solid var(--sh-focus);
  outline-offset: 2px;
}

.sh-header {
  background: var(--sh-bg);
  border-bottom: 1px solid var(--sh-border);
}
.sh-bar {
  max-width: 80rem;
  margin: 0 auto;
  padding: 0.5rem 1rem;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem 1.5rem;
}

.sh-logo {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  min-height: 44px;
  color: var(--sh-text);
  font-weight: 700;
  font-size: 1.25rem;
  text-decoration: none;
}

.sh-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
  min-height: 44px;
  min-width: 44px;
  padding: 0.5rem 0.75rem;
  border: 1px solid transparent;
  border-radius: 6px;
  background: transparent;
  color: inherit;
  font: inherit;
  cursor: pointer;
}
.sh-btn:hover { background: var(--sh-accent-bg); }

.sh-menu-toggle {
  display: none;
  border-color: var(--sh-border);
  margin-left: auto;
}

.sh-nav { flex: 1 1 auto; }
.sh-nav-list {
  list-style: none;
  margin: 0; padding: 0;
  display: flex;
  align-items: center;
  gap: 0.25rem;
}
.sh-nav-item { position: relative; }
.sh-nav-link {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  padding: 0.5rem 0.75rem;
  border-radius: 6px;
  color: var(--sh-text);
  text-decoration: none;
  font-weight: 500;
}
.sh-nav-link:hover { background: var(--sh-accent-bg); text-decoration: underline; }
.sh-nav-link[aria-current="page"] {
  color: var(--sh-accent);
  font-weight: 700;
  text-decoration: underline;
  text-decoration-thickness: 2px;
  text-underline-offset: 6px;
}

.sh-chevron {
  width: 0.75rem; height: 0.75rem;
  transition: transform 0.15s ease;
}
[aria-expanded="true"] > .sh-chevron { transform: rotate(180deg); }

.sh-popup {
  position: absolute;
  top: calc(100% + 0.25rem);
  left: 0;
  z-index: 20;
  min-width: 12rem;
  margin: 0;
  padding: 0.375rem;
  list-style: none;
  background: var(--sh-bg);
  border: 1px solid var(--sh-border);
  border-radius: 8px;
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.15);
}
.sh-popup[hidden] { display: none; }
.sh-popup-right { left: auto; right: 0; }
.sh-popup a {
  display: flex;
  align-items: center;
  min-height: 44px;
  padding: 0.5rem 0.75rem;
  border-radius: 4px;
  color: var(--sh-text);
  text-decoration: none;
}
.sh-popup a:hover { background: var(--sh-accent-bg); text-decoration: underline; }
.sh-popup-heading {
  padding: 0.5rem 0.75rem;
  border-bottom: 1px solid #d0d0d7;
  margin-bottom: 0.25rem;
  color: var(--sh-muted);
  font-size: 0.875rem;
}
.sh-popup-heading strong { display: block; color: var(--sh-text); font-size: 1rem; }

.sh-tools {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-left: auto;
}

.sh-search {
  display: flex;
  align-items: stretch;
}
.sh-search input {
  min-height: 44px;
  width: 14rem;
  padding: 0.5rem 0.75rem;
  border: 1px solid var(--sh-border);
  border-right: 0;
  border-radius: 6px 0 0 6px;
  font: inherit;
  color: var(--sh-text);
  background: var(--sh-bg);
}
.sh-search input::placeholder { color: var(--sh-muted); opacity: 1; }
.sh-search button {
  min-height: 44px;
  padding: 0.5rem 0.875rem;
  border: 1px solid var(--sh-accent);
  border-radius: 0 6px 6px 0;
  background: var(--sh-accent);
  color: #fff;
  font: inherit;
  font-weight: 600;
  cursor: pointer;
}
.sh-search button:hover { background: #083b68; }

.sh-user { position: relative; }
.sh-avatar-btn {
  padding: 0.25rem;
  border-radius: 999px;
  border: 1px solid var(--sh-border);
}
.sh-avatar {
  display: block;
  width: 2.25rem; height: 2.25rem;
  border-radius: 50%;
  color: var(--sh-accent);
}

.sh-main { max-width: 80rem; margin: 0 auto; padding: 2rem 1rem; }

@media (max-width: 960px) {
  .sh-menu-toggle { display: inline-flex; }
  .sh-tools { margin-left: 0; }
  .sh-nav {
    order: 10;
    flex-basis: 100%;
    display: none;
  }
  .sh-nav.is-open { display: block; }
  .sh-nav-list {
    flex-direction: column;
    align-items: stretch;
    padding-bottom: 0.5rem;
  }
  .sh-nav-link { width: 100%; justify-content: space-between; }
  .sh-popup {
    position: static;
    box-shadow: none;
    border: 0;
    border-left: 3px solid var(--sh-accent-bg);
    border-radius: 0;
    margin-left: 0.75rem;
  }
  .sh-search { order: 9; flex-basis: 100%; }
  .sh-search input { flex: 1 1 auto; width: auto; min-width: 0; }
  .sh-user .sh-popup {
    position: absolute;
    border: 1px solid var(--sh-border);
    border-radius: 8px;
    box-shadow: 0 6px 20px rgba(0, 0, 0, 0.15);
    margin-left: 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .sh-chevron { transition: none; }
}

@media (forced-colors: active) {
  .sh-popup, .sh-avatar-btn, .sh-menu-toggle { border: 1px solid CanvasText; }
  .sh-nav-link[aria-current="page"] { text-decoration: underline; }
}
`

function Chevron() {
  return (
    <svg className="sh-chevron" viewBox="0 0 12 12" aria-hidden="true" focusable="false">
      <path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="2" />
    </svg>
  )
}

/**
 * Disclosure pattern: a button that toggles a list of links.
 * Closes on Escape (returning focus to the button), on outside click,
 * and when focus leaves the widget.
 */
function useDisclosure() {
  const [open, setOpen] = useState(false)
  const containerRef = useRef(null)
  const buttonRef = useRef(null)

  useEffect(() => {
    if (!open) return
    function onPointerDown(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false)
      }
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [open])

  function onKeyDown(e) {
    if (e.key === 'Escape' && open) {
      e.stopPropagation()
      setOpen(false)
      buttonRef.current?.focus()
    }
  }

  function onBlur(e) {
    if (open && !e.currentTarget.contains(e.relatedTarget)) {
      setOpen(false)
    }
  }

  return { open, setOpen, containerRef, buttonRef, onKeyDown, onBlur }
}

function NavDropdown({ item }) {
  const d = useDisclosure()
  const listId = useId()

  return (
    <li
      className="sh-nav-item"
      ref={d.containerRef}
      onKeyDown={d.onKeyDown}
      onBlur={d.onBlur}
    >
      <button
        type="button"
        ref={d.buttonRef}
        className="sh-btn sh-nav-link"
        aria-expanded={d.open}
        aria-controls={listId}
        onClick={() => d.setOpen((o) => !o)}
      >
        {item.label}
        <Chevron />
      </button>
      <ul id={listId} className="sh-popup" hidden={!d.open}>
        {item.children.map((child) => (
          <li key={child.href}>
            <a href={child.href} onClick={() => d.setOpen(false)}>
              {child.label}
            </a>
          </li>
        ))}
      </ul>
    </li>
  )
}

function UserMenu() {
  const d = useDisclosure()
  const menuId = useId()

  return (
    <div
      className="sh-user"
      ref={d.containerRef}
      onKeyDown={d.onKeyDown}
      onBlur={d.onBlur}
    >
      <button
        type="button"
        ref={d.buttonRef}
        className="sh-btn sh-avatar-btn"
        aria-expanded={d.open}
        aria-controls={menuId}
        aria-label="Account menu, Jane Doe"
        onClick={() => d.setOpen((o) => !o)}
      >
        <svg className="sh-avatar" viewBox="0 0 36 36" aria-hidden="true" focusable="false">
          <circle cx="18" cy="18" r="18" fill="currentColor" />
          <circle cx="18" cy="14" r="6" fill="#ffffff" />
          <path d="M6 31c2-6 7-9 12-9s10 3 12 9" fill="#ffffff" />
        </svg>
      </button>
      <div id={menuId} className="sh-popup sh-popup-right" hidden={!d.open}>
        <p className="sh-popup-heading">
          <strong>Jane Doe</strong>
          jane.doe@example.com
        </p>
        <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
          {USER_LINKS.map((link) => (
            <li key={link.href}>
              <a href={link.href} onClick={() => d.setOpen(false)}>
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

export default function Screen() {
  const [navOpen, setNavOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('')
  const toggleRef = useRef(null)
  const navId = useId()
  const searchId = useId()

  // Close the mobile nav when the viewport grows past the breakpoint.
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 961px)')
    const onChange = (e) => e.matches && setNavOpen(false)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  function onNavKeyDown(e) {
    if (e.key === 'Escape' && navOpen) {
      setNavOpen(false)
      toggleRef.current?.focus()
    }
  }

  function onSearch(e) {
    e.preventDefault()
    const q = query.trim()
    setStatus(q ? `Searching for “${q}”` : 'Enter a search term')
  }

  return (
    <div className="sh-root">
      <style>{styles}</style>
      <a className="sh-skip" href="#main-content">
        Skip to main content
      </a>

      <header className="sh-header">
        <div className="sh-bar">
          <a className="sh-logo" href="#home">
            <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
              <rect width="32" height="32" rx="8" fill="#0b4f8a" />
              <path d="M9 22l7-12 7 12z" fill="#ffffff" />
            </svg>
            <span>Acme</span>
            <span className="sh-visually-hidden">, home</span>
          </a>

          <button
            type="button"
            ref={toggleRef}
            className="sh-btn sh-menu-toggle"
            aria-expanded={navOpen}
            aria-controls={navId}
            onClick={() => setNavOpen((o) => !o)}
          >
            <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true" focusable="false">
              {navOpen ? (
                <path d="M4 4l12 12M16 4L4 16" stroke="currentColor" strokeWidth="2" />
              ) : (
                <path d="M3 5h14M3 10h14M3 15h14" stroke="currentColor" strokeWidth="2" />
              )}
            </svg>
            Menu
          </button>

          <nav
            id={navId}
            aria-label="Main"
            className={`sh-nav${navOpen ? ' is-open' : ''}`}
            onKeyDown={onNavKeyDown}
          >
            <ul className="sh-nav-list">
              {NAV_LINKS.map((item) =>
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

          <form role="search" className="sh-search" onSubmit={onSearch}>
            <label htmlFor={searchId} className="sh-visually-hidden">
              Search site
            </label>
            <input
              id={searchId}
              type="search"
              name="q"
              placeholder="Search…"
              autoComplete="off"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <button type="submit">Search</button>
          </form>

          <div className="sh-tools">
            <UserMenu />
          </div>
        </div>
      </header>

      <main id="main-content" className="sh-main" tabIndex={-1}>
        <h1>Welcome to Acme</h1>
        <p role="status" aria-live="polite">
          {status}
        </p>
      </main>
    </div>
  )
}
