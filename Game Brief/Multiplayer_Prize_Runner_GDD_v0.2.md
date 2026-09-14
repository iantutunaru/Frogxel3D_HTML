# Dungeon Rat Prize Crossing

**Game Design Document v0.2**  
**Genre:** 2-4 Player Local Competitive Crossing Game  
**Ruleset:** Out-and-Back Baseline  
**Prototype Theme:** Dungeon  
**Status:** Approved design baseline; tuning requires playtest

> Race a rat across ten continuously moving hazard lanes, claim a shared treasure chest, and carry it back to the starting row. Read the course, block rivals, and shove them into danger. The first rat to return three treasures wins.

## 0. Document Authority

This document replaces the gameplay design in `Multiplayer_Prize_Runner_GDD_v0.1.md` for future prototypes. The v0.1 document remains unchanged as historical playtest evidence.

The redesign started from a clean slate after the earlier free-roaming prize-arena prototypes did not produce a fun enough core loop. Rules marked `LOCKED` in v0.1 are not constraints on this version.

### Decision labels

| Label | Meaning |
| --- | --- |
| **LOCKED** | Agreed baseline rule. Preserve unless playtesting provides a strong reason to revisit it. |
| **PROTOTYPE DEFAULT** | Initial tunable value. Expose it in pre-game settings where practical. |
| **PLAYTEST / TBD** | An intentionally open tuning or design question. |

### Design reference

The directional course, committed four-way movement, continuously moving hazards, safe median, river platforms, and discrete far-edge goals draw from the core structure of [Frogger](https://en.wikipedia.org/wiki/Frogger). Simultaneous local competition, the out-and-back treasure loop, direct shoving, and pickups are original changes for this multiplayer design.

## 1. Player Promise and Pillars

**LOCKED**

**Player promise:** “I can read the whole board, commit to a route, out-time the hazards, and use one well-placed shove to turn a rival's winning run into my chance to steal the treasure.”

### Pillars

1. **Crossing is the game.** The fixed lane course—not free-roaming combat—is the central challenge.
2. **Out is preparation; back is pressure.** Reaching a treasure is only half the task. Returning without Shove creates the decisive risk.
3. **Readable patterns, human disruption.** Hazard movement is authored and learnable. Uncertainty comes from starting phase, escalation, route choices, and rivals.
4. **Deterministic physical interaction.** Grid steps, solid occupancy, one-cell Shove, and explicit collision priorities should make outcomes explainable.
5. **Small ruleset, sharp exceptions.** Rats have only movement and Shove. Three instant pickups temporarily bend those rules.
6. **No reward for purposeless fighting.** Only delivered treasures advance victory. A kill is useful only for the time, position, or treasure opportunity it creates.

## 2. Core Match

**LOCKED**

| Rule | Baseline |
| --- | --- |
| Players | 2-4 local human players, free-for-all; no bots |
| View | One fixed shared screen; no scrolling or split screen |
| Victory | First player to deliver 3 treasures |
| Regulation | 3:00 |
| Final Return | 0:10 after regulation expires |
| Tie | Reset golden-treasure sudden death among tied leaders |
| Scoring | One delivery equals one point; kills award nothing |

### Core loop

1. Join and claim a fixed, color-coded starting pad.
2. Read the moving mine-cart and river patterns during the opening countdown.
3. Cross five mine-cart lanes to the safe median.
4. Choose whether to detour to one of two visible pickup pads.
5. Cross five underground-river lanes using logs, diving turtles, or Water Walk.
6. Enter an active far-edge dock and automatically collect its treasure.
7. Return across the river, median, and mine-cart lanes while unable to Shove.
8. Touch any cell on the starting row to deliver the treasure.
9. A replacement treasure telegraphs at a different eligible dock. Repeat until a player delivers three.

One first-to-three contest is the whole match. Rematch begins a new match rather than nesting deliveries inside rounds or sets.

## 3. Board Structure

**LOCKED**

The first board is a single, deeply tuned, 13-column integration board. It is always fully visible.

From bottom to top:

1. Shared safe starting and delivery row
2. Five continuously moving mine-cart lanes
3. Shared safe median containing two pickup pads
4. Five continuously moving underground-river lanes
5. Five isolated treasure docks

### Starting row

- Active players have fixed, evenly spaced, color-coded spawn pads.
- Spawn pads do not restrict delivery; a carried treasure scores on any starting-row cell.
- Shove is normally permitted on the row.
- Only a newly respawned player's personal protection changes interaction there.

### Median

- The median is safe from environmental hazards but not from other players.
- Its two pickup pads are symmetric and require a deliberate lateral detour.
- Players may body-block and Shove on the median.

### Treasure docks

- Five short docks line the far edge and are separated from one another by water.
- An empty dock remains safe, but players cannot walk laterally between docks.
- A player at the wrong or newly emptied dock must retreat into the river to change routes.
- An occupied dock is temporarily ineligible to receive a replacement treasure.

### Player-count scaling

| Players | Active treasures | Eligible docks | Spawn layout |
| ---: | ---: | --- | --- |
| 2 | 2 | Central 3 docks only | Symmetric pair |
| 3 | 3 | All 5 docks | Evenly spaced trio |
| 4 | 3 | All 5 docks | Evenly spaced quartet |

The geometry, ten hazard lanes, and two pickup pads do not change with player count.

## 4. Movement

**LOCKED**

- Movement is cardinal only: up, down, left, or right.
- One press commits the rat to one cell-width of movement.
- Holding a direction repeats movement at a brisk baseline rate.
- Gamepad directions snap to the nearest cardinal direction; diagonal hops do not exist.
- The rat faces its latest movement direction.
- A rat cannot redirect during an active step.
- Rats have no baseline Dash, Dodge, Jump, or secondary attack.
- The animation should read as a quick rat scurry or bound rather than requiring a literal frog hop.

**PROTOTYPE DEFAULT:** Five uninterrupted steps per second while a direction is held. A tap always produces exactly one step.

### Continuous hazard interaction

- Vehicles and river platforms move continuously rather than in grid ticks.
- Collision is checked throughout a player's movement animation, not only on landing.
- A platform carries a supported rat continuously sideways, including between grid columns.
- The rat's next step begins from that live carried position and still travels one cell-width.
- Being carried beyond either horizontal board edge is lethal.

## 5. Player Collision and Shove

### Solid occupancy

**LOCKED**

- Rats are solid and cannot intentionally share a cell.
- A normal step into an already occupied destination fails with almost no recovery.
- If two players target the same empty cell, the earlier input wins.
- Inputs inside the simultaneous-input tolerance produce a clash: both return to their previous positions and receive a very short lockout.
- The clash rule also applies at pickup pads and treasure docks.
- Shield does not protect against a simultaneous-cell clash.

### Shove input

**LOCKED**

- Shove uses one dedicated button.
- It targets the adjacent space in the rat's facing direction.
- It can be initiated only while grounded between movement steps, including while supported by a river platform.
- It is permitted everywhere on the board except while the rat is carrying treasure or protected after respawn.
- The action briefly commits the attacker and enters cooldown even on a miss.

### Standard Shove result

**LOCKED**

An unshielded connected Shove:

1. forces the target one cell directly away from the attacker when space permits;
2. prevents the target from moving or Shoving during a short lock;
3. applies a longer, clearly visible weakened state.

Hazard cells are valid Shove destinations. A rat forced into a cart, unsupported water, or another lethal state dies normally.

If a wall, solid player, or board boundary blocks the destination, the target remains in place but still receives the movement/Shove lock and weakened state. This intentionally allows wall pressure.

**PROTOTYPE DEFAULTS**

| Variable | Value |
| --- | ---: |
| Target movement/Shove lock | 0.35 s |
| Weakened-state duration | 1.25 s |
| Attacker Shove cooldown | 0.90 s |

These timings give the target a brief escape opportunity before the same attacker can Shove again. The second hit is possible through prediction but is not guaranteed by the first lock.

### Simultaneous Shoves

**LOCKED**

If two adjacent rats Shove each other inside the simultaneous-input tolerance, both hits resolve. Each rat is forced backward when possible and becomes weakened. Shields resolve independently before displacement.

## 6. Treasure

### Treasure identity and carrying

**LOCKED**

- Every prize is the same standard dungeon treasure chest and has the same value.
- An empty-handed rat automatically collects a treasure on contact.
- Maximum carry is one treasure.
- A carrier may pass over another dropped treasure without blocking or collecting it.
- Carried treasure causes no movement-speed or platform-handling penalty.
- A carrier cannot Shove because carrying visibly occupies the rat's forelimbs.
- A carrier cannot voluntarily drop, throw, or pass the treasure.
- A carrier may collect pickups, including storing Power Shove for use after the treasure is resolved.

### Delivery

**LOCKED**

- Completing a step onto any starting-row cell delivers the carried treasure immediately.
- Delivery wins event priority once the return step has completed. A new Shove cannot undo a visibly completed delivery.
- A Shove that connects during the return step can still interrupt the carrier before landing.
- Delivery adds one point. A third delivery ends the match immediately, subject only to the simultaneous-third-delivery rule.

### Carrier weakening and forced drop

**LOCKED**

- The first unshielded Shove applies normal displacement, lock, and weakened state; the carrier keeps the treasure.
- Another unshielded Shove that connects while the carrier is weakened knocks the treasure loose.
- The dropped treasure appears at the carrier's pre-displacement position—the place where the second Shove found them.
- The second Shove otherwise resolves normally and refreshes the target's lock and weakened state.
- A Shield that cancels the second Shove prevents the treasure drop.

### Death and treasure location

**LOCKED**

- A treasure normally drops at the carrier's literal death location.
- If the carrier dies in unsupported water, the treasure is placed on the carrier's last valid solid-ground cell.
- A treasure knocked loose on a log or turtle remains on that platform and rides with it.
- If that platform submerges or carries the treasure off-screen, the treasure begins its reset flow.
- Mine carts pass through dropped treasure without moving or destroying it.
- Dropped treasure is non-solid.

### Treasure lifecycle

**LOCKED**

The player-scaled active-treasure limit counts every unresolved treasure, whether it is:

- waiting at a dock;
- carried by a player; or
- dropped in the course.

A claimed dock does not refill while its treasure is still unresolved.

When a treasure is delivered or must reset:

1. choose a different eligible, unoccupied dock that does not already contain a treasure;
2. show a clear two-second spawn telegraph;
3. materialize the replacement treasure.

An untouched dropped treasure begins resetting after 10 seconds. Collection or a fresh forced drop restarts that inactivity timer.

## 7. Pickups

### Shared rules

**LOCKED**

- The median contains two fixed, symmetric pickup pads.
- Pickup type is visible before contact.
- The two occupied pads always show different types.
- Collection activates the pickup immediately; there is no manual item-use button.
- Each rat may have only one active pickup effect.
- Collecting another pickup immediately replaces the current effect.
- An effect persists through treasure delivery.
- It ends when used, replaced, its timer expires, or the player dies.
- A collected pad refills independently after a delay and chooses a type different from the other active pad.

**PROTOTYPE DEFAULT:** Pickup-pad respawn delay of 8 seconds.

### Shield

**LOCKED**

- Shield is one visible charge.
- It cancels the next deliberate Shove or otherwise lethal environmental event, whichever happens first.
- A canceled Shove causes no displacement, movement lock, weakened state, or treasure drop.
- Shield does not affect body-blocking or simultaneous-cell clashes.
- When Shield prevents environmental death, the rat remains at the collision position and gains protection through one escape step.
- The post-break protection ends when that step completes or after a short failsafe timeout if the player does not move.

### Water Walk

**LOCKED**

- Water Walk treats unsupported water as safe while its timer is active.
- A log or turtle moving beneath the rat begins carrying them normally.
- The effect does not prevent cart collisions, Shoves, or being carried off the board.
- Expiring over unsupported water causes immediate drowning; there is no grace step.

**PROTOTYPE DEFAULT:** 5-second duration with a highly visible countdown.

### Power Shove

**LOCKED**

- Power Shove visibly empowers the next connected Shove.
- It attempts to force the target two cells away instead of one.
- If the path is partly blocked, move the target as far as possible: zero, one, or two cells.
- The target receives the normal lock and weakened state regardless of partial blockage.
- The charge is consumed on a connection, not on a miss.
- It does not bypass the carrier's two-hit treasure-drop rule.
- When Power Shove hits Shield, both effects are consumed and no displacement or weakening occurs.
- A carrier may store Power Shove but cannot use it until no longer carrying.

## 8. Hazards

### Hazard principles

**LOCKED**

- Environmental hazards are lethal rather than health-based.
- Hazard motion uses authored repeating patterns.
- Each match randomizes the starting phase of those patterns before the opening countdown.
- No hazards spawn unpredictably during a live phase.
- Player collision and Shove create the moment-to-moment uncertainty.

### Mine-cart band

**LOCKED**

- Five horizontal track lanes alternate or otherwise contrast travel direction.
- Short mine carts serve the role of cars.
- Coupled two-cell ore carts serve the role of trucks and create longer moving walls.
- Carts keep their lane and never turn or change lanes.
- Contact is lethal unless Shield cancels it.

### Underground-river band

**LOCKED**

- Five horizontal water lanes carry logs and diving turtles.
- Unsupported water is lethal unless Water Walk is active or Shield cancels the event.
- Logs remain stable platforms.
- Turtles clearly telegraph before submerging and later resurfacing.
- Platform speed, length, gaps, direction, and turtle timing form the authored lane patterns.
- Crocodiles and other hostile platforms are outside the first playable scope.

## 9. Death and Respawn

**LOCKED**

- Death clears the player's active pickup effect and weakened state.
- The player respawns after a brief delay on their fixed personal starting pad.
- The match timer continues during death and respawn.
- A respawned player receives a personal Shield-like protection state until their first step off the starting row.
- While protected, the player cannot Shove.
- The protection prevents spawn camping without making the entire starting row safe.
- Kills do not award points, pickups, or other direct rewards.

**PROTOTYPE DEFAULT:** Respawn delay of 1.25 seconds.

## 10. Match Timing and Escalation

### Opening countdown

**LOCKED**

- Hazard and platform patterns already move during the countdown.
- Players may observe the randomized starting phases before committing.
- Player movement and Shove unlock at “Go.”
- The regulation timer begins at “Go.”

### Global difficulty escalation

**LOCKED**

- Escalation depends on total deliveries by all players, never leader identity.
- The first harder phase begins after the third total delivery.
- The second harder phase begins after the sixth total delivery when the match lasts that long.
- Each phase uses authored changes to speed and gap patterns while preserving lane direction and core hazard identity.
- A clear whole-board warning announces each transition.
- Existing hazards exit normally while the new pattern enters from the lane edge. Nothing teleports or abruptly changes speed under a player.

### Regulation and Final Return

**LOCKED**

- Regulation lasts 3:00 and never pauses for deaths, respawns, treasure resets, or escalation telegraphs.
- Reaching three deliveries ends the match immediately.
- When regulation expires, begin a 10-second Final Return.
- Players may not collect new treasures from docks during Final Return.
- Treasures already carried or dropped remain stealable and deliverable by any player.
- Empty-handed players may still move, Shove, collect pickups, steal dropped treasures, and interfere.
- Reaching three deliveries during Final Return still wins immediately.
- When Final Return ends, the highest delivery count wins unless the lead is tied.

### Sudden death

**LOCKED**

For a tie after Final Return:

1. remove non-tied players from active play;
2. reset tied players to symmetric starting pads;
3. clear all player pickup effects and weakened states;
4. reset both median pickup pads to a visible, distinct pair;
5. switch every lane to a dedicated, authored medium-difficulty duel pattern;
6. place one golden treasure at the central far dock;
7. begin a fresh countdown;
8. award the match to the first tied player to deliver the golden treasure.

Median pickups remain active throughout sudden death.

If multiple players deliver their third regulation treasure at different simulation times, the earliest completed delivery wins. Deliveries inside the simultaneous-input tolerance trigger a golden-treasure duel between only those players.

## 11. Presentation and Readability

**LOCKED**

- Player characters are dungeon rats, not frogs or abstract tokens.
- Every player uses a distinct color reinforced by markings and silhouette differences.
- A carried chest must be obvious without relying on HUD text and must visually explain why the carrier cannot Shove.
- The weakened state needs a strong world-space tell and a clear remaining-duration cue.
- Shield, Water Walk, stored Power Shove, and respawn protection require visually distinct character effects.
- Active treasure docks, two-second treasure telegraphs, pickup identities, turtle submerge warnings, and escalation transitions must be readable from the full-board camera.
- The HUD always shows player identity, deliveries out of three, regulation/final timer, and the current active pickup effect.
- Sound cues must distinguish Shove connection, blocked displacement, Shield break, weakening, forced treasure drop, pickup replacement, treasure delivery, hazard death, escalation, Final Return, and sudden death.

## 12. Settings and Playtest Data

### Required settings

The pre-game settings screen should expose at least:

- deliveries required to win;
- regulation and Final Return duration;
- respawn delay;
- held-step repeat rate;
- Shove lock, weakened duration, and cooldown;
- Water Walk duration;
- pickup respawn delay;
- dropped-treasure reset delay;
- treasure spawn telegraph duration;
- escalation delivery thresholds; and
- per-phase lane pattern or speed presets.

Defaults reset on every page load. Settings support JSON export and import with validation.

### Required per-player results

Record and export:

- score/deliveries;
- prizes banked;
- prizes dropped;
- deaths;
- pushes landed;
- carrier interceptions;
- time spent carrying;
- treasures stolen from the ground;
- Shields consumed by hazards;
- Shields consumed by Shoves;
- Water Walk drownings on expiry;
- Power Shoves landed; and
- sudden-death participation and result.

The post-match summary should prioritize deliveries, deaths, successful Shoves, carrier interceptions, and carrying time while retaining the shared required fields.

## 13. First Playable Scope

**LOCKED**

Build one self-contained integration prototype that supports the full sequence:

1. local 2-4 player join;
2. settings and JSON round trip;
3. countdown with live hazard preview;
4. complete regulation gameplay;
5. Final Return;
6. sudden death when required;
7. winner and per-player results;
8. results JSON export; and
9. full restart/rematch.

Do not add:

- bots;
- split-screen or scrolling cameras;
- extra boards;
- multiple treasure values;
- a held-item inventory or manual item activation;
- Dash, Dodge, Jump, or extra attacks;
- health bars or kill scoring;
- voluntary treasure dropping or throwing;
- traps, projectiles, crocodiles, or additional pickup types;
- procedural lane generation; or
- team modes.

## 14. Primary Playtest Questions

**PLAYTEST / TBD**

1. Is one full ten-lane crossing in each direction short enough for three deliveries to feel attainable?
2. Does losing Shove while carrying create exciting vulnerability or excessive helplessness?
3. Does the first-hit weakened state create fair escape play before a second Shove drops the treasure?
4. Does wall pressure feel intentional without producing unavoidable stun loops?
5. Do two or three simultaneous treasures create enough route conflict at every player count?
6. Does restricting 2P to the central three docks produce better interaction than all five?
7. Are the two median pickups worth a detour in both travel directions?
8. Does one-active-effect replacement create meaningful choices or too many accidental losses?
9. Is five-second Water Walk powerful without trivializing the river?
10. Is Shield's one-escape-step protection clear when it breaks over water or inside a cart?
11. Do randomized starting phases create replay variety while remaining readable during countdown?
12. Do the third- and sixth-delivery escalations occur often enough to create a match arc?
13. Is three minutes plus ten seconds long enough without making stalled matches common?
14. Are dropped treasures recoverable in traffic and on platforms without becoming visual clutter?
15. Does the dedicated sudden-death pattern produce a fair, fast conclusion?

## Appendix A. Prototype Defaults

| System | Default |
| --- | ---: |
| Board width | 13 columns |
| Mine-cart lanes | 5 |
| River lanes | 5 |
| Treasure docks | 5 |
| Deliveries to win | 3 |
| Regulation | 180 s |
| Final Return | 10 s |
| Held movement | 5 steps/s |
| Respawn | 1.25 s |
| Target lock after Shove | 0.35 s |
| Weakened duration | 1.25 s |
| Shove cooldown | 0.90 s |
| Standard Shove | 1 cell |
| Power Shove | Up to 2 cells |
| Water Walk | 5 s |
| Pickup respawn | 8 s |
| Dropped-treasure inactivity reset | 10 s |
| Treasure telegraph | 2 s |
| Escalation thresholds | 3 and 6 total deliveries |

## Appendix B. Collision Priority

When multiple events overlap, resolve them in this conceptual order:

1. completed delivery on the starting row;
2. simultaneous-input classification;
3. Shield cancellation;
4. Shove displacement, lock, weakening, and possible treasure drop;
5. player occupancy/clash resolution;
6. treasure or pickup collection;
7. environmental collision and death;
8. treasure fallback/reset handling.

This ordering is a design contract rather than an implementation prescription. Playtest any frame-edge result that contradicts the visible action, and prefer the outcome players can correctly predict from the screen.
