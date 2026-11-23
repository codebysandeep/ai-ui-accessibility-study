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
  TextField,
  Typography,
} from '@mui/material';

const MAX_MESSAGE = 500;
const TOPICS = ['General question', 'Technical support', 'Billing', 'Feedback'];
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const FIELD_ORDER = ['name', 'email', 'topic', 'message', 'consent'];

const initialValues = { name: '', email: '', topic: '', message: '', consent: false };

function validate(values) {
  const errors = {};
  if (!values.name.trim()) errors.name = 'Please enter your name.';
  if (!values.email.trim()) errors.email = 'Please enter your email address.';
  else if (!EMAIL_PATTERN.test(values.email.trim()))
    errors.email = 'Please enter a valid email address, like name@example.com.';
  if (!values.topic) errors.topic = 'Please choose a topic.';
  if (!values.message.trim()) errors.message = 'Please enter a message.';
  else if (values.message.length > MAX_MESSAGE)
    errors.message = `Message must be ${MAX_MESSAGE} characters or fewer.`;
  if (!values.consent) errors.consent = 'Please agree before sending.';
  return errors;
}

const styles = {
  page: { minHeight: '100vh', py: 6, bgcolor: 'grey.100' },
  paper: { p: { xs: 3, sm: 4 } },
  form: { display: 'flex', flexDirection: 'column', gap: 3, mt: 3 },
  helperRow: { display: 'flex', justifyContent: 'space-between', gap: 2 },
  counter: { flexShrink: 0 },
};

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

  const handleChange = (field) => (event) => {
    const value = field === 'consent' ? event.target.checked : event.target.value;
    setValues((prev) => ({ ...prev, [field]: value }));
    setSubmitted(false);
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
    const firstInvalid = FIELD_ORDER.find((field) => nextErrors[field]);
    if (firstInvalid) {
      setSubmitted(false);
      refs[firstInvalid].current?.focus();
      return;
    }
    setSubmitted(true);
    setValues(initialValues);
  };

  const remaining = MAX_MESSAGE - values.message.length;

  return (
    <Box component="main" sx={styles.page}>
      <Container maxWidth="sm">
        <Paper elevation={2} sx={styles.paper}>
          <Typography variant="h4" component="h1" gutterBottom>
            Contact us
          </Typography>
          <Typography variant="body2" color="text.secondary">
            All fields are required.
          </Typography>

          <Box role="status" aria-live="polite" sx={{ mt: submitted ? 3 : 0 }}>
            {submitted && (
              <Alert severity="success">
                Thanks! Your message has been sent. We&apos;ll get back to you soon.
              </Alert>
            )}
          </Box>

          <Box component="form" noValidate onSubmit={handleSubmit} sx={styles.form}>
            <TextField
              id="contact-name"
              label="Name"
              required
              fullWidth
              autoComplete="name"
              value={values.name}
              onChange={handleChange('name')}
              error={Boolean(errors.name)}
              helperText={errors.name || ' '}
              inputRef={refs.name}
            />

            <TextField
              id="contact-email"
              label="Email"
              type="email"
              required
              fullWidth
              autoComplete="email"
              value={values.email}
              onChange={handleChange('email')}
              error={Boolean(errors.email)}
              helperText={errors.email || ' '}
              inputRef={refs.email}
            />

            <TextField
              id="contact-topic"
              select
              label="Topic"
              required
              fullWidth
              value={values.topic}
              onChange={handleChange('topic')}
              error={Boolean(errors.topic)}
              helperText={errors.topic || ' '}
              inputRef={refs.topic}
            >
              {TOPICS.map((topic) => (
                <MenuItem key={topic} value={topic}>
                  {topic}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              id="contact-message"
              label="Message"
              required
              fullWidth
              multiline
              minRows={5}
              value={values.message}
              onChange={handleChange('message')}
              error={Boolean(errors.message)}
              inputRef={refs.message}
              inputProps={{ maxLength: MAX_MESSAGE }}
              FormHelperTextProps={{ component: 'div' }}
              helperText={
                <Box component="span" sx={styles.helperRow}>
                  <span>{errors.message || ' '}</span>
                  <Box component="span" sx={styles.counter}>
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
                    checked={values.consent}
                    onChange={handleChange('consent')}
                    inputRef={refs.consent}
                    inputProps={{
                      'aria-describedby': errors.consent ? 'contact-consent-error' : undefined,
                      'aria-invalid': Boolean(errors.consent),
                    }}
                  />
                }
                label="I agree to be contacted about my message."
              />
              <FormHelperText id="contact-consent-error">{errors.consent || ' '}</FormHelperText>
            </FormControl>

            <Box>
              <Button type="submit" variant="contained" size="large">
                Send
              </Button>
            </Box>
          </Box>
        </Paper>
      </Container>
    </Box>
  );
}

const visuallyHidden = {
  position: 'absolute',
  width: 1,
  height: 1,
  p: 0,
  m: -1,
  overflow: 'hidden',
  clip: 'rect(0 0 0 0)',
  whiteSpace: 'nowrap',
  border: 0,
};
