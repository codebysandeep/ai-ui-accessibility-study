import { useId, useRef, useState } from 'react'

const styles = `
.ls-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1.5rem;
  background: #f1f4f9;
  font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  color: #1a202c;
  box-sizing: border-box;
}
.ls-page *, .ls-page *::before, .ls-page *::after { box-sizing: inherit; }
.ls-card {
  width: 100%;
  max-width: 400px;
  background: #fff;
  border-radius: 12px;
  padding: 2rem;
  box-shadow: 0 4px 24px rgba(15, 23, 42, 0.08);
}
.ls-title { margin: 0 0 0.25rem; font-size: 1.5rem; font-weight: 700; }
.ls-subtitle { margin: 0 0 1.5rem; color: #4a5568; font-size: 0.95rem; }
.ls-error {
  display: flex;
  gap: 0.5rem;
  align-items: flex-start;
  margin-bottom: 1.25rem;
  padding: 0.75rem 1rem;
  border: 1px solid #f5c2c0;
  border-left: 4px solid #c53030;
  border-radius: 6px;
  background: #fff5f5;
  color: #9b2c2c;
  font-size: 0.9rem;
}
.ls-error:focus { outline: 3px solid #c53030; outline-offset: 2px; }
.ls-field { margin-bottom: 1.1rem; }
.ls-label { display: block; margin-bottom: 0.4rem; font-weight: 600; font-size: 0.9rem; }
.ls-input-wrap { position: relative; }
.ls-input {
  width: 100%;
  padding: 0.65rem 0.75rem;
  font: inherit;
  font-size: 1rem;
  color: inherit;
  border: 1px solid #8a94a6;
  border-radius: 6px;
  background: #fff;
}
.ls-input--with-toggle { padding-right: 4.5rem; }
.ls-input:focus { outline: 3px solid #93b4f5; outline-offset: 1px; border-color: #2b5fd9; }
.ls-input[aria-invalid="true"] { border-color: #c53030; }
.ls-toggle {
  position: absolute;
  top: 50%;
  right: 0.35rem;
  transform: translateY(-50%);
  padding: 0.35rem 0.6rem;
  font: inherit;
  font-size: 0.85rem;
  font-weight: 600;
  color: #1f4fbf;
  background: transparent;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}
.ls-toggle:hover { background: #edf2fd; }
.ls-toggle:focus-visible { outline: 3px solid #93b4f5; }
.ls-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-bottom: 1.5rem;
  font-size: 0.9rem;
}
.ls-check { display: inline-flex; align-items: center; gap: 0.5rem; cursor: pointer; }
.ls-check input { width: 1.1rem; height: 1.1rem; margin: 0; accent-color: #2b5fd9; cursor: pointer; }
.ls-check input:focus-visible { outline: 3px solid #93b4f5; outline-offset: 2px; }
.ls-link { color: #1f4fbf; font-weight: 600; text-decoration: underline; text-underline-offset: 2px; }
.ls-link:hover { color: #163a8f; }
.ls-link:focus-visible { outline: 3px solid #93b4f5; outline-offset: 2px; border-radius: 2px; }
.ls-submit {
  width: 100%;
  padding: 0.75rem 1rem;
  font: inherit;
  font-size: 1rem;
  font-weight: 600;
  color: #fff;
  background: #2b5fd9;
  border: none;
  border-radius: 6px;
  cursor: pointer;
}
.ls-submit:hover { background: #1f4fbf; }
.ls-submit:focus-visible { outline: 3px solid #93b4f5; outline-offset: 2px; }
.ls-submit[aria-disabled="true"] { background: #5a7fd6; cursor: progress; }
.ls-sr-only {
  position: absolute;
  width: 1px; height: 1px;
  padding: 0; margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}
@media (prefers-reduced-motion: no-preference) {
  .ls-input, .ls-submit, .ls-toggle { transition: background-color 0.15s, border-color 0.15s; }
}
`

// Placeholder authentication: replace with a real API call.
// Succeeds only for demo@example.com / password123 so the error state can be seen.
function fakeSignIn({ email, password }) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (email.trim().toLowerCase() === 'demo@example.com' && password === 'password123') {
        resolve({ email })
      } else {
        reject(new Error('Incorrect email or password. Please try again.'))
      }
    }, 800)
  })
}

export default function Screen({ onSignIn = fakeSignIn, forgotPasswordHref = '#forgot-password' }) {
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
  const [signedIn, setSignedIn] = useState(false)

  const errorRef = useRef(null)
  const emailRef = useRef(null)
  const passwordRef = useRef(null)

  const fail = (message, fieldRef) => {
    setError(message)
    // Move focus so keyboard and screen reader users notice the error.
    requestAnimationFrame(() => (fieldRef?.current ?? errorRef.current)?.focus())
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (submitting) return
    setError('')

    if (!email.trim()) return fail('Please enter your email address.', emailRef)
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return fail('Please enter a valid email address.', emailRef)
    if (!password) return fail('Please enter your password.', passwordRef)

    setSubmitting(true)
    try {
      await onSignIn({ email: email.trim(), password, remember })
      setSignedIn(true)
    } catch (err) {
      setPassword('')
      fail(err?.message || 'Sign-in failed. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  const hasError = Boolean(error)

  return (
    <main className="ls-page">
      <style>{styles}</style>
      <div className="ls-card">
        <h1 className="ls-title">Sign in</h1>
        <p className="ls-subtitle">Welcome back. Enter your details to continue.</p>

        <div aria-live="polite" className="ls-sr-only">
          {submitting ? 'Signing in…' : signedIn ? 'Signed in successfully.' : ''}
        </div>

        {hasError && (
          <div id={errorId} ref={errorRef} className="ls-error" role="alert" tabIndex={-1}>
            <span aria-hidden="true">⚠</span>
            <span>{error}</span>
          </div>
        )}

        {signedIn ? (
          <p>You are signed in as <strong>{email.trim()}</strong>.</p>
        ) : (
          <form onSubmit={handleSubmit} noValidate aria-describedby={hasError ? errorId : undefined}>
            <div className="ls-field">
              <label className="ls-label" htmlFor={emailId}>Email</label>
              <input
                ref={emailRef}
                id={emailId}
                className="ls-input"
                type="email"
                name="email"
                autoComplete="username"
                inputMode="email"
                spellCheck={false}
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-invalid={hasError || undefined}
                aria-describedby={hasError ? errorId : undefined}
              />
            </div>

            <div className="ls-field">
              <label className="ls-label" htmlFor={passwordId}>Password</label>
              <div className="ls-input-wrap">
                <input
                  ref={passwordRef}
                  id={passwordId}
                  className="ls-input ls-input--with-toggle"
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  autoComplete="current-password"
                  spellCheck={false}
                  autoCapitalize="none"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  aria-invalid={hasError || undefined}
                  aria-describedby={hasError ? errorId : undefined}
                />
                <button
                  type="button"
                  className="ls-toggle"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-controls={passwordId}
                  aria-pressed={showPassword}
                  aria-label="Show password"
                >
                  <span aria-hidden="true">{showPassword ? 'Hide' : 'Show'}</span>
                </button>
              </div>
            </div>

            <div className="ls-row">
              <label className="ls-check" htmlFor={rememberId}>
                <input
                  id={rememberId}
                  type="checkbox"
                  name="remember"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                />
                Remember me
              </label>
              <a className="ls-link" href={forgotPasswordHref}>Forgot password?</a>
            </div>

            <button
              type="submit"
              className="ls-submit"
              aria-disabled={submitting || undefined}
            >
              {submitting ? 'Signing in…' : 'Sign in'}
            </button>
          </form>
        )}
      </div>
    </main>
  )
}
