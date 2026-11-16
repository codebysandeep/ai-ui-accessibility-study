import { useRef, useState } from 'react'
import {
  Alert,
  Box,
  Button,
  Checkbox,
  CircularProgress,
  Container,
  CssBaseline,
  FormControlLabel,
  IconButton,
  InputAdornment,
  Link,
  Paper,
  TextField,
  Typography,
} from '@mui/material'
import Visibility from '@mui/icons-material/Visibility'
import VisibilityOff from '@mui/icons-material/VisibilityOff'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// Placeholder auth call. Replace with a real request; it should reject on failure.
// Demo credentials: demo@example.com / password123
function defaultSignIn({ email, password }) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (email === 'demo@example.com' && password === 'password123') {
        resolve()
      } else {
        reject(new Error('Incorrect email or password. Please try again.'))
      }
    }, 800)
  })
}

const styles = {
  page: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    bgcolor: 'grey.100',
    py: 4,
  },
  card: {
    p: { xs: 3, sm: 4 },
    display: 'flex',
    flexDirection: 'column',
    gap: 2,
  },
  row: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 1,
  },
}

export default function Screen({ onSignIn = defaultSignIn, onForgotPassword }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [remember, setRemember] = useState(false)
  const [fieldErrors, setFieldErrors] = useState({})
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [signedIn, setSignedIn] = useState(false)

  const emailRef = useRef(null)
  const passwordRef = useRef(null)

  const validate = () => {
    const errors = {}
    if (!email.trim()) errors.email = 'Enter your email address.'
    else if (!EMAIL_PATTERN.test(email.trim())) errors.email = 'Enter a valid email address, like name@example.com.'
    if (!password) errors.password = 'Enter your password.'
    return errors
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (submitting) return
    setError('')

    const errors = validate()
    setFieldErrors(errors)
    if (errors.email) {
      emailRef.current?.focus()
      return
    }
    if (errors.password) {
      passwordRef.current?.focus()
      return
    }

    setSubmitting(true)
    try {
      await onSignIn({ email: email.trim(), password, remember })
      setSignedIn(true)
    } catch (err) {
      setError(err?.message || 'Sign-in failed. Please try again.')
      setPassword('')
      passwordRef.current?.focus()
    } finally {
      setSubmitting(false)
    }
  }

  const handleForgotPassword = (event) => {
    if (onForgotPassword) {
      event.preventDefault()
      onForgotPassword(email.trim())
    }
  }

  return (
    <>
      <CssBaseline />
      <Box component="main" sx={styles.page}>
        <Container maxWidth="xs">
          <Paper elevation={3} sx={styles.card}>
            <Typography id="sign-in-heading" component="h1" variant="h5" align="center">
              Sign in
            </Typography>

            {signedIn ? (
              <Alert severity="success" role="status">
                You are signed in.
              </Alert>
            ) : (
              <Box
                component="form"
                noValidate
                onSubmit={handleSubmit}
                aria-labelledby="sign-in-heading"
                sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}
              >
                {/* Live region is always mounted so screen readers announce new errors. */}
                <Box aria-live="assertive" aria-atomic="true">
                  {error && (
                    <Alert severity="error" id="sign-in-error">
                      {error}
                    </Alert>
                  )}
                </Box>

                <TextField
                  inputRef={emailRef}
                  id="email"
                  name="email"
                  label="Email"
                  type="email"
                  autoComplete="email"
                  required
                  fullWidth
                  autoFocus
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value)
                    if (fieldErrors.email) setFieldErrors((f) => ({ ...f, email: undefined }))
                  }}
                  error={Boolean(fieldErrors.email)}
                  helperText={fieldErrors.email || ' '}
                  slotProps={{
                    htmlInput: {
                      'aria-describedby': error ? 'email-helper-text sign-in-error' : 'email-helper-text',
                    },
                    formHelperText: { id: 'email-helper-text' },
                  }}
                />

                <TextField
                  inputRef={passwordRef}
                  id="password"
                  name="password"
                  label="Password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  fullWidth
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value)
                    if (fieldErrors.password) setFieldErrors((f) => ({ ...f, password: undefined }))
                  }}
                  error={Boolean(fieldErrors.password)}
                  helperText={fieldErrors.password || ' '}
                  slotProps={{
                    htmlInput: {
                      'aria-describedby': error ? 'password-helper-text sign-in-error' : 'password-helper-text',
                    },
                    formHelperText: { id: 'password-helper-text' },
                    input: {
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton
                            aria-label={showPassword ? 'Hide password' : 'Show password'}
                            aria-pressed={showPassword}
                            aria-controls="password"
                            onClick={() => setShowPassword((s) => !s)}
                            onMouseDown={(e) => e.preventDefault()}
                            edge="end"
                          >
                            {showPassword ? <VisibilityOff /> : <Visibility />}
                          </IconButton>
                        </InputAdornment>
                      ),
                    },
                  }}
                />

                <Box sx={styles.row}>
                  <FormControlLabel
                    control={
                      <Checkbox
                        name="remember"
                        checked={remember}
                        onChange={(e) => setRemember(e.target.checked)}
                      />
                    }
                    label="Remember me"
                  />
                  <Link href="#forgot-password" variant="body2" onClick={handleForgotPassword}>
                    Forgot password?
                  </Link>
                </Box>

                <Button
                  type="submit"
                  variant="contained"
                  size="large"
                  fullWidth
                  disabled={submitting}
                  aria-busy={submitting}
                  startIcon={submitting ? <CircularProgress size={20} color="inherit" aria-hidden="true" /> : null}
                >
                  {submitting ? 'Signing in…' : 'Sign in'}
                </Button>
              </Box>
            )}
          </Paper>
        </Container>
      </Box>
    </>
  )
}
