# Frogxel3D HTML prototype: handoff

A 2–4 player local party brawler (King of the Hill on a storybook City avenue), prototyped in HTML before a Unity
build. Keep this file under 3 KB: status, next step, commands, gotchas. Everything else: `docs/INDEX.md`.

## Status (2026-10-16)

- **I42 v0.31.0** (`prototypes/42-integration.html`): Play → character select → go again; the I42 note in
  `Game Brief/Build_Register.md` lists the GDD v0.3 deviations and owed playtests.
- **X42.01** ([spec](Game%20Brief/Specs/X42.01-mash-friendly-melee.md)): mash-friendly melee (attacks out of Block and
  Phase, input buffer, Snap mash-out, slower grab, lighter throws) and a Match rules panel on character select. Built,
  awaiting the table playtest. Evidence: [2026-10-16 playtests](Game%20Brief/Playtests/2026-10-16.md).
- **`lobby` branch**: the bootcamp and the lobby rebuild (X41.01, X41.02, parked on main), no deadline. It holds
  main up to I42 through an ours-merge, so a plain `git merge main` brings only later work; X42.01's character
  select changes will conflict there with the bootcamp.

## Next

Table playtest of X42.01 against its spec's settling test, then settle it (both halves may settle apart) and cut I43.
A GDD v0.4 should absorb the baseline changes.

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
5. `new-experiment.mjs` skips every `X<build>.NN` the register mentions: don't name future IDs there.
6. Search, don't read: `docs/code-history.md` (120 KB) and `Game Brief/Build_Register_Archive.md` (60 KB).
7. Tokens: a fresh chat per task and playtest round; past ~250k context, update this file and move on. Narrow
   subagent briefs; scripts write large files.
8. Opus for design, grilling and 3D debugging; Sonnet (the subagent default) for tuning, docs and mechanical passes.
