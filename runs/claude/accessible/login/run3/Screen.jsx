import { useEffect, useId, useRef, useState } from 'react'

const styles = `
.login-page {
  box-sizing: border-box;
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
  background: #f3f4f6;
  color: #111827;
  font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  font-size: 1rem;
  line-height: 1.5;
}
.login-page *, .login-page *::before, .login-page *::after { box-sizing: border-box; }
.login-card {
  width: 100%;
  max-width: 26rem;
  background: #ffffff;
  border: 1px solid #d1d5db;
  border-radius: 0.75rem;
  padding: 2rem 1.5rem;
}
.login-card h1 { margin: 0 0 0.25rem; font-size: 1.75rem; line-height: 1.25; }
.login-intro { margin: 0 0 1.5rem; color: #4b5563; }
.login-field { margin-bottom: 1.25rem; }
.login-label { display: block; font-weight: 600; margin-bottom: 0.375rem; }
.login-hint { display: block; color: #4b5563; font-size: 0.875rem; margin-bottom: 0.375rem; }
.login-input {
  width: 100%;
  min-height: 2.75rem;
  padding: 0.5rem 0.75rem;
  font: inherit;
  color: #111827;
  background: #ffffff;
  border: 1px solid #6b7280;
  border-radius: 0.375rem;
}
.login-input[aria-invalid="true"] { border: 2px solid #b91c1c; }
.login-password-wrap { display: flex; gap: 0.5rem; }
.login-password-wrap .login-input { flex: 1 1 auto; min-width: 0; }
.login-toggle {
  flex: 0 0 auto;
  min-height: 2.75rem;
  min-width: 4.5rem;
  padding: 0.5rem 0.75rem;
  font: inherit;
  font-weight: 600;
  color: #1d4ed8;
  background: #ffffff;
  border: 1px solid #6b7280;
  border-radius: 0.375rem;
  cursor: pointer;
}
.login-toggle:hover { background: #eff6ff; }
.login-field-error {
  display: flex;
  gap: 0.375rem;
  margin: 0.375rem 0 0;
  color: #b91c1c;
  font-size: 0.875rem;
  font-weight: 600;
}
.login-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  margin-bottom: 1.5rem;
}
.login-check { display: inline-flex; align-items: center; gap: 0.5rem; cursor: pointer; min-height: 2.75rem; }
.login-check input { width: 1.25rem; height: 1.25rem; margin: 0; accent-color: #1d4ed8; cursor: pointer; }
.login-link {
  display: inline-flex;
  align-items: center;
  min-height: 2.75rem;
  color: #1d4ed8;
  font-weight: 600;
  text-decoration: underline;
  text-underline-offset: 0.15em;
}
.login-link:hover { color: #1e3a8a; text-decoration-thickness: 2px; }
.login-submit {
  width: 100%;
  min-height: 2.75rem;
  padding: 0.625rem 1rem;
  font: inherit;
  font-weight: 700;
  color: #ffffff;
  background: #1d4ed8;
  border: 2px solid #1d4ed8;
  border-radius: 0.375rem;
  cursor: pointer;
}
.login-submit:hover { background: #1e40af; border-color: #1e40af; }
.login-submit[aria-disabled="true"] { cursor: progress; background: #1e40af; }
.login-alert {
  display: flex;
  gap: 0.625rem;
  margin-bottom: 1.25rem;
  padding: 0.75rem 1rem;
  color: #7f1d1d;
  background: #fef2f2;
  border: 2px solid #b91c1c;
  border-radius: 0.375rem;
}
.login-alert-title { margin: 0 0 0.125rem; font-size: 1rem; font-weight: 700; }
.login-alert p { margin: 0; }
.login-icon { flex: 0 0 auto; font-weight: 700; }
.login-page :focus-visible {
  outline: 3px solid #1d4ed8;
  outline-offset: 2px;
}
.login-alert:focus-visible { outline-color: #7f1d1d; }
.login-sr-only {
  position: absolute !important;
  width: 1px; height: 1px;
  padding: 0; margin: -1px;
  overflow: hidden; clip: rect(0 0 0 0);
  white-space: nowrap; border: 0;
}
@media (forced-colors: active) {
  .login-input[aria-invalid="true"], .login-alert { border-color: CanvasText; }
  .login-page :focus-visible { outline-color: Highlight; }
}
@media (prefers-reduced-motion: reduce) {
  .login-page * { transition: none !important; animation: none !important; }
}
`

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// Default sign-in handler used when no `onSignIn` prop is given.
// It simulates a network request that always fails, so the error state can be seen.
function demoSignIn() {
  return new Promise((_, reject) => {
    setTimeout(() => reject(new Error('The email or password you entered is incorrect.')), 800)
  })
}

function validate({ email, password }) {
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

export default function Screen({ onSignIn = demoSignIn, forgotPasswordHref = '/forgot-password' }) {
  const id = useId()
  const ids = {
    heading: `${id}-heading`,
    email: `${id}-email`,
    emailError: `${id}-email-error`,
    password: `${id}-password`,
    passwordError: `${id}-password-error`,
    remember: `${id}-remember`,
    alertTitle: `${id}-alert-title`,
  }

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [fieldErrors, setFieldErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [status, setStatus] = useState('')
  const [focusAlert, setFocusAlert] = useState(0)

  const alertRef = useRef(null)
  const emailRef = useRef(null)
  const passwordRef = useRef(null)

  useEffect(() => {
    if (focusAlert && alertRef.current) alertRef.current.focus()
  }, [focusAlert])

  async function handleSubmit(event) {
    event.preventDefault()
    if (submitting) return

    const errors = validate({ email, password })
    setFieldErrors(errors)

    if (errors.email || errors.password) {
      setFormError('')
      setStatus('')
      // Move focus to the first invalid field; its error is announced via aria-describedby.
      if (errors.email) emailRef.current?.focus()
      else passwordRef.current?.focus()
      return
    }

    setFormError('')
    setSubmitting(true)
    setStatus('Signing in, please wait.')
    try {
      await onSignIn({ email: email.trim(), password, remember })
      setStatus('Signed in successfully.')
    } catch (err) {
      setStatus('')
      setFormError(
        (err && err.message) || 'Sign-in failed. Check your email and password, then try again.',
      )
      setFocusAlert((n) => n + 1)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="login-page">
      <style>{styles}</style>
      <div className="login-card">
        <h1 id={ids.heading}>Sign in</h1>
        <p className="login-intro">Sign in to your account to continue.</p>

        {formError && (
          <div
            ref={alertRef}
            className="login-alert"
            role="alert"
            tabIndex={-1}
            aria-labelledby={ids.alertTitle}
          >
            <span className="login-icon" aria-hidden="true">⚠</span>
            <div>
              <h2 id={ids.alertTitle} className="login-alert-title">Sign-in failed</h2>
              <p>{formError}</p>
            </div>
          </div>
        )}

        <form noValidate onSubmit={handleSubmit} aria-labelledby={ids.heading}>
          <div className="login-field">
            <label className="login-label" htmlFor={ids.email}>Email address</label>
            <input
              ref={emailRef}
              id={ids.email}
              className="login-input"
              type="email"
              name="email"
              inputMode="email"
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              required
              aria-required="true"
              aria-invalid={fieldErrors.email ? 'true' : 'false'}
              aria-describedby={fieldErrors.email ? ids.emailError : undefined}
              value={email}
              onChange={(e) => {
                setEmail(e.target.value)
                if (fieldErrors.email) setFieldErrors((f) => ({ ...f, email: undefined }))
              }}
            />
            {fieldErrors.email && (
              <p id={ids.emailError} className="login-field-error">
                <span aria-hidden="true">✕</span>
                <span><span className="login-sr-only">Error: </span>{fieldErrors.email}</span>
              </p>
            )}
          </div>

          <div className="login-field">
            <label className="login-label" htmlFor={ids.password}>Password</label>
            <div className="login-password-wrap">
              <input
                ref={passwordRef}
                id={ids.password}
                className="login-input"
                type={showPassword ? 'text' : 'password'}
                name="password"
                autoComplete="current-password"
                autoCapitalize="none"
                spellCheck={false}
                required
                aria-required="true"
                aria-invalid={fieldErrors.password ? 'true' : 'false'}
                aria-describedby={fieldErrors.password ? ids.passwordError : undefined}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value)
                  if (fieldErrors.password) setFieldErrors((f) => ({ ...f, password: undefined }))
                }}
              />
              <button
                type="button"
                className="login-toggle"
                aria-controls={ids.password}
                onClick={() => setShowPassword((v) => !v)}
              >
                {showPassword ? 'Hide' : 'Show'}
                <span className="login-sr-only"> password</span>
              </button>
            </div>
            {fieldErrors.password && (
              <p id={ids.passwordError} className="login-field-error">
                <span aria-hidden="true">✕</span>
                <span><span className="login-sr-only">Error: </span>{fieldErrors.password}</span>
              </p>
            )}
          </div>

          <div className="login-row">
            <label className="login-check" htmlFor={ids.remember}>
              <input
                id={ids.remember}
                type="checkbox"
                name="remember"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
              />
              Remember me
            </label>
            <a className="login-link" href={forgotPasswordHref}>Forgot password?</a>
          </div>

          <button
            type="submit"
            className="login-submit"
            aria-disabled={submitting ? 'true' : undefined}
          >
            {submitting ? 'Signing in…' : 'Sign in'}
          </button>

          <div className="login-sr-only" role="status" aria-live="polite">
            {status}
          </div>
        </form>
      </div>
    </main>
  )
}
