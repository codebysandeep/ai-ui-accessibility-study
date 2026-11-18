import { useEffect, useRef, useState } from 'react'

const TABS = [
  { id: 'profile', label: 'Profile' },
  { id: 'notifications', label: 'Notifications' },
  { id: 'display', label: 'Display' },
]

const NOTIFICATION_OPTIONS = [
  { id: 'email', label: 'Email notifications', hint: 'Get updates sent to your inbox.' },
  { id: 'push', label: 'Push notifications', hint: 'Get alerts on your device.' },
  { id: 'sms', label: 'SMS notifications', hint: 'Get text messages for important events.' },
  { id: 'digest', label: 'Weekly digest', hint: 'A summary of activity once a week.' },
]

const THEMES = {
  light: {
    bg: '#f4f5f7',
    surface: '#ffffff',
    text: '#1a1d23',
    muted: '#4a5160',
    border: '#8a919e',
    accent: '#1d4ed8',
    accentText: '#ffffff',
    trackOff: '#6b7280',
    success: '#e7f6ec',
    successText: '#14532d',
    focus: '#1d4ed8',
  },
  dark: {
    bg: '#111318',
    surface: '#1c1f26',
    text: '#f1f3f6',
    muted: '#b8bfcc',
    border: '#7d8594',
    accent: '#8ab4ff',
    accentText: '#0b1220',
    trackOff: '#7d8594',
    success: '#163322',
    successText: '#bbf7d0',
    focus: '#8ab4ff',
  },
}

function getStyles(t, textSize) {
  return `
    .settings-root {
      min-height: 100vh;
      background: ${t.bg};
      color: ${t.text};
      font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
      font-size: ${textSize}px;
      line-height: 1.5;
      padding: 2rem 1rem;
      box-sizing: border-box;
    }
    .settings-root *, .settings-root *::before, .settings-root *::after { box-sizing: border-box; }
    .settings-card {
      max-width: 40rem;
      margin: 0 auto;
      background: ${t.surface};
      border: 1px solid ${t.border};
      border-radius: 12px;
      padding: 1.5rem;
    }
    .settings-card h1 { margin: 0 0 1rem; font-size: 1.75em; }
    .settings-card h2 { margin: 0 0 1rem; font-size: 1.25em; }
    .tablist {
      display: flex;
      gap: 0.25rem;
      border-bottom: 1px solid ${t.border};
      margin-bottom: 1.5rem;
      flex-wrap: wrap;
    }
    .tab {
      background: transparent;
      color: ${t.muted};
      border: none;
      border-bottom: 3px solid transparent;
      padding: 0.6rem 1rem;
      font: inherit;
      cursor: pointer;
      margin-bottom: -1px;
    }
    .tab[aria-selected="true"] {
      color: ${t.text};
      border-bottom-color: ${t.accent};
      font-weight: 600;
    }
    .settings-root :focus-visible {
      outline: 3px solid ${t.focus};
      outline-offset: 2px;
    }
    .field { margin-bottom: 1.25rem; }
    .field label, .field legend { display: block; font-weight: 600; margin-bottom: 0.35rem; }
    .hint { color: ${t.muted}; font-size: 0.9em; margin: 0.15rem 0 0; }
    .text-input {
      width: 100%;
      padding: 0.6rem 0.75rem;
      font: inherit;
      color: ${t.text};
      background: ${t.surface};
      border: 1px solid ${t.border};
      border-radius: 6px;
    }
    .switch-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
      padding: 0.85rem 0;
      border-bottom: 1px solid ${t.border}55;
    }
    .switch-row:last-child { border-bottom: none; }
    .switch-label { font-weight: 600; }
    .switch {
      flex-shrink: 0;
      position: relative;
      width: 3.25rem;
      height: 1.85rem;
      border-radius: 999px;
      border: 2px solid ${t.trackOff};
      background: ${t.trackOff};
      cursor: pointer;
      padding: 0;
    }
    .switch[aria-checked="true"] { background: ${t.accent}; border-color: ${t.accent}; }
    .switch-thumb {
      position: absolute;
      top: 2px;
      left: 2px;
      width: calc(1.85rem - 8px);
      height: calc(1.85rem - 8px);
      border-radius: 50%;
      background: #ffffff;
      transition: transform 0.15s ease;
    }
    .switch[aria-checked="true"] .switch-thumb { transform: translateX(1.4rem); }
    .switch-state { font-size: 0.85em; color: ${t.muted}; min-width: 2rem; text-align: right; }
    .switch-wrap { display: flex; align-items: center; gap: 0.5rem; }
    .range { width: 100%; accent-color: ${t.accent}; }
    fieldset { border: none; padding: 0; margin: 0 0 1.25rem; }
    .radio-group { display: flex; gap: 0.75rem; flex-wrap: wrap; }
    .radio-option {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.6rem 1rem;
      border: 1px solid ${t.border};
      border-radius: 8px;
      cursor: pointer;
      font-weight: 400 !important;
      margin: 0 !important;
    }
    .radio-option input { accent-color: ${t.accent}; width: 1.1em; height: 1.1em; margin: 0; }
    .actions {
      display: flex;
      align-items: center;
      gap: 1rem;
      flex-wrap: wrap;
      margin-top: 1.5rem;
      padding-top: 1.25rem;
      border-top: 1px solid ${t.border};
    }
    .save-btn {
      background: ${t.accent};
      color: ${t.accentText};
      border: none;
      border-radius: 8px;
      padding: 0.7rem 1.4rem;
      font: inherit;
      font-weight: 600;
      cursor: pointer;
    }
    .status {
      padding: 0.5rem 0.85rem;
      border-radius: 6px;
      background: ${t.success};
      color: ${t.successText};
    }
    .status:empty { display: none; }
    @media (prefers-reduced-motion: reduce) {
      .switch-thumb { transition: none; }
    }
  `
}

function Switch({ id, label, hint, checked, onChange }) {
  const labelId = `${id}-label`
  const hintId = `${id}-hint`
  return (
    <div className="switch-row">
      <div>
        <div id={labelId} className="switch-label">{label}</div>
        <p id={hintId} className="hint">{hint}</p>
      </div>
      <div className="switch-wrap">
        <span className="switch-state" aria-hidden="true">{checked ? 'On' : 'Off'}</span>
        <button
          type="button"
          role="switch"
          id={id}
          aria-checked={checked}
          aria-labelledby={labelId}
          aria-describedby={hintId}
          className="switch"
          onClick={() => onChange(!checked)}
        >
          <span className="switch-thumb" aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}

export default function Screen() {
  const [activeTab, setActiveTab] = useState('profile')
  const [profile, setProfile] = useState({ name: 'Alex Morgan', email: 'alex@example.com' })
  const [notifications, setNotifications] = useState({
    email: true,
    push: false,
    sms: false,
    digest: true,
  })
  const [textSize, setTextSize] = useState(16)
  const [theme, setTheme] = useState('light')
  const [status, setStatus] = useState('')
  const tabRefs = useRef({})
  const timerRef = useRef(null)

  useEffect(() => () => clearTimeout(timerRef.current), [])

  const t = THEMES[theme]

  function handleTabKeyDown(e) {
    const index = TABS.findIndex((tab) => tab.id === activeTab)
    let next = null
    if (e.key === 'ArrowRight') next = (index + 1) % TABS.length
    else if (e.key === 'ArrowLeft') next = (index - 1 + TABS.length) % TABS.length
    else if (e.key === 'Home') next = 0
    else if (e.key === 'End') next = TABS.length - 1
    if (next === null) return
    e.preventDefault()
    const nextId = TABS[next].id
    setActiveTab(nextId)
    tabRefs.current[nextId]?.focus()
  }

  function handleSave(e) {
    e.preventDefault()
    clearTimeout(timerRef.current)
    setStatus('')
    // Clear first so screen readers re-announce on repeated saves.
    timerRef.current = setTimeout(() => {
      setStatus('Your changes have been saved.')
      timerRef.current = setTimeout(() => setStatus(''), 5000)
    }, 50)
  }

  return (
    <div className="settings-root">
      <style>{getStyles(t, textSize)}</style>
      <main className="settings-card">
        <h1>Settings</h1>
        <form onSubmit={handleSave} noValidate>
          <div role="tablist" aria-label="Settings sections" className="tablist">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                ref={(el) => (tabRefs.current[tab.id] = el)}
                type="button"
                role="tab"
                id={`tab-${tab.id}`}
                aria-selected={activeTab === tab.id}
                aria-controls={`panel-${tab.id}`}
                tabIndex={activeTab === tab.id ? 0 : -1}
                className="tab"
                onClick={() => setActiveTab(tab.id)}
                onKeyDown={handleTabKeyDown}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <section
            role="tabpanel"
            id="panel-profile"
            aria-labelledby="tab-profile"
            hidden={activeTab !== 'profile'}
            tabIndex={0}
          >
            <h2>Profile</h2>
            <div className="field">
              <label htmlFor="profile-name">Full name</label>
              <input
                id="profile-name"
                className="text-input"
                type="text"
                autoComplete="name"
                value={profile.name}
                onChange={(e) => setProfile({ ...profile, name: e.target.value })}
              />
            </div>
            <div className="field">
              <label htmlFor="profile-email">Email address</label>
              <input
                id="profile-email"
                className="text-input"
                type="email"
                autoComplete="email"
                value={profile.email}
                onChange={(e) => setProfile({ ...profile, email: e.target.value })}
              />
            </div>
          </section>

          <section
            role="tabpanel"
            id="panel-notifications"
            aria-labelledby="tab-notifications"
            hidden={activeTab !== 'notifications'}
            tabIndex={0}
          >
            <h2>Notifications</h2>
            {NOTIFICATION_OPTIONS.map((opt) => (
              <Switch
                key={opt.id}
                id={`notify-${opt.id}`}
                label={opt.label}
                hint={opt.hint}
                checked={notifications[opt.id]}
                onChange={(value) => setNotifications({ ...notifications, [opt.id]: value })}
              />
            ))}
          </section>

          <section
            role="tabpanel"
            id="panel-display"
            aria-labelledby="tab-display"
            hidden={activeTab !== 'display'}
            tabIndex={0}
          >
            <h2>Display</h2>
            <div className="field">
              <label htmlFor="text-size">Text size: {textSize}px</label>
              <input
                id="text-size"
                className="range"
                type="range"
                min={12}
                max={24}
                step={1}
                value={textSize}
                aria-valuetext={`${textSize} pixels`}
                aria-describedby="text-size-hint"
                onChange={(e) => setTextSize(Number(e.target.value))}
              />
              <p id="text-size-hint" className="hint">Range 12 to 24 pixels.</p>
            </div>
            <fieldset>
              <legend>Theme</legend>
              <div className="radio-group">
                {['light', 'dark'].map((value) => (
                  <label key={value} className="radio-option">
                    <input
                      type="radio"
                      name="theme"
                      value={value}
                      checked={theme === value}
                      onChange={() => setTheme(value)}
                    />
                    {value === 'light' ? 'Light' : 'Dark'}
                  </label>
                ))}
              </div>
            </fieldset>
          </section>

          <div className="actions">
            <button type="submit" className="save-btn">Save changes</button>
            <div role="status" aria-live="polite" className="status">{status}</div>
          </div>
        </form>
      </main>
    </div>
  )
}
