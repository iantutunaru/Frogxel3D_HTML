# Frogxel3D HTML prototype: handoff

**Branch `kungfu-combat`**: a Lugaru-style 1v1 kung fu combat experiment, cut from `main` at X42.06 (I42 v0.31.0).
Keep this file under 3 KB: status, next step, commands, gotchas. Everything else: `docs/INDEX.md`.

## Status (2026-10-16)

- Design agreed: [spec](Game%20Brief/Specs/kungfu-combat.md). It overrides LOCKED GDD v0.3 and AGENTS.md rules on
  this branch only (its Deviations table): jump, combos, dev dummy, 1v1 duel, framing camera, no Push, no Phase.
- S0 done (K01, K02): **go** on the bake.
- **S1 done: `K03-duel-movement.html`** (test passed): the 1v1 duel (`DUEL` in core.js, `src/js/duel*.js`) replaces King of the
  Hill: walk, run, jump, crouch, crouch-walk, roll, framing camera, dojo yard, dev dummy, Settings › Duel
  ([S1 note](Game%20Brief/Specs/kungfu-combat.md#s1-build-note-k03-2026-10-16)). Old combat files stay as dead code.
- `main` holds I42 and X42.01–06 (built, untested); the `lobby` branch is parked. See main's HANDOFF.

## Next

**S2 build chat** (striking): the Attack string, hit spheres against hurt zones, procedural hit reactions, damage, KO
and rounds, a dummy that attacks on a rhythm, as K04; then its testing chat. Watch items: the spec's S0 test and S1 note.

## Commands (repo root; usage in each script's header)

```
npm run check                        # build + lint + smoke; after every change
node tools/build.mjs [--dev] [--exp 42.01] [--k K03-slug]
node tools/bake-anims.mjs           # FBX in assets/animations/ → src/js/anim-data-N.js
node tools/lab-shots.mjs [clips] [--mode limb]   # Anim Lab screenshots → prototypes/_dev/lab-shots/
node tools/same-code.mjs | coverage.mjs | reflow.mjs | usage.mjs | lint.mjs | smoke.mjs
```

Manual looks: the `prototypes` launch config serves port 8130; open `_dev/build.html` from a `--dev` build, set state
with `DBG(...)` (API in `tools/dbg.js`; `DBG.lab(clip, frame, o)` for the Lab), then screenshot.

## Gotchas

1. Work in `src/`; never read or edit `prototypes/*.html` or `src/js/anim-data-N.js` (rebake instead). New clip
   loops go in bake-anims.mjs's `LOOPS`.
2. Every `src/js` file must parse alone (end on a statement boundary); all share one strict IIFE scope.
3. `EXP.<name>` must be listed in `src/experiments.js`. K builds turn every open experiment on.
4. `--dev` builds auto-pause only on Esc. `npm run check`'s smoke turns every flag on (as K builds); a `--dev` build
   needs `--exp 42.01,…,42.06` for that. `DBG.start(1)` starts against the dummy.
5. `new-experiment.mjs` skips every `X<build>.NN` the register mentions: don't name future IDs there.
6. The browser pane at an emulated 1280×720 draws small; `tools/lab-shots.mjs` gives full-size Lab shots.
7. Search, don't read: `docs/code-history.md` (120 KB) and `Game Brief/Build_Register_Archive.md` (60 KB).
8. Tokens: a fresh chat per task and playtest round; past ~250k context, update this file and move on.
9. Opus for design, grilling and 3D debugging; Sonnet (the subagent default) for tuning, docs and mechanical passes.
