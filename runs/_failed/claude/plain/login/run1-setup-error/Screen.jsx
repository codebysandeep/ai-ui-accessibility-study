import React, { useId, useRef, useState } from "react";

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
}
.login-card {
  width: 100%;
  max-width: 24rem;
  padding: 2rem;
  background: #ffffff;
  border-radius: 0.75rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1), 0 8px 24px rgba(0, 0, 0, 0.06);
}
.login-title {
  margin: 0 0 1.5rem;
  font-size: 1.5rem;
  font-weight: 600;
}
.login-error {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 1rem;
  padding: 0.75rem 1rem;
  border: 1px solid #b91c1c;
  border-left-width: 4px;
  border-radius: 0.375rem;
  background: #fef2f2;
  color: #991b1b;
  font-size: 0.875rem;
  line-height: 1.4;
}
.login-error:focus {
  outline: 3px solid #1d4ed8;
  outline-offset: 2px;
}
.login-field {
  margin-bottom: 1rem;
}
.login-label {
  display: block;
  margin-bottom: 0.375rem;
  font-size: 0.875rem;
  font-weight: 500;
}
.login-input {
  box-sizing: border-box;
  width: 100%;
  padding: 0.625rem 0.75rem;
  border: 1px solid #6b7280;
  border-radius: 0.375rem;
  font-size: 1rem;
  color: inherit;
  background: #fff;
}
.login-input[aria-invalid="true"] {
  border-color: #b91c1c;
}
.login-input:focus-visible,
.login-toggle:focus-visible,
.login-button:focus-visible,
.login-link:focus-visible,
.login-checkbox:focus-visible {
  outline: 3px solid #1d4ed8;
  outline-offset: 2px;
}
.login-password-wrap {
  display: flex;
  gap: 0.5rem;
}
.login-password-wrap .login-input {
  flex: 1;
  min-width: 0;
}
.login-toggle {
  flex-shrink: 0;
  min-width: 4rem;
  padding: 0 0.75rem;
  border: 1px solid #6b7280;
  border-radius: 0.375rem;
  background: #f9fafb;
  color: #111827;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
}
.login-toggle:hover {
  background: #e5e7eb;
}
.login-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin: 0.25rem 0 1.5rem;
  font-size: 0.875rem;
}
.login-remember {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  min-height: 1.5rem;
  cursor: pointer;
}
.login-checkbox {
  width: 1.125rem;
  height: 1.125rem;
  margin: 0;
  accent-color: #1d4ed8;
}
.login-link {
  color: #1d4ed8;
  text-decoration: underline;
  text-underline-offset: 2px;
}
.login-link:hover {
  color: #1e3a8a;
}
.login-button {
  width: 100%;
  padding: 0.75rem 1rem;
  border: none;
  border-radius: 0.375rem;
  background: #1d4ed8;
  color: #ffffff;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
}
.login-button:hover:not([aria-disabled="true"]) {
  background: #1e40af;
}
.login-button[aria-disabled="true"] {
  opacity: 0.7;
  cursor: progress;
}
.login-hint {
  margin: 1.25rem 0 0;
  font-size: 0.8125rem;
  color: #4b5563;
  text-align: center;
}
.visually-hidden {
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
@media (prefers-reduced-motion: no-preference) {
  .login-button,
  .login-toggle {
    transition: background-color 0.15s ease;
  }
}
`;

// Demo authentication. Replace with a real call via the onSignIn prop.
function mockSignIn({ email, password }) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (email === "demo@example.com" && password === "password123") {
        resolve({ email });
      } else {
        reject(new Error("Incorrect email or password. Please try again."));
      }
    }, 800);
  });
}

export default function Screen({ onSignIn = mockSignIn, onSuccess }) {
  const id = useId();
  const emailId = `${id}-email`;
  const passwordId = `${id}-password`;
  const rememberId = `${id}-remember`;
  const errorId = `${id}-error`;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState("");

  const errorRef = useRef(null);

  const showError = (message) => {
    setError(message);
    // Move focus to the error so keyboard and screen reader users hear it.
    requestAnimationFrame(() => errorRef.current?.focus());
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting) return;

    setError("");
    setStatus("");

    if (!email.trim() || !password) {
      showError("Enter your email and password to sign in.");
      return;
    }

    setSubmitting(true);
    setStatus("Signing in…");
    try {
      const user = await onSignIn({ email: email.trim(), password, remember });
      setStatus("Signed in successfully.");
      onSuccess?.(user);
    } catch (err) {
      setStatus("");
      showError(err?.message || "Sign-in failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const hasError = Boolean(error);

  return (
    <main className="login-page">
      <style>{styles}</style>
      <div className="login-card">
        <h1 className="login-title">Sign in</h1>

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
            <label className="login-label" htmlFor={emailId}>
              Email
            </label>
            <input
              id={emailId}
              className="login-input"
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

          <div className="login-field">
            <label className="login-label" htmlFor={passwordId}>
              Password
            </label>
            <div className="login-password-wrap">
              <input
                id={passwordId}
                className="login-input"
                type={showPassword ? "text" : "password"}
                name="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                aria-invalid={hasError || undefined}
                aria-describedby={hasError ? errorId : undefined}
              />
              <button
                type="button"
                className="login-toggle"
                onClick={() => setShowPassword((v) => !v)}
                aria-pressed={showPassword}
                aria-controls={passwordId}
                aria-label="Show password"
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          <div className="login-row">
            <label className="login-remember" htmlFor={rememberId}>
              <input
                id={rememberId}
                className="login-checkbox"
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
            aria-disabled={submitting || undefined}
          >
            {submitting ? "Signing in…" : "Sign in"}
          </button>

          <div className="visually-hidden" role="status" aria-live="polite">
            {status}
          </div>
        </form>

        <p className="login-hint">
          Demo: demo@example.com / password123
        </p>
      </div>
    </main>
  );
}
