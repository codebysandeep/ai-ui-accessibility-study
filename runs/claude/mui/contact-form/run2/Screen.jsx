import { useRef, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Checkbox,
  Container,
  FormControl,
  FormControlLabel,
  FormHelperText,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material';

const MAX_MESSAGE = 500;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const TOPICS = [
  { value: 'general', label: 'General question' },
  { value: 'support', label: 'Technical support' },
  { value: 'billing', label: 'Billing' },
  { value: 'feedback', label: 'Feedback' },
];

const EMPTY_FORM = { name: '', email: '', topic: '', message: '', consent: false };

// Field order determines which invalid field receives focus first on submit.
const FIELD_ORDER = ['name', 'email', 'topic', 'message', 'consent'];

function validate(values) {
  const errors = {};
  if (!values.name.trim()) errors.name = 'Enter your name.';
  if (!values.email.trim()) {
    errors.email = 'Enter your email address.';
  } else if (!EMAIL_PATTERN.test(values.email.trim())) {
    errors.email = 'Enter a valid email address, like name@example.com.';
  }
  if (!values.topic) errors.topic = 'Choose a topic.';
  if (!values.message.trim()) {
    errors.message = 'Enter a message.';
  } else if (values.message.length > MAX_MESSAGE) {
    errors.message = `Message must be ${MAX_MESSAGE} characters or fewer.`;
  }
  if (!values.consent) errors.consent = 'You must agree before sending.';
  return errors;
}

export default function Screen() {
  const [values, setValues] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const fieldRefs = useRef({});

  const setRef = (name) => (el) => {
    fieldRefs.current[name] = el;
  };

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;
    const next = type === 'checkbox' ? checked : value;
    setValues((prev) => ({ ...prev, [name]: next }));
    setSubmitted(false);
    // Clear a field's error once the user corrects it.
    if (errors[name]) {
      const fieldError = validate({ ...values, [name]: next })[name];
      setErrors((prev) => ({ ...prev, [name]: fieldError }));
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const nextErrors = validate(values);
    setErrors(nextErrors);

    const firstInvalid = FIELD_ORDER.find((field) => nextErrors[field]);
    if (firstInvalid) {
      setSubmitted(false);
      fieldRefs.current[firstInvalid]?.focus();
      return;
    }

    setSubmitted(true);
    setValues(EMPTY_FORM);
  };

  const remaining = MAX_MESSAGE - values.message.length;

  return (
    <Container maxWidth="sm" sx={{ py: 6 }}>
      <Paper component="main" elevation={2} sx={{ p: { xs: 3, sm: 4 } }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Contact us
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          All fields are required.
        </Typography>

        <Box role="status" aria-live="polite" sx={{ mb: submitted ? 3 : 0 }}>
          {submitted && (
            <Alert severity="success">
              Thanks! Your message has been sent. We&apos;ll get back to you soon.
            </Alert>
          )}
        </Box>

        <Box component="form" noValidate onSubmit={handleSubmit} aria-label="Contact form">
          <Stack spacing={3}>
            <TextField
              id="contact-name"
              name="name"
              label="Name"
              autoComplete="name"
              required
              fullWidth
              value={values.name}
              onChange={handleChange}
              inputRef={setRef('name')}
              error={Boolean(errors.name)}
              helperText={errors.name}
            />

            <TextField
              id="contact-email"
              name="email"
              type="email"
              label="Email"
              autoComplete="email"
              required
              fullWidth
              value={values.email}
              onChange={handleChange}
              inputRef={setRef('email')}
              error={Boolean(errors.email)}
              helperText={errors.email}
            />

            <TextField
              id="contact-topic"
              name="topic"
              select
              label="Topic"
              required
              fullWidth
              value={values.topic}
              onChange={handleChange}
              error={Boolean(errors.topic)}
              helperText={errors.topic}
              SelectProps={{
                SelectDisplayProps: { ref: setRef('topic') },
              }}
            >
              {TOPICS.map((topic) => (
                <MenuItem key={topic.value} value={topic.value}>
                  {topic.label}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              id="contact-message"
              name="message"
              label="Message"
              required
              fullWidth
              multiline
              minRows={5}
              value={values.message}
              onChange={handleChange}
              inputRef={setRef('message')}
              error={Boolean(errors.message)}
              inputProps={{ maxLength: MAX_MESSAGE }}
              helperText={
                <Box component="span" sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
                  <span>{errors.message}</span>
                  <Box component="span" sx={{ whiteSpace: 'nowrap' }}>
                    {values.message.length}/{MAX_MESSAGE}
                    <Box component="span" sx={visuallyHidden}>
                      {' '}characters used, {remaining} remaining
                    </Box>
                  </Box>
                </Box>
              }
            />

            <FormControl required error={Boolean(errors.consent)}>
              <FormControlLabel
                control={
                  <Checkbox
                    id="contact-consent"
                    name="consent"
                    checked={values.consent}
                    onChange={handleChange}
                    inputRef={setRef('consent')}
                    inputProps={{
                      'aria-required': true,
                      'aria-invalid': Boolean(errors.consent),
                      'aria-describedby': errors.consent ? 'contact-consent-error' : undefined,
                    }}
                  />
                }
                label="I agree to be contacted about my enquiry."
              />
              {errors.consent && (
                <FormHelperText id="contact-consent-error" sx={{ mt: 0 }}>
                  {errors.consent}
                </FormHelperText>
              )}
            </FormControl>

            <Box>
              <Button type="submit" variant="contained" size="large">
                Send
              </Button>
            </Box>
          </Stack>
        </Box>
      </Paper>
    </Container>
  );
}

const visuallyHidden = {
  position: 'absolute',
  width: '1px',
  height: '1px',
  p: 0,
  m: '-1px',
  overflow: 'hidden',
  clip: 'rect(0 0 0 0)',
  whiteSpace: 'nowrap',
  border: 0,
};
