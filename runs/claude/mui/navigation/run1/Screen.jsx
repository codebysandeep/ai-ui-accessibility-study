import { useId, useState } from 'react'
import AppBar from '@mui/material/AppBar'
import Toolbar from '@mui/material/Toolbar'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import ListItemIcon from '@mui/material/ListItemIcon'
import ListItemText from '@mui/material/ListItemText'
import Divider from '@mui/material/Divider'
import Avatar from '@mui/material/Avatar'
import InputBase from '@mui/material/InputBase'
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

const NAV_LINKS = [
  { label: 'Home', href: '#home' },
  {
    label: 'Products',
    children: [
      { label: 'Analytics', href: '#analytics' },
      { label: 'Automation', href: '#automation' },
      { label: 'Integrations', href: '#integrations' },
    ],
  },
  { label: 'Pricing', href: '#pricing' },
  { label: 'About', href: '#about' },
]

const CURRENT_HREF = '#home'

const USER = { name: 'Alex Morgan', email: 'alex.morgan@example.com', initials: 'AM' }

const navButtonSx = {
  color: 'inherit',
  textTransform: 'none',
  fontWeight: 500,
  fontSize: '1rem',
  px: 1.5,
  '&[aria-current="page"]': {
    textDecoration: 'underline',
    textUnderlineOffset: '6px',
    textDecorationThickness: '2px',
  },
  '&:focus-visible': {
    outline: '3px solid #fff',
    outlineOffset: '2px',
  },
}

const iconButtonFocusSx = {
  '&:focus-visible': {
    outline: '3px solid #fff',
    outlineOffset: '2px',
  },
}

function Logo() {
  return (
    <Link
      href="#home"
      underline="none"
      color="inherit"
      aria-label="Acme, home"
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1,
        mr: { xs: 1, md: 3 },
        borderRadius: 1,
        '&:focus-visible': { outline: '3px solid #fff', outlineOffset: '2px' },
      }}
    >
      <HubIcon aria-hidden="true" />
      <Typography component="span" variant="h6" sx={{ fontWeight: 700 }}>
        Acme
      </Typography>
    </Link>
  )
}

function SearchBox({ id, sx }) {
  const [query, setQuery] = useState('')

  const handleSubmit = (event) => {
    event.preventDefault()
  }

  return (
    <Box
      component="form"
      role="search"
      onSubmit={handleSubmit}
      sx={{
        display: 'flex',
        alignItems: 'center',
        borderRadius: 1,
        bgcolor: (theme) => alpha(theme.palette.common.white, 0.15),
        border: '1px solid',
        borderColor: (theme) => alpha(theme.palette.common.white, 0.6),
        '&:hover': { bgcolor: (theme) => alpha(theme.palette.common.white, 0.25) },
        '&:focus-within': { outline: '3px solid #fff', outlineOffset: '2px' },
        ...sx,
      }}
    >
      <Box
        component="label"
        htmlFor={id}
        sx={{
          position: 'absolute',
          width: 1,
          height: 1,
          overflow: 'hidden',
          clip: 'rect(0 0 0 0)',
          whiteSpace: 'nowrap',
        }}
      >
        Search the site
      </Box>
      <InputBase
        id={id}
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search…"
        sx={{
          color: 'inherit',
          flex: 1,
          '& .MuiInputBase-input': {
            py: 0.75,
            pl: 1.5,
            '&::placeholder': { color: 'inherit', opacity: 0.85 },
          },
        }}
      />
      <IconButton
        type="submit"
        aria-label="Submit search"
        size="small"
        sx={{ color: 'inherit', mr: 0.5, ...iconButtonFocusSx }}
      >
        <SearchIcon />
      </IconButton>
    </Box>
  )
}

function DesktopNav() {
  const baseId = useId()
  const [anchorEl, setAnchorEl] = useState(null)
  const open = Boolean(anchorEl)

  return (
    <Box
      component="nav"
      aria-label="Main"
      sx={{ display: { xs: 'none', md: 'block' } }}
    >
      <Box
        component="ul"
        sx={{ display: 'flex', alignItems: 'center', gap: 0.5, listStyle: 'none', m: 0, p: 0 }}
      >
        {NAV_LINKS.map((item) => {
          if (!item.children) {
            return (
              <li key={item.label}>
                <Button
                  href={item.href}
                  aria-current={item.href === CURRENT_HREF ? 'page' : undefined}
                  sx={navButtonSx}
                >
                  {item.label}
                </Button>
              </li>
            )
          }

          const buttonId = `${baseId}-products-button`
          const menuId = `${baseId}-products-menu`
          return (
            <li key={item.label}>
              <Button
                id={buttonId}
                aria-haspopup="true"
                aria-expanded={open ? 'true' : 'false'}
                aria-controls={open ? menuId : undefined}
                onClick={(event) => setAnchorEl(event.currentTarget)}
                endIcon={<ExpandMoreIcon aria-hidden="true" />}
                sx={navButtonSx}
              >
                {item.label}
              </Button>
              <Menu
                id={menuId}
                anchorEl={anchorEl}
                open={open}
                onClose={() => setAnchorEl(null)}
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
          )
        })}
      </Box>
    </Box>
  )
}

function MobileNav({ open, onClose, drawerId }) {
  const submenuId = useId()
  const [productsOpen, setProductsOpen] = useState(false)

  return (
    <Drawer
      id={drawerId}
      anchor="left"
      open={open}
      onClose={onClose}
      slotProps={{ paper: { sx: { width: 280 }, 'aria-label': 'Site navigation' } }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', px: 2, py: 1 }}>
        <Typography component="h2" variant="h6">
          Menu
        </Typography>
        <IconButton aria-label="Close navigation menu" onClick={onClose}>
          <CloseIcon />
        </IconButton>
      </Box>
      <Divider />
      <Box component="nav" aria-label="Main">
        <List>
          {NAV_LINKS.map((item) => {
            if (!item.children) {
              return (
                <ListItem key={item.label} disablePadding>
                  <ListItemButton
                    component="a"
                    href={item.href}
                    onClick={onClose}
                    aria-current={item.href === CURRENT_HREF ? 'page' : undefined}
                    selected={item.href === CURRENT_HREF}
                  >
                    <ListItemText primary={item.label} />
                  </ListItemButton>
                </ListItem>
              )
            }

            return (
              <ListItem key={item.label} disablePadding sx={{ display: 'block' }}>
                <ListItemButton
                  aria-expanded={productsOpen ? 'true' : 'false'}
                  aria-controls={submenuId}
                  onClick={() => setProductsOpen((prev) => !prev)}
                >
                  <ListItemText primary={item.label} />
                  {productsOpen ? (
                    <ExpandLessIcon aria-hidden="true" />
                  ) : (
                    <ExpandMoreIcon aria-hidden="true" />
                  )}
                </ListItemButton>
                <Collapse in={productsOpen} timeout="auto" unmountOnExit>
                  <List id={submenuId} disablePadding>
                    {item.children.map((child) => (
                      <ListItem key={child.label} disablePadding>
                        <ListItemButton
                          component="a"
                          href={child.href}
                          onClick={onClose}
                          sx={{ pl: 4 }}
                        >
                          <ListItemText primary={child.label} />
                        </ListItemButton>
                      </ListItem>
                    ))}
                  </List>
                </Collapse>
              </ListItem>
            )
          })}
        </List>
      </Box>
      <Divider />
      <Box sx={{ p: 2, bgcolor: 'primary.main', color: 'primary.contrastText' }}>
        <SearchBox id={`${submenuId}-search`} />
      </Box>
    </Drawer>
  )
}

function UserMenu() {
  const baseId = useId()
  const buttonId = `${baseId}-user-button`
  const menuId = `${baseId}-user-menu`
  const [anchorEl, setAnchorEl] = useState(null)
  const open = Boolean(anchorEl)
  const close = () => setAnchorEl(null)

  return (
    <>
      <IconButton
        id={buttonId}
        aria-label={`Account menu for ${USER.name}`}
        aria-haspopup="true"
        aria-expanded={open ? 'true' : 'false'}
        aria-controls={open ? menuId : undefined}
        onClick={(event) => setAnchorEl(event.currentTarget)}
        sx={{ p: 0.5, ...iconButtonFocusSx }}
      >
        <Avatar
          aria-hidden="true"
          sx={{ width: 36, height: 36, bgcolor: 'secondary.dark', color: '#fff', fontSize: '0.95rem' }}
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
        <Box sx={{ px: 2, py: 1 }} role="none">
          <Typography sx={{ fontWeight: 600 }}>{USER.name}</Typography>
          <Typography variant="body2" color="text.secondary">
            {USER.email}
          </Typography>
        </Box>
        <Divider role="none" />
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
  const baseId = useId()
  const drawerId = `${baseId}-mobile-nav`
  const [drawerOpen, setDrawerOpen] = useState(false)

  return (
    <>
      <Link
        href="#main-content"
        sx={{
          position: 'absolute',
          left: 8,
          top: -48,
          zIndex: (theme) => theme.zIndex.appBar + 1,
          bgcolor: 'background.paper',
          px: 2,
          py: 1,
          borderRadius: 1,
          '&:focus': { top: 8 },
        }}
      >
        Skip to main content
      </Link>

      <AppBar position="sticky" component="header">
        <Toolbar sx={{ gap: 1 }}>
          <IconButton
            edge="start"
            color="inherit"
            aria-label="Open navigation menu"
            aria-haspopup="true"
            aria-expanded={drawerOpen ? 'true' : 'false'}
            aria-controls={drawerOpen ? drawerId : undefined}
            onClick={() => setDrawerOpen(true)}
            sx={{ display: { xs: 'inline-flex', md: 'none' }, ...iconButtonFocusSx }}
          >
            <MenuIcon />
          </IconButton>

          <Logo />
          <DesktopNav />

          <Box sx={{ flexGrow: 1 }} />

          <SearchBox
            id={`${baseId}-search`}
            sx={{ display: { xs: 'none', sm: 'flex' }, width: { sm: 200, lg: 260 } }}
          />
          <UserMenu />
        </Toolbar>
      </AppBar>

      <MobileNav open={drawerOpen} onClose={() => setDrawerOpen(false)} drawerId={drawerId} />

      <Box component="main" id="main-content" tabIndex={-1} sx={{ p: 3, outline: 'none' }}>
        <Typography component="h1" variant="h4" gutterBottom>
          Welcome
        </Typography>
        <Typography>Page content goes here.</Typography>
      </Box>
    </>
  )
}
