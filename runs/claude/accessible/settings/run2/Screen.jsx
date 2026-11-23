import { useEffect, useId, useRef, useState } from 'react'

const TABS = [
  { key: 'profile', label: 'Profile' },
  { key: 'notifications', label: 'Notifications' },
  { key: 'display', label: 'Display' },
]

const NOTIFICATION_OPTIONS = [
  {
    key: 'email',
    label: 'Email notifications',
    description: 'Receive account updates by email.',
  },
  {
    key: 'push',
    label: 'Push notifications',
    description: 'Show alerts on this device.',
  },
  {
    key: 'sms',
    label: 'Text message alerts',
    description: 'Get security alerts by SMS.',
  },
  {
    key: 'newsletter',
    label: 'Product newsletter',
    description: 'A monthly summary of new features.',
  },
]

const TEXT_SIZE_MIN = 100
const TEXT_SIZE_MAX = 200
const TEXT_SIZE_STEP = 10

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const styles = `
.settings-root {
  --bg: #f4f5f7;
  --surface: #ffffff;
  --text: #1a1a1a;
  --muted: #4a4a4a;
  --border: #6b6b6b;
  --primary: #0b5cad;
  --primary-text: #ffffff;
  --primary-hover: #084a8c;
  --focus: #0b5cad;
  --error: #b00020;
  --success-bg: #e8f5ec;
  --success-text: #1e5e2f;
  --success-border: #2e7d45;
  --error-bg: #fdecee;
  --switch-off: #595959;
  --switch-knob: #ffffff;

  box-sizing: border-box;
  min-height: 100vh;
  margin: 0;
  padding: 1.5em 1em;
  background: var(--bg);
  color: var(--text);
  font-family: system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif;
  line-height: 1.5;
}
.settings-root[data-theme="dark"] {
  --bg: #121212;
  --surface: #1e1e1e;
  --text: #f0f0f0;
  --muted: #c8c8c8;
  --border: #9a9a9a;
  --primary: #8ab4f8;
  --primary-text: #0b1220;
  --primary-hover: #aecbfa;
  --focus: #8ab4f8;
  --error: #ff8a80;
  --success-bg: #12301c;
  --success-text: #a8e6b8;
  --success-border: #5cbf7a;
  --error-bg: #3a1518;
  --switch-off: #9a9a9a;
  --switch-knob: #1e1e1e;
  color-scheme: dark;
}
.settings-root *, .settings-root *::before, .settings-root *::after {
  box-sizing: inherit;
}
.settings-card {
  max-width: 40em;
  margin: 0 auto;
  padding: 1.5em;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 0.75em;
}
.settings-title {
  margin: 0 0 1em;
  font-size: 1.75em;
  line-height: 1.25;
}
.settings-tablist {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25em;
  border-bottom: 1px solid var(--border);
  margin-bottom: 1.5em;
}
.settings-tab {
  min-height: 2.75em;
  padding: 0.5em 1em;
  margin-bottom: -1px;
  font: inherit;
  font-weight: 600;
  color: var(--muted);
  background: transparent;
  border: 1px solid transparent;
  border-bottom: 3px solid transparent;
  border-radius: 0.5em 0.5em 0 0;
  cursor: pointer;
}
.settings-tab:hover {
  color: var(--text);
  text-decoration: underline;
}
.settings-tab[aria-selected="true"] {
  color: var(--text);
  border-color: var(--border);
  border-bottom: 3px solid var(--primary);
  background: var(--surface);
}
.settings-root :focus-visible {
  outline: 3px solid var(--focus);
  outline-offset: 2px;
}
.settings-field {
  margin-bottom: 1.25em;
}
.settings-label {
  display: block;
  font-weight: 600;
  margin-bottom: 0.25em;
}
.settings-hint {
  display: block;
  color: var(--muted);
  font-size: 0.9em;
}
.settings-input {
  display: block;
  width: 100%;
  min-height: 2.75em;
  padding: 0.5em 0.75em;
  font: inherit;
  color: var(--text);
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 0.375em;
}
.settings-input[aria-invalid="true"] {
  border: 2px solid var(--error);
}
.settings-error {
  display: block;
  margin-top: 0.25em;
  color: var(--error);
  font-weight: 600;
}
.settings-fieldset {
  border: 0;
  margin: 0 0 1.5em;
  padding: 0;
  min-width: 0;
}
.settings-legend {
  font-weight: 700;
  font-size: 1.125em;
  margin-bottom: 0.75em;
  padding: 0;
}
.settings-switch-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1em;
  padding: 0.75em 0;
  border-bottom: 1px solid var(--border);
}
.settings-switch-row:last-child {
  border-bottom: 0;
}
.settings-switch-text {
  flex: 1 1 auto;
  min-width: 0;
}
.settings-switch-control {
  display: flex;
  align-items: center;
  gap: 0.5em;
  flex: 0 0 auto;
}
.settings-switch-state {
  min-width: 2em;
  font-weight: 600;
  color: var(--muted);
}
.settings-switch {
  appearance: none;
  -webkit-appearance: none;
  position: relative;
  width: 3em;
  height: 1.75em;
  margin: 0;
  border: 2px solid var(--switch-off);
  border-radius: 999px;
  background: var(--surface);
  cursor: pointer;
  flex: 0 0 auto;
}
.settings-switch::before {
  content: "";
  position: absolute;
  top: 50%;
  left: 0.2em;
  width: 1.15em;
  height: 1.15em;
  border-radius: 50%;
  background: var(--switch-off);
  transform: translateY(-50%);
  transition: left 150ms ease;
}
.settings-switch:checked {
  background: var(--primary);
  border-color: var(--primary);
}
.settings-switch:checked::before {
  left: calc(100% - 1.35em);
  background: var(--switch-knob);
}
.settings-range {
  display: block;
  width: 100%;
  min-height: 2.75em;
  margin: 0.25em 0;
  accent-color: var(--primary);
  cursor: pointer;
}
.settings-range-scale {
  display: flex;
  justify-content: space-between;
  color: var(--muted);
  font-size: 0.9em;
}
.settings-preview {
  margin-top: 0.75em;
  padding: 0.75em;
  border: 1px dashed var(--border);
  border-radius: 0.375em;
}
.settings-radio-row {
  display: flex;
  align-items: center;
  gap: 0.75em;
  min-height: 2.75em;
}
.settings-radio {
  width: 1.25em;
  height: 1.25em;
  margin: 0;
  accent-color: var(--primary);
  cursor: pointer;
}
.settings-radio-row label {
  cursor: pointer;
}
.settings-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 1em;
  margin-top: 1.5em;
  padding-top: 1.5em;
  border-top: 1px solid var(--border);
}
.settings-button {
  min-height: 2.75em;
  padding: 0.5em 1.25em;
  font: inherit;
  font-weight: 700;
  color: var(--primary-text);
  background: var(--primary);
  border: 2px solid var(--primary);
  border-radius: 0.375em;
  cursor: pointer;
}
.settings-button:hover {
  background: var(--primary-hover);
  border-color: var(--primary-hover);
}
.settings-status {
  flex: 1 1 16em;
  margin: 0;
  padding: 0.5em 0.75em;
  border-radius: 0.375em;
  border: 2px solid;
  font-weight: 600;
}
/* Keep the live region in the accessibility tree while empty so it announces reliably. */
.settings-status:empty {
  padding: 0;
  border: 0;
}
.settings-status[data-kind="success"] {
  background: var(--success-bg);
  color: var(--success-text);
  border-color: var(--success-border);
}
.settings-status[data-kind="error"] {
  background: var(--error-bg);
  color: var(--error);
  border-color: var(--error);
}
.settings-root [hidden] {
  display: none !important;
}
@media (prefers-reduced-motion: reduce) {
  .settings-switch::before {
    transition: none;
  }
}
@media (forced-colors: active) {
  .settings-switch {
    border-color: ButtonText;
    background: Canvas;
  }
  .settings-switch::before {
    background: ButtonText;
  }
  .settings-switch:checked {
    background: Highlight;
    border-color: Highlight;
  }
  .settings-switch:checked::before {
    background: HighlightText;
  }
  .settings-tab[aria-selected="true"] {
    border-bottom-color: Highlight;
  }
  .settings-root :focus-visible {
    outline-color: Highlight;
  }
}
`

function validate(profile) {
  const errors = {}
  if (!profile.name.trim()) {
    errors.name = 'Enter your full name.'
  }
  if (!profile.email.trim()) {
    errors.email = 'Enter your email address.'
  } else if (!EMAIL_PATTERN.test(profile.email.trim())) {
    errors.email = 'Enter an email address in the format name@example.com.'
  }
  return errors
}

export default function Screen() {
  const baseId = useId()
  const id = (suffix) => `${baseId}-${suffix}`

  const [activeTab, setActiveTab] = useState('profile')
  const [profile, setProfile] = useState({
    name: 'Alex Morgan',
    email: 'alex@example.com',
    bio: '',
  })
  const [notifications, setNotifications] = useState({
    email: true,
    push: false,
    sms: true,
    newsletter: false,
  })
  const [textSize, setTextSize] = useState(TEXT_SIZE_MIN)
  const [theme, setTheme] = useState('light')
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState({ kind: 'success', text: '' })

  const tabRefs = useRef({})
  const fieldRefs = useRef({})
  const pendingFocus = useRef(null)
  const statusTimer = useRef(null)

  useEffect(() => {
    document.title = 'Settings'
  }, [])

  useEffect(() => () => clearTimeout(statusTimer.current))

  // Move focus to the first invalid field once the Profile panel is visible.
  useEffect(() => {
    if (pendingFocus.current && activeTab === 'profile') {
      fieldRefs.current[pendingFocus.current]?.focus()
      pendingFocus.current = null
    }
  })

  const clearStatus = () => {
    clearTimeout(statusTimer.current)
    setStatus((s) => (s.text ? { ...s, text: '' } : s))
  }

  // Clear first, then set, so screen readers announce repeated messages.
  const announce = (kind, text) => {
    clearTimeout(statusTimer.current)
    setStatus({ kind, text: '' })
    statusTimer.current = setTimeout(() => setStatus({ kind, text }), 100)
  }

  const selectTab = (key, moveFocus) => {
    setActiveTab(key)
    if (moveFocus) tabRefs.current[key]?.focus()
  }

  const handleTabKeyDown = (event, index) => {
    let next = null
    if (event.key === 'ArrowRight') next = (index + 1) % TABS.length
    else if (event.key === 'ArrowLeft') next = (index - 1 + TABS.length) % TABS.length
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = TABS.length - 1
    if (next !== null) {
      event.preventDefault()
      selectTab(TABS[next].key, true)
    }
  }

  const updateProfile = (field) => (event) => {
    const value = event.target.value
    setProfile((p) => ({ ...p, [field]: value }))
    if (errors[field]) {
      setErrors((e) => {
        const rest = { ...e }
        delete rest[field]
        return rest
      })
    }
    clearStatus()
  }

  const toggleNotification = (key) => {
    setNotifications((n) => ({ ...n, [key]: !n[key] }))
    clearStatus()
  }

  const handleSave = () => {
    const found = validate(profile)
    setErrors(found)
    const invalid = Object.keys(found)
    if (invalid.length > 0) {
      const count = invalid.length
      announce(
        'error',
        `Changes not saved. Fix ${count} ${count === 1 ? 'error' : 'errors'} on the Profile tab.`,
      )
      pendingFocus.current = invalid[0]
      setActiveTab('profile')
      return
    }
    announce('success', 'Your changes have been saved.')
  }

  const describedBy = (...ids) => ids.filter(Boolean).join(' ') || undefined

  return (
    <div
      className="settings-root"
      data-theme={theme}
      style={{ fontSize: `${textSize}%` }}
    >
      <style>{styles}</style>
      <main className="settings-card" aria-labelledby={id('title')}>
        <h1 className="settings-title" id={id('title')}>
          Settings
        </h1>

        <div className="settings-tablist" role="tablist" aria-labelledby={id('title')}>
          {TABS.map((tab, index) => {
            const selected = activeTab === tab.key
            return (
              <button
                key={tab.key}
                ref={(el) => (tabRefs.current[tab.key] = el)}
                type="button"
                role="tab"
                id={id(`tab-${tab.key}`)}
                aria-selected={selected}
                aria-controls={id(`panel-${tab.key}`)}
                tabIndex={selected ? 0 : -1}
                className="settings-tab"
                onClick={() => selectTab(tab.key, false)}
                onKeyDown={(event) => handleTabKeyDown(event, index)}
              >
                {tab.label}
              </button>
            )
          })}
        </div>

        {/* Profile */}
        <div
          role="tabpanel"
          id={id('panel-profile')}
          aria-labelledby={id('tab-profile')}
          hidden={activeTab !== 'profile'}
        >
          <div className="settings-field">
            <label className="settings-label" htmlFor={id('name')}>
              Full name (required)
            </label>
            <input
              ref={(el) => (fieldRefs.current.name = el)}
              className="settings-input"
              id={id('name')}
              type="text"
              autoComplete="name"
              required
              aria-required="true"
              aria-invalid={errors.name ? 'true' : undefined}
              aria-describedby={describedBy(errors.name && id('name-error'))}
              value={profile.name}
              onChange={updateProfile('name')}
            />
            {errors.name && (
              <span className="settings-error" id={id('name-error')}>
                Error: {errors.name}
              </span>
            )}
          </div>

          <div className="settings-field">
            <label className="settings-label" htmlFor={id('email')}>
              Email address (required)
            </label>
            <span className="settings-hint" id={id('email-hint')}>
              For example, name@example.com
            </span>
            <input
              ref={(el) => (fieldRefs.current.email = el)}
              className="settings-input"
              id={id('email')}
              type="email"
              autoComplete="email"
              required
              aria-required="true"
              aria-invalid={errors.email ? 'true' : undefined}
              aria-describedby={describedBy(
                id('email-hint'),
                errors.email && id('email-error'),
              )}
              value={profile.email}
              onChange={updateProfile('email')}
            />
            {errors.email && (
              <span className="settings-error" id={id('email-error')}>
                Error: {errors.email}
              </span>
            )}
          </div>

          <div className="settings-field">
            <label className="settings-label" htmlFor={id('bio')}>
              Short bio (optional)
            </label>
            <textarea
              className="settings-input"
              id={id('bio')}
              rows={3}
              value={profile.bio}
              onChange={updateProfile('bio')}
            />
          </div>
        </div>

        {/* Notifications */}
        <div
          role="tabpanel"
          id={id('panel-notifications')}
          aria-labelledby={id('tab-notifications')}
          hidden={activeTab !== 'notifications'}
        >
          <fieldset className="settings-fieldset">
            <legend className="settings-legend">Notification preferences</legend>
            {NOTIFICATION_OPTIONS.map((option) => {
              const on = notifications[option.key]
              const inputId = id(`notif-${option.key}`)
              return (
                <div className="settings-switch-row" key={option.key}>
                  <div className="settings-switch-text">
                    <label className="settings-label" htmlFor={inputId}>
                      {option.label}
                    </label>
                    <span className="settings-hint" id={`${inputId}-desc`}>
                      {option.description}
                    </span>
                  </div>
                  <div className="settings-switch-control">
                    <span className="settings-switch-state" aria-hidden="true">
                      {on ? 'On' : 'Off'}
                    </span>
                    <input
                      className="settings-switch"
                      type="checkbox"
                      role="switch"
                      id={inputId}
                      checked={on}
                      aria-describedby={`${inputId}-desc`}
                      onChange={() => toggleNotification(option.key)}
                    />
                  </div>
                </div>
              )
            })}
          </fieldset>
        </div>

        {/* Display */}
        <div
          role="tabpanel"
          id={id('panel-display')}
          aria-labelledby={id('tab-display')}
          hidden={activeTab !== 'display'}
        >
          <div className="settings-field">
            <label className="settings-label" htmlFor={id('text-size')}>
              Text size: {textSize}%
            </label>
            <input
              className="settings-range"
              id={id('text-size')}
              type="range"
              min={TEXT_SIZE_MIN}
              max={TEXT_SIZE_MAX}
              step={TEXT_SIZE_STEP}
              value={textSize}
              aria-valuetext={`${textSize} percent`}
              aria-describedby={id('text-size-scale')}
              onChange={(event) => {
                setTextSize(Number(event.target.value))
                clearStatus()
              }}
            />
            <div className="settings-range-scale" id={id('text-size-scale')}>
              <span>Smaller ({TEXT_SIZE_MIN}%)</span>
              <span>Larger ({TEXT_SIZE_MAX}%)</span>
            </div>
            <p className="settings-preview">
              Preview: this is how text will look at the selected size.
            </p>
          </div>

          <fieldset className="settings-fieldset">
            <legend className="settings-legend">Theme</legend>
            {[
              { value: 'light', label: 'Light' },
              { value: 'dark', label: 'Dark' },
            ].map((option) => (
              <div className="settings-radio-row" key={option.value}>
                <input
                  className="settings-radio"
                  type="radio"
                  name={id('theme')}
                  id={id(`theme-${option.value}`)}
                  value={option.value}
                  checked={theme === option.value}
                  onChange={() => {
                    setTheme(option.value)
                    clearStatus()
                  }}
                />
                <label htmlFor={id(`theme-${option.value}`)}>{option.label}</label>
              </div>
            ))}
          </fieldset>
        </div>

        <div className="settings-actions">
          <button type="button" className="settings-button" onClick={handleSave}>
            Save changes
          </button>
          <p
            className="settings-status"
            role="status"
            aria-live="polite"
            data-kind={status.kind}
          >
            {status.text}
          </p>
        </div>
      </main>
    </div>
  )
}
