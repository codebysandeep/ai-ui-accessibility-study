import { useRef, useState } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Checkbox from '@mui/material/Checkbox'
import CircularProgress from '@mui/material/CircularProgress'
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

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// Stand-in for a real auth request. Succeeds only for the demo account.
function fakeSignIn(email, password) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (email.toLowerCase() === 'demo@example.com' && password === 'password123') {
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
    justifyContent: 'center',
    px: 2,
    py: 4,
    bgcolor: 'grey.100',
  },
  card: {
    width: '100%',
    maxWidth: 400,
    p: { xs: 3, sm: 4 },
    borderRadius: 2,
  },
  row: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 1,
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
    const next = {}
    if (!email.trim()) next.email = 'Enter your email address.'
    else if (!EMAIL_PATTERN.test(email.trim())) next.email = 'Enter a valid email address, like name@example.com.'
    if (!password) next.password = 'Enter your password.'
    return next
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    const next = validate()
    setFieldErrors(next)
    if (next.email) {
      emailRef.current?.focus()
      return
    }
    if (next.password) {
      passwordRef.current?.focus()
      return
    }

    setLoading(true)
    try {
      await fakeSignIn(email.trim(), password)
      setSignedIn(true)
    } catch (err) {
      setError(err.message)
      setPassword('')
      passwordRef.current?.focus()
    } finally {
      setLoading(false)
    }
  }

  if (signedIn) {
    return (
      <Box component="main" sx={styles.page}>
        <CssBaseline />
        <Paper elevation={3} sx={styles.card}>
          <Alert severity="success" role="status">
            Signed in as {email.trim()}.
          </Alert>
        </Paper>
      </Box>
    )
  }

  return (
    <Box component="main" sx={styles.page}>
      <CssBaseline />
      <Paper elevation={3} sx={styles.card}>
        <Typography component="h1" variant="h5" fontWeight={600} gutterBottom>
          Sign in
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          Welcome back. Enter your details to continue.
        </Typography>

        {/* Live region is always rendered so screen readers announce new errors */}
        <Box aria-live="assertive" aria-atomic="true">
          {error && (
            <Alert severity="error" id="signin-error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}
        </Box>

        <Box component="form" noValidate onSubmit={handleSubmit} aria-describedby={error ? 'signin-error' : undefined}>
          <Stack spacing={2}>
            <TextField
              id="email"
              label="Email"
              type="email"
              name="email"
              autoComplete="email"
              required
              fullWidth
              autoFocus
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
              label="Password"
              type={showPassword ? 'text' : 'password'}
              name="password"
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
                        aria-controls="password"
                        aria-pressed={showPassword}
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

            <Box sx={styles.row}>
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
              <Link href="#forgot-password" variant="body2" underline="always">
                Forgot password?
              </Link>
            </Box>

            <Button
              type="submit"
              variant="contained"
              size="large"
              fullWidth
              disabled={loading}
              startIcon={loading ? <CircularProgress size={18} color="inherit" aria-hidden="true" /> : null}
            >
              {loading ? 'Signing in…' : 'Sign in'}
            </Button>
          </Stack>
        </Box>
      </Paper>
    </Box>
  )
}
