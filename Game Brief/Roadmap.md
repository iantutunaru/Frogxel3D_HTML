# Frogxel Prototype Roadmap

Where the HTML prototype stands on the way to **Prototype 1.0**, the build handed to Unity as the game's working specification.

- **Design authority:** `Frogxel_GDD_v0.3.md` says what the game is.
- **Build history:** `Build_Register.md` says what each build contains.
- **Evidence:** `Playtests/` holds the session logs.
- **This document** says what must be proven next and how close each milestone is.

**Current position (2026-10-13):** M1 Core Combat, in progress. The latest integration is I40 (v0.29.0): the whole
X39 line (3D view, Trash Talk, critter redesign, candidates C1–C9, readability passes, grab modes, playtest logger,
bootcamp lobby) promoted without its table playtests. No experiments are open. I40's baseline changes from GDD v0.3,
and the table playtests each X39 experiment still owes, are in its note in `Build_Register.md`. The X39.07 playtest of
2026-10-07 with outside players scored 2.6, which fails the gate ([log](Playtests/2026-10-07.md)); C1–C9 came from it.

## Purpose and scope

The final game is built in Unity. The HTML prototype proves **rules, feel, depth, and balance** with 2–4 local players, seen through one fixed, shared 3D camera over a 2D simulation. The 3D view (adopted 2026-10-13) is there because playtests read better in it. When M6 closes, the prototype becomes v1.0.0 and is frozen as the reference build.

Not proven here (see [Unity open questions](#unity-open-questions)):
- the final camera and art direction
- online play
- bots
- cosmetics and progression

Experiments in these areas never gate a milestone. Renderer and visual experiments are allowed only when they serve the readability of a rule or mechanic. The storybook town and cute-gore look is a PROTOTYPE DEFAULT that makes playtests read and feel like a finished game; it feeds the Unity art-direction question and is not itself proven here.

## Milestones

Each milestone locks a layer before the next one is built on top of it. A milestone closes when its exit criteria pass the [playtest gate](#playtest-gate).

| # | Milestone | Proves | Status |
| --- | --- | --- | --- |
| M1 | Core Combat | Movement, Push, melee, health, defensive loadout, and traffic and edge interaction feel are locked | **In progress** |
| M2 | Modes | At least 3 modes are fun with the M1 combat set | Not started |
| M3 | Arenas | At least 4 arenas with distinct hazard identities | Not started |
| M4 | Variation layer | Choices that change how rounds play (power-ups and/or loadouts) | Not started; PLAYTEST |
| M5 | Match setup | Rules, toggles, score targets, teams, handicap | Not started |
| M6 | Unity handoff | Frozen v1.0.0 build, final GDD, tuning tables, Unity open questions answered or assigned | Not started |

### M1 Core Combat

Tested in **King of the Hill** on the City avenue. M2 re-checks combat in every new mode.

**Exit criteria**
- Push, melee (Light, Heavy, Grab/Throw), the defensive loadout, health, and the traffic and edge interactions pass the playtest gate in 2 sessions, at least 1 of them with players from outside the team.
- Every M1 rule in GDD v0.3 is LOCKED or explicitly deferred.
- A tuning baseline is stamped into the integration build's defaults.

**Decisions so far**

| Question | Decision | Date | Evidence |
| --- | --- | --- | --- |
| Keep Dash? | **Cut.** I38 removes it and its settings | 2026-10-04 | Designer decision; Dash was off by default in I37 |
| Defensive verb | **Loadout:** each player picks Block+Parry or Phase (hold) on the join card | 2026-10-04 | X37.05; X37.01 and X36.01 rejected |
| Charged Push | **Keep:** 2 charges, hold to charge | 2026-10-04 | In I37 since X36.I09 |
| Player size | **2** (`playerSize`) | 2026-10-04 | [Tuning baseline](Playtests/2026-10-04-tuning-baseline.md) |
| Can hazards be interacted with? | **Yes:** parrying destroys vehicles | 2026-10-04 | X37.06 |
| Zone fill time | **20 s**, PROTOTYPE DEFAULT | 2026-10-04 | Designer decision |
| Avenue median | **Removed** (`medianWidth: 0`) | 2026-10-04 | Tuning baseline; reverses X36.I06 |
| Push lunge | **300 u over 0.25 s** | 2026-10-04 | Tuning baseline |
| Mash-friendly defence | **Keep:** mash-tolerant parry, Phase safe exit and entry minimum, defence cues | 2026-10-06 | X38.01, in I39; answers the 2026-10-04 casual-player complaint |
| Health and melee | **Keep:** 100 HP pool, Light and Heavy strikes, shared stamina. Reverses the LOCKED "no health; contact is lethal", Pillar 2 "one offensive verb" and the non-goal "no health-bar combat" | 2026-10-06 | X38.06, in I39; [I39 sign-off](Playtests/2026-10-06.md) |
| Grab and throw | **Back:** grab, drag, throw, mash break and counter. Reverses the I35 removal and "players can't hurt each other directly" | 2026-10-06 | X38.06, in I39 |
| Out-of-bounds death | **Keep:** soft side edges; 3 s past the line kills | 2026-10-06 | X38.11, in I39 |
| Phase pad button | **R1**, like Block | 2026-10-06 | X38.08, in I39 |

**Open questions**
1. Is the loadout pair balanced? Watch pick rates and win rates per loadout across sessions.
2. Should car parry include trucks (`carParryTrucks`)?
3. Round structure: 20 s fill with respawns, or shorter one-life rounds? This decides how a variation layer pays off (see [depth targets](#depth-targets)).
4. Do the moveset and the loadouts still read clearly at 4 players with avatars at size 2?
5. Does every verb earn its button? Check per-verb use in the Combat stats; Light and Heavy are the likeliest pair to merge.
   - Evidence from the [2026-10-07 playtest](Playtests/2026-10-07.md):
     - Players complained of too many buttons.
     - Light went unused.
     - Grab felt useless.
     - Block and Phase felt unnecessary.
     - Push was the favourite verb, used as a dash to escape, cover distance and start fights.
   - C6 (simple controls: Light and Heavy on one tap/hold button, Grab twice to throw) and C5 (shield vs cars) are in I40, untested at the table.
6. Health and damage scale: I40's 200 HP with Heavy 50 (`damageTune` C3), or I39's 100 HP?
7. Traffic pattern: I40's waves, or steady, random or I39's Classic (`trafficMode`)?
8. Car hits: I40's stagger with traffic grace, or I39's fling (Classic)?
9. Does melee pull fights off the zone?
10. Side edges: Soft or Wall? (X38.11's A/B, `sideEdges`)
11. **Readability at 4 players.**
    - Four players fighting in the centre are hard to read ("the centre is hell"; Readability scored 2 on 2026-10-07).
    - Expected to be affected by C4 (median centre), C6 (simple controls), C1 or C2 (guard meter) and C8 (indicator language), all in I40.
12. **Parrying against several attackers.**
    - A parry can't be timed against three Heavies at once (Skill expression scored 1–2 on 2026-10-07).
    - Expected to be affected by the same candidates as question 11, and by C3 (damage retune).

**Evidence on health (2026-10-07).** The classic push-only mode, where one car touch kills, was too punishing for casual players and caused them to drop the game. This supports the 2026-10-06 "Health and melee: Keep" decision.

**Next step.**
- A table playtest of I40 that flips the X39 A/B settings between matches (the list is in the I40 note), saving the
  playtest logger's session file. It answers questions 4–8, 11 and 12.
- X40.01 (C10, Block refills during its lockout) is open: play it in the same session, flipping "Block refills while
  Broken" between matches ([spec](Specs/X40.01-block-break-refill.md)).
- A GDD v0.4 that absorbs I40's baseline changes.

### M2 Modes

- King of the Hill stays.
- Prize Runner (parked in GDD v0.3) comes back here, rebuilt on M1 combat.
- A third mode is still to be chosen. Candidates: elimination (last frog standing), a team mode, or a carry-and-hold mode like Boomerang Fu's Golden Boomerang.

### M3 Arenas

- Each arena gets one clear hazard identity.
- The City avenue is arena 1.
- X36.I02 Compact Plaza is revisited here.
- The world list in GDD v0.1 §10 (Dungeon, City, Ancient Empire, Nightclub) is the candidate pool.

### M4 Variation layer

**PLAYTEST.** Power-ups are not confirmed. This milestone delivers *meaningful choices that change how a round plays*, through power-ups, ability loadouts, or both. The M1 loadout (Block+Parry or Phase) already counts toward it.

### M5 Match setup

Match options a host can set:
- win target
- scoring rule
- per-option toggles (pickups, loadouts)
- teams
- one handicap option

### M6 Unity handoff

- Freeze v1.0.0.
- Final GDD with every rule LOCKED or deferred to Unity.
- Exported tuning tables (settings JSON).
- Answer or assign each Unity open question.

## Depth targets

Benchmark: Boomerang Fu (Cranky Watermelon, 2020).
- At launch: 3 verbs (throw, melee, dash), 12 power-ups that stack up to 3 per player and persist across rounds, 30+ arenas, 3 modes.
- Today: about 14–16 power-ups, about 57 arenas, 4 modes, and a deep options menu.
- Rounds are about 10–15 s with one life each.

Most of its depth comes from **short rounds multiplied by power-ups that stack**, not from the verbs.

The HTML prototype has to prove the *depth*. Unity then builds the *volume*.

| Axis | HTML Prototype 1.0 | Unity launch | Now (I40) |
| --- | --- | --- | --- |
| Core verbs | ≤ 5 locked, each earning its button | Same | 5 buttons: Push/Dash, Light/Heavy (tap/hold), Grab (Snap throw), Block+Parry or Phase, Taunt |
| Variation layer | ≥ 8 meaningful options with combination rules; ≥ 3 tested combinations | 12–16 | 2 loadouts |
| Modes | ≥ 3 | 4+ | 1 (King of the Hill) |
| Arenas | ≥ 4, each with a different hazard identity | 30+ | 1 (City avenue, storybook look, 3D) |
| Match setup | Win target, scoring rule, per-option toggles, teams, one handicap | Plus assists and map select | Win target, round time limit |

The variation-layer row counts power-ups and loadouts together, because power-ups are unconfirmed (see M4).

## Playtest gate

A milestone, mechanic, or experiment counts as **proven** when it meets both conditions:
- it averages **≥ 4 / 5** on the rubric across **2 sessions**
- at least **1** of those sessions includes players from outside the team

| Rubric item | Question |
| --- | --- |
| Fun | Did people enjoy it? |
| Readability | Could everyone tell what happened and why? |
| Skill expression | Did better play visibly win more? |
| Another round | Did people want to play again immediately? |

**Supporting evidence.** Use stats from the results JSON (Shared, King of the Hill, Push, Block & Parry, Phase, Combat, Grapple, Bounds, Death & Respawn, City) to check for dominant strategies. A warning sign is one loadout or tactic winning more than 60% of rounds across sessions.

Log every session in `Playtests/YYYY-MM-DD.md` using `Playtests/_template.md`, with the exported results JSON saved alongside.

## Unity open questions

These are recorded here and never gate an HTML milestone.

| Question | Source |
| --- | --- |
| Camera: fixed top-down, slight isometric, or 3D follow? | GDD v0.1 §1 view; X36.I03, X36.I10, X38.04, X39.04 (fixed 3D camera, in I40) |
| Art direction for frogs and avatars | X36.I05, X37.03, X38.07 (storybook cute-gore, in I39), X39.04 and X39.07 (in I40) |
| Online play | Boomerang Fu was criticised for lacking it |
| Bots | Out of scope for the HTML prototype |
| Cosmetics and progression | Out of scope for the HTML prototype |
| Player counts above 4 | Boomerang Fu supports 6 |
| Combat model: party brawler, or a Lugaru-style physical fighter (animation-driven strikes that connect, reversals, ragdoll knockdowns)? | `kungfu-combat` branch ([spec](Specs/kungfu-combat.md)), 2026-10-16; keep-or-bin gate after its slice S4 |

## History

Earlier direction changes, newest first. Details are in `Build_Register.md`.

| Build | Change |
| --- | --- |
| I40 (v0.29.0) | 2D view → fixed 3D camera; source split into `src/` with a build. The X39 line promoted untested at the table |
| I39 (v0.28.0) | No-health shove game → health-and-melee brawl on the zone; storybook cute-gore look; out-of-bounds edges. GDD v0.3 |
| I34 (v0.23.0) | Prize-runner → King of the Hill. Prize-running is parked as a future M2 mode |
| I32 (v0.21.0) | Water and bollards era ends; open plaza with cars as the only hazard |
| I15 (v0.10.0) | Dungeon → City |
| I10 (v0.7.0) | Power-ups removed |
| I01 (v0.1.0) | First build from GDD v0.1 |
