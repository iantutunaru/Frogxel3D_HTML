# Frogxel Prototype Roadmap

Where the HTML prototype stands on the way to **Prototype 1.0**, the build handed to Unity as the game's working specification.

- **Design authority:** `Frogxel_GDD_v0.2.md` says what the game is.
- **Build history:** `Build_Register.md` says what each build contains.
- **Evidence:** `Playtests/` holds the session logs.
- **This document** says what must be proven next and how close each milestone is.

**Current position (2026-10-06):** M1 Core Combat, in progress. The latest integration is I39 (v0.28.0). X39.01 tests traffic waves and car-hit grace on top of it.

## Purpose and scope

The final game is built in Unity. The HTML prototype proves **rules, feel, depth, and balance** in a fixed 2D view, with 2–4 local players. When M6 closes, the prototype becomes v1.0.0 and is frozen as the reference build.

Not proven here (see [Unity open questions](#unity-open-questions)):
- 3D presentation and camera
- art direction
- online play
- bots
- cosmetics and progression

Experiments in these areas are allowed, but they never gate a milestone.

## Milestones

Each milestone locks a layer before the next one is built on top of it. A milestone closes when its exit criteria pass the [playtest gate](#playtest-gate).

| # | Milestone | Proves | Status |
| --- | --- | --- | --- |
| M1 | Core Combat | Movement, Push, defensive loadout, and hazard interaction feel are locked | **In progress** |
| M2 | Modes | At least 3 modes are fun with the M1 combat set | Not started |
| M3 | Arenas | At least 4 arenas with distinct hazard identities | Not started |
| M4 | Variation layer | Choices that change how rounds play (power-ups and/or loadouts) | Not started; PLAYTEST |
| M5 | Match setup | Rules, toggles, score targets, teams, handicap | Not started |
| M6 | Unity handoff | Frozen v1.0.0 build, final GDD, tuning tables, Unity open questions answered or assigned | Not started |

### M1 Core Combat

Tested in **King of the Hill** on the City avenue. M2 re-checks combat in every new mode.

**Exit criteria**
- Push (charged, 2 charges), the defensive loadout, and car interaction pass the playtest gate in at least 2 sessions, at least 1 of them with players from outside the team.
- Every M1 rule in GDD v0.2 is LOCKED or explicitly deferred.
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

**Open questions**
1. Is the loadout pair balanced? Watch pick rates and win rates per loadout across sessions.
2. Should car parry include trucks (`carParryTrucks`)?
3. Round structure: 20 s fill with respawns, or shorter one-life rounds? This decides how a variation layer pays off (see [depth targets](#depth-targets)).
4. Do Push and the loadouts still read clearly at 4 players with avatars at size 2?

**Next step.** Run the M1 playtest gate against I38. In the same sessions, A/B X38.01 (mash-friendly defence) with casual and outside-team players; its pass/fail rule is in `Specs/shipped/X38.01-mash-friendly-defence.md`.

### M2 Modes

- King of the Hill stays.
- Prize Runner (parked in GDD v0.2) comes back here, rebuilt on M1 combat.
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

| Axis | HTML Prototype 1.0 | Unity launch | Now (I37 / pending I38) |
| --- | --- | --- | --- |
| Core verbs | 3–4 locked | Same | Push (charged), Block+Parry or Phase |
| Variation layer | ≥ 8 meaningful options with combination rules; ≥ 3 tested combinations | 12–16 | 2 loadouts |
| Modes | ≥ 3 | 4+ | 1 (King of the Hill) |
| Arenas | ≥ 4, each with a different hazard identity | 30+ | 1 (City avenue) |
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

**Supporting evidence.** Use stats from the results JSON (Shared, King of the Hill, Push, Block & Parry, Death & Respawn, City) to check for dominant strategies. A warning sign is one loadout or tactic winning more than 60% of rounds across sessions.

Log every session in `Playtests/YYYY-MM-DD.md` using `Playtests/_template.md`, with the exported results JSON saved alongside.

## Unity open questions

These are recorded here and never gate an HTML milestone.

| Question | Source |
| --- | --- |
| Camera: fixed top-down, slight isometric, or 3D follow? | GDD v0.1 §1 view; X36.I03, X36.I10, X38.04, X39.04 |
| Art direction for frogs and avatars | X36.I05, X37.03, X39.04 |
| Online play | Boomerang Fu was criticised for lacking it |
| Bots | Out of scope for the HTML prototype |
| Cosmetics and progression | Out of scope for the HTML prototype |
| Player counts above 4 | Boomerang Fu supports 6 |

## History

Earlier direction changes, newest first. Details are in `Build_Register.md`.

| Build | Change |
| --- | --- |
| I34 (v0.23.0) | Prize-runner → King of the Hill. Prize-running is parked as a future M2 mode |
| I32 (v0.21.0) | Water and bollards era ends; open plaza with cars as the only hazard |
| I15 (v0.10.0) | Dungeon → City |
| I10 (v0.7.0) | Power-ups removed |
| I01 (v0.1.0) | First build from GDD v0.1 |
