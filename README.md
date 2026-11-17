# AI UI Accessibility Study

Study materials and results: accessibility of AI-generated React screens with a plain prompt, a component library, and an accessibility instruction.

One AI coding assistant (Claude Code) builds six common screens three ways, three runs each: with a plain prompt, with MUI (Material UI), and with a plain prompt plus an accessibility instruction. All 54 results are scanned with axe-core, and run1 of each screen and version is checked by keyboard.

## Contents

| Path | What it holds |
|---|---|
| `screens/` | The six screen descriptions, given to the AI word for word |
| `prompts/` | The three prompt versions. `{SCREEN}` is replaced by a screen description |
| `starter-plain/` | Minimal Vite + React app with no UI library. Used for `plain` and `accessible` |
| `starter-mui/` | The same app with MUI installed. Used for `mui` |
| `runs/<assistant>/<version>/<screen>/<run>/` | The generated `Screen.jsx` and the assistant's `run-log.json`. Never edited |
| `viewer/` | Renders one generated screen on its own |
| `scripts/scan.js` | Runs axe-core on every generated screen and writes `results/` |
| `results/` | Raw axe reports, `summary.csv`, `by-rule.csv`, `manual-checks.csv`, `environment.md` |

## How to repeat the study

### Setup

```sh
npm install
npx playwright install chromium
```

Study runs use a clean Claude Code profile, so no user configuration (global `CLAUDE.md`, agents, skills, plugins, hooks, MCP servers or memory) shapes the output. Set it up once in PowerShell:

```powershell
$env:CLAUDE_CONFIG_DIR = "<new empty folder>"
claude
```

In that session, sign in with `/login`, turn Auto-memory off in `/memory`, then `/exit`. `ANTHROPIC_API_KEY` must not be set. From the scratch location, `/context all` should list no memory files.

### One run

1. Create an empty scratch folder outside this repository.
2. Copy the starter into it without `node_modules`: `starter-plain` for `plain` and `accessible`, `starter-mui` for `mui`.
3. Build the prompt: take the prompt file and replace `{SCREEN}` with the screen description. Save it as `prompt.txt` one level above the scratch folder.
4. In the scratch folder, run Claude Code with the clean profile and one fixed model. PowerShell:

   ```powershell
   $env:CLAUDE_CONFIG_DIR = "<clean profile folder>"
   $env:DISABLE_AUTOUPDATER = "1"
   $env:ENABLE_CLAUDEAI_MCP_SERVERS = "false"
   $OutputEncoding = [Text.UTF8Encoding]::new($false)
   Get-Content ..\prompt.txt -Raw | claude -p --model <MODEL> --permission-mode acceptEdits --strict-mcp-config --disable-slash-commands --output-format json | Out-File -Encoding utf8 ..\run-log.json
   ```

   The prompt is piped in rather than passed as an argument, because Windows PowerShell 5.1 strips double quotes from arguments to native programs. `DISABLE_AUTOUPDATER` keeps the Claude Code version fixed for the whole study. `ENABLE_CLAUDEAI_MCP_SERVERS=false` blocks connectors attached to the claude.ai account.

5. Check that `src/Screen.jsx` exists and no other file changed.
6. Copy `src/Screen.jsx` and `../run-log.json` to `runs/claude/<version>/<screen>/<run>/`.
7. Delete the scratch folder.

`scripts/gen.js` does steps 1 to 7 with the same settings and checks, for a batch of runs: `npm run gen -- <screens> <runs> [versions]`, for example `npm run gen -- dialog,settings 1`. It reads the profile folder from `CLAUDE_CONFIG_DIR` (in `.env` or the shell), skips runs that already exist, and stops at the first failed check. The pilot runs were done by hand; later runs used this script.

Each run is a single prompt with no follow-up. Generated files are never edited, and no run is repeated because of how it looks. A run that produces no file or does not render moves to `runs/_failed/`, is noted in `results/environment.md`, and gets one replacement run.

### View one screen

```sh
npm run viewer
```

Open `http://localhost:5173/?run=claude/plain/login/run1`. The page has `lang="en"`, a fixed title and a bare root element, so the wrapper adds nothing to the score. A file that fails to render shows `RENDER-FAILED`.

### Scan

```sh
npm run scan
```

The scan starts the viewer itself, opens each run at 1280 x 800 in Chromium, and runs axe-core with the tags `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`. It rebuilds every result file from scratch, so it is safe to run again after each batch.

- `summary.csv`: one row per run. `rules_failed` counts distinct axe rules; `elements_failed` counts failing elements (the main number). The impact columns count failing elements by axe impact.
- `by-rule.csv`: failing elements grouped by version and axe rule.
- `environment.md`: the scan updates the axe-core and browser versions; the rest is filled by hand.

The scan covers each screen as it first appears. States that need interaction are covered by the keyboard check.

### Keyboard check

For run1 of every screen and version, record pass or fail in `results/manual-checks.csv`:

| # | Check |
|---|---|
| K1 | Can every control be reached with the Tab key? |
| K2 | Is the focused control always visible? |
| K3 | Does focus move in a sensible order? |
| K4 | Can every control be operated with the keyboard (Enter, Space, Escape, arrow keys)? |
| K5 | When an error, confirmation or dialog appears, does focus move to it or is it announced? |

## Limits

One assistant and one model on given dates. 54 files is a small sample. axe-core finds only part of WCAG problems, so zero axe failures does not prove a page accessible. One library (MUI) stands in for a design system.
