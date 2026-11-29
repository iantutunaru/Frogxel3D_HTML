# Frogxel3D HTML prototype

Profile: code

## Status

This is the project file the AI agents (Claude Code, Codex) read at the start of every chat; `CLAUDE.md` loads it
together with the author's shared rules, which live in a separate repo
([ai-agent-setup](https://github.com/iantutunaru/ai-agent-setup)).

The prototype was built from 13 Sep to 21 Oct 2026, then frozen when Frogxel was redesigned from scratch (GDD
v1.0, a private project, Frogxel Town Mayhem). Since 2026-11-29 the repo is a public portfolio piece: the latest
build (`prototypes/42-integration.html`, I42 v0.31.0) is playable on GitHub Pages (`site/`, deployed by
`.github/workflows/pages.yml`). No new gameplay is designed here; work here keeps the README, the landing page and
the docs correct.

## Reading old material

- `HANDOFF.md` says what is tagged and parked where; `docs/INDEX.md` lists every doc.
- The design history is `Game Brief/` (GDDs v0.1–v0.3, `Roadmap.md`, `Build_Register.md` and its archive,
  `Specs/`, `Playtests/`).
- The prototype's source is `src/` (map: `src/README.md`). `prototypes/*.html` are megabyte build outputs: search
  them with Grep or open them in Chrome, rather than reading them whole.
- Search, rather than read, `docs/code-history.md` (120 KB) and `Game Brief/Build_Register_Archive.md` (60 KB).

## Where things are

- `docs/decisions/`: decision logs, ids `FH-Qnn` (`process.md`: setup and workflow).
- **Game design:**
  - Vision: `Game Brief/Frogxel_GDD_v0.3.md` §2 (five design pillars); its design guardrail: a mechanic that
    deepens none of spacing, push, strike and defence reads, traffic or zone control waits
  - Rules: `Game Brief/Frogxel_GDD_v0.3.md` (LOCKED / PROTOTYPE DEFAULT / PLAYTEST labels); builds and
    experiments in `Game Brief/Build_Register.md` (closed at I42); measured results in `Game Brief/Playtests/`
  - Data: `DEFAULTS` in `src/js/core.js`; settings export and results JSON as in GDD v0.3 §14
  - Backlog: none yet (the Build Register took candidates until it closed at I42)
  - Playtests: `Game Brief/Playtests/`, template `_template.md`; watch-list none yet
  - Builds: `node tools/build.mjs` (writes `prototypes/_dev/build.html`); numbered builds are
    `prototypes/NN-integration.html`; second PC: none yet
  - Levers: `node tools/build.mjs --dev` adds `window.DBG` (`tools/dbg.js`: start, step, endRound, finish, pads,
    teleport, car, freeze)
  - Batch: none yet
  - Probe: none yet
  - Tests: `npm run check` (build, lint, smoke in headless Chrome via `tools/smoke.mjs`); scenario tests none yet
  - Fairness: none yet
  - Match length: none yet (a match is first to `roundWins` 2, GDD v0.3 §7)
  - Also: none yet
- **Guided sessions:** `docs/sessions.md` (notes for a round the user does; where the user tests: Chrome).
