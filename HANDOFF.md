# Frogxel3D HTML prototype: handoff

**Branch `kungfu-combat`**: a Lugaru-style 1v1 kung fu combat experiment, cut from `main` at X42.06 (I42 v0.31.0).
Keep this file under 3 KB: status, next step, commands, gotchas. Everything else: `docs/INDEX.md`.

## Status (2026-10-16)

- Design agreed: [spec](Game%20Brief/Specs/kungfu-combat.md). It overrides LOCKED GDD v0.3 and AGENTS.md rules on
  this branch only (its Deviations table): jump, combos, dev dummy, 1v1 duel, framing camera, no Push, no Phase.
- **S0 done: `K02-anim-lab-retarget.html`** (K01 plus the fixes from its test: real head turn, full spin, IK
  limbs, startup speed). The S0 test passed on K02: **go** on the bake, K02's defaults stand
  ([S0 test](Game%20Brief/Specs/kungfu-combat.md#s0-test-round-1-k01--k02-2026-10-16)).
- `main` holds I42 and X42.01–06 (built, untested); the `lobby` branch is parked. See main's HANDOFF.

## Next

**S1 build chat** (movement): 2.5D height, walk, run, jump, crouch, roll, the framing camera, the walled arena and an
idle dummy, as K03; then its testing chat. Scope: the spec's Slices and Design; watch items: its S0 test section.

## Commands (repo root; usage in each script's header)

```
npm run check                        # build + lint + smoke; after every change
node tools/build.mjs [--dev] [--exp 40.03] [--k K02-slug]
node tools/bake-anims.mjs           # FBX in assets/animations/ → src/js/anim-data-N.js
node tools/lab-shots.mjs [clips] [--mode limb]   # Anim Lab screenshots → prototypes/_dev/lab-shots/
node tools/same-code.mjs | coverage.mjs | reflow.mjs | usage.mjs | lint.mjs | smoke.mjs
```

Manual looks: the `prototypes` launch config serves port 8130; open `_dev/build.html` from a `--dev` build, set state
with `DBG(...)` (API in `tools/dbg.js`; `DBG.lab(clip, frame, o)` for the Lab), then screenshot.

## Gotchas

1. Work in `src/`; never read or edit `prototypes/*.html` or `src/js/anim-data-N.js` (rebake instead).
2. Every `src/js` file must parse alone (end on a statement boundary); all share one strict IIFE scope.
3. `EXP.<name>` must be listed in `src/experiments.js`. K builds turn every open experiment on.
4. `--dev` builds auto-pause only on Esc, so screenshots don't pause the match.
5. `new-experiment.mjs` skips every `X<build>.NN` the register mentions: don't name future IDs there.
6. The browser pane at an emulated 1280×720 draws small; `tools/lab-shots.mjs` gives full-size Lab shots.
7. Search, don't read: `docs/code-history.md` (120 KB) and `Game Brief/Build_Register_Archive.md` (60 KB).
8. Tokens: a fresh chat per task and playtest round; past ~250k context, update this file and move on.
9. Opus for design, grilling and 3D debugging; Sonnet (the subagent default) for tuning, docs and mechanical passes.
