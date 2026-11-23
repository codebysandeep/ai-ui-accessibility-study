import { useEffect, useId, useRef, useState } from 'react'

const MAX_MESSAGE = 500
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const TOPICS = ['General question', 'Technical support', 'Billing', 'Feedback']
const COUNTER_THRESHOLDS = [100, 50, 20, 0]

const EMPTY_VALUES = { name: '', email: '', topic: '', message: '', consent: false }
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
    errors.message = `Shorten your message to ${MAX_MESSAGE} characters or fewer. It is ${values.message.length - MAX_MESSAGE} characters too long.`
  }
  if (!values.consent) {
    errors.consent = 'Check the box to agree to be contacted.'
  }
  return errors
}

function remainingText(remaining) {
  if (remaining < 0) {
    const over = -remaining
    return `${over} character${over === 1 ? '' : 's'} over the limit`
  }
  return `${remaining} character${remaining === 1 ? '' : 's'} remaining`
}

const styles = `
.cf-page {
  font-family: system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif;
  font-size: 1rem;
  line-height: 1.5;
  color: #1a1a1a;
  background: #ffffff;
  max-width: 40rem;
  margin: 0 auto;
  padding: 2rem 1rem;
}
.cf-page h1 {
  font-size: 1.75rem;
  line-height: 1.25;
  margin: 0 0 0.5rem;
}
.cf-intro {
  margin: 0 0 1.5rem;
}
.cf-field {
  margin-bottom: 1.5rem;
}
.cf-label {
  display: block;
  font-weight: 600;
  margin-bottom: 0.25rem;
}
.cf-req {
  font-weight: 400;
  color: #4a4a4a;
}
.cf-hint {
  display: block;
  color: #4a4a4a;
  font-size: 0.9375rem;
  margin-bottom: 0.25rem;
}
.cf-input,
.cf-select,
.cf-textarea {
  box-sizing: border-box;
  width: 100%;
  min-height: 2.75rem;
  padding: 0.5rem 0.75rem;
  font: inherit;
  color: #1a1a1a;
  background: #ffffff;
  border: 2px solid #6b6b6b;
  border-radius: 4px;
}
.cf-textarea {
  min-height: 8rem;
  resize: vertical;
}
.cf-input[aria-invalid="true"],
.cf-select[aria-invalid="true"],
.cf-textarea[aria-invalid="true"] {
  border-color: #b3261e;
  border-width: 3px;
}
.cf-input:focus-visible,
.cf-select:focus-visible,
.cf-textarea:focus-visible,
.cf-checkbox:focus-visible,
.cf-button:focus-visible,
.cf-success:focus-visible {
  outline: 3px solid #0b57d0;
  outline-offset: 2px;
}
.cf-error {
  display: flex;
  gap: 0.375rem;
  align-items: flex-start;
  color: #b3261e;
  font-weight: 600;
  margin-top: 0.375rem;
}
.cf-error-icon {
  flex: none;
}
.cf-counter {
  margin-top: 0.25rem;
  color: #4a4a4a;
  font-size: 0.9375rem;
}
.cf-counter--over {
  color: #b3261e;
  font-weight: 600;
}
.cf-check {
  display: flex;
  gap: 0.75rem;
  align-items: flex-start;
}
.cf-checkbox {
  flex: none;
  width: 1.5rem;
  height: 1.5rem;
  margin: 0;
  accent-color: #0b57d0;
}
.cf-check .cf-label {
  font-weight: 400;
  margin: 0;
}
.cf-checkbox[aria-invalid="true"] {
  outline: 2px solid #b3261e;
  outline-offset: 2px;
}
.cf-button {
  min-height: 2.75rem;
  min-width: 6rem;
  padding: 0.625rem 1.5rem;
  font: inherit;
  font-weight: 600;
  color: #ffffff;
  background: #0b57d0;
  border: 2px solid #0b57d0;
  border-radius: 4px;
  cursor: pointer;
}
.cf-button:hover {
  background: #0842a0;
  border-color: #0842a0;
}
.cf-success {
  border: 2px solid #146c2e;
  border-left-width: 8px;
  background: #f0f9f2;
  color: #0d4a1f;
  padding: 1rem;
  border-radius: 4px;
  margin-bottom: 1.5rem;
}
.cf-success h2 {
  font-size: 1.25rem;
  margin: 0 0 0.25rem;
}
.cf-success p {
  margin: 0;
}
.cf-error-summary {
  border: 2px solid #b3261e;
  border-left-width: 8px;
  padding: 1rem;
  border-radius: 4px;
  margin-bottom: 1.5rem;
  color: #1a1a1a;
}
.cf-error-summary h2 {
  font-size: 1.25rem;
  margin: 0 0 0.5rem;
  color: #b3261e;
}
.cf-error-summary ul {
  margin: 0;
  padding-left: 1.25rem;
}
.cf-error-summary a {
  color: #b3261e;
  font-weight: 600;
}
.cf-error-summary a:focus-visible {
  outline: 3px solid #0b57d0;
  outline-offset: 2px;
}
.cf-sr-only {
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
@media (forced-colors: active) {
  .cf-input[aria-invalid="true"],
  .cf-select[aria-invalid="true"],
  .cf-textarea[aria-invalid="true"] {
    border-color: Mark;
  }
  .cf-button {
    border-color: ButtonText;
  }
}
@media (prefers-reduced-motion: reduce) {
  * {
    scroll-behavior: auto !important;
  }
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
  const uid = useId()
  const ids = {
    name: `${uid}-name`,
    email: `${uid}-email`,
    topic: `${uid}-topic`,
    message: `${uid}-message`,
    consent: `${uid}-consent`,
  }
  const errorId = (field) => `${ids[field]}-error`
  const messageHintId = `${ids.message}-hint`
  const counterId = `${ids.message}-counter`

  const [values, setValues] = useState(EMPTY_VALUES)
  const [errors, setErrors] = useState({})
  const [submitted, setSubmitted] = useState(false)
  const [successName, setSuccessName] = useState('')
  const [counterAnnouncement, setCounterAnnouncement] = useState('')

  const fieldRefs = {
    name: useRef(null),
    email: useRef(null),
    topic: useRef(null),
    message: useRef(null),
    consent: useRef(null),
  }
  const summaryRef = useRef(null)
  const successRef = useRef(null)
  const lastThresholdRef = useRef(null)
  const [focusTarget, setFocusTarget] = useState(null)

  const remaining = MAX_MESSAGE - values.message.length

  // Announce the counter only when crossing thresholds so screen reader users
  // are not interrupted on every keystroke.
  useEffect(() => {
    let bucket = null
    if (remaining < 0) {
      bucket = 'over'
    } else {
      for (const t of COUNTER_THRESHOLDS) {
        if (remaining <= t) bucket = t
      }
    }
    if (bucket !== lastThresholdRef.current) {
      lastThresholdRef.current = bucket
      setCounterAnnouncement(bucket === null ? '' : remainingText(remaining))
    }
  }, [remaining])

  useEffect(() => {
    if (focusTarget === 'summary') summaryRef.current?.focus()
    if (focusTarget === 'success') successRef.current?.focus()
    if (focusTarget) setFocusTarget(null)
  }, [focusTarget])

  function update(field, value) {
    setValues((v) => ({ ...v, [field]: value }))
    if (successName) setSuccessName('')
    // After a submit attempt, clear an error as soon as it is fixed.
    if (submitted && errors[field]) {
      const next = validate({ ...values, [field]: value })
      setErrors((e) => {
        const copy = { ...e }
        if (next[field]) copy[field] = next[field]
        else delete copy[field]
        return copy
      })
    }
  }

  function handleSubmit(event) {
    event.preventDefault()
    const result = validate(values)
    setErrors(result)
    setSubmitted(true)
    if (Object.keys(result).length > 0) {
      setSuccessName('')
      setFocusTarget('summary')
      return
    }
    setSuccessName(values.name.trim())
    setValues(EMPTY_VALUES)
    setErrors({})
    setSubmitted(false)
    lastThresholdRef.current = null
    setCounterAnnouncement('')
    setFocusTarget('success')
  }

  function focusField(event, field) {
    event.preventDefault()
    fieldRefs[field].current?.focus()
  }

  const describedBy = (...parts) => parts.filter(Boolean).join(' ') || undefined
  const errorList = FIELD_ORDER.filter((f) => errors[f])
  const labels = {
    name: 'Name',
    email: 'Email',
    topic: 'Topic',
    message: 'Message',
    consent: 'Consent',
  }

  return (
    <main className="cf-page">
      <style>{styles}</style>
      <h1>Contact us</h1>
      <p className="cf-intro">All fields are required.</p>

      <div role="status" aria-live="polite">
        {successName && (
          <div className="cf-success" ref={successRef} tabIndex={-1}>
            <h2>Message sent</h2>
            <p>Thank you, {successName}. We received your message and will reply by email.</p>
          </div>
        )}
      </div>

      {errorList.length > 0 && (
        <div
          className="cf-error-summary"
          ref={summaryRef}
          tabIndex={-1}
          role="alert"
          aria-labelledby={`${uid}-summary-title`}
        >
          <h2 id={`${uid}-summary-title`}>
            There {errorList.length === 1 ? 'is 1 problem' : `are ${errorList.length} problems`} with your form
          </h2>
          <ul>
            {errorList.map((f) => (
              <li key={f}>
                <a href={`#${ids[f]}`} onClick={(e) => focusField(e, f)}>
                  {labels[f]}: {errors[f]}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate aria-label="Contact form">
        <div className="cf-field">
          <label className="cf-label" htmlFor={ids.name}>
            Name <span className="cf-req">(required)</span>
          </label>
          <input
            ref={fieldRefs.name}
            id={ids.name}
            className="cf-input"
            type="text"
            name="name"
            autoComplete="name"
            required
            aria-required="true"
            aria-invalid={errors.name ? 'true' : 'false'}
            aria-describedby={describedBy(errors.name && errorId('name'))}
            value={values.name}
            onChange={(e) => update('name', e.target.value)}
          />
          <FieldError id={errorId('name')} message={errors.name} />
        </div>

        <div className="cf-field">
          <label className="cf-label" htmlFor={ids.email}>
            Email <span className="cf-req">(required)</span>
          </label>
          <span className="cf-hint" id={`${ids.email}-hint`}>
            For example, name@example.com
          </span>
          <input
            ref={fieldRefs.email}
            id={ids.email}
            className="cf-input"
            type="email"
            name="email"
            inputMode="email"
            autoComplete="email"
            spellCheck="false"
            required
            aria-required="true"
            aria-invalid={errors.email ? 'true' : 'false'}
            aria-describedby={describedBy(`${ids.email}-hint`, errors.email && errorId('email'))}
            value={values.email}
            onChange={(e) => update('email', e.target.value)}
          />
          <FieldError id={errorId('email')} message={errors.email} />
        </div>

        <div className="cf-field">
          <label className="cf-label" htmlFor={ids.topic}>
            Topic <span className="cf-req">(required)</span>
          </label>
          <select
            ref={fieldRefs.topic}
            id={ids.topic}
            className="cf-select"
            name="topic"
            required
            aria-required="true"
            aria-invalid={errors.topic ? 'true' : 'false'}
            aria-describedby={describedBy(errors.topic && errorId('topic'))}
            value={values.topic}
            onChange={(e) => update('topic', e.target.value)}
          >
            <option value="">Select a topic</option>
            {TOPICS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
          <FieldError id={errorId('topic')} message={errors.topic} />
        </div>

        <div className="cf-field">
          <label className="cf-label" htmlFor={ids.message}>
            Message <span className="cf-req">(required)</span>
          </label>
          <span className="cf-hint" id={messageHintId}>
            Up to {MAX_MESSAGE} characters.
          </span>
          <textarea
            ref={fieldRefs.message}
            id={ids.message}
            className="cf-textarea"
            name="message"
            rows={6}
            required
            aria-required="true"
            aria-invalid={errors.message ? 'true' : 'false'}
            aria-describedby={describedBy(messageHintId, counterId, errors.message && errorId('message'))}
            value={values.message}
            onChange={(e) => update('message', e.target.value)}
          />
          <p id={counterId} className={`cf-counter${remaining < 0 ? ' cf-counter--over' : ''}`}>
            {remaining < 0 && (
              <span className="cf-error-icon" aria-hidden="true">⚠ </span>
            )}
            {remainingText(remaining)}
          </p>
          <div className="cf-sr-only" aria-live="polite" aria-atomic="true">
            {counterAnnouncement}
          </div>
          <FieldError id={errorId('message')} message={errors.message} />
        </div>

        <div className="cf-field">
          <div className="cf-check">
            <input
              ref={fieldRefs.consent}
              id={ids.consent}
              className="cf-checkbox"
              type="checkbox"
              name="consent"
              required
              aria-required="true"
              aria-invalid={errors.consent ? 'true' : 'false'}
              aria-describedby={describedBy(errors.consent && errorId('consent'))}
              checked={values.consent}
              onChange={(e) => update('consent', e.target.checked)}
            />
            <label className="cf-label" htmlFor={ids.consent}>
              I agree to be contacted by email about my message.{' '}
              <span className="cf-req">(required)</span>
            </label>
          </div>
          <FieldError id={errorId('consent')} message={errors.consent} />
        </div>

        <button type="submit" className="cf-button">
          Send
        </button>
      </form>
    </main>
  )
}
