# Untitled Multiplayer Prize-Runner

**Game Design Document v0.1**  
**Genre:** Competitive 2-4 Player Traversal / Party Arena Game

> Race through readable, lethal environments to grab valuable prizes and return them to your base. Push, body-block, dash, and manipulate hazards to disrupt opponents - but carrying loot occupies both hands, making every return trip a vulnerable gamble.

| Field | Value |
| --- | --- |
| Document version | 0.1 |
| Ruleset | Prototype Ruleset 1.0 |
| Primary mode | 2-4 Player Free-for-All |
| Prototype theme | Dungeon |
| Default round length | 3:00 + up to 1:00 Final Delivery |
| Status | Living Design Document |

This document records the current design intent. Exact movement speeds, forces, friction values, timings, hitboxes, and penalties are prototype tuning variables unless explicitly marked otherwise.

## 0. Document Guide

Use this GDD as the design source of truth for the first playable prototype. Evaluate new ideas against the design pillars before adding them.

### Decision status

| Status | Meaning |
| --- | --- |
| **LOCKED** | Current intended rule. Change only when playtesting produces a strong reason. |
| **PROTOTYPE DEFAULT** | Starting implementation value or behavior; expected to be tuned. |
| **PLAYTEST / TBD** | Deliberately unresolved until the core game can be tested. |

## 1. Game Overview

> A compact competitive game where traversal is the objective and other players are the complication.

**LOCKED**

**Player promise:** "I can understand what to do in seconds, but movement, route knowledge, push timing, interception, and prediction keep getting better the more I play."

### High concept

A 2-4 player competitive traversal game inspired by Frogger-style hazard reading. Players collect prizes from contested areas and return them to their personal or team base for points. The arena contains predictable lethal hazards, while opponents can push, body-block, dash into, and redirect one another. A carried prize occupies both hands: carriers cannot push and become high-value targets.

### Core format

| Item | Current design |
| --- | --- |
| Players | 2-4 players; Free-for-All first, team support planned |
| View | 2.5D / 3D top-down or slight isometric fixed gameplay camera |
| Round | 3:00 regulation |
| Final phase | Up to 1:00 Final Delivery; no new prize spawns |
| Match | Configurable round wins; First to 2 is the natural default |
| Respawn | Default 2 seconds; configurable |
| Combat model | No health-bar combat. Players displace; environment kills |
| Comeback systems | No rubber-banding and no leader-targeting rules |

### Target experience

- Easy to understand, difficult to master.
- Fast rounds with frequent scoring attempts and low downtime.
- Objective-first play: players chase prizes and fight because opponents interfere.
- Readable environments with predictable patterns; chaos comes primarily from players.
- Funny, physical, high-stakes interactions without a complex combat moveset.

## 2. Design Pillars

1. **Movement Is Mastery.** Analogue movement, surface friction, dash timing, route choice, and momentum should allow experienced players to move more efficiently without making basic movement hard to understand.
2. **Simple Interaction, Deep Consequences.** The universal offensive action is Push. Its result depends on facing, momentum, hazards, surfaces, walls, carried loot, and other players.
3. **The Environment Is the Weapon.** Players primarily disrupt and reposition. Pits, water, traffic, spikes, crushers, boulders, and other hazards provide lethal outcomes.
4. **Players Create the Chaos.** Hazards are readable and prizes are telegraphed. No rubber-banding. Unpredictability comes from human decisions and physical interactions.
5. **Objective First.** Prize pursuit drives the map flow. Fighting should be opportunistic and strategically tied to scoring rather than becoming a separate deathmatch.

### Core gameplay loop

1. Spawn at a personal or team base.
2. Read active prize locations and choose a value/risk target.
3. Traverse predictable hazards, using dash, route knowledge, pickups, and environmental controls.
4. Contest routes and prizes through body-blocking, pushes, momentum, and interception.
5. Automatically pick up one prize; carrying disables Push and applies weight penalties.
6. Return through the arena while defending through movement and instant-use pickups.
7. Enter the base to bank the prize permanently.
8. A replacement prize telegraphs and spawns after a short delay; repeat until regulation ends.

**Desired gameplay ratio:** Approximately 70% traversal/objective pursuit and 30% direct interference. This is a directional tuning guardrail, not a score metric.

## 3. Player Controller

**LOCKED**

### Movement

- Fully analogue movement.
- Character always faces the current movement direction; there is no independent aim stick for pushing.
- Movement has acceleration and momentum rather than instantaneous velocity changes.
- Surface type modifies friction and therefore stopping distance, turning, and control.
- Players have solid collision and cannot overlap; body-blocking is intentional gameplay.
- Running directly into another player produces a small bump rather than allowing overlap.
- There is no jump and no aerial gameplay in Prototype Ruleset 1.0.

| Surface | Intended feel |
| --- | --- |
| Normal floor | Responsive baseline movement |
| Slippery / ice / wet | Lower friction; longer stopping distance and wider turns |
| High-resistance surface (future) | Potential slower acceleration/movement; add only if it creates readable gameplay |
| Conveyor / moving surface | Applies external movement; exact implementation is map-specific |

### Dash

**PROTOTYPE DEFAULT**

- Dash is a default player ability, available even while carrying a prize.
- Dash produces a short burst of velocity in the facing/movement direction.
- Dash becomes available after its animation finishes plus a small recovery/cooldown; about 0.5 seconds is the starting test value.
- Dashing directly into another player causes a small bump equal to roughly 25% of a normal push.
- Dash momentum contributes to a subsequent Push, creating stronger displacement.
- Prize weight reduces movement and dash effectiveness; heavier prizes produce weaker escapes.

**Controller principle:** Movement should feel authored rather than physically realistic. Physics exists to produce predictable skill expression, not simulation.

## 4. Push and Physical Interaction

**LOCKED**

### Push input

- Push uses a dedicated button.
- Pressing the button starts the push animation immediately.
- The animation contains wind-up, active shove, and recovery; animation/recovery is the primary cooldown.
- A missed push leaves the attacker committed and vulnerable to a counter-push.
- Push direction is the direction the player is facing.
- A carrier cannot Push because the prize occupies both hands.

### Knockback and momentum

**PROTOTYPE DEFAULT**

| Situation | Expected result |
| --- | --- |
| Standing / low-momentum Push | Baseline displacement of approximately one logical tile |
| Running Push | Stronger than baseline according to incoming momentum |
| Dash + Push | Approximately 1.5 tiles initially, subject to force tuning |
| Empowered Push pickup | Further increases shove force for the next three shoves |
| Dash body contact only | Approximately 0.25 of baseline shove |
| Already knocked player hit again | Direction and velocity accumulate |
| Launched player hits another player | Secondary knockback transfers with reduced energy for readability |

### Collision outcomes

- Players may be pushed while already in knockback; combined velocity should remain intuitive.
- Players can collide during knockback and create damped chain reactions.
- Walls and solid geometry stop or redirect movement according to the controller physics.
- Lethal hazards remain physical outcomes: a player shoved into a car collides and dies; a player shoved into a pit falls and dies.
- No special "push through hazard" rule exists.

**Combat identity:** The skill ceiling comes from spacing, facing, baiting, interception, momentum, and environmental positioning - not from a large attack list.

## 5. Prize and Scoring Economy

**LOCKED**

### Prize tiers

| Tier | Value | Physical read | Gameplay burden |
| --- | ---: | --- | --- |
| Small | 1 | Small model / modest glow | Little or no movement penalty |
| Medium | 2 | Larger model / stronger presentation | Moderate movement and dash penalty |
| Large | 3 | Clearly large / valuable object | Strong movement and dash penalty |
| Relic / late-game | 5+ | Exceptional model / glow / presentation | Very heavy; exact penalty tuned in playtest |

Prize value should be readable through size, model, and glow/effects only. Avoid floating value numbers over world prizes in the base presentation.

### Carrying rules

- Maximum one carried prize.
- Pickup is automatic on contact.
- A carried prize is visibly held overhead with both hands.
- Carriers can move, dash, and collect instant-use pickups, but cannot Push.
- If pushed, the carried prize drops immediately at the carrier's position and is immediately contestable.
- Players can manually drop a prize at any time.
- A tiny self-repickup prevention window may prevent a manual drop from instantly auto-recollecting.

### Automatic prize upgrade

| Current carry | Touched prize | Result |
| --- | --- | --- |
| None | Any | Pick it up |
| Lower value | Higher value | Drop the lower-value prize and automatically take the higher-value prize |
| Equal value | Equal value | Keep the current prize; do not swap |
| Higher value | Lower value | Keep the current prize; lower-value prize remains available |

### Scoring and ownership

- Entering your base while carrying automatically banks the prize.
- Banked score is permanently safe and cannot be raided.
- Dropped prizes are neutral; there is no ownership until a prize is banked.
- Kills do not award points. Disruption rewards time, route control, or prize theft.

## 6. Prize Spawning and Pickups

### Prize availability

**LOCKED**

| Players | 1-point active | 2-point active | 3-point active | Total |
| ---: | ---: | ---: | ---: | ---: |
| 2 | 1 | 1 | 1 | 3 |
| 3 | 2 | 2 | 2 | 6 |
| 4 | 3 | 3 | 3 | 9 |

- All normal point tiers are available at the same time.
- A prize zone can contain only one active prize at once.
- Each tier/zone has several handcrafted possible spawn positions; one is selected when that slot activates.
- When a prize is scored, a same-tier replacement normally appears after about 2-3 seconds.
- The next spawn location is telegraphed before the prize appears.
- Late in the round, normal replacement rules may escalate to higher-value opportunities.
- A 5-point late-game Relic can be guaranteed by default or controlled through match options.

### Pickup rules

**LOCKED**

- Pickup locations are fixed and intentionally placed along useful prize routes.
- Pickup type is randomized at those locations.
- Pickups activate immediately on contact; there is no held inventory.
- Persistent effects such as Shield or Empowered Push begin immediately and remain until consumed.
- A player carrying a prize can collect and benefit from all current pickup types.

### Prototype pickup pool

| Pickup | Prototype behavior | Status |
| --- | --- | --- |
| Shield | Invulnerability against the next damage/lethal event; consumed when it saves the player. Interaction with nonlethal pushes requires playtest | Prototype |
| Empowered Push | Enhances the next 3 shoves; charge count is tunable | Prototype |
| Speed Boost | Immediate temporary speed increase; duration and magnitude TBD | Prototype |
| Thrown Displacement Object | Immediate-use or auto-fired damaging/displacement object based on Push direction; exact behavior TBD | Prototype |
| Trap | Not included in Prototype Ruleset 1.0 | Out of scope |

## 7. Hazards, Death, and Respawn

### Hazard philosophy

**LOCKED**

- Hazards are primarily predictable patterns rather than random events.
- Hazards are lethal on contact/failure rather than dealing incremental health damage.
- Prototype has no health bar, healing loop, damage percentage, or DPS combat system.
- Hazards can affect dropped prizes. An invalid or inaccessible prize returns to the last safe area or valid position.
- Players may manipulate selected hazards through switches or environmental controls.
- Control locations should carry exposure or danger; manipulating the map is a tradeoff, not free griefing.

### Death and respawn

Death causes include pits, chasms, water, traffic, spikes, crushers, axes, boulders, and other explicitly lethal environmental elements. All causes share the same consequence and respawn flow, though presentation may vary. A carried prize resolves to the last safe valid area or position.

**PROTOTYPE DEFAULT**

- Default respawn delay is 2 seconds and configurable in match settings.
- Player respawns at their base and can move immediately.
- Respawn protection lasts until the player leaves the base area.
- Protected players should not exploit invulnerability offensively; disabling Push while protected is the recommended prototype safeguard.

**Environmental rule:** Players disrupt; the environment kills.

## 8. Match Structure and Round Flow

### Regulation

**LOCKED**

| Phase | Duration | Rules |
| --- | --- | --- |
| Regulation | 3:00 | Normal prize spawning, telegraphs, pickups, hazards, scoring, death, and respawn |
| Final Delivery | Up to 1:00 | No new prizes spawn. Remaining prizes stay playable. End early when all opportunities are banked/resolved |
| Tie Break | Sudden death | A special golden prize determines the winner among tied players |

The match timer never pauses for death, respawn, animations, or scoring.

### Late-round escalation

- Higher-value prizes may enter the respawn table late in regulation.
- Escalation is announced/readable and available equally to all players.
- A 5-point Relic may be guaranteed or configured in match options.
- Late prizes are not targeted at losing players; there is no rubber-banding.

### Match win structure

- Match length is configurable by required round wins.
- First to 2 round wins is the recommended default.
- Maps may fully change or refresh/remix between rounds depending on configuration.
- Handcrafted maps come first; modular remixes are a future goal.

**PLAYTEST / TBD:** Test whether a 60-second Final Delivery creates satisfying last-chance play or drags. Verify that the exact "all prizes resolved" end condition remains obvious.

## 9. Arena Design Rules

**LOCKED**

### Scale and travel time

- Base-to-opposite-side traversal should take no more than about 10 seconds under normal conditions.
- Initial clean cross-map target is roughly 7-8 seconds.
- A risky optimized route may be 5-6 seconds; a safer detour may approach 9-10 seconds.
- Cross-map time may eventually be configurable, but handcrafted readability comes first.

### Space and routing

- Directional target: roughly 40% safe/conflict space and 60% hazard-exposed/timing space. This is not literal floor-area math.
- Players should constantly cross or threaten each other's routes.
- Every important prize should have multiple viable approaches and return routes.
- Use several contested areas rather than one giant central prize pile.
- Each point tier should have a meaningful contested space.
- Routes should reconnect frequently; avoid four isolated player lanes.
- Pickups should support objective routes rather than pull players into irrelevant corners.
- Hazard controls should be useful but exposed enough to impose a decision cost.

### Base rules

- Bases are simple flat scoring planes with multiple entry points.
- Opponents may enter another player's base and push them there.
- Bases should not be fortresses or narrow defensive chokepoints.
- Only respawn protection temporarily makes a base safe for the respawning player.

## 10. Player-Count Scaling

**LOCKED**

| Players | Base layout | Prize count | Layout intent |
| ---: | --- | ---: | --- |
| 2 | Opposite sides / balanced head-to-head | 3 | Bias active prizes toward shared central/intersecting routes |
| 3 | Triangular / evenly distributed | 6 | Deactivate or rebalance unused-quadrant content so action remains shared |
| 4 | Four corners or evenly distributed perimeter | 9 | Primary prototype target; rotational symmetry preferred |

### Team play foundation

- Everyone normally has an individual base.
- Team modes can share a team base, including 2v2 and potential 1v3 variants.
- Manual prize dropping enables future hand-offs without a separate pass mechanic.

### World and biome identities

| World | Core identity | Example hazards / mechanics |
| --- | --- | --- |
| Dungeon | Timing, traps, slippery surfaces | Spikes, swinging axes, boulders/crushers, levers, slippery floors |
| City | Fast lanes and traffic reading | Cars, trucks, trains, construction hazards, crossings/signals |
| Ancient Empire | Large moving structures | Rolling blocks, chariots, aqueducts, collapsing routes, rotating architecture |
| Nightclub | Rhythm and displacement | Beat-driven floors, bass pulses, crowds, rotating platforms, sweeping effects |

## 11. Prototype Arena 1 - Dungeon

**PROTOTYPE DEFAULT**

The first Dungeon greybox proves the core loop before breadth. It tests movement mastery, route choice, interception, shove timing, prize value tradeoffs, surface friction, and predictable hazards.

### Map requirements

- Design around 4 players first; scale down by deactivating/rebalancing bases and spawns.
- Use rotationally symmetrical gameplay geometry for fairness and clean comparison.
- Use a handcrafted layout; modular remixing comes later.
- Target 7-8 seconds cross-map and never more than 10 seconds normally.
- Provide multiple routes from every important prize area to every relevant base.
- Use frequent intersections and several contested zones; avoid a single central dogpile.

### Hazard families

| Hazard | Primary test | Design notes |
| --- | --- | --- |
| Spike lanes | Timing | Clear warning, lethal, and recovery rhythm; one switch may alter the pattern |
| Swinging axes / blades | Movement precision | Readable moving arcs; tests dash timing and committed movement |
| Boulder / crusher traffic lane | Gap reading | Frogger-like gaps; supports interception and shove-to-hazard moments |

Slippery flooring is a movement modifier, not one of the three hazard families. Place it around meaningful contested routes, especially near higher-value extractions.

Prototype one exposed environmental control system. Recommended start: a lever changes or inverts a nearby spike corridor's timing or pattern. It changes the environment rather than directly targeting a player.

## 12. Dungeon Prototype - Objective Layout

### Prize distribution

| Tier | Active in 4P | Suggested possible spawn sites | Extraction character |
| --- | ---: | ---: | --- |
| 1 point | 3 | About 6 | Lower environmental risk but high traffic; easy score and frequent interference |
| 2 points | 3 | About 6 | One meaningful hazard sequence; bread-and-butter objective |
| 3 points | 3 | About 4-6 | High exposure and/or difficult extraction; multiple exits required |
| 5-point Relic | Late-round/configured event | Dedicated contested or equal-access site | Very heavy, visible, equal-access late-round objective |

### Functional areas

| Area | Function |
| --- | --- |
| Bases | Spawn and bank score; open multi-entry finish planes |
| Traversal lanes | Predictable environmental challenges |
| Intersection rooms | Relatively safe spaces where routes cross and interaction can breathe |
| Prize zones | Handcrafted spaces built around 1/2/3-point extraction difficulty |
| Utility points | Fixed pickup sites and exposed environmental controls along routes |

### Pickup placement and symmetry

- Use fixed spawn sites with randomized pickup types.
- Place sites on or just off useful prize routes.
- A small detour of about half a second is acceptable when meaningful.
- Keep the prototype pool small enough to understand.
- Geometry should be rotationally symmetrical. Dressing may differ by quadrant if collision, sightlines, travel time, and hazard difficulty remain equivalent.

## 13. UI, Readability, and Feedback

### World readability

- Read prize value through physical size/model and glow/effect strength.
- Make carriers unmistakable by holding the prize overhead with both hands.
- Telegraph prize spawn locations.
- Communicate hazard safe/warning/lethal timing through animation, sound, lighting, or a combination.
- Make slippery surfaces visibly different before players step onto them.
- Make pickup spawn sites learnable even when pickup type is randomized.

| State | Feedback goal |
| --- | --- |
| Respawn protection | Clearly protected until leaving base; do not rely only on HUD text |
| Shield | Obvious one-hit protection state and break event |
| Empowered Push | Show remaining charges through character/world VFX if possible; HUD counter acceptable |
| Speed Boost | Strong movement, VFX, and audio cue |
| Final Delivery | Distinct presentation; players know no new prizes will spawn |
| Sudden Death | Highly visible special prize and clear tied-player eligibility |

### HUD philosophy

- Keep the HUD lightweight; communicate as much state as possible through the arena.
- Always show score, round timer, round wins/match state, and player identity.
- Avoid inventory UI because pickups are instant-use and prizes are visible in-world.

## 14. Prototype Playtest Plan and Tuning

### Questions Prototype 1 must answer

1. Is carrying treasure fun, or does losing Push make carriers too helpless?
2. Does dash create mastery without becoming mandatory spam?
3. Does momentum-based Push feel predictable enough to learn?
4. Do body-blocking and collision create fun friction rather than frustration?
5. Are players intercepting often enough on a 7-8 second arena?
6. Do 1/2/3-point prizes create real risk/reward choices?
7. Are heavier-prize movement and dash penalties readable and worthwhile?
8. Do predictable hazards remain threatening once players interfere?
9. Does the 2-second respawn preserve momentum without trivializing death?
10. Do players pursue prizes rather than turning the round into deathmatch?
11. Does 3:00 regulation feel correct?
12. Does up-to-60-second Final Delivery create tension without dragging?
13. Does late 5-point escalation excite without becoming hidden rubber-banding?

**Primary skill signals:** Movement execution, baiting attacks, and intercepting carriers, supported by route planning, hazard timing, push accuracy, and prediction.

### Tunable variables - PLAYTEST / TBD

| System | Variables to expose |
| --- | --- |
| Movement | Base speed, acceleration, turn responsiveness, normal friction, slippery friction |
| Dash | Speed, duration, animation length, recovery/cooldown, body-bump strength, weight scaling |
| Push | Wind-up, active window, recovery, hitbox, baseline force, momentum multiplier, collision damping |
| Prizes | Tier movement/dash penalties, spawn delay, telegraph duration, drop safeguards |
| Pickups | Spawn cadence, magnitude/duration, Shield semantics, Empowered Push, projectile behavior |
| Round | Respawn delay, Final Delivery duration, escalation timing, Relic timing/value |
| Arena | Cross-map time, hazard density, safe-space size, intersection frequency, detour cost |

## 15. Future / Out of Scope for Prototype 1

- Modular or remixed layouts between rounds.
- Themes beyond Dungeon: City, Ancient Empire, Nightclub.
- Expanded team modes and team-specific scoring.
- Additional pickups, including traps, before the current pool is proven necessary and readable.
- Additional surfaces and biome mechanics.
- Advanced late-round events and playlist rules.
- Alternative spawns or shared-line modes.
- Cosmetics, progression, meta systems, and monetization.

### Explicit non-goals

- No jump or aerial movement.
- No health-bar combat or conventional combos.
- No stored pickup inventory.
- No raiding banked score.
- No rubber-banding, loser-only benefits, or leader targeting.
- No procedural map generation in the first playable.
- No trap pickup in the first playable.

### Recommended build order

1. Greybox 4-player Dungeon with movement, collision, dash, Push, pits/death, respawn, one prize, and four bases.
2. Tune controller feel and physical interactions before adding breadth.
3. Add prize tiers, weight penalties, upgrade/drop behavior, and full scoring.
4. Add the three hazard families and slippery surface.
5. Add fixed randomized pickup sites and the initial pool.
6. Add one environmental switch.
7. Add regulation, Final Delivery, sudden death, player scaling, and late Relic.
8. Run structured playtests before Arena 2 or modular map work.

**Design guardrail:** When proposing a mechanic, ask whether it deepens movement, objective routing, interception, readable environmental danger, or prize risk/reward. If not, it should probably wait.

## Appendix A. Quick Rules Reference

| Topic | Rule |
| --- | --- |
| Move | Fully analogue; surface friction affects momentum |
| Face | Always movement direction |
| Dash | Default ability; animation plus recovery; weight weakens dash |
| Jump | None |
| Push | Dedicated button; animation is main cooldown; facing determines direction |
| Body collision | Solid players; small contact bump; body-blocking intended |
| Carry | One prize, held overhead; cannot Push |
| Drop | Manual drop allowed; Push also drops carried prize |
| Upgrade | Higher-value prize automatically replaces lower-value carried prize |
| Pickup | Fixed sites, randomized type, instant activation; carriers can use them |
| Death | Environmental hazards are lethal; default respawn 2 seconds |
| Protection | Protected after respawn until leaving base |
| Score | Bank by entering base; banked score is permanent |
| Round | 3:00 regulation plus up to 1:00 Final Delivery |
| Tie | Sudden-death golden prize |
| Rubber-band | None |
| Arena | At most 10 seconds cross-map; multiple routes; frequent intersections; about 40/60 safe-to-hazard target |
| Prototype | 4-player rotationally symmetrical Dungeon; spikes, axes, boulder/crusher lanes, slippery floor, one switch |

---

Markdown conversion of `Multiplayer_Prize_Runner_GDD_v0.1.pdf`. Repeated page headers, page numbers, and the PDF table of contents were omitted for easier agent consumption; gameplay content was retained.
