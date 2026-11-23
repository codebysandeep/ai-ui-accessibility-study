import { useEffect, useId, useRef, useState } from 'react'

const styles = `
.sh-root, .sh-root *, .sh-root *::before, .sh-root *::after { box-sizing: border-box; }
.sh-root {
  font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  font-size: 1rem;
  line-height: 1.5;
  color: #1b1b1f;
  background: #ffffff;
}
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
  background: #1b1b1f; color: #ffffff;
  font-weight: 600;
  border-radius: 4px;
  text-decoration: underline;
}
.sh-skip:focus { top: 0.5rem; }

.sh-root a:focus-visible,
.sh-root button:focus-visible,
.sh-root input:focus-visible {
  outline: 3px solid #0b57d0;
  outline-offset: 2px;
}

.sh-header {
  border-bottom: 1px solid #6b6b75;
  background: #ffffff;
}
.sh-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem 1.25rem;
  max-width: 80rem;
  margin: 0 auto;
  padding: 0.5rem 1rem;
}
.sh-logo {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  min-height: 44px;
  color: #1b1b1f;
  font-weight: 700;
  font-size: 1.25rem;
  text-decoration: none;
  border-radius: 4px;
}
.sh-logo svg { flex: none; }

.sh-menu-toggle { display: none; }

.sh-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.375rem;
  min-height: 44px;
  min-width: 44px;
  padding: 0.5rem 0.75rem;
  font: inherit;
  color: #1b1b1f;
  background: transparent;
  border: 1px solid transparent;
  border-radius: 6px;
  cursor: pointer;
}
.sh-btn:hover { background: #ececf1; }
.sh-btn-outline { border-color: #6b6b75; }

.sh-nav { flex: 1 1 auto; }
.sh-nav-list {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  list-style: none;
  margin: 0; padding: 0;
}
.sh-nav-item { position: relative; }
.sh-nav-link {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  padding: 0.5rem 0.75rem;
  color: #1b1b1f;
  text-decoration: none;
  border-radius: 6px;
}
.sh-nav-link:hover { background: #ececf1; text-decoration: underline; }
.sh-nav-link[aria-current="page"] {
  font-weight: 700;
  text-decoration: underline;
  text-decoration-thickness: 3px;
  text-underline-offset: 6px;
}

.sh-chevron { transition: transform 0.15s ease; }
[aria-expanded="true"] > .sh-chevron { transform: rotate(180deg); }

.sh-popup {
  position: absolute;
  top: calc(100% + 4px);
  left: 0;
  z-index: 50;
  min-width: 13rem;
  margin: 0;
  padding: 0.375rem;
  list-style: none;
  background: #ffffff;
  border: 1px solid #6b6b75;
  border-radius: 8px;
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.15);
}
.sh-popup[hidden] { display: none; }
.sh-popup-right { left: auto; right: 0; }
.sh-popup a, .sh-popup button {
  display: flex;
  align-items: center;
  width: 100%;
  min-height: 44px;
  padding: 0.5rem 0.75rem;
  font: inherit;
  text-align: left;
  color: #1b1b1f;
  background: transparent;
  border: 0;
  border-radius: 4px;
  text-decoration: none;
  cursor: pointer;
}
.sh-popup a:hover, .sh-popup button:hover { background: #ececf1; text-decoration: underline; }
.sh-popup-heading {
  padding: 0.5rem 0.75rem;
  border-bottom: 1px solid #c4c4cc;
  margin-bottom: 0.25rem;
}
.sh-popup-heading strong { display: block; }
.sh-popup-heading span { color: #4a4a55; font-size: 0.875rem; }

.sh-tools {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-left: auto;
}
.sh-search {
  display: flex;
  align-items: stretch;
}
.sh-search input {
  min-height: 44px;
  width: 14rem;
  max-width: 100%;
  padding: 0.5rem 0.75rem;
  font: inherit;
  color: #1b1b1f;
  background: #ffffff;
  border: 1px solid #6b6b75;
  border-right: 0;
  border-radius: 6px 0 0 6px;
}
.sh-search input::placeholder { color: #5c5c66; }
.sh-search .sh-btn {
  border: 1px solid #6b6b75;
  border-radius: 0 6px 6px 0;
}
.sh-user { position: relative; }
.sh-avatar {
  padding: 0;
  border-radius: 50%;
  border: 2px solid #6b6b75;
}
.sh-avatar-circle {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 40px; height: 40px;
  border-radius: 50%;
  background: #2b4c9b;
  color: #ffffff;
  font-weight: 700;
}

.sh-main {
  max-width: 80rem;
  margin: 0 auto;
  padding: 2rem 1rem;
}

@media (max-width: 56rem) {
  .sh-menu-toggle { display: inline-flex; }
  .sh-nav { order: 10; flex-basis: 100%; }
  .sh-nav-list { display: none; }
  .sh-nav-list.sh-open {
    display: flex;
    flex-direction: column;
    align-items: stretch;
    padding-bottom: 0.5rem;
  }
  .sh-nav-link, .sh-nav-item > .sh-btn { width: 100%; justify-content: space-between; }
  .sh-popup {
    position: static;
    box-shadow: none;
    border: 0;
    border-left: 3px solid #6b6b75;
    border-radius: 0;
    margin-left: 0.75rem;
  }
  .sh-tools { flex: 1 1 100%; order: 5; margin-left: 0; }
  .sh-search { flex: 1 1 auto; min-width: 0; }
  .sh-search input { width: 100%; flex: 1 1 auto; min-width: 0; }
}

@media (prefers-reduced-motion: reduce) {
  .sh-chevron { transition: none; }
}

@media (forced-colors: active) {
  .sh-root a:focus-visible,
  .sh-root button:focus-visible,
  .sh-root input:focus-visible { outline-color: Highlight; }
  .sh-avatar-circle { border: 1px solid CanvasText; }
}
`

function Chevron() {
  return (
    <svg className="sh-chevron" width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" focusable="false">
      <path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="2" />
    </svg>
  )
}

// Closes a disclosure on Escape (returning focus to its trigger),
// on outside click, and when keyboard focus leaves it.
function useDisclosure() {
  const [open, setOpen] = useState(false)
  const containerRef = useRef(null)
  const triggerRef = useRef(null)

  useEffect(() => {
    if (!open) return
    function onPointerDown(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [open])

  const containerProps = {
    ref: containerRef,
    onKeyDown(e) {
      if (e.key === 'Escape' && open) {
        e.stopPropagation()
        setOpen(false)
        triggerRef.current?.focus()
      }
    },
    onBlur(e) {
      if (open && e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(false)
    },
  }

  return { open, setOpen, triggerRef, containerProps }
}

const resourcesLinks = [
  { href: '#docs', label: 'Documentation' },
  { href: '#guides', label: 'Guides' },
  { href: '#blog', label: 'Blog' },
]

export default function Screen() {
  const ids = useId()
  const navListId = `${ids}-nav`
  const resourcesId = `${ids}-resources`
  const userMenuId = `${ids}-user`
  const searchId = `${ids}-search`

  const mobile = useDisclosure()
  const resources = useDisclosure()
  const user = useDisclosure()
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('')

  function onSearch(e) {
    e.preventDefault()
    setStatus(query.trim() ? `Searching for "${query.trim()}"` : 'Please enter a search term.')
  }

  return (
    <div className="sh-root">
      <style>{styles}</style>
      <a className="sh-skip" href="#main-content">Skip to main content</a>

      <header className="sh-header">
        <div className="sh-bar">
          <a className="sh-logo" href="#home">
            <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
              <rect width="32" height="32" rx="8" fill="#2b4c9b" />
              <path d="M9 22V10h6a4 4 0 010 8h-6" fill="none" stroke="#fff" strokeWidth="3" />
            </svg>
            <span>Acme<span className="sh-visually-hidden"> home</span></span>
          </a>

          <nav className="sh-nav" aria-label="Main" {...mobile.containerProps}>
            <button
              ref={mobile.triggerRef}
              type="button"
              className="sh-btn sh-btn-outline sh-menu-toggle"
              aria-expanded={mobile.open}
              aria-controls={navListId}
              onClick={() => mobile.setOpen(!mobile.open)}
            >
              <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true" focusable="false">
                {mobile.open ? (
                  <path d="M4 4l12 12M16 4L4 16" stroke="currentColor" strokeWidth="2" />
                ) : (
                  <path d="M3 5h14M3 10h14M3 15h14" stroke="currentColor" strokeWidth="2" />
                )}
              </svg>
              Menu
            </button>

            <ul id={navListId} className={`sh-nav-list${mobile.open ? ' sh-open' : ''}`}>
              <li className="sh-nav-item">
                <a className="sh-nav-link" href="#home" aria-current="page">Home</a>
              </li>
              <li className="sh-nav-item">
                <a className="sh-nav-link" href="#products">Products</a>
              </li>
              <li className="sh-nav-item" {...resources.containerProps}>
                <button
                  ref={resources.triggerRef}
                  type="button"
                  className="sh-btn"
                  aria-expanded={resources.open}
                  aria-controls={resourcesId}
                  onClick={() => resources.setOpen(!resources.open)}
                >
                  Resources <Chevron />
                </button>
                <ul id={resourcesId} className="sh-popup" hidden={!resources.open}>
                  {resourcesLinks.map((l) => (
                    <li key={l.href}>
                      <a href={l.href}>{l.label}</a>
                    </li>
                  ))}
                </ul>
              </li>
              <li className="sh-nav-item">
                <a className="sh-nav-link" href="#contact">Contact</a>
              </li>
            </ul>
          </nav>

          <div className="sh-tools">
            <form className="sh-search" role="search" onSubmit={onSearch}>
              <label htmlFor={searchId} className="sh-visually-hidden">Search site</label>
              <input
                id={searchId}
                type="search"
                name="q"
                placeholder="Search…"
                autoComplete="off"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <button type="submit" className="sh-btn">
                <svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true" focusable="false">
                  <circle cx="8.5" cy="8.5" r="5.5" fill="none" stroke="currentColor" strokeWidth="2" />
                  <path d="M13 13l5 5" stroke="currentColor" strokeWidth="2" />
                </svg>
                <span className="sh-visually-hidden">Search</span>
              </button>
              <div className="sh-visually-hidden" role="status">{status}</div>
            </form>

            <div className="sh-user" {...user.containerProps}>
              <button
                ref={user.triggerRef}
                type="button"
                className="sh-btn sh-avatar"
                aria-expanded={user.open}
                aria-controls={userMenuId}
                onClick={() => user.setOpen(!user.open)}
              >
                <span className="sh-avatar-circle" aria-hidden="true">JD</span>
                <span className="sh-visually-hidden">Account: Jane Doe</span>
              </button>
              <div id={userMenuId} className="sh-popup sh-popup-right" hidden={!user.open}>
                <div className="sh-popup-heading">
                  <strong>Jane Doe</strong>
                  <span>jane@example.com</span>
                </div>
                <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
                  <li><a href="#profile">Profile</a></li>
                  <li><a href="#settings">Settings</a></li>
                  <li><button type="button" onClick={() => { user.setOpen(false); user.triggerRef.current?.focus() }}>Sign out</button></li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main id="main-content" className="sh-main" tabIndex={-1}>
        <h1>Welcome</h1>
        <p>Page content goes here.</p>
      </main>
    </div>
  )
}
