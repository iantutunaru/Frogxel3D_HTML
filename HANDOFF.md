# Frogxel3D HTML prototype: handoff (frozen)

**Frozen on 2026-10-21.** Frogxel was redesigned from scratch as GDD v1.0, a slapstick saboteur errands race, and
its HTML vertical slice is built in the new repo **Frogxel Town Mayhem** (`..\FrogxelTownMayhem`). Start there;
nothing is built here any more. `main` holds the record copy of GDD v1.0 and the repo's frozen notes.

## This branch

**`kungfu-combat`**: the Lugaru-style 1v1 kung fu duel, cut from `main` at X42.06 (I42 v0.31.0) and frozen at K08
(tag `kungfu-K08-reference`, `prototypes/K08-duel-play.html`; K09 and S6 were never built). Its design and the GDD
v0.3 rules it overrode are in `Game Brief/Specs/kungfu-combat.md`; the source Mixamo FBX clips are
not in the repo (download them into the gitignored `assets/animations/` to re-bake). The planned rewrite of the duel, FrogxelDuel (`..\FrogxelDuel`), is frozen with docs only.

## Reading the old prototype

Open a `prototypes/*.html` file in Chrome to play it. `npm install` once, then `npm run check` (build, lint, smoke)
still works on `src/`; usage is in each `tools/` script's header. Search, rather than read, `docs/code-history.md`
(120 KB) and `Game Brief/Build_Register_Archive.md` (60 KB).
