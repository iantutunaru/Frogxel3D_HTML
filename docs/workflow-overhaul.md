# Workflow overhaul (agreed 2026-10-13)

**Status: stages 0 and 1 done; next is stage 2.** Until stage 4 writes `HANDOFF.md`, this file is the handoff: a new chat
for a stage reads this file, then only what the stage needs.

## Why

Since the game went 3D (X39.04, 2026-10-05), chats cost $13.3 on average, against $6.1 before
([baseline](token-baseline.md)). The causes:

- Every build is one hand-edited 1.09 MB HTML file (7,170 lines; 284 KB of it a hand-written WebGL2 renderer). Game
  logic, 2D drawing, 3D drawing, UI and settings are mixed together, and many lines are very long.
- Each experiment was a whole-file copy of the previous one (X39.04 to X39.17 chained, none settled).
- Long chats with many fix rounds: 31 of 44 3D-era chats went past 250k context.
- No tooling: no build, lint, smoke check or debug hook; every pass waited on a manual look.

This follows the Sparta STALKER overhaul (`E:\Documents\Claude\Sparta\stalker\docs\workflow-overhaul.md`), which
found the same thing: the cost was the workflow, not the platform.

## Decisions

The user decided each of these in the grilling session of 2026-10-13.

**Platform and scope**
1. **Stay in HTML.** No Unity port now. Revisit when M1 to M3 rules are proven, or when the backlog is mostly camera,
   animation and art questions.
2. **3D is the prototype's view** because it makes playtests read better. Camera and art direction stay Unity open
   questions that HTML only informs. Renderer and visual experiments are allowed only when they serve the readability
   of a rule or mechanic, not for visual polish alone. `Roadmap.md` and `AGENTS.md` are rewritten to match, replacing
   their "2D for now" lines.

**Code**

3. **I40 = X39.17.** `40-integration.html`, v0.29.0, class Feature. X39.04, X39.05 and X39.07 to X39.17 are marked
   Adopted → I40. X39.06 (the 2D trash-talk side branch) is Rejected as superseded by the 3D line. The register
   notes that X39.17 was approved as the base without the first-time-player table session its spec called for.
4. **Modular source, single-file output.** X39.17 is split into about 20 files under `src/` at function boundaries,
   with CSS and HTML markup in their own files. `tools/build.mjs` joins them in a fixed order inside the same IIFE.
   There are no ES modules and no code changes, so the first rebuild must be **byte-identical to X39.17**.
5. **Experiments are flags.** Each experiment is an entry in `src/experiments.js`, with its code behind that flag.
   `build.mjs --exp 40.03` writes `40-experiment-03-name.html` with the flag on, and flags can be combined. Adopting
   removes the flag and keeps the code; rejecting deletes the code. A sweeping rewrite (such as a new renderer) uses
   a git branch instead.
6. **Built HTML is still committed** in `prototypes/`, which keeps old builds preserved and shareable. Agents never
   read or edit `prototypes/*.html`; they work in `src/`.
7. **Cleanup passes** after the byte-identical split, each in its own commit and each checked by the smoke script:
   - move version-history comments (`X30` to `X39` references) into the docs, keeping only comments that explain why;
   - reflow lines longer than 300 chars (the results-table template, `fmtSetting`, the tally SVG, `DEFAULTS`);
   - set a source-file budget of about 40 KB, with a build warning when a file goes over;
   - retire the 2D world renderer and keep 2D only for HUD and UI overlays.
8. **Debug hook.** `build.mjs --dev` exposes `window.DBG` (state access, sim stepping, match start, spawn and teleport)
   and writes to a git-ignored `prototypes/_dev/`. Shared builds never contain it. It replaces the throwaway `_dbg`
   copy; carry over the tips in the agent memory note "prototype-debug-hook" (auto-pause, `resumeMatch`, fake pads,
   frame freezing, decal canvas crops).

**Tooling.** Dev-only tools; the built HTML stays dependency-free.

9. Node scripts in `tools/` with a dev-only `package.json` (`node_modules/` ignored by git):
   - `build.mjs`;
   - `lint` (ESLint on the bundle: `no-undef`, `no-redeclare`, `no-unreachable`);
   - `smoke.mjs` (puppeteer-core driving the installed Chrome);
   - `usage.mjs` (ccusage via npx, done in stage 0).

   Add a JS language-server plugin for Claude Code if one is available, with a `jsconfig.json` over `src/`.
10. **Smoke check** after every build. It loads the built HTML headlessly and fails on console errors. It joins 2
    players, steps a few simulated seconds of a match, reaches results, and runs the settings and results JSON round
    trips. Gameplay feel stays a manual check.
11. **Recipe scripts:** `tools/new-experiment.mjs` (flag entry, spec stub in `Game Brief/Specs/`, register row,
    build) and `tools/new-integration.mjs` (bumps `BUILD`, writes `NN-integration.html`, adds the register row).
    `settle.mjs` waits until a couple of experiments have been settled by hand. General rule: anything done by hand
    a second time becomes a script.

**Docs and process**

12. **Docs.**
    - `HANDOFF.md` (2-3 KB, repo root): current build, next step, commands, numbered gotchas.
    - `CLAUDE.md`/`AGENTS.md`: read `HANDOFF.md` first.
    - `docs/INDEX.md`: one line per doc with a "Read when" note.
    - `Build_Register.md`: keeps the version rules, Planned, open experiments and the last few integrations. The
      I01-I38 and X11-X38 history moves to `Build_Register_Archive.md`.
    - `docs/agents/domain.md`: points at the GDD instead of a missing `CONTEXT.md`.
13. **Chat habits** (as in Sparta STALKER, HANDOFF gotchas):
    - Start a fresh chat for each playtest round and each stage; don't resume a long chat after a pause.
    - Past about 250k context, write the handoff and continue in a new chat.
    - Give subagents a narrow brief and a short return format, and prefer one subagent over many.
    - Let scripts write large files, rather than writing them in full through the chat.
14. **Model routing.** Opus for design, grilling and 3D debugging; Sonnet for tuning, data edits, docs and mechanical
    passes (the user picks per chat). Project settings default subagents to Sonnet.

## Stages

Each stage runs in its own fresh chat and logs a row in [token-baseline.md](token-baseline.md).

| # | Stage | Done when | Status |
|---|---|---|---|
| 0 | Baseline (`tools/usage.mjs`, `docs/token-baseline.md`) and this doc | numbers logged | **done** 2026-10-13 |
| 1 | Split X39.17 into `src/`; `tools/build.mjs`; `.gitignore`; `package.json` | rebuilt X39.17 is byte-identical to `prototypes/39-experiment-17-bootcamp-lobby.html` | **done** 2026-10-13 |
| 2 | ESLint on the bundle; `smoke.mjs`; `--dev` with `window.DBG`; `src/experiments.js` and `--exp`; `new-experiment.mjs`, `new-integration.mjs`; subagent model setting; language-server plugin if available | lint and smoke pass on the X39.17 rebuild | next |
| 3 | Cleanup passes (decision 7), each its own commit with a smoke run; then write `prototypes/40-integration.html` once (`BUILD` I40 / 0.29.0) | I40 builds and smokes clean, and plays like X39.17 in a manual check | |
| 4 | Docs: `AGENTS.md` rewrite (3D, src/build rules, experiment model, allowed dev tooling, never read `prototypes/*.html`), `HANDOFF.md`, `docs/INDEX.md`, Roadmap scope, register split and the I40/X39 rows, `domain.md` | a fresh chat can start from `HANDOFF.md` alone | |
| 5 | First real feature chat on the new workflow; log its cost | row in the baseline compared with $13.3/chat | |

Until I40 exists, scratch builds go to the git-ignored `prototypes/_dev/`, so no numbered build is created early or
overwritten later (build numbers never change).

## Stage notes

- **Stage 0.** `usage.mjs` is a Node port of Sparta's `usage.py`, adding the `proto ~k` and `html w` columns.
- **Stage 1.** `src/` holds `page.html`, `style.css`, `settings.html` and 41 files in `src/js/`. `src/README.md` maps
  what each holds, and `JS_ORDER` in `tools/build.mjs` is the run order. The build checks that each JS file parses on
  its own (so every file ends on a statement boundary) and that the joined script parses. `--check FILE` compares the
  output byte for byte, and `node tools/build.mjs --check prototypes/39-experiment-17-bootcamp-lobby.html` passes.
  The stage 0 CRLF note was wrong: X39.17 is LF in the working copy (only some older prototypes are CRLF). The build
  normalises sources to LF and writes LF, so a CRLF checkout of `src/` gives the same bytes. The build refuses to
  overwrite an existing `prototypes/NN-*.html` without `--force`. Over the 40 KB budget, for stage 3: `style.css`
  (63 KB), `settings.html` (61 KB), `previews-defence.js` (44 KB), `menus.js` (40 KB).
