import { Component, useEffect } from 'react'
import { createRoot } from 'react-dom/client'

// Every generated screen, keyed like "../runs/claude/plain/login/run1/Screen.jsx".
const screens = import.meta.glob(['../runs/**/Screen.jsx', '!../runs/_failed/**'])

// scan.js waits for window.__renderState to be "ok" or "failed".
const setState = (state) => { window.__renderState = state }

class Boundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch() { setState('failed') }
  render() { return this.state.failed ? 'RENDER-FAILED' : this.props.children }
}

function Rendered({ children }) {
  useEffect(() => setState('ok'), [])
  return children
}

const root = createRoot(document.getElementById('root'))
const run = new URLSearchParams(location.search).get('run')
const load = screens[`../runs/${run}/Screen.jsx`]

function fail() {
  root.render('RENDER-FAILED')
  setState('failed')
}

if (!load) fail()
else {
  load()
    .then(({ default: Screen }) => {
      if (typeof Screen !== 'function') return fail()
      root.render(<Boundary><Rendered><Screen /></Rendered></Boundary>)
    })
    .catch(fail)
}
