import { useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Container,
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
  Typography,
} from '@mui/material';

const styles = {
  page: { py: 4 },
  paper: { overflow: 'hidden' },
  header: { px: 3, pt: 3, pb: 1 },
  tabs: { borderBottom: 1, borderColor: 'divider', px: 1 },
  panel: { p: 3 },
  footer: {
    display: 'flex',
    justifyContent: 'flex-end',
    px: 3,
    pb: 3,
  },
};

const NOTIFICATION_OPTIONS = [
  { key: 'email', label: 'Email notifications', help: 'Receive updates by email.' },
  { key: 'push', label: 'Push notifications', help: 'Receive alerts on your device.' },
  { key: 'sms', label: 'SMS notifications', help: 'Receive text messages for important events.' },
  { key: 'newsletter', label: 'Weekly newsletter', help: 'Get a weekly summary of news and tips.' },
];

const TEXT_SIZE_MARKS = [
  { value: 12, label: 'Small' },
  { value: 16, label: 'Medium' },
  { value: 20, label: 'Large' },
  { value: 24, label: 'Extra large' },
];

function TabPanel({ value, index, children }) {
  const hidden = value !== index;
  return (
    <Box
      role="tabpanel"
      hidden={hidden}
      id={`settings-tabpanel-${index}`}
      aria-labelledby={`settings-tab-${index}`}
      sx={styles.panel}
    >
      {!hidden && children}
    </Box>
  );
}

function tabProps(index) {
  return {
    id: `settings-tab-${index}`,
    'aria-controls': `settings-tabpanel-${index}`,
  };
}

export default function Screen() {
  const [tab, setTab] = useState(0);
  const [profile, setProfile] = useState({ name: '', email: '', bio: '' });
  const [notifications, setNotifications] = useState({
    email: true,
    push: false,
    sms: false,
    newsletter: true,
  });
  const [textSize, setTextSize] = useState(16);
  const [theme, setTheme] = useState('light');
  const [saved, setSaved] = useState(false);

  const handleProfileChange = (field) => (event) =>
    setProfile((prev) => ({ ...prev, [field]: event.target.value }));

  const handleNotificationChange = (key) => (event) =>
    setNotifications((prev) => ({ ...prev, [key]: event.target.checked }));

  const handleSave = () => setSaved(true);

  const handleClose = (_event, reason) => {
    if (reason === 'clickaway') return;
    setSaved(false);
  };

  return (
    <Container component="main" maxWidth="sm" sx={styles.page}>
      <Paper elevation={2} sx={styles.paper}>
        <Box sx={styles.header}>
          <Typography variant="h5" component="h1">
            Settings
          </Typography>
        </Box>

        <Tabs
          value={tab}
          onChange={(_event, newValue) => setTab(newValue)}
          aria-label="Settings sections"
          variant="fullWidth"
          sx={styles.tabs}
        >
          <Tab label="Profile" {...tabProps(0)} />
          <Tab label="Notifications" {...tabProps(1)} />
          <Tab label="Display" {...tabProps(2)} />
        </Tabs>

        <TabPanel value={tab} index={0}>
          <Stack spacing={2}>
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
          <FormControl component="fieldset" variant="standard">
            <FormLabel component="legend">Choose which notifications you receive</FormLabel>
            <FormGroup>
              {NOTIFICATION_OPTIONS.map(({ key, label, help }) => (
                <Box key={key} sx={{ mt: 1.5 }}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={notifications[key]}
                        onChange={handleNotificationChange(key)}
                        inputProps={{ 'aria-describedby': `notif-${key}-help` }}
                      />
                    }
                    label={label}
                  />
                  <Typography
                    id={`notif-${key}-help`}
                    variant="body2"
                    color="text.secondary"
                    sx={{ ml: 6 }}
                  >
                    {help}
                  </Typography>
                </Box>
              ))}
            </FormGroup>
          </FormControl>
        </TabPanel>

        <TabPanel value={tab} index={2}>
          <Stack spacing={4}>
            <Box>
              <Typography id="text-size-label" gutterBottom>
                Text size
              </Typography>
              <Box sx={{ px: 2 }}>
                <Slider
                  value={textSize}
                  onChange={(_event, value) => setTextSize(value)}
                  min={12}
                  max={24}
                  step={1}
                  marks={TEXT_SIZE_MARKS}
                  valueLabelDisplay="auto"
                  getAriaValueText={(value) => `${value} pixels`}
                  aria-labelledby="text-size-label"
                />
              </Box>
              <Typography sx={{ fontSize: textSize, mt: 1 }} aria-live="polite">
                Preview text at {textSize}px
              </Typography>
            </Box>

            <FormControl>
              <FormLabel id="theme-label">Theme</FormLabel>
              <RadioGroup
                row
                aria-labelledby="theme-label"
                name="theme"
                value={theme}
                onChange={(event) => setTheme(event.target.value)}
              >
                <FormControlLabel value="light" control={<Radio />} label="Light" />
                <FormControlLabel value="dark" control={<Radio />} label="Dark" />
              </RadioGroup>
            </FormControl>
          </Stack>
        </TabPanel>

        <Box sx={styles.footer}>
          <Button variant="contained" onClick={handleSave}>
            Save changes
          </Button>
        </Box>
      </Paper>

      <Snackbar
        open={saved}
        autoHideDuration={6000}
        onClose={handleClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert onClose={handleClose} severity="success" variant="filled" role="status">
          Your changes have been saved.
        </Alert>
      </Snackbar>
    </Container>
  );
}
