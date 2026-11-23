import { useId, useState } from 'react'
import AppBar from '@mui/material/AppBar'
import Toolbar from '@mui/material/Toolbar'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import InputBase from '@mui/material/InputBase'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import ListItemIcon from '@mui/material/ListItemIcon'
import ListItemText from '@mui/material/ListItemText'
import Divider from '@mui/material/Divider'
import Avatar from '@mui/material/Avatar'
import Drawer from '@mui/material/Drawer'
import List from '@mui/material/List'
import ListItem from '@mui/material/ListItem'
import ListItemButton from '@mui/material/ListItemButton'
import Collapse from '@mui/material/Collapse'
import Typography from '@mui/material/Typography'
import Link from '@mui/material/Link'
import { alpha } from '@mui/material/styles'
import MenuIcon from '@mui/icons-material/Menu'
import CloseIcon from '@mui/icons-material/Close'
import SearchIcon from '@mui/icons-material/Search'
import ExpandMoreIcon from '@mui/icons-material/ExpandMore'
import ExpandLessIcon from '@mui/icons-material/ExpandLess'
import PersonIcon from '@mui/icons-material/Person'
import SettingsIcon from '@mui/icons-material/Settings'
import LogoutIcon from '@mui/icons-material/Logout'
import HubIcon from '@mui/icons-material/Hub'

const HEADER_BG = '#0d47a1'

const NAV_LINKS = [
  { label: 'Home', href: '#home', current: true },
  {
    label: 'Products',
    children: [
      { label: 'Analytics', href: '#products/analytics' },
      { label: 'Automation', href: '#products/automation' },
      { label: 'Integrations', href: '#products/integrations' },
    ],
  },
  { label: 'Pricing', href: '#pricing' },
  { label: 'About', href: '#about' },
]

const USER = { name: 'Alex Morgan', initials: 'AM' }

const focusRing = {
  '&:focus-visible': {
    outline: '3px solid #ffd54f',
    outlineOffset: '2px',
  },
}

const navButtonSx = {
  color: 'common.white',
  textTransform: 'none',
  fontSize: '1rem',
  fontWeight: 500,
  px: 1.5,
  borderRadius: 1,
  '&:hover': { bgcolor: alpha('#fff', 0.12) },
  '&[aria-current="page"]': {
    boxShadow: 'inset 0 -3px 0 #ffd54f',
    borderRadius: 0,
  },
  ...focusRing,
}

function Logo() {
  return (
    <Link
      href="#home"
      underline="none"
      color="inherit"
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1,
        mr: { xs: 1, md: 3 },
        borderRadius: 1,
        flexShrink: 0,
        ...focusRing,
      }}
    >
      <HubIcon aria-hidden="true" sx={{ fontSize: 32 }} />
      <Typography
        component="span"
        sx={{ fontWeight: 700, fontSize: '1.25rem', letterSpacing: '0.02em' }}
      >
        Nimbus
      </Typography>
      <Box component="span" sx={visuallyHidden}>
        {' '}home
      </Box>
    </Link>
  )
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
}

function DesktopNav() {
  const [anchorEl, setAnchorEl] = useState(null)
  const open = Boolean(anchorEl)
  const buttonId = useId()
  const menuId = useId()

  return (
    <Box
      component="nav"
      aria-label="Main"
      sx={{ display: { xs: 'none', md: 'block' } }}
    >
      <Box
        component="ul"
        sx={{ display: 'flex', alignItems: 'center', gap: 0.5, m: 0, p: 0, listStyle: 'none' }}
      >
        {NAV_LINKS.map((item) =>
          item.children ? (
            <li key={item.label}>
              <Button
                id={buttonId}
                aria-haspopup="true"
                aria-expanded={open ? 'true' : 'false'}
                aria-controls={open ? menuId : undefined}
                onClick={(e) => setAnchorEl(e.currentTarget)}
                endIcon={
                  <ExpandMoreIcon
                    aria-hidden="true"
                    sx={{
                      transition: 'transform 150ms',
                      transform: open ? 'rotate(180deg)' : 'none',
                    }}
                  />
                }
                sx={navButtonSx}
              >
                {item.label}
              </Button>
              <Menu
                id={menuId}
                anchorEl={anchorEl}
                open={open}
                onClose={() => setAnchorEl(null)}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
                transformOrigin={{ vertical: 'top', horizontal: 'left' }}
                slotProps={{ list: { 'aria-labelledby': buttonId } }}
              >
                {item.children.map((child) => (
                  <MenuItem
                    key={child.label}
                    component="a"
                    href={child.href}
                    onClick={() => setAnchorEl(null)}
                  >
                    {child.label}
                  </MenuItem>
                ))}
              </Menu>
            </li>
          ) : (
            <li key={item.label}>
              <Button
                href={item.href}
                aria-current={item.current ? 'page' : undefined}
                sx={navButtonSx}
              >
                {item.label}
              </Button>
            </li>
          ),
        )}
      </Box>
    </Box>
  )
}

function MobileNav() {
  const [open, setOpen] = useState(false)
  const [productsOpen, setProductsOpen] = useState(false)
  const drawerId = useId()
  const subListId = useId()
  const close = () => setOpen(false)

  return (
    <Box sx={{ display: { xs: 'flex', md: 'none' }, mr: 1 }}>
      <IconButton
        aria-label="Open navigation menu"
        aria-expanded={open ? 'true' : 'false'}
        aria-controls={open ? drawerId : undefined}
        onClick={() => setOpen(true)}
        sx={{ color: 'common.white', ...focusRing }}
      >
        <MenuIcon />
      </IconButton>
      <Drawer
        id={drawerId}
        anchor="left"
        open={open}
        onClose={close}
        slotProps={{ paper: { sx: { width: 280 } } }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            px: 2,
            py: 1,
            bgcolor: HEADER_BG,
            color: 'common.white',
          }}
        >
          <Typography component="h2" sx={{ fontWeight: 700, fontSize: '1.125rem' }}>
            Menu
          </Typography>
          <IconButton
            aria-label="Close navigation menu"
            onClick={close}
            sx={{ color: 'common.white', ...focusRing }}
          >
            <CloseIcon />
          </IconButton>
        </Box>
        <nav aria-label="Main">
          <List>
            {NAV_LINKS.map((item) =>
              item.children ? (
                <ListItem key={item.label} disablePadding sx={{ display: 'block' }}>
                  <ListItemButton
                    aria-expanded={productsOpen ? 'true' : 'false'}
                    aria-controls={subListId}
                    onClick={() => setProductsOpen((v) => !v)}
                  >
                    <ListItemText primary={item.label} />
                    {productsOpen ? (
                      <ExpandLessIcon aria-hidden="true" />
                    ) : (
                      <ExpandMoreIcon aria-hidden="true" />
                    )}
                  </ListItemButton>
                  <Collapse in={productsOpen} timeout="auto" unmountOnExit>
                    <List id={subListId} disablePadding>
                      {item.children.map((child) => (
                        <ListItem key={child.label} disablePadding>
                          <ListItemButton
                            component="a"
                            href={child.href}
                            onClick={close}
                            sx={{ pl: 4 }}
                          >
                            <ListItemText primary={child.label} />
                          </ListItemButton>
                        </ListItem>
                      ))}
                    </List>
                  </Collapse>
                </ListItem>
              ) : (
                <ListItem key={item.label} disablePadding>
                  <ListItemButton
                    component="a"
                    href={item.href}
                    aria-current={item.current ? 'page' : undefined}
                    selected={item.current}
                    onClick={close}
                  >
                    <ListItemText primary={item.label} />
                  </ListItemButton>
                </ListItem>
              ),
            )}
          </List>
        </nav>
      </Drawer>
    </Box>
  )
}

function SearchBox() {
  const inputId = useId()
  const [query, setQuery] = useState('')

  return (
    <Box
      component="form"
      role="search"
      onSubmit={(e) => e.preventDefault()}
      sx={{
        display: 'flex',
        alignItems: 'center',
        bgcolor: alpha('#fff', 0.15),
        border: '1px solid',
        borderColor: alpha('#fff', 0.5),
        borderRadius: 1,
        pl: 1.5,
        width: { xs: '100%', sm: 240, lg: 300 },
        maxWidth: { xs: 220, sm: 'none' },
        '&:hover': { bgcolor: alpha('#fff', 0.22) },
        '&:focus-within': {
          bgcolor: alpha('#fff', 0.22),
          outline: '3px solid #ffd54f',
          outlineOffset: '2px',
        },
      }}
    >
      <Box component="label" htmlFor={inputId} sx={visuallyHidden}>
        Search the site
      </Box>
      <InputBase
        id={inputId}
        type="search"
        placeholder="Search…"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        sx={{
          flex: 1,
          color: 'common.white',
          '& input': { py: 1 },
          '& input::placeholder': { color: alpha('#fff', 0.85), opacity: 1 },
        }}
      />
      <IconButton
        type="submit"
        aria-label="Submit search"
        sx={{ color: 'common.white', ...focusRing }}
      >
        <SearchIcon />
      </IconButton>
    </Box>
  )
}

function UserMenu() {
  const [anchorEl, setAnchorEl] = useState(null)
  const open = Boolean(anchorEl)
  const buttonId = useId()
  const menuId = useId()
  const close = () => setAnchorEl(null)

  return (
    <>
      <IconButton
        id={buttonId}
        aria-label={`Account menu for ${USER.name}`}
        aria-haspopup="true"
        aria-expanded={open ? 'true' : 'false'}
        aria-controls={open ? menuId : undefined}
        onClick={(e) => setAnchorEl(e.currentTarget)}
        sx={{ p: 0.5, ml: 1, flexShrink: 0, ...focusRing }}
      >
        <Avatar
          aria-hidden="true"
          sx={{ bgcolor: '#ffd54f', color: '#1a1a1a', width: 36, height: 36, fontWeight: 600 }}
        >
          {USER.initials}
        </Avatar>
      </IconButton>
      <Menu
        id={menuId}
        anchorEl={anchorEl}
        open={open}
        onClose={close}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{ list: { 'aria-labelledby': buttonId } }}
      >
        <MenuItem component="a" href="#profile" onClick={close}>
          <ListItemIcon>
            <PersonIcon fontSize="small" aria-hidden="true" />
          </ListItemIcon>
          <ListItemText>Profile</ListItemText>
        </MenuItem>
        <MenuItem component="a" href="#settings" onClick={close}>
          <ListItemIcon>
            <SettingsIcon fontSize="small" aria-hidden="true" />
          </ListItemIcon>
          <ListItemText>Settings</ListItemText>
        </MenuItem>
        <Divider />
        <MenuItem onClick={close}>
          <ListItemIcon>
            <LogoutIcon fontSize="small" aria-hidden="true" />
          </ListItemIcon>
          <ListItemText>Sign out</ListItemText>
        </MenuItem>
      </Menu>
    </>
  )
}

export default function Screen() {
  return (
    <AppBar
      component="header"
      position="static"
      elevation={2}
      sx={{ bgcolor: HEADER_BG, color: 'common.white' }}
    >
      <Toolbar sx={{ gap: 1, minHeight: { xs: 64 } }}>
        <MobileNav />
        <Logo />
        <DesktopNav />
        <Box sx={{ flexGrow: 1 }} />
        <SearchBox />
        <UserMenu />
      </Toolbar>
    </AppBar>
  )
}
