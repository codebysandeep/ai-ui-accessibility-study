import { useMemo, useState } from 'react'
import {
  Alert,
  Avatar,
  Box,
  Button,
  Container,
  CssBaseline,
  Divider,
  FormControl,
  FormControlLabel,
  FormGroup,
  FormHelperText,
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
  Typography,
} from '@mui/material'
import { ThemeProvider, createTheme } from '@mui/material/styles'

const TEXT_SIZE_MIN = 12
const TEXT_SIZE_MAX = 20

const NOTIFICATION_OPTIONS = [
  {
    key: 'email',
    label: 'Email notifications',
    description: 'Get updates and summaries sent to your inbox.',
  },
  {
    key: 'push',
    label: 'Push notifications',
    description: 'Receive alerts on your devices.',
  },
  {
    key: 'sms',
    label: 'SMS notifications',
    description: 'Get text messages for important account activity.',
  },
  {
    key: 'weekly',
    label: 'Weekly digest',
    description: 'A summary of your activity every Monday.',
  },
]

const styles = {
  page: {
    minHeight: '100vh',
    py: { xs: 3, sm: 6 },
    bgcolor: 'background.default',
  },
  card: {
    overflow: 'hidden',
  },
  header: {
    px: { xs: 2, sm: 4 },
    pt: { xs: 2, sm: 3 },
  },
  tabs: {
    px: { xs: 1, sm: 3 },
    borderBottom: 1,
    borderColor: 'divider',
  },
  panel: {
    px: { xs: 2, sm: 4 },
    py: 3,
  },
  footer: {
    px: { xs: 2, sm: 4 },
    py: 2,
    display: 'flex',
    justifyContent: 'flex-end',
  },
  switchRow: {
    alignItems: 'flex-start',
    mx: 0,
    py: 1,
    justifyContent: 'space-between',
    width: '100%',
  },
  sliderBox: {
    px: 1,
    maxWidth: 420,
  },
}

function tabProps(index) {
  return {
    id: `settings-tab-${index}`,
    'aria-controls': `settings-tabpanel-${index}`,
  }
}

function TabPanel({ value, index, children }) {
  const active = value === index
  return (
    <Box
      role="tabpanel"
      id={`settings-tabpanel-${index}`}
      aria-labelledby={`settings-tab-${index}`}
      hidden={!active}
      sx={styles.panel}
    >
      {active && children}
    </Box>
  )
}

export default function Screen() {
  const [tab, setTab] = useState(0)
  const [profile, setProfile] = useState({
    name: 'Alex Morgan',
    email: 'alex.morgan@example.com',
    bio: '',
  })
  const [notifications, setNotifications] = useState({
    email: true,
    push: false,
    sms: false,
    weekly: true,
  })
  const [textSize, setTextSize] = useState(14)
  const [themeMode, setThemeMode] = useState('light')
  const [saved, setSaved] = useState(false)

  const theme = useMemo(
    () =>
      createTheme({
        palette: { mode: themeMode },
        typography: { fontSize: textSize },
      }),
    [themeMode, textSize],
  )

  const emailInvalid =
    profile.email.length > 0 && !/^\S+@\S+\.\S+$/.test(profile.email)

  const handleProfileChange = (field) => (event) => {
    setProfile((prev) => ({ ...prev, [field]: event.target.value }))
  }

  const handleNotificationChange = (key) => (event) => {
    setNotifications((prev) => ({ ...prev, [key]: event.target.checked }))
  }

  const handleSave = () => {
    setSaved(true)
  }

  const handleCloseSnackbar = (_event, reason) => {
    if (reason === 'clickaway') return
    setSaved(false)
  }

  const initials = profile.name
    .split(' ')
    .filter(Boolean)
    .map((part) => part[0].toUpperCase())
    .slice(0, 2)
    .join('')

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box component="main" sx={styles.page}>
        <Container maxWidth="md">
          <Paper elevation={2} sx={styles.card}>
            <Box sx={styles.header}>
              <Typography variant="h4" component="h1" gutterBottom>
                Settings
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Manage your profile, notifications and display preferences.
              </Typography>
            </Box>

            <Tabs
              value={tab}
              onChange={(_event, next) => setTab(next)}
              aria-label="Settings sections"
              variant="scrollable"
              allowScrollButtonsMobile
              sx={styles.tabs}
            >
              <Tab label="Profile" {...tabProps(0)} />
              <Tab label="Notifications" {...tabProps(1)} />
              <Tab label="Display" {...tabProps(2)} />
            </Tabs>

            <TabPanel value={tab} index={0}>
              <Typography variant="h6" component="h2" gutterBottom>
                Profile
              </Typography>
              <Stack spacing={3}>
                <Stack direction="row" spacing={2} alignItems="center">
                  <Avatar
                    sx={{ width: 56, height: 56, bgcolor: 'primary.main' }}
                    aria-hidden="true"
                  >
                    {initials || '?'}
                  </Avatar>
                  <Typography variant="body2" color="text.secondary">
                    Your initials are shown as your profile picture.
                  </Typography>
                </Stack>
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
                  error={emailInvalid}
                  helperText={
                    emailInvalid
                      ? 'Enter a valid email address, for example name@example.com.'
                      : ' '
                  }
                  fullWidth
                />
                <TextField
                  id="profile-bio"
                  label="Bio"
                  value={profile.bio}
                  onChange={handleProfileChange('bio')}
                  helperText="A short description about yourself (optional)."
                  multiline
                  minRows={3}
                  fullWidth
                />
              </Stack>
            </TabPanel>

            <TabPanel value={tab} index={1}>
              <FormControl component="fieldset" variant="standard" fullWidth>
                <FormLabel component="legend">
                  <Typography variant="h6" component="span" color="text.primary">
                    Notifications
                  </Typography>
                </FormLabel>
                <FormHelperText sx={{ mx: 0, mb: 1 }}>
                  Choose how you want to be notified.
                </FormHelperText>
                <FormGroup>
                  {NOTIFICATION_OPTIONS.map((option, i) => (
                    <Box key={option.key}>
                      {i > 0 && <Divider />}
                      <FormControlLabel
                        labelPlacement="start"
                        sx={styles.switchRow}
                        control={
                          <Switch
                            checked={notifications[option.key]}
                            onChange={handleNotificationChange(option.key)}
                            slotProps={{
                              input: {
                                'aria-describedby': `notif-${option.key}-desc`,
                              },
                            }}
                          />
                        }
                        label={
                          <Box>
                            <Typography variant="body1">{option.label}</Typography>
                            <Typography
                              id={`notif-${option.key}-desc`}
                              variant="body2"
                              color="text.secondary"
                            >
                              {option.description}
                            </Typography>
                          </Box>
                        }
                      />
                    </Box>
                  ))}
                </FormGroup>
              </FormControl>
            </TabPanel>

            <TabPanel value={tab} index={2}>
              <Typography variant="h6" component="h2" gutterBottom>
                Display
              </Typography>
              <Stack spacing={4}>
                <Box>
                  <Typography id="text-size-label" variant="subtitle1" gutterBottom>
                    Text size: {textSize}px
                  </Typography>
                  <Box sx={styles.sliderBox}>
                    <Slider
                      value={textSize}
                      onChange={(_event, value) => setTextSize(value)}
                      min={TEXT_SIZE_MIN}
                      max={TEXT_SIZE_MAX}
                      step={1}
                      marks={[
                        { value: TEXT_SIZE_MIN, label: 'Small' },
                        { value: 16, label: 'Medium' },
                        { value: TEXT_SIZE_MAX, label: 'Large' },
                      ]}
                      valueLabelDisplay="auto"
                      getAriaValueText={(value) => `${value} pixels`}
                      aria-labelledby="text-size-label"
                    />
                  </Box>
                  <Typography variant="body2" color="text.secondary">
                    Preview: this is how text will look at the selected size.
                  </Typography>
                </Box>

                <FormControl>
                  <FormLabel id="theme-label">Theme</FormLabel>
                  <RadioGroup
                    row
                    aria-labelledby="theme-label"
                    name="theme"
                    value={themeMode}
                    onChange={(event) => setThemeMode(event.target.value)}
                  >
                    <FormControlLabel value="light" control={<Radio />} label="Light" />
                    <FormControlLabel value="dark" control={<Radio />} label="Dark" />
                  </RadioGroup>
                </FormControl>
              </Stack>
            </TabPanel>

            <Divider />
            <Box sx={styles.footer}>
              <Button
                variant="contained"
                size="large"
                onClick={handleSave}
                disabled={emailInvalid}
              >
                Save changes
              </Button>
            </Box>
          </Paper>
        </Container>

        <Snackbar
          open={saved}
          autoHideDuration={6000}
          onClose={handleCloseSnackbar}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        >
          <Alert
            onClose={handleCloseSnackbar}
            severity="success"
            variant="filled"
            role="status"
            aria-live="polite"
            sx={{ width: '100%' }}
          >
            Your changes have been saved.
          </Alert>
        </Snackbar>
      </Box>
    </ThemeProvider>
  )
}
