import { useId, useRef, useState } from 'react'

const styles = `
.login-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1.5rem;
  background: #f3f4f6;
  font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  color: #111827;
  box-sizing: border-box;
}
.login-page *, .login-page *::before, .login-page *::after { box-sizing: border-box; }
.login-card {
  width: 100%;
  max-width: 24rem;
  background: #ffffff;
  border-radius: 0.75rem;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.08);
  padding: 2rem;
}
.login-card h1 {
  margin: 0 0 0.25rem;
  font-size: 1.5rem;
}
.login-subtitle {
  margin: 0 0 1.5rem;
  color: #4b5563;
  font-size: 0.95rem;
}
.login-error {
  display: flex;
  gap: 0.5rem;
  align-items: flex-start;
  margin-bottom: 1.25rem;
  padding: 0.75rem 1rem;
  border: 1px solid #b91c1c;
  border-left-width: 4px;
  border-radius: 0.5rem;
  background: #fef2f2;
  color: #991b1b;
  font-size: 0.9rem;
}
.login-error:focus { outline: 3px solid #1d4ed8; outline-offset: 2px; }
.login-field { margin-bottom: 1.25rem; }
.login-field label {
  display: block;
  margin-bottom: 0.375rem;
  font-weight: 600;
  font-size: 0.9rem;
}
.login-input-wrap { position: relative; display: flex; }
.login-input {
  width: 100%;
  padding: 0.625rem 0.75rem;
  font-size: 1rem;
  border: 1px solid #6b7280;
  border-radius: 0.5rem;
  background: #fff;
  color: inherit;
}
.login-input[aria-invalid="true"] { border-color: #b91c1c; }
.login-input-wrap .login-input { padding-right: 4.5rem; }
.login-input:focus-visible,
.login-toggle:focus-visible,
.login-button:focus-visible,
.login-link:focus-visible,
.login-checkbox input:focus-visible {
  outline: 3px solid #1d4ed8;
  outline-offset: 2px;
}
.login-toggle {
  position: absolute;
  right: 0.375rem;
  top: 50%;
  transform: translateY(-50%);
  min-height: 2rem;
  padding: 0.25rem 0.625rem;
  border: none;
  border-radius: 0.375rem;
  background: transparent;
  color: #1d4ed8;
  font-size: 0.875rem;
  font-weight: 600;
  cursor: pointer;
}
.login-toggle:hover { background: #eff6ff; }
.login-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-bottom: 1.5rem;
}
.login-checkbox {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.9rem;
  cursor: pointer;
}
.login-checkbox input { width: 1.125rem; height: 1.125rem; margin: 0; accent-color: #1d4ed8; }
.login-link {
  color: #1d4ed8;
  font-size: 0.9rem;
  font-weight: 600;
  text-decoration: underline;
  border-radius: 0.25rem;
}
.login-link:hover { color: #1e3a8a; }
.login-button {
  width: 100%;
  padding: 0.75rem 1rem;
  font-size: 1rem;
  font-weight: 600;
  color: #ffffff;
  background: #1d4ed8;
  border: none;
  border-radius: 0.5rem;
  cursor: pointer;
}
.login-button:hover { background: #1e40af; }
.login-button[aria-disabled="true"] { background: #4b5563; cursor: progress; }
.login-hint { margin: 1rem 0 0; font-size: 0.8rem; color: #4b5563; text-align: center; }
.visually-hidden {
  position: absolute !important;
  width: 1px; height: 1px;
  padding: 0; margin: -1px;
  overflow: hidden; clip: rect(0, 0, 0, 0);
  white-space: nowrap; border: 0;
}
@media (prefers-reduced-motion: no-preference) {
  .login-button, .login-toggle, .login-link { transition: background-color 0.15s, color 0.15s; }
}
`

// Demo sign-in: replace with a real API call. Rejects unless the demo credentials are used.
function fakeSignIn({ email, password }) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (email === 'user@example.com' && password === 'password123') resolve()
      else reject(new Error('The email or password you entered is incorrect. Please try again.'))
    }, 800)
  })
}

export default function Screen({ onSignIn = fakeSignIn }) {
  const id = useId()
  const emailId = `${id}-email`
  const passwordId = `${id}-password`
  const errorId = `${id}-error`

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [remember, setRemember] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [status, setStatus] = useState('')

  const errorRef = useRef(null)

  async function handleSubmit(event) {
    event.preventDefault()
    if (submitting) return

    if (!email.trim() || !password) {
      setError('Please enter both your email and password.')
      requestAnimationFrame(() => errorRef.current?.focus())
      return
    }

    setError('')
    setStatus('Signing in…')
    setSubmitting(true)
    try {
      await onSignIn({ email: email.trim(), password, remember })
      setStatus('Signed in successfully.')
    } catch (err) {
      setStatus('')
      setError(err?.message || 'Sign-in failed. Please try again.')
      requestAnimationFrame(() => errorRef.current?.focus())
    } finally {
      setSubmitting(false)
    }
  }

  const hasError = Boolean(error)

  return (
    <main className="login-page">
      <style>{styles}</style>
      <div className="login-card">
        <h1>Sign in</h1>
        <p className="login-subtitle">Welcome back. Please enter your details.</p>

        {hasError && (
          <div
            id={errorId}
            ref={errorRef}
            className="login-error"
            role="alert"
            tabIndex={-1}
          >
            <span aria-hidden="true">⚠</span>
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate aria-label="Sign in">
          <div className="login-field">
            <label htmlFor={emailId}>Email</label>
            <input
              id={emailId}
              className="login-input"
              type="email"
              name="email"
              autoComplete="email"
              inputMode="email"
              spellCheck={false}
              required
              aria-required="true"
              aria-invalid={hasError}
              aria-describedby={hasError ? errorId : undefined}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="login-field">
            <label htmlFor={passwordId}>Password</label>
            <div className="login-input-wrap">
              <input
                id={passwordId}
                className="login-input"
                type={showPassword ? 'text' : 'password'}
                name="password"
                autoComplete="current-password"
                required
                aria-required="true"
                aria-invalid={hasError}
                aria-describedby={hasError ? errorId : undefined}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button"
                className="login-toggle"
                aria-controls={passwordId}
                aria-pressed={showPassword}
                onClick={() => setShowPassword((v) => !v)}
              >
                {showPassword ? 'Hide' : 'Show'}
                <span className="visually-hidden"> password</span>
              </button>
            </div>
          </div>

          <div className="login-row">
            <label className="login-checkbox">
              <input
                type="checkbox"
                name="remember"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
              />
              Remember me
            </label>
            <a className="login-link" href="#forgot-password">
              Forgot password?
            </a>
          </div>

          <button
            type="submit"
            className="login-button"
            aria-disabled={submitting}
          >
            {submitting ? 'Signing in…' : 'Sign in'}
          </button>

          <p className="visually-hidden" role="status" aria-live="polite">
            {status}
          </p>
        </form>

        <p className="login-hint">
          Demo: user@example.com / password123
        </p>
      </div>
    </main>
  )
}
