import { useRef, useState } from "react";

const MAX_MESSAGE = 500;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const TOPICS = [
  { value: "general", label: "General question" },
  { value: "support", label: "Technical support" },
  { value: "billing", label: "Billing" },
  { value: "feedback", label: "Feedback" },
];

const initialValues = {
  name: "",
  email: "",
  topic: "",
  message: "",
  consent: false,
};

const FIELD_ORDER = ["name", "email", "topic", "message", "consent"];

function validate(values) {
  const errors = {};
  if (!values.name.trim()) errors.name = "Please enter your name.";
  if (!values.email.trim()) {
    errors.email = "Please enter your email address.";
  } else if (!EMAIL_RE.test(values.email.trim())) {
    errors.email = "Please enter a valid email address, like name@example.com.";
  }
  if (!values.topic) errors.topic = "Please choose a topic.";
  if (!values.message.trim()) {
    errors.message = "Please enter a message.";
  } else if (values.message.length > MAX_MESSAGE) {
    errors.message = `Message must be ${MAX_MESSAGE} characters or fewer.`;
  }
  if (!values.consent) errors.consent = "Please agree before sending.";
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
    fontFamily:
      "system-ui, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    color: "#1f2328",
    boxSizing: "border-box",
  },
  card: {
    width: "100%",
    maxWidth: 520,
    background: "#fff",
    borderRadius: 12,
    boxShadow: "0 1px 3px rgba(0,0,0,0.12), 0 4px 16px rgba(0,0,0,0.06)",
    padding: 32,
    boxSizing: "border-box",
  },
  heading: { margin: "0 0 4px", fontSize: 24 },
  intro: { margin: "0 0 24px", color: "#57606a", fontSize: 15 },
  field: { marginBottom: 20 },
  label: { display: "block", fontWeight: 600, marginBottom: 6, fontSize: 15 },
  required: { color: "#b42318" },
  input: {
    width: "100%",
    padding: "10px 12px",
    fontSize: 16,
    border: "1px solid #8c959f",
    borderRadius: 6,
    boxSizing: "border-box",
    fontFamily: "inherit",
    color: "inherit",
    background: "#fff",
  },
  inputError: { borderColor: "#b42318", borderWidth: 2 },
  textarea: { minHeight: 140, resize: "vertical" },
  counter: { fontSize: 14, color: "#57606a", marginTop: 4, textAlign: "right" },
  counterOver: { color: "#b42318", fontWeight: 600 },
  error: {
    color: "#b42318",
    fontSize: 14,
    marginTop: 6,
    display: "flex",
    gap: 6,
  },
  checkboxRow: { display: "flex", alignItems: "flex-start", gap: 10 },
  checkbox: { width: 20, height: 20, marginTop: 2, flexShrink: 0 },
  checkboxLabel: { fontSize: 15, lineHeight: 1.4 },
  button: {
    padding: "12px 28px",
    fontSize: 16,
    fontWeight: 600,
    color: "#fff",
    background: "#0b5cad",
    border: "none",
    borderRadius: 6,
    cursor: "pointer",
  },
  success: {
    padding: "12px 16px",
    marginBottom: 20,
    borderRadius: 6,
    background: "#e6f4ea",
    border: "1px solid #1a7f37",
    color: "#0f5323",
    fontSize: 15,
  },
  srOnly: {
    position: "absolute",
    width: 1,
    height: 1,
    padding: 0,
    margin: -1,
    overflow: "hidden",
    clip: "rect(0,0,0,0)",
    whiteSpace: "nowrap",
    border: 0,
  },
};

function FieldError({ id, message }) {
  if (!message) return null;
  return (
    <p id={id} style={styles.error}>
      <span aria-hidden="true">⚠</span>
      <span>{message}</span>
    </p>
  );
}

export default function Screen() {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const refs = {
    name: useRef(null),
    email: useRef(null),
    topic: useRef(null),
    message: useRef(null),
    consent: useRef(null),
  };

  const handleChange = (e) => {
    const { name, type, value, checked } = e.target;
    const next = { ...values, [name]: type === "checkbox" ? checked : value };
    setValues(next);
    setSuccessMessage("");
    // After the first submit attempt, keep errors in sync as the user fixes them.
    if (submitted) setErrors(validate(next));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    const nextErrors = validate(values);
    setErrors(nextErrors);

    const firstInvalid = FIELD_ORDER.find((f) => nextErrors[f]);
    if (firstInvalid) {
      setSuccessMessage("");
      refs[firstInvalid].current?.focus();
      return;
    }

    setSuccessMessage(
      `Thanks, ${values.name.trim()}! Your message has been sent. We'll reply to ${values.email.trim()} soon.`
    );
    setValues(initialValues);
    setErrors({});
    setSubmitted(false);
  };

  const describedBy = (field, extra) =>
    [errors[field] ? `${field}-error` : null, extra].filter(Boolean).join(" ") ||
    undefined;

  const inputStyle = (field, extra) => ({
    ...styles.input,
    ...extra,
    ...(errors[field] ? styles.inputError : null),
  });

  const remaining = MAX_MESSAGE - values.message.length;
  const overLimit = remaining < 0;

  return (
    <main style={styles.page}>
      <div style={styles.card}>
        <h1 style={styles.heading}>Contact us</h1>
        <p style={styles.intro}>
          Fields marked with <span style={styles.required}>*</span> are
          required.
        </p>

        <div role="status" aria-live="polite">
          {successMessage && <p style={styles.success}>{successMessage}</p>}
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
              value={values.name}
              onChange={handleChange}
              required
              aria-invalid={errors.name ? "true" : "false"}
              aria-describedby={describedBy("name")}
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
              value={values.email}
              onChange={handleChange}
              required
              aria-invalid={errors.email ? "true" : "false"}
              aria-describedby={describedBy("email")}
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
              value={values.topic}
              onChange={handleChange}
              required
              aria-invalid={errors.topic ? "true" : "false"}
              aria-describedby={describedBy("topic")}
              style={inputStyle("topic")}
            >
              <option value="">Select a topic</option>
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
              value={values.message}
              onChange={handleChange}
              required
              aria-invalid={errors.message ? "true" : "false"}
              aria-describedby={describedBy("message", "message-counter")}
              style={inputStyle("message", styles.textarea)}
            />
            <div
              id="message-counter"
              style={{ ...styles.counter, ...(overLimit ? styles.counterOver : null) }}
            >
              {values.message.length} / {MAX_MESSAGE} characters
            </div>
            {/* Announce only near/over the limit so screen readers aren't flooded on every keystroke. */}
            <div aria-live="polite" style={styles.srOnly}>
              {overLimit
                ? `${-remaining} characters over the limit`
                : remaining <= 50
                ? `${remaining} characters remaining`
                : ""}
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
                checked={values.consent}
                onChange={handleChange}
                required
                aria-invalid={errors.consent ? "true" : "false"}
                aria-describedby={describedBy("consent")}
                style={styles.checkbox}
              />
              <label htmlFor="consent" style={styles.checkboxLabel}>
                I agree to be contacted about my enquiry and to the processing
                of my data. <span style={styles.required} aria-hidden="true">*</span>
              </label>
            </div>
            <FieldError id="consent-error" message={errors.consent} />
          </div>

          <button type="submit" style={styles.button}>
            Send
          </button>
        </form>
      </div>
    </main>
  );
}
