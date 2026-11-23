import { useId, useRef, useState } from 'react'

const TABS = [
  { id: 'profile', label: 'Profile' },
  { id: 'notifications', label: 'Notifications' },
  { id: 'display', label: 'Display' },
]

const NOTIFICATION_OPTIONS = [
  { id: 'email', label: 'Email notifications', description: 'Get updates in your inbox.' },
  { id: 'push', label: 'Push notifications', description: 'Get alerts on your device.' },
  { id: 'sms', label: 'SMS notifications', description: 'Get text messages for urgent items.' },
  { id: 'digest', label: 'Weekly digest', description: 'Get a summary of activity every week.' },
]

const TEXT_SIZE_MIN = 12
const TEXT_SIZE_MAX = 24

const styles = `
.settings {
  --bg: #ffffff;
  --surface: #f4f5f7;
  --text: #1a1a1a;
  --muted: #4a4f57;
  --border: #6b7280;
  --accent: #0b57d0;
  --accent-text: #ffffff;
  --focus: #0b57d0;
  --success-bg: #e6f4ea;
  --success-text: #0d5223;
  --switch-off: #6b7280;
  min-height: 100vh;
  box-sizing: border-box;
  padding: 2rem 1rem;
  background: var(--bg);
  color: var(--text);
  font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  line-height: 1.5;
}
.settings[data-theme="dark"] {
  --bg: #121417;
  --surface: #1e2126;
  --text: #f1f3f5;
  --muted: #c3c8cf;
  --border: #9aa1ab;
  --accent: #8ab4f8;
  --accent-text: #0b1a33;
  --focus: #8ab4f8;
  --success-bg: #173b22;
  --success-text: #b7f0c6;
  --switch-off: #9aa1ab;
}
.settings *, .settings *::before, .settings *::after { box-sizing: border-box; }
.settings__inner { max-width: 40rem; margin: 0 auto; }
.settings h1 { font-size: 1.75em; margin: 0 0 1.25rem; }
.settings h2 { font-size: 1.25em; margin: 0 0 1rem; }

.settings :focus-visible {
  outline: 3px solid var(--focus);
  outline-offset: 2px;
}

.tablist {
  display: flex;
  gap: 0.25rem;
  border-bottom: 1px solid var(--border);
  margin-bottom: 1.5rem;
}
.tab {
  font: inherit;
  padding: 0.6rem 1rem;
  min-height: 44px;
  border: none;
  border-bottom: 3px solid transparent;
  background: none;
  color: var(--muted);
  cursor: pointer;
}
.tab:hover { color: var(--text); }
.tab[aria-selected="true"] {
  color: var(--text);
  font-weight: 600;
  border-bottom-color: var(--accent);
}

.panel { margin-bottom: 1.5rem; }

.field { margin-bottom: 1.25rem; }
.field label, .field .label {
  display: block;
  font-weight: 600;
  margin-bottom: 0.35rem;
}
.field input[type="text"],
.field input[type="email"],
.field textarea {
  font: inherit;
  width: 100%;
  padding: 0.55rem 0.75rem;
  border: 1px solid var(--border);
  border-radius: 6px;
  background: var(--bg);
  color: var(--text);
}
.hint { color: var(--muted); font-size: 0.875em; margin: 0.25rem 0 0; }

.switch-list { list-style: none; margin: 0; padding: 0; }
.switch-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.85rem 0;
  border-bottom: 1px solid var(--surface);
}
.switch-row__label { font-weight: 600; }
.switch {
  flex-shrink: 0;
  position: relative;
  width: 52px;
  height: 30px;
  border: 2px solid var(--switch-off);
  border-radius: 999px;
  background: var(--switch-off);
  cursor: pointer;
  padding: 0;
  transition: background 0.15s, border-color 0.15s;
}
.switch::after {
  content: "";
  position: absolute;
  top: 2px;
  left: 2px;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: #ffffff;
  transition: transform 0.15s;
}
.switch[aria-checked="true"] {
  background: var(--accent);
  border-color: var(--accent);
}
.switch[aria-checked="true"]::after { transform: translateX(22px); }
.switch__state {
  font-size: 0.875em;
  color: var(--muted);
  min-width: 2rem;
  text-align: right;
}
.switch-control { display: flex; align-items: center; gap: 0.5rem; }

.slider-row { display: flex; align-items: center; gap: 1rem; }
.slider-row input[type="range"] { flex: 1; accent-color: var(--accent); min-height: 44px; }
.slider-value { min-width: 3.5rem; font-variant-numeric: tabular-nums; }

fieldset { border: none; margin: 0; padding: 0; }
legend { font-weight: 600; margin-bottom: 0.35rem; padding: 0; }
.radio-group { display: flex; gap: 1.5rem; }
.radio-group label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  min-height: 44px;
  cursor: pointer;
}
.radio-group input { width: 1.15rem; height: 1.15rem; accent-color: var(--accent); }

.actions { display: flex; align-items: center; gap: 1rem; flex-wrap: wrap; }
.save-button {
  font: inherit;
  font-weight: 600;
  padding: 0.65rem 1.25rem;
  min-height: 44px;
  border: none;
  border-radius: 6px;
  background: var(--accent);
  color: var(--accent-text);
  cursor: pointer;
}
.save-button:hover { filter: brightness(1.1); }
.status:not(:empty) {
  padding: 0.5rem 0.85rem;
  border-radius: 6px;
  background: var(--success-bg);
  color: var(--success-text);
  font-weight: 600;
}

@media (prefers-reduced-motion: reduce) {
  .switch, .switch::after { transition: none; }
}
`

function Switch({ id, label, description, checked, onChange }) {
  const labelId = `${id}-label`
  const descId = `${id}-desc`
  return (
    <li className="switch-row">
      <div>
        <div id={labelId} className="switch-row__label">{label}</div>
        <p id={descId} className="hint">{description}</p>
      </div>
      <div className="switch-control">
        <span className="switch__state" aria-hidden="true">{checked ? 'On' : 'Off'}</span>
        <button
          type="button"
          role="switch"
          id={id}
          className="switch"
          aria-checked={checked}
          aria-labelledby={labelId}
          aria-describedby={descId}
          onClick={() => onChange(!checked)}
        />
      </div>
    </li>
  )
}

export default function Screen() {
  const baseId = useId()
  const [activeTab, setActiveTab] = useState('profile')
  const tabRefs = useRef({})

  const [profile, setProfile] = useState({ name: '', email: '', bio: '' })
  const [notifications, setNotifications] = useState({
    email: true,
    push: false,
    sms: false,
    digest: true,
  })
  const [textSize, setTextSize] = useState(16)
  const [theme, setTheme] = useState('light')
  const [statusMessage, setStatusMessage] = useState('')

  const markDirty = () => setStatusMessage('')

  const tabId = (id) => `${baseId}-tab-${id}`
  const panelId = (id) => `${baseId}-panel-${id}`

  const focusTab = (index) => {
    const tab = TABS[(index + TABS.length) % TABS.length]
    setActiveTab(tab.id)
    tabRefs.current[tab.id]?.focus()
  }

  const handleTabKeyDown = (event, index) => {
    switch (event.key) {
      case 'ArrowRight':
        event.preventDefault()
        focusTab(index + 1)
        break
      case 'ArrowLeft':
        event.preventDefault()
        focusTab(index - 1)
        break
      case 'Home':
        event.preventDefault()
        focusTab(0)
        break
      case 'End':
        event.preventDefault()
        focusTab(TABS.length - 1)
        break
      default:
    }
  }

  const updateProfile = (field) => (event) => {
    setProfile((prev) => ({ ...prev, [field]: event.target.value }))
    markDirty()
  }

  const handleSave = (event) => {
    event.preventDefault()
    // Clear first so screen readers re-announce on repeated saves.
    setStatusMessage('')
    requestAnimationFrame(() => setStatusMessage('Your changes have been saved.'))
  }

  return (
    <div className="settings" data-theme={theme} style={{ fontSize: `${textSize}px` }}>
      <style>{styles}</style>
      <main className="settings__inner">
        <h1>Settings</h1>

        <form onSubmit={handleSave} noValidate>
          <div role="tablist" aria-label="Settings sections" className="tablist">
            {TABS.map((tab, index) => {
              const selected = activeTab === tab.id
              return (
                <button
                  key={tab.id}
                  ref={(el) => { tabRefs.current[tab.id] = el }}
                  type="button"
                  role="tab"
                  id={tabId(tab.id)}
                  className="tab"
                  aria-selected={selected}
                  aria-controls={panelId(tab.id)}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => setActiveTab(tab.id)}
                  onKeyDown={(event) => handleTabKeyDown(event, index)}
                >
                  {tab.label}
                </button>
              )
            })}
          </div>

          <section
            role="tabpanel"
            id={panelId('profile')}
            aria-labelledby={tabId('profile')}
            hidden={activeTab !== 'profile'}
            tabIndex={0}
            className="panel"
          >
            <h2>Profile</h2>
            <div className="field">
              <label htmlFor={`${baseId}-name`}>Full name</label>
              <input
                id={`${baseId}-name`}
                type="text"
                autoComplete="name"
                value={profile.name}
                onChange={updateProfile('name')}
              />
            </div>
            <div className="field">
              <label htmlFor={`${baseId}-email`}>Email address</label>
              <input
                id={`${baseId}-email`}
                type="email"
                autoComplete="email"
                value={profile.email}
                onChange={updateProfile('email')}
              />
            </div>
            <div className="field">
              <label htmlFor={`${baseId}-bio`}>Bio</label>
              <textarea
                id={`${baseId}-bio`}
                rows={4}
                aria-describedby={`${baseId}-bio-hint`}
                value={profile.bio}
                onChange={updateProfile('bio')}
              />
              <p id={`${baseId}-bio-hint`} className="hint">
                A short description that appears on your profile.
              </p>
            </div>
          </section>

          <section
            role="tabpanel"
            id={panelId('notifications')}
            aria-labelledby={tabId('notifications')}
            hidden={activeTab !== 'notifications'}
            tabIndex={0}
            className="panel"
          >
            <h2>Notifications</h2>
            <ul className="switch-list">
              {NOTIFICATION_OPTIONS.map((option) => (
                <Switch
                  key={option.id}
                  id={`${baseId}-notify-${option.id}`}
                  label={option.label}
                  description={option.description}
                  checked={notifications[option.id]}
                  onChange={(value) => {
                    setNotifications((prev) => ({ ...prev, [option.id]: value }))
                    markDirty()
                  }}
                />
              ))}
            </ul>
          </section>

          <section
            role="tabpanel"
            id={panelId('display')}
            aria-labelledby={tabId('display')}
            hidden={activeTab !== 'display'}
            tabIndex={0}
            className="panel"
          >
            <h2>Display</h2>
            <div className="field">
              <label htmlFor={`${baseId}-text-size`}>Text size</label>
              <div className="slider-row">
                <input
                  id={`${baseId}-text-size`}
                  type="range"
                  min={TEXT_SIZE_MIN}
                  max={TEXT_SIZE_MAX}
                  step={1}
                  value={textSize}
                  aria-valuetext={`${textSize} pixels`}
                  onChange={(event) => {
                    setTextSize(Number(event.target.value))
                    markDirty()
                  }}
                />
                <output htmlFor={`${baseId}-text-size`} className="slider-value" aria-hidden="true">
                  {textSize}px
                </output>
              </div>
            </div>
            <fieldset className="field">
              <legend>Theme</legend>
              <div className="radio-group">
                {['light', 'dark'].map((value) => (
                  <label key={value}>
                    <input
                      type="radio"
                      name={`${baseId}-theme`}
                      value={value}
                      checked={theme === value}
                      onChange={() => {
                        setTheme(value)
                        markDirty()
                      }}
                    />
                    {value === 'light' ? 'Light' : 'Dark'}
                  </label>
                ))}
              </div>
            </fieldset>
          </section>

          <div className="actions">
            <button type="submit" className="save-button">Save changes</button>
            <p role="status" aria-live="polite" className="status">{statusMessage}</p>
          </div>
        </form>
      </main>
    </div>
  )
}
