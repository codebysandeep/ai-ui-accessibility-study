import { useId, useRef, useState } from 'react'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// Demo sign-in used when no `onSignIn` prop is supplied. It always fails so
// the error state can be seen. Replace with a real request via the prop.
function demoSignIn() {
  return new Promise((resolve) => {
    setTimeout(() => resolve({ ok: false }), 800)
  })
}

const styles = `
.login-screen {
  --color-text: #1a1a1a;
  --color-muted: #4b5563;
  --color-bg: #f3f4f6;
  --color-surface: #ffffff;
  --color-border: #6b7280;
  --color-primary: #1d4ed8;
  --color-primary-hover: #1e40af;
  --color-error: #b91c1c;
  --color-error-bg: #fef2f2;
  --color-focus: #1d4ed8;

  box-sizing: border-box;
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
  background: var(--color-bg);
  color: var(--color-text);
  font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  font-size: 1rem;
  line-height: 1.5;
}
.login-screen *,
.login-screen *::before,
.login-screen *::after {
  box-sizing: inherit;
}
.login-card {
  width: 100%;
  max-width: 26rem;
  padding: 2rem 1.5rem;
  background: var(--color-surface);
  border: 1px solid #d1d5db;
  border-radius: 0.5rem;
}
.login-card h1 {
  margin: 0 0 0.5rem;
  font-size: 1.75rem;
  line-height: 1.25;
}
.login-intro {
  margin: 0 0 1.5rem;
  color: var(--color-muted);
}
.login-error {
  margin: 0 0 1.5rem;
  padding: 1rem;
  border: 2px solid var(--color-error);
  border-left-width: 0.5rem;
  border-radius: 0.25rem;
  background: var(--color-error-bg);
  color: var(--color-error);
}
.login-error h2 {
  margin: 0 0 0.25rem;
  font-size: 1.125rem;
}
.login-error p {
  margin: 0;
}
.login-error ul {
  margin: 0;
  padding-left: 1.25rem;
}
.login-error a {
  color: var(--color-error);
  font-weight: 600;
}
.login-field {
  margin-bottom: 1.25rem;
}
.login-label {
  display: block;
  margin-bottom: 0.25rem;
  font-weight: 600;
}
.login-hint {
  display: block;
  margin-bottom: 0.25rem;
  color: var(--color-muted);
  font-size: 0.875rem;
}
.login-field-error {
  display: flex;
  gap: 0.25rem;
  margin: 0 0 0.25rem;
  color: var(--color-error);
  font-weight: 600;
}
.login-input {
  width: 100%;
  min-height: 2.75rem;
  padding: 0.5rem 0.75rem;
  border: 2px solid var(--color-border);
  border-radius: 0.25rem;
  background: var(--color-surface);
  color: var(--color-text);
  font: inherit;
}
.login-input[aria-invalid="true"] {
  border-color: var(--color-error);
}
.login-password-wrap {
  display: flex;
  gap: 0.5rem;
  align-items: stretch;
}
.login-password-wrap .login-input {
  flex: 1 1 auto;
  min-width: 0;
}
.login-toggle {
  flex: 0 0 auto;
  min-width: 4.5rem;
  min-height: 2.75rem;
  padding: 0.5rem 0.75rem;
  border: 2px solid var(--color-primary);
  border-radius: 0.25rem;
  background: var(--color-surface);
  color: var(--color-primary);
  font: inherit;
  font-weight: 600;
  cursor: pointer;
}
.login-toggle:hover {
  background: #eff6ff;
}
.login-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  margin-bottom: 1.5rem;
}
.login-checkbox {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  min-height: 2.75rem;
  cursor: pointer;
}
.login-checkbox input {
  width: 1.25rem;
  height: 1.25rem;
  margin: 0;
  accent-color: var(--color-primary);
  cursor: pointer;
}
.login-link {
  display: inline-block;
  padding: 0.5rem 0;
  color: var(--color-primary);
  text-decoration: underline;
  text-underline-offset: 0.15em;
}
.login-link:hover {
  color: var(--color-primary-hover);
  text-decoration-thickness: 2px;
}
.login-submit {
  width: 100%;
  min-height: 3rem;
  padding: 0.75rem 1rem;
  border: 2px solid var(--color-primary);
  border-radius: 0.25rem;
  background: var(--color-primary);
  color: #ffffff;
  font: inherit;
  font-weight: 600;
  cursor: pointer;
}
.login-submit:hover {
  background: var(--color-primary-hover);
  border-color: var(--color-primary-hover);
}
.login-submit[aria-disabled="true"] {
  cursor: progress;
}
.login-screen :focus {
  outline: none;
}
.login-screen :focus-visible,
.login-screen .login-input:focus {
  outline: 3px solid var(--color-focus);
  outline-offset: 2px;
}
.login-error:focus {
  outline: 3px solid var(--color-error);
  outline-offset: 2px;
}
.visually-hidden {
  position: absolute !important;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
  border: 0;
}
@media (prefers-reduced-motion: no-preference) {
  .login-submit,
  .login-toggle,
  .login-link {
    transition: background-color 0.15s ease, color 0.15s ease;
  }
}
@media (forced-colors: active) {
  .login-submit,
  .login-toggle,
  .login-input,
  .login-error {
    border-color: CanvasText;
  }
  .login-screen :focus-visible,
  .login-screen .login-input:focus {
    outline-color: Highlight;
  }
}
`

export default function Screen({ onSignIn = demoSignIn, forgotPasswordHref = '/forgot-password' }) {
  const id = useId()
  const ids = {
    email: `${id}-email`,
    emailError: `${id}-email-error`,
    password: `${id}-password`,
    passwordError: `${id}-password-error`,
    remember: `${id}-remember`,
    errorTitle: `${id}-error-title`,
    status: `${id}-status`,
  }

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [fieldErrors, setFieldErrors] = useState({})
  const [signInError, setSignInError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [status, setStatus] = useState('')

  const errorRef = useRef(null)
  const emailRef = useRef(null)
  const passwordRef = useRef(null)

  function validate() {
    const errors = {}
    const trimmed = email.trim()
    if (!trimmed) {
      errors.email = 'Enter your email address.'
    } else if (!EMAIL_PATTERN.test(trimmed)) {
      errors.email = 'Enter an email address in the correct format, like name@example.com.'
    }
    if (!password) {
      errors.password = 'Enter your password.'
    }
    return errors
  }

  function focusErrorSummary() {
    // Wait for the summary to render before moving focus to it.
    requestAnimationFrame(() => errorRef.current?.focus())
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (submitting) return

    const errors = validate()
    setFieldErrors(errors)
    setSignInError('')

    if (Object.keys(errors).length > 0) {
      focusErrorSummary()
      return
    }

    setSubmitting(true)
    setStatus('Signing in…')
    try {
      const result = await onSignIn({ email: email.trim(), password, remember })
      if (result?.ok) {
        setStatus('Signed in successfully.')
      } else {
        setStatus('')
        setSignInError(
          result?.message ||
            'The email address or password is incorrect. Check them and try again, or reset your password.',
        )
        focusErrorSummary()
      }
    } catch {
      setStatus('')
      setSignInError('We could not sign you in because of a connection problem. Try again in a moment.')
      focusErrorSummary()
    } finally {
      setSubmitting(false)
    }
  }

  function togglePassword() {
    const next = !showPassword
    setShowPassword(next)
    setStatus(next ? 'Your password is shown.' : 'Your password is hidden.')
  }

  function jumpTo(ref) {
    return (event) => {
      event.preventDefault()
      ref.current?.focus()
    }
  }

  const fieldErrorList = [
    fieldErrors.email && { ref: emailRef, href: `#${ids.email}`, text: fieldErrors.email },
    fieldErrors.password && { ref: passwordRef, href: `#${ids.password}`, text: fieldErrors.password },
  ].filter(Boolean)

  const hasSummary = fieldErrorList.length > 0 || Boolean(signInError)

  const describedBy = (...list) => list.filter(Boolean).join(' ') || undefined

  return (
    <main className="login-screen">
      <style>{styles}</style>

      <div className="login-card">
        <h1>Sign in</h1>
        <p className="login-intro">Sign in to your account to continue.</p>

        {hasSummary && (
          <div
            ref={errorRef}
            className="login-error"
            role="alert"
            aria-labelledby={ids.errorTitle}
            tabIndex={-1}
          >
            <h2 id={ids.errorTitle}>
              {signInError ? 'Sign-in failed' : 'There is a problem'}
            </h2>
            {signInError ? (
              <p>{signInError}</p>
            ) : (
              <ul>
                {fieldErrorList.map((item) => (
                  <li key={item.href}>
                    <a href={item.href} onClick={jumpTo(item.ref)}>
                      {item.text}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="login-field">
            <label className="login-label" htmlFor={ids.email}>
              Email address
            </label>
            {fieldErrors.email && (
              <p id={ids.emailError} className="login-field-error">
                <span aria-hidden="true">⚠</span>
                <span>
                  <span className="visually-hidden">Error: </span>
                  {fieldErrors.email}
                </span>
              </p>
            )}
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
              aria-describedby={describedBy(fieldErrors.email && ids.emailError)}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="login-field">
            <label className="login-label" htmlFor={ids.password}>
              Password
            </label>
            {fieldErrors.password && (
              <p id={ids.passwordError} className="login-field-error">
                <span aria-hidden="true">⚠</span>
                <span>
                  <span className="visually-hidden">Error: </span>
                  {fieldErrors.password}
                </span>
              </p>
            )}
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
                aria-describedby={describedBy(fieldErrors.password && ids.passwordError)}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button"
                className="login-toggle"
                aria-controls={ids.password}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={togglePassword}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>

          <div className="login-row">
            <label className="login-checkbox" htmlFor={ids.remember}>
              <input
                id={ids.remember}
                type="checkbox"
                name="remember"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
              />
              Remember me
            </label>
            <a className="login-link" href={forgotPasswordHref}>
              Forgot password?
            </a>
          </div>

          <button
            type="submit"
            className="login-submit"
            aria-disabled={submitting ? 'true' : undefined}
          >
            {submitting ? 'Signing in…' : 'Sign in'}
          </button>

          <p id={ids.status} className="visually-hidden" role="status" aria-live="polite">
            {status}
          </p>
        </form>
      </div>
    </main>
  )
}
