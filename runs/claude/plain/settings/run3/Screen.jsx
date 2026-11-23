import { useRef, useState } from 'react'

const TABS = [
  { id: 'profile', label: 'Profile' },
  { id: 'notifications', label: 'Notifications' },
  { id: 'display', label: 'Display' },
]

const NOTIFICATION_OPTIONS = [
  { id: 'email', label: 'Email notifications', description: 'Get updates in your inbox.' },
  { id: 'push', label: 'Push notifications', description: 'Get alerts on your devices.' },
  { id: 'sms', label: 'SMS notifications', description: 'Get text messages for urgent items.' },
  { id: 'digest', label: 'Weekly digest', description: 'Get a summary of activity each week.' },
]

const THEMES = {
  light: {
    bg: '#f4f5f7',
    surface: '#ffffff',
    text: '#1a1d21',
    muted: '#4b5563',
    border: '#9ca3af',
    accent: '#1d4ed8',
    accentText: '#ffffff',
    trackOff: '#6b7280',
    focus: '#1d4ed8',
    success: '#065f46',
    successBg: '#d1fae5',
  },
  dark: {
    bg: '#111318',
    surface: '#1c1f26',
    text: '#f3f4f6',
    muted: '#c4c9d2',
    border: '#6b7280',
    accent: '#93c5fd',
    accentText: '#0b1220',
    trackOff: '#9ca3af',
    focus: '#93c5fd',
    success: '#a7f3d0',
    successBg: '#064e3b',
  },
}

function Switch({ id, label, description, checked, onChange, colors }) {
  const labelId = `${id}-label`
  const descId = `${id}-desc`
  return (
    <div style={styles.row}>
      <div>
        <div id={labelId} style={{ fontWeight: 600 }}>{label}</div>
        <div id={descId} style={{ color: colors.muted, fontSize: '0.875em' }}>{description}</div>
      </div>
      <button
        type="button"
        role="switch"
        id={id}
        aria-checked={checked}
        aria-labelledby={labelId}
        aria-describedby={descId}
        onClick={() => onChange(!checked)}
        className="settings-focusable"
        style={{
          ...styles.switchTrack,
          background: checked ? colors.accent : colors.trackOff,
        }}
      >
        <span
          aria-hidden="true"
          style={{
            ...styles.switchThumb,
            background: checked ? colors.accentText : '#ffffff',
            transform: checked ? 'translateX(22px)' : 'translateX(0)',
          }}
        />
        <span aria-hidden="true" style={{ ...styles.switchText, color: checked ? colors.accentText : '#ffffff', [checked ? 'left' : 'right']: 8 }}>
          {checked ? 'On' : 'Off'}
        </span>
      </button>
    </div>
  )
}

export default function Screen() {
  const [activeTab, setActiveTab] = useState('profile')
  const [profile, setProfile] = useState({ name: 'Alex Morgan', email: 'alex@example.com' })
  const [notifications, setNotifications] = useState({ email: true, push: false, sms: false, digest: true })
  const [textSize, setTextSize] = useState(16)
  const [theme, setTheme] = useState('light')
  const [message, setMessage] = useState('')
  const tabRefs = useRef([])

  const colors = THEMES[theme]

  const handleTabKeyDown = (event, index) => {
    let next = null
    if (event.key === 'ArrowRight') next = (index + 1) % TABS.length
    else if (event.key === 'ArrowLeft') next = (index - 1 + TABS.length) % TABS.length
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = TABS.length - 1
    if (next !== null) {
      event.preventDefault()
      setActiveTab(TABS[next].id)
      tabRefs.current[next]?.focus()
    }
  }

  const markDirty = () => setMessage('')

  const handleSave = (event) => {
    event.preventDefault()
    const time = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
    setMessage(`Your changes have been saved at ${time}.`)
  }

  const inputStyle = {
    ...styles.input,
    background: colors.surface,
    color: colors.text,
    borderColor: colors.border,
  }

  return (
    <div style={{ ...styles.page, background: colors.bg, color: colors.text, fontSize: textSize }}>
      <style>{`
        .settings-focusable:focus-visible {
          outline: 3px solid ${colors.focus};
          outline-offset: 2px;
        }
        .settings-range { accent-color: ${colors.accent}; }
        .settings-radio { accent-color: ${colors.accent}; width: 1.1em; height: 1.1em; }
        @media (prefers-reduced-motion: reduce) {
          .settings-root * { transition: none !important; }
        }
      `}</style>

      <main className="settings-root" style={{ ...styles.card, background: colors.surface, borderColor: colors.border }}>
        <h1 style={styles.heading}>Settings</h1>

        <form onSubmit={handleSave} noValidate>
          <div role="tablist" aria-label="Settings sections" style={{ ...styles.tablist, borderColor: colors.border }}>
            {TABS.map((tab, index) => {
              const selected = activeTab === tab.id
              return (
                <button
                  key={tab.id}
                  ref={(el) => (tabRefs.current[index] = el)}
                  type="button"
                  role="tab"
                  id={`tab-${tab.id}`}
                  aria-selected={selected}
                  aria-controls={`panel-${tab.id}`}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => setActiveTab(tab.id)}
                  onKeyDown={(e) => handleTabKeyDown(e, index)}
                  className="settings-focusable"
                  style={{
                    ...styles.tab,
                    color: selected ? colors.accent : colors.muted,
                    borderBottomColor: selected ? colors.accent : 'transparent',
                    fontWeight: selected ? 700 : 500,
                  }}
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
            hidden={activeTab !== 'profile'}
            tabIndex={0}
            className="settings-focusable"
            style={styles.panel}
          >
            <h2 style={styles.subheading}>Profile</h2>
            <div style={styles.field}>
              <label htmlFor="profile-name" style={styles.label}>Full name</label>
              <input
                id="profile-name"
                type="text"
                autoComplete="name"
                value={profile.name}
                onChange={(e) => { setProfile({ ...profile, name: e.target.value }); markDirty() }}
                className="settings-focusable"
                style={inputStyle}
              />
            </div>
            <div style={styles.field}>
              <label htmlFor="profile-email" style={styles.label}>Email address</label>
              <input
                id="profile-email"
                type="email"
                autoComplete="email"
                value={profile.email}
                onChange={(e) => { setProfile({ ...profile, email: e.target.value }); markDirty() }}
                className="settings-focusable"
                style={inputStyle}
              />
            </div>
          </div>

          <div
            role="tabpanel"
            id="panel-notifications"
            aria-labelledby="tab-notifications"
            hidden={activeTab !== 'notifications'}
            tabIndex={0}
            className="settings-focusable"
            style={styles.panel}
          >
            <h2 style={styles.subheading}>Notifications</h2>
            {NOTIFICATION_OPTIONS.map((opt) => (
              <Switch
                key={opt.id}
                id={`notify-${opt.id}`}
                label={opt.label}
                description={opt.description}
                checked={notifications[opt.id]}
                onChange={(value) => { setNotifications({ ...notifications, [opt.id]: value }); markDirty() }}
                colors={colors}
              />
            ))}
          </div>

          <div
            role="tabpanel"
            id="panel-display"
            aria-labelledby="tab-display"
            hidden={activeTab !== 'display'}
            tabIndex={0}
            className="settings-focusable"
            style={styles.panel}
          >
            <h2 style={styles.subheading}>Display</h2>
            <div style={styles.field}>
              <label htmlFor="text-size" style={styles.label}>
                Text size: <span>{textSize}px</span>
              </label>
              <input
                id="text-size"
                type="range"
                min={12}
                max={24}
                step={1}
                value={textSize}
                aria-valuetext={`${textSize} pixels`}
                onChange={(e) => { setTextSize(Number(e.target.value)); markDirty() }}
                className="settings-focusable settings-range"
                style={{ width: '100%' }}
              />
              <div aria-hidden="true" style={{ ...styles.rangeLabels, color: colors.muted }}>
                <span>Smaller</span>
                <span>Larger</span>
              </div>
            </div>

            <fieldset style={{ ...styles.fieldset, borderColor: colors.border }}>
              <legend style={styles.label}>Theme</legend>
              {['light', 'dark'].map((value) => (
                <label key={value} style={styles.radioLabel}>
                  <input
                    type="radio"
                    name="theme"
                    value={value}
                    checked={theme === value}
                    onChange={() => { setTheme(value); markDirty() }}
                    className="settings-focusable settings-radio"
                  />
                  {value === 'light' ? 'Light' : 'Dark'}
                </label>
              ))}
            </fieldset>
          </div>

          <div style={styles.footer}>
            <button
              type="submit"
              className="settings-focusable"
              style={{ ...styles.saveButton, background: colors.accent, color: colors.accentText }}
            >
              Save changes
            </button>
            <div role="status" aria-live="polite" style={{ minHeight: '1.5em' }}>
              {message && (
                <p style={{ ...styles.message, background: colors.successBg, color: colors.success }}>
                  <span aria-hidden="true">✓ </span>{message}
                </p>
              )}
            </div>
          </div>
        </form>
      </main>
    </div>
  )
}

const styles = {
  page: {
    minHeight: '100vh',
    padding: '2em 1em',
    boxSizing: 'border-box',
    fontFamily: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
    lineHeight: 1.5,
  },
  card: {
    maxWidth: 560,
    margin: '0 auto',
    padding: '1.5em',
    borderRadius: 12,
    border: '1px solid',
  },
  heading: { fontSize: '1.75em', margin: '0 0 0.75em' },
  subheading: { fontSize: '1.25em', margin: '0 0 0.75em' },
  tablist: { display: 'flex', gap: '0.25em', borderBottom: '1px solid', marginBottom: '1.25em', flexWrap: 'wrap' },
  tab: {
    background: 'none',
    border: 'none',
    borderBottom: '3px solid',
    padding: '0.6em 1em',
    fontSize: '1em',
    fontFamily: 'inherit',
    cursor: 'pointer',
    marginBottom: -1,
    minHeight: 44,
  },
  panel: { borderRadius: 4 },
  field: { marginBottom: '1.25em' },
  label: { display: 'block', fontWeight: 600, marginBottom: '0.35em' },
  input: {
    width: '100%',
    boxSizing: 'border-box',
    padding: '0.6em 0.75em',
    fontSize: '1em',
    fontFamily: 'inherit',
    border: '1px solid',
    borderRadius: 6,
  },
  row: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '1em',
    padding: '0.75em 0',
  },
  switchTrack: {
    position: 'relative',
    flexShrink: 0,
    width: 56,
    height: 32,
    border: 'none',
    borderRadius: 16,
    padding: 0,
    cursor: 'pointer',
    transition: 'background 0.2s',
  },
  switchThumb: {
    position: 'absolute',
    top: 4,
    left: 4,
    width: 24,
    height: 24,
    borderRadius: '50%',
    transition: 'transform 0.2s',
    zIndex: 1,
  },
  switchText: {
    position: 'absolute',
    top: '50%',
    transform: 'translateY(-50%)',
    fontSize: 10,
    fontWeight: 700,
  },
  rangeLabels: { display: 'flex', justifyContent: 'space-between', fontSize: '0.875em' },
  fieldset: { border: '1px solid', borderRadius: 6, padding: '0.75em 1em', margin: 0 },
  radioLabel: { display: 'inline-flex', alignItems: 'center', gap: '0.5em', marginRight: '1.5em', minHeight: 44, cursor: 'pointer' },
  footer: { marginTop: '1.5em', display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '0.75em' },
  saveButton: {
    border: 'none',
    borderRadius: 6,
    padding: '0.7em 1.4em',
    fontSize: '1em',
    fontFamily: 'inherit',
    fontWeight: 600,
    cursor: 'pointer',
    minHeight: 44,
  },
  message: { margin: 0, padding: '0.5em 0.85em', borderRadius: 6 },
}
