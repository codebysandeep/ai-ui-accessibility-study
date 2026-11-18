import { useRef, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Checkbox,
  FormControl,
  FormControlLabel,
  FormHelperText,
  InputLabel,
  MenuItem,
  Paper,
  Select,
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

const styles = {
  page: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'flex-start',
    justifyContent: 'center',
    bgcolor: 'grey.100',
    py: { xs: 3, sm: 6 },
    px: 2,
  },
  card: {
    width: '100%',
    maxWidth: 560,
    p: { xs: 3, sm: 4 },
  },
  helperRow: {
    display: 'flex',
    justifyContent: 'space-between',
    gap: 2,
  },
};

function validate(values) {
  const errors = {};
  if (!values.name.trim()) errors.name = 'Please enter your name.';
  if (!values.email.trim()) errors.email = 'Please enter your email address.';
  else if (!EMAIL_PATTERN.test(values.email.trim()))
    errors.email = 'Please enter a valid email address, for example name@example.com.';
  if (!values.topic) errors.topic = 'Please choose a topic.';
  if (!values.message.trim()) errors.message = 'Please enter a message.';
  else if (values.message.length > MAX_MESSAGE)
    errors.message = `Message must be ${MAX_MESSAGE} characters or fewer.`;
  if (!values.consent) errors.consent = 'Please agree so we can contact you.';
  return errors;
}

export default function Screen() {
  const [values, setValues] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const refs = {
    name: useRef(null),
    email: useRef(null),
    topic: useRef(null),
    message: useRef(null),
    consent: useRef(null),
  };

  const handleChange = (field) => (event) => {
    const value = field === 'consent' ? event.target.checked : event.target.value;
    setValues((prev) => ({ ...prev, [field]: value }));
    setSubmitted(false);
    // Clear a field's error as soon as the user fixes it.
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const nextErrors = validate(values);
    setErrors(nextErrors);

    const firstInvalid = Object.keys(refs).find((key) => nextErrors[key]);
    if (firstInvalid) {
      setSubmitted(false);
      refs[firstInvalid].current?.focus();
      return;
    }

    setSubmitted(true);
    setValues(EMPTY_FORM);
  };

  const remaining = MAX_MESSAGE - values.message.length;

  return (
    <Box component="main" sx={styles.page}>
      <Paper elevation={2} sx={styles.card}>
        <Typography component="h1" variant="h4" gutterBottom>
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
              label="Name"
              name="name"
              autoComplete="name"
              required
              fullWidth
              value={values.name}
              onChange={handleChange('name')}
              inputRef={refs.name}
              error={Boolean(errors.name)}
              helperText={errors.name}
            />

            <TextField
              id="contact-email"
              label="Email"
              name="email"
              type="email"
              autoComplete="email"
              required
              fullWidth
              value={values.email}
              onChange={handleChange('email')}
              inputRef={refs.email}
              error={Boolean(errors.email)}
              helperText={errors.email}
            />

            <FormControl fullWidth required error={Boolean(errors.topic)}>
              <InputLabel id="contact-topic-label">Topic</InputLabel>
              <Select
                labelId="contact-topic-label"
                id="contact-topic"
                name="topic"
                label="Topic"
                value={values.topic}
                onChange={handleChange('topic')}
                inputRef={refs.topic}
                SelectDisplayProps={{
                  'aria-describedby': errors.topic ? 'contact-topic-error' : undefined,
                }}
              >
                {TOPICS.map((topic) => (
                  <MenuItem key={topic.value} value={topic.value}>
                    {topic.label}
                  </MenuItem>
                ))}
              </Select>
              {errors.topic && (
                <FormHelperText id="contact-topic-error">{errors.topic}</FormHelperText>
              )}
            </FormControl>

            <TextField
              id="contact-message"
              label="Message"
              name="message"
              required
              fullWidth
              multiline
              minRows={5}
              value={values.message}
              onChange={handleChange('message')}
              inputRef={refs.message}
              inputProps={{ maxLength: MAX_MESSAGE }}
              error={Boolean(errors.message)}
              FormHelperTextProps={{ component: 'div' }}
              helperText={
                <Box component="span" sx={styles.helperRow}>
                  <span>{errors.message}</span>
                  <span>
                    {values.message.length}/{MAX_MESSAGE}
                    <Box component="span" sx={visuallyHidden}>
                      {' '}characters, {remaining} remaining
                    </Box>
                  </span>
                </Box>
              }
            />

            <FormControl required error={Boolean(errors.consent)}>
              <FormControlLabel
                control={
                  <Checkbox
                    name="consent"
                    checked={values.consent}
                    onChange={handleChange('consent')}
                    inputRef={refs.consent}
                    inputProps={{
                      'aria-describedby': errors.consent ? 'contact-consent-error' : undefined,
                      'aria-invalid': Boolean(errors.consent),
                      'aria-required': true,
                    }}
                  />
                }
                label="I agree to be contacted about my message."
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
    </Box>
  );
}

const visuallyHidden = {
  position: 'absolute',
  width: 1,
  height: 1,
  overflow: 'hidden',
  clip: 'rect(0 0 0 0)',
  whiteSpace: 'nowrap',
};
