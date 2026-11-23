import { useRef, useState } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Checkbox from '@mui/material/Checkbox'
import CircularProgress from '@mui/material/CircularProgress'
import Container from '@mui/material/Container'
import CssBaseline from '@mui/material/CssBaseline'
import FormControlLabel from '@mui/material/FormControlLabel'
import IconButton from '@mui/material/IconButton'
import InputAdornment from '@mui/material/InputAdornment'
import Link from '@mui/material/Link'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import Visibility from '@mui/icons-material/Visibility'
import VisibilityOff from '@mui/icons-material/VisibilityOff'

// Demo-only credentials; replace signIn with a real API call.
const DEMO_EMAIL = 'user@example.com'
const DEMO_PASSWORD = 'password123'

function signIn(email, password) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (email.toLowerCase() === DEMO_EMAIL && password === DEMO_PASSWORD) {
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
    borderRadius: 2,
  },
  options: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 1,
  },
  submit: {
    py: 1.25,
  },
}

export default function Screen() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [remember, setRemember] = useState(false)
  const [fieldErrors, setFieldErrors] = useState({})
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [signedIn, setSignedIn] = useState(false)

  const emailRef = useRef(null)
  const passwordRef = useRef(null)

  const validate = () => {
    const errors = {}
    if (!email.trim()) {
      errors.email = 'Enter your email address.'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errors.email = 'Enter a valid email address, like name@example.com.'
    }
    if (!password) {
      errors.password = 'Enter your password.'
    }
    return errors
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setSignedIn(false)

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

    setLoading(true)
    try {
      await signIn(email.trim(), password)
      setSignedIn(true)
    } catch (err) {
      setError(err.message || 'Sign-in failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <CssBaseline />
      <Box component="main" sx={styles.page}>
        <Container maxWidth="xs">
          <Paper elevation={3} sx={styles.card}>
            <Typography component="h1" variant="h5" gutterBottom>
              Sign in
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              Welcome back. Please enter your details.
            </Typography>

            <Box component="form" onSubmit={handleSubmit} noValidate aria-label="Sign in">
              <Stack spacing={2.5}>
                {error && (
                  <Alert severity="error" role="alert">
                    {error}
                  </Alert>
                )}
                {signedIn && (
                  <Alert severity="success" role="status">
                    Signed in successfully.
                  </Alert>
                )}

                <TextField
                  id="email"
                  name="email"
                  label="Email"
                  type="email"
                  autoComplete="email"
                  required
                  fullWidth
                  inputRef={emailRef}
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value)
                    if (fieldErrors.email) setFieldErrors((f) => ({ ...f, email: undefined }))
                  }}
                  error={Boolean(fieldErrors.email)}
                  helperText={fieldErrors.email}
                  disabled={loading}
                />

                <TextField
                  id="password"
                  name="password"
                  label="Password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  fullWidth
                  inputRef={passwordRef}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value)
                    if (fieldErrors.password) setFieldErrors((f) => ({ ...f, password: undefined }))
                  }}
                  error={Boolean(fieldErrors.password)}
                  helperText={fieldErrors.password}
                  disabled={loading}
                  slotProps={{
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
                            disabled={loading}
                          >
                            {showPassword ? <VisibilityOff /> : <Visibility />}
                          </IconButton>
                        </InputAdornment>
                      ),
                    },
                  }}
                />

                <Box sx={styles.options}>
                  <FormControlLabel
                    control={
                      <Checkbox
                        name="remember"
                        checked={remember}
                        onChange={(e) => setRemember(e.target.checked)}
                        disabled={loading}
                      />
                    }
                    label="Remember me"
                  />
                  <Link href="#forgot-password" variant="body2" underline="hover">
                    Forgot password?
                  </Link>
                </Box>

                <Button
                  type="submit"
                  variant="contained"
                  size="large"
                  fullWidth
                  disabled={loading}
                  sx={styles.submit}
                  startIcon={loading ? <CircularProgress size={18} color="inherit" /> : null}
                >
                  {loading ? 'Signing in…' : 'Sign in'}
                </Button>
              </Stack>
            </Box>
          </Paper>
        </Container>
      </Box>
    </>
  )
}
