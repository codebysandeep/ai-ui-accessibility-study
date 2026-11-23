import { useState } from 'react'
import AppBar from '@mui/material/AppBar'
import Toolbar from '@mui/material/Toolbar'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import Avatar from '@mui/material/Avatar'
import InputBase from '@mui/material/InputBase'
import Drawer from '@mui/material/Drawer'
import List from '@mui/material/List'
import ListItem from '@mui/material/ListItem'
import ListItemButton from '@mui/material/ListItemButton'
import ListItemText from '@mui/material/ListItemText'
import Collapse from '@mui/material/Collapse'
import Divider from '@mui/material/Divider'
import Typography from '@mui/material/Typography'
import Link from '@mui/material/Link'
import { alpha } from '@mui/material/styles'
import MenuIcon from '@mui/icons-material/Menu'
import CloseIcon from '@mui/icons-material/Close'
import SearchIcon from '@mui/icons-material/Search'
import ExpandMoreIcon from '@mui/icons-material/ExpandMore'
import ExpandLessIcon from '@mui/icons-material/ExpandLess'
import HexagonIcon from '@mui/icons-material/Hexagon'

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

const USER_LINKS = [
  { label: 'Profile', href: '#profile' },
  { label: 'Settings', href: '#settings' },
  { label: 'Sign out', href: '#sign-out' },
]

const CURRENT_PAGE = 'Home'

const focusRing = {
  '&:focus-visible': {
    outline: '3px solid #ffbf47',
    outlineOffset: 2,
  },
}

const visuallyHidden = {
  position: 'absolute',
  width: 1,
  height: 1,
  padding: 0,
  margin: -1,
  overflow: 'hidden',
  clip: 'rect(0 0 0 0)',
  whiteSpace: 'nowrap',
  border: 0,
}

function SearchBox({ id, fullWidth = false }) {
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
        borderColor: (theme) => alpha(theme.palette.common.white, 0.5),
        width: fullWidth ? '100%' : { sm: 200, lg: 260 },
        '&:hover': {
          bgcolor: (theme) => alpha(theme.palette.common.white, 0.25),
        },
        '&:focus-within': {
          outline: '3px solid #ffbf47',
          outlineOffset: 2,
        },
      }}
    >
      <Box component="label" htmlFor={id} sx={visuallyHidden}>
        Search the site
      </Box>
      <InputBase
        id={id}
        type="search"
        placeholder="Search…"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        sx={{ color: 'inherit', flex: 1, pl: 1.5 }}
        slotProps={{ input: { sx: { py: 1 } } }}
      />
      <IconButton
        type="submit"
        aria-label="Submit search"
        sx={{ color: 'inherit', ...focusRing }}
      >
        <SearchIcon />
      </IconButton>
    </Box>
  )
}

export default function Screen() {
  const [productsAnchor, setProductsAnchor] = useState(null)
  const [userAnchor, setUserAnchor] = useState(null)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [mobileProductsOpen, setMobileProductsOpen] = useState(false)

  const productsOpen = Boolean(productsAnchor)
  const userOpen = Boolean(userAnchor)

  const closeDrawer = () => {
    setDrawerOpen(false)
    setMobileProductsOpen(false)
  }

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
          color: 'primary.main',
          px: 2,
          py: 1,
          borderRadius: 1,
          fontWeight: 600,
          '&:focus': { top: 8 },
        }}
      >
        Skip to main content
      </Link>

      <AppBar component="header" position="sticky" sx={{ bgcolor: '#1a3a6b' }}>
        <Toolbar sx={{ gap: 2 }}>
          <IconButton
            edge="start"
            color="inherit"
            aria-label="Open navigation menu"
            aria-controls="mobile-navigation"
            aria-expanded={drawerOpen}
            onClick={() => setDrawerOpen(true)}
            sx={{ display: { xs: 'inline-flex', md: 'none' }, ...focusRing }}
          >
            <MenuIcon />
          </IconButton>

          <Link
            href="#home"
            color="inherit"
            underline="none"
            aria-label="Acme home"
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1,
              borderRadius: 1,
              ...focusRing,
            }}
          >
            <HexagonIcon aria-hidden="true" sx={{ fontSize: 32, color: '#ffbf47' }} />
            <Typography component="span" variant="h6" sx={{ fontWeight: 700 }}>
              Acme
            </Typography>
          </Link>

          <Box
            component="nav"
            aria-label="Main"
            sx={{ display: { xs: 'none', md: 'block' }, ml: 2 }}
          >
            <Box
              component="ul"
              sx={{ display: 'flex', gap: 0.5, listStyle: 'none', m: 0, p: 0 }}
            >
              {NAV_LINKS.map((item) =>
                item.children ? (
                  <li key={item.label}>
                    <Button
                      id="products-button"
                      color="inherit"
                      aria-haspopup="true"
                      aria-controls={productsOpen ? 'products-menu' : undefined}
                      aria-expanded={productsOpen}
                      endIcon={productsOpen ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                      onClick={(event) => setProductsAnchor(event.currentTarget)}
                      sx={{ textTransform: 'none', fontSize: '1rem', ...focusRing }}
                    >
                      {item.label}
                    </Button>
                    <Menu
                      id="products-menu"
                      anchorEl={productsAnchor}
                      open={productsOpen}
                      onClose={() => setProductsAnchor(null)}
                      slotProps={{ list: { 'aria-labelledby': 'products-button' } }}
                    >
                      {item.children.map((child) => (
                        <MenuItem
                          key={child.label}
                          component="a"
                          href={child.href}
                          onClick={() => setProductsAnchor(null)}
                        >
                          {child.label}
                        </MenuItem>
                      ))}
                    </Menu>
                  </li>
                ) : (
                  <li key={item.label}>
                    <Button
                      color="inherit"
                      href={item.href}
                      aria-current={item.label === CURRENT_PAGE ? 'page' : undefined}
                      sx={{
                        textTransform: 'none',
                        fontSize: '1rem',
                        ...(item.label === CURRENT_PAGE && {
                          textDecoration: 'underline',
                          textUnderlineOffset: 6,
                          textDecorationThickness: 2,
                        }),
                        ...focusRing,
                      }}
                    >
                      {item.label}
                    </Button>
                  </li>
                ),
              )}
            </Box>
          </Box>

          <Box sx={{ flexGrow: 1 }} />

          <Box sx={{ display: { xs: 'none', sm: 'block' } }}>
            <SearchBox id="header-search" />
          </Box>

          <IconButton
            id="user-menu-button"
            aria-label="Account menu for Jordan Lee"
            aria-haspopup="true"
            aria-controls={userOpen ? 'user-menu' : undefined}
            aria-expanded={userOpen}
            onClick={(event) => setUserAnchor(event.currentTarget)}
            sx={{ p: 0.5, ...focusRing }}
          >
            <Avatar alt="" sx={{ bgcolor: '#ffbf47', color: '#1a3a6b', fontWeight: 700 }}>
              JL
            </Avatar>
          </IconButton>
          <Menu
            id="user-menu"
            anchorEl={userAnchor}
            open={userOpen}
            onClose={() => setUserAnchor(null)}
            anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
            transformOrigin={{ vertical: 'top', horizontal: 'right' }}
            slotProps={{ list: { 'aria-labelledby': 'user-menu-button' } }}
          >
            {USER_LINKS.map((link) => (
              <MenuItem
                key={link.label}
                component="a"
                href={link.href}
                onClick={() => setUserAnchor(null)}
              >
                {link.label}
              </MenuItem>
            ))}
          </Menu>
        </Toolbar>
      </AppBar>

      <Drawer
        id="mobile-navigation"
        anchor="left"
        open={drawerOpen}
        onClose={closeDrawer}
        slotProps={{ paper: { sx: { width: 280 } } }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', px: 2, py: 1 }}>
          <Typography component="h2" variant="h6">
            Menu
          </Typography>
          <IconButton aria-label="Close navigation menu" onClick={closeDrawer}>
            <CloseIcon />
          </IconButton>
        </Box>
        <Divider />
        <Box sx={{ display: { xs: 'block', sm: 'none' }, p: 2, bgcolor: '#1a3a6b', color: 'common.white' }}>
          <SearchBox id="drawer-search" fullWidth />
        </Box>
        <Box component="nav" aria-label="Main">
          <List>
            {NAV_LINKS.map((item) =>
              item.children ? (
                <ListItem key={item.label} disablePadding sx={{ display: 'block' }}>
                  <ListItemButton
                    aria-expanded={mobileProductsOpen}
                    aria-controls="mobile-products-list"
                    onClick={() => setMobileProductsOpen((open) => !open)}
                  >
                    <ListItemText primary={item.label} />
                    {mobileProductsOpen ? (
                      <ExpandLessIcon aria-hidden="true" />
                    ) : (
                      <ExpandMoreIcon aria-hidden="true" />
                    )}
                  </ListItemButton>
                  <Collapse in={mobileProductsOpen} timeout="auto" unmountOnExit>
                    <List id="mobile-products-list" disablePadding>
                      {item.children.map((child) => (
                        <ListItem key={child.label} disablePadding>
                          <ListItemButton
                            component="a"
                            href={child.href}
                            onClick={closeDrawer}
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
                    onClick={closeDrawer}
                    selected={item.label === CURRENT_PAGE}
                    aria-current={item.label === CURRENT_PAGE ? 'page' : undefined}
                  >
                    <ListItemText primary={item.label} />
                  </ListItemButton>
                </ListItem>
              ),
            )}
          </List>
        </Box>
      </Drawer>

      <Box component="main" id="main-content" tabIndex={-1} sx={{ p: 3, outline: 'none' }}>
        <Typography component="h1" variant="h4">
          Welcome to Acme
        </Typography>
      </Box>
    </>
  )
}
