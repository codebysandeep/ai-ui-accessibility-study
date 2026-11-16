import { useId, useRef, useState } from 'react'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// Placeholder authentication. Replace with a real request.
// Rejects every attempt so the failure message can be seen.
function defaultSignIn() {
  return new Promise((_, reject) => {
    setTimeout(() => reject(new Error('invalid-credentials')), 800)
  })
}

const styles = `
.login-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1.5rem;
  background: #f3f4f6;
  color: #111827;
  font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  font-size: 1rem;
  line-height: 1.5;
  box-sizing: border-box;
}
.login-page *, .login-page *::before, .login-page *::after {
  box-sizing: inherit;
}
.login-card {
  width: 100%;
  max-width: 26rem;
  padding: 2rem;
  background: #ffffff;
  border: 1px solid #d1d5db;
  border-radius: 0.75rem;
}
.login-title {
  margin: 0 0 0.25rem;
  font-size: 1.75rem;
  line-height: 1.25;
}
.login-intro {
  margin: 0 0 1.5rem;
  color: #4b5563;
}
.login-alert {
  display: flex;
  gap: 0.5rem;
  margin: 0 0 1.25rem;
  padding: 0.75rem 1rem;
  border: 2px solid #b91c1c;
  border-left-width: 6px;
  border-radius: 0.5rem;
  background: #fef2f2;
  color: #7f1d1d;
}
.login-alert:focus {
  outline: 3px solid #1d4ed8;
  outline-offset: 2px;
}
.login-alert p {
  margin: 0;
}
.login-field {
  margin-bottom: 1.25rem;
}
.login-label {
  display: block;
  margin-bottom: 0.375rem;
  font-weight: 600;
}
.login-hint {
  margin: 0 0 0.375rem;
  font-size: 0.875rem;
  color: #4b5563;
}
.login-input {
  display: block;
  width: 100%;
  min-height: 2.75rem;
  padding: 0.5rem 0.75rem;
  font: inherit;
  color: #111827;
  background: #ffffff;
  border: 2px solid #6b7280;
  border-radius: 0.5rem;
}
.login-input[aria-invalid="true"] {
  border-color: #b91c1c;
}
.login-input:focus-visible,
.login-toggle:focus-visible,
.login-submit:focus-visible,
.login-link:focus-visible,
.login-checkbox:focus-visible {
  outline: 3px solid #1d4ed8;
  outline-offset: 2px;
}
.login-password-row {
  display: flex;
  gap: 0.5rem;
}
.login-password-row .login-input {
  flex: 1 1 auto;
  min-width: 0;
}
.login-toggle {
  flex: 0 0 auto;
  min-width: 4.5rem;
  min-height: 2.75rem;
  padding: 0.5rem 0.75rem;
  font: inherit;
  font-weight: 600;
  color: #1d4ed8;
  background: #ffffff;
  border: 2px solid #1d4ed8;
  border-radius: 0.5rem;
  cursor: pointer;
}
.login-toggle:hover {
  background: #eff6ff;
}
.login-field-error {
  display: flex;
  gap: 0.375rem;
  margin: 0.375rem 0 0;
  font-size: 0.9375rem;
  color: #b91c1c;
  font-weight: 600;
}
.login-options {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  margin-bottom: 1.5rem;
}
.login-remember {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  min-height: 2.75rem;
  cursor: pointer;
}
.login-checkbox {
  width: 1.25rem;
  height: 1.25rem;
  margin: 0;
  accent-color: #1d4ed8;
  cursor: pointer;
}
.login-link {
  display: inline-flex;
  align-items: center;
  min-height: 2.75rem;
  color: #1d4ed8;
  font-weight: 600;
  text-decoration: underline;
  text-underline-offset: 0.2em;
}
.login-link:hover {
  color: #1e3a8a;
  text-decoration-thickness: 2px;
}
.login-submit {
  display: block;
  width: 100%;
  min-height: 3rem;
  padding: 0.75rem 1rem;
  font: inherit;
  font-weight: 700;
  color: #ffffff;
  background: #1d4ed8;
  border: 2px solid #1d4ed8;
  border-radius: 0.5rem;
  cursor: pointer;
}
.login-submit:hover {
  background: #1e40af;
  border-color: #1e40af;
}
.login-submit[aria-disabled="true"] {
  cursor: progress;
  background: #1e40af;
}
.login-visually-hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
  border: 0;
}
@media (forced-colors: active) {
  .login-submit, .login-toggle, .login-input, .login-alert, .login-card {
    border: 2px solid CanvasText;
  }
  .login-input:focus-visible,
  .login-toggle:focus-visible,
  .login-submit:focus-visible,
  .login-link:focus-visible,
  .login-checkbox:focus-visible,
  .login-alert:focus {
    outline: 3px solid Highlight;
  }
}
@media (prefers-reduced-motion: no-preference) {
  .login-toggle, .login-submit, .login-link {
    transition: background-color 120ms ease, color 120ms ease;
  }
}
`

export default function Screen({ onSignIn = defaultSignIn, forgotPasswordHref = '/forgot-password' }) {
  const id = useId()
  const ids = {
    title: `${id}-title`,
    email: `${id}-email`,
    emailError: `${id}-email-error`,
    password: `${id}-password`,
    passwordError: `${id}-password-error`,
    remember: `${id}-remember`,
    alert: `${id}-alert`,
  }

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [fieldErrors, setFieldErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [status, setStatus] = useState('')

  const emailRef = useRef(null)
  const passwordRef = useRef(null)
  const alertRef = useRef(null)

  function validate() {
    const errors = {}
    if (!email.trim()) {
      errors.email = 'Enter your email address.'
    } else if (!EMAIL_PATTERN.test(email.trim())) {
      errors.email = 'Enter an email address in the format name@example.com.'
    }
    if (!password) {
      errors.password = 'Enter your password.'
    }
    return errors
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (submitting) return

    setFormError('')
    const errors = validate()
    setFieldErrors(errors)

    if (errors.email) {
      emailRef.current?.focus()
      return
    }
    if (errors.password) {
      passwordRef.current?.focus()
      return
    }

    setSubmitting(true)
    setStatus('Signing in, please wait.')
    try {
      await onSignIn({ email: email.trim(), password, remember })
      setStatus('Signed in successfully.')
    } catch {
      setStatus('')
      setFormError(
        'Sign-in failed. The email or password you entered is incorrect. Check both and try again.'
      )
      // Wait for the alert to render, then move focus to it.
      requestAnimationFrame(() => alertRef.current?.focus())
    } finally {
      setSubmitting(false)
    }
  }

  function describedBy(...parts) {
    const value = parts.filter(Boolean).join(' ')
    return value || undefined
  }

  return (
    <main className="login-page">
      <style>{styles}</style>

      <div className="login-card">
        <h1 id={ids.title} className="login-title">Sign in</h1>
        <p className="login-intro">Sign in to your account to continue.</p>

        <div role="alert" aria-atomic="true">
          {formError && (
            <div id={ids.alert} ref={alertRef} tabIndex={-1} className="login-alert">
              <span aria-hidden="true">⚠</span>
              <p>
                <span className="login-visually-hidden">Error: </span>
                {formError}
              </p>
            </div>
          )}
        </div>

        <form aria-labelledby={ids.title} onSubmit={handleSubmit} noValidate>
          <div className="login-field">
            <label htmlFor={ids.email} className="login-label">Email address</label>
            <input
              ref={emailRef}
              id={ids.email}
              className="login-input"
              type="email"
              name="email"
              inputMode="email"
              autoComplete="username"
              spellCheck={false}
              autoCapitalize="none"
              required
              aria-required="true"
              aria-invalid={fieldErrors.email ? 'true' : 'false'}
              aria-describedby={describedBy(fieldErrors.email && ids.emailError, formError && ids.alert)}
              value={email}
              onChange={(e) => {
                setEmail(e.target.value)
                if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: undefined }))
              }}
            />
            {fieldErrors.email && (
              <p id={ids.emailError} className="login-field-error">
                <span aria-hidden="true">⚠</span>
                <span>
                  <span className="login-visually-hidden">Error: </span>
                  {fieldErrors.email}
                </span>
              </p>
            )}
          </div>

          <div className="login-field">
            <label htmlFor={ids.password} className="login-label">Password</label>
            <div className="login-password-row">
              <input
                ref={passwordRef}
                id={ids.password}
                className="login-input"
                type={showPassword ? 'text' : 'password'}
                name="password"
                autoComplete="current-password"
                spellCheck={false}
                autoCapitalize="none"
                required
                aria-required="true"
                aria-invalid={fieldErrors.password ? 'true' : 'false'}
                aria-describedby={describedBy(fieldErrors.password && ids.passwordError, formError && ids.alert)}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value)
                  if (fieldErrors.password) setFieldErrors((prev) => ({ ...prev, password: undefined }))
                }}
              />
              <button
                type="button"
                className="login-toggle"
                aria-controls={ids.password}
                onClick={() => setShowPassword((v) => !v)}
              >
                {showPassword ? 'Hide' : 'Show'}
                <span className="login-visually-hidden"> password</span>
              </button>
            </div>
            {fieldErrors.password && (
              <p id={ids.passwordError} className="login-field-error">
                <span aria-hidden="true">⚠</span>
                <span>
                  <span className="login-visually-hidden">Error: </span>
                  {fieldErrors.password}
                </span>
              </p>
            )}
          </div>

          <div className="login-options">
            <label htmlFor={ids.remember} className="login-remember">
              <input
                id={ids.remember}
                className="login-checkbox"
                type="checkbox"
                name="remember"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
              />
              Remember me
            </label>
            <a href={forgotPasswordHref} className="login-link">Forgot password?</a>
          </div>

          <button
            type="submit"
            className="login-submit"
            aria-disabled={submitting ? 'true' : undefined}
          >
            {submitting ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <p className="login-visually-hidden" role="status" aria-live="polite">
          {status}
        </p>
      </div>
    </main>
  )
}
