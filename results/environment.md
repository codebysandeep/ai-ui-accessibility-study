# Environment

## Study runs (filled by hand)

- Claude Code version: 2.1.296 (Claude Code)
- Model: claude-opus-5-5 (Claude Opus 5.5)
- Run setup: clean Claude Code profile (new empty `CLAUDE_CONFIG_DIR`, subscription sign-in, no user configuration, auto-memory off), auto-update off, claude.ai connectors off (`ENABLE_CLAUDEAI_MCP_SERVERS=false`), verified init: no MCP servers, no skills, no memory files, flags `-p --permission-mode acceptEdits --strict-mcp-config --disable-slash-commands --output-format json`, prompt piped on stdin, single shot
- Run dates: 2026-11-14 (pilot, 6 runs by hand); 2026-11-16 (run1 of contact-form, dialog, navigation, settings: 12 runs, 11 via `scripts/gen.js`); 2026-11-18 (run2 and run3 of all six screens: 36 runs via `scripts/gen.js`, no failures)
- Observed: in non-interactive mode `acceptEdits` blocks shell commands, so Claude cannot run builds or tests; it then writes the file without running it (for example claude/accessible/login/run1 tried `npx vite build`, logged in `permission_denials`)
- Hands-on checks (results/manual-checks.csv): keyboard and Windows Narrator on all 18 run1 pages, 2026-11-14 to 2026-11-17, Windows 11 Home 26H2 (OS build 26300.9818, the build before the 2026-11-18 update), Google Chrome 157
- Node.js: v22.17.0
- OS: Windows 11

## Failed runs

One line per run moved to `runs/_failed/`.

- 2026-11-14, claude/plain/login/run1: setup error. A copy-paste split the command, so Claude ran without `--strict-mcp-config`, `--disable-slash-commands` and `--output-format json` (skills were loaded, no run-log.json). Kept as `runs/_failed/claude/plain/login/run1-setup-error/`, not scanned. Discarded before any scan and replaced with one run using the correct command.
- 2026-11-16, claude/plain/contact-form/run1: not a failure. Run by `scripts/gen.js` during a test of the helper (correct profile, flags and checks), then deleted by mistake in the test clean-up. Restored: `Screen.jsx` byte for byte from the run's own session record (one Write, no edits), `run-log.json` from the captured output. Kept as the run1 result; not rerun.

## Scan (written by scripts/scan.js)

<!-- scan:start -->
- axe-core: 4.14.0
- Browser: Chromium 158.0.8127.18
- Last scan: 2026-11-23T11:17:01.920Z
- Runs scanned: 54
<!-- scan:end -->
