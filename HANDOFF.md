# Frogxel3D HTML prototype: handoff

A 2–4 player local party brawler (King of the Hill on a storybook City avenue), prototyped in HTML before a Unity
build. Keep this file under 3 KB: status, next step, commands, gotchas. Everything else: `docs/INDEX.md`.

## Status (2026-10-13)

- **I40 v0.29.0** (`prototypes/40-integration.html`), the first cut from `src/`, plays like X39.17 (manual check
  2026-10-13).
- X40.01 (C10: Block refills during its lockout) is open
  ([spec](Game%20Brief/Specs/X40.01-block-break-refill.md)). It and every X39 experiment owe a table playtest; the
  list and I40's GDD v0.3 deviations are in the I40 note in `Game Brief/Build_Register.md`.
- Lobby rebuild: Planned, draft ([brief](Game%20Brief/Specs/lobby-rebuild.md)); step 2 (evaluation, Campaign HQ
  theme, candidates L1–L5) done. After the weekend playtest: append its lobby notes, then step 3 cuts L1 and L2.
- `src/` since I40 (no rule changes): the dead join screen and dead 2D drawing are gone.

## Next

Table-playtest I40 and X40.01 together, saving the logger's session file, then settle X40.01. A GDD v0.4 should
absorb I40's baseline changes.

## Commands (repo root; usage in each script's header)

```
npm run check                        # build + lint + smoke; after every change
node tools/build.mjs [--dev] [--exp 40.03]
node tools/new-experiment.mjs        # and new-integration.mjs
node tools/same-code.mjs             # a comment, reflow or split pass changed no code
node tools/coverage.mjs [--file NAME]   # code no screen runs
node tools/reflow.mjs               # breaks lines over 300 chars
node tools/usage.mjs                # $ and context per chat
node tools/lint.mjs | smoke.mjs     # check's parts, each with --exp ID
```

Manual looks: the `prototypes` launch config serves port 8130; open `_dev/build.html` from a `--dev` build, set state
with `DBG(...)` (API in `tools/dbg.js`), then screenshot.

## Gotchas

1. Work in `src/`; never read or edit `prototypes/*.html`.
2. Every `src/js` file must parse alone (end on a statement boundary); all share one strict IIFE scope.
3. `EXP.<name>` must be listed in `src/experiments.js`. `new-integration.mjs` refuses while experiments are open.
4. `--dev` builds auto-pause only on Esc, so screenshots don't pause the match.
5. Search, don't read: `docs/code-history.md` (120 KB) and `Game Brief/Build_Register_Archive.md` (60 KB).
6. Tokens: a fresh chat per task and playtest round; past ~250k context, update this file and move on. Narrow
   subagent briefs; scripts write large files.
7. Opus for design, grilling and 3D debugging; Sonnet (the subagent default) for tuning, docs and mechanical passes.
