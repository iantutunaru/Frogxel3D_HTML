# Frogxel3D HTML prototype: handoff

A 2–4 player local party brawler (King of the Hill on a storybook City avenue), prototyped in HTML before a Unity
build. Keep this file under 3 KB: status, next step, commands, gotchas. Everything else: `docs/INDEX.md`.

## Status (2026-10-13)

- **I41 v0.30.0** (`prototypes/41-integration.html`): I40 plus X40.01 (Block refills during its lockout),
  adopted without its table playtest. I40's GDD v0.3 deviations and owed playtests (I40 note in
  `Game Brief/Build_Register.md`) still apply, X40.01 added.
- Lobby rebuild ([brief](Game%20Brief/Specs/lobby-rebuild.md)), due before the weekend table playtest:
  [X41.01 Campaign HQ room](Game%20Brief/Specs/X41.01-hq-room.md) and
  [X41.02 status strip](Game%20Brief/Specs/X41.02-status-strip.md) are built, awaiting the designer check (X41.01 took the spec's fallback: the room replaces the world).

## Next

Designer check of X41.01 and X41.02 (try `--exp 41.01,41.02` in `_dev/` too), adopt both, cut I42, then cut and build L3
on I42 for the weekend. The brief's Step 3 has the timeline and fallbacks. A GDD v0.4 should absorb the baseline
changes.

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
