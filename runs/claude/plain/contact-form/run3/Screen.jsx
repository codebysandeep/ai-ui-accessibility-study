import { useRef, useState } from "react";

const MAX_MESSAGE = 500;
const TOPICS = [
  { value: "general", label: "General question" },
  { value: "support", label: "Technical support" },
  { value: "billing", label: "Billing" },
  { value: "feedback", label: "Feedback" },
];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const FIELD_ORDER = ["name", "email", "topic", "message", "consent"];

const initialValues = {
  name: "",
  email: "",
  topic: "",
  message: "",
  consent: false,
};

function validate(values) {
  const errors = {};
  if (!values.name.trim()) errors.name = "Please enter your name.";
  if (!values.email.trim()) errors.email = "Please enter your email address.";
  else if (!EMAIL_RE.test(values.email.trim()))
    errors.email = "Please enter a valid email address, for example name@example.com.";
  if (!values.topic) errors.topic = "Please choose a topic.";
  if (!values.message.trim()) errors.message = "Please enter a message.";
  else if (values.message.length > MAX_MESSAGE)
    errors.message = `Your message must be ${MAX_MESSAGE} characters or fewer.`;
  if (!values.consent) errors.consent = "Please agree to be contacted before sending.";
  return errors;
}

const styles = {
  page: {
    minHeight: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "flex-start",
    padding: "48px 16px",
    background: "#f4f5f7",
    fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, sans-serif",
    color: "#1a1a1a",
    boxSizing: "border-box",
  },
  card: {
    width: "100%",
    maxWidth: 520,
    background: "#ffffff",
    borderRadius: 12,
    padding: "32px 28px",
    boxShadow: "0 2px 12px rgba(0, 0, 0, 0.08)",
    boxSizing: "border-box",
  },
  title: { margin: "0 0 8px", fontSize: 26 },
  intro: { margin: "0 0 24px", color: "#4a4a4a", fontSize: 15 },
  required: { color: "#b00020" },
  field: { marginBottom: 20 },
  label: { display: "block", fontWeight: 600, marginBottom: 6, fontSize: 15 },
  input: {
    width: "100%",
    padding: "10px 12px",
    fontSize: 16,
    border: "1px solid #767676",
    borderRadius: 6,
    boxSizing: "border-box",
    background: "#fff",
    color: "#1a1a1a",
    fontFamily: "inherit",
  },
  inputInvalid: { border: "2px solid #b00020" },
  textarea: { minHeight: 140, resize: "vertical" },
  counter: { marginTop: 4, fontSize: 13, color: "#4a4a4a", textAlign: "right" },
  counterOver: { color: "#b00020", fontWeight: 600 },
  error: {
    marginTop: 6,
    fontSize: 14,
    color: "#b00020",
    display: "flex",
    gap: 6,
    alignItems: "flex-start",
  },
  checkboxRow: { display: "flex", alignItems: "flex-start", gap: 10 },
  checkbox: { width: 20, height: 20, marginTop: 2, flexShrink: 0 },
  checkboxLabel: { fontSize: 15, lineHeight: 1.4 },
  button: {
    padding: "12px 28px",
    fontSize: 16,
    fontWeight: 600,
    color: "#fff",
    background: "#0b57d0",
    border: "none",
    borderRadius: 6,
    cursor: "pointer",
  },
  success: {
    marginBottom: 20,
    padding: "12px 16px",
    borderRadius: 6,
    background: "#e6f4ea",
    border: "1px solid #137333",
    color: "#0d5323",
    fontSize: 15,
  },
  summary: {
    marginBottom: 20,
    padding: "12px 16px",
    borderRadius: 6,
    background: "#fce8e6",
    border: "1px solid #b00020",
    color: "#8a0018",
    fontSize: 15,
  },
};

const focusStyle = `
  .cf-focus:focus-visible {
    outline: 3px solid #0b57d0;
    outline-offset: 2px;
  }
  .cf-button:hover { background: #0842a0 !important; }
`;

function FieldError({ id, message }) {
  if (!message) return null;
  return (
    <div id={id} style={styles.error}>
      <span aria-hidden="true">⚠</span>
      <span>{message}</span>
    </div>
  );
}

export default function Screen() {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [success, setSuccess] = useState(false);
  const refs = {
    name: useRef(null),
    email: useRef(null),
    topic: useRef(null),
    message: useRef(null),
    consent: useRef(null),
  };
  const successRef = useRef(null);

  const update = (field, value) => {
    const next = { ...values, [field]: value };
    setValues(next);
    setSuccess(false);
    // After the first submit attempt, re-validate live so errors clear as fixed.
    if (submitted) setErrors(validate(next));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    setSubmitted(true);

    const firstInvalid = FIELD_ORDER.find((f) => found[f]);
    if (firstInvalid) {
      setSuccess(false);
      refs[firstInvalid].current?.focus();
      return;
    }

    setSuccess(true);
    setValues(initialValues);
    setSubmitted(false);
    setErrors({});
    requestAnimationFrame(() => successRef.current?.focus());
  };

  const describedBy = (field, extra) =>
    [extra, errors[field] ? `${field}-error` : null].filter(Boolean).join(" ") || undefined;

  const inputStyle = (field, extra) => ({
    ...styles.input,
    ...extra,
    ...(errors[field] ? styles.inputInvalid : null),
  });

  const remaining = MAX_MESSAGE - values.message.length;
  const errorCount = Object.keys(errors).length;

  return (
    <main style={styles.page}>
      <style>{focusStyle}</style>
      <div style={styles.card}>
        <h1 style={styles.title}>Contact us</h1>
        <p style={styles.intro}>
          Fields marked with an asterisk (<span style={styles.required}>*</span>) are required.
        </p>

        <div aria-live="polite" role="status">
          {success && (
            <div ref={successRef} tabIndex={-1} style={styles.success}>
              <strong>Thank you!</strong> Your message has been sent. We'll get back to you soon.
            </div>
          )}
        </div>

        <div aria-live="assertive">
          {submitted && errorCount > 0 && (
            <div style={styles.summary}>
              Please fix {errorCount} {errorCount === 1 ? "error" : "errors"} below before sending.
            </div>
          )}
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div style={styles.field}>
            <label htmlFor="name" style={styles.label}>
              Name <span style={styles.required} aria-hidden="true">*</span>
            </label>
            <input
              ref={refs.name}
              id="name"
              name="name"
              type="text"
              autoComplete="name"
              className="cf-focus"
              required
              aria-required="true"
              aria-invalid={errors.name ? "true" : "false"}
              aria-describedby={describedBy("name")}
              value={values.name}
              onChange={(e) => update("name", e.target.value)}
              style={inputStyle("name")}
            />
            <FieldError id="name-error" message={errors.name} />
          </div>

          <div style={styles.field}>
            <label htmlFor="email" style={styles.label}>
              Email <span style={styles.required} aria-hidden="true">*</span>
            </label>
            <input
              ref={refs.email}
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              className="cf-focus"
              required
              aria-required="true"
              aria-invalid={errors.email ? "true" : "false"}
              aria-describedby={describedBy("email")}
              value={values.email}
              onChange={(e) => update("email", e.target.value)}
              style={inputStyle("email")}
            />
            <FieldError id="email-error" message={errors.email} />
          </div>

          <div style={styles.field}>
            <label htmlFor="topic" style={styles.label}>
              Topic <span style={styles.required} aria-hidden="true">*</span>
            </label>
            <select
              ref={refs.topic}
              id="topic"
              name="topic"
              className="cf-focus"
              required
              aria-required="true"
              aria-invalid={errors.topic ? "true" : "false"}
              aria-describedby={describedBy("topic")}
              value={values.topic}
              onChange={(e) => update("topic", e.target.value)}
              style={inputStyle("topic")}
            >
              <option value="">Select a topic…</option>
              {TOPICS.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
            <FieldError id="topic-error" message={errors.topic} />
          </div>

          <div style={styles.field}>
            <label htmlFor="message" style={styles.label}>
              Message <span style={styles.required} aria-hidden="true">*</span>
            </label>
            <textarea
              ref={refs.message}
              id="message"
              name="message"
              className="cf-focus"
              required
              aria-required="true"
              maxLength={MAX_MESSAGE}
              aria-invalid={errors.message ? "true" : "false"}
              aria-describedby={describedBy("message", "message-counter")}
              value={values.message}
              onChange={(e) => update("message", e.target.value)}
              style={inputStyle("message", styles.textarea)}
            />
            <div
              id="message-counter"
              style={{ ...styles.counter, ...(remaining <= 0 ? styles.counterOver : null) }}
            >
              {values.message.length} / {MAX_MESSAGE} characters
            </div>
            <FieldError id="message-error" message={errors.message} />
          </div>

          <div style={styles.field}>
            <div style={styles.checkboxRow}>
              <input
                ref={refs.consent}
                id="consent"
                name="consent"
                type="checkbox"
                className="cf-focus"
                required
                aria-required="true"
                aria-invalid={errors.consent ? "true" : "false"}
                aria-describedby={describedBy("consent")}
                checked={values.consent}
                onChange={(e) => update("consent", e.target.checked)}
                style={styles.checkbox}
              />
              <label htmlFor="consent" style={styles.checkboxLabel}>
                I agree to be contacted about my enquiry.{" "}
                <span style={styles.required} aria-hidden="true">*</span>
              </label>
            </div>
            <FieldError id="consent-error" message={errors.consent} />
          </div>

          <button type="submit" className="cf-focus cf-button" style={styles.button}>
            Send
          </button>
        </form>
      </div>
    </main>
  );
}
