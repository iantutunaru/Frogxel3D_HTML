Status: draft (step 1 research done; step 2 evaluation next)

# Lobby rebuild

| Field | Value |
| --- | --- |
| Owner | Ianis |
| Based on | I40 (the X39.17 bootcamp lobby) |
| IDs | Experiments are cut in step 3 (`X40.NN`); this file then splits into their specs |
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
3. **Improvement**: flagged experiments off I40, running alongside M1. They start after the weekend table playtest.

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

## Tickets

- [x] Step 1: gap research doc
- [ ] Weekend table playtest: lobby observations appended above
- [ ] Step 2: evaluation (ranked problems, theme pick, experiment candidates)
- [ ] Step 3: experiments cut with `node tools/new-experiment.mjs`; this file splits into their specs
