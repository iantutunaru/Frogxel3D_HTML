# Frogxel3D HTML prototype: handoff

A 2–4 player local party brawler (King of the Hill on a storybook City avenue), prototyped in HTML to prove rules
before a Unity build. Keep this file short (2-3 KB): status, next step, commands, gotchas. Everything else:
`docs/INDEX.md`.

## Status (2026-10-13)

- **I40 v0.29.0** (`prototypes/40-integration.html`) is the current build: X39.17's game, the first cut from `src/`.
  It builds, lints and smokes clean, and the designer's manual check (2026-10-13) found it plays like X39.17.
- X40.01 (`40-experiment-01-block-break-refill.html`, C10: Block refills during its lockout) is open and owes its
  table playtest ([spec](Game%20Brief/Specs/X40.01-block-break-refill.md)). Every X39 table playtest is still owed;
  the list and I40's baseline changes from GDD v0.3 are in the I40 note in `Game Brief/Build_Register.md`.
- Lobby rebuild (Planned, draft): step 1 research done; step 2 evaluation follows the weekend playtest. Brief:
  [Specs/lobby-rebuild.md](Game%20Brief/Specs/lobby-rebuild.md).
- `src/` since I40, no rule changes (ship in the next numbered build): the dead legacy join screen with its Controls and
  Tips overlays is gone, and so is the dead 2D drawing of critters, vehicles, remains and menu debris.
- The workflow overhaul (`docs/workflow-overhaul.md`) is done (stage 5: X40.01 was its first feature chat).

## Next

A table playtest of I40 and X40.01 together (the X39 A/B list is in the I40 note; X40.01 flips its own setting),
saving the playtest logger's session file, then settle X40.01. A GDD v0.4 should absorb I40's baseline changes.

## Commands (from the repo root)

```
npm run check                      # build + lint + smoke; run after every change
node tools/build.mjs [--dev] [--exp 40.03[,40.05]] [--out FILE] [--check FILE] [--force]
node tools/lint.mjs [--exp ID]     # no-undef, no-redeclare, no-unreachable, reported as src/ file:line
node tools/smoke.mjs [--exp ID] [--headed]   # headless Chrome through window.DBG, about 15 s
node tools/new-experiment.mjs <slug> "<Title>" --tests "<what>" [--flag name]
node tools/new-integration.mjs --class Feature --summary "<text>"
node tools/same-code.mjs [REF] [--file PATH...]   # proves a comment, reflow or split pass changed no code
node tools/coverage.mjs [--file NAME]             # code no screen ever runs
node tools/reflow.mjs [--list]                    # breaks lines over 300 chars
node tools/usage.mjs [--since DATE] [--md]        # $ and context per chat
```

Manual looks: the `prototypes` launch config serves `prototypes/` on port 8130; open `_dev/build.html` from a
`--dev` build, set the state with `DBG(...)` through `javascript_tool` (API and freeze-frame tips in the header of
`tools/dbg.js`), then take the pane's `computer` screenshot.

## Gotchas

1. Work in `src/`; never read or edit `prototypes/*.html`.
2. Every `src/js` file must parse on its own: end each on a statement boundary. All files share one strict IIFE scope.
3. `EXP.<name>` must be a flag listed in `src/experiments.js`, or the build fails.
4. `new-experiment.mjs` needs an integration build in `src/`; `new-integration.mjs` refuses while experiments are open:
   settle each by hand first (`AGENTS.md`, Experiments).
5. Auto-pause is off in `--dev` builds except Esc, so screenshots don't pause the match.
6. Search, don't read, the history files: `docs/code-history.md` (old source comments, 120 KB) and
   `Game Brief/Build_Register_Archive.md` (60 KB).
7. The TypeScript LSP plugin needs `npm install -g typescript-language-server typescript`.
8. Tokens: start a fresh chat for each playtest round and each task; don't resume a long chat after a pause.
9. Tokens: past about 250k context, update this file and continue in a new chat.
10. Tokens: give a subagent a narrow brief and a short return format; prefer one subagent to many.
11. Tokens: let scripts write large files instead of writing them in full through the chat.
12. Model routing: Opus for design, grilling and 3D debugging; Sonnet for tuning, data edits, docs and mechanical
    passes. Subagents default to Sonnet (`.claude/settings.json`).
