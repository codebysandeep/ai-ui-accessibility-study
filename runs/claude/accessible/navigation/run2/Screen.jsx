import { useEffect, useId, useRef, useState } from "react";

const NAV_LINKS = [
  { label: "Home", href: "#home", current: true },
  {
    label: "Products",
    children: [
      { label: "Analytics", href: "#analytics" },
      { label: "Automation", href: "#automation" },
      { label: "Integrations", href: "#integrations" },
    ],
  },
  { label: "Pricing", href: "#pricing" },
  { label: "Support", href: "#support" },
];

const USER_LINKS = [
  { label: "Profile", href: "#profile" },
  { label: "Settings", href: "#settings" },
  { label: "Sign out", href: "#sign-out" },
];

/*
 * Disclosure behaviour shared by the Products dropdown, the user menu and the
 * mobile navigation: closes on Escape (returning focus to its button), on a
 * click outside, and when keyboard focus moves outside the container.
 */
function useDisclosure() {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);
  const buttonRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;

    function handlePointerDown(event) {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setOpen(false);
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [open]);

  // Handled on the container so a nested disclosure closes before its parent.
  function onKeyDown(event) {
    if (open && event.key === "Escape") {
      event.stopPropagation();
      setOpen(false);
      buttonRef.current?.focus();
    }
  }

  function onBlur(event) {
    const next = event.relatedTarget;
    if (next && containerRef.current && !containerRef.current.contains(next)) {
      setOpen(false);
    }
  }

  return { open, setOpen, containerRef, buttonRef, onBlur, onKeyDown };
}

function ChevronIcon() {
  return (
    <svg className="chevron" width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" focusable="false">
      <path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function NavDropdown({ item }) {
  const { open, setOpen, containerRef, buttonRef, onBlur, onKeyDown } = useDisclosure();
  const listId = useId();

  return (
    <li className="nav-item has-dropdown" ref={containerRef} onBlur={onBlur} onKeyDown={onKeyDown}>
      <button
        type="button"
        ref={buttonRef}
        className="nav-link nav-button"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen((v) => !v)}
      >
        {item.label}
        <ChevronIcon />
      </button>
      <ul id={listId} className="dropdown" hidden={!open}>
        {item.children.map((child) => (
          <li key={child.href}>
            <a className="dropdown-link" href={child.href} onClick={() => setOpen(false)}>
              {child.label}
            </a>
          </li>
        ))}
      </ul>
    </li>
  );
}

function UserMenu() {
  const { open, setOpen, containerRef, buttonRef, onBlur, onKeyDown } = useDisclosure();
  const menuId = useId();

  return (
    <div className="user-menu" ref={containerRef} onBlur={onBlur} onKeyDown={onKeyDown}>
      <button
        type="button"
        ref={buttonRef}
        className="avatar-button"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((v) => !v)}
      >
        <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
          <circle cx="16" cy="16" r="16" fill="#ffffff" />
          <circle cx="16" cy="12.5" r="5.5" fill="#1a2b4c" />
          <path d="M6.5 26.5c1.8-4.6 5.4-7 9.5-7s7.7 2.4 9.5 7" fill="#1a2b4c" />
        </svg>
        <span className="visually-hidden">Account menu, Jane Doe</span>
      </button>
      <div id={menuId} className="dropdown dropdown-end" hidden={!open}>
        <p className="user-name">
          Signed in as <strong>Jane Doe</strong>
        </p>
        <ul>
          {USER_LINKS.map((link) => (
            <li key={link.href}>
              <a className="dropdown-link" href={link.href} onClick={() => setOpen(false)}>
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function SearchBox() {
  const inputId = useId();
  return (
    <form role="search" className="search" onSubmit={(e) => e.preventDefault()}>
      <label htmlFor={inputId} className="visually-hidden">
        Search the site
      </label>
      <input id={inputId} type="search" name="q" placeholder="Search" autoComplete="off" />
      <button type="submit" className="search-button">
        <svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true" focusable="false">
          <circle cx="8.5" cy="8.5" r="6" fill="none" stroke="currentColor" strokeWidth="2" />
          <path d="M13 13l5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
        <span className="visually-hidden">Search</span>
      </button>
    </form>
  );
}

function PrimaryNav() {
  const { open, setOpen, containerRef, buttonRef, onBlur, onKeyDown } = useDisclosure();
  const panelId = useId();

  return (
    <nav className="primary-nav" aria-label="Main" ref={containerRef} onBlur={onBlur} onKeyDown={onKeyDown}>
      <button
        type="button"
        ref={buttonRef}
        className="menu-toggle"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((v) => !v)}
      >
        <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true" focusable="false">
          {open ? (
            <path d="M4 4l12 12M16 4L4 16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          ) : (
            <path d="M3 5h14M3 10h14M3 15h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          )}
        </svg>
        Menu
      </button>
      <ul id={panelId} className={`nav-list${open ? " is-open" : ""}`}>
        {NAV_LINKS.map((item) =>
          item.children ? (
            <NavDropdown key={item.label} item={item} />
          ) : (
            <li key={item.href} className="nav-item">
              <a
                className="nav-link"
                href={item.href}
                aria-current={item.current ? "page" : undefined}
              >
                {item.label}
              </a>
            </li>
          )
        )}
      </ul>
    </nav>
  );
}

const styles = `
.screen, .screen *, .screen *::before, .screen *::after { box-sizing: border-box; }
.screen {
  font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  font-size: 1rem;
  line-height: 1.5;
  color: #1b1b1b;
  background: #ffffff;
  min-height: 100vh;
}
.screen ul { list-style: none; margin: 0; padding: 0; }

.visually-hidden {
  position: absolute !important;
  width: 1px; height: 1px;
  padding: 0; margin: -1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  clip-path: inset(50%);
  white-space: nowrap;
  border: 0;
}

.skip-link {
  position: absolute;
  left: 0.5rem;
  top: -100px;
  z-index: 100;
  padding: 0.75rem 1rem;
  background: #ffbf47;
  color: #1b1b1b;
  font-weight: 700;
  text-decoration: underline;
  border-radius: 4px;
}
.skip-link:focus { top: 0.5rem; outline: 3px solid #1b1b1b; outline-offset: 2px; }

/* Focus indicators: yellow on the dark header, navy inside light dropdowns. */
.site-header :focus-visible {
  outline: 3px solid #ffbf47;
  outline-offset: 2px;
}
.site-header .dropdown :focus-visible {
  outline: 3px solid #1a2b4c;
  outline-offset: -3px;
}
.screen main :focus-visible { outline: 3px solid #1a2b4c; outline-offset: 2px; }

.site-header {
  background: #1a2b4c;
  color: #ffffff;
}
.header-inner {
  max-width: 80rem;
  margin: 0 auto;
  padding: 0.5rem 1rem;
  display: flex;
  align-items: center;
  gap: 1rem;
  flex-wrap: wrap;
}

.logo {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  min-height: 44px;
  color: #ffffff;
  font-weight: 700;
  font-size: 1.25rem;
  text-decoration: none;
  border-radius: 4px;
}
.logo:hover { text-decoration: underline; }

.primary-nav { position: relative; }
.menu-toggle { display: none; }

.nav-list {
  display: flex;
  align-items: center;
  gap: 0.25rem;
}
.nav-item { position: relative; }

.nav-link {
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
  min-height: 44px;
  padding: 0.5rem 0.75rem;
  color: #ffffff;
  background: transparent;
  border: 0;
  border-radius: 4px;
  font: inherit;
  text-decoration: none;
  cursor: pointer;
}
.nav-link:hover { background: #2c4372; text-decoration: underline; }
.nav-link[aria-current="page"] {
  text-decoration: underline;
  text-decoration-thickness: 3px;
  text-underline-offset: 6px;
  font-weight: 700;
}
.nav-button[aria-expanded="true"] .chevron { transform: rotate(180deg); }

.dropdown {
  position: absolute;
  top: calc(100% + 0.25rem);
  left: 0;
  z-index: 50;
  min-width: 13rem;
  padding: 0.375rem 0;
  background: #ffffff;
  color: #1b1b1b;
  border: 1px solid #6b6b6b;
  border-radius: 6px;
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.2);
}
.dropdown[hidden] { display: none; }
.dropdown-end { left: auto; right: 0; }

.dropdown-link {
  display: flex;
  align-items: center;
  min-height: 44px;
  padding: 0.5rem 1rem;
  color: #1a2b4c;
  text-decoration: none;
}
.dropdown-link:hover { background: #e8edf6; text-decoration: underline; }

.user-name {
  margin: 0;
  padding: 0.5rem 1rem;
  border-bottom: 1px solid #d0d0d0;
  font-size: 0.875rem;
  color: #3d3d3d;
}

.header-tools {
  margin-left: auto;
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.search {
  display: flex;
  align-items: stretch;
}
.search input {
  width: 14rem;
  min-height: 44px;
  padding: 0.5rem 0.75rem;
  font: inherit;
  color: #1b1b1b;
  background: #ffffff;
  border: 2px solid #ffffff;
  border-right: 0;
  border-radius: 4px 0 0 4px;
}
.search input::placeholder { color: #595959; opacity: 1; }
.search input:focus-visible { outline-offset: 2px; }
.search-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 44px;
  min-height: 44px;
  color: #1a2b4c;
  background: #ffbf47;
  border: 2px solid #ffffff;
  border-radius: 0 4px 4px 0;
  cursor: pointer;
}
.search-button:hover { background: #ffd27f; }

.user-menu { position: relative; }
.avatar-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  padding: 0;
  background: transparent;
  border: 2px solid transparent;
  border-radius: 50%;
  cursor: pointer;
}
.avatar-button:hover { border-color: #ffffff; }
.avatar-button[aria-expanded="true"] { border-color: #ffbf47; }

.screen main {
  max-width: 80rem;
  margin: 0 auto;
  padding: 2rem 1rem;
}

/* Narrow screens: collapse links behind the Menu button. */
@media (max-width: 60rem) {
  .header-inner { gap: 0.5rem 0.75rem; }
  .primary-nav { margin-left: auto; }
  .header-tools { flex: 1 1 100%; margin-left: 0; }
  .search { flex: 1 1 auto; min-width: 0; }
  .search input { width: 100%; min-width: 0; flex: 1 1 auto; }

  .menu-toggle {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    min-height: 44px;
    padding: 0.5rem 0.75rem;
    color: #ffffff;
    background: transparent;
    border: 2px solid #ffffff;
    border-radius: 4px;
    font: inherit;
    cursor: pointer;
  }
  .menu-toggle:hover { background: #2c4372; }

  .nav-list { display: none; }
  .nav-list.is-open {
    display: block;
    position: absolute;
    top: calc(100% + 0.5rem);
    right: 0;
    z-index: 40;
    width: min(20rem, calc(100vw - 2rem));
    padding: 0.5rem;
    background: #1a2b4c;
    border: 1px solid #ffffff;
    border-radius: 6px;
  }
  .nav-list.is-open .nav-link { width: 100%; justify-content: space-between; }
  .nav-list.is-open .dropdown {
    position: static;
    min-width: 0;
    margin: 0.25rem 0 0.25rem 0.75rem;
    box-shadow: none;
  }
}

@media (prefers-reduced-motion: no-preference) {
  .chevron { transition: transform 0.15s ease; }
}

@media (forced-colors: active) {
  .dropdown, .nav-list.is-open { border: 1px solid CanvasText; }
  .avatar-button, .menu-toggle, .search input, .search-button { border-color: ButtonText; }
  .site-header :focus-visible, .site-header .dropdown :focus-visible { outline-color: Highlight; }
}
`;

export default function Screen() {
  return (
    <div className="screen">
      <style>{styles}</style>
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>
      <header className="site-header">
        <div className="header-inner">
          <a className="logo" href="#home">
            <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
              <rect width="32" height="32" rx="8" fill="#ffbf47" />
              <path d="M9 22l7-12 7 12z" fill="#1a2b4c" />
            </svg>
            <span>
              Acme<span className="visually-hidden"> home</span>
            </span>
          </a>

          <PrimaryNav />

          <div className="header-tools">
            <SearchBox />
            <UserMenu />
          </div>
        </div>
      </header>

      <main id="main-content" tabIndex={-1}>
        <h1>Welcome to Acme</h1>
        <p>Page content goes here.</p>
      </main>
    </div>
  );
}
