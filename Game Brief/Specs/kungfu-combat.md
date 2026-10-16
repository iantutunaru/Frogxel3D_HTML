Status: agreed 2026-10-16 (grilled in 34 questions); S0 built as K01 (2026-10-16), the S0 test is next, on the
`kungfu-combat` branch.

# Kung fu combat (Lugaru-style experiment)

| Field | Value |
| --- | --- |
| Owner | Ianis |
| Branch | `kungfu-combat`, cut from `main` at `dcb2b66` (X42.06, on I42 v0.31.0) so the X42 UI work comes along |
| Builds | Their own series on the branch, `K01-<slug>.html`, `K02-…`, so they never collide with main's numbering |
| Reference | [Lugaru HD](https://store.steampowered.com/app/25010/Lugaru_HD/) |
| Assets | `assets/animations/` (committed on the branch, `bdd5220`): 26 Mixamo FBX clips, listed under Assets |
| Purpose | A **feel prototype** for the Unity game. The rules, timings and moves it proves carry over; the HTML tech can stay cheap |

## Problem

The combat feels generic, like Gang Beasts or Party Animals. Strikes don't connect: a hit is an arc-and-range check
from the attacker's facing (`inArc`, `combat.js`), with no limb involved. The designer wants combat that feels
physical, like kung fu: precise, timing-based and brutal, and is fine with the game becoming a physical fighting game.

## Success test (the keep-or-bin gate, after S4)

In a 1v1 against the sparring dummy or a friend, a fight lasts **20–60 s**, it is won by **timing and reading the
opponent, not mashing**, and a well-timed **reversal feels great to land and to receive**. If that fails at the gate,
stop and rethink before building S5–S6.

## Pillars

- **Core:** reversals; context-sensitive moves; ragdoll knockdowns; lethal, short fights; strikes that physically
  connect.
- **Nice to have:** momentum (speed and height add damage and knockback).
- **Out:** weapons and disarms. Phase returns later, once it is rebalanced.
- **Tone:** goofy, brutal, precise. Lugaru-style timing with the GDD's cute-gore slapstick payoffs.

## Design

### Simulation and scope

- **1v1 duel arena first.** King of the Hill (zone, traffic, 2–4 players) comes back only once the combat proves
  itself.
- **2.5D:** the 2D top-down simulation keeps its movement and circle collisions and gains a height (`z`) and a
  vertical speed per fighter. That allows jumps, air attacks, launches and falls. No physics engine.
- **Arena:** a small walled square (dojo yard or rooftop with fences). No traffic, no ring-outs. Walls give
  wall-splat reactions and throws into the wall.
- **Camera:** shared and never rotating. It frames both fighters (follows their midpoint, zooms with their distance)
  at a lower pitch, about 35–40° (today 55°), so height reads.
- **Facing:** free facing as today (face the move direction). Attack, Reverse and Block **snap to face the opponent**
  when they are in range. No lock-on, no strafe clips.

### Animation: baked Mixamo tracks

- A dev-only Node tool, `tools/bake-anims.mjs`, reads each FBX with the `three` package's FBXLoader (a dev
  dependency; nothing ships). It samples hand, foot, hips and head positions at 30 fps, strips root motion, scales the
  tracks to critter limb lengths, and writes compact tracks into `src/` so the single-file build stays intact.
- The tracks drive the existing hand-target pose system (`critter3D`, `ARM3`) on the 7-part rig, with blending
  between clips (today poses switch with no blending).
- **S0 runs a retargeting check** on jab, hook and roundhouse on a chibi critter. If it reads badly, fall back to
  hand-made poses with the clips as timing reference.

### Anim Lab (dev-only preview tool)

Built in S0 and extended each slice; it is the decision tool for every testing chat.
- Pick any baked clip; play it on a rat, cat, frog or penguin beside the raw Mixamo skeleton.
- Play, pause, scrub frames, change speed.
- Show the hit spheres and hurt zones, with active frames highlighted.
- Edit a move's startup, active and recovery frames live and copy the numbers out.
- Later slices: two-fighter mode, a dummy that attacks on demand, a spawn-ragdoll button.

### Hits that connect

- During a move's active frames, small **hit spheres ride the baked hand or foot track**. They test against
  **hurt zones** at real heights: **head, torso, legs**. A hit lands only if the limb reaches the zone, so a jab
  whiffs over a crouch and a sweep misses a jumper.
- The zone picks the reaction: head snaps back; torso folds and slides back; legs stumble or get swept.
- **Hit reactions are procedural:** push the struck zone along the impact direction and spring it back. Clips only if
  testing says that feels weak.
- Keep hit-stop, shake and rumble (`feedback.js`, `fx.js`); tune them per zone.

### Moves (one Attack button, context picks the move)

Tap Light and hold Heavy go: the hold check adds lag to every attack. Heavy hits come from context.

| Context | Move | Clip | Notes |
| --- | --- | --- | --- |
| Standing | jab → hook → roundhouse string | left_jab, right_hook, roundhouse_kick | Up to 3 hits; every hit reversible |
| Running | flying knee | Flying Knee Punch Combo (one move, not a string) | Hits high; ducking beats it. Replaces Push |
| Crouching | slide sweep, knocks down | Soccer Tackle | Hits low; jumping beats it |
| In the air | flying kick | Flying Kick | |
| Next to a downed foe | stomp finisher | Stomp | The only thing that hits a downed fighter |

- **Combos:** short fixed strings only, up to 3 hits, each reversible, so committing to a string is a risk.
- **Push** loses its button; the running knee takes its role.
- **Grab** stays, with throws and `counterGrab`. Default grab clip: Double Leg Takedown – Attacker (a grab into a slam
  knockdown); S5 settles it, as there is no grab-and-throw clip.

### Defence: Reverse/Block on one button

- **Press** opens a **0.15 s reversal window** (the current parry window). A strike landing inside it is caught and
  turned into a counter-throw.
- **Keep holding** = **Block**, worse than a reversal: it stops standing strikes only (sweeps go under, grabs beat
  it); each blocked hit pushes back and drains a guard meter (the current stamina code); at 0 the guard breaks into a
  stagger; about **25% chip damage** gets through.
- **Anti-mash:** after a release, no new reversal window for **0.35 s**.
- Block's hold pose: Block, Body Block or Outward Block, picked in Anim Lab. Outward Block is a candidate for the
  catch beat of a reversal.

### Reversals and counters

- Only the **counterer** gets a clip per counter type. The **victim goes ragdoll the moment they are caught**, with
  the caught limb pinned to the counterer's hand, so each counter gives the victim its own believable pose with no
  paired animation.
- **S4:** one counter, the arm-catch throw (Shoulder Throw, Aggressor), against every strike. Anim Lab compares the
  pinned ragdoll with the downloaded Shoulder Throw, Victim clip before ragdoll release; the pinned ragdoll is the
  default.
- **S5:** a leg-catch counter against kicks (candidate: Double Leg Takedown – Attacker) and an air redirect against
  flying moves (no catch: deflect, and they fall as a ragdoll).

### Knockdown and get-up

- A sweep, throw, reversal or heavy hit knocks the target down into a **ragdoll tumble**: spring-linked particles on
  the 7-part rig, extending the 2D death flop in `remains.js` into 3D.
- On the ground, after a short minimum time, the fighter picks: **get up in place**, **roll away** (direction), or
  **get-up kick** (Attack). The get-up clip follows how the ragdoll landed: getting_up_from_back or
  getting_up_from_front; kick_up for the get-up kick.
- While down, only the stomp hits them.

### Damage, KO and rounds

- **3–6 clean hits** KO; exact damage is tuned in testing.
- A KO plays the existing cute-gore deaths and dismemberment (`remains.js`).
- Match: **first to 3 round wins**. Victory plays on the round winner.
- Block stamina as a separate meter goes; the guard meter above replaces it.

### Controls (existing slots, so the settings UI and rebinding keep working)

| Action | Old slot | Keyboard 1 | Keyboard 2 | Gamepad |
| --- | --- | --- | --- | --- |
| Move | Move | WASD | Arrows | left stick |
| Attack | Light | G | . | X |
| Reverse / Block | Ability | H | , | RB |
| Jump | Push | F | / | A |
| Crouch (hold); crouch + direction = roll | Heavy | T | ; | B |
| Grab / throw | Grab | R | L | Y |
| Taunt | Taunt | Y | — | D-pad |

**Running is automatic:** full stick, or a direction held for about 0.4 s. Walk before that.

### Sparring dummy (dev-only)

A scripted dummy behind a dev flag so the designer can test solo: it stands (S1), attacks on a set or random rhythm
(S2+), and can be told to reverse or block in later slices. Not a bot: it never ships in a match build.

### Code approach

- The new combat **replaces** the old on the branch: new files go into `JS_ORDER` (`tools/build.mjs`); `combat.js`,
  `push.js`, `guard.js`, `phase.js` and `mash.js` stay in the repo but out of the build.
- King of the Hill, traffic and the old combat previews on the settings screen may break or be hidden on the branch.
  The X42 UI (menus, character select, settings) stays.
- Every source file stays under about 40 KB; `npm run check` keeps passing, with `tools/smoke.mjs` adapted to the
  duel flow where the old match flow no longer exists.

### Deviations from the GDD v0.3 and AGENTS.md (branch only)

The designer requested each of these explicitly on 2026-10-16. Nothing changes on `main` or in the GDD until the
experiment passes the gate.

| Rule | Source | On this branch |
| --- | --- | --- |
| No jump or aerial play | GDD §3, §17 (LOCKED) | Jumps, air attacks, launches (2.5D) |
| No combos; each strike hits once | GDD §17 (LOCKED) | Fixed strings of up to 3 hits |
| No bots | GDD §11, §17; AGENTS.md | A dev-only sparring dummy |
| 2–4 players, free-for-all, King of the Hill; objective first | GDD §1, §2 pillar 5, §7 | 1v1 duel arena, no zone, no traffic |
| Match first to 2 | GDD §1 | First to 3 |
| Fixed shared camera over a 2D simulation | GDD §1; AGENTS.md | Shared framing camera over a 2.5D simulation |
| Character faces its input direction | GDD §3 (LOCKED) | Snaps to the opponent on Attack, Reverse and Block |
| Push has its own button | GDD §4 (LOCKED) | Removed; the running knee replaces it |
| Defensive loadout (Block or Phase) | GDD §6 | Reverse/Block on one button; Phase returns after rebalancing |
| Code-drawn visuals, no embedded artwork | AGENTS.md | Baked motion tracks (numbers from Mixamo) embedded in `src/`; still no artwork and no loaded files |

## Slices

Each slice is one implementation chat, then one testing chat, before the next starts. Each ends in a `K`-numbered
build the testing chat plays.

- **S0 – Foundation:** the bake tool, Anim Lab, retargeting check on jab, hook and roundhouse. **Go/no-go on the
  bake approach.**
- **S1 – Movement:** 2.5D height, walk, run, jump, crouch, roll, the framing camera, the walled arena, an idle dummy.
- **S2 – Striking:** the Attack string, hit spheres against hurt zones, procedural hit reactions, damage, KO and
  rounds, a dummy that attacks on a rhythm.
- **S3 – Knockdown:** ragdoll, ground state, get-up choices, stomp.
- **S4 – Defence:** reversals with the arm-catch counter-throw, block, guard break, anti-mash. **The gate.**
- **S5 – Context moves:** flying knee, slide sweep, flying kick, grab rework, leg-catch and air-redirect counters,
  wall-splat.
- **S6 – Two-player tuning pass.**

## Assets

All in `assets/animations/` (committed on this branch only), Mixamo `mixamorig:` skeleton, 30 fps. Future downloads: **Without Skin**,
**In Place**, 30 fps. The bake tool strips root motion either way.

| Use | Clips |
| --- | --- |
| Idle, walk, run | Fighting Idle, Walking_boxing, Running |
| Jump, crouch, roll | Jump; Standing To Crouched, Crouching, Crouch To Stand; Stand To Roll, Run To Rolling |
| Standing string | left_jab, right_hook, roundhouse_kick |
| Context moves | Flying Knee Punch Combo, Soccer Tackle, Flying Kick, Stomp |
| Get-up | getting_up_from_back, getting_up_from_front, kick_up |
| Block | Block, Body Block, Outward Block |
| Counters and grab | Shoulder Throw, Aggressor; Shoulder Throw, Victim; Double Leg Takedown – Attacker |
| Round end | Victory |

Six files carry the X Bot skin (Fighting Idle, Jump, the three crouch clips, roundhouse_kick); the bake tool ignores
the mesh. No grab-and-throw clip exists; see Moves.

## S0 build note (K01, 2026-10-16)

`prototypes/K01-anim-lab.html` (`0.31.0+K01`, every X42 flag on). The game itself is unchanged; the Anim Lab is a pill
on the main menu (or open the file with `#lab`). S0's grilling (10 questions) settled how it is built:

- **Bake:** `node tools/bake-anims.mjs` (`three` 0.186 FBXLoader, a dev dependency) bakes all 26 clips at 30 fps, full
  length: 16 joints (hips, chest, neck, head, shoulders, elbows, hands, hips' legs, knees, ankles) in cm, one byte each,
  quantised per clip (≤ 1.1 cm error), 158 KB in `src/js/anim-data-1…5.js`. Root motion: the ground travel is its own
  channel; clips travelling over 10 cm play in place. Shoulder Throw, Aggressor starts facing backward and is turned.
- **Player and retarget** (`src/js/anim.js`): clips cross-fade (joints lerped, 0.12 s), queue (the string), and
  retarget per species at runtime. **Landmark** (default) maps every joint through ground, hips, shoulders, head centre
  and head top onto the critter's, with horizontal spread 0.018 R/cm: contact heights keep their zone and limbs
  stretch. **Limb reach** keeps each limb's angle at the chibi's true reach, for comparison. Elbows and knees bend; legs
  are drawn under a clip. The torso follows the chest's lean, roll and twist (capped 100°).
- **Two changes the check forced:** the torso's lean and roll are scaled ×0.5 (a human's 70° counter-lean tips the
  big-headed chibi flat; limbs keep their place), and the head turns back against the twist, eyes on the opponent
  (Mixamo gives no head yaw; without it a roundhouse looks away).
- **Anim Lab** (`src/js/animlab.js`): the four critters beside the raw skeleton; play, pause, scrub, speed, loop, fade
  to any clip, the jab → hook → roundhouse → idle string; camera presets (Side, Front, Play at 38°, Top), orbit, focus;
  the retarget sliders; the hit sphere on the move's limb (grey startup, red active, blue recovery); frame data edited
  live, with Copy for an `ANIM_MOVES` line and for the tuning. `node tools/lab-shots.mjs` saves its screenshots.
- **Tools:** `build.mjs --k K01-anim-lab` (K builds: every open experiment on, never overwritten); the smoke check
  opens the Lab, plays the string, scrubs and goes back.

**Retargeting read** (jab, hook, roundhouse, all four critters, screenshots from `tools/lab-shots.mjs`):

- **Jab: reads well.** The lead arm shoots out as a long rubber arm to about 1.3 R in front of the shoulder at face
  height; the guard hand sits at the chin. Under Limb reach it barely clears the face (the penguin's belly hides it).
- **Hook: readable, weakest.** The torso twists about 80°, so from the Side and Play cameras the critter shows its
  back and the arm sweeps behind the body; from the front it reads. The guessed active frame (12) lands at chest
  height. A lower twist cap (45–60°) is the first thing to try.
- **Roundhouse: reads after the two fixes.** The leg swings out level at torso to chin height (1.1–1.3 R); it never
  reaches the critter's head (1.95 R) because Mixamo's kick tops out at a human's shoulder. As a torso hit that suits
  the hurt zones; a head kick would need a per-move height lift. Under Limb reach it is a shin kick.
- **Hips:** the hips slide forward 0.5–0.7 R through the kick while the planted foot stays: fine in profile.
- **Timing is the real gap:** startups are 16 frames (jab, 0.53 s), 12 (hook) and 22 (roundhouse, 0.73 s), too slow
  for Lugaru-style precision. S2 needs per-move playback speed or a trimmed wind-up.

**Go:** bake the clips and play them through the Landmark retarget; keep the clips as timing reference only where the
S0 test finds a pose that reads badly. Open for the S0 test: twist cap, lean ×, spread, active frames (`ANIM_MOVES`
holds first guesses), the frog's and penguin's reads, and whether the long startups feel fixable by speed.

## Tickets

- [x] Design grilling (2026-10-16): this spec
- [x] S0 build: bake tool, Anim Lab, retargeting check → **go** (K01, 2026-10-16; see the S0 build note)
- [ ] S0 test
- [ ] S1 build: movement, camera, arena, idle dummy
- [ ] S1 test
- [ ] S2 build: striking, hit zones, KO and rounds, rhythm dummy
- [ ] S2 test
- [ ] S3 build: knockdown ragdoll and get-up
- [ ] S3 test
- [ ] S4 build: reversal and block
- [ ] S4 test: **gate**, run the success test
- [ ] S5 build: context moves, grab, extra counters, wall-splat
- [ ] S5 test
- [ ] S6: two-player tuning pass
