# Frogxel3D HTML prototype: handoff

**Branch `kungfu-combat`**: a Lugaru-style 1v1 kung fu combat experiment, cut from `main` at X42.06 (I42 v0.31.0).
Keep this file under 3 KB: status, next step, commands, gotchas. Everything else: `docs/INDEX.md`.

## Status (2026-10-16)

- Design agreed: [spec](Game%20Brief/Specs/kungfu-combat.md). It overrides LOCKED GDD v0.3 and AGENTS.md rules on
  this branch only (its Deviations table): jump, combos, dev dummy, 1v1 duel, framing camera, no Push, no Phase.
- Clips: 26 Mixamo FBX in untracked `assets/animations/`. Builds here are `K01-…html`, `K02-…`.
- `main` holds I42 and X42.01–06 (built, untested); the `lobby` branch is parked. See main's HANDOFF.

## Next

**S0** (fresh Opus chat): `tools/bake-anims.mjs` (`three` FBXLoader as a dev dependency) bakes the clips into
tracks in `src/`; the dev-only Anim Lab page; the retargeting check on jab, hook and roundhouse → go/no-go.
Then an S0 testing chat. Slices S0–S6 and the gate: the spec's Slices.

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
