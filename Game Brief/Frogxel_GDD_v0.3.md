# Frogxel

**Game Design Document v0.3. Draft for designer review**
**Genre:** Competitive 2–4 player local party arena game

> Brawl for the zone in the middle of a busy storybook avenue. Shove rivals into traffic or off the map, trade strikes and throws, block or slip through their attacks, and hold the zone alone long enough to win the round.

| Field | Value |
| --- | --- |
| Document version | 0.3 (draft) |
| Reference build | I39 (v0.28.0) |
| Primary mode | King of the Hill, free-for-all |
| Arena | City avenue, styled as a pastel storybook town |
| Default round | First to 20 s of solo zone time; match is first to 2 round wins |
| Status | Design authority for the HTML prototype. Replaces v0.2 |

## 0. Document guide

This GDD says what the game *is*.
- `Roadmap.md` says what must be proven next.
- `Build_Register.md` says what each build contains.
- `Playtests/` holds the evidence.
- `Specs/shipped/` holds the detailed spec of each experiment that fed I39.
- The final game is built in Unity. This document describes the HTML prototype that proves the design (see `Roadmap.md` → Purpose and scope).

**Values.** Defaults are I39's `DEFAULTS`. Setting names are given in `code` so values can be traced in the build.

### Decision status

| Status | Meaning |
| --- | --- |
| **LOCKED** | Intended rule. Change only when a playtest gives a strong reason, and record the change in `Roadmap.md`. |
| **PROTOTYPE DEFAULT** | Current behaviour or value; expected to be tuned. |
| **PLAYTEST / TBD** | Deliberately unresolved; answered by the playtest gate. |
| **PARKED** | Out of the current build, kept for a named milestone. |

A rule becomes LOCKED only after it passes the playtest gate in `Roadmap.md`. Rules that carried over unchanged from v0.2 keep their label. Rules that are new or changed since v0.2 start as PROTOTYPE DEFAULT.

### History

- `Frogxel_GDD_v0.2.md` (I38: shove-only King of the Hill) is frozen. `Multiplayer_Prize_Runner_GDD_v0.1.md` (Dungeon prize-runner) is frozen; its designs return through the PARKED sections below.
- I39 broke four LOCKED rules of v0.2, and both designers signed it off on 2026-10-06. v0.3 reverses those rules formally; the decisions are recorded in `Roadmap.md` → M1.

### Changes from v0.2

| Area | v0.2 | v0.3 | Since |
| --- | --- | --- | --- |
| Combat model | No health; contact with traffic is lethal | 100 HP health pool; strikes, throws and traffic deal damage | X38.06 |
| Offensive verbs | Push only (Pillar 2) | Push, Light, Heavy, Grab and Throw | X38.06 |
| Players hurting each other | Not possible | Strikes and throws deal damage; Push still deals none | X38.06 |
| Health-bar combat | Non-goal | Health bars shown; still no combos | X38.06 |
| Defence feel | Mashing punished; 0.5 s parry cooldown | Mash-tolerant parry, Phase safe exit and entry minimum, defence cues | X38.01 |
| Phase pad button | R2 | R1, like Block | X38.08 |
| Death causes | Vehicle overlap only | 0 HP, or out of bounds for 3 s | X38.06, X38.11 |
| Arena edges | Fenced plazas; hard ends | Building rows; soft side edges with an out-of-bounds timer | X38.11 |
| Look and tone | City styling; restrained effects | Pastel storybook town; cute-gore slapstick | X38.07 |
| Join flow | Join card with loadout | Character select, ready, hold to start; optional tutorial | X38.02, X38.08 |
| Match end | Results screen | Round tally, awards and a crown for the last round's winner | X38.09 |

### Open experiments

These test changes to v0.3 rules. Until one is adopted into an integration build, the rule it touches stays as written here and is marked PLAYTEST in its section.

| ID | Tests | Touches |
| --- | --- | --- |
| X39.01 | Doubled health and damage; flat per-vehicle damage; a stagger with traffic grace instead of the fling; authored traffic waves; instant resume | §5, §8, §11 |
| X39.02 | Four traffic modes (Classic, Steady, Waves, Random) in one build | §8 |
| X39.03 | Rendering performance and Quality levels; rules identical | §13 |
| X39.04 | A fixed-camera WebGL2 3D view; rules identical | §1 View, §17 |

## 1. Game overview

**LOCKED** unless marked.

**Player promise:** "I understand what to do in seconds, but spacing, push timing, strike and grab reads, defence reads, and traffic reading keep getting better the more I play."

### High concept

2–4 local players fight over a single zone on a city avenue. Only a player alone in the zone makes progress. Players shove, strike, grab and throw each other; traffic and the map's edges hit hardest. A shove into a truck, a parried strike, or a well-timed phase decides who holds the zone.

### Core format

| Item | Design | Status |
| --- | --- | --- |
| Players | 2–4 local players (gamepads and shared keyboard), free-for-all | LOCKED |
| View | Fixed shared 2D gameplay view (the Unity camera is an open question; X39.04 tests a 3D view) | LOCKED for HTML |
| Round | First to `zoneFillTime` 20 s of solo zone time | PROTOTYPE DEFAULT |
| Match | First to `roundWins` 2 | LOCKED (configurable) |
| Respawn | `respawnDelay` 2 s | PROTOTYPE DEFAULT |
| Combat model | `maxHealth` 100. Strikes, throws and traffic deal damage; Push displaces without damage; 0 HP or out of bounds kills | PROTOTYPE DEFAULT |
| Comeback systems | No rubber-banding and no leader targeting | LOCKED |

### Target experience

- Easy to understand, difficult to master.
- Short, readable fights over one clear objective.
- Readable, predictable hazards. The chaos comes from players.
- Funny, physical, high-stakes moments without a complex moveset.
- **Cute-gore slapstick:** deaths are cartoon jokes, never grim. **PROTOTYPE DEFAULT.** The specific art style (storybook town, chibi critters) is a Unity art-direction question (`Roadmap.md`).

## 2. Design pillars

1. **Positioning is mastery.** Spacing, facing, timing, and traffic reading separate good players. **LOCKED**
2. **Small moveset, deep reads.** *Replaces "one offensive verb" (2026-10-06).* Push displaces, strikes and throws damage, and one defensive loadout answers both. Results depend on charge, momentum, facing, traffic and the rival's defence. **PROTOTYPE DEFAULT**
3. **The environment hits hardest.** *Replaces "players shove; traffic kills" (2026-10-06).* Traffic and the edges are the biggest threats, so a shove into a truck or off the map beats trading blows. A well-timed parry can turn a car aside. **PROTOTYPE DEFAULT**
4. **Players create the chaos.** Hazards are telegraphed and patterned. No random hazards, no rubber-banding. **LOCKED** (X39.02's Random traffic mode tests this pillar.)
5. **Objective first.** Kills score nothing; they only feed awards and stats. Fights happen because someone is in the zone. **LOCKED**

**Design guardrail:** Before proposing a mechanic, ask whether it deepens spacing, push, strike and defence reads, traffic interaction, or zone control. If it doesn't, it should probably wait.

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
- Walking while charging a push is slowed to ×`pushChargeMoveScale` 0.6. Walking during a Light strike is slowed to ×`lightMoveScale` 0.5; a Heavy roots the attacker.
- One action at a time: pressing an attack or Grab cancels a push charge for free. No attacking or grabbing while blocking.

### Knockback

**PROTOTYPE DEFAULT**

- Knockback decays with friction and ends below `knockbackStopSpeed` 5 u/s.
- A knocked-back player can steer the slide by up to `knockbackSteerRate` 120°/s, without gaining speed.
- During knockback: no walking, pushing, attacking or new facing, and any charge is cancelled. A knocked-back player is immune to strikes and grabs.
- Knockback that hits an obstacle loses that component of its velocity (counted as an obstacle slam). `slamDamage` 0: slams deal no damage by default.

### Dash

**CUT** (2026-10-04). Removed in I38.

## 4. Push

**LOCKED:**
- Push has its own button.
- Push goes in the facing direction.
- A missed push leaves the attacker committed.

**PROTOTYPE DEFAULT:** everything below.

Push deals **no damage**. It is the escape and the space-maker: its knockback cancels wind-ups, recoveries and grab start-ups, and pushing either member of a grapple frees the victim and knocks both apart.

### Charges and charging

- The player has `pushCharges` 2. Each refills over `pushRecovery` 1.1 s, one at a time.
- At least `pushMinGap` 0.2 s separates pushes.
- Hold to charge, release to fire (`pushChargeEnabled`).
- A tap gives `pushChargeMin` 0.35 strength. A full charge takes `pushChargeTime` 0.8 s along a log curve (`pushChargeCurve` 8) and gives a ping. A ring around the charger shows the charge to everyone (`fxChargeRing`).
- A cancelled charge costs nothing. These cancel a charge: raising Block, entering Phase, starting an attack or Grab, flinch, knockback, stun, a car parry, or death.
- Spawn-protected, flinching and held players can't push.

### Lunge and force

- Push lunges forward. A full charge covers `pushLungeDistance` 300 u in `pushLungeDuration` 0.25 s; weaker charges travel proportionally less.
- The lunge slides along walls and passes over hurdles. Solid obstacles and low walls stop it.
- Force = (`pushForce` 2000 + `pushMomentumScale` 0.42 × pre-lunge speed along the facing) × strength. The lunge's own speed adds no force.

### Contact outcomes

| Target state | Result |
| --- | --- |
| Normal | Knockback. The attacker takes kill credit (§8) |
| Already in knockback | Immune. The attacker stops: a miss |
| Blocking | Blocked. The target pays stamina; the attacker stops: a miss |
| Parry window open | Parried. The attacker is stunned (§6) |
| Phasing | The lunge passes through and continues |
| In a grapple | The victim is freed; both are knocked apart |
| No contact | Miss |

## 5. Melee and health

**PROTOTYPE DEFAULT.** New in I39 (X38.06). Detail: `Specs/shipped/X38.06-melee-health.md`.

### Health

- `maxHealth` 100, full at every round start and respawn.
- 0 HP is a death with the normal respawn (§8).
- `healthRegen` 0 (off). When above 0, regen starts `healthRegenDelay` 4 s after the last damage.
- **PLAYTEST:** X39.01 doubles health and every damage value (200 HP), keeping hits-to-KO between players.

### Strikes

|  | Light | Heavy |
| --- | --- | --- |
| Damage | `lightDamage` 17 (6 hits to KO) | `heavyDamage` 50 (2 hits) |
| Start-up / active / recovery | 0.07 / 0.08 / 0.18 s | 0.40 / 0.10 / 0.45 s |
| Arc, reach past the body | 70°, 45 u | 100°, 70 u, plus a 60 u step |
| Knockback | 250 | 1000 |
| Victim flinch | 0.15 s | 0.35 s |
| Attacker movement | Walks at 50%; facing locks at start-up | Rooted; turns at 180°/s through wind-up |

- A strike hits every valid player in its arc once. A hit flinches the victim, cancelling their charge, wind-up or grab start-up.
- No combos (§17).

### Grapple

- **Grab:** `grabStartup` 0.12 s, `grabReach` 30 u, `grabMissRecovery` 0.4 s on a miss. Takes the nearest valid player.
- **Hold:** the grabber walks at ×`grabDragScale` 0.5, dragging the victim in front. Auto-release after `grabHoldTime` 2 s drops the victim at the grabber's feet.
- **Throw:** Push while holding. Full-charge push force in the facing direction plus `throwDamage` 10. Spends no push charge. Thrown players steer at ×`throwSteerScale` 0.5. A throw into traffic credits the thrower.
- **Break:** the victim mashes any button; `grabBreakPresses` 6 presses free them.
- **Counter:** pressing Grab within `grabCounterWindow` 0.2 s of being grabbed flips the roles.
- `grabImmunity` 0.6 s after any release. A grabber can't be grabbed.
- A held victim doesn't count in the zone and can't block or phase. The grabber counts.
- Striking or pushing either member, or a car hitting either member, releases the victim.

### Shared stamina

`sharedStamina` on: attacks are paid from the loadout's meter (Block stamina or Phase meter).
- Light `staminaLightCost` 0.1, Heavy `staminaHeavyCost` 0.3, Grab `staminaGrabCost` 0.2. The throw is free.
- Not enough stamina refuses the move with a "tired" cue.
- Attacks never cause Break or Exhaustion. Any spend restarts the regen delay.

### Against the loadouts

| Defender | Light / Heavy | Grab |
| --- | --- | --- |
| Blocking | Absorbed; costs `blockLightCost` 0.2 / `blockHeavyCost` 0.6 stamina | Ignores Block |
| Parry window open | The striker is stunned | Can't be parried |
| Phasing | Can't be struck | Can't be grabbed |

Phasers can't attack or grab.

## 6. Defensive loadout

**PROTOTYPE DEFAULT.** Balancing the two loadouts against each other is **PLAYTEST**.

- Each player picks one loadout on character select (up/down; Block by default).
- The loadout lasts for the whole match.
- Ability input: H, `,`, or a gamepad shoulder button. Both loadouts default to R1 (`blockPadButton` 0, `phasePadButton` 0); 1 moves either to R2.

### Block & Parry

**Block**
- Hold to raise. The blocker is planted: no walking, pushing or attacking, but facing still follows input.
- Raising Block brakes your own slide and cancels your own lunge.
- **Stamina** (0–1):
  - Holding drains it fully over `blockDuration` 2 s.
  - Each raise costs `blockStartCost` 0.1.
  - Each absorbed push costs `blockHitCost` 0.45; absorbed strikes cost as in §5.
  - Attacks spend it too (§5).
  - It refills over `blockRegenTime` 3 s, starting `blockRegenDelay` 0.4 s after release.
- At 0 the block **breaks**: a `blockBreakTime` 2 s lockout, and a fresh press is needed.

**Parry** (mash-tolerant since X38.01)
- Every raise opens a full `parryWindow` 0.15 s, even a tap (`mashParry`).
- A push or strike that lands in the window:
  - stuns the attacker for `parryStunTime` 0.8 s (rooted, block dropped);
  - drains `parryStaminaDrain` 0.3 from a Block-loadout attacker;
  - costs the parrier nothing.
- A window that closes without a parry is a whiff. It costs `parryWhiffCost` 0.15 stamina on top of the raise cost. There is no cooldown (`parryCooldown` 0).
- Pushing a stunned player ends their stun (a parry punish). Any hit or grab ends a stun.
- Cues: a parry-ready diamond and HUD pip, with a chime when it returns after a break (`fxParryReady`); a visible whiff (`fxParryWhiff`).

**Car parry** (`carParryEnabled`, `carParryTrucks`)
- A vehicle touching a player whose parry window is open is destroyed. This applies to trucks too while `carParryTrucks` is on.
- Requirements: the player is alive, not spawn-protected, and not phasing.
- The parrier stops dead and clears any kill credit held on them.
- Other frogs saved by the parry are counted.
- Whether trucks should be parryable is PLAYTEST.

### Phase (hold)

- Hold to phase. A phasing player passes through other players, pushes, strikes, grabs and vehicles, but walls and obstacles still block them.
- Phasers **can't push, charge or attack** and **don't count in the zone**. Their own zone fill pauses.
- The meter lasts `phaseDuration` 1.5 s and refills over `phaseRegenTime` 3 s, starting `phaseRegenDelay` 0.5 s after going solid. Attacks spend it too (§5).
- Starting Phase needs at least `phaseMinEnter` 0.15 of the meter.
- Running dry is **Exhaustion**: a `phaseBreakTime` 1.5 s lockout.
- The ghost flickers for the last `phaseWarnTime` 0.25 s.
- Phase can't start during your own lunge, while stunned, while held, or during knockback (`phaseDuringKnockback` off).
- **Safe exit** (`phaseSafeExit` on): a phaser never turns solid inside a vehicle; they stay a ghost until clear. Off restores v0.2's rule, where turning solid inside a vehicle kills.

## 7. Mode: King of the Hill

**PROTOTYPE DEFAULT.** King of the Hill is the M1 test mode (`Roadmap.md` → M1).

### Zone

- A circle at the arena centre, on the avenue, with `zoneRadius` 90.
- A player counts as inside if they are alive, not phasing, not held, and their centre is in the circle.
- **Alone inside:** fill rises 1 per second.
- **Two or more inside:** contested; everyone's fill pauses.
- **Outside or dead:** fill drains at `zoneDrainRate` (default 0, so fill holds).
- The first player to `zoneFillTime` 20 s wins the round immediately. Fill resets each round.
- **Eviction credit:** the last lone holder is "king". Pushing the king out, or into a fatal hit, credits the pusher with an eviction.

### Round and match

- Each round opens with a 3 s countdown. Traffic runs during it; players are frozen. (PLAYTEST: X39.01 keeps the road empty through the countdown when waves are on.)
- Spawn rotation:
  - 2 players alternate between opposite pad pairs each round.
  - 3 players rotate which pad is skipped.
  - 4 players use every pad.
- **Time limit** (`roundTimeLimit`, 0 = off): when time runs out, the highest fill wins. A tie goes to **overtime**, which ends the moment one player strictly leads.
- **Round end:** an iris closes on the winner (`irisOut`), then the round tally shows each player's pips. Continue unlocks after 1 s.
- **Crown:** the last round's winner wears a crown. It is cosmetic: it pops off as a part when the wearer dies and returns on respawn.
- **Match end:** the match is first to `roundWins` 2. The awards screen shows "NAME WINS!", a storybook moral (`moralCard`), placings, and up to 3 award pills per player. Then: Rematch, Character Select or Main Menu.
  - Each award goes to the one player who leads its stat over the match; ties give it to nobody. Players with none get a filler award. The list (22 awards) is in `Specs/shipped/X38.09-match-polish.md` and `X38.11-readable-bounds.md`.
- **Round structure is PLAYTEST** (`Roadmap.md` → M1): keep the 20 s fill with respawns, or move to shorter one-life rounds.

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

Before reviving it, decide how carrying interacts with the defensive loadouts, with strikes, and with grab and throw.

## 8. Hazards, death, and respawn

**LOCKED:**
- Hazards are patterned and telegraphed, never random events.
- Kills score no points.

**PROTOTYPE DEFAULT:** everything below.

### Traffic

- Vehicles spawn and despawn hidden inside side tunnels under raised decks.
- The exit lane glows in the coming vehicle's colour `carTelegraphLead` 0.6 s before it emerges. A lane-coloured ring or "!" marks any player a vehicle will reach within `carThreatLead` 0.5 s (`fxCarThreat`).
- **Cars:** `carSpeed` 260, every `carSpawnInterval` 3.2 s (± `carSpawnJitter` 0).
- **Trucks:** `truckChance` 20% of cars, twice as long, mass 2.
- **Sport cars:** inner lanes only, ×`sportCarSpeed` 2.4 speed.
- **Car damage** = `carDamage` 40 × mass (taxi 1, sport 1, truck 2) × lane speed ÷ `carSpeed`: about taxi 40, truck 80, sport 96. `carsLethal` (off) restores instant death.
- **Car hits:** a survivor is flung at 45°, forward with the car and toward the nearer lane edge, with speed scaled by damage (`carHitForce` 20), and ignores that car afterwards.
- **PLAYTEST:**
  - X39.01: flat damage and speed per vehicle type, trucks in the slow lane, and a short stagger with traffic grace instead of the fling.
  - X39.01 and X39.02: authored traffic waves (rush, lull, warning) instead of steady lanes; X39.02 compares Classic, Steady, Waves and Random.

### Death

A player dies when:
- their health reaches 0 (strikes, throws, traffic);
- they stay out of bounds for `oobKillTime` 3 s (§9).

Phasing through a vehicle is safe (§6 safe exit).

**Kill credit:** the last attacker (strike, throw or push) within `killCreditTime` 3 s gets the KO. A KO stamp goes on their card, and "KO BY" or "PUSHED BY" on the victim's. Kills score nothing.

### Respawn

- Respawn after `respawnDelay` 2 s at your base pad, with full health, full charges and a full stamina or phase meter. A warning shows for the last `respawnWarnTime` 0.6 s.
- **Spawn protection** lasts until your centre leaves the pad. While protected you're immune to traffic and damage, and can't be grabbed, but you can't push, attack, grab or car-parry. You *can* still be pushed, and the out-of-bounds timer still runs.

## 9. Out of bounds

**PROTOTYPE DEFAULT.** New in I39 (X38.11). Detail: `Specs/shipped/X38.11-readable-bounds.md`.

- `sideEdges` 1 (**Soft**, the default): a dashed line `oobDepth` 100 u in from each end of the arena marks a soft limit. Past it lies a dimmed apron of road and kerb up to the tunnel mouths. The deck coping at the arena's end is the hard stop.
- A living player whose centre stays past the line for `oobKillTime` 3 s dies. Stepping back in resets the timer. Coming back with under 1 s left is a close call (PHEW!).
- **Warning:** the body blinks faster as time runs out, with a tick per blink, a ring, and a 3-2-1 above the head.
- Spawn protection, phasing and grapples don't stop the timer. Car hits in the apron still count; whichever death comes first counts.
- **Ring-out credit:** whoever held kill credit at any moment while the victim was out gets it.
- `sideEdges` 0 (**Wall**): a kerb wall on the same line, with a low barrier across the road that traffic drives over. The play area is identical. Soft versus Wall is PLAYTEST.

## 10. Arena 1: City avenue

**PROTOTYPE DEFAULT.** More arenas come in M3 (`Roadmap.md`).

- One west–east avenue through the centre. Traffic keeps right.
- 3 lanes each way, 80 u wide. The inner lanes are sport-only.
- **Median removed** (`medianWidth` 0) by the 2026-10-04 decision. The zone sits on the centre line.
- Plazas north and south, ending 190 u from each kerb at **building rows** (shopfronts and a town hall to the north, roofs to the south) that replace v0.2's fences on the same line. Each plaza has 2 spawn pads (±250 u along the avenue, 100 u from the kerb).
- Traffic comes out of tunnels under raised paved decks at each end. Everything outside the play floor is dimmed.
- **Street furniture** is mirrored into four quarters. `obstacleDensity` Sparse is the default.

| Class | Examples | Walking | Knockback | Push lunge |
| --- | --- | --- | --- | --- |
| Solid | Lamps, trees, bins | Blocked | Blocked | Blocked |
| Low wall | Benches, café | Blocked | Blocked | Blocked |
| Hurdle | Hedges, flower beds | Blocked | Blocked | Passes over |

- `worldZoom` 1.35 sets the arena scale (1630 × 1333 u).
- **Look:** a pastel storybook town (X38.07, X38.10, X38.11) with the same layout and collision as the City avenue.

**Arena rules from v0.1 §9 still apply (LOCKED):**
- multiple approaches to the objective
- frequent route crossings
- no fortress bases
- crossing the map takes at most about 10 s

## 11. Players, input, and spawns

**LOCKED:** 2–4 local human players, gamepads plus a shared keyboard, no bots.

- 4 slots, each with a fixed colour, name and spawn: P1 Azure, P2 Ember, P3 Moss, P4 Violet.
- Each player picks a critter (rat, cat, frog or penguin). The pick is cosmetic and duplicates are allowed.
- Esc or Start pauses the game. So does hiding the browser tab. Resuming runs a 3 s countdown (PLAYTEST: X39.01 resumes instantly).

| Verb | Keyboard 1 | Keyboard 2 | Gamepad |
| --- | --- | --- | --- |
| Move | WASD | Arrow keys | Left stick |
| Push (hold to charge) | F | `/` | A |
| Ability (Block or Phase) | H | `,` | R1 (or R2) |
| Light | G | `.` | X |
| Heavy | T | `;` | Y |
| Grab | R | L | B or L1 |
| Throw | Push while holding | Push while holding | A while holding |
| Pause | Esc | Esc | Start |

- Both keyboard schemes are rebindable on the Key Bindings page (§12). Gamepad buttons are fixed except the ability's R1/R2.
- `-` and `=` change the music volume. F3 shows the debug overlay.

Team play is PARKED for M5. The v0.1 §10 team foundation still applies.

## 12. Front end and onboarding

**PROTOTYPE DEFAULT.** New in I39 (X38.02, X38.08). Player-facing onboarding is game UI, not a test guide.

- **Main menu:** Play, Key Bindings, Settings, Audio.
- **Character select** ("Choose your critter"):
  - Join with Push or a move key, or A on a gamepad.
  - Left/right picks the critter; up/down picks the loadout; Light toggles the tutorial.
  - Push readies; Block unreadies or leaves.
  - When at least 2 players are joined and all are ready, holding Enter or Start for `startHoldTime` 3 s fills the start circle and starts the match.
  - Overlays: Controls (C or Y) and Tips (Tab or Select).
- **Tutorial:** off by default, set per player. In round 1 it shows bubbles in order: Move, Push, Ability, Light·Heavy·Grab, then the zone goal. Each bubble reads the live binding.
- **Key Bindings:** rows for every action; columns for Keyboard 1, Keyboard 2 and Gamepad. Binding a key already in use swaps the two. Esc, Enter, Tab, F3, `-`, `=` and OS keys are reserved. Holding Backspace for 1 s restores the defaults. Bindings travel in the settings and results JSON as `keyBindings` and reset on reload.

## 13. Readability and feedback

**LOCKED:**
- distinct player colours
- telegraphed hazards
- state visible on the character first
- a lightweight HUD

**PROTOTYPE DEFAULT:**
- **On the character:**
  - critter avatar in the slot colour
  - charge arrow and charge ring
  - block bubble that shrinks with stamina; parry-ready diamond
  - phase ghost and arc
  - stun stars
  - protection bubble
  - health bar under the avatar when below full (`fxHealthBars`); damage-look tiers at 75/50/25% (`fxDamageLook`)
  - out-of-bounds blink, ring and countdown
- **HUD:**
  - Tall player cards in the side gutters when the window is at least 1.4:1; strip cards otherwise. Cards show the portrait, fill, health, charge pips, ability meter, status and stamps (PARRY, KO).
  - A cream clock at top centre with a ROUND ribbon and a zone pill (OPEN / X HOLDS / CONTESTED).
- **Effects stay readable:** hit-stop (`hitStopMs` 70), screen shake, rumble and damage flashes scale with damage. Comic bursts (SPLAT!, YEET!, KA-POOF!…) are small and neutral and sit under players and traffic.
- **Cute gore** (`goreLevel` 2 Full; 1 Cartoon; 0 Off) is cosmetic only. Deaths play by cause: ragdoll, head off, dismemberment, truck burst. Parts and the crown can be kicked, grabbed and thrown; a thrown part bonks for no damage. Detail: `Specs/shipped/X38.07-slapstick-gore.md`.
- **Audio:** master, effects, voice and music channels. Music plays at `musicVolume` 0.15 and dips on every death by `musicDuck` 0.65.
- **Build label:** shown in the main menu, the pause menu, the page title and the JSON exports, not on the gameplay HUD.

## 14. Settings and playtest data

These follow AGENTS.md. Settings sections:
- Score
- Lobby
- Round & Zone
- Movement
- Push
- Block & Parry
- Phase
- Combat
- Traffic
- Streets & Furniture
- Bounds
- Death & Respawn
- Slapstick
- Display

Results JSON stat groups:
- Shared
- Push
- King of the Hill
- Block & Parry
- Phase
- Combat
- Grapple
- City
- Death & Respawn
- Slapstick
- Bounds

The match block also records characters, loadouts, tutorials, the crown holder and the awards; each round records its moral and who wore the crown.

The prize statistics (`prizesBanked`, `prizesDropped`, `carrierInterceptions`, `timeCarrying`) stay as shared fields for when Prize Runner returns. Every export carries the `BUILD` stamp (`Build_Register.md` → Version rules). The required per-player stats sit behind a Stats pill on the round tally and awards screens.

## 15. Variation layer

**PARKED / PLAYTEST** (M4). Power-ups are **not confirmed**. Depth may come from power-ups, more loadouts, or both. The v0.1 §6 pickup pool (Shield, Empowered Push, Speed Boost, thrown object) is the starting candidate list. Pickups were removed in I10.

Boomerang Fu benchmark: its power-ups stack and persist across rounds. That only pays off with short rounds, so this depends on the round-structure decision (§7).

## 16. Open questions

PLAYTEST. These are tracked in `Roadmap.md` → M1.

1. Are Block & Parry and Phase balanced as loadouts?
2. Should trucks be parryable?
3. Round structure: a 20 s fill with respawns, or short one-life rounds?
4. Do the moveset and the loadouts read clearly at 4 players with size-2 avatars?
5. Does every verb earn its button? Check per-verb use in the Combat stats; Light and Heavy are the likeliest pair to merge.
6. Health and damage scale: I39's 100 HP or X39.01's doubled 200?
7. Traffic pattern: steady, waves or random (X39.02)?
8. Car hits: the fling, or a stagger with traffic grace (X39.01)?
9. Does melee pull fights off the zone?
10. Side edges: Soft or Wall (X38.11)?
11. Does the zone produce fights rather than turtling, with drain at 0?

Still relevant from v0.1 §14:
- Is charged Push predictable enough to learn? (v0.1 Q3)
- Does body-blocking create fun friction rather than frustration? (v0.1 Q4)
- Do predictable hazards stay threatening once players interfere? (v0.1 Q8)
- Does the 2 s respawn keep momentum without trivialising death? (v0.1 Q9)

## 17. Non-goals

**LOCKED**

- No jump or aerial movement.
- No conventional combos or combo strings. Each strike hits once.
- No rubber-banding, loser-only benefits, or leader targeting.
- No bots in the HTML prototype.
- No procedural maps in the HTML prototype.
- No online play, unlockable cosmetics, or progression in the HTML prototype. These are Unity open questions in `Roadmap.md`.
- No 3D in the main HTML prototype. X39.04 tests a 3D view as an experiment that feeds the Unity camera question.

## Appendix A. Quick rules reference

| Topic | Rule |
| --- | --- |
| Goal | Be alone in the zone; first to 20 s wins the round, first to 2 rounds wins the match |
| Move | Instant analogue movement; face your input |
| Push | Hold to charge, release to lunge; 2 charges; no damage; ineffective against knocked-back, blocking, or phasing targets |
| Strikes | Light (17) and Heavy (50); each hits once; paid from your loadout meter |
| Grab | Grab, drag, then Push to throw (10); victims mash to break or counter on time; ignores Block |
| Health | 100 HP; full on respawn; no regen |
| Loadout | Block & Parry (stamina; mash-tolerant parry stuns attackers and destroys cars) **or** Phase (pass through everything except walls; can't attack or score) |
| Knockback | Steerable slide; obstacles absorb it |
| Death | 0 HP, or 3 s out of bounds; last attacker within 3 s gets the KO |
| Respawn | 2 s at your pad; protected until you leave it; can't attack while protected |
| Score | Kills score nothing; only solo zone time counts |
| Ties | Overtime when a round time limit is set |
| Arena | Storybook City avenue, 3 lanes each way, sport inner lanes, building rows, soft side edges, street furniture, no median |
| Cut | Dash |
| Parked | Prize Runner (M2), Dungeon and other arenas (M3), pickups (M4), teams (M5) |
