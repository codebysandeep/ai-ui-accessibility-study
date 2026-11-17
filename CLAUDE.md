# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this repository is

A small, repeatable research study: one AI coding assistant builds 6 React screens with 3 prompt versions (plain, mui, accessible), 3 runs each, giving 54 `Screen.jsx` files. Every file is scanned with axe-core and a sample is checked by keyboard. The code here (starters, viewer, scan script) is plumbing for the study, not a product.

`PLANNING.md` is the source of truth for every spec (screen texts, prompt texts, folder layout, CSV columns, run procedure). `TASKS.md` is the phase checklist. Read the relevant `PLANNING.md` section before building anything. Both files are gitignored and must never be committed.

Current state: Phase 1 plumbing is built (starters, viewer, scan). `runs/` is empty until the pilot.

## Architecture

```
screens/*.md       6 frozen screen descriptions (exact text in PLANNING.md section 4)
prompts/*.md       3 prompt versions, {SCREEN} placeholder (exact text in section 5)
starter-plain/     minimal Vite + React (JS) app, no UI library
starter-mui/       same app plus @mui/material, @emotion/react, @emotion/styled, @mui/icons-material
runs/<assistant>/<version>/<screen>/<run>/   Screen.jsx + run-log.json, AI output, never edited
runs/_failed/      runs that produced no file or did not render
viewer/            Vite app that renders one run: http://localhost:5173/?run=claude/plain/login/run1
scripts/scan.js    Playwright + @axe-core/playwright over every runs/**/Screen.jsx
results/           axe-raw/*.json, summary.csv, by-rule.csv, manual-checks.csv, environment.md
```

How the pieces connect:

- React and MUI are installed at the **repo root** `package.json`, so files under `runs/` can resolve their imports when the viewer loads them.
- The viewer wrapper must add nothing to the score: `<html lang="en">`, a fixed `<title>`, a bare root element, no headings, landmarks or styles. A file that fails to render shows the text `RENDER-FAILED`.
- `scan.js` is written once and then never changed. It discovers runs itself, opens each viewer URL at 1280 x 800, runs axe with tags `wcag2a, wcag2aa, wcag21a, wcag21aa, wcag22aa` only, and rebuilds all result files from scratch on each run. Raw report naming: `results/axe-raw/<assistant>__<version>__<screen>__<run>.json`.
- `summary.csv` columns: `assistant, version, screen, run, rendered, rules_failed, elements_failed, critical, serious, moderate, minor, rule_ids`. `by-rule.csv` columns: `version, rule_id, elements_failed`. `scan.js` also records axe-core and browser versions in `environment.md`.
- `manual-checks.csv` (filled by hand): `assistant, version, screen, run, K1, K2, K3, K4, K5, notes`.

## Rules that protect the study

- Never edit, reformat or lint anything under `runs/`. Never rerun a run because the output looks bad.
- Never change the text in `screens/` or `prompts/` once the pilot has started.
- Starters must contain no `src/Screen.jsx`, no `CLAUDE.md` or other AI instruction file, no accessibility lint plugin (for example `eslint-plugin-jsx-a11y`), and no README text about accessibility. `src/main.jsx` renders `<Screen />` from `./Screen.jsx`.
- There is no `starter-accessible`. The accessible version uses `starter-plain`.
- Study runs happen in a scratch folder (outside the repo; real path in PLANNING.md section 8), with the clean profile `CLAUDE_CONFIG_DIR=<profile folder>` (real path in PLANNING.md section 7), never inside the repo and never with the everyday profile. Normal Claude Code sessions are only for building the plumbing. The user runs every study run; Claude does not.
- `README.md` holds the method only (screens, prompts, run steps, scan settings, versions). No venue, deadline or schedule.
- Never commit `.env`, `PLANNING.md`, `TASKS.md` or `RUNBOOK.md` (run procedure and tracker). Keep the GitHub repository private until submission.
- No employer or client names or code anywhere.

## Commands

- `npm install` then `npx playwright install chromium` (one-time setup).
- `npm run viewer` starts the viewer on port 5173 (`viewer/vite.config.js`, `fs.allow` reaches `../runs`).
- `npm run scan` starts the viewer itself via the Vite API, scans all runs and rebuilds `results/`. The viewer signals render status through `window.__renderState` (`ok` or `failed`), which the scan waits on.
- `npm run gen -- <screens> <runs> [versions]` (`scripts/gen.js`) does the study runs in batches with the clean profile from `.env`. The user runs it; Claude never does. Never test it against the real `claude` command: it would make a real study run.
- To test the plumbing, drop a dummy at `runs/test/plain/login/run1/Screen.jsx`, run the scan, then delete it and the generated results.

One study run by hand (PowerShell, from the scratch folder with the starter copied in and `..\prompt.txt` built from the prompt plus screen text):

```powershell
$env:CLAUDE_CONFIG_DIR = "<profile folder>"
$env:DISABLE_AUTOUPDATER = "1"
$env:ENABLE_CLAUDEAI_MCP_SERVERS = "false"
$OutputEncoding = [Text.UTF8Encoding]::new($false)
Get-Content ..\prompt.txt -Raw | claude -p --model <MODEL> --permission-mode acceptEdits --strict-mcp-config --disable-slash-commands --output-format json | Out-File -Encoding utf8 ..\run-log.json
```

Pipe the prompt; never pass it as `-p (Get-Content ...)`, because Windows PowerShell 5.1 strips the double quotes in the screen texts. Then copy `src\Screen.jsx` and `..\run-log.json` into `runs\claude\<version>\<screen>\<run>\` and delete the scratch folder.
