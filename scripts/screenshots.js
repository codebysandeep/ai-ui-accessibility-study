// Takes a full-page screenshot of every run, with the same viewer and viewport as scan.js.
// Pages with axe failures get a second shot with the failing elements outlined.
// Usage: npm run screenshots (after npm run scan). Rebuilds results/screenshots/ from scratch.
import { readdirSync, mkdirSync, rmSync, readFileSync, existsSync } from 'node:fs'
import { join, sep } from 'node:path'
import { createServer } from 'vite'
import { chromium } from 'playwright'

const VIEWPORT = { width: 1280, height: 800 }
const OUT = join('results', 'screenshots')

const runs = readdirSync('runs', { recursive: true })
  .map((p) => p.split(sep))
  .filter((parts) => parts.length === 5 && parts[4] === 'Screen.jsx' && parts[0] !== '_failed')
  .map(([assistant, version, screen, run]) => ({ assistant, version, screen, run }))
  .sort((a, b) => Object.values(a).join('/').localeCompare(Object.values(b).join('/')))

rmSync(OUT, { recursive: true, force: true })
mkdirSync(OUT, { recursive: true })

const server = await createServer({ root: 'viewer', configFile: 'viewer/vite.config.js', logLevel: 'error' })
await server.listen()
const browser = await chromium.launch()

for (const r of runs) {
  const id = `${r.assistant}/${r.version}/${r.screen}/${r.run}`
  const name = Object.values(r).join('__')
  const context = await browser.newContext({ viewport: VIEWPORT })
  const page = await context.newPage()
  await page.goto(`http://localhost:5173/?run=${id}`)
  await page.waitForFunction(() => window.__renderState, null, { timeout: 30000 }).catch(() => {})
  await page.waitForLoadState('networkidle')
  await page.screenshot({ path: join(OUT, `${name}.png`), fullPage: true })

  const raw = join('results', 'axe-raw', `${name}.json`)
  const targets = existsSync(raw)
    ? JSON.parse(readFileSync(raw, 'utf8')).violations.flatMap((v) => v.nodes.map((n) => n.target.at(-1)))
    : []
  if (targets.length) {
    await page.evaluate((sels) => sels.forEach((s) => document.querySelectorAll(s).forEach((el) => {
      el.style.outline = '3px solid #d0021b'
      el.style.outlineOffset = '2px'
    })), targets)
    await page.screenshot({ path: join(OUT, `${name}__axe.png`), fullPage: true })
  }
  console.log(`${id}: saved${targets.length ? ` (+ ${targets.length} axe element(s) outlined)` : ''}`)
  await context.close()
}

await browser.close()
await server.close()
console.log(`\nDone. ${runs.length} runs. See ${OUT}/.`)
