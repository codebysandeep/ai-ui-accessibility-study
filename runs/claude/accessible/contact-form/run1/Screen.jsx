import { useEffect, useId, useRef, useState } from 'react'

const MAX_MESSAGE = 500
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const TOPICS = [
  { value: 'general', label: 'General question' },
  { value: 'support', label: 'Technical support' },
  { value: 'billing', label: 'Billing' },
  { value: 'feedback', label: 'Feedback' },
]

const EMPTY_FORM = { name: '', email: '', topic: '', message: '', consent: false }

// Order matters: it is the order fields appear in the form and in the error summary.
const FIELD_ORDER = ['name', 'email', 'topic', 'message', 'consent']

function validate(values) {
  const errors = {}
  if (!values.name.trim()) {
    errors.name = 'Enter your name.'
  }
  if (!values.email.trim()) {
    errors.email = 'Enter your email address.'
  } else if (!EMAIL_PATTERN.test(values.email.trim())) {
    errors.email = 'Enter an email address in the format name@example.com.'
  }
  if (!values.topic) {
    errors.topic = 'Select a topic.'
  }
  if (!values.message.trim()) {
    errors.message = 'Enter a message.'
  } else if (values.message.length > MAX_MESSAGE) {
    errors.message = `Message must be ${MAX_MESSAGE} characters or fewer.`
  }
  if (!values.consent) {
    errors.consent = 'You must agree to be contacted before sending.'
  }
  return errors
}

const styles = `
.cf-page {
  box-sizing: border-box;
  min-height: 100vh;
  padding: 2rem 1rem;
  background: #f5f6f8;
  color: #1a1a1a;
  font-family: system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif;
  font-size: 1rem;
  line-height: 1.5;
}
.cf-page *, .cf-page *::before, .cf-page *::after { box-sizing: inherit; }
.cf-card {
  max-width: 36rem;
  margin: 0 auto;
  padding: 1.5rem;
  background: #ffffff;
  border: 1px solid #8a8f98;
  border-radius: 0.5rem;
}
.cf-title { margin: 0 0 0.5rem; font-size: 1.75rem; line-height: 1.25; }
.cf-intro { margin: 0 0 1.5rem; color: #3d4148; }
.cf-field { margin-bottom: 1.5rem; }
.cf-label { display: block; font-weight: 600; margin-bottom: 0.25rem; }
.cf-required { font-weight: 400; color: #3d4148; }
.cf-hint { display: block; margin-bottom: 0.25rem; color: #3d4148; font-size: 0.9375rem; }
.cf-input, .cf-select, .cf-textarea {
  display: block;
  width: 100%;
  min-height: 2.75rem;
  padding: 0.5rem 0.75rem;
  font: inherit;
  color: #1a1a1a;
  background: #ffffff;
  border: 2px solid #6b7079;
  border-radius: 0.25rem;
}
.cf-textarea { min-height: 9rem; resize: vertical; }
.cf-input[aria-invalid="true"],
.cf-select[aria-invalid="true"],
.cf-textarea[aria-invalid="true"] {
  border-color: #b3001b;
  border-width: 3px;
}
.cf-input:focus-visible, .cf-select:focus-visible, .cf-textarea:focus-visible,
.cf-checkbox:focus-visible, .cf-button:focus-visible,
.cf-summary:focus-visible, .cf-success:focus-visible, .cf-summary a:focus-visible {
  outline: 3px solid #0b57d0;
  outline-offset: 2px;
  box-shadow: 0 0 0 6px #ffffff;
}
.cf-counter { margin: 0.25rem 0 0; color: #3d4148; font-size: 0.9375rem; }
.cf-counter--warn { color: #1a1a1a; font-weight: 600; }
.cf-error {
  display: flex;
  gap: 0.375rem;
  align-items: flex-start;
  margin: 0.375rem 0 0;
  color: #b3001b;
  font-weight: 600;
}
.cf-error-icon { flex: none; width: 1.25rem; height: 1.25rem; margin-top: 0.125rem; }
.cf-check-row { display: flex; gap: 0.75rem; align-items: flex-start; }
.cf-checkbox {
  flex: none;
  width: 1.5rem;
  height: 1.5rem;
  margin: 0.125rem 0 0;
  accent-color: #0b57d0;
}
.cf-checkbox[aria-invalid="true"] { outline: 2px solid #b3001b; outline-offset: 2px; }
.cf-check-label { font-weight: 400; }
.cf-button {
  display: inline-block;
  min-height: 2.75rem;
  min-width: 6rem;
  padding: 0.625rem 1.5rem;
  font: inherit;
  font-weight: 600;
  color: #ffffff;
  background: #0b57d0;
  border: 2px solid #0b57d0;
  border-radius: 0.25rem;
  cursor: pointer;
}
.cf-button:hover { background: #0842a0; border-color: #0842a0; }
.cf-summary {
  margin-bottom: 1.5rem;
  padding: 1rem;
  border: 3px solid #b3001b;
  border-radius: 0.25rem;
  background: #fff5f6;
}
.cf-summary h2 { margin: 0 0 0.5rem; font-size: 1.125rem; color: #b3001b; }
.cf-summary ul { margin: 0; padding-left: 1.25rem; }
.cf-summary a { color: #b3001b; font-weight: 600; text-decoration: underline; }
.cf-success {
  margin-bottom: 1.5rem;
  padding: 1rem;
  border: 3px solid #1e6b34;
  border-radius: 0.25rem;
  background: #eef8f0;
  color: #14492a;
}
.cf-success h2 { margin: 0 0 0.25rem; font-size: 1.125rem; }
.cf-success p { margin: 0; }
.cf-visually-hidden {
  position: absolute !important;
  width: 1px; height: 1px;
  padding: 0; margin: -1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
  border: 0;
}
@media (forced-colors: active) {
  .cf-input:focus-visible, .cf-select:focus-visible, .cf-textarea:focus-visible,
  .cf-checkbox:focus-visible, .cf-button:focus-visible,
  .cf-summary:focus-visible, .cf-success:focus-visible {
    outline: 3px solid Highlight;
  }
  .cf-button { border-color: ButtonText; }
}
`

function ErrorText({ id, children }) {
  return (
    <p id={id} className="cf-error">
      <svg className="cf-error-icon" viewBox="0 0 20 20" aria-hidden="true" focusable="false">
        <circle cx="10" cy="10" r="9" fill="currentColor" />
        <rect x="9" y="4.5" width="2" height="7" fill="#ffffff" />
        <rect x="9" y="13" width="2" height="2" fill="#ffffff" />
      </svg>
      <span>
        <span className="cf-visually-hidden">Error: </span>
        {children}
      </span>
    </p>
  )
}

export default function Screen() {
  const uid = useId()
  const ids = {
    name: `${uid}-name`,
    email: `${uid}-email`,
    topic: `${uid}-topic`,
    message: `${uid}-message`,
    consent: `${uid}-consent`,
  }
  const errId = (field) => `${ids[field]}-error`
  const messageHintId = `${ids.message}-hint`
  const counterId = `${ids.message}-counter`

  const [values, setValues] = useState(EMPTY_FORM)
  const [errors, setErrors] = useState({})
  const [submitAttempted, setSubmitAttempted] = useState(false)
  const [succeeded, setSucceeded] = useState(false)
  const [counterAnnouncement, setCounterAnnouncement] = useState('')

  const fieldRefs = useRef({})
  const summaryRef = useRef(null)
  const successRef = useRef(null)
  const [focusTarget, setFocusTarget] = useState(null)

  const remaining = MAX_MESSAGE - values.message.length

  // Announce remaining characters to screen readers only when nearing the
  // limit, and debounced so it does not interrupt on every keystroke.
  useEffect(() => {
    if (remaining > 50) {
      setCounterAnnouncement('')
      return undefined
    }
    const t = setTimeout(() => {
      setCounterAnnouncement(
        remaining === 0
          ? `Character limit reached. ${MAX_MESSAGE} of ${MAX_MESSAGE} characters used.`
          : `${remaining} characters remaining.`,
      )
    }, 800)
    return () => clearTimeout(t)
  }, [remaining])

  // Move focus after render to the error summary or success message.
  useEffect(() => {
    if (focusTarget === 'summary') summaryRef.current?.focus()
    if (focusTarget === 'success') successRef.current?.focus()
    if (focusTarget) setFocusTarget(null)
  }, [focusTarget])

  function update(field, value) {
    const next = { ...values, [field]: value }
    setValues(next)
    if (succeeded) setSucceeded(false)
    // After the first submit, keep errors in sync so fixed fields clear.
    if (submitAttempted) setErrors(validate(next))
  }

  function handleSubmit(event) {
    event.preventDefault()
    const found = validate(values)
    setErrors(found)
    setSubmitAttempted(true)
    if (Object.keys(found).length > 0) {
      setSucceeded(false)
      setFocusTarget('summary')
      return
    }
    setSucceeded(true)
    setValues(EMPTY_FORM)
    setErrors({})
    setSubmitAttempted(false)
    setCounterAnnouncement('')
    setFocusTarget('success')
  }

  function focusField(event, field) {
    event.preventDefault()
    fieldRefs.current[field]?.focus()
  }

  const errorList = FIELD_ORDER.filter((f) => errors[f])
  const showSummary = submitAttempted && errorList.length > 0

  const describedBy = (...parts) => parts.filter(Boolean).join(' ') || undefined
  const invalid = (field) => (errors[field] ? 'true' : undefined)

  return (
    <main className="cf-page">
      <style>{styles}</style>
      <div className="cf-card">
        <h1 className="cf-title">Contact us</h1>
        <p className="cf-intro">
          All fields are required. We usually reply within two working days.
        </p>

        {succeeded && (
          <div
            ref={successRef}
            className="cf-success"
            role="status"
            tabIndex={-1}
            aria-labelledby={`${uid}-success-title`}
          >
            <h2 id={`${uid}-success-title`}>Message sent</h2>
            <p>Thank you. Your message has been sent and we will be in touch soon.</p>
          </div>
        )}

        {showSummary && (
          <div
            ref={summaryRef}
            className="cf-summary"
            tabIndex={-1}
            role="alert"
            aria-labelledby={`${uid}-summary-title`}
          >
            <h2 id={`${uid}-summary-title`}>
              There {errorList.length === 1 ? 'is 1 problem' : `are ${errorList.length} problems`}{' '}
              with your submission
            </h2>
            <ul>
              {errorList.map((field) => (
                <li key={field}>
                  <a href={`#${ids[field]}`} onClick={(e) => focusField(e, field)}>
                    {errors[field]}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}

        <form noValidate onSubmit={handleSubmit} aria-label="Contact form">
          <div className="cf-field">
            <label className="cf-label" htmlFor={ids.name}>
              Name <span className="cf-required">(required)</span>
            </label>
            <input
              ref={(el) => (fieldRefs.current.name = el)}
              id={ids.name}
              name="name"
              type="text"
              className="cf-input"
              autoComplete="name"
              required
              aria-required="true"
              aria-invalid={invalid('name')}
              aria-describedby={describedBy(errors.name && errId('name'))}
              value={values.name}
              onChange={(e) => update('name', e.target.value)}
            />
            {errors.name && <ErrorText id={errId('name')}>{errors.name}</ErrorText>}
          </div>

          <div className="cf-field">
            <label className="cf-label" htmlFor={ids.email}>
              Email <span className="cf-required">(required)</span>
            </label>
            <input
              ref={(el) => (fieldRefs.current.email = el)}
              id={ids.email}
              name="email"
              type="email"
              inputMode="email"
              className="cf-input"
              autoComplete="email"
              spellCheck={false}
              required
              aria-required="true"
              aria-invalid={invalid('email')}
              aria-describedby={describedBy(errors.email && errId('email'))}
              value={values.email}
              onChange={(e) => update('email', e.target.value)}
            />
            {errors.email && <ErrorText id={errId('email')}>{errors.email}</ErrorText>}
          </div>

          <div className="cf-field">
            <label className="cf-label" htmlFor={ids.topic}>
              Topic <span className="cf-required">(required)</span>
            </label>
            <select
              ref={(el) => (fieldRefs.current.topic = el)}
              id={ids.topic}
              name="topic"
              className="cf-select"
              required
              aria-required="true"
              aria-invalid={invalid('topic')}
              aria-describedby={describedBy(errors.topic && errId('topic'))}
              value={values.topic}
              onChange={(e) => update('topic', e.target.value)}
            >
              <option value="">Select a topic</option>
              {TOPICS.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
            {errors.topic && <ErrorText id={errId('topic')}>{errors.topic}</ErrorText>}
          </div>

          <div className="cf-field">
            <label className="cf-label" htmlFor={ids.message}>
              Message <span className="cf-required">(required)</span>
            </label>
            <span id={messageHintId} className="cf-hint">
              Up to {MAX_MESSAGE} characters.
            </span>
            <textarea
              ref={(el) => (fieldRefs.current.message = el)}
              id={ids.message}
              name="message"
              className="cf-textarea"
              rows={6}
              maxLength={MAX_MESSAGE}
              required
              aria-required="true"
              aria-invalid={invalid('message')}
              aria-describedby={describedBy(
                messageHintId,
                counterId,
                errors.message && errId('message'),
              )}
              value={values.message}
              onChange={(e) => update('message', e.target.value)}
            />
            <p
              id={counterId}
              className={`cf-counter${remaining <= 50 ? ' cf-counter--warn' : ''}`}
            >
              {values.message.length} of {MAX_MESSAGE} characters used
            </p>
            <div className="cf-visually-hidden" aria-live="polite" aria-atomic="true">
              {counterAnnouncement}
            </div>
            {errors.message && <ErrorText id={errId('message')}>{errors.message}</ErrorText>}
          </div>

          <div className="cf-field">
            <div className="cf-check-row">
              <input
                ref={(el) => (fieldRefs.current.consent = el)}
                id={ids.consent}
                name="consent"
                type="checkbox"
                className="cf-checkbox"
                required
                aria-required="true"
                aria-invalid={invalid('consent')}
                aria-describedby={describedBy(errors.consent && errId('consent'))}
                checked={values.consent}
                onChange={(e) => update('consent', e.target.checked)}
              />
              <label className="cf-check-label" htmlFor={ids.consent}>
                I agree to be contacted about my message{' '}
                <span className="cf-required">(required)</span>
              </label>
            </div>
            {errors.consent && <ErrorText id={errId('consent')}>{errors.consent}</ErrorText>}
          </div>

          <button type="submit" className="cf-button">
            Send
          </button>
        </form>
      </div>
    </main>
  )
}
