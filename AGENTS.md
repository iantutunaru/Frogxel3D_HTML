## Agent skills

### Grilling

When using `grill-me` or the `grilling` skill, ask in numbered rounds: each round asks every question whose prerequisites are settled, each with a recommended answer, then waits for the user's answers before the next round.

### Issue tracker

Issues are tracked as local Markdown files under `.scratch/`. See `docs/agents/issue-tracker.md`.

### Triage labels

Triage uses the default five-role label vocabulary. See `docs/agents/triage-labels.md`.

### Domain docs

This is a single-context repository. See `docs/agents/domain.md`.

## HTML game prototypes

### Design authority

Read `Game Brief/Multiplayer_Prize_Runner_GDD_v0.1.md` before designing or changing gameplay. Treat its decision labels as follows:

- `LOCKED`: preserve the rule unless the user explicitly requests a deviation. Identify any requested deviation in the handoff.
- `PROTOTYPE DEFAULT`: use it as the initial behavior or value and expose it for tuning where practical.
- `PLAYTEST / TBD`: treat it as an open experiment rather than settled design.

Build integration prototypes that test the game loop as a whole. Keep every main prototype playable from joining through match completion and restart. Create focused experiments by copying an integration prototype instead of weakening the main sequence.

### Files and dependencies

- Store all integration prototypes and experimental copies in `prototypes/`.
- Name main prototypes `NN-integration.html`, using a zero-padded sequence such as `01-integration.html`.
- Name experimental copies `NN-experiment-NN-description.html`, where the first number identifies the source integration prototype.
- Preserve previous numbered prototypes. Create the next file instead of overwriting an earlier version.
- Each prototype is one genuinely self-contained, offline-shareable HTML file with inline HTML, CSS, and JavaScript.
- Use no network requests, CDNs, external runtime dependencies, or separately loaded assets.
- For now, use code-drawn Canvas visuals and Web Audio effects. Use no embedded artwork.

### Runtime and presentation

- Target current desktop Google Chrome.
- Implement the game in 2D for now, using a fixed shared gameplay view. Use Dungeon styling for the original arena and preserve the established City styling when extending the City prototypes.
- Adapt the layout to the browser viewport and ensure it fits and remains usable at 1280x720 or larger.
- Favor gameplay readability: distinct player colors, clear prize states, visible carrier state, hazard telegraphs, and restrained effects.
- Support 2–4 local human players through gamepads and a shared keyboard. Do not add bots.
- Begin with a simple join screen where players claim slots before the match starts.

### Settings and playtest data

- Provide a dedicated pre-game settings screen for exposed tuning values.
- Add live previews to settings sections when a preview materially helps a designer understand the value.
- Store defaults in the HTML file and reset to them on each load. Do not use cookies, `localStorage`, IndexedDB, or other browser persistence.
- Support settings export and import as JSON.
- Record score, prizes banked, prizes dropped, deaths, pushes landed, carrier interceptions, and time spent carrying for each player. Show these in a post-match summary and include them in the results JSON export. Version-specific statistics may be added without removing the shared fields.
- Do not add an in-prototype test guide or version-notes panel.

### Handoff and verification

Keep gameplay verification manual; do not automate full browser playthroughs. Run inexpensive checks appropriate to the change, such as validating HTML and JavaScript syntax and exercising settings and results JSON round trips when practical. In the chat handoff, provide concise manual test cases for a game designer that cover the changed behavior, full match flow, local inputs, relevant settings and previews, JSON round trips, layout, restart behavior, and visible failures such as console errors. Clearly identify hardware-dependent gamepad checks.

### Prototype 23 review — 2026-09-24

When reviewing or extending `prototypes/23-integration.html`, use this review baseline alongside the GDD. These findings remain unresolved as of this review; recording them did not change gameplay. Recheck applicability in later prototypes before carrying findings forward.

#### Established design changes

Account for earlier intentional changes when comparing against the GDD: City traffic, ring roads, fences, carrier-triggered bollards, prize numerals, Push becoming Throw while carrying, a separate Drop input, removed power-ups, lunge-based pushes, knockback input lock, repeat-push immunity, and removal of chain reactions and dash-contact bumps. Three-player occupancy asymmetry was accepted. Instant normal-ground movement is established since prototype 6, although its original direct approval was not recovered.

Preserve pre-lunge momentum as the source of push-strength differences; the lunge's own speed adds no force. This was explicitly confirmed in the [Add push-direction dash task](codex://threads/01a0abad-878c-7d00-a1ae-e52075a8bd66). Repeat-push immunity was requested in the [Update push and prize behavior task](codex://threads/01a0ab7e-0438-74e2-9a38-b12e8a891f61). Both intended rules are currently violated by the implementation below.

#### Confirmed defects

All function references below are in `prototypes/23-integration.html`.

| Priority | Finding and evidence | Correction target |
| --- | --- | --- |
| P1 | `loop()` continues gameplay after `updateFlow()` records the round winner and results snapshot. A final-frame bank produced exported scores 2–0 and a P1 winner while live scores became 2–3. | Stop gameplay updates once the round ends; derive the winner, displayed results, and export from the same final state. |
| P2 | `resolvePushLungeContacts()` accepts targets already in knockback and replaces their velocity. | Enforce the established repeat-push immunity. |
| P2 | `beginPushLunge()` captures no incoming momentum; `resolvePushLungeContacts()` applies constant `settings.pushForce`. | Preserve standing/running/dash force differences using pre-lunge momentum. |
| P2 | `updatePlayers()` processes Dash and Push before updating facing. Up + Dash while previously facing right dashes right. | Use current movement input to establish facing before initiating an action. |
| P2 | `loop()` caps elapsed time at 25 ms and discards the remainder. At 30 FPS, 60 real seconds advances gameplay only 45 seconds. | Preserve elapsed time with bounded simulation steps and a deliberate background-tab policy. |
| P2 | The global `keydown` handler prevents default movement/action keys even in the settings textarea or focused controls. | Scope gameplay key interception so text editing and control navigation work normally. |
| P2 | Settings import clamps ranges but accepts fractional counts such as `roundWins: 1.5` and `ringCars: 8.5`; the latter creates nine unevenly spaced cars. | Validate integer and step constraints consistently with the settings controls. |
| P2 | Slip acceleration, slip friction, and river-dash forgiveness remain exposed although City has no usable ice or rivers. | Expose controls and previews only where they affect the active arena. |

#### Efficiency and readability follow-ups

- `updateHUD()` rebuilds its HTML every frame; update DOM content when displayed values change.
- Walking and dashing retain support sampling and river-planning work for removed terrain. Simplify or bypass those paths for City. A major performance bottleneck was not established.
- Triangular base visuals differ from rectangular banking/protection regions. This was already acknowledged in earlier prototype work; treat it as an inherited readability concern.

#### Open GDD decisions

Prototype 15 introduced a fixed economy of four 1-point prizes plus one 3-point prize, omitted the late Relic, and replaced golden-prize sudden death with replaying tied rounds. Explicit approval for these changes was not recovered. Treat them as unresolved inherited departures, not confirmed regressions or approved exceptions. Resolve their intent with the designer before restoring GDD behavior or treating the departures as settled design. The tie-replay question remained unanswered at this review.

#### Verification evidence

JavaScript syntax and the default settings JSON round trip passed. Isolated function checks reproduced the results inconsistency, repeat-push behavior, stale dash direction, textarea interception, and fractional imports. No full browser playthrough was automated. Manual verification remains for complete match/restart flow, 1280×720 layout, settings previews, settings/results JSON exports, console errors, and hardware-dependent gamepad inputs.

### Prototype 24 — 2026-09-24

`prototypes/24-integration.html` addresses the Prototype 23 confirmed defects and efficiency follow-ups. The decisions are recorded in `.scratch/prototype-24-fixes/spec.md`. When extending Prototype 24 or later, treat these rules as established:

- The round ends before any other simulation in the step where it finishes. The arena then freezes.
- A push lunge that reaches a knocked-back target stops against it and counts as a miss.
- Push force is `pushForce` + `pushMomentumScale` × pre-lunge velocity along the facing. No post-dash grace window applies.
- Simulation uses fixed 1/120 s steps. Hiding the tab pauses the match, which resumes after a 3-2-1 countdown.
- Ice and river code remains. Its checks and settings activate only when `iceZones` or `rivers` contain entries. Reintroducing rivers also requires log movement, drowning, and `hazardTempo` from prototype 14 or earlier.

The inherited triangular-base readability concern and the open GDD decisions above remain unresolved.

### Prototype 25 — 2026-09-24

`prototypes/25-integration.html` replaces the ring roads and the NW–SE underpass road with water and boats. The decisions are recorded in `.scratch/prototype-25-rivers/spec.md`. When extending Prototype 25 or later, treat these rules as established:

- The river loop, the corner pools, and the two centre ponds are water. Base islands are always land. Only the NE–SW road carries traffic, and there are no traffic lights.
- Dash is the only way over water. A carrier's dash from land may only land on a boat. Empty-handed dashes keep the guided landing and refuse hopeless jumps.
- Walking keeps the whole body on land, so banks act as walls. Knockback that puts a player's centre over open water drowns them. Push lunges stop at the water's edge. Boat edges are walls for a rider's own movement.
- Base bollards (shore arcs, funnels, and island rings with two ±45° gaps) rise only while that base's player carries a prize, and they block dashes too.
- A prize that ends in water, or whose throw crossed water, resets to its spawn. A prize that lands on a boat rides it.

### Prototype 26 — 2026-09-24

`prototypes/26-integration.html` fills the NW and SE corner pools with parks. The decisions are recorded in `.scratch/prototype-26-parks/spec.md`. When extending Prototype 26 or later, treat these rules as established:

- The NW and SE corners keep water only in the island river rings and the edge strip where boats turn. The rest is visual-only park that plays like the plaza. The centre ponds remain water.
- The 1-point prizes sit in the parks (NW, SE) and on the NE–SW median near the corners (NE, SW). `parkPrizeDistance` and `medianPrizeDistance` move each pair symmetrically along its diagonal.
- Bank arcs extend through the parks to the edge strip. Their dash-onto-boat openings stay centred on the plaza shore. A `parkSpurLength` gate spur leaves each arc at the old pool shore and runs toward the park's middle, owned by the same base.

### Prototype 27 — 2026-09-24

`prototypes/27-integration.html` makes bollards owner-only. The decisions are recorded in `.scratch/prototype-27-owner-bollards/spec.md`. When extending Prototype 27 or later, treat these rules as established:

- A raised bollard blocks only its carrying owner. Other players, traffic, and resting prizes pass through. A shared median crossing piece blocks only the owners whose bollards are up.
- A thrown prize is stopped only by its thrower's bollards, which stay up until it lands.
- Funnels keep only their road-side branch, which continues across the carriageway to the median crossing piece. Park bank arcs continue along the edge strips, leaving `parkCornerGap` at each park corner.

### Prototype 28 — 2026-09-24

`prototypes/28-integration.html` is a readability pass over Prototype 27. Water, prize, base, and road-wall geometry are unchanged. Only the shore bollards and park corners moved. The decisions are recorded in `.scratch/prototype-28-readability/spec.md`. When extending Prototype 28 or later, treat these rules as established:

- The style is clean and cartographic. Lightness carries rules (light land is safe, the dark road kills, water drowns) and hue carries place (soft green parks and median). Gold is reserved for prizes, and P4 is Violet.
- The base pad is drawn as the real banking and spawn-protection rectangle in the owner's colour. Lowered bollards are drawn as faded ghost posts identical to the raised posts (`bollardLineOpacity`), spaced evenly along each section.
- The lane just outside each tunnel brightens `carTelegraphLead` seconds before a car emerges.
- Shore bollards (bank arcs, edge-strip runs, island rings) have their post centres on the waterline. They move inland only when a narrow channel would let them touch a carrier riding a boat.
- The park edge-strip runs meet in the NW and SE corners. `parkCornerGap` is removed, replacing the Prototype 27 corner-gap rule.

### Prototype 29 — 2026-09-24

`prototypes/29-integration.html` adds a loose-prize return and a bollard retract delay to Prototype 28. The decisions are recorded in `.scratch/prototype-29-loose-prizes/spec.md`. When extending Prototype 29 or later, treat these rules as established:

- A prize that has left its spawn and rests on land or a boat returns if nobody picks it up within `looseReturnTime` (default 15 s, toggled by `looseReturnEnabled`). Each pickup clears the timer. In regulation it respawns after its slot delay; in Final Delivery it leaves play. A draining gold ring shows the timer.
- After the owner stops carrying for any reason except banking, raised bollards keep blocking for `bollardDelay` ("Raise / retract delay") before sinking; for throws the countdown starts at landing. Banking lowers them at once.
- `prizesTimedOut` joins the per-player statistics.

### Prototype 30 — 2026-09-24

`prototypes/30-integration.html` adds carrier safe-point drops, road bollards, and tunnel-mouth fences to Prototype 29. The decisions are recorded in `.scratch/prototype-30-safe-drops/spec.md`. When extending Prototype 30 or later, treat these rules as established:

- While carrying, a player's safe point is where they last stood on land (carriageways included) or a boat. It is stored boat-relative. A carrier's death sends the prize there. A push, manual drop, or swap drop that would land in open water also goes there. Throws still reset to spawn when they cross or land in water.
- At each NE–SW crossing, a mirror of the carriageway branches and median piece sits on the tunnel side of the zebra, at the same distance. Each branch belongs to the base whose carriageway it closes, and the median piece is shared.
- A permanent fence closes each tunnel mouth along the edge-strip waterline, joining the railing ends. It blocks everyone, including dashes.

### Prototype 31 — 2026-09-24

`prototypes/31-integration.html` fixes the Prototype 30 review findings (`.scratch/prototype-30-review/review.md`). The decisions are recorded in `.scratch/prototype-31-fixes/spec.md`. When extending Prototype 31 or later, treat these rules as established:

- Throws are judged only by where they land. Land keeps the prize, a boat carries it, and open water resets it to spawn. Crossing water no longer resets a throw, which replaces the throw rules in Prototype 25 and Prototype 30.
- A guided dash cancelled during a dash-push ends the push at the restored position as a miss.
- An outstanding throw keeps its thrower's bollards up even if the thrower dies. A prize resting at its own spawn has no loose-return timer; the timer is set only after the prize's final resting point is known.
- The river preview reports the real `planWaterDash()` decision and the minimum reach it accepts. `planWaterDash()` must keep choosing identical landings when optimised. Check this against the previous planner, as `.scratch/prototype-31-fixes/check.cjs` does.

The open GDD decisions and the guided-dash body-blocking and protected-push questions from the Prototype 30 review remain unresolved.

### Prototype 32 — 2026-09-24

`prototypes/32-integration.html` promotes Experiment 31-01 Open Plaza (`.scratch/31-experiment-01-open-plaza/spec.md`) and rebuilds its roads. The decisions are recorded in `.scratch/prototype-32-city-roads/spec.md`. When extending Prototype 32 or later, treat these rules as established. They replace the water, boat, bollard, fence, safe-point, park, and guided-dash rules of Prototypes 25–31:

- Cars are the only lethal hazard, and every dash is straight. Drops, throws, and a dead carrier's prize rest where they land, even on a road, until the loose-return timer sends them home.
- The NE–SW avenue has three 80u lanes per carriageway beside the unchanged median, so it is 620u wide. Its median holds no prizes.
- Two-lane, two-way corner streets with no median cut off the NW and SE corners, parallel to the avenue and edge to edge through tunnels. `cornerRoadDistance` moves them symmetrically, and `cornerCarSpeed` and `cornerCarSpawnInterval` tune their traffic separately.
- The parks are gone. The only 1-point prizes sit one in each corner triangle, placed by `cornerPrizeDistance`, which is clamped clear of the street and the walls. The map holds 5 points.
- Lanes, zebras, and prizes are exactly symmetric under a half-turn and under reflection across the NW–SE diagonal.

### Prototype 33 — 2026-09-24

`prototypes/33-integration.html` adds street furniture, trucks, sport lanes, parallelogram bases, and a city-street restyle to Prototype 32. The decisions are recorded in `.scratch/prototype-33-city-streets/spec.md`. When extending Prototype 33 or later, treat these rules as established:

- Base pads are parallelograms with a flat side toward the wall and slanted sides parallel to the roads, with the same area as before. Banking and spawn protection use the drawn shape. `baseWallInset` is a visual-only curb.
- Obstacles come in three classes. Solids (posts, kiosks, trees) block everything. A throw that meets one drops at its base on the thrower's side. Low walls (benches) let throws over. Hurdles (hedges, chains) let dashes and throws over, and a dash ending over one lands clear along its line. Walking, knockback, and push lunges stop at every class, and a lunge that meets one is a miss.
- The furniture layout is fixed and symmetric, with toggles for each class and a Sparse or Normal `obstacleDensity`. Pieces that would touch a road, crowd a pad or prize ring, or sit near a wall are hidden and reported.
- The avenue's inner lanes are sport-only, set by `sportCarSpeed` and `sportSpawnMultiplier`. Other lanes mix in trucks at `truckChance`. Trucks are two car lengths long at lane speed. Spawn timing is otherwise unchanged.
- `throwsBlocked`, `obstacleSlams`, `truckDeaths`, and `sportCarDeaths` join the statistics under a "City" results heading.

### Experiment 33-01 King of the Hill — 2026-09-29

`prototypes/33-experiment-01-king-of-the-hill.html` is a focused experiment copied from Prototype 33, outside the integration sequence. The decisions are recorded in `.scratch/33-experiment-01-king-of-the-hill/spec.md`. When extending this experiment or copies of it, treat these rules as established:

- A central zone replaces prizes. Only a player alone in it scores, one point per second, and fractions carry between visits. Rounds last 60 s, and a tie goes to sudden death, won by a tied leader's next point.
- The median is gone: six lanes meet at a centre line through the zone, with sport lanes innermost. Bases are small circular spawn points. The corner triangles are empty, reserved for future power-ups.
- Push grabs a rival who is sliding or dazed, and Push again throws them (`grabThrowEnabled`). Grabbing ignores push recovery. An eviction credits whoever makes the last lone occupant leave, even through a contest.

### Prototype 34 — 2026-09-29

`prototypes/34-integration.html` promotes Experiment 33-01 King of the Hill into the integration sequence and replaces its UI with an arcade presentation. Gameplay is unchanged. The decisions are recorded in `.scratch/prototype-34-arcade-ui/spec.md`. When extending Prototype 34 or later, treat these rules as established. The Experiment 33-01 rules above become the integration baseline:

- The zone is floor paint under traffic: a thin dashed edge and a soft tint in the owner's colour. Ownership, progress, and contest state live in the HUD: compact player cards against the arena edge at their spawn's side and height, and a timer and zone badge at the top of the left column.
- The arena is the largest square that leaves 170px side columns. All HUD sizes scale with it through one clamped unit. A static, dimmed city backdrop continues the streets outside the arena and sits behind the menus.
- Diagnostic detail (exact states, cooldowns, timers, live stats, telegraph timing) appears only in the debug overlay (`debugOverlay`, F3, default off). Normal play shows scores, pips, and one status icon per player.
- Esc or a player's Start opens a pause menu with Resume, Sound, Debug overlay, Restart round, and Return to lobby. A restarted round is discarded and counted in `match.roundRestarts`.
- Menus use the city palette: dark slate panels, player colours as accents, light primary buttons, and no gold. The title is Frogxel3D, drawn in code as a pixel wordmark.

### Prototype 35 — 2026-09-29

`prototypes/35-integration.html` replaces zone points with fill timers and removes grab, throw, and daze from Prototype 34. The decisions are recorded in `.scratch/prototype-35-zone-timers/spec.md`. When extending Prototype 35 or later, treat these rules as established:

- Each player has a fill timer. It fills while that player is alone in the zone, pauses while they contest it, and drains at `zoneDrainRate` (default 0.25 s/s, never below 0) while they are outside it or dead. The first to `zoneFillTime` (default 20 s) wins the round at once. There is no round clock or sudden death; the HUD clock counts up.
- Grab, throw, and daze are removed. Push always lunges.
- Knockback no longer locks input completely: movement input turns the slide toward the held direction by up to `knockbackSteerRate` (default 120°/s) without adding speed. Dash, Push, and facing still wait for the slide to end. This deviates from the established knockback input lock.
- `score` is the fill in seconds at the round's end, to one decimal. `timeDrained` joins the statistics; the grab and throw statistics are gone.

### Prototype 36 — 2026-09-29

`prototypes/36-integration.html` adds a held Block with stamina to Prototype 35. The decisions are recorded in `.scratch/prototype-36-block/spec.md`. Block is not in the GDD; its closest mechanic is the Shield pickup. When extending Prototype 36 or later, treat these rules as established:

- Block is held on H, `,`, or R1. A blocker is planted: no walking, steering, Dash, or Push, but facing follows input. Pushes cannot move a blocker; cars still kill them. A lunge that reaches a blocker is a miss and costs the blocker `blockHitCost` stamina.
- Stamina drains over `blockDuration` while held, costs `blockStartCost` per raise, and refills over `blockRegenTime` after `blockRegenDelay`. At 0 the block breaks: a `blockBreakTime` lockout, then a refill from empty, and a fresh press is needed. Stamina is full at round start and on respawn.
- Block can be raised mid-slide (friction × `blockSlideFriction`), mid-dash (the rest at `blockMotionScale` speed), or mid-lunge (the push is cancelled and the lunge travels on at `blockMotionScale`).
- A white bubble shrinks toward the player's centre as stamina drains. The HUD card shows a stamina bar only below full, plus a shield status icon that outranks the zone states.
- `pushesBlocked`, `blocksBroken`, and `timeBlocking` join the statistics.
