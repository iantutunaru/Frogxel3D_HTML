Status: parked on main 2026-10-16; continues on the `lobby` branch (the 2026-10-16 playtest moved the bootcamp and this rebuild off main, and I42 restores character select). Step 3 below is as of 2026-10-13.

# Lobby rebuild

| Field | Value |
| --- | --- |
| Owner | Ianis |
| Based on | I40 (the X39.17 bootcamp lobby) |
| IDs | L1 = [X41.01](shipped/X41.01-hq-room.md), L2 = [X41.02](shipped/X41.02-status-strip.md) (cut 2026-10-13 on I41, parked off main 2026-10-16); L3–L5 continue on the `lobby` branch |
| Evidence | Designer complaint list and references (grilled 2026-10-13); the weekend table playtest (below) |
| Research | [2026-10-11 warm-up lobbies](../Research/2026-10-11-warm-up-lobbies-in-party-games.md), [2026-10-13 lobby readability and polish](../Research/2026-10-13-lobby-readability-and-polish.md) |
| References | [`Research/refs/lobby/`](../Research/refs/lobby/): LittleBigPlanet (Vita pod), Rubber Bandits (hideout), Ultimate Chicken Horse (treehouse) |

## Problem

The bootcamp lobby looks sloppy, is not fun and is hard to read. In priority order: **readability**, then **fun**,
then **polish**.

## Plan

Three steps, each in its own chat. Each step ends in a file the next one reads.

1. **Research** (2026-10-13): a gap study on top of the 2026-10-11 doc covering readability, visual hierarchy,
   polish, framing and camera, home-base themes, and teaching without pressure.
2. **Evaluation**: today's lobby measured against the jobs and direction below, using the complaint list,
   screenshots of the current lobby (`--dev` build, `window.DBG`) and the weekend playtest notes. Output: a ranked
   problem list and the experiment candidates, written into this file.
3. **Improvement**: flagged experiments, running alongside M1. Brought forward on 2026-10-13: the rebuilt lobby
   must be ready for the weekend table playtest (see Step 3 below).

## Decisions (grilled 2026-10-13)

- **Jobs, in priority order:** join and get a slot or colour; ready up and start; teach controls and mechanics;
  something to do while others join; set the tone and build hype. Settings stay on the pre-game settings screen.
- **Scope:** from leaving the main menu to the match kicking off, including both transitions (join moment,
  countdown or kickoff).
- **Format:** keep a playable hub, but drop the military bootcamp theme for a cozy home base. Step 2 picks the
  theme. A campaign HQ fits the election names already in the game.
- **Camera:** the lobby gets its own tighter, fixed, shared camera over a compact room. AGENTS.md allows the
  camera to move outside play. Today the lobby uses the match camera with a wider floor (`bootSpan`).
- **Teaching:** clearer and lower-pressure at the same time. Leaning towards self-explaining toy stations (a sign
  with the input glyph and the result, maybe a looping ghost demo) over lecturing instructors; step 2 decides.
- **No quick fixes** to the current lobby (hats, sign size); everything folds into the rebuild.
- GDD §12 still describes the old character select; GDD v0.4 updates it after the rebuild settles.

## Evidence

### Designer complaints (2026-10-13, verbatim)

- everything blends in
- environment looks low effort and unreadable
- it's hard to understand what you need to do
- all text/signs is too small
- road and textures look artificial
- hats don't seat proper on sergeants
- sergeants need more polish
- should feel less as a bootcamp and more like lobby
- feels too much pressure now
- some mechanics are not taught well (push/dash, taxi, throw, sand ring)
- armoury and changing room feel half assed

### What the references share

1. A home base (pod, hideout, treehouse), not a training ground: cozy and low pressure.
2. Few destinations, each a landmark with a huge label (text about 4–8% of screen height).
3. One obvious focal point that means "start here" (the glowing door, the central globe).
4. Player status in a screen-edge strip in each player's colour (Rubber Bandits at the top, UCH at the bottom);
   empty slots show a join prompt. Nothing floats over heads.
5. Clear figure–ground: a clean, mid-toned floor; clutter at the edges; anything usable is saturated or lit.
6. A tight, close camera in LittleBigPlanet and Rubber Bandits: characters are big and the room fills the frame.
   UCH is the exception: its characters are about 3% of screen height, and it relies on huge labels and the status
   strip to stay readable. Step 2 weighs camera closeness against label size and the status strip.

### Weekend table playtest (to append)

Lobby observations with first-time players, round-1 bubbles on (the owed X39.17 ticket): where they hesitate, what
they ask, which stations they skip, how long until everyone is ready.

## Evaluation (step 2, 2026-10-13)

Today's lobby measured at 1280×720 in a `--dev` build of I40, two pads joined, with close-ups of every station. The
weekend playtest has not run yet; its notes may re-rank this list.

### Measurements

| What | Today | Target (research §4) |
| --- | --- | --- |
| Character height | ~5% of screen height (about 35 px); the match camera frames the whole 1630-unit clearing plus `bootSpan` | 15–25% (LBP, Rubber Bandits), or ~3% only with UCH's strip and huge labels |
| World labels | Building and station boards 5–8 px tall (~1%); lever, course-step and notice boards ~3 px, unreadable; the largest world text is the instructors' name tags | ≥ 2.4% (17 px) as a floor; 4% (29 px) or more on an outlined plate |
| Screen-edge UI | One 14 px hint pill at the bottom; the player cards are hidden in the lobby | A strip with one slot per player, join prompt in free slots |
| Player status | Over heads: P1/P2 tags, UNDECIDED / ★ SWORN IN pills (12 px), hidden when players bunch | In the strip; over heads only as a brief pop |
| "Start here" | The parade ground: a pale grey disc on pale sand, unlabelled, four footprints; the faintest thing in the centre | The brightest, most saturated object, centre-back, labelled |
| Destinations | ~10 usable (3 check-in buildings, 2 levers, 4 instructors, 5 course stations, the parade ground) among ~12 décor props (truck, mess, campfire, goat, water tank, tents, laundry, jeep, latrine, flags) | 3–5, each a landmark |
| Saturation | The loudest things are the pink, purple and yellow trees at the frame edge and the salmon tackle-bag lane; usable things are blockout grey or tan, like the décor | Usable = lit and saturated; décor dark and desaturated at the edges |
| Teaching | Walk to an instructor, press Use, read a 13 px bubble of 15–25 shouted words; 4–5 lines per instructor, one at a time | Glyph → result plate, a ghost demo, a target that reacts and resets |
| Tone | March music, "MAGGOT", instructors that beep and explode when moved off post, a numbered drill course, UNDECIDED labels | Residents who cheer; warm light, soft ambience; untimed, unscored |
| Kickoff | POLLS OPEN IN 3-2-1 callout, then a hard cut to the match and the intro card | A camera move into the arena; juice at state changes |

### Ranked problems

Priority order from the brief: readability, then fun, then polish. Each row names the complaints it explains.

1. **Everything is too small to read** (readability). Characters at 5% and labels at ~1% of screen height, because
   the lobby borrows the match camera over a room bigger than the arena. No sign fix can work at this distance; the
   room has to shrink and the camera close in. *Complaints: all text too small; unreadable; everything blends in.*
2. **Nothing says "start here" or "what next"** (readability). The start disc is the faintest object, nothing on
   screen says who has joined or is ready, and the only instruction is a small bottom pill.
   *Complaints: hard to understand what you need to do.*
3. **Inverted value hierarchy and too many destinations** (readability). The frame edges are the loudest part;
   usable things share grey and tan with ~12 décor props; ten destinations compete.
   *Complaints: everything blends in; environment unreadable.*
4. **Teaching is a lecture** (fun, readability). Mechanics arrive as shouted text, one line at a time; push/dash
   charge, the cart (taxi), throw and the sand ring are described, never shown, and their stations don't react
   much on their own. *Complaints: mechanics not taught well; hard to understand.*
5. **The tone is pressure** (fun). Drill-sergeant voice, exploding instructors on a timer, a numbered course and
   UNDECIDED labels read as homework and judgement. *Complaints: too much pressure; feels like a bootcamp.*
6. **Half-finished materials** (polish). Blockout greys next to finished trees, procedural road and worn-sand
   textures, many props at blockout quality, hats that float. *Complaints: road and textures artificial; armoury and
   changing room half done; sergeants' hats and polish.*
7. **Flat transitions** (polish, hype). Join is a respawn drop; ready is a two-note beep; kickoff is a hard cut.

### Decisions (grilled 2026-10-13, step 2)

- **Theme: Campaign HQ.** A cozy storefront campaign office on the storybook avenue, keeping the election names
  (candidates, polls open, the Seal). Material: painted wood and paper (plank floor, posters, cardboard cutouts,
  bunting, painted lettering), flat colours with real light and soft shadow, no noise or stripe textures.
- **Camera: close.** A compact room, roughly a third of the arena's width, under its own fixed camera; characters
  about 15–20% of screen height. Room size is tuned against dash and throw distances in the spec.
- **Destinations (four):** the lit front door with a ready mat per player (the start, same rule as today: 2+ joined,
  everyone on their mat, 3 s countdown, stepping off cancels, no hits on the mats); one wardrobe rack for species and
  Block/Phase; the toy corner; Traffic and Grab as two lit wall switches by the door. The Command tent goes: controls
  move to the status strip.
- **Toys (three):** a wobbly dummy for push and dash charge, a ballot box to throw dummies into, a toy car on a small
  track to block or phase. The push-out ring and the zone are taught at the kickoff and by round-1 tips.
- **Residents:** two campaign volunteers by the door who wave at joins, cheer ready-ups and the countdown, and squeak
  when pushed or thrown, then waddle back. No tips, timers or explosions; the instructors go.
- **Audio:** a soft campaign-office loop and room ambience replace the march, with a music layer added when everyone
  is ready.
- **Kickoff:** at zero the doors swing open and the camera pulls out through them onto the avenue, pausing over the
  Seal and the road with big labels, then settles on the match framing; the intro card follows as today.
- **Slicing:** the room first, then layers. The status strip is independent and runs alongside it. The room alone
  teaches less than today (plain toys, no instructors); teaching is judged with the toy-station flag combined in a
  `_dev` build.

### Experiment candidates

IDs are assigned with `node tools/new-experiment.mjs`. L1 and L2 start together; L3–L5 build on L1 and
start once it is adopted, so each numbered build is meaningful alone.

| # | Candidate | Fixes | Contents | Needs |
| --- | --- | --- | --- | --- |
| L1 (X41.01) | **Campaign HQ room** | 1, 3, 5, 6 | The room, its camera, material and value hierarchy; the lit door and ready mats; the wardrobe rack; the wall switches; the three toys ported as plain reactive props; at most six world labels, ≥ 4% of screen height on outlined plates; cozy audio. Instructors, the course, the Command tent and camp décor go. | — |
| L2 (X41.02) | **Status strip** | 2 | A screen-edge strip, one slot per player in its colour: 3D species bust, name, loadout icon, the player's own control glyphs, a ready tick. Free slots are grey with the join glyph and key. Replaces the over-head tags and UNDECIDED / SWORN IN pills. Works on today's bootcamp and on L1. | — |
| L3 | **Toy stations** | 4 | A plate per toy (input glyph → arrow → result pictogram), a looping ghost demo of the move, a big reaction (pop, number, spin) and a self-reset. Untimed, unscored. | L1 |
| L4 | **Join, ready and volunteers** | 5, 7 | Join pop and sting with the strip slot sliding in; ready tick and chime; all ready: the door brightens; the two volunteers. | L1 (L2 for the slot slide) |
| L5 | **Kickoff** | 7, 4 | Doors open, the camera pulls out onto the avenue, pauses over the Seal and the road with big labels, settles on the match framing. | L1 |

The step-3 open questions (room size, the strip's edge, controls before L2, the Straw Candidates) are settled in the
X41.01 and X41.02 specs.

## Step 3 (grilled 2026-10-13)

- **Before the playtest, not after.** The designer wants the new lobby in the weekend table playtest, so its lobby
  notes judge the rebuild instead of the bootcamp. Step 2's ranking stands; the notes may re-rank L4 and L5.
- **Base:** X40.01 was adopted without its playtest and I41 (v0.30.0) cut, so the lobby work starts from the settled
  guard rule.
- **Flag, not branch** for L1: the HQ keeps the lobby state the match code already checks and swaps the bootcamp's own
  functions, in new files.
- **Weekend scope:** L1, L2 and L3. L4 (join, ready, volunteers) and L5 (kickoff) wait until after the weekend.
- **Audio split:** L1 has the room loop and ambience; the all-ready music layer moves to L4.

### Timeline

1. Build L1 (X41.01), one or two chats, on the critical path; L2 (X41.02) in a parallel chat.
2. The designer checks both by hand midweek; adopt both and cut I42 (a Feature).
3. Cut L3 on I42 with `node tools/new-experiment.mjs` and build it. The weekend runs L3's numbered build.
4. Fallbacks: I42 if L3 is not ready; I41 (the bootcamp) if L1 and L2 are not signed off by about Friday. Round-1
   bubbles are on either way.

## Tickets

- [x] Step 1: gap research doc
- [ ] Weekend table playtest: lobby observations appended above
- [x] Step 2: evaluation (ranked problems, theme pick, experiment candidates), done before the playtest; re-rank
      if its notes disagree
- [x] Step 3: L1 and L2 cut as X41.01 and X41.02; their specs hold the details
- [ ] Build X41.01 and X41.02; designer check; adopt both and cut I42
- [ ] Cut and build L3 on I42 for the weekend
- [ ] L4 and L5 after the weekend
