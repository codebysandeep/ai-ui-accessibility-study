import { useId, useRef, useState } from 'react'

// Demo-only credentials. Replace `signIn` with a real API call.
const DEMO_EMAIL = 'demo@example.com'
const DEMO_PASSWORD = 'password123'

function signIn(email, password) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (email.trim().toLowerCase() === DEMO_EMAIL && password === DEMO_PASSWORD) {
        resolve({ email })
      } else {
        reject(new Error('Incorrect email or password. Please try again.'))
      }
    }, 800)
  })
}

const styles = `
.login-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background: #f3f4f6;
  font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  color: #111827;
  box-sizing: border-box;
}
.login-page *, .login-page *::before, .login-page *::after { box-sizing: border-box; }
.login-card {
  width: 100%;
  max-width: 400px;
  background: #ffffff;
  border-radius: 12px;
  box-shadow: 0 4px 24px rgba(0, 0, 0, 0.08);
  padding: 32px;
}
.login-card h1 { margin: 0 0 4px; font-size: 1.5rem; }
.login-subtitle { margin: 0 0 24px; color: #4b5563; font-size: 0.95rem; }
.login-error {
  display: flex;
  gap: 8px;
  align-items: flex-start;
  margin-bottom: 20px;
  padding: 12px 14px;
  border: 1px solid #fca5a5;
  border-left: 4px solid #b91c1c;
  border-radius: 8px;
  background: #fef2f2;
  color: #991b1b;
  font-size: 0.9rem;
}
.login-error:focus { outline: 2px solid #b91c1c; outline-offset: 2px; }
.login-field { margin-bottom: 18px; }
.login-field label { display: block; margin-bottom: 6px; font-weight: 600; font-size: 0.9rem; }
.login-input-wrap { position: relative; }
.login-input {
  width: 100%;
  padding: 10px 12px;
  font-size: 1rem;
  border: 1px solid #6b7280;
  border-radius: 8px;
  background: #fff;
  color: inherit;
}
.login-input.has-toggle { padding-right: 72px; }
.login-input:focus { outline: 3px solid #93c5fd; outline-offset: 1px; border-color: #1d4ed8; }
.login-input[aria-invalid="true"] { border-color: #b91c1c; }
.login-toggle {
  position: absolute;
  top: 50%;
  right: 6px;
  transform: translateY(-50%);
  padding: 6px 10px;
  font-size: 0.85rem;
  font-weight: 600;
  color: #1d4ed8;
  background: transparent;
  border: none;
  border-radius: 6px;
  cursor: pointer;
}
.login-toggle:hover { background: #eff6ff; }
.login-toggle:focus-visible { outline: 3px solid #93c5fd; }
.login-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 24px;
  font-size: 0.9rem;
}
.login-checkbox { display: inline-flex; align-items: center; gap: 8px; cursor: pointer; }
.login-checkbox input { width: 18px; height: 18px; margin: 0; accent-color: #1d4ed8; cursor: pointer; }
.login-checkbox input:focus-visible { outline: 3px solid #93c5fd; outline-offset: 2px; }
.login-link { color: #1d4ed8; font-weight: 600; text-decoration: underline; text-underline-offset: 2px; }
.login-link:hover { color: #1e3a8a; }
.login-link:focus-visible { outline: 3px solid #93c5fd; outline-offset: 2px; border-radius: 2px; }
.login-submit {
  width: 100%;
  padding: 12px;
  font-size: 1rem;
  font-weight: 600;
  color: #fff;
  background: #1d4ed8;
  border: none;
  border-radius: 8px;
  cursor: pointer;
}
.login-submit:hover:not([aria-disabled="true"]) { background: #1e40af; }
.login-submit:focus-visible { outline: 3px solid #93c5fd; outline-offset: 2px; }
.login-submit[aria-disabled="true"] { opacity: 0.75; cursor: progress; }
.login-success { text-align: center; }
.login-hint { margin-top: 20px; font-size: 0.8rem; color: #4b5563; text-align: center; }
.sr-only {
  position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px;
  overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; border: 0;
}
`

export default function Screen() {
  const id = useId()
  const emailId = `${id}-email`
  const passwordId = `${id}-password`
  const rememberId = `${id}-remember`
  const errorId = `${id}-error`

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [user, setUser] = useState(null)

  const errorRef = useRef(null)

  const showError = (message) => {
    setError(message)
    // Move focus to the error so keyboard and screen reader users hear it.
    requestAnimationFrame(() => errorRef.current?.focus())
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (submitting) return

    if (!email.trim() || !password) {
      showError('Please enter both your email and password.')
      return
    }

    setError('')
    setSubmitting(true)
    try {
      const result = await signIn(email, password)
      setUser({ ...result, remember })
    } catch (err) {
      showError(err.message || 'Sign-in failed. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  if (user) {
    return (
      <main className="login-page">
        <style>{styles}</style>
        <div className="login-card login-success" role="status">
          <h1>Welcome back</h1>
          <p className="login-subtitle">You are signed in as {user.email}.</p>
        </div>
      </main>
    )
  }

  return (
    <main className="login-page">
      <style>{styles}</style>
      <div className="login-card">
        <h1>Sign in</h1>
        <p className="login-subtitle">Welcome back. Please enter your details.</p>

        <form onSubmit={handleSubmit} noValidate>
          {error && (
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

          <div className="login-field">
            <label htmlFor={emailId}>Email</label>
            <input
              id={emailId}
              className="login-input"
              type="email"
              name="email"
              autoComplete="email"
              inputMode="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-invalid={error ? 'true' : undefined}
              aria-describedby={error ? errorId : undefined}
            />
          </div>

          <div className="login-field">
            <label htmlFor={passwordId}>Password</label>
            <div className="login-input-wrap">
              <input
                id={passwordId}
                className="login-input has-toggle"
                type={showPassword ? 'text' : 'password'}
                name="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                aria-invalid={error ? 'true' : undefined}
                aria-describedby={error ? errorId : undefined}
              />
              <button
                type="button"
                className="login-toggle"
                onClick={() => setShowPassword((v) => !v)}
                aria-controls={passwordId}
                aria-pressed={showPassword}
              >
                {showPassword ? 'Hide' : 'Show'}
                <span className="sr-only"> password</span>
              </button>
            </div>
          </div>

          <div className="login-row">
            <label className="login-checkbox" htmlFor={rememberId}>
              <input
                id={rememberId}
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
            className="login-submit"
            aria-disabled={submitting}
          >
            {submitting ? 'Signing in…' : 'Sign in'}
          </button>
          <p className="sr-only" role="status" aria-live="polite">
            {submitting ? 'Signing in, please wait.' : ''}
          </p>
        </form>

        <p className="login-hint">
          Demo: {DEMO_EMAIL} / {DEMO_PASSWORD}
        </p>
      </div>
    </main>
  )
}
