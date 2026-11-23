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
  { label: 'About', href: '#about' },
]

const USER_LINKS = [
  { label: 'Profile', href: '#profile' },
  { label: 'Settings', href: '#settings' },
  { label: 'Sign out', href: '#sign-out' },
]

const styles = `
  .hdr, .hdr * { box-sizing: border-box; }
  .hdr {
    --hdr-bg: #ffffff;
    --hdr-fg: #1a1a2e;
    --hdr-muted: #4a4a5e;
    --hdr-accent: #0b5cad;
    --hdr-border: #d0d4dc;
    --hdr-hover: #eef3fa;
    font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
    color: var(--hdr-fg);
    background: var(--hdr-bg);
    border-bottom: 1px solid var(--hdr-border);
    position: relative;
  }
  .skip-link {
    position: absolute;
    left: 0.5rem;
    top: -3rem;
    padding: 0.5rem 1rem;
    background: var(--hdr-accent);
    color: #fff;
    border-radius: 4px;
    z-index: 100;
    text-decoration: none;
  }
  .skip-link:focus { top: 0.5rem; }
  .hdr-inner {
    max-width: 1200px;
    margin: 0 auto;
    padding: 0.5rem 1rem;
    display: flex;
    align-items: center;
    gap: 1rem;
    min-height: 64px;
  }
  .hdr a, .hdr button { font: inherit; color: inherit; }
  .hdr :focus-visible {
    outline: 3px solid var(--hdr-accent);
    outline-offset: 2px;
    border-radius: 4px;
  }
  .logo {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    font-weight: 700;
    font-size: 1.2rem;
    text-decoration: none;
    flex-shrink: 0;
  }
  .logo-mark {
    width: 32px; height: 32px;
    border-radius: 8px;
    background: var(--hdr-accent);
    color: #fff;
    display: grid; place-items: center;
    font-size: 1rem;
  }
  .menu-toggle {
    display: none;
    align-items: center;
    justify-content: center;
    width: 44px; height: 44px;
    background: transparent;
    border: 1px solid var(--hdr-border);
    border-radius: 6px;
    cursor: pointer;
  }
  .nav { flex: 1; }
  .nav-list {
    list-style: none;
    margin: 0; padding: 0;
    display: flex;
    align-items: center;
    gap: 0.25rem;
  }
  .nav-item { position: relative; }
  .nav-link {
    display: inline-flex;
    align-items: center;
    gap: 0.25rem;
    min-height: 44px;
    padding: 0.5rem 0.75rem;
    border-radius: 6px;
    text-decoration: none;
    background: transparent;
    border: 0;
    cursor: pointer;
  }
  .nav-link:hover { background: var(--hdr-hover); }
  .nav-link[aria-current="page"] {
    color: var(--hdr-accent);
    font-weight: 600;
    text-decoration: underline;
    text-underline-offset: 6px;
    text-decoration-thickness: 2px;
  }
  .chevron { transition: transform 0.15s; }
  [aria-expanded="true"] > .chevron { transform: rotate(180deg); }
  .dropdown {
    position: absolute;
    top: calc(100% + 4px);
    left: 0;
    min-width: 200px;
    list-style: none;
    margin: 0;
    padding: 0.25rem;
    background: var(--hdr-bg);
    border: 1px solid var(--hdr-border);
    border-radius: 8px;
    box-shadow: 0 8px 24px rgba(0,0,0,0.12);
    z-index: 50;
  }
  .dropdown.align-right { left: auto; right: 0; }
  .dropdown a {
    display: block;
    padding: 0.6rem 0.75rem;
    border-radius: 6px;
    text-decoration: none;
  }
  .dropdown a:hover { background: var(--hdr-hover); }
  .search { display: flex; align-items: center; }
  .search-field { position: relative; display: flex; align-items: center; }
  .search-icon {
    position: absolute; left: 0.6rem;
    color: var(--hdr-muted);
    pointer-events: none;
  }
  .search input {
    width: 220px;
    min-height: 40px;
    padding: 0.5rem 0.75rem 0.5rem 2rem;
    border: 1px solid #767680;
    border-radius: 6px 0 0 6px;
    font: inherit;
    color: var(--hdr-fg);
  }
  .search-submit {
    min-height: 40px;
    padding: 0 0.75rem;
    border: 1px solid var(--hdr-accent);
    background: var(--hdr-accent);
    color: #fff !important;
    border-radius: 0 6px 6px 0;
    cursor: pointer;
  }
  .user { position: relative; flex-shrink: 0; }
  .avatar-btn {
    width: 44px; height: 44px;
    border-radius: 50%;
    border: 2px solid var(--hdr-border);
    background: #3d2c8d;
    color: #fff !important;
    font-weight: 600;
    cursor: pointer;
    display: grid; place-items: center;
    padding: 0;
  }
  .user-info {
    padding: 0.6rem 0.75rem;
    border-bottom: 1px solid var(--hdr-border);
    margin-bottom: 0.25rem;
    font-size: 0.875rem;
    color: var(--hdr-muted);
  }
  .user-info strong { display: block; color: var(--hdr-fg); font-size: 1rem; }
  .visually-hidden {
    position: absolute !important;
    width: 1px; height: 1px;
    padding: 0; margin: -1px;
    overflow: hidden;
    clip: rect(0 0 0 0);
    white-space: nowrap;
    border: 0;
  }

  @media (max-width: 900px) {
    .search input { width: 150px; }
  }

  @media (max-width: 768px) {
    .hdr-inner { flex-wrap: wrap; }
    .menu-toggle { display: inline-flex; order: 3; }
    .logo { order: 1; margin-right: auto; }
    .user { order: 4; }
    .search { order: 5; width: 100%; }
    .search-field { flex: 1; }
    .search input { width: 100%; }
    .nav { order: 6; width: 100%; flex-basis: 100%; }
    .nav[data-open="false"] { display: none; }
    .nav-list {
      flex-direction: column;
      align-items: stretch;
      padding-bottom: 0.5rem;
    }
    .nav-link { width: 100%; justify-content: space-between; }
    .nav-item .dropdown {
      position: static;
      box-shadow: none;
      border: 0;
      border-left: 2px solid var(--hdr-border);
      border-radius: 0;
      margin-left: 0.75rem;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .chevron { transition: none; }
  }
`

function Chevron() {
  return (
    <svg className="chevron" width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" focusable="false">
      <path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  )
}

// Disclosure state: closes on Escape (returning focus to the trigger)
// and when a click or focus moves outside the container.
function useDisclosure() {
  const [open, setOpen] = useState(false)
  const containerRef = useRef(null)
  const triggerRef = useRef(null)

  useEffect(() => {
    if (!open) return
    function onPointerDown(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) setOpen(false)
    }
    function onKeyDown(e) {
      if (e.key === 'Escape') {
        // Captured first so one Escape closes only the innermost open panel.
        e.stopPropagation()
        setOpen(false)
        triggerRef.current?.focus()
      }
    }
    function onFocusIn(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKeyDown, true)
    document.addEventListener('focusin', onFocusIn)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown, true)
      document.removeEventListener('focusin', onFocusIn)
    }
  }, [open])

  return { open, setOpen, containerRef, triggerRef }
}

function NavDropdown({ item }) {
  const { open, setOpen, containerRef, triggerRef } = useDisclosure()
  const listId = useId()

  return (
    <li className="nav-item" ref={containerRef}>
      <button
        ref={triggerRef}
        type="button"
        className="nav-link"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen((o) => !o)}
      >
        {item.label}
        <Chevron />
      </button>
      <ul id={listId} className="dropdown" hidden={!open}>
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
  const { open, setOpen, containerRef, triggerRef } = useDisclosure()
  const panelId = useId()

  return (
    <div className="user" ref={containerRef}>
      <button
        ref={triggerRef}
        type="button"
        className="avatar-btn"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((o) => !o)}
      >
        <span aria-hidden="true">JD</span>
        <span className="visually-hidden">Account menu for Jordan Doe</span>
      </button>
      <div id={panelId} className="dropdown align-right" hidden={!open}>
        <div className="user-info">
          <strong>Jordan Doe</strong>
          jordan@example.com
        </div>
        <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
          {USER_LINKS.map((link) => (
            <li key={link.href}>
              <a href={link.href} onClick={() => setOpen(false)}>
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
  const navId = useId()
  const searchId = useId()
  const toggleRef = useRef(null)

  // Close the collapsed nav with Escape and return focus to its toggle.
  useEffect(() => {
    if (!navOpen) return
    function onKeyDown(e) {
      if (e.key === 'Escape') {
        setNavOpen(false)
        toggleRef.current?.focus()
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [navOpen])

  return (
    <>
      <style>{styles}</style>
      <header className="hdr">
        <a className="skip-link" href="#main-content">
          Skip to main content
        </a>
        <div className="hdr-inner">
          <a className="logo" href="#home">
            <span className="logo-mark" aria-hidden="true">A</span>
            <span>Acme</span>
            <span className="visually-hidden">, home</span>
          </a>

          <button
            ref={toggleRef}
            type="button"
            className="menu-toggle"
            aria-expanded={navOpen}
            aria-controls={navId}
            onClick={() => setNavOpen((o) => !o)}
          >
            <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              {navOpen ? (
                <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" fill="none" />
              ) : (
                <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="2" fill="none" />
              )}
            </svg>
            <span className="visually-hidden">Menu</span>
          </button>

          <nav id={navId} className="nav" aria-label="Main" data-open={navOpen}>
            <ul className="nav-list">
              {NAV_LINKS.map((item) =>
                item.children ? (
                  <NavDropdown key={item.label} item={item} />
                ) : (
                  <li key={item.href} className="nav-item">
                    <a
                      className="nav-link"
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

          <form className="search" role="search" onSubmit={(e) => e.preventDefault()}>
            <label htmlFor={searchId} className="visually-hidden">
              Search the site
            </label>
            <div className="search-field">
              <svg className="search-icon" width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" fill="none" />
                <path d="M20 20l-4-4" stroke="currentColor" strokeWidth="2" />
              </svg>
              <input
                id={searchId}
                type="search"
                name="q"
                placeholder="Search…"
                autoComplete="off"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            <button type="submit" className="search-submit">
              Search
            </button>
          </form>

          <UserMenu />
        </div>
      </header>
      <main id="main-content" tabIndex={-1} style={{ padding: '2rem 1rem', maxWidth: 1200, margin: '0 auto' }}>
        <h1>Welcome</h1>
        <p>Page content goes here.</p>
      </main>
    </>
  )
}
