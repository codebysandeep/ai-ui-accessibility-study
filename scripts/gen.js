// Runs study runs one after another with the clean profile, following README "One run".
// Usage: npm run gen -- <screens> <runs> [versions]
//   e.g. npm run gen -- contact-form,dialog,navigation,settings 1
//        npm run gen -- login 2,3 plain,mui
// With no arguments it asks. Existing runs are skipped, never overwritten.
// Stops at the first run that fails a check and keeps the scratch folder for inspection.
import { readdirSync, readFileSync, writeFileSync, existsSync, rmSync, mkdirSync, cpSync, copyFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { homedir } from 'node:os'
import { spawnSync } from 'node:child_process'
import { createInterface } from 'node:readline/promises'

const MODEL = 'claude-opus-5-5'
const FLAGS = ['-p', '--model', MODEL, '--permission-mode', 'acceptEdits',
  '--strict-mcp-config', '--disable-slash-commands', '--output-format', 'json']
const SCRATCH = resolve('..', 'scratch')
const WORK = join(SCRATCH, 'ally-run')
const EXPECTED = ['index.html', 'package.json', 'src/Screen.jsx', 'src/main.jsx', 'vite.config.js']

const names = (dir) => readdirSync(dir).filter((f) => f.endsWith('.md')).map((f) => f.slice(0, -3))
const allScreens = names('screens')
const allVersions = ['plain', 'mui', 'accessible']

const profile = process.env.CLAUDE_CONFIG_DIR
if (!profile || resolve(profile) === resolve(homedir(), '.claude')) {
  console.error('Set CLAUDE_CONFIG_DIR to the clean study profile (in .env or the shell).')
  process.exit(1)
}

let [screenArg, runArg, versionArg] = process.argv.slice(2)
if (!screenArg || !runArg) {
  const rl = createInterface({ input: process.stdin, output: process.stdout })
  screenArg = await rl.question(`Screens (comma-separated, or "all") [${allScreens.join(', ')}]: `)
  runArg = await rl.question('Runs (comma-separated, 1 to 3): ')
  versionArg = await rl.question('Versions (Enter for plain,mui,accessible): ')
  rl.close()
}
const list = (s, all) => (!s || s.trim() === 'all' ? all : s.split(/[\s,]+/).filter(Boolean)) // PowerShell turns a,b into "a b"
const screens = list(screenArg, allScreens)
const runs = list(runArg, []).map((n) => `run${n.replace(/^run/, '')}`)
const versions = list(versionArg, allVersions)

const bad = [...screens.filter((s) => !allScreens.includes(s)), ...versions.filter((v) => !allVersions.includes(v)),
  ...runs.filter((r) => !['run1', 'run2', 'run3'].includes(r))]
if (bad.length || !runs.length) {
  console.error(`Unknown or missing: ${bad.join(', ') || 'runs'}`)
  process.exit(1)
}

const env = { ...process.env, CLAUDE_CONFIG_DIR: profile, DISABLE_AUTOUPDATER: '1', ENABLE_CLAUDEAI_MCP_SERVERS: 'false' }
delete env.ANTHROPIC_API_KEY

const listFiles = (dir, base = dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
  e.isDirectory() ? listFiles(join(dir, e.name), base) : [join(dir, e.name).slice(base.length + 1).replaceAll('\\', '/')])

const done = []
for (const screen of screens) {
  for (const run of runs) {
    for (const version of versions) {
      const id = `claude/${version}/${screen}/${run}`
      const dest = join('runs', 'claude', version, screen, run)
      if (existsSync(join(dest, 'Screen.jsx'))) { console.log(`${id}: already exists, skipped`); continue }

      // Steps 1-3: fresh scratch folder, starter copy, prompt text.
      const starter = version === 'mui' ? 'starter-mui' : 'starter-plain'
      rmSync(SCRATCH, { recursive: true, force: true })
      cpSync(starter, WORK, { recursive: true })
      const screenText = readFileSync(join('screens', `${screen}.md`), 'utf8').trim()
      const prompt = readFileSync(join('prompts', `${version}.md`), 'utf8').replace('{SCREEN}', screenText)
      writeFileSync(join(SCRATCH, 'prompt.txt'), prompt)

      // Step 4: one Claude Code run, prompt on stdin.
      process.stdout.write(`${id}: running... `)
      const started = Date.now()
      const res = spawnSync(`claude ${FLAGS.join(' ')}`, { cwd: WORK, env, input: prompt, encoding: 'utf8', shell: true, maxBuffer: 64 * 1024 * 1024 })
      writeFileSync(join(SCRATCH, 'run-log.json'), res.stdout ?? '')

      // Step 5: checks. Exactly the expected files, starter files unchanged, a successful log.
      const problems = []
      const files = listFiles(WORK).sort()
      if (files.join() !== EXPECTED.join()) problems.push(`files: ${files.join(', ')}`)
      for (const f of EXPECTED.filter((f) => f !== 'src/Screen.jsx' && existsSync(join(WORK, f)))) {
        if (readFileSync(join(WORK, f), 'utf8') !== readFileSync(join(starter, f), 'utf8')) problems.push(`changed: ${f}`)
      }
      let log = {}
      try { log = JSON.parse(res.stdout) } catch { problems.push(`no JSON log (exit ${res.status}) ${res.stderr ?? ''}`.trim()) }
      if (log.is_error) problems.push(`Claude reported an error: ${log.result ?? log.subtype}`)
      if (problems.length) {
        console.log('STOP')
        console.error(`Check failed for ${id}:\n  ${problems.join('\n  ')}\nScratch kept at ${SCRATCH}. Nothing copied.`)
        process.exit(1)
      }

      // Steps 6-7: copy into the repo, then delete the scratch folder.
      mkdirSync(dest, { recursive: true })
      copyFileSync(join(WORK, 'src', 'Screen.jsx'), join(dest, 'Screen.jsx'))
      copyFileSync(join(SCRATCH, 'run-log.json'), join(dest, 'run-log.json'))
      rmSync(SCRATCH, { recursive: true, force: true })
      console.log(`saved (${Math.round((Date.now() - started) / 1000)} s)`)
      done.push({ id, version, screen, run })
    }
  }
}

console.log(`\nDone. ${done.length} new run(s). Next: npm run scan, then the keyboard checks on run1 pages.`)
for (const r of done.filter((r) => r.run === 'run1')) {
  console.log(`\n${r.version} ${r.screen}: http://localhost:5173/?run=${r.id}\nK1 \nK2 \nK3 \nK4 \nK5 \nnotes: `)
}
