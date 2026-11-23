import { useRef, useState } from 'react'

const MAX_MESSAGE = 500
const TOPICS = [
  { value: 'general', label: 'General question' },
  { value: 'support', label: 'Technical support' },
  { value: 'billing', label: 'Billing' },
  { value: 'feedback', label: 'Feedback' },
]
const EMPTY = { name: '', email: '', topic: '', message: '', consent: false }
const FIELD_ORDER = ['name', 'email', 'topic', 'message', 'consent']
const FIELD_LABELS = {
  name: 'Name',
  email: 'Email',
  topic: 'Topic',
  message: 'Message',
  consent: 'Consent',
}
// Announce the remaining character count only at these thresholds so screen
// reader users are not interrupted on every keystroke.
const ANNOUNCE_AT = [100, 50, 20, 10, 0]

function validateField(name, values) {
  const value = values[name]
  switch (name) {
    case 'name':
      if (!value.trim()) return 'Enter your name.'
      return ''
    case 'email':
      if (!value.trim()) return 'Enter your email address.'
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()))
        return 'Enter an email address in the correct format, like name@example.com.'
      return ''
    case 'topic':
      if (!value) return 'Select a topic.'
      return ''
    case 'message':
      if (!value.trim()) return 'Enter a message.'
      if (value.length > MAX_MESSAGE)
        return `Message must be ${MAX_MESSAGE} characters or fewer.`
      return ''
    case 'consent':
      if (!value) return 'You must agree to be contacted before sending.'
      return ''
    default:
      return ''
  }
}

function validateAll(values) {
  const errors = {}
  for (const field of FIELD_ORDER) {
    const message = validateField(field, values)
    if (message) errors[field] = message
  }
  return errors
}

const styles = `
.cf-wrap {
  box-sizing: border-box;
  max-width: 40rem;
  margin: 0 auto;
  padding: 1.5rem 1rem 3rem;
  font-family: system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif;
  font-size: 1rem;
  line-height: 1.5;
  color: #1a1a1a;
  background: #ffffff;
}
.cf-wrap *, .cf-wrap *::before, .cf-wrap *::after { box-sizing: border-box; }
.cf-wrap h1 { font-size: 1.75rem; line-height: 1.25; margin: 0 0 0.5rem; }
.cf-intro { margin: 0 0 1.5rem; }
.cf-field { margin-bottom: 1.5rem; }
.cf-label {
  display: block;
  font-weight: 600;
  margin-bottom: 0.25rem;
}
.cf-hint { display: block; color: #4a4a4a; margin-bottom: 0.25rem; }
.cf-input, .cf-select, .cf-textarea {
  display: block;
  width: 100%;
  min-height: 2.75rem;
  padding: 0.5rem 0.75rem;
  font: inherit;
  color: #1a1a1a;
  background: #ffffff;
  border: 2px solid #595959;
  border-radius: 4px;
}
.cf-textarea { min-height: 8rem; resize: vertical; }
.cf-input[aria-invalid="true"],
.cf-select[aria-invalid="true"],
.cf-textarea[aria-invalid="true"] {
  border-color: #b00020;
  border-width: 3px;
}
.cf-wrap :focus-visible {
  outline: 3px solid #1a4fd6;
  outline-offset: 2px;
}
.cf-error {
  display: flex;
  gap: 0.375rem;
  align-items: flex-start;
  margin: 0.375rem 0 0;
  color: #b00020;
  font-weight: 600;
}
.cf-error-icon { flex: none; }
.cf-counter { margin: 0.375rem 0 0; color: #4a4a4a; }
.cf-counter-warn { color: #8a3b00; font-weight: 600; }
.cf-check {
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
}
.cf-check input {
  flex: none;
  width: 1.5rem;
  height: 1.5rem;
  margin: 0;
  accent-color: #1a4fd6;
}
.cf-check label { font-weight: 400; }
.cf-button {
  min-height: 2.75rem;
  min-width: 6rem;
  padding: 0.5rem 1.5rem;
  font: inherit;
  font-weight: 600;
  color: #ffffff;
  background: #1a4fd6;
  border: 2px solid #1a4fd6;
  border-radius: 4px;
  cursor: pointer;
}
.cf-button:hover { background: #143fa8; border-color: #143fa8; }
.cf-summary {
  margin-bottom: 1.5rem;
  padding: 1rem;
  border: 3px solid #b00020;
  border-radius: 4px;
}
.cf-summary h2, .cf-success h2 { font-size: 1.25rem; margin: 0 0 0.5rem; }
.cf-summary ul { margin: 0; padding-left: 1.25rem; }
.cf-summary a { color: #b00020; font-weight: 600; }
.cf-success {
  margin-bottom: 1.5rem;
  padding: 1rem;
  border: 3px solid #1e6b30;
  border-radius: 4px;
  color: #1a1a1a;
  background: #eef7f0;
}
.cf-success p { margin: 0; }
.cf-sr-only {
  position: absolute !important;
  width: 1px; height: 1px;
  padding: 0; margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}
@media (forced-colors: active) {
  .cf-input[aria-invalid="true"],
  .cf-select[aria-invalid="true"],
  .cf-textarea[aria-invalid="true"] { border-style: double; border-width: 4px; }
  .cf-button { border-color: ButtonText; }
}
`

function FieldError({ id, message }) {
  if (!message) return null
  return (
    <p id={id} className="cf-error">
      <span className="cf-error-icon" aria-hidden="true">⚠</span>
      <span>
        <span className="cf-sr-only">Error: </span>
        {message}
      </span>
    </p>
  )
}

export default function Screen() {
  const [values, setValues] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [submitted, setSubmitted] = useState(false)
  const [success, setSuccess] = useState(false)
  const [counterAnnouncement, setCounterAnnouncement] = useState('')

  const summaryRef = useRef(null)
  const successRef = useRef(null)
  const fieldRefs = {
    name: useRef(null),
    email: useRef(null),
    topic: useRef(null),
    message: useRef(null),
    consent: useRef(null),
  }

  const remaining = MAX_MESSAGE - values.message.length

  function handleChange(event) {
    const { name, type, checked, value } = event.target
    const next = { ...values, [name]: type === 'checkbox' ? checked : value }
    setValues(next)
    if (success) setSuccess(false)

    // After a failed submit, update that field's error as the user corrects it.
    if (submitted) {
      setErrors((prev) => {
        const copy = { ...prev }
        const message = validateField(name, next)
        if (message) copy[name] = message
        else delete copy[name]
        return copy
      })
    }

    if (name === 'message') {
      const left = MAX_MESSAGE - value.length
      const prevLeft = MAX_MESSAGE - values.message.length
      const crossed = ANNOUNCE_AT.find((t) => left <= t && prevLeft > t)
      if (crossed !== undefined) {
        setCounterAnnouncement(
          left === 0
            ? 'Character limit reached.'
            : `${left} characters remaining.`,
        )
      }
    }
  }

  function handleSubmit(event) {
    event.preventDefault()
    const found = validateAll(values)
    setErrors(found)
    setSubmitted(true)

    if (Object.keys(found).length > 0) {
      setSuccess(false)
      // Wait for the summary to render, then move focus to it.
      requestAnimationFrame(() => summaryRef.current?.focus())
      return
    }

    setValues(EMPTY)
    setErrors({})
    setSubmitted(false)
    setCounterAnnouncement('')
    setSuccess(true)
    requestAnimationFrame(() => successRef.current?.focus())
  }

  function focusField(event, field) {
    event.preventDefault()
    fieldRefs[field].current?.focus()
  }

  const describedBy = (...ids) => ids.filter(Boolean).join(' ') || undefined
  const errorFields = FIELD_ORDER.filter((f) => errors[f])

  return (
    <main className="cf-wrap">
      <style>{styles}</style>
      <h1>Contact us</h1>
      <p className="cf-intro">All fields are required.</p>

      {success && (
        <div
          className="cf-success"
          role="status"
          tabIndex={-1}
          ref={successRef}
          aria-labelledby="cf-success-title"
        >
          <h2 id="cf-success-title">Message sent</h2>
          <p>Thank you. We have received your message and will reply by email.</p>
        </div>
      )}

      {errorFields.length > 0 && (
        <div
          className="cf-summary"
          tabIndex={-1}
          ref={summaryRef}
          aria-labelledby="cf-summary-title"
        >
          <h2 id="cf-summary-title">
            There {errorFields.length === 1 ? 'is a problem' : `are ${errorFields.length} problems`} with your submission
          </h2>
          <ul>
            {errorFields.map((field) => (
              <li key={field}>
                <a href={`#cf-${field}`} onClick={(e) => focusField(e, field)}>
                  {FIELD_LABELS[field]}: {errors[field]}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}

      <form noValidate onSubmit={handleSubmit} aria-labelledby="cf-form-title">
        <h2 id="cf-form-title" className="cf-sr-only">Contact form</h2>

        <div className="cf-field">
          <label className="cf-label" htmlFor="cf-name">Name</label>
          <input
            ref={fieldRefs.name}
            className="cf-input"
            id="cf-name"
            name="name"
            type="text"
            autoComplete="name"
            required
            value={values.name}
            onChange={handleChange}
            aria-invalid={errors.name ? 'true' : undefined}
            aria-describedby={describedBy(errors.name && 'cf-name-error')}
          />
          <FieldError id="cf-name-error" message={errors.name} />
        </div>

        <div className="cf-field">
          <label className="cf-label" htmlFor="cf-email">Email</label>
          <span className="cf-hint" id="cf-email-hint">For example, name@example.com</span>
          <input
            ref={fieldRefs.email}
            className="cf-input"
            id="cf-email"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            spellCheck={false}
            required
            value={values.email}
            onChange={handleChange}
            aria-invalid={errors.email ? 'true' : undefined}
            aria-describedby={describedBy('cf-email-hint', errors.email && 'cf-email-error')}
          />
          <FieldError id="cf-email-error" message={errors.email} />
        </div>

        <div className="cf-field">
          <label className="cf-label" htmlFor="cf-topic">Topic</label>
          <select
            ref={fieldRefs.topic}
            className="cf-select"
            id="cf-topic"
            name="topic"
            required
            value={values.topic}
            onChange={handleChange}
            aria-invalid={errors.topic ? 'true' : undefined}
            aria-describedby={describedBy(errors.topic && 'cf-topic-error')}
          >
            <option value="">Select a topic</option>
            {TOPICS.map((t) => (
              <option key={t.value} value={t.value}>{t.label}</option>
            ))}
          </select>
          <FieldError id="cf-topic-error" message={errors.topic} />
        </div>

        <div className="cf-field">
          <label className="cf-label" htmlFor="cf-message">Message</label>
          <span className="cf-hint" id="cf-message-hint">
            Up to {MAX_MESSAGE} characters.
          </span>
          <textarea
            ref={fieldRefs.message}
            className="cf-textarea"
            id="cf-message"
            name="message"
            rows={6}
            maxLength={MAX_MESSAGE}
            required
            value={values.message}
            onChange={handleChange}
            aria-invalid={errors.message ? 'true' : undefined}
            aria-describedby={describedBy(
              'cf-message-hint',
              'cf-message-counter',
              errors.message && 'cf-message-error',
            )}
          />
          <p
            id="cf-message-counter"
            className={`cf-counter${remaining <= 50 ? ' cf-counter-warn' : ''}`}
          >
            {values.message.length} of {MAX_MESSAGE} characters used
            {' '}({remaining} remaining)
          </p>
          <div className="cf-sr-only" aria-live="polite" aria-atomic="true">
            {counterAnnouncement}
          </div>
          <FieldError id="cf-message-error" message={errors.message} />
        </div>

        <div className="cf-field">
          <div className="cf-check">
            <input
              ref={fieldRefs.consent}
              id="cf-consent"
              name="consent"
              type="checkbox"
              required
              checked={values.consent}
              onChange={handleChange}
              aria-invalid={errors.consent ? 'true' : undefined}
              aria-describedby={describedBy(errors.consent && 'cf-consent-error')}
            />
            <label htmlFor="cf-consent">
              I agree to be contacted by email about my message.
            </label>
          </div>
          <FieldError id="cf-consent-error" message={errors.consent} />
        </div>

        <button type="submit" className="cf-button">Send</button>
      </form>
    </main>
  )
}
