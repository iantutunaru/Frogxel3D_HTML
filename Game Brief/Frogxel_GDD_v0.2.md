# Frogxel

**Game Design Document v0.2. Draft for designer review**
**Genre:** Competitive 2–4 player local party arena game

> Fight for the zone in the middle of a busy city avenue. Shove rivals into traffic, block or slip through their shoves, and hold the zone alone long enough to win the round.

| Field | Value |
| --- | --- |
| Document version | 0.2 (draft) |
| Reference build | I37 (v0.26.0) plus the adopted experiments X37.02–X37.06, which become I38 (planned v0.27.0) |
| Primary mode | King of the Hill, free-for-all |
| Arena | City avenue |
| Default round | First to 20 s of solo zone time; match is first to 2 round wins |
| Status | Design authority for the HTML prototype. Replaces v0.1 |

## 0. Document guide

This GDD says what the game *is*.
- `Roadmap.md` says what must be proven next.
- `Build_Register.md` says what each build contains.
- `Playtests/` holds the evidence.
- The final game is built in Unity. This document describes the HTML prototype that proves the design (see `Roadmap.md` → Purpose and scope).

**Values.** Defaults are the **I38 targets**: I37 defaults plus the [2026-10-04 tuning baseline](Playtests/2026-10-04-tuning-baseline.md). Setting names are given in `code` so values can be traced in the build.

### Decision status

| Status | Meaning |
| --- | --- |
| **LOCKED** | Intended rule. Change only when a playtest gives a strong reason, and record the change in `Roadmap.md`. |
| **PROTOTYPE DEFAULT** | Current behaviour or value; expected to be tuned. |
| **PLAYTEST / TBD** | Deliberately unresolved; answered by the playtest gate. |
| **PARKED** | Out of the current build, kept for a named milestone. |

A rule becomes LOCKED only after it passes the playtest gate in `Roadmap.md`. Rules that carried over unchanged from v0.1 stay LOCKED. Rules that are new or changed since v0.1 start as PROTOTYPE DEFAULT.

### History

- `Multiplayer_Prize_Runner_GDD_v0.1.md` (Dungeon prize-runner) is frozen. Its designs return through the PARKED sections below.
- An earlier v0.2 draft ("Dungeon Rat Prize Crossing", commit `a673af1`) was reverted on 2026-09-14. This document is unrelated to it.

### Changes from v0.1

| Area | v0.1 | v0.2 | Since |
| --- | --- | --- | --- |
| Mode | Prize-runner: carry prizes to your base | King of the Hill zone; prize-running parked | I34 |
| Theme | Dungeon | City avenue; Dungeon is an M3 candidate | I15 |
| Movement | Acceleration and momentum | Instant velocity on normal ground | I06 |
| Dash | Default ability | Cut | I37 (off), I38 (removed) |
| Push | Animation-based cooldown | Charged Push with 2 charges and a lunge | I12, X36.I09 |
| Defence | None (Shield pickup) | Loadout: Block & Parry, or Phase | I36, X37.05 |
| Hazards | Unaffected by players | Players can parry and destroy vehicles | X37.06 |
| Pickups | Fixed sites, randomised pool | None; M4 Variation layer, PLAYTEST | I10 |
| Knockback | Locks input | Victim can steer the slide | I35 |
| Ties | Golden-prize sudden death | Overtime when a time limit is set | X36.I08 |

## 1. Game overview

**LOCKED**

**Player promise:** "I understand what to do in seconds, but spacing, push timing, defence reads, and traffic reading keep getting better the more I play."

### High concept

2–4 local players fight over a single zone on a city avenue. Only a player alone in the zone makes progress. Players cannot hurt each other directly: they shove each other, and the traffic kills. A shove into traffic, a parried push, or a well-timed phase decides who holds the zone.

### Core format

| Item | Design | Status |
| --- | --- | --- |
| Players | 2–4 local players (gamepads and shared keyboard), free-for-all | LOCKED |
| View | Fixed shared 2D gameplay view (the Unity camera is an open question) | LOCKED for HTML |
| Round | First to `zoneFillTime` 20 s of solo zone time | PROTOTYPE DEFAULT |
| Match | First to `roundWins` 2 | LOCKED (configurable) |
| Respawn | `respawnDelay` 2 s | PROTOTYPE DEFAULT |
| Combat model | No health. Players displace each other; the environment kills | LOCKED |
| Comeback systems | No rubber-banding and no leader targeting | LOCKED |

### Target experience

- Easy to understand, difficult to master.
- Short, readable fights over one clear objective.
- Readable, predictable hazards. The chaos comes from players.
- Funny, physical, high-stakes moments without a complex moveset.

## 2. Design pillars

1. **Positioning is mastery.** *Changed from "Movement is mastery", because Dash and surfaces are gone.* Spacing, facing, timing, and traffic reading separate good players. **PROTOTYPE DEFAULT**
2. **Simple interaction, deep consequences.** One offensive verb (Push), one defensive verb (your loadout). Results depend on charge, momentum, facing, traffic, and the opponent's defence. **LOCKED**
3. **The environment is the weapon.** Players shove; traffic kills. A well-timed parry can turn a car aside. **LOCKED** (car parry: PROTOTYPE DEFAULT)
4. **Players create the chaos.** Hazards are telegraphed and patterned. No random hazards, no rubber-banding. **LOCKED**
5. **Objective first.** Kills score nothing. Fights happen because someone is in the zone. **LOCKED**

**Design guardrail:** Before proposing a mechanic, ask whether it deepens spacing, push and defence reads, traffic interaction, or zone control. If it doesn't, it should probably wait.

## 3. Player controller

### Movement

**PROTOTYPE DEFAULT** unless marked.

- Analogue input maps directly to velocity at `moveSpeed` 255 u/s. There is no acceleration on normal ground.
  - `acceleration` and `iceFriction` apply only on ice, and the avenue has none.
- The character faces its input direction. Facing freezes during knockback, stun, and its own lunge. **LOCKED**
- Players are solid and cannot overlap. Body-blocking is intended. **LOCKED**
- A planted blocker can't be moved by players walking into it.
- There is no jump and no aerial play. **LOCKED**
- `playerSize` 2 scales the body radius: hitbox, car hits, wall contact, and drawn size. Speeds and push distances do not scale.
- Walking while charging a push is slowed to ×`pushChargeMoveScale` 0.6.

### Knockback

**PROTOTYPE DEFAULT**

- Knockback decays with friction and ends below `knockbackStopSpeed` 5 u/s.
- A knocked-back player can steer the slide by up to `knockbackSteerRate` 120°/s, without gaining speed.
- During knockback: no walking, pushing, or new facing, and any charge is cancelled.
- Knockback that hits an obstacle loses that component of its velocity (counted as an obstacle slam).

### Dash

**CUT** (2026-10-04). Dash was off by default in I37 and is removed in I38. Its settings and inputs go with it.

## 4. Push

**LOCKED:**
- Push has its own button.
- Push goes in the facing direction.
- A missed push leaves the attacker committed.

**PROTOTYPE DEFAULT:** everything below.

### Charges and charging

- The player has `pushCharges` 2. Each refills over `pushRecovery` 1.1 s, one at a time.
- At least `pushMinGap` 0.2 s separates pushes.
- Hold to charge, release to fire (`pushChargeEnabled`).
- A tap gives `pushChargeMin` 0.35 strength. A full charge takes `pushChargeTime` 0.8 s along a log curve (`pushChargeCurve` 8) and gives a ping.
- A cancelled charge costs nothing. These cancel a charge: raising Block, entering Phase, knockback, stun, a car parry, or death.
- Spawn-protected players can't push.

### Lunge and force

- Push lunges forward. A full charge covers `pushLungeDistance` 300 u in `pushLungeDuration` 0.25 s; weaker charges travel proportionally less.
- The lunge slides along walls and passes over hurdles. Solid obstacles and low walls stop it.
- Force = (`pushForce` 2000 + `pushMomentumScale` 0.42 × pre-lunge speed along the facing) × strength. The lunge's own speed adds no force.

### Contact outcomes

| Target state | Result |
| --- | --- |
| Normal | Knockback. The attacker is recorded as the pusher (for kill credit and evictions) |
| Already in knockback | Immune. The attacker stops: a miss |
| Blocking | Blocked. The target pays stamina; the attacker stops: a miss |
| Parry window open | Parried. The attacker is stunned (see §5) |
| Phasing | The lunge passes through and continues |
| No contact | Miss |

## 5. Defensive loadout

**PROTOTYPE DEFAULT.** Balancing the two loadouts against each other is **PLAYTEST**.

- Each player picks one loadout on their join card (left/right to flip; Block by default).
- The loadout lasts for the whole match.
- Ability input: H, `,`, or a gamepad shoulder button.
  - Block on R1 (`blockPadButton`).
  - Phase on R2 (`phasePadButton`).

### Block & Parry

**Block**
- Hold to raise. The blocker is planted: no walking or pushing, but facing still follows input.
- Raising Block brakes your own slide and cancels your own lunge.
- **Stamina** (0–1):
  - Holding drains it fully over `blockDuration` 2 s.
  - Each raise costs `blockStartCost` 0.1.
  - Each absorbed push costs `blockHitCost` 0.45.
  - It refills over `blockRegenTime` 3 s, starting `blockRegenDelay` 0.4 s after release.
- At 0 the block **breaks**: a `blockBreakTime` 2 s lockout, and a fresh press is needed.

**Parry**
- The first `parryWindow` 0.15 s of each raise is a parry.
- A push that lands in the window:
  - stuns the attacker for `parryStunTime` 0.8 s (rooted, block dropped);
  - drains `parryStaminaDrain` 0.3 from a Block-loadout attacker;
  - costs the parrier nothing.
- A window that closes without a parry is a whiff, followed by a `parryCooldown` 0.5 s with no parry window.
- Pushing a stunned player ends their stun (a parry punish).

**Car parry** (`carParryEnabled`, `carParryTrucks`)
- A vehicle touching a player whose parry window is open is destroyed. This applies to trucks too while `carParryTrucks` is on.
- Requirements: the player is alive, not spawn-protected, and not phasing.
- The parrier stops dead and clears any pusher credit.
- Other frogs saved by the parry are counted.
- Whether trucks should be parryable is PLAYTEST.

### Phase (hold)

- Hold to phase. A phasing player passes through other players, pushes, and vehicles, but walls and obstacles still block them.
- Phasers **can't push or charge** and **don't count in the zone**. Their own zone fill pauses.
- The meter lasts `phaseDuration` 1.5 s and refills over `phaseRegenTime` 3 s, starting `phaseRegenDelay` 0.5 s after going solid.
- Running dry is **Exhaustion**: a `phaseBreakTime` 1.5 s lockout.
- The ghost flickers for the last `phaseWarnTime` 0.25 s.
- Phase can't start during your own lunge, while stunned, or during knockback (`phaseDuringKnockback` off).
- **Turning solid inside a vehicle kills you.**

## 6. Mode: King of the Hill

**PROTOTYPE DEFAULT.** King of the Hill is the M1 test mode (`Roadmap.md` → M1).

### Zone

- A circle at the arena centre, on the avenue, with `zoneRadius` 90.
- A player counts as inside if they are alive, not phasing, and their centre is in the circle.
- **Alone inside:** fill rises 1 per second.
- **Two or more inside:** contested; everyone's fill pauses.
- **Outside or dead:** fill drains at `zoneDrainRate` (default 0, so fill holds).
- The first player to `zoneFillTime` 20 s wins the round immediately. Fill resets each round.
- **Eviction credit:** the last lone holder is "king". Pushing the king out, or into a fatal hit, credits the pusher with an eviction.

### Round and match

- Each round opens with a 3 s countdown. Traffic runs during it; players are frozen.
- Spawn rotation:
  - 2 players alternate between opposite pad pairs each round.
  - 3 players rotate which pad is skipped.
  - 4 players use every pad.
- **Time limit** (`roundTimeLimit`, 0 = off): when time runs out, the highest fill wins. A tie goes to **overtime**, which ends the moment one player strictly leads.
- The match is first to `roundWins` 2. Then: results screen, Play Again, or Return to Lobby.
- **Round structure is PLAYTEST** (`Roadmap.md` → M1 open question 3): keep the 20 s fill with respawns, or move to shorter one-life rounds.

### Prize Runner mode

**PARKED** (for M2). Prize-runner was the primary mode until I34. Its rules are in v0.1 §5–8:
- prize tiers
- carrying (carriers can't push)
- automatic upgrades
- banking
- Final Delivery
- golden-prize sudden death

City-era lessons to carry into M2 come from I15–I33 in `Build_Register.md`:
- the loose-prize return timer
- prizes resting where they land
- fixed prize slots instead of tier-based spawning

Before reviving it, decide how carrying interacts with the defensive loadouts.

## 7. Hazards, death, and respawn

**LOCKED:**
- Hazards are patterned and telegraphed, never random events.
- Contact is lethal; there is no health.
- Players disrupt; the environment kills.
- Kills score no points.

**PROTOTYPE DEFAULT:** everything below.

### Traffic

- Vehicles spawn and despawn hidden inside side tunnels.
- The exit lane glows in the coming vehicle's colour `carTelegraphLead` 0.6 s before it emerges.
- **Cars:** `carSpeed` 260, every `carSpawnInterval` 3.2 s (± `carSpawnJitter` 0).
- **Trucks:** `truckChance` 20% of cars, twice as long.
- **Sport cars:** inner lanes only, ×`sportCarSpeed` 2.4 speed.

### Death and respawn

- The only cause of death is overlapping a vehicle. Phasing through one is safe until the phaser turns solid.
- Kill credit: dying during knockback credits every pusher involved (+KO, "PUSHED BY").
- Respawn after `respawnDelay` 2 s at your base pad, with full charges and full stamina or phase meter. A warning shows for the last `respawnWarnTime` 0.6 s.
- **Spawn protection** lasts until your centre leaves the pad. While protected you're immune to traffic but can't push or car-parry. You *can* still be pushed.

## 8. Arena 1: City avenue

**PROTOTYPE DEFAULT.** More arenas come in M3 (`Roadmap.md`).

- One west–east avenue through the centre. Traffic keeps right.
- 3 lanes each way, 80 u wide. The inner lanes are sport-only.
- **Median removed** (`medianWidth` 0). This reverses X36.I06 by the 2026-10-04 decision. The zone sits on the centre line.
- Plazas north and south, fenced 190 u from each kerb. Each plaza has 2 spawn pads (±250 u along the avenue, 100 u from the kerb).
- **Street furniture** is mirrored into four quarters. `obstacleDensity` Sparse is the default.

| Class | Examples | Walking | Knockback | Push lunge |
| --- | --- | --- | --- | --- |
| Solid | Lamps, trees, bins | Blocked | Blocked | Blocked |
| Low wall | Benches, café | Blocked | Blocked | Blocked |
| Hurdle | Hedges | Blocked | Blocked | Passes over |

- `worldZoom` 1.35 sets the arena scale (1630 × 1333 u).

**Arena rules from v0.1 §9 still apply (LOCKED):**
- multiple approaches to the objective
- frequent route crossings
- no fortress bases
- crossing the map takes at most about 10 s

## 9. Players, input, and spawns

**LOCKED:** 2–4 local human players, gamepads plus a shared keyboard, no bots.

- The join screen has 4 slots: P1 Azure (rat), P2 Ember (cat), P3 Moss (frog), P4 Violet (penguin).
  - Join with a scheme's Push or move key, or A on a gamepad. Push or A again leaves.
  - 2 or more players are needed to start.
- Esc or Start pauses the game. So does hiding the browser tab. Resuming runs a 3 s countdown.

| Verb | WASD scheme | Arrows scheme | Gamepad |
| --- | --- | --- | --- |
| Move | WASD | Arrow keys | Left stick |
| Push (hold to charge) | F | `/` | A |
| Ability (Block or Phase) | H | `,` | R1 (Block) / R2 (Phase) |

Team play is PARKED for M5. The v0.1 §10 team foundation still applies.

## 10. Readability and feedback

**LOCKED:**
- distinct player colours
- telegraphed hazards
- state visible on the character first
- a lightweight HUD

**PROTOTYPE DEFAULT:**
- **On the character:**
  - avatars (`avatars`)
  - charge arrow
  - block bubble that shrinks with stamina
  - phase ghost and arc
  - stun stars
  - protection bubble
- **HUD card:**
  - fill "/20"
  - one status at a time: dead timer, STUNNED, PHASE, EXHAUSTED, BLOCK, BROKEN, CONTESTED, DRAIN
  - charge pips
  - ability meter
  - PARRY and +KO stamps
- **Left HUD column:**
  - clock
  - round
  - "FIRST TO N"
  - zone badge (OPEN / X HOLDS / CONTESTED)
  - win track
- Effects are restrained: hit-stop (`hitStopMs` 70), screen shake, rumble, splats, particles.
- F3 shows the debug overlay.

## 11. Settings and playtest data

These follow AGENTS.md. Settings sections:
- Score
- Round & Zone
- Movement
- Push
- Block & Parry
- Phase
- Traffic
- Streets & Furniture
- Death & Respawn
- Display

Results JSON stat groups:
- shared fields
- Push
- Zone
- Block & Parry
- Car parry
- Phase
- Deaths
- City

The prize statistics (`prizesBanked`, `prizesDropped`, `carrierInterceptions`, `timeCarrying`) stay as shared fields for when Prize Runner returns. From I38 on, every export carries the `BUILD` stamp (`Build_Register.md` → Version rules).

## 12. Variation layer

**PARKED / PLAYTEST** (M4). Power-ups are **not confirmed**. Depth may come from power-ups, more loadouts, or both. The v0.1 §6 pickup pool (Shield, Empowered Push, Speed Boost, thrown object) is the starting candidate list. Pickups were removed in I10.

Boomerang Fu benchmark: its power-ups stack and persist across rounds. That only pays off with short rounds, so this depends on the round-structure decision (§6).

## 13. Open questions

PLAYTEST. These are tracked in `Roadmap.md` → M1.

1. Are Block & Parry and Phase balanced as loadouts?
2. Should trucks be parryable?
3. Round structure: a 20 s fill with respawns, or short one-life rounds?
4. Do Push and the loadouts read clearly at 4 players with size-2 avatars?
5. Does the zone produce fights rather than turtling, with drain at 0?

Still relevant from v0.1 §14:
- Is charged Push predictable enough to learn? (v0.1 Q3)
- Does body-blocking create fun friction rather than frustration? (v0.1 Q4)
- Do predictable hazards stay threatening once players interfere? (v0.1 Q8)
- Does the 2 s respawn keep momentum without trivialising death? (v0.1 Q9)

## 14. Non-goals

**LOCKED**

- No jump or aerial movement.
- No health-bar combat or conventional combos.
- No rubber-banding, loser-only benefits, or leader targeting.
- No bots in the HTML prototype.
- No procedural maps in the HTML prototype.
- No 3D, online play, cosmetics, or progression in the HTML prototype. These are Unity open questions in `Roadmap.md`.

## Known build mismatches for I38 to fix

- The join-screen rule card says fill drains outside the zone, but `zoneDrainRate` defaults to 0.
- The X37.05 and X37.06 brand label still reads "37 · 05".
- Some obstacle setting labels mention bollards, kiosks, and planters that aren't in the layout.

## Appendix A. Quick rules reference

| Topic | Rule |
| --- | --- |
| Goal | Be alone in the zone; first to 20 s wins the round, first to 2 rounds wins the match |
| Move | Instant analogue movement; face your input |
| Push | Hold to charge, release to lunge; 2 charges; ineffective against knocked-back, blocking, or phasing targets |
| Loadout | Block & Parry (stamina, parry window stuns pushers and destroys cars) **or** Phase (pass through everything except walls; can't push or score) |
| Knockback | Steerable slide; obstacles absorb it |
| Death | Vehicle contact only; push credit goes to the pusher |
| Respawn | 2 s at your pad; protected from traffic until you leave it; can't push while protected |
| Score | Kills score nothing; only solo zone time counts |
| Ties | Overtime when a round time limit is set |
| Arena | City avenue, 3 lanes each way, sport inner lanes, fenced plazas, street furniture, no median |
| Cut | Dash |
| Parked | Prize Runner (M2), Dungeon and other arenas (M3), pickups (M4), teams (M5) |
