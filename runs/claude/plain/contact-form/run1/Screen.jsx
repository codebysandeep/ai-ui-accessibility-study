import { useRef, useState } from "react";

const MAX_MESSAGE = 500;
const TOPICS = ["General question", "Technical support", "Billing", "Feedback"];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const FIELD_ORDER = ["name", "email", "topic", "message", "consent"];

const initialValues = { name: "", email: "", topic: "", message: "", consent: false };

function validate(values) {
  const errors = {};
  if (!values.name.trim()) errors.name = "Please enter your name.";
  if (!values.email.trim()) errors.email = "Please enter your email address.";
  else if (!EMAIL_RE.test(values.email.trim()))
    errors.email = "Please enter a valid email address, like name@example.com.";
  if (!values.topic) errors.topic = "Please choose a topic.";
  if (!values.message.trim()) errors.message = "Please enter a message.";
  else if (values.message.length > MAX_MESSAGE)
    errors.message = `Message must be ${MAX_MESSAGE} characters or fewer.`;
  if (!values.consent) errors.consent = "Please agree before sending.";
  return errors;
}

const css = `
.cf-wrap { max-width: 32rem; margin: 2rem auto; padding: 1.5rem; font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; color: #1f2937; background: #fff; border: 1px solid #d1d5db; border-radius: 8px; }
.cf-wrap h1 { font-size: 1.5rem; margin: 0 0 0.25rem; }
.cf-intro { margin: 0 0 1.25rem; color: #4b5563; }
.cf-field { margin-bottom: 1rem; }
.cf-label { display: block; font-weight: 600; margin-bottom: 0.35rem; }
.cf-req { color: #b91c1c; }
.cf-input, .cf-select, .cf-textarea { box-sizing: border-box; width: 100%; padding: 0.55rem 0.65rem; font: inherit; color: inherit; background: #fff; border: 1px solid #6b7280; border-radius: 6px; }
.cf-textarea { min-height: 8rem; resize: vertical; }
.cf-input:focus-visible, .cf-select:focus-visible, .cf-textarea:focus-visible, .cf-check:focus-visible, .cf-button:focus-visible { outline: 3px solid #2563eb; outline-offset: 2px; }
.cf-invalid { border-color: #b91c1c; border-width: 2px; }
.cf-error { display: flex; gap: 0.35rem; margin: 0.35rem 0 0; color: #b91c1c; font-size: 0.9rem; }
.cf-counter { margin: 0.3rem 0 0; font-size: 0.85rem; color: #4b5563; text-align: right; }
.cf-counter-limit { color: #b91c1c; font-weight: 600; }
.cf-check-row { display: flex; align-items: flex-start; gap: 0.5rem; }
.cf-check { width: 1.15rem; height: 1.15rem; margin-top: 0.15rem; flex-shrink: 0; }
.cf-button { padding: 0.65rem 1.5rem; font: inherit; font-weight: 600; color: #fff; background: #1d4ed8; border: none; border-radius: 6px; cursor: pointer; }
.cf-button:hover { background: #1e40af; }
.cf-success { margin-bottom: 1rem; padding: 0.75rem 1rem; color: #14532d; background: #dcfce7; border: 1px solid #15803d; border-radius: 6px; }
.cf-sr-only { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; border: 0; }
`;

function ErrorText({ id, message }) {
  if (!message) return null;
  return (
    <p id={id} className="cf-error">
      <span aria-hidden="true">⚠</span>
      <span>
        <span className="cf-sr-only">Error: </span>
        {message}
      </span>
    </p>
  );
}

export default function Screen() {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const refs = {
    name: useRef(null),
    email: useRef(null),
    topic: useRef(null),
    message: useRef(null),
    consent: useRef(null),
  };
  const successRef = useRef(null);

  const update = (field) => (e) => {
    const value = e.target.type === "checkbox" ? e.target.checked : e.target.value;
    setValues((v) => ({ ...v, [field]: value }));
    setSubmitted(false);
    // Clear a field's error once the user fixes it.
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        const fieldError = validate({ ...values, [field]: value })[field];
        if (fieldError) next[field] = fieldError;
        else delete next[field];
        return next;
      });
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    const firstInvalid = FIELD_ORDER.find((f) => found[f]);
    if (firstInvalid) {
      setSubmitted(false);
      refs[firstInvalid].current?.focus();
      return;
    }
    setSubmitted(true);
    setValues(initialValues);
    // Move focus to the success message so it is announced and visible.
    requestAnimationFrame(() => successRef.current?.focus());
  };

  const fieldProps = (field) => ({
    id: `cf-${field}`,
    ref: refs[field],
    "aria-invalid": errors[field] ? "true" : "false",
    "aria-describedby":
      [errors[field] && `cf-${field}-error`, field === "message" && "cf-message-count"]
        .filter(Boolean)
        .join(" ") || undefined,
  });

  const remaining = MAX_MESSAGE - values.message.length;

  return (
    <main className="cf-wrap">
      <style>{css}</style>
      <h1>Contact us</h1>
      <p className="cf-intro">
        Fields marked with <span className="cf-req" aria-hidden="true">*</span>
        <span className="cf-sr-only">an asterisk</span> are required.
      </p>

      <div role="status" aria-live="polite">
        {submitted && (
          <p ref={successRef} tabIndex={-1} className="cf-success">
            Thank you! Your message has been sent. We'll get back to you soon.
          </p>
        )}
      </div>

      <form onSubmit={handleSubmit} noValidate>
        <div className="cf-field">
          <label className="cf-label" htmlFor="cf-name">
            Name <span className="cf-req" aria-hidden="true">*</span>
          </label>
          <input
            {...fieldProps("name")}
            className={`cf-input${errors.name ? " cf-invalid" : ""}`}
            type="text"
            name="name"
            autoComplete="name"
            required
            value={values.name}
            onChange={update("name")}
          />
          <ErrorText id="cf-name-error" message={errors.name} />
        </div>

        <div className="cf-field">
          <label className="cf-label" htmlFor="cf-email">
            Email <span className="cf-req" aria-hidden="true">*</span>
          </label>
          <input
            {...fieldProps("email")}
            className={`cf-input${errors.email ? " cf-invalid" : ""}`}
            type="email"
            name="email"
            autoComplete="email"
            required
            value={values.email}
            onChange={update("email")}
          />
          <ErrorText id="cf-email-error" message={errors.email} />
        </div>

        <div className="cf-field">
          <label className="cf-label" htmlFor="cf-topic">
            Topic <span className="cf-req" aria-hidden="true">*</span>
          </label>
          <select
            {...fieldProps("topic")}
            className={`cf-select${errors.topic ? " cf-invalid" : ""}`}
            name="topic"
            required
            value={values.topic}
            onChange={update("topic")}
          >
            <option value="">Select a topic</option>
            {TOPICS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
          <ErrorText id="cf-topic-error" message={errors.topic} />
        </div>

        <div className="cf-field">
          <label className="cf-label" htmlFor="cf-message">
            Message <span className="cf-req" aria-hidden="true">*</span>
          </label>
          <textarea
            {...fieldProps("message")}
            className={`cf-textarea${errors.message ? " cf-invalid" : ""}`}
            name="message"
            required
            maxLength={MAX_MESSAGE}
            value={values.message}
            onChange={update("message")}
          />
          <p
            id="cf-message-count"
            className={`cf-counter${remaining === 0 ? " cf-counter-limit" : ""}`}
          >
            {values.message.length} / {MAX_MESSAGE} characters
          </p>
          {/* Announce only when nearing the limit, to avoid chatter on every keystroke. */}
          <span className="cf-sr-only" aria-live="polite">
            {remaining <= 50 && values.message.length > 0
              ? `${remaining} characters remaining`
              : ""}
          </span>
          <ErrorText id="cf-message-error" message={errors.message} />
        </div>

        <div className="cf-field">
          <div className="cf-check-row">
            <input
              {...fieldProps("consent")}
              className="cf-check"
              type="checkbox"
              name="consent"
              required
              checked={values.consent}
              onChange={update("consent")}
            />
            <label htmlFor="cf-consent">
              I agree to be contacted about my enquiry.{" "}
              <span className="cf-req" aria-hidden="true">*</span>
            </label>
          </div>
          <ErrorText id="cf-consent-error" message={errors.consent} />
        </div>

        <button type="submit" className="cf-button">
          Send
        </button>
      </form>
    </main>
  );
}
