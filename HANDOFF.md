# Frogxel3D HTML prototype: handoff (frozen)

**Frozen on 2026-10-21.** Frogxel was redesigned from scratch as GDD v1.0 (`Game Brief/Frogxel_GDD_v1.0.md`), a
slapstick saboteur errands race, and its HTML vertical slice is built in the new repo **Frogxel Town Mayhem**
(`..\FrogxelTownMayhem`). Start there; nothing is built here any more.

## What is where

- **`main`**: I42 v0.31.0 (`prototypes/42-integration.html`) plus experiments X42.01–X42.06, built and never
  settled (their specs are in `Game Brief/Specs/`; X42.06's file has all six).
- **`kungfu-combat`**: the Lugaru-style 1v1 duel, frozen at K08 (tag `kungfu-K08-reference`,
  `prototypes/K08-duel-play.html`). Its spec is `Game Brief/Specs/kungfu-combat.md`.
- **`lobby`**: the bootcamp lobby and its rebuild (X41.01, X41.02), parked.
- **FrogxelDuel** (`..\FrogxelDuel`): a planned Vite + TS rewrite of the duel, frozen with docs only.

## Reading the old prototype

Open a `prototypes/*.html` file in Chrome to play it. `npm install` once, then `npm run check` (build, lint, smoke)
still works on `src/`; usage is in each `tools/` script's header.
