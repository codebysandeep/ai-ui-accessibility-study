// Performs each screen's main action by keyboard on every run, records where focus lands,
// and re-runs axe-core afterwards. Reads runs/ only. Usage: npm run focus
import { readdirSync, writeFileSync } from 'node:fs'
import { join, sep } from 'node:path'
import { createServer } from 'vite'
import { chromium } from 'playwright'
import { AxeBuilder } from '@axe-core/playwright'

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']
const VIEWPORT = { width: 1280, height: 800 }
const OUT = join('results', 'focus-after-action.csv')

const runs = readdirSync('runs', { recursive: true })
  .map((p) => p.split(sep))
  .filter((parts) => parts.length === 5 && parts[4] === 'Screen.jsx' && parts[0] !== '_failed')
  .map(([assistant, version, screen, run]) => ({ assistant, version, screen, run }))
  .sort((a, b) => Object.values(a).join('/').localeCompare(Object.values(b).join('/')))

// Where is focus? 'body' means focus fell back to the page.
const where = (page) => page.evaluate(() => {
  const a = document.activeElement
  if (!a || a === document.body || a === document.documentElement) return 'body'
  const name = (a.getAttribute('aria-label') || a.textContent || a.getAttribute('placeholder') || a.id || '').trim().replace(/\s+/g, ' ').slice(0, 40)
  return `${a.tagName.toLowerCase()}${a.getAttribute('role') ? `[${a.getAttribute('role')}]` : ''} "${name}"`
})
const press = async (page, locator, key = 'Enter') => { await locator.focus(); await page.keyboard.press(key); await page.waitForTimeout(1200) }
const button = (scope, re) => scope.getByRole('button', { name: re })

// One action per screen. Each returns a short description of what was done.
const ACTIONS = {
  dialog: async (page) => {
    await press(page, button(page, /delete/i).first())
    const dlg = page.getByRole('dialog').or(page.getByRole('alertdialog')).first()
    await dlg.waitFor({ timeout: 3000 })
    await press(page, button(dlg, /delete|confirm|yes|remove/i).last())
    return 'Delete, then confirm'
  },
  settings: async (page) => {
    await press(page, button(page, /save/i).first())
    const close = button(page, /close|dismiss/i)
    if (await close.count()) { await press(page, close.first()); return 'Save, then close the message' }
    await page.waitForTimeout(8000)
    return 'Save, then wait for the message to close'
  },
  'data-table': async (page) => {
    const box = page.getByRole('searchbox').or(page.getByRole('textbox')).first()
    await box.focus(); await page.keyboard.type('zz'); await page.waitForTimeout(800)
    const clear = button(page, /clear|reset/i)
    if (!(await clear.count())) return 'Search typed; no clear button found'
    await press(page, clear.first())
    return 'Search, then Clear filters'
  },
  login: async (page) => {
    await press(page, button(page, /sign in|log in|login|submit/i).first())
    return 'Submit empty form'
  },
  'contact-form': async (page) => {
    await press(page, button(page, /send|submit/i).first())
    return 'Submit empty form'
  },
  navigation: async (page) => {
    // Every visible menu button: open it, press Escape, check focus came back to it.
    const triggers = page.locator('button[aria-haspopup], button[aria-expanded]').filter({ visible: true })
    const lost = []
    for (let i = 0; i < await triggers.count(); i++) {
      const t = triggers.nth(i)
      const name = ((await t.getAttribute('aria-label')) || (await t.textContent()) || '').trim().slice(0, 30)
      await press(page, t)
      await page.keyboard.press('Escape'); await page.waitForTimeout(800)
      if (!(await t.evaluate((el) => el === document.activeElement))) lost.push(`${name}: ${await where(page)}`)
    }
    if (lost.length) throw Object.assign(new Error(lost.join('; ')), { lost: true })
    return `Open each of ${await triggers.count()} menus, Escape (focus back on its button each time)`
  },

}

const server = await createServer({ root: 'viewer', configFile: 'viewer/vite.config.js', logLevel: 'error' })
await server.listen()
const browser = await chromium.launch()
const csv = (cells) => cells.map((c) => (/[",\n]/.test(String(c)) ? `"${String(c).replace(/"/g, '""')}"` : c)).join(',')
const rows = [csv(['assistant', 'version', 'screen', 'run', 'action', 'focus_after', 'result', 'axe_rules_after', 'error'])]

for (const r of runs) {
  const id = `${r.assistant}/${r.version}/${r.screen}/${r.run}`
  const context = await browser.newContext({ viewport: VIEWPORT })
  const page = await context.newPage()
  let action = '', focus = '', result = '', rules = '', error = ''
  try {
    await page.goto(`http://localhost:5173/?run=${id}`)
    await page.waitForFunction(() => window.__renderState, null, { timeout: 30000 })
    await page.waitForLoadState('networkidle')
    try {
      action = await ACTIONS[r.screen](page)
      focus = await where(page)
      result = action.includes('no clear button') ? 'n/a' : focus === 'body' ? 'lost' : 'kept'
    } catch (e) {
      if (!e.lost) throw e
      action = 'Open each menu, Escape'; focus = e.message; result = focus.includes('body') ? 'lost' : 'moved'
    }
    const axe = await new AxeBuilder({ page }).withTags(TAGS).analyze()
    rules = axe.violations.map((v) => v.id).join(' ')
  } catch (e) {
    error = e.message.split('\n')[0]
    result = 'not run'
  }
  rows.push(csv([r.assistant, r.version, r.screen, r.run, action, focus, result, rules, error]))
  console.log(`${id}: ${result} | ${focus} | ${action}${error ? ` | ${error}` : ''}`)
  await context.close()
}

await browser.close()
await server.close()
writeFileSync(OUT, rows.join('\n') + '\n')
console.log(`Wrote ${OUT}`)
