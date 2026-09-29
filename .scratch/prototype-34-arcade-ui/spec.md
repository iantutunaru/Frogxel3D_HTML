# Prototype 34: Arcade UI

Source: `prototypes/33-experiment-01-king-of-the-hill.html` → `prototypes/34-integration.html`.
The designer agreed these decisions on 2026-09-29 in a grilling session.

This prototype promotes Experiment 33-01 King of the Hill into the integration sequence. Its rules, defaults, statistics, and GDD deviations (`.scratch/33-experiment-01-king-of-the-hill/spec.md`) become the integration baseline. The change is presentation only. It adds two display settings (`debugOverlay`, `screenShake`) and a match-level `roundRestarts` count in the results JSON.

The goal is a UI that reads like an arcade game rather than a debugging tool.

## Zone in the arena

- The ring drawn over traffic and the white progress arc are removed.
- The zone is drawn under traffic like road paint: a thin dashed edge line and a soft tint in the owner's colour.
- Contested zones show faint, slow stripes.
- Each point scored sends a short pulse of the scorer's colour through the tint.
- Ownership and progress are shown in the HUD instead.

## Gameplay HUD

The designer revised this layout on 2026-09-29 after playing the first build. Cards looked too big, did not scale, and left a lot of empty space.

- **Scaling:** every HUD size uses one unit, a hundredth of the arena clamped between 6.5px and 16px, so the layout keeps its proportions from 1280×720 to 4K.
- **Arena size:** the arena is the largest square that leaves each side column at least 170px. On narrow windows the arena shrinks instead of letting cards cover it.
- **No top strip:** the arena runs nearly the full window height.
- **Left column:**
  - The clock block sits at the top: the timer, "ROUND n · FIRST TO n", and the zone badge. The timer turns red for the last 10 s and reads SUDDEN DEATH in overtime. The badge shows OPEN, "P# HOLDS" with a progress ring in the owner's colour, or a striped CONTESTED ring.
- **Right column:**
  - The brand and pause hint sit at the bottom, with the global debug block above them when debug is on.
- **Card placement:** each card sits against the arena edge, vertically centred on its spawn's height and clamped clear of the clock and brand blocks. N is top right, E middle right, W middle left, S bottom left. Cards move when spawns rotate between rounds.
- **Compact card:** about 11% of the arena tall.
  - A header row: P# tag, name, and round pips.
  - A score that bumps when a point lands, with one status icon beside it when relevant: skull with the respawn countdown, held, holding, or dazed. There is no sentence text.
  - A thin progress bar.
  - A scoring player's card glows and fills the bar. A contesting player's status slot shows a moving CONTESTED stripe.
- **City backdrop:** the city continues past the arena at the arena's scale: rooftop blocks, the avenue and corner streets running on, and a few vehicles standing in their lanes. It is static, dimmed, and slightly blurred, and redrawn only on resize or after leaving settings. The menus sit on the same backdrop, darker and more blurred.
- The rules legend and HUD buttons are removed.

## Feedback

- A large 3-2-1 countdown with the round number, then GO.
- Centre callouts for SUDDEN DEATH and for "P# WINS" (the round or the match), in the winner's colour. Results appear 1.8 s after the round ends.
- A 4px screen shake of 0.22 s when a vehicle kills a player (`screenShake`, default on).
- Low-volume sound cues that follow the sound toggle:
  - rising and falling blips for joining and leaving
  - countdown beeps
  - a soft tick on each point
  - a buzz when the zone first becomes contested
- The kill toast is shortened to "P# hit by …".

## In-arena indicators

- The holder's timer is a thin arc in the holder's colour that drains.
- The knockback, protection, and held rings are thinner.
- Spawn circles show a small P# tag instead of large name labels. While the player is dead, the tag shows their respawn countdown.

## Debug overlay

`debugOverlay` defaults to off. F3 toggles it during play and anywhere outside text fields. It can also be set from the Display settings or the pause menu.

When it is on, the overlay shows:

- **Under each card:**
  - exact state
  - dash and push cooldowns
  - re-grab immunity
  - zone fraction and whether the player is inside
  - pushes landed/tried, evictions, traffic kills, grabs, throws, and time in zone
- **Under each player in the arena:** dash and push cooldowns.
- **Global block:**
  - frame time and step
  - phase and time
  - restarts
  - zone occupants and king
  - car count
  - lanes currently telegraphing
  - time until the next vehicle emerges

Readouts refresh ten times a second.

## Pause menu

- Any joined player can open it: Esc on the keyboard, or Start on that player's gamepad. The panel names who paused. Hiding the tab also opens it, without a name.
- Items: Resume, Sound, Debug overlay, Restart round, Return to lobby. Return to lobby needs a second press.
- Navigation works three ways:
  - D-pad or left stick, then A
  - arrows or W/S, then Enter, Space, F or /
  - the mouse
- B, Start, or Esc resumes.
- Resuming runs the established 3-2-1 countdown.
- Restart round discards the current round's scores and statistics, keeps round wins, restarts the countdown, and adds 1 to `match.roundRestarts`.

## Menus

The menus are restyled to match the city map: system sans-serif, dark slate panels, player colours as the only strong accents, and light primary buttons. Gold stays unused.

**Join screen:**
- A "FROGXEL3D" wordmark drawn on a canvas in chunky 5×7 pixel letters. The letters cycle through the player colours and bob gently, and a pixel frog hops beside them. It animates only while the join screen shows.
- A "Prototype 34 · King of the Hill" pill.
- Four slots, each showing the device and its controls as keycaps.
- Four rule tiles.
- Settings and Sound buttons.
- "Start · N players". Enter also starts the match with 2+ players, and a pulsing "Press Start or Enter" prompt appears.

**Settings screen:**
- A category sidebar: Round & Zone, Movement & Push, Grab & Throw, Traffic, Streets & Furniture, Display.
- Each category's previews are pinned beside its controls.
- Reset, Export JSON, Import JSON, and Done sit in the header.
- Esc returns to the lobby.

**Results screen:**
- A winner card in the winner's colour.
- One compact row per player showing the score, pips, time in zone, evictions, and deaths.
- The full Shared, King of the Hill, and City tables in a collapsed "Detailed stats" section.
- Copy Results JSON, Return to Lobby, and Next Round / Play Again. Start on a gamepad also continues.

The page title is "Frogxel3D — 34 King of the Hill". The results JSON `prototype` field is `34-integration`.
