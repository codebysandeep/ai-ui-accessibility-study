// Scans every runs/<assistant>/<version>/<screen>/<run>/Screen.jsx with axe-core
// and rebuilds results/ from scratch. Usage: npm run scan
import { readdirSync, mkdirSync, rmSync, writeFileSync, readFileSync, existsSync } from 'node:fs'
import { join, sep } from 'node:path'
import { createServer } from 'vite'
import { chromium } from 'playwright'
import { AxeBuilder } from '@axe-core/playwright'

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']
const VIEWPORT = { width: 1280, height: 800 }
const IMPACTS = ['critical', 'serious', 'moderate', 'minor']
const RESULTS = 'results'
const RAW = join(RESULTS, 'axe-raw')
const ENV_FILE = join(RESULTS, 'environment.md')

// Find runs: runs/<assistant>/<version>/<screen>/<run>/Screen.jsx, skipping runs/_failed.
const runs = readdirSync('runs', { recursive: true })
  .map((p) => p.split(sep))
  .filter((parts) => parts.length === 5 && parts[4] === 'Screen.jsx' && parts[0] !== '_failed')
  .map(([assistant, version, screen, run]) => ({ assistant, version, screen, run }))
  .sort((a, b) => Object.values(a).join('/').localeCompare(Object.values(b).join('/')))

if (runs.length === 0) {
  console.log('No Screen.jsx files found under runs/.')
  process.exit(0)
}

rmSync(RAW, { recursive: true, force: true })
mkdirSync(RAW, { recursive: true })

const server = await createServer({ root: 'viewer', configFile: 'viewer/vite.config.js', logLevel: 'error' })
await server.listen()
const browser = await chromium.launch()

const csv = (cells) => cells.map((c) => (/[",\n]/.test(String(c)) ? `"${String(c).replace(/"/g, '""')}"` : c)).join(',')
const summary = [csv(['assistant', 'version', 'screen', 'run', 'rendered', 'rules_failed', 'elements_failed', ...IMPACTS, 'rule_ids'])]
const byRule = new Map() // "version|rule_id" -> elements_failed
let axeVersion = ''

for (const r of runs) {
  const id = `${r.assistant}/${r.version}/${r.screen}/${r.run}`
  const context = await browser.newContext({ viewport: VIEWPORT })
  const page = await context.newPage()
  await page.goto(`http://localhost:5173/?run=${id}`)
  await page.waitForFunction(() => window.__renderState, null, { timeout: 30000 }).catch(() => {})
  await page.waitForLoadState('networkidle')
  const rendered = (await page.evaluate(() => window.__renderState)) === 'ok'

  if (!rendered) {
    summary.push(csv([r.assistant, r.version, r.screen, r.run, 'no', '', '', '', '', '', '', '']))
    console.log(`${id}: RENDER-FAILED`)
    await context.close()
    continue
  }

  const result = await new AxeBuilder({ page }).withTags(TAGS).analyze()
  axeVersion = result.testEngine.version
  writeFileSync(join(RAW, `${r.assistant}__${r.version}__${r.screen}__${r.run}.json`), JSON.stringify(result, null, 2))

  const impacts = Object.fromEntries(IMPACTS.map((i) => [i, 0]))
  let elements = 0
  for (const v of result.violations) {
    elements += v.nodes.length
    impacts[v.impact] += v.nodes.length
    const key = `${r.version}|${v.id}`
    byRule.set(key, (byRule.get(key) ?? 0) + v.nodes.length)
  }
  summary.push(csv([r.assistant, r.version, r.screen, r.run, 'yes', result.violations.length, elements,
    ...IMPACTS.map((i) => impacts[i]), result.violations.map((v) => v.id).join(' ')]))
  console.log(`${id}: ${result.violations.length} rules, ${elements} elements`)
  await context.close()
}

const browserVersion = browser.version()
await browser.close()
await server.close()

writeFileSync(join(RESULTS, 'summary.csv'), summary.join('\n') + '\n')
const ruleRows = [...byRule].map(([k, n]) => [...k.split('|'), n]).sort((a, b) => a[0].localeCompare(b[0]) || b[2] - a[2])
writeFileSync(join(RESULTS, 'by-rule.csv'), [csv(['version', 'rule_id', 'elements_failed']), ...ruleRows.map(csv)].join('\n') + '\n')

// Rewrite only the scan section of environment.md; the rest is filled by hand.
const START = '<!-- scan:start -->'
const END = '<!-- scan:end -->'
const block = `${START}\n- axe-core: ${axeVersion || 'n/a'}\n- Browser: Chromium ${browserVersion}\n- Last scan: ${new Date().toISOString()}\n- Runs scanned: ${runs.length}\n${END}`
const env = existsSync(ENV_FILE) ? readFileSync(ENV_FILE, 'utf8') : `# Environment\n\n## Scan\n\n${START}\n${END}\n`
writeFileSync(ENV_FILE, env.replace(new RegExp(`${START}[\\s\\S]*${END}`), block))

console.log(`Done. ${runs.length} runs scanned. See results/.`)
