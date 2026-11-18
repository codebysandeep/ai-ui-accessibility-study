import { useEffect, useRef, useState } from 'react'

const TABS = [
  { id: 'profile', label: 'Profile' },
  { id: 'notifications', label: 'Notifications' },
  { id: 'display', label: 'Display' },
]

const NOTIFICATION_OPTIONS = [
  {
    key: 'email',
    label: 'Email notifications',
    description: 'Get updates about your account by email.',
  },
  {
    key: 'push',
    label: 'Push notifications',
    description: 'Get alerts on this device.',
  },
  {
    key: 'sms',
    label: 'Text messages',
    description: 'Get important security alerts by SMS.',
  },
  {
    key: 'digest',
    label: 'Weekly summary',
    description: 'Get one email each week that sums up your activity.',
  },
]

const TEXT_SIZE_MIN = 100
const TEXT_SIZE_MAX = 200
const TEXT_SIZE_STEP = 10

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function validateField(name, value) {
  const trimmed = value.trim()
  if (name === 'name' && !trimmed) {
    return 'Enter your full name.'
  }
  if (name === 'email') {
    if (!trimmed) return 'Enter your email address.'
    if (!EMAIL_PATTERN.test(trimmed)) {
      return 'Enter an email address in the format name@example.com.'
    }
  }
  return ''
}

const styles = `
body { margin: 0; }

.st-root {
  --bg: #ffffff;
  --surface: #f5f5f7;
  --text: #1a1a1a;
  --muted: #4d4d4d;
  --border: #6b6b6b;
  --divider: #d0d0d0;
  --accent: #0b57d0;
  --accent-contrast: #ffffff;
  --error: #b3261e;
  --success: #146c2e;
  color-scheme: light;
  min-height: 100vh;
  background: var(--bg);
  color: var(--text);
  font-family: system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif;
  line-height: 1.5;
}

.st-root[data-theme="dark"] {
  --bg: #121212;
  --surface: #1e1e1e;
  --text: #f2f2f2;
  --muted: #c7c7c7;
  --border: #9a9a9a;
  --divider: #3d3d3d;
  --accent: #8ab4f8;
  --accent-contrast: #0b1a33;
  --error: #ffb4ab;
  --success: #7dd99a;
  color-scheme: dark;
}

.st-root *:focus-visible {
  outline: 3px solid var(--accent);
  outline-offset: 2px;
}

.st-container {
  max-width: 44em;
  margin: 0 auto;
  padding: 2em 1em 3em;
  box-sizing: border-box;
}

.st-title {
  font-size: 1.75em;
  line-height: 1.25;
  margin: 0 0 0.25em;
}

.st-intro {
  color: var(--muted);
  margin: 0 0 1.5em;
}

.st-tablist {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25em;
  border-bottom: 1px solid var(--border);
}

.st-tab {
  font: inherit;
  min-height: 2.75em;
  min-width: 2.75em;
  padding: 0.5em 1em;
  margin-bottom: -1px;
  background: transparent;
  color: var(--muted);
  border: none;
  border-bottom: 4px solid transparent;
  border-radius: 6px 6px 0 0;
  cursor: pointer;
}

.st-tab:hover {
  color: var(--text);
  background: var(--surface);
}

.st-tab[aria-selected="true"] {
  color: var(--text);
  font-weight: 700;
  border-bottom-color: var(--accent);
}

.st-panel {
  padding: 1.5em 0;
}

.st-panel-intro {
  color: var(--muted);
  margin: 0 0 1em;
}

.st-field {
  margin-bottom: 1.25em;
}

.st-label {
  display: block;
  font-weight: 600;
  margin-bottom: 0.25em;
}

.st-required {
  font-weight: 400;
  color: var(--muted);
}

.st-input {
  font: inherit;
  width: 100%;
  box-sizing: border-box;
  min-height: 2.75em;
  padding: 0.5em 0.75em;
  border: 2px solid var(--border);
  border-radius: 6px;
  background: var(--bg);
  color: var(--text);
}

.st-input[aria-invalid="true"] {
  border-color: var(--error);
}

.st-hint {
  color: var(--muted);
  font-size: 0.9em;
  margin: 0.125em 0 0;
}

.st-error {
  color: var(--error);
  font-weight: 600;
  margin: 0.25em 0 0;
}

.st-switch-list {
  list-style: none;
  margin: 0;
  padding: 0;
}

.st-switch-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.5em 1em;
  padding: 0.75em 0;
  border-bottom: 1px solid var(--divider);
}

.st-switch-text {
  flex: 1 1 14em;
}

.st-switch-label {
  font-weight: 600;
  cursor: pointer;
}

.st-switch {
  font: inherit;
  display: inline-flex;
  align-items: center;
  gap: 0.5em;
  min-height: 2.75em;
  padding: 0.25em 0.5em;
  background: transparent;
  color: var(--text);
  border: none;
  border-radius: 999px;
  cursor: pointer;
}

.st-switch-track {
  position: relative;
  display: inline-block;
  width: 3em;
  height: 1.75em;
  box-sizing: border-box;
  border: 2px solid var(--border);
  border-radius: 999px;
  background: var(--bg);
  transition: background-color 0.15s, border-color 0.15s;
}

.st-switch-thumb {
  position: absolute;
  top: 50%;
  left: 0.2em;
  width: 1.1em;
  height: 1.1em;
  border-radius: 50%;
  background: var(--border);
  transform: translateY(-50%);
  transition: left 0.15s;
}

.st-switch[aria-checked="true"] .st-switch-track {
  background: var(--accent);
  border-color: var(--accent);
}

.st-switch[aria-checked="true"] .st-switch-thumb {
  left: calc(100% - 1.3em);
  background: var(--accent-contrast);
}

.st-switch-state {
  min-width: 2em;
  font-weight: 600;
  text-align: left;
}

.st-section + .st-section {
  margin-top: 2em;
}

.st-slider-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75em;
}

.st-range {
  flex: 1 1 10em;
  min-height: 2.75em;
  margin: 0;
  accent-color: var(--accent);
  cursor: pointer;
}

.st-output {
  min-width: 3.5em;
  font-weight: 700;
  text-align: right;
}

.st-preview {
  margin: 0.75em 0 0;
  padding: 0.75em 1em;
  border: 1px dashed var(--border);
  border-radius: 6px;
  background: var(--surface);
}

.st-fieldset {
  border: none;
  margin: 0;
  padding: 0;
  min-width: 0;
}

.st-legend {
  font-weight: 600;
  padding: 0;
  margin-bottom: 0.25em;
}

.st-radio-group {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25em 1.5em;
}

.st-radio {
  display: inline-flex;
  align-items: center;
  gap: 0.5em;
  min-height: 2.75em;
  padding-right: 0.5em;
  cursor: pointer;
}

.st-radio input {
  width: 1.25em;
  height: 1.25em;
  margin: 0;
  accent-color: var(--accent);
  cursor: pointer;
}

.st-btn {
  font: inherit;
  min-height: 2.75em;
  min-width: 2.75em;
  padding: 0.5em 1em;
  border-radius: 6px;
  cursor: pointer;
}

.st-btn-secondary {
  background: var(--bg);
  color: var(--text);
  border: 2px solid var(--border);
}

.st-btn-secondary:hover:not(:disabled) {
  background: var(--surface);
}

.st-btn:disabled {
  cursor: not-allowed;
  opacity: 0.6;
}

.st-btn-primary {
  font-weight: 600;
  padding: 0.5em 1.5em;
  background: var(--accent);
  color: var(--accent-contrast);
  border: 2px solid var(--accent);
}

.st-btn-primary:hover {
  text-decoration: underline;
}

.st-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 1em;
  padding-top: 1.5em;
  border-top: 1px solid var(--divider);
}

.st-status p {
  display: flex;
  align-items: flex-start;
  gap: 0.5em;
  margin: 0;
  font-weight: 600;
}

.st-status-success {
  color: var(--success);
}

.st-status-error {
  color: var(--error);
}

.st-sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

@media (prefers-reduced-motion: reduce) {
  .st-root *,
  .st-root *::before,
  .st-root *::after {
    transition: none !important;
  }
}

@media (forced-colors: active) {
  .st-switch-track {
    border-color: ButtonText;
  }
  .st-switch-thumb {
    background: ButtonText;
  }
  .st-switch[aria-checked="true"] .st-switch-track {
    background: Highlight;
    border-color: Highlight;
  }
  .st-switch[aria-checked="true"] .st-switch-thumb {
    background: HighlightText;
  }
  .st-tab[aria-selected="true"] {
    border-bottom-color: Highlight;
  }
}
`

function Switch({ id, label, description, checked, onChange }) {
  const labelId = `${id}-label`
  const descriptionId = `${id}-description`
  return (
    <li className="st-switch-row">
      <div className="st-switch-text">
        <label id={labelId} htmlFor={id} className="st-switch-label">
          {label}
        </label>
        <p id={descriptionId} className="st-hint">
          {description}
        </p>
      </div>
      <button
        type="button"
        id={id}
        role="switch"
        aria-checked={checked}
        aria-labelledby={labelId}
        aria-describedby={descriptionId}
        className="st-switch"
        onClick={() => onChange(!checked)}
      >
        <span className="st-switch-track" aria-hidden="true">
          <span className="st-switch-thumb" />
        </span>
        <span className="st-switch-state" aria-hidden="true">
          {checked ? 'On' : 'Off'}
        </span>
      </button>
    </li>
  )
}

export default function Screen() {
  const [activeTab, setActiveTab] = useState('profile')
  const [profile, setProfile] = useState({
    name: 'Alex Morgan',
    email: 'alex@example.com',
    jobTitle: '',
  })
  const [errors, setErrors] = useState({})
  const [notifications, setNotifications] = useState({
    email: true,
    push: false,
    sms: false,
    digest: true,
  })
  const [textSize, setTextSize] = useState(TEXT_SIZE_MIN)
  const [theme, setTheme] = useState('light')
  const [status, setStatus] = useState(null)
  const [sizeAnnouncement, setSizeAnnouncement] = useState('')

  const tabRefs = useRef({})
  const fieldRefs = useRef({})
  const pendingFocus = useRef(null)
  const statusTimer = useRef(null)

  useEffect(() => {
    document.title = 'Settings'
  }, [])

  useEffect(() => () => clearTimeout(statusTimer.current), [])

  // Move focus to an invalid field once its panel is visible.
  useEffect(() => {
    if (pendingFocus.current && activeTab === 'profile') {
      fieldRefs.current[pendingFocus.current]?.focus()
      pendingFocus.current = null
    }
  }, [activeTab, errors])

  function markChanged() {
    clearTimeout(statusTimer.current)
    setStatus(null)
  }

  function handleTabKeyDown(event, index) {
    let next = null
    if (event.key === 'ArrowRight') next = (index + 1) % TABS.length
    else if (event.key === 'ArrowLeft') next = (index - 1 + TABS.length) % TABS.length
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = TABS.length - 1
    if (next === null) return
    event.preventDefault()
    const nextId = TABS[next].id
    setActiveTab(nextId)
    tabRefs.current[nextId]?.focus()
  }

  function handleProfileChange(event) {
    const { name, value } = event.target
    setProfile((current) => ({ ...current, [name]: value }))
    if (errors[name]) {
      setErrors((current) => ({ ...current, [name]: validateField(name, value) }))
    }
    markChanged()
  }

  function handleProfileBlur(event) {
    const { name, value } = event.target
    if (name === 'jobTitle') return
    if (errors[name] !== undefined || !value.trim()) {
      setErrors((current) => ({ ...current, [name]: validateField(name, value) }))
    }
  }

  function setNotification(key, value) {
    setNotifications((current) => ({ ...current, [key]: value }))
    markChanged()
  }

  function changeTextSize(value, announce) {
    const clamped = Math.min(TEXT_SIZE_MAX, Math.max(TEXT_SIZE_MIN, value))
    setTextSize(clamped)
    setSizeAnnouncement(announce ? `Text size ${clamped} percent` : '')
    markChanged()
  }

  function handleSubmit(event) {
    event.preventDefault()
    clearTimeout(statusTimer.current)

    const nextErrors = {
      name: validateField('name', profile.name),
      email: validateField('email', profile.email),
    }
    const invalidFields = Object.keys(nextErrors).filter((key) => nextErrors[key])
    setErrors(nextErrors)

    let nextStatus
    if (invalidFields.length > 0) {
      const count = invalidFields.length
      nextStatus = {
        type: 'error',
        text: `Changes not saved. Fix ${count} ${count === 1 ? 'error' : 'errors'} on the Profile tab.`,
      }
      pendingFocus.current = invalidFields[0]
      setActiveTab('profile')
    } else {
      nextStatus = { type: 'success', text: 'Your changes have been saved.' }
    }

    // Clear first so screen readers announce the message again on repeat saves.
    setStatus(null)
    statusTimer.current = setTimeout(() => setStatus(nextStatus), 100)
  }

  return (
    <div className="st-root" data-theme={theme} style={{ fontSize: `${textSize}%` }}>
      <style>{styles}</style>
      <main className="st-container">
        <h1 className="st-title">Settings</h1>
        <p className="st-intro">Manage your profile, notifications and display preferences.</p>

        <form onSubmit={handleSubmit} noValidate>
          <div role="tablist" aria-label="Settings sections" className="st-tablist">
            {TABS.map((tab, index) => {
              const selected = activeTab === tab.id
              return (
                <button
                  key={tab.id}
                  ref={(node) => {
                    tabRefs.current[tab.id] = node
                  }}
                  type="button"
                  role="tab"
                  id={`tab-${tab.id}`}
                  aria-selected={selected}
                  aria-controls={`panel-${tab.id}`}
                  tabIndex={selected ? 0 : -1}
                  className="st-tab"
                  onClick={() => setActiveTab(tab.id)}
                  onKeyDown={(event) => handleTabKeyDown(event, index)}
                >
                  {tab.label}
                </button>
              )
            })}
          </div>

          <div
            role="tabpanel"
            id="panel-profile"
            aria-labelledby="tab-profile"
            tabIndex={0}
            hidden={activeTab !== 'profile'}
            className="st-panel"
          >
            <p className="st-panel-intro">
              Fields marked (required) must be filled in.
            </p>

            <div className="st-field">
              <label htmlFor="profile-name" className="st-label">
                Full name <span className="st-required">(required)</span>
              </label>
              <input
                ref={(node) => {
                  fieldRefs.current.name = node
                }}
                id="profile-name"
                name="name"
                type="text"
                autoComplete="name"
                required
                aria-required="true"
                aria-invalid={errors.name ? 'true' : undefined}
                aria-describedby={errors.name ? 'profile-name-error' : undefined}
                className="st-input"
                value={profile.name}
                onChange={handleProfileChange}
                onBlur={handleProfileBlur}
              />
              {errors.name && (
                <p id="profile-name-error" className="st-error">
                  Error: {errors.name}
                </p>
              )}
            </div>

            <div className="st-field">
              <label htmlFor="profile-email" className="st-label">
                Email address <span className="st-required">(required)</span>
              </label>
              <input
                ref={(node) => {
                  fieldRefs.current.email = node
                }}
                id="profile-email"
                name="email"
                type="email"
                inputMode="email"
                autoComplete="email"
                spellCheck={false}
                required
                aria-required="true"
                aria-invalid={errors.email ? 'true' : undefined}
                aria-describedby={
                  errors.email ? 'profile-email-hint profile-email-error' : 'profile-email-hint'
                }
                className="st-input"
                value={profile.email}
                onChange={handleProfileChange}
                onBlur={handleProfileBlur}
              />
              <p id="profile-email-hint" className="st-hint">
                We use this to sign you in and send account updates.
              </p>
              {errors.email && (
                <p id="profile-email-error" className="st-error">
                  Error: {errors.email}
                </p>
              )}
            </div>

            <div className="st-field">
              <label htmlFor="profile-job-title" className="st-label">
                Job title
              </label>
              <input
                id="profile-job-title"
                name="jobTitle"
                type="text"
                autoComplete="organization-title"
                className="st-input"
                value={profile.jobTitle}
                onChange={handleProfileChange}
              />
            </div>
          </div>

          <div
            role="tabpanel"
            id="panel-notifications"
            aria-labelledby="tab-notifications"
            tabIndex={0}
            hidden={activeTab !== 'notifications'}
            className="st-panel"
          >
            <p id="notifications-intro" className="st-panel-intro">
              Choose how we contact you.
            </p>
            <ul className="st-switch-list" aria-labelledby="notifications-intro">
              {NOTIFICATION_OPTIONS.map((option) => (
                <Switch
                  key={option.key}
                  id={`notify-${option.key}`}
                  label={option.label}
                  description={option.description}
                  checked={notifications[option.key]}
                  onChange={(value) => setNotification(option.key, value)}
                />
              ))}
            </ul>
          </div>

          <div
            role="tabpanel"
            id="panel-display"
            aria-labelledby="tab-display"
            tabIndex={0}
            hidden={activeTab !== 'display'}
            className="st-panel"
          >
            <div className="st-section">
              <label htmlFor="text-size" className="st-label">
                Text size
              </label>
              <div className="st-slider-row">
                <button
                  type="button"
                  className="st-btn st-btn-secondary"
                  onClick={() => changeTextSize(textSize - TEXT_SIZE_STEP, true)}
                  disabled={textSize <= TEXT_SIZE_MIN}
                >
                  Smaller
                </button>
                <input
                  id="text-size"
                  type="range"
                  className="st-range"
                  min={TEXT_SIZE_MIN}
                  max={TEXT_SIZE_MAX}
                  step={TEXT_SIZE_STEP}
                  value={textSize}
                  aria-valuetext={`${textSize} percent`}
                  aria-describedby="text-size-hint"
                  onChange={(event) => changeTextSize(Number(event.target.value), false)}
                />
                <button
                  type="button"
                  className="st-btn st-btn-secondary"
                  onClick={() => changeTextSize(textSize + TEXT_SIZE_STEP, true)}
                  disabled={textSize >= TEXT_SIZE_MAX}
                >
                  Larger
                </button>
                <output htmlFor="text-size" className="st-output" aria-hidden="true">
                  {textSize}%
                </output>
              </div>
              <p id="text-size-hint" className="st-hint">
                From {TEXT_SIZE_MIN}% to {TEXT_SIZE_MAX}%. Changes apply right away.
              </p>
              <span className="st-sr-only" aria-live="polite">
                {sizeAnnouncement}
              </span>
              <p className="st-preview">Preview: this is how text will look.</p>
            </div>

            <div className="st-section">
              <fieldset className="st-fieldset">
                <legend className="st-legend">Theme</legend>
                <div className="st-radio-group">
                  {[
                    { value: 'light', label: 'Light' },
                    { value: 'dark', label: 'Dark' },
                  ].map((option) => (
                    <label key={option.value} className="st-radio">
                      <input
                        type="radio"
                        name="theme"
                        value={option.value}
                        checked={theme === option.value}
                        onChange={() => {
                          setTheme(option.value)
                          markChanged()
                        }}
                      />
                      <span>{option.label}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
            </div>
          </div>

          <div className="st-actions">
            <button type="submit" className="st-btn st-btn-primary">
              Save changes
            </button>
            <div role="status" className="st-status">
              {status && (
                <p
                  className={
                    status.type === 'success' ? 'st-status-success' : 'st-status-error'
                  }
                >
                  <span aria-hidden="true">{status.type === 'success' ? '✓' : '⚠'}</span>
                  <span>{status.text}</span>
                </p>
              )}
            </div>
          </div>
        </form>
      </main>
    </div>
  )
}
