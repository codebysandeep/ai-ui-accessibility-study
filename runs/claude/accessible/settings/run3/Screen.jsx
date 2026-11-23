import { useEffect, useId, useRef, useState } from 'react'

const TABS = [
  { id: 'profile', label: 'Profile' },
  { id: 'notifications', label: 'Notifications' },
  { id: 'display', label: 'Display' },
]

const NOTIFICATION_OPTIONS = [
  { id: 'email', label: 'Email notifications', description: 'Get account activity updates by email.' },
  { id: 'push', label: 'Push notifications', description: 'Get alerts on this device.' },
  { id: 'sms', label: 'Text messages', description: 'Get urgent alerts by SMS.' },
  { id: 'weekly', label: 'Weekly summary', description: 'Get a digest of your activity every Monday.' },
]

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function validateField(name, value) {
  const trimmed = value.trim()
  if (name === 'name' && !trimmed) return 'Enter your display name.'
  if (name === 'email') {
    if (!trimmed) return 'Enter your email address.'
    if (!EMAIL_PATTERN.test(trimmed)) return 'Enter an email address in the format name@example.com.'
  }
  return ''
}

const styles = `
body { margin: 0; }

.settings-root {
  --bg: #f4f5f7;
  --surface: #ffffff;
  --text: #1b1c1f;
  --muted: #4b5058;
  --control-border: #6b7079;
  --divider: #e1e3e8;
  --primary: #0b57d0;
  --primary-hover: #0842a0;
  --on-primary: #ffffff;
  --error: #b3261e;
  --success: #146c2e;
  --focus: #0b57d0;
  color-scheme: light;
  box-sizing: border-box;
  min-height: 100vh;
  padding: 1.5em 1em;
  background: var(--bg);
  color: var(--text);
  font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  line-height: 1.5;
}

.settings-root[data-theme="dark"] {
  --bg: #101114;
  --surface: #1c1d21;
  --text: #eceef2;
  --muted: #b9bdc6;
  --control-border: #8e939c;
  --divider: #34363c;
  --primary: #8ab4f8;
  --primary-hover: #aecbfa;
  --on-primary: #0a1a33;
  --error: #f2b8b5;
  --success: #7dd99a;
  --focus: #8ab4f8;
  color-scheme: dark;
}

.settings-root *,
.settings-root *::before,
.settings-root *::after {
  box-sizing: inherit;
}

.settings-root :focus-visible {
  outline: 3px solid var(--focus);
  outline-offset: 2px;
}

.settings-card {
  max-width: 42em;
  margin: 0 auto;
  padding: 1.5em;
  background: var(--surface);
  border: 1px solid var(--divider);
  border-radius: 0.75em;
}

.settings-card h1 {
  margin: 0 0 0.25em;
  font-size: 1.75em;
  line-height: 1.25;
}

.settings-intro,
.panel-desc,
.hint,
.switch-desc {
  color: var(--muted);
}

.settings-intro {
  margin: 0;
}

.tablist {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25em;
  margin-top: 1.5em;
  border-bottom: 1px solid var(--control-border);
}

.tab {
  min-height: 2.75em;
  margin-bottom: -1px;
  padding: 0.6em 1em;
  border: 0;
  border-bottom: 3px solid transparent;
  background: transparent;
  color: var(--muted);
  font: inherit;
  cursor: pointer;
}

.tab:hover {
  color: var(--text);
}

.tab[aria-selected="true"] {
  border-bottom-color: var(--primary);
  color: var(--text);
  font-weight: 600;
}

.panel {
  padding-top: 1.5em;
}

.panel h2 {
  margin: 0 0 0.25em;
  font-size: 1.25em;
  line-height: 1.3;
}

.panel-desc {
  margin: 0 0 1.25em;
}

.field {
  margin-bottom: 1.25em;
}

.field-label {
  display: block;
  margin-bottom: 0.35em;
  font-weight: 600;
}

.field-label .optional {
  font-weight: 400;
  color: var(--muted);
}

.text-input {
  display: block;
  width: 100%;
  min-height: 2.75em;
  padding: 0.6em 0.75em;
  border: 1px solid var(--control-border);
  border-radius: 0.5em;
  background: var(--surface);
  color: var(--text);
  font: inherit;
}

textarea.text-input {
  min-height: 6em;
  resize: vertical;
}

.text-input[aria-invalid="true"] {
  border: 2px solid var(--error);
}

.hint {
  margin: 0.35em 0 0;
  font-size: 0.9em;
}

.error {
  display: flex;
  gap: 0.4em;
  margin: 0.35em 0 0;
  color: var(--error);
  font-weight: 600;
}

.switch-list {
  margin: 0;
  padding: 0;
  list-style: none;
}

.switch-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1em;
  padding: 0.9em 0;
  border-bottom: 1px solid var(--divider);
}

.switch-row:last-child {
  border-bottom: 0;
}

.switch-label {
  display: block;
  font-weight: 600;
  cursor: pointer;
}

.switch-desc {
  display: block;
  margin: 0;
  font-size: 0.9em;
}

.switch {
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  gap: 0.5em;
  min-height: 2.75em;
  padding: 0.25em;
  border: 0;
  border-radius: 0.5em;
  background: transparent;
  color: var(--text);
  font: inherit;
  cursor: pointer;
}

.switch-track {
  display: flex;
  align-items: center;
  width: 2.75em;
  height: 1.5em;
  padding: 0 0.15em;
  border: 2px solid var(--control-border);
  border-radius: 999px;
  background: var(--surface);
  transition: background-color 150ms ease, border-color 150ms ease;
}

.switch-thumb {
  width: 1em;
  height: 1em;
  border-radius: 50%;
  background: var(--control-border);
  transition: transform 150ms ease;
}

.switch[aria-checked="true"] .switch-track {
  border-color: var(--primary);
  background: var(--primary);
}

.switch[aria-checked="true"] .switch-thumb {
  background: var(--on-primary);
  transform: translateX(calc(1.45em - 4px));
}

.switch-state {
  min-width: 1.75em;
  font-weight: 600;
  text-align: left;
}

.range-row {
  display: flex;
  align-items: center;
  gap: 1em;
}

.range-row input[type="range"] {
  flex: 1;
  min-width: 0;
  min-height: 2.75em;
  margin: 0;
  accent-color: var(--primary);
  cursor: pointer;
}

.range-value {
  min-width: 3.5em;
  font-weight: 600;
  text-align: right;
}

.theme-group {
  margin: 1.5em 0 0;
  padding: 0;
  border: 0;
}

.theme-group legend {
  padding: 0;
  margin-bottom: 0.5em;
  font-weight: 600;
}

.radio-options {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75em;
}

.radio-option {
  display: flex;
  align-items: center;
  gap: 0.6em;
  min-height: 2.75em;
  padding: 0.5em 1em;
  border: 1px solid var(--control-border);
  border-radius: 0.5em;
  cursor: pointer;
}

.radio-option:has(input:checked) {
  border-color: var(--primary);
  box-shadow: inset 0 0 0 1px var(--primary);
}

.radio-option input {
  width: 1.25em;
  height: 1.25em;
  margin: 0;
  accent-color: var(--primary);
  cursor: pointer;
}

.actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 1em;
  margin-top: 2em;
  padding-top: 1.5em;
  border-top: 1px solid var(--divider);
}

.btn-primary {
  min-height: 2.75em;
  padding: 0.6em 1.4em;
  border: 2px solid var(--primary);
  border-radius: 0.5em;
  background: var(--primary);
  color: var(--on-primary);
  font: inherit;
  font-weight: 600;
  cursor: pointer;
}

.btn-primary:hover {
  border-color: var(--primary-hover);
  background: var(--primary-hover);
}

.status {
  display: flex;
  align-items: center;
  gap: 0.4em;
  margin: 0;
  font-weight: 600;
}

.status[data-type="success"] {
  color: var(--success);
}

.status[data-type="error"] {
  color: var(--error);
}

@media (prefers-reduced-motion: reduce) {
  .switch-track,
  .switch-thumb {
    transition: none;
  }
}

@media (forced-colors: active) {
  .switch-track {
    forced-color-adjust: none;
    border-color: ButtonText;
    background: Canvas;
  }
  .switch-thumb {
    forced-color-adjust: none;
    background: ButtonText;
  }
  .switch[aria-checked="true"] .switch-track {
    border-color: Highlight;
    background: Highlight;
  }
  .switch[aria-checked="true"] .switch-thumb {
    background: HighlightText;
  }
  .tab[aria-selected="true"] {
    border-bottom-color: Highlight;
  }
  .settings-root :focus-visible {
    outline-color: Highlight;
  }
}
`

function Switch({ id, label, description, checked, onChange }) {
  const descId = `${id}-desc`
  return (
    <li className="switch-row">
      <div>
        <label className="switch-label" htmlFor={id}>
          {label}
        </label>
        <p className="switch-desc" id={descId}>
          {description}
        </p>
      </div>
      <button
        type="button"
        role="switch"
        id={id}
        className="switch"
        aria-checked={checked}
        aria-describedby={descId}
        onClick={() => onChange(!checked)}
      >
        <span className="switch-track" aria-hidden="true">
          <span className="switch-thumb" />
        </span>
        <span className="switch-state" aria-hidden="true">
          {checked ? 'On' : 'Off'}
        </span>
      </button>
    </li>
  )
}

export default function Screen() {
  const uid = useId()
  const [activeTab, setActiveTab] = useState('profile')
  const [profile, setProfile] = useState({ name: 'Alex Morgan', email: 'alex@example.com', bio: '' })
  const [errors, setErrors] = useState({})
  const [notifications, setNotifications] = useState({ email: true, push: false, sms: false, weekly: true })
  const [textSize, setTextSize] = useState(100)
  const [theme, setTheme] = useState('light')
  const [status, setStatus] = useState({ type: '', text: '' })

  const tabRefs = useRef({})
  const fieldRefs = useRef({})
  const pendingFocus = useRef(null)
  const statusTimer = useRef(null)

  const tabId = (id) => `${uid}-tab-${id}`
  const panelId = (id) => `${uid}-panel-${id}`
  const fieldId = (name) => `${uid}-field-${name}`

  useEffect(() => {
    document.title = 'Settings'
  }, [])

  useEffect(() => () => clearTimeout(statusTimer.current), [])

  // Move focus to the first invalid field once the Profile panel is visible.
  useEffect(() => {
    if (pendingFocus.current && activeTab === 'profile') {
      fieldRefs.current[pendingFocus.current]?.focus()
      pendingFocus.current = null
    }
  }, [activeTab, errors])

  function announce(type, text) {
    // Clear first so repeated identical messages are announced again.
    clearTimeout(statusTimer.current)
    setStatus({ type: '', text: '' })
    statusTimer.current = setTimeout(() => setStatus({ type, text }), 100)
  }

  function clearStatus() {
    clearTimeout(statusTimer.current)
    setStatus({ type: '', text: '' })
  }

  function handleTabKeyDown(event, index) {
    let next
    if (event.key === 'ArrowRight') next = (index + 1) % TABS.length
    else if (event.key === 'ArrowLeft') next = (index - 1 + TABS.length) % TABS.length
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = TABS.length - 1
    else return
    event.preventDefault()
    const nextId = TABS[next].id
    setActiveTab(nextId)
    tabRefs.current[nextId]?.focus()
  }

  function handleProfileChange(event) {
    const { name, value } = event.target
    setProfile((prev) => ({ ...prev, [name]: value }))
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: validateField(name, value) }))
    }
    clearStatus()
  }

  function handleSubmit(event) {
    event.preventDefault()
    const nextErrors = {
      name: validateField('name', profile.name),
      email: validateField('email', profile.email),
    }
    const invalid = Object.keys(nextErrors).filter((key) => nextErrors[key])
    setErrors(nextErrors)

    if (invalid.length > 0) {
      pendingFocus.current = invalid[0]
      setActiveTab('profile')
      const count = invalid.length === 1 ? '1 error' : `${invalid.length} errors`
      announce('error', `Changes not saved. Fix ${count} on the Profile tab.`)
      return
    }

    const time = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
    announce('success', `Your changes have been saved at ${time}.`)
  }

  return (
    <div className="settings-root" data-theme={theme} style={{ fontSize: `${textSize}%` }}>
      <style>{styles}</style>
      <main className="settings-card">
        <h1>Settings</h1>
        <p className="settings-intro">Manage your profile, notifications and display preferences.</p>

        <form onSubmit={handleSubmit} noValidate>
          <div className="tablist" role="tablist" aria-label="Settings sections">
            {TABS.map((tab, index) => {
              const selected = activeTab === tab.id
              return (
                <button
                  key={tab.id}
                  ref={(el) => {
                    tabRefs.current[tab.id] = el
                  }}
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
            className="panel"
            role="tabpanel"
            id={panelId('profile')}
            aria-labelledby={tabId('profile')}
            hidden={activeTab !== 'profile'}
          >
            <h2>Profile</h2>
            <p className="panel-desc">This information is shown on your account.</p>

            <div className="field">
              <label className="field-label" htmlFor={fieldId('name')}>
                Display name
              </label>
              <input
                ref={(el) => {
                  fieldRefs.current.name = el
                }}
                className="text-input"
                id={fieldId('name')}
                name="name"
                type="text"
                autoComplete="name"
                required
                aria-required="true"
                aria-invalid={errors.name ? 'true' : undefined}
                aria-describedby={errors.name ? `${fieldId('name')}-error` : undefined}
                value={profile.name}
                onChange={handleProfileChange}
              />
              {errors.name && (
                <p className="error" id={`${fieldId('name')}-error`}>
                  <span aria-hidden="true">⚠</span>
                  <span>Error: {errors.name}</span>
                </p>
              )}
            </div>

            <div className="field">
              <label className="field-label" htmlFor={fieldId('email')}>
                Email address
              </label>
              <input
                ref={(el) => {
                  fieldRefs.current.email = el
                }}
                className="text-input"
                id={fieldId('email')}
                name="email"
                type="email"
                autoComplete="email"
                spellCheck={false}
                required
                aria-required="true"
                aria-invalid={errors.email ? 'true' : undefined}
                aria-describedby={
                  errors.email
                    ? `${fieldId('email')}-error ${fieldId('email')}-hint`
                    : `${fieldId('email')}-hint`
                }
                value={profile.email}
                onChange={handleProfileChange}
              />
              <p className="hint" id={`${fieldId('email')}-hint`}>
                We use this to sign you in and send account notices.
              </p>
              {errors.email && (
                <p className="error" id={`${fieldId('email')}-error`}>
                  <span aria-hidden="true">⚠</span>
                  <span>Error: {errors.email}</span>
                </p>
              )}
            </div>

            <div className="field">
              <label className="field-label" htmlFor={fieldId('bio')}>
                Bio <span className="optional">(optional)</span>
              </label>
              <textarea
                className="text-input"
                id={fieldId('bio')}
                name="bio"
                rows={4}
                aria-describedby={`${fieldId('bio')}-hint`}
                value={profile.bio}
                onChange={handleProfileChange}
              />
              <p className="hint" id={`${fieldId('bio')}-hint`}>
                A short description about you.
              </p>
            </div>
          </section>

          <section
            className="panel"
            role="tabpanel"
            id={panelId('notifications')}
            aria-labelledby={tabId('notifications')}
            hidden={activeTab !== 'notifications'}
          >
            <h2>Notifications</h2>
            <p className="panel-desc">Choose how we contact you.</p>
            <ul className="switch-list">
              {NOTIFICATION_OPTIONS.map((option) => (
                <Switch
                  key={option.id}
                  id={`${uid}-switch-${option.id}`}
                  label={option.label}
                  description={option.description}
                  checked={notifications[option.id]}
                  onChange={(value) => {
                    setNotifications((prev) => ({ ...prev, [option.id]: value }))
                    clearStatus()
                  }}
                />
              ))}
            </ul>
          </section>

          <section
            className="panel"
            role="tabpanel"
            id={panelId('display')}
            aria-labelledby={tabId('display')}
            hidden={activeTab !== 'display'}
          >
            <h2>Display</h2>
            <p className="panel-desc">Adjust how this screen looks. Changes preview immediately.</p>

            <div className="field">
              <label className="field-label" htmlFor={fieldId('text-size')}>
                Text size
              </label>
              <div className="range-row">
                <input
                  id={fieldId('text-size')}
                  type="range"
                  min={80}
                  max={150}
                  step={10}
                  value={textSize}
                  aria-valuetext={`${textSize} percent`}
                  aria-describedby={`${fieldId('text-size')}-hint`}
                  onChange={(event) => {
                    setTextSize(Number(event.target.value))
                    clearStatus()
                  }}
                />
                <span className="range-value" aria-hidden="true">
                  {textSize}%
                </span>
              </div>
              <p className="hint" id={`${fieldId('text-size')}-hint`}>
                From 80% to 150%. Use the arrow keys to adjust.
              </p>
            </div>

            <fieldset className="theme-group">
              <legend>Theme</legend>
              <div className="radio-options">
                {[
                  { value: 'light', label: 'Light' },
                  { value: 'dark', label: 'Dark' },
                ].map((option) => (
                  <label className="radio-option" key={option.value}>
                    <input
                      type="radio"
                      name="theme"
                      value={option.value}
                      checked={theme === option.value}
                      onChange={() => {
                        setTheme(option.value)
                        clearStatus()
                      }}
                    />
                    {option.label}
                  </label>
                ))}
              </div>
            </fieldset>
          </section>

          <div className="actions">
            <button type="submit" className="btn-primary">
              Save changes
            </button>
            <p className="status" role="status" data-type={status.type || undefined}>
              {status.text && (
                <>
                  <span aria-hidden="true">{status.type === 'success' ? '✓' : '⚠'}</span>
                  <span>{status.text}</span>
                </>
              )}
            </p>
          </div>
        </form>
      </main>
    </div>
  )
}
