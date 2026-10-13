# Workflow overhaul (agreed 2026-10-13)

**Status: done (stages 0 to 5, 2026-10-13).** `HANDOFF.md`
is the handoff now; this file is the record of the overhaul's decisions and stages.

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
| 2 | ESLint on the bundle; `smoke.mjs`; `--dev` with `window.DBG`; `src/experiments.js` and `--exp`; `new-experiment.mjs`, `new-integration.mjs`; subagent model setting; language-server plugin if available | lint and smoke pass on the X39.17 rebuild | **done** 2026-10-13 |
| 3 | Cleanup passes (decision 7), each its own commit with a smoke run; then write `prototypes/40-integration.html` once (`BUILD` I40 / 0.29.0) | I40 builds and smokes clean, and plays like X39.17 in a manual check | **done** 2026-10-13; manual check passed |
| 4 | Docs: `AGENTS.md` rewrite (3D, src/build rules, experiment model, allowed dev tooling, never read `prototypes/*.html`), `HANDOFF.md`, `docs/INDEX.md`, Roadmap scope, register split and the I40/X39 rows, `domain.md` | a fresh chat can start from `HANDOFF.md` alone | **done** 2026-10-13 |
| 5 | First real feature chat on the new workflow; log its cost | row in the baseline compared with $13.3/chat | **done** 2026-10-13: X40.01 |

Scratch builds go to the git-ignored `prototypes/_dev/`; numbered builds are written once and never change. I40
(`prototypes/40-integration.html`) is the first build cut from `src/`.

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
- **Stage 2.** Commands (`npm run <name>` works too; `npm install` once for the dev tools):
  - `node tools/build.mjs [--dev] [--exp 40.03[,40.05]] [--out FILE] [--check FILE]`: `--dev` adds
    `tools/dbg.js` and writes only to `prototypes/_dev/`. A single `--exp` writes the experiment's numbered file
    (rewritten freely while it is open; integration files still need `--force`); combined flags go to `_dev/`.
    The build warns about source files over 40 KB.
  - `node tools/lint.mjs [--exp ID]`: ESLint `no-undef`, `no-redeclare` and `no-unreachable` on the `--dev`
    bundle, reported as `src/` file:line. X39.17 is clean.
  - `node tools/smoke.mjs [--exp ID] [--headed]`: headless Chrome through `window.DBG`: menu, build stamp,
    WebGL2, settings export/edit/import and the foreign-ID warning, bootcamp with 2 fake pads, 8 simulated seconds,
    every round to the awards, results JSON, rematch, main menu. Fails on any console error or uncaught exception.
    About 15 s. `npm run check` runs build, lint and smoke.
  - `window.DBG` (dev builds only; API in the header of `tools/dbg.js`): `DBG('code')`, `state`, `start`, `step`,
    `endRound`, `finish`, `pads`/`press`, `teleport`, `car`, `freeze`/`thaw`. Auto-pause is off except Esc.
  - `node tools/new-experiment.mjs <slug> "<Title>" --tests "<what>" [--flag name]`: next `X<build>.NN`, flag
    entry in `src/experiments.js`, spec stub in `Game Brief/Specs/`, Planned and Experiments register rows, build.
    It refuses until `src/` is an integration build (I40).
  - `node tools/new-integration.mjs --class Feature --summary "<text>"`: next `NN-integration.html`, version bump
    by class, restamps `BUILD` (core.js), `<title>` and `buildTag` (page.html) and `PROTOTYPE_FILE` (match.js),
    builds, adds the register row. It refuses while experiments are open. Stage 3 uses it for I40, which also fixes
    two stale X39.17 labels: the pause menu's `buildTag` says X39.09 and `PROTOTYPE_FILE` says X39.16.
  - `src/experiments.js` is empty, so the build emits no `EXP` constant and stays byte-identical to X39.17. With
    entries, the script starts with `const EXP=Object.freeze({flag:false,...})`, the build fails on an `EXP.<name>`
    not in the list, and an `--exp` build restamps the ID as `X40.03` (version `0.29.0+X40.03`).
  - `.claude/settings.json` sets `CLAUDE_CODE_SUBAGENT_MODEL=sonnet`. `jsconfig.json` covers `src/js` and
    `tools/dbg.js` as one script scope. It also enables `typescript-lsp@claude-plugins-official`, which needs
    `npm install -g typescript-language-server typescript`. There is no `claude` on PATH here; the desktop app's
    copy is `%APPDATA%\Claude\claude-code\<version>\<hash>\claude.exe`, so run `plugin install` with that.
  - All the recipes were tried in a scratch copy of the repo (I40 cut, two experiments, combined flags, typo guard,
    lint and smoke with `--exp`), not in this repo.
- **Stage 3.** Five commits, each checked with build, lint and smoke:
  1. *Retire 2D.* WebGL2 (the world and the UI context) is required; without it the page shows a note and does not
     start. The `is3D()` fallbacks and what only they reached are gone (2D backdrop, street, buildings, menu town,
     2D busts, 2D comic art and iris). 2D canvas code remains for the HUD, overlays, the 3D floor's decal texture,
     tips icons and settings previews. Found with `node tools/coverage.mjs` (V8 block coverage over every screen,
     mapped to `src/`; `--file NAME` lists uncovered spans) plus a no-unused-vars pass to catch orphans.
  2. *Comments.* Version history (X39.10, pass 13, I39) is out of the comments; the old comments are in
     `docs/code-history.md` (120 KB: search it, don't read it). Two Sonnet subagents did the rewrite by file group.
  3. *Reflow.* `node tools/reflow.mjs` broke 498 lines over 300 chars (`--list` shows what is left). 21 lines stay
     long: each is one string literal (mode descriptions, debug readouts).
  4. *Budget.* `style.css`, `settings.html` and `previews-defence.js` split into `style-match.css`,
     `style-flow.css`, `settings-rules.html`, `settings-view.html` and `phase.js`. The budget warning covers every
     `src/*.html` and `src/*.css`; no file is over 40 KB.
  5. *I40* (v0.29.0) cut with `new-integration.mjs`, which also fixed the stale pause-menu tag and `PROTOTYPE_FILE`.
     The bundle went from 1068 KB to 1035 KB.

  `node tools/same-code.mjs [REF]` proved passes 2 to 4 changed no code: it builds `src/` at REF and compares the
  script's syntax tree, normalized CSS and markup; `--file PATH...` checks single files (so parallel agents can each
  check their own). New dev dependency: `espree` (already installed under eslint). For stage 4: the X39.04–X39.17
  register rows still need "Adopted → I40" (X39.06 Rejected) by hand; `AGENTS.md` should list `coverage`,
  `same-code` and `reflow` with the other tools, and `docs/INDEX.md` should point at `docs/code-history.md`.
- **Stage 4.** `AGENTS.md` is rewritten (3D view, `src/` and build rules, flags as experiments, dev tooling, verification
  by `npm run check`) and drops the overhaul override. `HANDOFF.md` and `docs/INDEX.md` are new; `domain.md` points at
  the GDD and Roadmap. The register went from 68 KB to 10 KB: I01–I38, every experiment X11.01–X39.17 and candidates
  C1–C9 moved to `Game Brief/Build_Register_Archive.md`, beyond the decision's X11–X38, because the X39 line is settled
  in I40. The live register keeps the rules, I39–I40, Planned (only C10) and an empty Experiments table (the recipe
  scripts append to its header), plus a new **Archiving** rule. X39.01–X39.03 are also Adopted → I40, since X39.04
  descends from them (decision 3 named X39.04 onward). The I40 note lists the baseline changes from GDD v0.3 and
  the table playtests each X39 experiment still owes. X39 specs moved to `Specs/shipped/` (X39.06 `dropped`). The
  Roadmap's scope, current position, open questions 6–8, next step and depth table describe I40. GDD v0.3 still says
  2D (§1 View LOCKED for HTML, §17); a GDD v0.4 is left to the designers.
- **Stage 5.** X40.01 (C10, Block refills during its lockout): two grilling rounds, `new-experiment.mjs`, about 20 lines
  of flagged code across eight `src/` files (rule, setting, stat, two preview timelines), `npm run check` plus an
  `--exp` lint and smoke, and one `window.DBG` pass (meter trace with the toggle on and off, the guard icon drawn
  mid-lockout). The recipe's Planned row was dropped with C10's draft, since the experiment row and spec replace it.
  No subagents; the code was found with grep and read in excerpts.
