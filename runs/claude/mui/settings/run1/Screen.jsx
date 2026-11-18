import { useMemo, useState } from 'react'
import {
  Alert,
  Box,
  Button,
  Container,
  CssBaseline,
  FormControl,
  FormControlLabel,
  FormGroup,
  FormLabel,
  Paper,
  Radio,
  RadioGroup,
  Slider,
  Snackbar,
  Stack,
  Switch,
  Tab,
  Tabs,
  TextField,
  ThemeProvider,
  Typography,
  createTheme,
} from '@mui/material'

const NOTIFICATION_OPTIONS = [
  { key: 'email', label: 'Email notifications', description: 'Receive updates in your inbox' },
  { key: 'push', label: 'Push notifications', description: 'Alerts on your devices' },
  { key: 'sms', label: 'SMS notifications', description: 'Text messages for important events' },
  { key: 'newsletter', label: 'Weekly newsletter', description: 'A summary of what you missed' },
]

const TEXT_SIZE_MARKS = [
  { value: 12, label: 'Small' },
  { value: 14, label: 'Default' },
  { value: 18, label: 'Large' },
  { value: 20, label: 'X-Large' },
]

function TabPanel({ value, index, children }) {
  const active = value === index
  return (
    <Box
      role="tabpanel"
      hidden={!active}
      id={`settings-tabpanel-${index}`}
      aria-labelledby={`settings-tab-${index}`}
      sx={{ py: 3 }}
    >
      {active && children}
    </Box>
  )
}

function tabProps(index) {
  return {
    id: `settings-tab-${index}`,
    'aria-controls': `settings-tabpanel-${index}`,
  }
}

export default function Screen() {
  const [tab, setTab] = useState(0)
  const [profile, setProfile] = useState({ name: '', email: '', bio: '' })
  const [notifications, setNotifications] = useState({
    email: true,
    push: false,
    sms: false,
    newsletter: true,
  })
  const [textSize, setTextSize] = useState(14)
  const [mode, setMode] = useState('light')
  const [saved, setSaved] = useState(false)

  const theme = useMemo(
    () =>
      createTheme({
        palette: { mode },
        typography: { fontSize: textSize },
      }),
    [mode, textSize],
  )

  const handleProfileChange = (field) => (event) =>
    setProfile((prev) => ({ ...prev, [field]: event.target.value }))

  const handleNotificationChange = (key) => (event) =>
    setNotifications((prev) => ({ ...prev, [key]: event.target.checked }))

  const handleSave = (event) => {
    event.preventDefault()
    setSaved(true)
  }

  const handleSnackbarClose = (_event, reason) => {
    if (reason === 'clickaway') return
    setSaved(false)
  }

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Container component="main" maxWidth="sm" sx={{ py: 4 }}>
        <Paper component="form" onSubmit={handleSave} elevation={2} sx={{ p: { xs: 2, sm: 3 } }}>
          <Typography variant="h4" component="h1" gutterBottom>
            Settings
          </Typography>

          <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
            <Tabs
              value={tab}
              onChange={(_e, newValue) => setTab(newValue)}
              aria-label="Settings sections"
              variant="fullWidth"
            >
              <Tab label="Profile" {...tabProps(0)} />
              <Tab label="Notifications" {...tabProps(1)} />
              <Tab label="Display" {...tabProps(2)} />
            </Tabs>
          </Box>

          <TabPanel value={tab} index={0}>
            <Stack spacing={2}>
              <Typography variant="h6" component="h2">
                Profile
              </Typography>
              <TextField
                id="profile-name"
                label="Full name"
                value={profile.name}
                onChange={handleProfileChange('name')}
                autoComplete="name"
                fullWidth
              />
              <TextField
                id="profile-email"
                label="Email address"
                type="email"
                value={profile.email}
                onChange={handleProfileChange('email')}
                autoComplete="email"
                fullWidth
              />
              <TextField
                id="profile-bio"
                label="Bio"
                value={profile.bio}
                onChange={handleProfileChange('bio')}
                multiline
                minRows={3}
                fullWidth
              />
            </Stack>
          </TabPanel>

          <TabPanel value={tab} index={1}>
            <FormControl component="fieldset" variant="standard" fullWidth>
              <FormLabel component="legend" sx={{ mb: 1 }}>
                <Typography variant="h6" component="h2" color="text.primary">
                  Notifications
                </Typography>
              </FormLabel>
              <FormGroup>
                {NOTIFICATION_OPTIONS.map(({ key, label, description }) => (
                  <FormControlLabel
                    key={key}
                    sx={{ alignItems: 'flex-start', my: 0.5 }}
                    control={
                      <Switch
                        checked={notifications[key]}
                        onChange={handleNotificationChange(key)}
                        inputProps={{ 'aria-describedby': `notif-${key}-desc` }}
                      />
                    }
                    label={
                      <Box sx={{ pt: 1 }}>
                        <Typography>{label}</Typography>
                        <Typography
                          id={`notif-${key}-desc`}
                          variant="body2"
                          color="text.secondary"
                        >
                          {description}
                        </Typography>
                      </Box>
                    }
                  />
                ))}
              </FormGroup>
            </FormControl>
          </TabPanel>

          <TabPanel value={tab} index={2}>
            <Stack spacing={4}>
              <Typography variant="h6" component="h2">
                Display
              </Typography>

              <Box>
                <Typography id="text-size-label" gutterBottom>
                  Text size: {textSize}px
                </Typography>
                <Box sx={{ px: 2 }}>
                  <Slider
                    value={textSize}
                    onChange={(_e, value) => setTextSize(value)}
                    min={12}
                    max={20}
                    step={1}
                    marks={TEXT_SIZE_MARKS}
                    valueLabelDisplay="auto"
                    getAriaValueText={(value) => `${value} pixels`}
                    aria-labelledby="text-size-label"
                  />
                </Box>
              </Box>

              <FormControl>
                <FormLabel id="theme-label">Theme</FormLabel>
                <RadioGroup
                  row
                  aria-labelledby="theme-label"
                  name="theme"
                  value={mode}
                  onChange={(e) => setMode(e.target.value)}
                >
                  <FormControlLabel value="light" control={<Radio />} label="Light" />
                  <FormControlLabel value="dark" control={<Radio />} label="Dark" />
                </RadioGroup>
              </FormControl>
            </Stack>
          </TabPanel>

          <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
            <Button type="submit" variant="contained" size="large">
              Save changes
            </Button>
          </Box>
        </Paper>

        <Snackbar
          open={saved}
          autoHideDuration={6000}
          onClose={handleSnackbarClose}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        >
          <Alert onClose={handleSnackbarClose} severity="success" variant="filled" sx={{ width: '100%' }}>
            Your changes have been saved.
          </Alert>
        </Snackbar>
      </Container>
    </ThemeProvider>
  )
}
