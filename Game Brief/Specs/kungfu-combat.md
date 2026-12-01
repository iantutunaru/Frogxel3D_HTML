Status: agreed 2026-10-16 (grilled in 34 questions); S0 built as K01 and fixed as K02, and its test passed on K02
(2026-10-16): **go** on the bake. S1 built as K03 and its test passed (2026-10-16). S2 built as K04 and its test passed
(2026-10-16). S3 built as K05 and its test passed
(2026-10-17). S4 built as K06 and its test passed the
keep-or-bin gate (2026-10-17): **keep**. S5 built as K07 (2026-10-17); its test (2026-10-17) found visual bugs and refinements, so an S5
refinement design session (2026-10-18) split its notes into two fix builds: K08 (play), built 2026-10-18 and
under test, then K09 (look), on the `kungfu-combat` branch.

# Kung fu combat (Lugaru-style experiment)

| Field | Value |
| --- | --- |
| Owner | Ianis |
| Branch | `kungfu-combat`, cut from `main` at `dcb2b66` (X42.06, on I42 v0.31.0) so the X42 UI work comes along |
| Builds | Their own series on the branch, `K01-<slug>.html`, `K02-…`, so they never collide with main's numbering |
| Reference | [Lugaru HD](https://store.steampowered.com/app/25010/Lugaru_HD/) |
| Assets | 26 Mixamo FBX clips, listed under Assets. Kept out of the public repo (Mixamo's terms bar redistributing raw files): to re-bake, download them from mixamo.com into `assets/animations/` (gitignored) |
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

**K08 changed this layout** (S5 test, round 1): Split strike buttons (X jab, Y hook, B kick), A jump, RT crouch, LT
run (held), RB Reverse/Block, LB grab; K07's layout stays as Strike buttons One and Run input Auto. See the S5 fix
build note (K08).

### Sparring dummy (dev-only)

A scripted dummy behind a dev flag so the designer can test solo: it stands (S1), attacks on a set or random rhythm
(S2+), and can be told to reverse or block in later slices. Not a bot: it never ships in a match build.

### Code approach

- The new combat **replaces** the old on the branch: new files go into `JS_ORDER` (`tools/build.mjs`); `combat.js`,
  `push.js`, `guard.js`, `phase.js` and `mash.js` stay in the repo but out of the build.
  **Amended in S1's grilling:** those five files feed 160 symbols to 25 other files (HUD, effects, previews, menus), so
  they stay in the build as dead code: the duel never calls them. Each leaves the build in the slice that replaces its
  callers (S2 damage and HUD, S4 guard, S5 grab and push). **S2:** combat.js left; its old strikes went with their dead
  callers, and the rest moved to the files that leave later (guard cues to guard.js, grab and damage tunes to
  grapple.js, King of the Hill's death and damage to push.js). **S5:** push.js, grapple.js and mash.js left (with
  movement.js and rules.js); phase.js stays, dead until Phase returns.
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

All in `assets/animations/` (local only, gitignored; download from mixamo.com), Mixamo `mixamorig:` skeleton, 30 fps. Future downloads: **Without Skin**,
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

## S0 test, round 1 (K01 → K02, 2026-10-16)

The designer played K01's Anim Lab (a 21 s capture, no voice) and gave three notes. Each is recorded as a candidate:
K02 carries one fix for each, and K02's test confirms or replaces it. Grilled in 15 questions.

| Note | Cause (measured on the rat, frame by frame) | K02 candidate |
| --- | --- | --- |
| The heads shake too much | Nod and tilt were read against the world axes with no rest pose: the idle head sat about 25° on its side (at the clamp) and swung 40–70° as the torso twisted, up to 18° a frame; the head also turned back 1:1 against the twist | Nod and tilt read against the chest, minus the fighting idle's average, scaled by **Head ×** (0.5); the head's track smoothed over five frames |
| Arms, elbows, legs and knees are out of scale, so they waddle | Landmark squeezed the legs' height (104 cm → 0.2 R) but spread them at 0.018 R/cm, 6–9× wider than tall: idle thighs ranged 0.19–0.5 R and knees swayed 0.25 R sideways; arm segments sat at 0.5 R each (1.0 R against the chibi's 0.62) | Hands and feet keep Landmark's targets; elbows and knees by two-bone IK at Arm reach and Leg reach, stretching only out of reach; a planted foot spreads by **Stance spread** (0.004 R/cm, idle feet about hip width), blending to Spread as it lifts |
| Heads don't turn on the roundhouse | K01 counter-turned the head against the twist, so it held still while the body spun; Mixamo's head does turn (about 55–60° in the hook and the roundhouse), but the bake kept positions only. The 100° cap also popped the body +100° → −88° in one frame | A baked **nose** point (10 cm along the head bone) gives the real head turn, capped by **Neck cap °** (70) against the body. The body faces where the hips face, a full turn allowed, so the roundhouse spins; **Twist cap °** (60) now limits the chest against the hips. Yaws read from the forward and the body line together, so a body rolled into a kick does not flip |

**K02 measured** (rat; head angles are the same for every species): idle nod and tilt within ±2.4°; idle knee sway 0.02–0.05 R;
every elbow and knee at its IK length except when stretching; head steps under 10° a frame in the jab and hook; the
roundhouse turns a full 360° with the head turning through it, with no pop. Its whip peaks at 28° a frame for the body
and 43° for the head for about three frames: the clip's own speed; every other step stays under 16°.

**Decided for S2 (from this round):** slow wind-ups play fast through a per-move startup speed (`ANIM_MOVES` `ss`,
in the Lab's frame data and its Copy line; first guesses jab ×2, hook ×1.5, roundhouse ×2.5, so each startup plays
in about 8 frames) rather than trimmed frames. The roundhouse gets no head-height lift for now: it stays a torso and
chin hit; revisit once the IK legs have been judged.

**S0 test, round 2 (K02, 2026-10-16): passed.** The designer found jab, hook and roundhouse workable on all four
critters: the bake approach is a confirmed **go**. K02's defaults stand (`ANIM_TUNE`: Spread 0.018, Stance spread
0.004, Arm reach 0.62, Leg reach 0.28, Body lean × 0.5, Twist cap 60°, Head × 0.5, Neck cap 70°; `ANIM_MOVES`: the
first-guess frames and startup speeds). The frame data and startup speeds get tuned in the S2 test, against real hits.

**Still to watch (S1 onward):**
- The hook turns its back and now its head too (judged workable in round 2): Mixamo's head follows the punch (about
  50°), and the hips, not the chest, do most of the turn, so the 60° twist cap barely changes it. Candidates if it
  reads badly in play: a head-turn scale,
  a cap on the hips' turn per move, or "eyes on the opponent" during strikes.
- The roundhouse's head tilt reaches its clamp (−28°) at the kick.
- A lifted foot spreads more than a planted one, so walk and run clips may slide their feet (unchecked; S1's clips).

## S1 build note (K03, 2026-10-16)

`prototypes/K03-duel-movement.html` (`0.31.0+K03`, every X42 flag on). Play → character select → a free duel in the
dojo yard. S1's grilling (20 questions, two rounds) settled it:

- **Clips:** `walking_boxing` is a one-step sidestep, so the designer added Mixamo's **Walking** and **Crouched
  Walking** (28 clips baked). Walk, run and crouch-walk loop; the jump, crouch, rise and rolls play only their useful
  frames, time-fitted to the tuning (`DUEL_CLIPS`, `DUEL_ROLL` in `src/js/duel-anim.js`, `duel.js`).
- **Moves:** walk 6 R/s, run 14 R/s (full tilt at once, or a key held 0.4 s; a partial tilt walks), crouch-walk 3 R/s;
  0.2 s to run speed, 0.1 s to stop. Jump: instant, 1.2 R, 0.6 s in the air, takeoff speed kept, 25% air steer, 0.1 s
  landing squat. Crouch: hold, 0.15 s down, 0.2 s up; a direction while crouched crouch-walks, sunk to the crouch's
  head height. Roll: crouch pressed while moving, 0.55 s over 6 R along the clip's own travel; ends crouched while
  crouch is held. Height ignored by collisions. R is the critter's body radius (Settings › Duel, every value tunable).
- **Feet:** a planted foot moves with the ground: the walk clips' forward spread is Spread ÷ **Cadence ×** and they play
  at the rate that matches the body's speed (measured: the walk's planted foot moves back at 3.27 R/s under a 3.33 R/s
  body; the run's slides about 12%). **Added in the build:** a human's 13 cm walking step lifts a chibi's foot 0.04 R,
  so swinging feet skimmed the floor; **Step lift ×** (3) raises the walk clips' steps. A candidate for the test.
- **Arena and camera:** a 32 R yard on the avenue (sand, plank border, fences about 1 R tall; furniture, signals,
  flagpoles, podium and traffic gone). The camera frames both fighters with 3 R round each, heights included, at 38°,
  never closer than a critter a quarter of the view tall, never past the fences, eased over 0.3 s, never turning.
- **Height cue:** the fighter's colour disc on the floor (the existing player cue) shrinks and fades as they rise,
  instead of a second dark disc.
- **Flow:** character select shows two slots and no Ability step; the duel has no countdown, clock, score or end; the
  pause menu is Resume, Restart, Quit to Character Select, Main Menu. **Sparring dummy (dev)** (Match options, on by
  default) lets one player start: a straw-coloured critter of another species that idles, faces you and stays planted.
- **Controls:** Jump (Push slot: F, /, A), Crouch (Heavy slot: T, ;, **B**), Grab moves to **Y**; Attack,
  Reverse/Block and Grab do nothing yet; Taunt works. Key Bindings and Controls use the new names.
- **Hidden on the branch:** How to Play (it teaches King of the Hill) and the Settings tabs the duel doesn't use.
- **Tools:** `npm run check`'s smoke runs every open experiment (as K builds do) and drives the duel through a faked
  pad: walk, run, jump, roll, crouch, crouch-walk, the fences, the third-player refusal, restart, two pads, quit.

**Known gaps:** the name tag stays at standing height while crouched; Key Bindings' ability row still offers Block and
Phase pad buttons (RB is Reverse/Block either way); tally, awards and the results' rounds wait for S2.

**Open for the S1 test:** the feel of every speed and the jump; Cadence × and Step lift × (feet that slide or waddle);
roll distance and time; camera pitch, margin and closest zoom; arena size; the watch items above.

**S1 test (K03, 2026-10-16): passed.** The designer played K03's manual test cases (movement, camera, arena, dummy,
keyboard and pad, pause and settings) and found everything working, with no notes. K03's defaults stand (Settings ›
Duel: walk 6, run 14, crouch-walk 3 R/s; jump 1.2 R over 0.6 s; roll 6 R in 0.55 s; Cadence × 1, Step lift × 3;
camera 38°, margin 3 R, closest 0.25; arena 32 R). The known gaps above stay open.

## S2 build note (K04, 2026-10-16)

`prototypes/K04-duel-striking.html` (`0.31.0+K04`, every X42 flag on). S2's grilling (16 questions, two rounds and
one mid-build) settled it; every value is in **Settings › Duel** (Strikes, Hits, KO and rounds; the dummy under
Movement):

- **String:** Attack (G, `.`, pad X) on the ground throws jab → hook → roundhouse through the clip player, each with its
  startup speed (jab ×2, hook ×1.5, roundhouse ×2.5). A press any time during a hit queues the next, which starts
  3 frames after the active frames (String chain point), cutting the recovery; whiffed hits chain too. Nothing cancels a
  move; the roundhouse always recovers fully. Running brakes into the jab; crouched, rolling or airborne, Attack does
  nothing (S5). Each hit snaps to face the opponent within 6 R and lunges 0.3, 0.4 or 0.6 R.
- **Hits:** a 0.32 R sphere rides the move's hand or foot (`ANIM_MOVES` frames) and tests the other fighter's hurt zones
  on its drawn pose (`duelShape`): head sphere 0.55 R, torso capsule 0.6 R (hips to shoulders), a 0.35 R capsule per
  leg; head first. Hits on one step land together, so moves trade; a hit cuts the victim's move (a counter-hit).
- **Found in the build (Q16):** Mixamo's jab lands at a human's shoulder, the chibi's chest (1.05 R), and the crouch
  only lowers the big head from 1.95 R to about 1.6 R (the body is rigid on hips 0.3 R up), so a jab could not whiff
  over a crouch. Fixes: **Jab height lift** (+1.0 R at full reach, eased in and out: the jab is a head hit) and **Crouch
  head tuck** (0.6 R: the head sinks into the shoulders while crouched, to about 1.1 R). Both are duel-side: the Anim
  Lab shows neither.
- **Damage:** health 100 per round; jab 14, hook 20, roundhouse 30; head ×1.3, torso ×1, legs ×0.8. Measured from the
  usual range: jab (head) 18, hook (torso) 20, roundhouse (head) 39, so a landed string does 77 and 4–6 hits KO.
- **Hit-stun and knockback:** head 0.5 s, torso 0.55, legs 0.35, no input; knockback jab 0.4, hook 0.6, roundhouse 2.5 R
  over 0.2 s. The jab-to-hook gap measures about 0.48 s, so a landed jab just carries the string.
- **Reactions** (procedural, Hit reaction ×): head nods and tilts away 35°, torso folds 25°, legs dip the hips 0.12 R
  and buckle the struck knee; each peaks at once (held through the hit-stop) and springs back with one undershoot over
  0.25, 0.3 or 0.2 s. Hit-stop 90, 70, 50 ms; shake and rumble by zone; the strike's sound, flash and particles.
  **Eyes on the opponent** (on): during a strike the head turns to the opponent within the neck cap (the hook's watch
  item).
- **KO and rounds:** 0 health plays `koFeedback` → `spawnRemains` (the roundhouse 'heavy', the punches 'light') with a
  250 ms hit-stop, then 0.5 s at 0.3× speed. A K.O. callout; the winner plays Victory from 0.6 s; after a 2.5 s hold the
  next round starts with its intro (ROUND n, then FIGHT!, 1.5 s, nobody moves). A trade that KOs both is a double K.O.:
  no point, the round replays. First to 3 (Rounds to win; Match options too) ends on the round tally ("X WINS THE
  DUEL!", the only tally), ratings if on, then the awards; Rematch and the pause menu work as before.
- **HUD:** a health bar per fighter along the top (P1 left, P2 mirrored), in the fighter's colour over a white lag
  chunk, red and pulsing under 30%, with a gold pip per round won. The name tag drops with the crouch's head.
- **Stats and results:** each round goes into `completedRounds` (winner, `ko` or `doubleKO`, duration, stats). Shared
  fields stay (score = rounds won, deaths = KOs taken, the prize, push and carrier fields 0); the duel adds strikes,
  strikesLanded, whiffs, headHits, torsoHits, legsHits, hitsTaken, longestString, counterHits. The stats panel shows the
  shared table, a Striking table and the rounds. Awards: Head Hunter, Untouchable, Whiff Merchant, Combo Artist.
- **Sparring dummy:** Dummy attacks Off, Steady (1.5 s) or Random (0.8–2.5 s), counted only while you stand within its
  snap range; Dummy string length 1 (default), 2, 3 or Random. It lunges like a fighter (planted otherwise), takes hits
  and can be KO'd, so a solo match reaches the awards.
- **Anim Lab:** Hurt zones (on) draws the hurt zones in see-through green.
- **Tools:** `DBG.play()`, `face()`, `attack()`, `ko()`; the smoke check adds the string, a head hit, a whiff over a
  crouch, a KO, a double K.O., rounds to the tally and awards, the results JSON, rematch and the dummy's rhythm.

**Known gaps:** the Lab's startup speed (`ANIM_MOVES` ss) and the duel's (Settings) are separate copies; the KO'd
fighter's remains are kept inside the avenue, not the dojo fences (unchecked); Key Bindings' ability row still offers
Block and Phase pad buttons (S1). The roundhouse often counts as a head hit at close range (its foot reaches the chin).

**Open for the S2 test:** startup speeds against real hits; the chain point and whether the string should be a true
combo; damage and hits to KO; hit-stun, knockback and the reactions' size; hit-stop, shake and rumble per zone; the jab
lift and head tuck (read and fairness); eyes on the opponent; the intro, KO hold and slow motion; the dummy's rhythm;
the watch items above (the hook's back turn, the roundhouse's head tilt).

**S2 test (K04, 2026-10-16): passed.** The designer played K04's manual test cases (striking, hit zones, reactions, KO
and rounds, the dummy's rhythm, settings, keyboard and pad, layout) and found everything working, with no notes. K04's
defaults stand (Settings › Duel: health 100; jab 14, hook 20, roundhouse 30; head ×1.3, torso ×1, legs ×0.8; startup
speeds ×2, ×1.5, ×2.5; chain point 3 frames; hit-stun 0.5, 0.55, 0.35 s; jab lift 1.0 R, head tuck 0.6 R; eyes on the
opponent on; KO hold 2.5 s; the dummy Steady, 1.5 s, one jab). The known gaps above stay open.

## S3 build note (K05, 2026-10-17)

`prototypes/K05-duel-knockdown.html` (`0.31.0+K05`, every X42 flag on). S3's grilling (16 questions, two rounds) settled
it; every value is in **Settings › Duel › Knockdown** (`src/js/ragdoll.js`, `src/js/duel-down.js`):

- **What knocks down:** a landed roundhouse (Knocks down toggles per move: roundhouse on, jab and hook off) and every
  KO. No low-health rule. A knockdown replaces the hit-stun and knockback; the damage still lands.
- **Ragdoll:** Verlet particles on the 7-part rig: a rigid torso (pelvis, neck, two belly and two back points, so it
  rests on its back or front and rolls off its side), a head on a stiff neck that never folds into the chest, hands
  and feet within limb reach, springing toward rest by Limb looseness (0.7). Launched along the hit at the move's
  knockback (at least 1.5 R) over 0.4 s × Launch × (1), popped Launch up (0.8 R), spun about the axis across the hit
  (Spin 3 rad/s), Bounce 0.35, floor drag; it bounces off the fences (a thud). It settles by Settle time (0.8 s;
  measured 0.81 s, 3 R from the hit) and lies on its back when the belly faces up: a blow to the front lands it on
  its back (20 of 20 in the open). **Found in the build:** the fighting stance turns the torso about 58° off the
  facing, so a blow tipped it onto its side; the ragdoll now starts squared to the facing. Spin 5 (first guess)
  turned it past its back onto its front; 3 lands on the back. A head spring fought the floor and fences and rolled
  lying bodies over, so the head has none.
- **Down:** no collision; only the stomp hits it (nothing hits a tumbling body). After the body settles, Min down
  (0.5 s; the floor disc's ring fills over it, then flashes white) opens the choices: **Attack** the get-up kick,
  **a direction** (held from before counts) roll away along it, **Jump or Crouch** get up in place; at Auto get-up
  (1.5 s after settling) it gets up in place by itself. In place plays getting_up_from_back (frames 0–50, 0.8 s) or
  getting_up_from_front (48–180, 1.0 s) by how it landed; roll away plays stand_to_roll 27–60 over 0.55 s and 4 R;
  the get-up kick plays kick_up 0–36 over 0.7 s. Each fades from the ragdoll over 0.2 s and is invulnerable, except
  the kick from its active frames on. A hit cuts a get-up (a counter-hit).
- **Get-ups on the chibi:** the get-up clips play through a whole-body retarget (`ANIM_FULL`: the torso takes the
  human's whole turn, lifted clear of the floor; limbs at the chibi's reach). **Found in the build:** kick_up is a
  kip-up; on the big-headed chibi it becomes a headstand (hips about 2.1 R up) whose stubby feet never reached a
  standing foe, so its feet reach as the standing kicks' do (× Spread) and it springs Get-up kick lunge (0.8 R) toward
  the opponent: it lands at frames 13–17, mostly on the head, for 12 × the zone, 1.5 R knockback, no knockdown.
- **Stomp:** Attack standing within Stomp range (1.6 R) of a downed fighter's hips; it faces the torso and steps up to
  1 R either way so the foot comes down on it (stomp frames 19 + 4 + 14, startup ×2.1: 0.3 s to land, about 0.9 s in
  all). The foot (0.4 R) hits the lying body's head or torso for a flat 20 (no zone ×), jolts the ragdoll and can KO
  ('heavy'). One stomp lands per knockdown; Attack after it throws the jab, which passes over the body.
- **KO:** the body is a ragdoll launched × KO launch (1.5, spin 1.2×) with the cute gore on it (koFeedback →
  `duelKoRemains`): a heavy KO (roundhouse, stomp) pops the head off as a part (the neck spurts while it tumbles) or
  an eye; × eyes; a pool where it settles. A round's winner who is down gets up in place as the body settles, then
  cheers.
- **Readability:** the floor disc stretches 1.5× under the lying body with the down ring; a DOWN tag on the health
  bar; dizzy eyes while down. The camera is unchanged.
- **Dummy:** Dummy get-up Random (In place, Roll away, Kick), 0.3 s after Min down, rolling away from you; Dummy
  stomps on (its rhythm throws the stomp when you are down within its reach).
- **Anim Lab:** Ragdoll (Launch ×, Hit from °, Then: stay down, get up, roll away, get-up kick) knocks the four
  critters down from the shown frame and gets them up; a line says how each landed. The duel's startup speeds are
  now one copy: the Lab plays and edits Settings › Duel's (S2's gap).
- **Stats:** knockdowns, knockedDown, stompsLanded, getupPlace, getupRoll, getupKick (stats panel's Knockdowns table,
  results JSON); the award **Floor Inspector** (most stomps).
- **Also:** remains stay inside the dojo fences (S2's gap). `DBG.down(j, i)`, `DBG.settle(j)`, `DBG.stand(i)`; the
  smoke check adds the knockdown, the DOWN tag, the stomp once, each get-up, the dummy's get-up and the Lab's button.

**Known gaps:** the dummy is planted, so it stomps only when you land within 1.6 R of it (lower Launch × to test it);
a body landing within about 2 R of a fence hits it in the air and usually lands on its front; a get-up kick from a
front landing fades through a turn (kick_up starts on the back); the Lab's critters fall into the next slot at Hit from
0°. Key Bindings' ability row still offers Block and Phase (S1).

**Open for the S3 test:** the ragdoll's feel (launch, pop, spin, bounce, looseness, settle) and the KO launch; Min
down and Auto get-up; each get-up's time, look and invulnerability; roll distance; the get-up kick's headstand look,
reach and lunge; the stomp's range, step, timing and damage; the down cue; the dummy's get-up; the watch items above
(the hook's back turn, the roundhouse's head tilt).

**S3 test (K05, 2026-10-17): passed.** The designer played K05's manual test cases (knockdowns, the ragdoll, each
get-up, the stomp, KO and rounds, the dummy's get-up and stomp, the Lab's Ragdoll button, settings, keyboard and pad,
layout) and found everything working, with no notes. K05's defaults stand (Settings › Duel › Knockdown: roundhouse
knocks down, jab and hook don't; Launch × 1, pop 0.8 R, Spin 3 rad/s, Bounce 0.35, Limb looseness 0.7, Settle time
0.8 s; Min down 0.5 s, Auto get-up 1.5 s; get-up times 0.8 and 1.0 s, roll away 4 R in 0.55 s, get-up kick 0.7 s with
a 0.8 R lunge; stomp range 1.6 R, damage 20; KO launch 1.5; the dummy's get-up Random, stomps on). The known gaps above
stay open.

## S4 build note (K06, 2026-10-17)

`prototypes/K06-duel-defence.html` (`0.31.0+K06`, every X42 flag on). S4's grilling (23 questions, two rounds, every
recommendation taken) settled it; every value is in **Settings › Duel › Defence** (`src/js/duel-guard.js`):

- **Reverse/Block** (H, `,`, pad RB, or RT by Block on gamepad): works standing, walking or running (the run brakes);
  crouched, rolling, airborne, stunned, down, getting up, countering or during your own strike a press is dropped,
  not buffered (a hold through a hit-stun never presses again). Defending plants you, facing the opponent within the
  snap range. A press opens the **reversal window** (0.15 s): Outward Block's forearm sweep (frames 8–20) and a thick
  white ring outside the floor disc. Still held when it closes, you **block** (Block pose, default Body Block f36:
  Block's own guard looks like the fighting idle); let go, you are free. **Anti-mash:** for 0.35 s after any release a
  press skips the window and only blocks. A held block never reverses. A whiff costs nothing more.
- **What is caught or blocked:** jab, hook, roundhouse and the get-up kick; never the stomp (a downed fighter cannot
  defend).
- **The catch:** the strike does no damage; the striker becomes a ragdoll at once (`duelRagOf`, `duelFall`), the
  striking fist or foot pinned to the counterer's lifting (right) hand (Catching hand: or the holding left). The
  counterer snaps to the striker, turned so the clip's catching hand meets it, and plays Shoulder Throw, Aggressor
  frames 58–98 in 0.35 s, the release, then 98–115 in 0.3 s and a 0.25 s fade to the idle; it cannot be hit
  throughout. At the release the body flies along the hand's swing, its hips peaking at Throw height (1.6 R), timed to
  land Throw distance (1.75 R) out, turned belly-up by the landing; a flat 25 damage that can KO (a heavy KO); then S3's
  ground state (get-ups, one stomp). **Measured:** jab 1.5 R, hook 1.7 R, roundhouse 2.2 R from the counterer, all on
  the back (21 of 21); the body lands on the striker's side of the counterer, in front of it, not behind.
- **Found in the build** (the pin): retargeted, the clip's lifting hand tops out at the chibi's chest (0.74 R), so the
  caught body only stood there holding hands: **Throw lift** (1.4 R) raises the pin through the clip's lift (frames
  74–92), taking the body off its feet and over the counterer. The grab drops to the knees, which yanked the body into
  the floor and bounced it 3 R up: the fist now stays at its caught height until the lift. The jab's rubbery arm left
  the neck 0.7 R past the pin's reach (another bounce): the reach starts at the caught stretch and eases in over
  0.15 s. The hanging body is damped so it follows the hand instead of whipping above it. A launch pop on top of the
  lift threw it 3.8 R high, so Throw height is a peak, not a pop. Throw spin was a fixed rate with a random roll, and
  the caught roundhouse (hanging head-down by the foot) landed face-down 3 times in 5: the throw now turns the belly
  straight up by the landing (Throw spin × 1) with no roll.
- **Feel:** catch hit-stop 150 ms, 0.4× slow motion for 0.3 s, a slap, a medium shake, both pads rumbling (the
  victim's harder), a REVERSAL! stamp; a whoosh on the release; a heavy thud and a harder shake where the body lands.
- **Block:** guard 100; a blocked hit drains the strike's base damage (jab 14, hook 20, roundhouse 30, get-up kick 12)
  and lets 25% of the would-be damage through as chip (it can KO); the blocker slides back half the strike's knockback
  (at least 0.3 R) and rocks back (chest 12°, head 8°); a blocked roundhouse never knocks down; 40 ms hit-stop. Out of
  block the guard refills 25 per second after 1 s. At 0 the guard breaks: 0.8 s stagger, dizzy, no input, hittable, a
  GUARD BREAK! stamp; then the guard is back at 50%. **Measured:** a blocked string drains 64 (guard 36) and chips 17.
- **HUD:** a thin guard bar under each health bar, shown only below full, brightening on each blocked hit and pulsing
  red through a break. Stats panel: a Defence table.
- **Dummy:** Dummy reverses and Dummy blocks, each Off (default), Always or 50% per strike (the reversal rolled first).
  Reversing it presses just before your strike's active frames (Always is never beaten); blocking it holds from your
  wind-up to 0.3 s after your string. It keeps the lockout and guard rules.
- **Stats** (results JSON, Defence table): existing keys where they fit: `counters` (reversals), `timesCountered`
  (reversed, in place of the grilled `reversed`), `parryAttempts` (windows), `parryWhiffs` (whiffed windows, in place
  of `reversalWhiffs`), `strikesBlocked`, `blocksBroken` (guard breaks caused), `timeBlocking`; new `guardBroken`,
  `chipDamage`. Award: **Turn the Tables** (most reversals).
- **guard.js left the build** with `previews-defence.js`: King of the Hill's Block stamina (`freshBlock`, `stepBlock`
  and its helpers) moved to `push.js` for the dead code that still calls it (it leaves with push.js in S5); the guard
  cues, icon and looks and the block, indicator, hall and shield-car previews went with their callers; the taunt's
  stamina refill went; log snapshots record the duel's guard.
- **Key Bindings:** one Reverse / Block pad cell (RB ↔ RT), Phase's gone (S1's gap). The Controls card describes
  Attack and Reverse / Block; its duel rows moved to `duel-set.js` (menus.js 37.8 KB).
- **Anim Lab:** Reversal (Strike, Counterer, Victim: Pinned ragdoll or Victim clip, Shoulder Throw, Victim frames 60–100
  through the whole-body retarget, then the same release) with a line saying how the body landed and how far; Block
  pose shows the three holds on the row (and sets Settings' Block pose). Ragdoll spreads the row ×2.2, so bodies no
  longer fall into the next slot (S3's gap).
- **Tools:** the smoke check adds a reversal catching each string hit, the counter-throw into the ragdoll, block,
  chip, a guard break, the anti-mash lockout, the dummy reversing and blocking, the Lab's Reversal and Block pose and
  Key Bindings' cell (54 steps).

**Known gaps:** the throw lands in front of the counterer, not behind; Always on Dummy reverses is unbeatable (use 50%);
no moving or attacking out of a held block (only letting go); the Lab's victim clip is faced by its body only, its
root travel ignored; the guard bar is small (7 px) and pale on the straw dummy; the throw's damage lands at the release,
not the landing. S3's gaps stand: the planted dummy stomps only within 1.6 R; a body landing near a fence (a throw too)
usually lands face-down; a get-up kick from a front landing fades through a turn.

**Open for the S4 test (the gate):** the success test (below); then the window, lockout and whether timing beats
mashing; the throw's timing, lift, height, distance, spin and damage; pinned ragdoll or victim clip; the block pose;
guard size, drain, chip, regen and break; the readability of the ring, guard bar and break; hit-stop, slow motion and
shake on a reversal; the dummy's settings. Watch items: the hook's back turn, the roundhouse's head tilt.

**Running the gate:** at least 10 rounds against the dummy (Dummy attacks Random, Dummy string length Random, Dummy
reverses 50%, Dummy blocks 50%), plus 5 or more against a friend if possible; export the results JSON after each match.
The median of `completedRounds[].duration` must fall within 20–60 s; read `counters` and `parryWhiffs` too. The
designer then answers two yes/no questions: did timing beat mashing, and did a reversal feel great to land and to
receive? A fail on either stops S5 and starts a rethink chat.

**S4 test (K06, 2026-10-17): passed, the gate is a keep.** The designer tested K06 (reversals, the catch and throw,
block and guard break, anti-mash, the dummy's defence, knockdowns, KO and rounds, the Lab) and found it working, with
no notes: the experiment goes on to S5. K06's defaults stand (Settings › Duel › Defence: window 0.15 s, lockout 0.35 s;
throw 0.35 s to the release and 0.3 s on, lift 1.4 R, height 1.6 R, distance 1.75 R, spin × 1, damage 25; hit-stop
150 ms, slow motion 0.3 s at 0.4×; guard 100, regen 25/s after 1 s, chip 25%, pushback × 0.5, break 0.8 s, refill 50%;
Body Block; the pinned ragdoll). Tuning is deferred to S6, the two-player tuning pass. The known gaps above stay open.

## S5 build note (K07, 2026-10-17)

`prototypes/K07-duel-context.html` (`0.31.0+K07`, every X42 flag on). S5's grilling (29 questions, two rounds, every
recommendation taken) settled it; every value is in **Settings › Duel › Context moves** and **Grab and counters**
(`src/js/duel-moves.js`, `duel-grab.js`; the splat in `duel-down.js`, `ragdoll.js`):

- **Context moves** (one move each: no chaining, full recovery, every whiff punishable; all knock down and can KO,
  heavy):
  - **Flying knee:** Attack in the run at 10 R/s or more (slower, it jabs; running no longer brakes into the jab).
    Flying Knee Punch Combo frames 12–24 at ×1.5, the knee (`knR`, 0.4 R) on 24–29, the punch and hammer only pose,
    the fall to the kneeling landing (29–57) in 0.67 s, the kneeling hold skipped, the rise (70–80). It leaps 0.8 R on
    frames 17–45 (bodies pass under it, no collision) and carries 4 R, easing out by the landing. Head only, 25
    (measured 33 on the head); a blocked knee stops dead and drops.
  - **Slide sweep:** Attack once crouch has been held 0.15 s, standing or crouch-walking (never from a roll). Soccer
    Tackle frames 6–53 at ×1, the lead foot (0.3 R) on 13–21, a 3.5 R slide along the clip's burst. Legs only, 15
    (measured 12), knockback 1 R, lands on the back; goes under a block, never caught.
  - **Flying kick:** Attack in the air, once per jump, from 0.1 s after takeoff to 0.15 s before landing. Flying Kick
    frames 3–35, the left foot (0.4 R) on 9–17, all zones; it keeps the jump's carry, drives 3 R on top, rises 0.3 R and
    lands at frame 20, then a 0.35 s landing. 30 (measured 39 on the head, 30 on the torso), knockback 3 R.
- **Grab** (R, L, pad Y): Double Leg Takedown – Attacker, frames 5–17 at ×1.33 (0.3 s, slower than the jab, so a
  strike beats it), lunging 0.8 R. On 17–21 it takes a standing, moving, crouched, rolling, striking, blocking or
  reversing opponent within reach and 70° of its facing (grabs beat block and the window); never a downed, rising,
  airborne or countering one. A whiff stumbles on and rises (about 1.1 s). The victim is held standing through the
  0.2 s tech window (Grab flips it: TECH!, the victim takes the grabber down, no tech back, 1.5 s with no grabs), then
  goes ragdoll, its pelvis pinned between the grabber's hands; the hold (21–38) takes 0.35 s, a held direction turns
  the grabber to it over 0.15 s (the aim); at frame 43 the body flies 1.5 R at 8 R/s along the aim onto its back, 20
  damage. grapple.js's grab, throw, snap, counterGrab and mash are gone; the tech is counterGrab's role.
- **Counters on Reverse** (picked by the move caught): jab and hook the arm-catch (S4); the roundhouse and the get-up
  kick the **leg-catch** (the takedown from its catch frame, the foot pinned between both hands at its caught height,
  driven 0.35 s, slammed at 39–43, 25 damage, S4's catch feel); the knee and the flying kick the **air redirect** (the
  flyer a ragdoll at once, turned 60° to the side it passes on at 70% of its speed, popped 0.5 R; 15 damage as it
  comes down; REDIRECT!, 100 ms hit-stop, no slow motion; the counterer finishes the sweep in 0.3 s, unhittable).
- **Wall-splat:** a body (knockdown, throw, slam, redirect or KO launch; the dead too; once per knockdown) whose torso
  meets a fence at Wall-splat speed or more sticks 0.25 s, slides down 0.35 s and drops away turned belly-up; +10
  damage (can KO), SPLAT!, 90 ms hit-stop, a heavy shake. A grab slam into a fence counts a throw into the wall.
- **Feel and cues:** per-move hit-stop (knee 110, sweep 70, flying kick 120, grab 60 ms), shake and rumble; a sweep
  scuff; a pale dashed ring closing on the grabber's disc through the grab's wind-up (the only new cue).
- **Dummy:** Dummy moves (String, Knee, Sweep, Flying kick, Grab, Mix): when its rhythm fires it walks or backs off to
  the move's range (knee 6 R, running in and kneeing inside 3.2 R; sweep 3; flying kick 4, jumping toward you and
  kicking at the top; grab 1.4) through the fighter's own controls, then plants again. Its reversal picks the counter
  by your move; Dummy techs (Off, Always, 50%).
- **Stats** (results JSON, the stats panel's Context moves table): `knees`, `kneesLanded`, `sweeps`, `sweepsLanded`,
  `flyingKicks`, `flyingKicksLanded`, `ducked`, `jumpedSweeps`, `grabAttempts`, `grabsLanded`, `timesGrabbed`,
  `grabTechs`, `throwsIntoWall`, `legCatches`, `redirects` (both also in `counters`), `wallSplats`, `wallSplatted`.
  Award: **Wall Decorator** (most wall-splats).
- **Anim Lab:** frame data and spheres for the four clips (the knee's on the knee); Reversal's roundhouse leg-caught,
  the flying knee and flying kick redirected; Grab (the Counterer grabs the next species, Aim °); Fence (2 R past where
  Reversal and Ragdoll throw a body, 2 R past Grab's body at the release) previews splats.
- **Left the build:** push.js, grapple.js and mash.js, with movement.js (King of the Hill's player step) and rules.js
  (X42.01's rules panel): 89 settings keys and their rows, previews and old-lobby chips went with their callers;
  helpers Phase still needs moved to phase.js, the parry gold to fx.js, the vehicle mass to feedback.js. Old settings
  JSON imports with the removed keys ignored. menus.js is 35.2 KB.
- **Controls:** the Controls card's Attack, Reverse / Block and Grab rows describe the context moves, the counters and
  the tech; Key Bindings keeps the Grab slot.

**Found in the build** (each measured; each a candidate for the S5 test):
- **The knee's height.** Through Landmark the human's 2 m leap mapped the chibi's hips 4 R up, so the context moves
  take the human pose's hip rise off before the retarget and own their height (`p.z`); the chibi's knee then sits at
  its hip height. **Knee height lift** (1.3 R) raises the knee and its foot: at 1.0 a crouch could not duck it, 1.2
  ducks it by 0.1 R, 1.3 by 0.2 R and still lands on a standing head from presses 1.8–4 R away.
- **Grab reach.** Bodies touch at 1.67 R between centres, so the grilled 1.6 R could never connect: **Grab reach** is
  2.2 R (hands to body); with the lunge a press from about 3 R grabs. The whiff's stumble plays at ×2 (1.1 s in all).
- **The splat's speed.** A flying ragdoll slows as its limbs drag, and its limbs often reach the fence first, so the
  splat reads the torso's peak speed into the fence over the last 0.15 s. Measured from 1–3 R off a fence: knee and
  roundhouse 5.6–6.0 R/s, flying kick 6.8–7.2, grab slam about 7.4, sweep 3.3–3.5, jab KO 5.0–5.3, roundhouse KO
  8.8–9.0. **Wall-splat speed** is 5 R/s (6 would have left the knee out); the roundhouse splats too (its knockback
  equals the knee's).
- **Throws into the wall.** The pinned body hangs about 2 R off a fence the victim backs onto, beyond a 1.5 R slam: a
  fence within slam distance + 1 R along the aim takes the throw (the body flies just past it), and the slam lifts the
  body clear of the floor first (floor drag ate it). Measured: 20 + 10 damage, on the back.
- **The leg-catch's landing.** A short slam landed face-down: it now flies through S4's throw launch (1.4 R out,
  0.9 R peak): 10 of 10 on the back, about 1.5 R from the counterer.
- **Sweep timing:** from 3 R it lands 0.43 s after the press; a jump at least about 0.07 s before contact clears it.

**Known gaps:** the Lab plays neither the knee's leap nor its lift, and its grab aimed sideways or back lands face-down
(the duel's aimed slams landed on the back); a running jump's flying kick carries the run's speed on top of its drive
(the momentum nice-to-have, unchecked for feel); grabs count in no whiff stat; the duel's playtest log has no 10 Hz
snapshots (as before). S3's and S4's gaps stand (the planted dummy, front landings near a fence outside splats, the
get-up kick's turn, the throw in front, Always reversing, no moving out of a block, the small guard bar).

**Open for the S5 test:** each move's trigger, timing, travel, height and damage; the knee lift and the crouch duck;
the sweep's hold and the jump window; the flying kick's window and arc; the grab's reach, hold, aim, tech and slam;
the leg-catch and the redirect against S4's arm-catch; the splat speed and motion; the grab ring; the dummy's moves;
the watch items (the hook's back turn, the roundhouse's head tilt).

## S5 test, round 1 (K07 → K08, K09, 2026-10-17)

The designer played K07 against the dummy (two captures, 1:43 on keyboard and mouse, 2:19 on a pad, and a 4 min voice
note) and gave 14 notes; three more were spotted in the captures. Each is a candidate: the fixes are split in two
chunks, **K08 (play)** and **K09 (look)**, each with its own test round. Grilled on 2026-10-18 in two rounds (19
questions, every recommendation taken). Measured on a `--dev` build with every flag on; R is the body radius.

| Note | Cause (measured) | Candidate |
| --- | --- | --- |
| N1 The game froze after the match | Continue on the last tally opens the player ratings; `rateHint` treats every non-pad input as a keyboard, and the dummy's (`type:'dummy'`) has no keyset, so `keysets[undefined].move` throws on every render: no ratings card, `flow` stuck at `ratings`. The smoke's match end plays two pads, no dummy | **K08:** the dummy gets no ratings card (ratings close when every human is done); the smoke plays a dummy match to the awards |
| N2 The flying knee comes out every time you attack while running; N13 they are fast even walking, "you're running even if you don't want to" | A pad tilt ≥ 0.9 runs at once and the run latches until the stick re-centres; no full-stick walk. The keyboard runs after 0.4 s held (and `holdT` survives a strike). Walk 6, run 14 R/s, 70 R/s² acceleration: knee speed (10 R/s) in 0.15 s on the pad, 0.45 s on keys | **K08:** a held **Run** button (pad LT); without it the stick walks, its tilt setting the speed. Walk 4.5, run 10 R/s; the knee fires at ≥ 80% of run speed (first guesses, S6 tunes). **Run input** (Button / Auto, K07's) to compare, default Button |
| N12 You can't hold B (crouch) and press Attack together for the sweep | B and X share the right thumb; B pressed while moving rolls; an Attack in the first 0.15 s of a crouch (`duelSweepHold`) is silently eaten (`duelGroundAttack` returns false) | **K08:** crouch on **RT** (held); crouch pressed while moving still rolls. An Attack inside the crouch's first 0.15 s is buffered: the sweep fires once the hold is reached |
| N5 Put the jab and the hook on separate buttons | One Attack button throws the jab → hook → roundhouse string | **K08:** **Strike buttons** (Split / One, K07's): Split is X jab, Y hook, B kick (the roundhouse), chained in any order up to 3 hits inside the string window; any strike button throws the context move (knee running, sweep crouched, flying kick in the air, stomp by a downed foe). Grab moves to LB; Reverse/Block stays on RB (its RT option goes). Pad: A jump, RT crouch, LT run. Each new action gets a Key Bindings slot; the build picks keyboard defaults beside the current keys |
| N4 The jab is a bit short, the combo hard to start | A walk-up or run-up parks bodies at contact, 1.67 R; the jab (sphere 0.32 R, lunge 0.3 R) connects from 2.5 R between centres at most, 0.83 R past contact (hook 2.7, roundhouse 3.7) | **K08:** jab lunge 0.7 R (connects from about 2.9 R; a first guess) |
| N6 Camera: no zoom; fixed as before, a bit closer | `duelCam` frames both fighters (3 R margins, 0.3 s ease, 38°): a fighter is 21–30% of the screen height up to 5–8 R apart and 9–13% at 26 R. King of the Hill's fixed camera showed one at 4.6% | **K08:** a fixed camera on the whole arena (a fighter about 10% of the height at 1280×720, twice King of the Hill's); **Duel camera** (Fixed / Framing, K07's). Arena size goes to S6 (28×21 R would give about 13%) |
| N9 The bot should be more active | The dummy plants and strikes only when you are in its range; defaults: strings only (`duelDummyMoves` string), every 1.5 s, no reversals, blocks or techs | **K08:** Dummy moves **Spar** (the new default): steps in and out, keeping 2–4 R and stepping in to strike; strings of random length and context moves on a random 0.6–1.6 s rhythm; reverses and blocks 25% each, techs 50%. The other options stay |
| N7 Arms go inside the body | Nothing keeps the arms out: the shoulders sit on the torso's surface (z ±0.42) and the torso is wider than them, so the arm's chord runs through it. Rat: elbow inside the torso on 100% of walk and run frames (up to 0.22 R), guard hands inside the head on 91% of idle frames (0.20 R), the roundhouse's hands 0.65 R deep; the cat about half that; the penguin worst | **K09:** a push-out at the end of `animRetarget` (the hand out of the torso inflated 0.19 R and the head 0.17 R, the elbow re-solved by IK, then out of the torso inflated 0.14 R): every clip on rat and cat measured 0 overlap in a DBG prototype. The hit sphere follows the pushed hand |
| N8 Smooth the arms and legs: one noodle-like piece | Each limb is two ellipsoids (arm r 0.12, thigh 0.11, shin 0.10) and a mitten or foot: a pinch at every joint | **K09:** arms and legs as one tapered tube along a curve through shoulder, elbow and hand (hip, knee, foot), as the tails are drawn (`tube`); **Limbs** (Noodle / Segments), default Noodle |
| N3 The knee's punch and hammer swing at nothing | By design in K07: frames 29–57 (the fall) play the clip's punch and hammer as pose only | **K09:** from the knee on, the arms tuck to the guard while the legs keep the fall and the kneeling landing |
| N10 In throws the head doesn't spin with the body; the throw looks unnatural | S4's counter-throw (the grab slam and the leg-catch stay under 7° a frame). Entry (`duel-guard.js` 68, 80): the catch snaps the thrower's facing 82° in one step, the throw starts mid-spin at frame 58, and the 0.05 s joint-position fade between poses about 200° apart swings the body 132° in 2 frames; the neck cap clamps one frame (the head lags, then snaps 122°). Exit (84): cut at frame 115 still turned away, a 0.25 s fade to the idle spins the body 131° (25° a frame), facing left 101° off the thrown body. Eyes (`duel-strike.js` 132–133): `q=on&&duelFoe(p)` is `false`, so `q??=` skips the ease-out and the head pops back up to 25° in a step when a strike ends (the grab's connect); `duelRagOf` drops the eyes offset too | **K09:** the counter-throw starts before its spin (frame about 45–50, the catch offset recomputed); the catch turns the facing over the 0.15 s hit-stop; a yaw-aware fade (the old pose turned to the new hips, the joints blended, the yaw blended as an angle, ≥ 0.15 s). Exit keeps K07's timing: the clip's last body yaw carries into the facing, then a 0.25 s yaw-aware turn to the foe. `q=q\|\|duelFoe(p)`; a body going ragdoll starts from its head pose, eyes included |
| S1 (spotted) The KO'd body lay partly inside the winner, its head through the rat's face (capture 1, 1:33) | Ragdolls never meet standing fighters: `ragStep` knows only the floor and the fence; `duelCollide` skips the down and the dead. The running knee flies over its victim, so the KO body spawns inside the attacker (0.94 R deep for 0.37 s; the capture); a grab into the fence drops it back 0.95 R inside the grabber for 3 s; KOs near a fence 0.2–0.3 R; walking into a downed body 0.5 R | **K09:** a one-way, damped push in `ragStep` out of each standing fighter's column (r + particle radius, up to the head) and head sphere, skipping the fighter that pins the body; a deep spawn separates over a few frames. The standing fighter is never pushed (bodies can't shove the winner, walking over the downed stays) |
| S2 (spotted) The KO blood pool is a hard-edged red polygon | `addPool` (remains.js) fills a 14-point random-radius polygon flat, with straight edges | **K09:** a smooth blob curved through more points with a darker soft rim, a puddle |
| S3 (spotted) The match-winning KO flew the body against or past the fence | The known gap (a splatted body can draw past the fence) | Stays a known gap |
| N11 Think about four players hitting each other | The branch is 1v1 (Deviations) | **Deferred** past S6: an open question for after its gate (would a 2–4 brawl work on the fixed camera?) |
| N14 The crouch position is fine | — | Kept |

**K08 build plan (play):** the ratings fix and its smoke step; Run button, Run input, the walk and run speeds and the
relative knee trigger; the Split layout (Strike buttons; jab, hook and kick buttons; crouch on RT, run on LT, grab on
LB; the Controls card, Key Bindings slots and keyboard defaults); the sweep buffer; the jab lunge; the fixed camera and
Duel camera; the Spar dummy (driving the fighter's own controls). Every new value in Settings › Duel; the smoke covers
the Split strings, run and knee, the sweep buffer, the camera and Spar.

Grab moves to LB in both Strike-button modes, so they differ only in the strike buttons.

**K09 build plan (look):** the arm push-out; noodle arms and legs and Limbs; the knee's arm tuck; the counter-throw's
entry, exit and yaw-aware fades, the eyes fix and the ragdoll's head start; the ragdoll's push out of standing
fighters; the smooth blood pool. The Anim Lab shows each (its Reversal for the throw, Ragdoll for the push).

**No note, so K07 stands:** the build note's candidates (Knee height lift 1.3, Grab reach 2.2 R, Wall-splat speed 5
R/s with the roundhouse splatting, the throw-into-the-fence rule, the leg-catch's landing) and the watch items (the
hook's back turn, the roundhouse's head tilt) drew no note: S6 tunes them. The known gaps stand (the Lab's knee leap
and lift, its sideways grab landing face-down, the splat past the fence, the running flying kick's carry; S3's and S4's).

## S5 fix build note (K08, 2026-10-18)

`prototypes/K08-duel-play.html` (`0.31.0+K08`, every X42 flag on): the K08 rows of S5 test, round 1, built as planned. A
pre-build grilling (9 questions, every recommendation taken) settled what the plan left open. Every new value is in
**Settings › Duel**:

- **N1, ratings:** only humans get a ratings card (`rateFolk`, `log.js`), so a dummy match closes the ratings once the
  human is done and reaches the awards.
- **N2/N13, Run:**
  - **Run input** is Button (default) or Auto (K07's trigger).
  - Button: Run held (pad LT, from half its travel until it drops under 40%; L-Shift, R-Shift) with a direction runs at
    full run speed. Without it the stick walks at Walk speed × the tilt (at least 30%), and keys walk at full walk speed.
    Crouch beats Run.
  - Walk 4.5, run 10 R/s in both modes. Auto keeps K07's tilt and key delay, and its rows grey out under Button.
  - **Knee run speed ×** (0.8 of Run speed) replaces K07's absolute 10 R/s. From standing, LT and a full tilt reach it in
    about 0.16 s.
- **N5/N12, Strike buttons:** Split (default) or One (K07's).
  - Split: X jab, Y hook, B kick (the roundhouse), on the keyboard Light, Hook and Kick (G/V/B, ./M/N).
  - A string chains in any order, repeats too, up to 3 moves. Each keeps its own frames, damage, knockback and counter;
    the latest press in a move is the one queued.
  - Any strike button throws the context move and the get-up kick.
  - One: X throws K07's string, and Y and B do nothing.
  - Both modes: A jump, RT crouch (pressed while moving it rolls), LT run, RB Reverse/Block (Block on gamepad's RT
    option no longer applies in the duel), LB grab.
  - Key Bindings gains Run, Hook and Kick slots (JSON keys `run`, `hook`, `kick`; the old slots keep their keys, so
    older files import). Its duel rows follow the settings (One hides Hook and Kick, Auto hides Run), and 13 rows fit
    1280×720 in a denser layout.
- **N12, sweep buffer:** a strike pressed before Sweep crouch hold is kept and sweeps the moment the hold is reached
  (measured: the sweep starts 0.15 s after the crouch press). Letting go of crouch first drops it, and a strike pressed
  before the crouch still jabs.
- **N4:** Jab lunge 0.7 R.
- **N6, Duel camera:** Fixed (default) or Framing (K07's).
  - Fixed frames the whole fenced square plus **Fixed camera margin** (1 R), and the north side a critter's height, at
    Camera pitch. It never moves in the duel.
  - **Measured: a fighter stands 7.6% of the view's height at 1280×720**, not the planned ~10%. The 32 R square fills
    the height, so the arena size (S6) or a smaller margin closes the gap.
- **N9, Spar** (the new default Dummy moves): it drives the fighter's own controls (`duelSparInput`, `duel-moves.js`),
  never planted.
  - It walks toward a distance re-rolled in 2–4 R every 0.5–1 s and turns to face you when it stands.
  - On a beat of **Spar beat from–to** (0.6–1.6 s; none while Dummy attacks is Off) it throws a string of 1–3 hits (55%;
    under Split each a random button) after stepping in to 2.6 R. Otherwise it throws the knee (15%, through K07's plan
    with Run held), the sweep, the flying kick or the grab (10% each), or walks to your hips and stomps when you are down.
  - **Dummy reverses** and **Dummy blocks** gain 25% per strike and default to it: the block's roll covers what the
    reversal left, giving 25% reverse, 25% block and 50% neither (measured 1000 / 975 / 2025 of 4000). **Dummy techs**
    defaults to 50%.
  - Measured over 60 s against an idle fighter: 75–96 R walked, a median 2.8–3.4 R apart, every strike and context move
    thrown. An idle fighter spends about a third of the time down, so many beats are stomps.
- **The Controls card** follows the settings: a Run row and a Strikes row (X, Y, B), or Attack under One.

**Found in the build** (measured; candidates for the K08 test):
- **The flying kick flies over a close target:** pressed about 1.8–2.3 R from it, the kick overruns before its active
  frames. It lands from about 2.4–5.3 R. The slower walk carries a walking jump less (4.5 R/s, from 6). The smoke now
  jumps from 5 R.
- **The Controls card can't be reached in K builds:** its overlay sits in the old character select, which X42.02 hides
  (since X42.02, not K08). Key Bindings (main menu, Settings › Controls) shows the new layout.
- **Shift as Run:** five quick Shift presses open Windows' Sticky Keys prompt. Testing is on pads; rebind if it bites.

**Known gaps:** Spar backs off by turning and walking away (no backstep clip) and turns to face you outside its
controls. The Key Bindings page off the X42.03 stage keeps its old spacing. `tools/smoke.mjs` is 43.6 KB. S5's gaps
stand.

**Open for the K08 test:** the walk and run speeds and the tilt walk; LT as Run and the knee's 80%; the Split strings
against One; crouch on RT and the sweep buffer; the jab's reach; the fixed camera's size; Spar's spacing, beat, mix and
defence.

## Tickets

- [x] Design grilling (2026-10-16): this spec
- [x] S0 build: bake tool, Anim Lab, retargeting check → **go** (K01, 2026-10-16; see the S0 build note)
- [x] K02 build: S0 fixes (head, spin, IK limbs, stance spread, startup speed; see S0 test, round 1)
- [x] S0 test (2026-10-16): round 1 on K01 found three retarget faults → K02; round 2 on K02 passed → **go**, K02's
  defaults stand
- [x] S1 build: movement, camera, arena, idle dummy (K03, 2026-10-16; see the S1 build note)
- [x] S1 test (2026-10-16): passed on K03, no notes; K03's defaults stand
- [x] S2 build: striking, hit zones, KO and rounds, rhythm dummy (K04, 2026-10-16; see the S2 build note)
- [x] S2 test (2026-10-16): passed on K04, no notes; K04's defaults stand
- [x] S3 build: knockdown ragdoll, get-ups, stomp (K05, 2026-10-17; see the S3 build note)
- [x] S3 test (2026-10-17): passed on K05, no notes; K05's defaults stand
- [x] S4 build: reversal, block, guard break, anti-mash, defending dummy (K06, 2026-10-17; see the S4 build note)
- [x] S4 test (2026-10-17): passed on K06, the gate is a **keep**; K06's defaults stand, tuning in S6
- [x] S5 build: context moves, grab, extra counters, wall-splat; push, grapple and mash out of the build (K07,
  2026-10-17; see the S5 build note)
- [x] S5 test, round 1 (K07, 2026-10-17): visual bugs and refinements found; not passed
- [x] S5 refinement design session (2026-10-18): 17 notes grilled in 19 questions → K08 (play), K09 (look); see S5
  test, round 1
- [x] K08 build (play): the ratings fix, Run button and speeds, the Split layout with crouch on RT, the sweep buffer,
  the jab lunge, the fixed camera, the Spar dummy (K08, 2026-10-18; see the S5 fix build note)
- [ ] K08 test (play)
- [ ] K09 build (look): arm push-out, noodle limbs, the knee's arm tuck, the counter-throw's turn and the eyes fix, the
  ragdoll's push out of standing fighters, the blood pool; then its test (S5 passes when both have)
- [ ] Open after S6's gate: a 2–4 player brawl on the fixed camera (N11)
- [ ] S6: two-player tuning pass
