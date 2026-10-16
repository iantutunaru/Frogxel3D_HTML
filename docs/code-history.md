# Code history (from comments)

Stage 3 of the workflow overhaul (2026-10-13) took the version history out of the source comments, keeping only
what each piece does and why. This file keeps those comments as they read before that pass (the X39.17 code),
so the build that brought a rule or a look can still be found. Each block is a comment that named a build
(`X39.10`, `I39`, `pass 13`), followed by the first line of code under it. The build register has what each
build tested. Search by name (function or constant) rather than by line.

## src/style.css

**.cream,.mm**
```
/* X38.08 storybook screens (main menu, character select, Key Bindings and their overlays): cream paper, plum ink,
soft grey keycaps and chunky rounded type. Settings, Audio, pause, results and the HUD keep the dark arcade UI. */
```

**.foot-left**
```
/* X39.02 traffic chip, beside the start circle: the shared traffic mode, cycled by a ready player's Light. */
```

**#world**
```
/* X39.04 3D view (renderMode 3d): the WebGL world canvas fills the window behind every screen, blurred and dimmed
behind the menus as the 2D backdrop is. #ov3d carries the upright 2D cues pinned over it during a match. The 2D
arena canvas keeps its box (the HUD is laid out on it) but isn't shown. */
```

**.perf-hud**
```
/* X39.03 F2 performance overlay. */
```

**.clock-block**
```
/* X38.10 match clock: a cream tile with chunky plum digits, a plum round ribbon under it and the zone pill below. */
```

**.pcard[data-ew=west]**
```
/* X38.09 cards: 80% size (--cs, scaled toward the strip's corner), chunky score, round-win pips in the header and a
gold crown badge on the portrait of the player who won the last round. */
```

**.pcard.tall**
```
/* X38.10 tall cards in the side gutters (--gw is the card's width): portrait on top, then the name and pips, a big
score, the status row and the ability, HP and fill bars. Same data and classes as the strip card. */
```

**.pcard .ko**
```
/* Kill credit lives on the cards: a tilted +KO stamp on the pusher's card (with a white outline while it shows).
X38.08 moves the victim's cause caption into the arena as a comic burst. */
```

**.pcard .stam .gring**
```
/* X39.09 Cooldown guard: the bar becomes a ring that drains while held and fills grey through the cooldown. */
```

**.audio-overlay**
```
/* X38.10 Audio panel: a cream paper card read the same over the main menu and over the paused game. Rows are white
rounded pills, the selected one plum; values are fat teal bars with chunky numbers. */
```

**.flow**
```
/* X38.09 round flow: the round tally after every round and the awards at match end, over the frozen arena blurred
and dimmed, in chunky rounded type with player-coloured rows and cards and white pills (the selected one solid).
The pause menu shares the look. */
```

**.tally-head**
```
/* X38.10 tally centrepiece: the gold crown the round winner earns, on a red cushion between gold laurel sprigs. */
```

**.ratings h1**
```
/* X39.12 player ratings: one card per player in their colour, four questions rated 1–5 on their own controls. */
```

**body.hud-critter .pcard,body.hud-critter #clockBlock,body.bo**
```
/* X39.10 (C8) On-critter HUD: the cards and the clock block stay laid out (the camps stand where the cards were) but are never shown. */
```

## src/js/core.js

**KEY_ACTIONS**
```
// X38.08 key bindings: two keyboard schemes, every action rebindable on the Key Bindings page. keyBinds holds the codes;
// applyBinds rebuilds keysets (the shape every reader uses: move, push, ability, light, heavy, grab, keys, glyphs, label)
// from it. Bindings travel in the settings JSON as keyBindings and reset with the defaults and on every reload.
```

**RESERVED_KEYS**
```
// Menu and system keys never bind: Esc, Enter, Tab, F2, F3, the F7–F9 log markers (X39.12), the music volume keys and the OS keys.
```

**ATTACK_MODES**
```
// X39.08 C6 attack buttons: tap (Light and Heavy on the Light input, pad X: a tap is Light, a hold past heavyHoldTime is
// Heavy), heavy (the Light input always swings Heavy; Light is gone) or split (X39.07: Light and Heavy on their own
// buttons). Outside split the Heavy key and pad Y do nothing in a match. C5 shield vs cars: destroy or none (X39.07).
```

**HUD_STYLES**
```
// X39.10 (C8): hudStyle critter puts every state on the critters and in the arena (no cards); cards restores X39.09.
// indicatorVisibility always keeps the guard arc up. pushLimit animation drops Push charges: a push waits only for the
// last lunge and pushMinGap; charges restores X39.09.
// X39.11 (anti-spam): under Animation a push also waits pushCooldown from firing (0 restores X39.10). parryWhiffScope
// all charges parryWhiffCost for a missed tap in every guard mode; x39.08 restores X39.10 (X39.08 mode only).
```

**GUARD_CUES**
```
// X39.13: how the On-critter HUD shows health besides the body (hpCue).
// X39.14: how the On-critter HUD shows the guard (guardCue). X39.13 restores its floor guard arc, ready flash and parry chime.
```

**pushGap**
```
// The wait after firing before the next push: Charges keeps X39.09's pushMinGap; Animation adds pushCooldown.
```

**freezeDeep**
```
// Build stamp: shown in the title, the join pill and the HUD tag, and written into settings and results JSON.
// X39.01 wave patterns. Each vehicle names its lane (inner: sport only; middle: taxis; outer, the slow lane: taxis and
// trucks; or any), its side (0: the carriageway drawn for the pattern, 1: the other one), its type (car is a taxi;
// truck, sport or any) and its beat (patternBeat units after the pattern starts). Vehicles sharing a lane queue
// waveCarGap apart, tail to nose. Tier 1 is easy, 2 medium, 3 hard. Edited through the settings JSON (wavePatterns).
```

**TRAFFIC_MODES**
```
// X39.02 traffic modes. One shared trafficMode picks how the road fills: classic (I39's steady lanes, lane speeds, weight ×
// speed damage and the 45° throw), steady (X39.01's steady lanes with its per-type cars, stagger and grace), waves
// (X39.01's escalating rushes) or random (the same wave cycle, every pattern drawn evenly from all enabled ones).
```

**GRAB_MODES**
```
// X39.15 grab modes. One shared grabMode picks what Grab does to a player: current (X39.14's grapple: hold, drag, mash
// out, Grab again to throw), snap (a grab that connects winds up for snapWindup, aimed with the stick, then throws by
// itself; both are untouchable meanwhile) or none (Grab only picks up and throws parts and the crown).
```

**QUALITY_MODES**
```
// X39.03 quality: a rendering layer over the designer settings, never written into them. High draws as X39.02. Low
// renders the arena, backdrop and UI canvases at 1× pixel density (less when the window is bigger than 1080p), drops
// the block bubble's glow and halves particles, drops, decals and remains at runtime. Auto starts every match on High
// and drops to Low for the rest of that match when more than autoLatePct% of frames miss the display's refresh in two
// autoWindow-second windows in a row (see perfFrame); frames are judged against the measured refresh, so a 30 Hz
// screen alone never counts as slow.
```

**HIGH3D_MAX_PIXELS**
```
// X39.04 pass 6: the 3D view's pixel density. High caps the view at HIGH3D_MAX_PIXELS (about 2560×1440), so a hi-DPI or
// very large window never renders more than that; Low renders at X39.03's Low density times lowRenderScale, upscaled.
// The pinned overlay (#ov3d) keeps renderDpr(), so its text stays sharp.
```

**arenaContext**
```
// X39.03 low-latency canvas (lowLatencyCanvas, experimental): asks Chrome for a desynchronized arena context, which can
// show frames sooner at the risk of tearing. The hint only applies when a context is created, so a change swaps in a
// fresh canvas element. desyncActive reports whether Chrome granted it.
```

## src/js/join.js

**freeSlot**
```
// Lobby. A joined entry is {type, keyset|pad, slot, ability, sp, ready, tut}. Colour, name and spawn stay with the slot; the
// character (sp) is the player's pick, starting on the slot's own animal. On a joined card: ◀▶ (A/D, ←/→, D-pad or a
// stick flick) changes character, ▲▼ (W/S, ↑/↓, D-pad) switches loadout, Light or X switches the tutorial (X38.08),
// Push or A toggles ready, and Ability or B unreadies, then leaves. Ready locks both picks; a ready player's Light or X
// cycles the shared traffic mode instead (X39.02). With 2+ players joined and all ready, holding Start, Enter or the
// Start button for startHoldTime starts the match; releasing resets the bar, and any join, leave or unready during the
// hold refuses it until the hold is released.
```

**cardPrompt**
```
// X38.08 card prompt: one line with the player's own keys for what Push and their ability do right now.
```

**updateStartButton**
```
// X38.08 start circle: greyed out with the reason until everyone is ready; then it shows the player count and fills
// from the bottom while held (drawStartCircle).
```

**toggleTutorial**
```
// X38.08: Light or X switches the player's tutorial bubbles; locked while ready, like the other picks. Once ready it
// cycles the traffic mode (X39.02).
```

**TRAFFIC_RULES**
```
// X39.02: cycles the shared traffic mode, Classic → Steady → Waves → Random. It writes settings.trafficMode, the value the
// Settings screen shows, and like any lobby change it refuses a hold under way. The chip also takes a click once
// someone is ready.
```

**grabFlip**
```
// X39.15: a ready player's Grab cycles the shared grab mode, Snap → Current → None, the value the Settings screen shows.
```

**MENU_ITEMS**
```
// X38.08 main menu, after Boomerang Fu's title screen in the town's own style: cream paper; a tilted, torn-edged painted
// band of the pastel town that slides in, its houses and road drifting for a slight parallax; the chunky FROGXEL logo
// with the build's ribbon (BUILD.name); a random hero critter breaking the band's lower edge; the other three tumbling
// around it; spinning slapstick debris and drifting sparkles. Every MM_GAG_MIN–MM_GAG_MAX seconds a taxi crosses the
// band's road and bonks a little critter, with a mini comic burst. Pills on the right: Play, Key Bindings, Settings,
// Audio. Hover, the arrows, either keyboard's up and down, any pad's D-pad or stick select; Enter, Space, a Push key, a
// click or A presses. The critters look at the mouse after it moves, otherwise at the selected pill.
```

## src/js/menus.js

**mmPaperC**
```
// X39.03: the menu's paper (cream, vignette, halftone corners) and, once the band has slid in, the band's shadowed
// fill never change, so they are drawn once per canvas size and stamped every frame.
```

**(no declaration)**
```
// X39.04: in 3D the band is a window onto the live town (menuBand3D renders it on the world canvas behind).
```

**controlsOpen**
```
// X38.08 Controls overlay (character select: C, a pad's Y or the button): one row per action with a small animated
// icon and its keys for Keyboard 1, Keyboard 2 and the gamepad, read from the current bindings. Columns of joined
// devices are highlighted. Its button opens the Key Bindings page, which returns here.
```

**drawCardCritter**
```
// X38.08 card critter: the in-game model, full body, front view. Idle glances around; ready cheers and bounces; an
// empty slot is a grey silhouette that bobs.
```

**KB_ROWS**
```
// X38.08 Key Bindings page, opened from the main menu or the Controls overlay and returning there. Rows are actions,
// columns Keyboard 1 and 2 (rebindable) and the gamepad (fixed, except the Block and Phase buttons, R1 or R2). Arrows,
// either keyboard's moves, the D-pad or a click select; Enter, Space, Push or A rebinds (then the next key binds; Esc
// cancels). A key already used anywhere swaps with the edited one; reserved keys are refused. Holding Backspace (or
// the button) for KB_HOLD restores the defaults. Esc, Ability or B goes back.
```

**AUDIO_ROWS**
```
// X38.07 audio panel: opened from the main menu's Audio button or the pause menu's Audio item. Rows: Master, Music,
// Effects, Voices and Death dip (◀ ▶ or Left/Right step 10%), Mute all, Back. Up/Down select; Enter, Space or A
// presses; Esc or B goes back to where it opened from. Values are the settings themselves.
```

**(no declaration)**
```
// X39.09: an older file's Block meter values become the shared guard values; its Phase meter values are ignored.
```

## src/js/settings.js

**validatePatterns**
```
// X39.01: imported patterns keep every valid vehicle; a pattern with none left, or not shaped like one, is dropped.
```

**fmtX8**
```
// X39.08 settings readouts.
```

**tauntLineHTML**
```
// X39.05: the lines each D-pad taunt can say at the current level, grawlix in colour.
```

**GUARD_MODES**
```
// X39.09 guard meter (C1, C2): Block stamina and the Phase meter share one set of values. Block stamina runs from 1
// (full) to 0. Holding block drains it over guardDuration; each push absorbed costs blockHitCost. Reaching 0 breaks the
// block and needs a fresh press. guardRecharge picks the refill:
//  continuous (C1): refills over guardRegenTime whenever it isn't held, with no delay; a break is a guardBreakTime
//   lockout. Raising is free; a missed parry costs parryWhiffCost unless parryWhiffScope is x39.08 (X39.11).
//  cooldown (C2): as continuous, but releasing after a hold longer than the parry window (a tap inside it doesn't count)
//   locks the guard for guardCooldown, after which it is full. A break starts the same cooldown instead of a lockout.
//  x39.08: each raise costs blockStartCost, refilling waits guardRegenDelay after a release, a missed tap costs
//   parryWhiffCost, a break locks out for guardBreakTime, and attacks spend the meter (sharedStamina).
// The game and the settings preview both step this state.
```

## src/js/previews-defence.js

**guardPvState**
```
// X39.10 (C8) Indicators previews. Four looping panels of critter cues: health (X39.13: a critter taking a hit a second,
// its body darkening and drooping, the injury tiers and the HP cue), the guard arc through a hold, a refill, a hold to breaking and its lockout or cooldown with the
// ready flash (in the guard mode's own times), the taunt-refreshed megaphone, and the Seal's ring owned and contested.
// The town hall panel (X39.10 pass 2): the long hall with its clock, the north billboards and (pass 9) the plaza trees
// in front where the score flags stood. Under the X39.09 cards: dimmed, the billboard columns bare and no clock.
```

**guardCueTimeline**
```
// X39.14 Guard cues preview: two lanes looping a guard emptying into a lockout and back, at the current timings. Block:
// held and cracked, Broken (dazed under pale stars, a grey cracked icon), usable but cracked, Ready as the crack heals,
// then Full. Phase: phasing to dry, Exhausted (pale, sweat, wisps, a grey ghost filling), Ready, Full. A timeline under
// each marks the break, Ready and Full, with the playhead.
```

**hy**
```
// X39.10 pass 3: the five-part hall in elevation: garden fences, pavilions, link wings, and the centre block's portico
// under the clock tower (the frog crest under the X39.09 cards).
```

**HS**
```
// X39.10 pass 4: the hall drawn smaller (HS) so the gardens show their new length: the fence runs from each pavilion
// to a taller end pier on the tunnel mouth's line, the deck stands in front past it, and the lawn runs on behind with
// a back hedge, a flower bed, the topiary by the pavilion and (On-critter HUD) the north campaign billboard.
```

**xs**
```
// X39.10 pass 6: the outer columns carry the north camps' billboards on their monopoles (bare flagpoles under the X39.09
// cards). Pass 9: the inner spots have trees again, in both modes; the south pair is drawn after.
```

**(no declaration)**
```
// The south plaza's central pair of trees in front (pass 9: the score flags' poles are gone).
```

**drawShieldCarPreview**
```
// X39.08: a blocking frog stands in the lane, shield raised, while a taxi, a sports car and a truck come at it in turn.
// With Destroy each one the shield can pay for is smashed (its panels fly on, the bubble shrinks by the cost); one it
// can't pay for breaks the shield and hits, and one it can't take (a truck with blockCarTrucks off, or None) runs the frog over.
```

**drawTapHoldPreview**
```
// X39.08 tap/hold timeline (Tap/Hold): a tap's release fires Light; a hold past heavyHoldTime starts Heavy, whose wind-up
// already counts the held time.
```

**PHASE_GREY**
```
// Phase meter runs from 1 (full) to 0. X39.09: it is the guard meter, with the guard's values and recharge mode.
// Phase is held: while it is on the meter drains over guardDuration ÷ phaseDrainScale and never refills. Going solid
// refills it over guardRegenTime from empty (X39.08 mode: after a guardRegenDelay wait); in Cooldown mode a phase longer
// than the parry window starts the cooldown instead. Releasing is instant and free. Running dry forces the player solid
// and Exhausted for guardBreakTime (Cooldown mode: the cooldown): Phase cannot be re-entered, though the meter refills as usual. Entering needs only a meter above 0 and no lockout; canEnter carries the
// player's own blocks (their push lunge, a knockback). Only a fresh press enters: every press, entered or blocked, sets
// needsRelease, so holding through a forced exit, a block or a respawn never starts a phase by itself. A fresh state
// starts with needsRelease too, so a button held into a round or a respawn must be pressed again. The game and the
// settings preview both step this state.
```

## src/js/previews-moves.js

**CLASS_PIECE**
```
// X39.10 pass 10: each class's piece side-on at its real height, scaled so a critter would stand about 44 px tall.
```

**cpPv**
```
// X39.16 charge pose preview: three hurt critters (so the HP ring shows) hold Push/Dash to tap, mid and full on a shared
// loop, then fire and rest, showing the charge pose, the step pulse and the full-charge flash at the current settings.
```

**drawChargeTimeline**
```
// Charge pips over five seconds of mashing taps: each ▼ is a push; bars show charges, the refilling one in grey.
// X39.11: under Animation there are no charges, so the bar stays full and only the lunge and pushGap space the pushes.
```

**drawComicPreview**
```
// X39.04 pass 5 fixes: the comic text size (comicScale) on a BONK! stamp, a death burst and a damage number, held at
// their full size.
```

## src/js/previews-combat.js

**hitsToKO**
```
// X38.06 Combat previews. Each one is scripted from the loop time, so it always shows the current settings. Frogs stand
// in world units at a fixed preview scale, drawn exactly as in the arena (drawPlayer, with its combat cues).
```

**drawSnapPreview**
```
// X39.15 Snap: a grab (into a raised Block) swings the victim round to the aim and throws, with the arrow and trail;
// two grabs clash; under Guard-breaker only, a grab at an unguarded critter flashes them immune and misses.
```

**drawNoGrabPreview**
```
// X39.15 None: Grab picks up the crown and throws it; a grab at a critter does nothing and costs no recovery.
```

**drawCarDamagePreview**
```
// Car damage table: each vehicle's speed and damage against the health pool, hits to KO, and the stagger (Classic: the
// I39 formula and throw distance).
```

**WP_SPAN**
```
// X39.01 wave preview: a WP_SPAN timeline of lulls (amber warning tails), rushes (labelled with the tiers they draw) and
// their clearing, with a playhead; a six-lane road playing each enabled pattern in turn out of its tunnels (eastbound
// below the centre line); and the pattern list, the one on the road highlighted.
```

**PREVIEW_DRAWS**
```
// X39.03: only the open category's previews are drawn each frame; the rest catch up when their tab opens.
```

**drawBoundsPreview**
```
// X38.11 Bounds previews. The map: the arena minimap with the out-of-bounds line, and the numbers that follow from it.
```

## src/js/arena.js

**applyZoom**
```
// Sets the frog's body, the visible arena and the arena canvas from worldZoom. The world is drawn through a ZOOM
// transform; X39.03 sizes the canvas to its on-screen box (sizeArena). Returns whether the zoom changed, so the page
// relays out.
// Player size then scales the body radius alone, with the camera fixed: the hitbox, car hits, wall and furniture
// contact, the drawn frog and its bubbles and the spawn pads all follow it, while speeds, push and lunge stay in world units.
```

**sizeArena**
```
// X39.03: the arena canvas renders at its on-screen size × renderDpr() instead of a fixed 2200×1800, so a 1080p screen
// draws about a third of the pixels.
```

**CROSSWALKS**
```
// Zebra centres along the avenue axis. X39.10 pass 8: one per carriageway, on the centre line (the town hall's portico
// to the Mayor's Seal), in the kerb hedges' centre gap. Drawing only.
```

**OBSTACLE_LAYOUT**
```
// One quarter of the layout in road coordinates: u runs along the avenue toward the east from the arena centre, and d
// outward from the avenue's kerb (anchor 'avenue'). Each piece is a capsule from (u0,d) to (u1,d1) of radius r,
// reflected into all four quarters. Furniture is sized against the cars (1 m ≈ 23u) and stands between the kerb and the
// plaza fence (FENCE_D).
// X39.10 pass 10: one authored layout (no density setting), one kind per class, every piece clear of the spawn rings at
// the default zoom and inside |u| 445, where no billboard covers the plaza from the camera. Two pockets per quarter:
// - Inner, between the centre crossing and the spawn: one tree, a slam anchor beside the zone's approach, with walking
//   room to the crossing piece and to the building row. The zebra and the centre line stay open.
// - Outer, between the spawn and the open end: a kerb flower bed (the map's only kerb guard) and a bench backed against
//   the building row, with a channel about two critters wide between them leading out to the open end.
// Past |u| 445 the plazas are open ground with flat detail only (GROUND_DECOR). Pieces that do not fit another zoom are
// hidden.
```

**GROUND_DECOR**
```
// Flat ground detail: drain covers and fallen leaves, placed like the furniture (d from the kerb). Drawing only; nothing
// collides with it. Each entry is reflected into all four quarters. (X39.10 pass 13: pass 10's flagstone band is gone;
// the plazas are flagstones now.)
```

**obstacleWallClearance**
```
// A piece is hidden when the current layout would put it on a road, within a body's width of a spawn point, or past a
// wall. Back-wall clutter may stand close to the wall, too close for a frog to slip behind it. The zone lies on the
// avenue, so the road test covers it.
// X38.11: nothing stands in the apron past the out-of-bounds line either.
```

**SIGNAL**
```
// X39.10 pass 2 street props, always present and solid whatever the furniture settings (pass 4: the podium's lecterns
// and flags are gone):
// - X39.10 pass 8: at the crossing on each outer kerb, SIGNAL_KERB out from the road's edge and SIGNAL_OFF along from the
//   zebra's centre, a pedestrian signal (signal) on the side its carriageway's traffic comes from (westbound above the
//   centre line, so east of the crossing; eastbound below, west of it) and a crossing sign (xsign) on the other, so each
//   spawn quarter gets one. Both are SIGNAL_R solid; cs points from the piece toward the zebra.
// - The north camps' columns (flagpole, role 'camp'), pulled in from the ends when the layout is too narrow for them: the
//   north plaza's outer pair, each serving one spawn corner (corner, as baseSlot: 0 NW, 1 NE), carry the billboard poles
//   on concrete footings (a bare flagpole on the footing when no board stands there). X39.10 pass 9: the score flagpoles
//   are gone; their spots have trees again (OBSTACLE_LAYOUT).
// X39.10 pass 8: a Hong Kong-style kerbside pole in the billboards' slate, about four critters tall (CROSS_TOP). At its
// top, side by side: on a bracket toward the zebra, a pedestrian head faces the camera behind a cream backplate, two
// lenses (a red standing figure over a green walking one, PED_GAP apart) under shallow visors; on the far side
// (CAR_X out), a vehicle head faces its traffic along the road, never lit. The crossing sign's plate is lower, its top
// about three critters up. A mustard push-button box at hand height on the zebra side. The pedestrian head and the crossing sign's plate lean back SIGNAL_LEAN about their bottom
// edges so they read from the high camera. Everything above FADE_H is a piece's upper part: on the south kerb it is
// drawn each frame and fades to FADE_MIN while a car or critter is behind it on screen (street3D).
```

**flagColH**
```
// Heights kept from the old score flagpoles (X39.10 pass 2), which still place the north camps (campPlan): flagLow keeps
// a catwalk over the tallest critter's head, and flagPoleTop is the bare pole's two storeys under the X39.09 cards.
```

**FENCE_D**
```
// Each plaza ends at a building row FENCE_D out from the kerb (X38.11: the fence's line, drawBuildings): a permanent
// boundary for walking, knockback and lunges, whatever the furniture settings. The strip behind it is rooftops under the HUD.
```

**TUNNEL_EXT**
```
// X39.10 pass 4: the tunnel mouths stand TUNNEL_EXT past the old arena ends (x 0 and W), just inside the sides of a 16:9
// window at the default camera, and the avenue, its median and both plazas run on to them. The strip between is out
// of bounds (the dashed line stays oobDepth in from x 0 and W). Behind the north building line the town hall's
// gardens run on to GARDEN_EXT, past the window's top corners, where the side decks begin (2D since pass 11). Fixed world units.
```

**RAMP_LEN**
```
// X39.10 pass 11: the underpass. The raised side decks are gone and the town around the arena is at street level. Past
// each mouth line (the top of the ramp, where the traffic timing is still measured) the avenue eases down DECK_H over
// RAMP_LEN (about 1:3 on average) between cream-stone retaining walls RAMP_WALL thick, into a twin-bore portal. The
// town hall's grounds, the south row and the side pavements are laid out GROUNDS_EXT past each arena end, and the
// grounds run back to GROUNDS_BACK behind the north building line. Fixed world units.
```

## src/js/players.js

**COMBAT_RESET**
```
// Per-life combat state. knockActive marks a knockback in progress; pushedBy names who caused it; deathCredit names
// who caused the last death. stunT is the time left in a parry stun. Melee (X38.06): atk is the strike or grab in
// progress, flinchT a hit's flinch, holding/heldBy link a grapple, lastHitBy/lastHitT/lastHitKind the last attacker for
// kill credit, knockKind what caused the current knockback ('push', 'strike', 'throw', 'car' or 'break'), thrown marks a
// throw's slide, hitCars the vehicles that already hit this life, and lastDamageT the sim time of the last damage.
```

**campSlogans**
```
// X39.10 (C8): each camp draws its own slogan for the match.
```

**INTRO_LOCK**
```
// X39.05 intro card: before a match started from character select, one storybook card frames the zone as the Mayor's
// Seal. The match waits (the countdown doesn't run) until any button or a click after INTRO_LOCK.
```

**podiumOn**
```
// X39.09 (C4): with the podium on, the objective texts (intro card, How to play tip, tutorial goal) describe it.
```

**TUT_STEPS**
```
// X38.08 tutorial: a player who switched it on at their card gets one small speech bubble at a time over their head in
// the first round of each match, from GO: Move, Push, their ability, a strike or grab, then the goal. A step clears on
// its button or after TUT_STEP_TIME; the goal shows for TUT_GOAL_TIME or until they step into the zone. Steps wait while
// the player is dead. Presentation only.
```

**tutSteps**
```
// X39.08: a taunt step before the goal while a taunt reward is on.
```

**sideStop**
```
// X38.11 side edges: the hard stop at each end is sideStop() in from the arena edge. Soft (sideEdges 1): the deck
// coping at the very edge, so a player can walk or be shoved past the dashed out-of-bounds line into the apron. Wall:
// a raised kerb on that same line. Contact keeps the hitbox (p.r) inside the stop, as X38.10's invisible walls did.
```

**sideReach**
```
// X39.10 pass 4: Soft ends reach the tunnel mouths, TUNNEL_EXT past the arena's ends; Wall ends keep their kerb.
```

## src/js/push.js

**chargeMidTime**
```
// Hold-to-charge: strength rises from pushChargeMin to 1 over pushChargeTime along a log curve, front-loaded by
// pushChargeCurve (k). With charging off every push is full strength. X39.16 steps (pushChargeSteps): pushChargeMin
// until pushStepMidTime, pushStepMidStrength until pushChargeTime, then full. chargeStep is the step a hold has reached
// (0 tap, 1 mid, 2 full) on those thresholds in either mode, so the step stats compare across modes; a mid step at or
// past pushChargeTime is skipped.
```

**CHARGE_EASE**
```
// X39.16 charge pose: the body is the charge cue (the ring is off by default). chargePoseK is how far into the charge
// pose a charger is, times chargePoseScale. Smooth: hold time over pushChargeTime, as X39.15. Steps: a fixed lean per
// step (STEP_POSE), eased in over CHARGE_EASE, with a squash pulse over CHARGE_PULSE as the mid step lands.
// chargeFlashK is the full-charge white body flash (fxChargeFlash), 1 → 0 over CHARGE_FLASH from reaching full; a
// released charge waiting out the cooldown keeps its pose but doesn't flash.
```

**MAX_HOLD_ACTIONS**
```
// X39.16 max hold (pushMaxHold > 0): pushMaxHold s after reaching full, a held charge either fires itself (Fire) or
// drops back to tap strength until released (Decay to tap). 0 keeps a full charge for as long as the button is held.
```

**guardReadyChime**
```
// X39.09 Cooldown: a soft chime when a player's guard is full again.
```

**refreshChime**
```
// X39.10 (C8): the taunt reward is ready again: a bright three-note fanfare under the megaphone pop.
```

**chargeCue**
```
// Charging cue: soft ticks rising in pitch with strength, then one bright ping on reaching full. X39.16 steps: no
// ticks; a low thup as the mid step lands and the same ping at full. A decayed charge (max hold) is silent.
```

**deathStyleFor**
```
// X38.07: how a death comes apart (spawnRemains) and which way it flies: a KO by the last damage taken (heavy, throw,
// otherwise light), a vehicle by type, or a phase that ended inside the vehicle. The direction is the vehicle's travel,
// else the knockback if moving, else away from the attacker, else the victim's facing.
```

## src/js/combat.js

combat.js left the build in kungfu-combat S2 (K04): its old strikes went with their callers; the guard cues moved
to guard.js, the grab targets and damage tunes to grapple.js, `die`, `respawn` and `applyDamage` to push.js, `lowHp`
to avatar2d.js. The duel's own strikes are in duel-strike.js.

**REACT_TIME**
```
// X38.07: living players within reactionRadius of a death pull a horror face for REACT_TIME (cosmetic only).
```

**DAMAGE_TUNES**
```
// Melee and health (X38.06). Every player has hp out of maxHealth; 0 is a death like any other (die, vehicle 'ko').
// Light and Heavy strikes run start-up, active and recovery phases (strikeCfg reads their settings). In the active phase
// every valid player inside the arc (arc degrees wide, reach past both bodies) is hit once: Block absorbs it for stamina,
// an open parry window stuns the attacker as for a push, and anything else takes damage, knockback along the strike's
// facing and a flinch that cancels their charge, strike or grab start-up. Phasers and spawn-protected players are out of
// reach; a knocked-back target is immune and flashes, as for a push. No combos: hits never chain into each other.
// X39.09 (C3) damage tune: C3 uses the sliders; X39.08 restores Heavy 100, throws of 20 at the Push force, no impact.
```

**grabActiveTime**
```
// A grab has a start-up, then either holds (and ends) or misses into grabMissRecovery. X39.15 Snap: an active window
// (snapActive) follows the start-up, catching anyone who steps in. None: a miss costs no recovery.
```

**grabStartupTime**
```
// X39.15 pass 1: Snap has its own, longer start-up (snapStartup), so a quick hit can stop it; Current and None keep grabStartup.
```

**staminaMeter**
```
// Shared stamina (sharedStamina, X39.08 guard mode only): attacks spend the Block stamina or the Phase meter. A move the
// meter cannot pay for is refused with a "tired" cue. A spend never breaks a block or exhausts a phase; it restarts the
// meter's refill delay. In Continuous and Cooldown attacks are free.
```

**GC_READY_FX**
```
// X39.14 guard cues. gcDown marks Broken (a block break) or Exhausted (a phase run dry) for as long as the lockout, or a
// Cooldown-mode cooldown, lasts; it drives the looks (guardCue X39.14) and punishesLanded (either cue). Ready comes once
// after any lockout or cooldown: for Block when the crack heals (stamina reaches blockHitCost, so the guard can take a
// push), for Phase once it can enter (phaseMinEnter). Full comes when the meter is full again after the icon was up
// (gcNeed). Both log an event; under X39.14 Ready pops gold with the guard chime and Full sparkles with a soft tick.
```

**attackPress**
```
// Pressing an attack cancels a push charge for free and faces the pressed direction. Spawn-protected players can't.
// X39.08 Tap/Hold: a Light press starts a pending tap (tapT) while the player walks on. Releasing before heavyHoldTime
// fires Light; reaching it starts Heavy, with the held time (tapHeld) already spent on its wind-up. Grab wins over a
// pending tap. In heavy and split modes the input already names the strike.
```

**attackStep**
```
// Light: walk at lightMoveScale with the facing locked. Heavy: rooted, turning at heavyTurnRate through the wind-up;
// the facing locks when the swing goes active and the swing steps heavyStep forward. Grab: rooted; it resolves at the
// end of its start-up (X39.15 Snap: through its active window too; None: parts only).
```

**applyDamage**
```
// Damage from any source. kind: 'light', 'heavy', 'throw', 'car' or 'slam'. Spawn protection blocks it. Reaching 0
// dies: a car kill keeps its vehicle's death, everything else is a KO.
// X39.08 pumped: the attacker's tauntDamageBuff adds to everything they deal, and the victim's tauntDefenceBuff takes its
// share off everything they take, cars and slams included.
```

**guardBreakable**
```
// X39.15 Guard-breaker only (grabGuardOnly): a grab connects only on a critter who is blocking, Broken or Exhausted
// (gcDown) or parry-stunned. The nearest valid critter in reach is the target; the nearest one refused for not guarding
// is remembered so a miss can flash them immune.
```

## src/js/grapple.js

**tryGrab**
```
// X39.15 Snap clash: two live grabs that would take each other on the same step bounce both apart, and nobody is thrown.
// The other grab counts as live if it goes live this step, whichever of the two the step processes first.
```

**SNAP_HITSTOP**
```
// X39.15 pass 1: a Snap connect stamps GRAB! in the grabber's colour over the victim and holds the frame SNAP_HITSTOP.
```

**snapLocked**
```
// X39.15 Snap: both sides of a wind-up are untouchable by strikes, pushes, grabs, parts and bowling (cars still hit).
```

**releaseGrab**
```
// Ends a grapple with no knockback (a timeout drop, a death, a throw or a break applies its own). Both sides get
// grabImmunity so the grab can't chain straight back.
// X39.15 Snap: the victim's immunity is snapImmunity, counted again from landing (immuneOnLand).
```

**snapStep**
```
// The grabber drags at grabDragScale and turns at HOLD_TURN. X39.08 (C6): Grab again throws. Push is a grab dash
// (grabDashScale above 0) or, at 0, throws as in X39.07. The hold drops after grabHoldTime, dash or not.
// X39.15 Snap: the grabber stands and swings the victim round toward the stick (fast enough to reach any direction
// within the wind-up), then throws when it runs out.
```

**startGrabDash**
```
// X39.08 grab dash: once per grab, for one Push charge, the grabber lunges along their facing at the Push lunge's speed
// for grabDashScale of its duration, dragging the victim (who hangs in front, so a car in the way meets them first). No
// charge-up and no damage; the grapple and its hold timer carry on.
```

**throwVictim**
```
// A throw: throwForce (X39.08 tune: the full push force) along the grabber's facing, plus throwDamage. It spends no push
// charge, and the thrown player steers at throwSteerScale. The thrower is credited for anything the throw causes.
```

**inFlight**
```
// X39.09 (C3) throw impact: a thrown player still in flight who hits a wall, building, obstacle or car takes
// throwImpactDamage, once per throw, credited to the thrower (pumped buffs apply). With throwBowling a player they fly
// into takes it too and is knocked on along the flight (a shield absorbs it like a push; a phaser is passed through).
// The podium's kerb never blocks, so it is never an impact.
```

**VEHICLE_MASS**
```
// X39.01: each vehicle type deals its own flat damage (taxiDamage, truckDamage, sportDamage).
// A survivor staggers: a short carHitThrow shove along the vehicle's travel, no input lock, and carHitGrace of traffic
// grace (vehicles pass through; a rival's push, strike, grab or throw ends it, markHit). A vehicle hit breaks a grapple.
// X39.02 Classic (I39): damage is carDamage × mass (taxi and sports car 1, truck 2) × speed ÷ carSpeed, and a survivor is
// thrown at 45°, forward with the vehicle and toward the side of the lane they were on, at carHitForce per point of
// damage, with no stagger and no grace.
```

## src/js/feedback.js

**TAUNT_KINDS**
```
// X39.05 taunts. The D-pad (one taunt per direction) or the keyboard Taunt key (a random one) plays a tauntDuration
// pose, rooted and committed: moving or pressing anything else does nothing until it ends, and only a strike, grab, push,
// part or car cuts it short. Hitting a taunter scores tauntsPunished and a SHUT IT! stamp, with no bonus damage.
// Refused while blocking, phasing, attacking, grabbing or held, stunned, flinching, knocked back, charging or carrying a
// part. Allowed in the round countdown, when nobody can move. tauntLevel: 2 Rude (bleeped swears, a censored middle
// finger and bare bum), 1 Cheeky (raspberries and thumbs-down), 0 Off. Presentation aside, a taunt changes no rule.
```

**tauntStep**
```
// X39.08 (C6): a taunter walks at (1 − tauntMoveSlow) of top speed, facing the nearest rival (tauntFace). (C7) A taunt that runs
// its full length ends in tauntFinished.
```

**TAUNT_SWITCH**
```
// X39.08 pass 1: every step (the countdown too) a taunter faces the nearest living rival, phasers and the grabbed
// included; the bum taunt turns its rump to them. It switches only to a rival under TAUNT_SWITCH of the current one's
// distance, so two near-equal rivals never flick the head. With no rival alive the facing holds. The sim turn is
// instant; the 3D model's own yaw smoothing makes it a quick swivel.
```

**tauntFinished**
```
// X39.08 (C7) pumped: a finished taunt outside the cooldown refills tauntStamina of the player's meter and makes them
// pumped for tauntBuffTime (the look, the card flame, and the damage buffs when on). Inside tauntRewardCooldown it earns
// nothing and says so. Pumped doesn't stack: a new one restarts the timer.
```

**(no declaration)**
```
// X39.09 Cooldown: the refill cuts the remaining cooldown by tauntStamina × guardCooldown instead (gain counts it as a share of the cooldown).
```

## src/js/movement.js

**updatePlayers**
```
// Normal ground maps input straight to velocity. Only the marked slip area uses momentum. A knocked-back player can
// only steer the slide (steerKnockback); facing and Push wait until it ends.
// Block can be raised at any time. X39.08 (C5): a blocker walks at blockMoveScale (0 plants them, as X39.07), with no
// steering a slide or Push; facing follows input. Raising it brakes a slide (blockSlideFriction) and a push lunge, whose push is cancelled.
// Phase is held. It cannot be entered during the player's own push lunge (a missed lunge stays punishable), while
// stunned, or, unless phaseDuringKnockback, while knocked back; those presses are dropped and need a fresh press. A
// phaser moves at phaseMoveScale of top speed and cannot press Push or charge. Each player only ever holds one of the two.
```

**(no declaration)**
```
// X39.09: cooldowns counted, a chime when a guard cools back to full, and seconds spent holding it.
```

**(no declaration)**
```
// X39.10 (C8): a break lockout ending flashes the guard arc gold too (Block's parry chime, when on, covers the sound).
```

**(no declaration)**
```
// X39.10 (C8): the taunt reward's cooldown running out pops a megaphone over the head.
```

**(no declaration)**
```
// X39.05 taunts, X39.08: the taunter walks (tauntMoveSlow); a hit, grab, push or car ends it early (interruptAction),
// and the player's own Push, attack, Grab or ability cancels it (above).
```

## src/js/traffic.js

**BORE_HIDE**
```
// A straight lane through center, offset to the right of its travel direction, reaching half units either way: a truck
// length past each tunnel mouth (X39.10 pass 4: TUNNEL_EXT past the arena's ends), so every vehicle starts and ends
// hidden in a tunnel. X39.10 pass 15: since pass 11's ramps, that point is on the open ramp, so the route runs on pre
// further at each end, deep in the bore (ROUTE_PRE: a truck's rear bumper BORE_HIDE inside the portal). Distances keep
// their old origin: s runs from start (-pre) through 0 (the old start, where the release timing is still measured) and
// total (the old end, which still spaces the releases) to end (total + pre), where a vehicle leaves.
```

**routeIndex**
```
// X39.03: the first point at or past s is found by binary search; routeInto writes x, y and angle into an existing
// object, for the per-step traffic and threat look-ahead, without allocating.
```

**TYPE_KEY**
```
// X39.01: every vehicle type has its own speed (and damage, carDamageFor). Lanes keep their rules: the inner lane
// (idx 0) is sport only, trucks keep to the outer slow lane (idx 2), and taxis take the middle or outer lane.
```

**speedIn**
```
// X39.02 Classic (I39): every vehicle in a lane moves at that lane's speed, carSpeed, with the inner sport lanes at
// sportCarSpeed times it. The other modes keep the per-type speeds.
```

**releaseLead**
```
// Each lane holds a queue of releases ({at, type, tag}) on the traffic clock; a vehicle passes its route's old start
// (s 0), inside the tunnel, at its release time. X39.10 pass 15: it enters releaseLead earlier at the route's start, deep
// in the bore, so the timing at the mouths is unchanged. Steady lanes (Classic and Steady) keep one release queued per lane at its jittered
// interval; waves queue whole patterns. lane.last is the latest release, which spaces the next one.
```

**updateTraffic**
```
// X39.10 pass 15: past the old end (total) the release spacing no longer stops a faster vehicle catching a slower one,
// so from the old start on each keeps CAR_GAP behind the one ahead in its lane (cars holds each lane's vehicles in
// release order). The spacing makes that a no-op until a queue forms past the far mouth. In the bore before the old
// start, a taxi released just ahead of a truck passes through it in the dark, its rear bumper inside the portal; holding
// the truck back there would delay it at the mouth.
```

**TIER_WEIGHTS**
```
// X39.01 waves. The round opens in a lull of firstRushDelay (counted from GO); the last rushWarnTime of every lull is the
// warning (horn, every tunnel mouth glowing, the RUSH pip). A rush draws patterns for rushDuration, each starting
// rushPatternGap after the previous one's last release; then it clears until its last vehicle is out of its tunnel, and
// lullDuration of quiet follows. lullTrickle releases single vehicles during lulls. Patterns escalate by rush: easy,
// then easy and medium, then all three, then medium and hard, one step every escalateEvery rushes; overtime draws hard.
// X39.02 Random mode keeps the cycle but draws every pattern, overtime included, evenly from all enabled patterns.
// X39.10 pass 15: a vehicle enters its bore up to waveLead() before its release time, so the cycle (updateWaves) is
// planned that far ahead on its own clock (w.clock), placing releases from its plan time and logging each change of
// mode at that time (w.log). What the players get (wavePhase: the horn, the crossing lights, the RUSH pip, rush and lull
// deaths, rushes played) reads the log at the traffic clock, so every rush is shown and arrives as before. A rush's
// clearing ends at the plan time its last vehicle will be out of its tunnel (rushPending).
```

**CLOSE_CALL_TIME**
```
// A phaser passes through cars: each distinct car counts once per phase (phasedCars), and lastPhaseCars holds the cars
// it was inside on its last phasing step. Turning solid inside one of those kills as usual, and counts as a phase-end death.
// X38.06: a vehicle deals carDamageFor its type and lane instead of killing outright (carsLethal restores the kill).
// Each vehicle hits a player once per life (hitCars); a survivor is thrown clear (carThrow).
// X38.11 out of bounds (sideEdges Soft): a living player whose centre is past the dashed line, oobDepth in from either
// end, dies after oobKillTime. Stepping back in resets the timer at once; a return with under CLOSE_CALL_TIME left counts
// as a close call. It runs through spawn protection and phasing, and stops with the simulation (pause, round end). The
// pusher credited at any moment out there (deathCredit) keeps the ring-out, so the credit window may lapse while the
// victim blinks. The blink speeds from OOB_BLINK_MIN to OOB_BLINK_MAX Hz with a tick on every blink.
```

**carCost**
```
// X39.08 (C5) shield vs cars (blockVsCars Destroy): a vehicle that meets a raised shield (Block held, parry window or
// not) is destroyed for carCost stamina, double for a truck; trucks only with blockCarTrucks, otherwise they drive
// through and hit. A shield that can't pay breaks, and that vehicle hits as usual; one that pays down to empty still
// destroys it, then breaks. Parry no longer touches cars. All of a frame's shield hits resolve before its car hits, so a
// vehicle destroyed on one frog can't hit another frog touching it on the same frame: the first blocker pays and gets the
// credit, any other blocker touching it pays nothing, and each other solid frog touching it that survives counts as
// saved. A blocker keeps walking, but a slide stops, so a knocked-back frog keeps no pusher credit for a later death.
```

## src/js/match.js

**FLOW_LOCK**
```
// X38.09 round flow. After the iris the arena freezes, blurred and dimmed, under the round tally: a trophy, one row
// per player with a pip per round win needed (the new pip pops in) and a crown badge dropping onto the round winner,
// who wears it next round. Any player continues (Push, Enter, Space, A) after FLOW_LOCK. At match end the tally hands
// on to the awards: "NAME WINS!", one card per player with its final placing (the winner's card solid, crowned) and up
// to three match awards, the moral as a ribbon, and Rematch, Character Select and Main Menu. Stats (Tab, Select or the
// pill) opens the required stats table, the detailed tables and Copy Results JSON over either screen.
```

**resultsJSON**
```
// X39.12: Copy Results JSON carries the current match's log as well (the match in progress, or the one just finished).
```

**LOG_SCHEMA**
```
// X38.09 match awards. Each award goes to the one player who leads its stat (fewest, for Survivor), scored by the size
// of the lead; ties give it to nobody. A card shows the player's three best (by score); players with none get a filler.
// Every award won is recorded in the results JSON (match.awards), shown or not.
// X39.12 playtest logger. A match's log (mlog) records events, every button press and release, 10 Hz snapshots of each
// player, designer markers and the players' ratings. A match that ends or is quit freezes into a match file (the results
// JSON plus its log), kept in the session for this page load only (nothing persists) and downloaded at once when
// logAutoSave is on. Export Session saves every match so far, the one in progress included, as one file. t is match
// seconds of simulated play: the countdown counts; pauses, the intro card and hit-stop don't. Wall-clock ISO times mark
// the match start, each round start and each marker, to line the log up with notes and recordings.
```

## src/js/log.js

**GROUND**
```
// Cartographic palette: lightness carries rules (light land is safe, the dark road kills), hue carries place.
// Gold is reserved for prizes (none in this mode); saturated colour belongs to players, their spawns, and the zone
// they hold. The zone is otherwise neutral white. Vehicles carry a danger code outside the player hues: lemon taxis,
// peach ice-cream trucks (long), mint sports cars with pink stripes (fastest).
// City street detail stays inside those rules: pale paving and sidewalks, dark asphalt, muted building roofs.
// X38.07 storybook town: the same layout repainted in mid-tone storybook colours. Grass-green plazas, sand pavement,
// a deep violet road with white lanes, candy roofs and furniture, and candy vehicles: a lemon taxi, a peach ice-cream truck and a mint sports
// car with a pink stripe. The road stays the darkest surface, so lightness still carries the rules; the lane
// telegraphs keep their colours (TELEGRAPH_RGB).
// X39.10 pass 13: one ground palette for every floor layer. A soft slate road (still the darkest surface, so it still
// reads as the one that kills), cream-white markings, one stone family shared with the hall and the cutting (pavement
// slabs, plaza flagstones, header and border courses, kerbs), two greens (lawn, bed), soil and gravel. The plazas are
// paving now, so PAL.land, the safe ground in every preview, is the flagstone. Gameplay colours (the slots, prize gold,
// telegraph red) never appear in the floor, and its detail stays within a few percent of lightness.
```

## src/js/draw2d-town.js

**SHAKE_PX**
```
// X38.10: vehicles come out of the tunnels under the side decks (drawTunnelMouths). The zone lies on the asphalt under
// traffic like road paint; ownership and progress live in the HUD. A vehicle kill shakes the view briefly.
```

**renderAlpha**
```
// X39.03 interpolation. Above ~80 Hz the 120 Hz simulation can't land a step on every frame, so players and cars draw
// blended between their last two steps (renderAlpha, from the step accumulator). At 60 Hz and below renderAlpha stays
// 1 and they draw at the latest step, as in X39.02. A jump past LERP_SNAP (a respawn) draws without blending.
```

**drawZoneRing**
```
// X38.07: a crisp ring over the floor decals, so zone ownership reads from the ring and tint, never from blood: cream
// when neutral, the holder's colour when held.
// X39.10 (C8): with the On-critter HUD a contested Seal (RECOUNT!) turns its ring into dashes in the contesting players'
// colours, rotating, under a flickering white rim.
```

**drawBed**
```
// X39.10 pass 13: a flush planted bed on the paving grid (pass 4's oval stickers are gone): a stone edge in the header
// tone around soil with soft clumps and a few flowers, or a grass plot in the lawn. Flat, so it reads as ground.
```

**buildingRow**
```
// One row's buildings from the arena centre outward until past x0..x1: the hall-wide middle one first, then shops.
// X39.10 pass 2: the north row is one building, the town hall, from x0 to x1.
```

## src/js/draw2d-road.js

**drawSideEdges**
```
// X38.11 side edges, between the building rows. The apron past each out-of-bounds line (oobDepth in from each end) is
// dimmed. Soft: a dashed white-over-plum line on the ground marks it. Wall: a raised kerb wall stands on the line,
// its face toward the arena, casting a shadow to the right; across the avenue it is a low striped road barrier the
// traffic runs over, so vehicles still come out of the tunnels.
```

**cellRand**
```
// X39.10 pass 13: world-anchored noise. Every pattern keys on its cell's coordinates in the road's frame (origin at the
// arena centre), never on draw order or a layer's extent, so each layer that paints the same ground paints the same
// marks at the same density and the layers meet without a seam.
```

**drawGround**
```
// Grass: the lawn, in world units (X39.10 pass 13: the plazas are paved now; this shows on the far lawn, the town hall's
// grounds, over the tunnels and on the 2D decks).
```

**PLAZA_HEADER**
```
// X39.10 pass 13: past each pavement the plaza is paved: a darker header course, then flagstones in running bond, two
// courses to the building line (each about two critters deep, so no joint lands at critter scale), running on out to
// far. The first course on each side starts unshifted, so beds on the grid mirror across the avenue.
```

**drawMiniMap**
```
// Minimap for settings previews: roads, the building rows, the side aprons and their line (dashed when soft), the
// spawn points and the zone. X39.10 pass 4: out to the tunnel mouths (dark bars), the median grass past the podium.
```

**drawRoad**
```
// A dash is centred on each road's centre point, so both halves of a road match. Asphalt
// grain, worn paint, manholes and kerb drains are laid out symmetrically in the road's own frame.
// X39.10 pass 13: the asphalt is soft slate with broad blotches and a quiet grain, both on world cells (120u and 24u),
// so the grounds layer's stretch down each ramp matches the floor's. The markings are cream-white.
```

**PODIUM**
```
// X39.09 (C4) the Mayor's podium, in the road's frame, between the arena's ends (±W/2). X39.10 pass 14: a civic stone
// island instead of pass 4's stage boards and carpet. A border course and flagstones lie between plain stone kerb
// footprints (the 3D kerbs stand on them), with the navy and cream stripes only on the two end caps. Round the Seal is
// the dais (pass 14 fix 2: flat, painted in the island's own stone): a circle of curved stones in the border course's
// tone, jointed like it (daisR), set DAIS_GAP inside the zone's edge so the zone ring always shows, with the Seal inlaid
// inside it (sealR). A short navy runner leads in on the axis from each side, laid across the border to the Seal's rim. Past the caps (X39.10 pass 4) the median is a lawn island in a plain kerb on to the tunnel
// mouth. Everything stays drawing only; physics is flat.
```

**(no declaration)**
```
// X39.10 pass 13: the grass ends are the shared lawn with two flush flower beds each.
```

**(no declaration)**
```
// X39.10 pass 4: the grass island's kerbs run on to the mouths, and a kerb caps each end of the podium.
```

**drawSportMarkings**
```
// Sport lanes carry a warm tint and chevrons pointing the way the traffic runs.
// X39.10 pass 13: the tint and chevrons run the whole reach, so they carry on past the mouth lines down the ramps.
```

**tunnelExit**
```
// Route distance where a lane comes out of its tunnel mouth (X39.10 pass 4: TUNNEL_EXT past the arena's end).
```

**drawCarTelegraphs**
```
// X39.01: during a rush warning every tunnel mouth pulses red under the per-vehicle glows.
```

**telegraphPose**
```
// X39.10 pass 4: a lane's glow starts at its tunnel mouth, or, when a tuned camera leaves the mouth off screen, at the
// window's edge, so the warning always shows. Its timing stays the mouth's (nextEmerging). Cached per camera.
```

**drawConeSign**
```
// X38.07: the ice-cream truck's roof sign, a cone lying along the trailer with two scoops and a cherry.
```

## src/js/avatar2d.js

**AV_SPECIES**
```
// Character avatars (X38.07 chibi critters): each player's picked animal (rat, cat, frog or penguin; the slot's own
// animal by default: Azure a rat, Ember a cat, Moss a frog, Violet a penguin) stands upright in the arena as a chibi:
// a head about the size of the body, big white eyes, a button nose and a belly patch, flat fills outlined in a darker
// shade of the player's own colour (pl.ol). Shapes are in units of the body radius r with the feet at the origin, y up
// negative and the side view facing right. The feet stand AV_FOOT·r below the hitbox centre so the torso sits inside
// the hitbox ring. Presentation only: the hitbox is still the same circle.
// The avatar is a rig: every shape carries its part g (head, torso, tail, legL, legR; arms are built per pose as armL
// and armR), so remains can draw any part on its own. Face shapes are tagged sc (eye white), eye 1 (pupil), eye 2
// (shine) and m (mouth); ear marks the shapes a torn ear sits on.
```

**(no declaration)**
```
// X38.06 combat poses: jab (light), windup and swing (heavy), reach (grab start-up), hold, held (lifted and flailing),
// throw and flinch.
```

**(no declaration)**
```
// X38.09: both base corners sit well inside the head, as the rat's ears do, so the head's outline crosses the ear
// at a clear angle; the old outer corner poked out beside the head and its edge ran tangent to it (a seam).
```

**(no declaration)**
```
// X39.13: the droop by health lost, squashed down in 2D.
```

**CROWN_SEAT**
```
// X38.09 crown: the previous round's winner wears it on the top of the head, between the ears, tilted a little.
```

**GORE_RED**
```
// Injuries (fxDamageLook), drawn on the body in the avatar's own units (feet at 0, up negative). At the Full gore level:
// tier 1 (below hpTier1, 90%) a nosebleed and scratches; tier 2 (below hpTier2, 60%) a torn, bleeding ear and a bruised
// eye (X39.13: the body darkens with every lost point instead, avatarColor); tier 3 (below hpTier3, 30%) a bandage round the head with a red seep and one eye swollen shut. At the Cartoon and Off
// gore levels the marks stay bloodless: scuffs and a plaster, a black eye and a torn ear, heavy-lidded eyes and sweat.
// Portraits use the same marks.
```

**dmgTier**
```
// X39.13: the injury tiers start below hpTier1, hpTier2 and hpTier3 (% of maxHealth); below hpTier3 is the danger zone
// (lowHp). hurtK is the share of health lost, which darkens the body (hurtColor) and drives its droop (critter3D).
```

**paleColor**
```
// X39.14 Exhausted: washed out, lighter and greyer, where injury darkens.
```

**avatarColor**
```
// The body colour: darkened toward ink by the share of health lost, up to hurtDarken at 0 HP (X39.13; quantised to 2%
// steps), and during a damage flash mixed toward white, then red, by the hit's
// weight (quantised so each player only ever uses a few palettes).
```

## src/js/player2d.js

**drawChargeDust**
```
// X38.07 charge wind-up: dust kicked up behind the planted feet (opposite the facing), and steam puffs rising over
// the head once the charge is full. Drawn in the player's scaled frame.
```

**drawParryNotch**
```
// Cues around the hitbox, drawn by both player styles: the charge ring (fxChargeRing) fills with hold time in the
// charger's colour; a Block player's parry-ready notch (a gold diamond just past the facing arrow's tip; X39.10 pass 2: both under the X39.09 cards only) or, while broken, a grey arc refilling to
// the end of the lockout (fxParryReady); a grey rim flash on a missed tap (fxParryWhiff); a grey meter ring on a refused
// phase press; and the threat ring with "!" in the oncoming vehicle's telegraph colour (fxCarThreat).
```

**drawOobCue**
```
// X38.11 out-of-bounds cue, in the frog's pixel frame: a ring in the player's colour that blinks with the body
// (oobBlinkOn) and the seconds left, 3-2-1, over the head, growing as time runs out.
```

**drawCombatCues**
```
// Combat cues around the hitbox, drawn by both player styles in the player's scaled frame (r is the drawn body radius;
// W turns world units into this frame). Heavy wind-up: the swing's wedge outlined in the player's colour and an orange
// ring closing onto the body, flashing white at the end. Active swing: a white arc trail (wider and orange-edged for a
// heavy) that fades through recovery. Grab start-up: two hands reaching. A grabber carries a white ring of hold time
// left (X39.15 pass 1: not under Snap, where the throw arrow counts down); a held victim a ring in their colour that fills with each mash press, rimmed gold
// while a counter is open (Snap: only the gold rim, when snapCounter is on). A
// refused attack flashes the meter ring grey (tired); in the danger zone (lowHp) the hitbox pulses red, or under the
// X39.13 floor HP ring the ring itself does.
```

**hpRingOn**
```
// X39.13 floor HP ring (hpCue Floor HP ring, On-critter HUD), only below full: outside the guard arc (r+7), at r+14,
// because the critter's body covers most of its floor disc from the camera. What's left is a slot-colour arc ending at
// the bottom (the side nearest the camera); the lost share opens clockwise from the bottom over a dark track, each hit's
// bite white at first (hpLag) and then shrinking away. In the danger zone it turns red and pulses.
```

**drawHealthBar**
```
// Health bar (fxHealthBars under the X39.09 cards, hpCue Health bar On-critter: hpBarOn), only below full: green, yellow
// below half, red in the danger zone (X39.13: below hpTier3), with a white chunk that trails each hit (hpLag).
```

**GUARD_READY_FX**
```
// A thin arc around the hitbox shows the phase meter whenever it is not full: white while phasing, faint while
// refilling, grey while Exhausted. A Block player's meter stays full, so it never shows.
// X39.10 (C8) guard arc, for Block and Phase alike (On-critter HUD): the meter round the hitbox, shown while it isn't
// full or is held, locked or cooling (indicatorVisibility always: all the time). White while held or refilling; grey,
// filling, through a break lockout or a Cooldown-mode cooldown; then a gold ring flashes out as the guard is ready.
```

**GORE_GRAV**
```
// X38.07 remains. Presentation only: no piece, drop or decal ever feeds back into the simulation. A scene keeps its
// remains (ragdolls, halves, severed parts, eyeballs, guts), its blood drops in flight and its floor decals (pools,
// splats, smears, footprints). Pieces live in world units on the ground plane (x, y) with a fake height z for arcs and
// bounces, spin a and friction; a ragdoll's limbs flop on damped springs (flop). Remains are desaturated with × eyes
// and no player ring. They last partLife, flicker for the last second and vanish in a smoke poof. Blood (Full gore only)
// is flat crimson: drops land as splats, sliding remains smear, resting stumps pool, and a player who walks through a
// pool leaves a few footprints. Caps: maxParts live pieces and DECAL_CAP decals, the oldest going first.
```

## src/js/remains.js

**(no declaration)**
```
// X39.04: in 3D the building fronts are walls too, so remains bounce off them and settle on the play side.
```

**PICK_KINDS**
```
// X38.07 part interaction (cosmetic only). Walking into remains kicks them, an active strike punts them once, and a
// vehicle flings them along its lane. Grab picks up the nearest head, torso, limb or eyeball in reach when no
// player is grabbable (a player always wins); it shows in the paw and never slows the carrier. Grab again or either
// strike throws it along the facing; any damage or being grabbed drops it. A thrown part that reaches another player
// is a bonk: a thunk, the part bounces off and the victim scowls for ANNOY_TIME. No damage, flinch, knockback or
// interruption. Held parts don't age. X39.04 (partPickRefresh, on by default): picking one up restarts its lifetime.
```

**partHit**
```
// X39.05 damaging parts. A part, eyeball or crown that was thrown or punted hurts until its first bounce (armed),
// never its own launcher. Open: partDamage (the crown crownDamage), partHitFlinch and partHitKnockback along its flight,
// kill credit to the launcher. Block absorbs it for blockLightCost stamina. An open parry window reflects it, intact, back
// at the launcher, re-credited to the parrier, with no stun. Spawn protection only bonks. Phasers are skipped by the
// caller. A part or eyeball shatters on any player hit; the crown cracks, and breaks on its crownDurability-th hit.
```

**IRIS_TIME**
```
// X38.07 comedy, with X38.08's comic bursts in place of the HUD caption (see drawComic). At round end the view
// irises in on the winner over the last IRIS_TIME of the beat before the results (irisOut). The results carry a moral
// picked from a small hand-written pool keyed to the round's most common death style (moralCard). Every completed round
// records its moral in the results JSON.
```

**DEATH_COMIC**
```
// X38.08 death bursts: a short word and a small cause tag in a comic burst at the death spot (X38.09: neutral cream).
```

**MORALS**
```
// X39.05: Election Day morals, still keyed by the round's most common death.
```

**drawComic**
```
// Comic burst (X38.08): a spiky star with an offset shadow, halftone dots and speed ticks, a tilted chunky word with a
// drop shadow and, for deaths, a cause tag underneath. Drawn at the origin of x in its own pixel units; R is the burst's
// half-height and k (0–1) its age, driving the pop-in, the wobble, the drift up and the fade. o: {word, tag, fill, ink
// (the word's colour), seed, tilt}. The menus reuse it.
// X39.03: the burst's art never changes over its life, so comicArtHTF draws it once into a sprite at the current pixel
// scale (with headroom for the pop's overshoot) and drawComic stamps it with the pop, wobble, drift and fade.
```

**comicArtHTF**
```
// X39.04: in 3D the burst is a chunky Happy Tree Friends cartoon cloud instead of the halftone comic star: puffy lobes
// with a thick ink outline and a drop shadow, a soft highlight, a few speed ticks and a fat outlined word.
```

**VOICE_PITCH**
```
// X38.07 audio. Squeaky gibberish voice blips pitched per species (voiceBlips), squelches and crunches on every death,
// and a soft happy guitar loop (music, musicVolume): a plucked nylon-string strum (Karplus–Strong buffers) in a
// down-down-up-up-down-up pattern over C–F–G–C–Am–F–G–C, a thumb bass on beats 1 and 3, a faint shaker for drive and a
// little run into the top, at MUSIC_BPM. It plays in matches and, at half volume, on the main menu and character
// select. Every death dips it (musicDuck: 0 none, 1 a full cut) and muffles it through a low-pass filter: down over
// DIP_DOWN, held for DIP_HOLD, back over DIP_BACK; deaths close together extend the hold. Everything is synthesised.
```

## src/js/audio.js

**audioHintShown**
```
// Browsers only start audio after a gesture; the first key, click or pad press wakes it.
// X39.05: a gamepad press counts too (polled with the music tick, on every screen), a suspended context is asked to
// resume on every tick and on focus, and if Chrome still holds it (pad presses don't always unlock audio) one toast
// asks for a key or click.
```

## src/js/fx.js

**shieldCarFeedback**
```
// X39.08: the old car parry's destruction, now the shield's: a white ring and the shield's hit ripple instead of gold.
```

**drawFxUnder**
```
// Decals and resting remains lie on the ground under the traffic (over is drawn between them: the zone ring);
// everything else is drawn over the players.
// X38.09: comic bursts lie on top of that ground layer but under the vehicles, players, flying parts and telegraphs.
```

**COMIC_R_DEATH**
```
// X38.09 bursts: one neutral cream style for every burst (never a player's colour), at about 57% of X38.08's size.
```

**drawBursts**
```
// X39.04 pass 5 fixes: comicScale sizes every burst and stamp (and the damage numbers in drawFxOver), in both renderers.
```

## src/js/hud.js

**SP_W**
```
// X38.07 Slapstick preview: one button per death cause plays that death on a strip of pastel street with the current
// gore level and physics. Vehicle causes drive along the lane into the victim (Phase: the victim is phasing and it runs
// out inside the car); the KOs are a P2 jab, heavy swing or throw on the pavement. It loops once the remains settle.
```

**CROWN_SVG**
```
// X38.09: the crown badge (HUD cards, round tally, awards).
```

**cardStatus**
```
// One status icon, only when it matters; filling shows as the card's glow instead. A stun outranks the ability states
// (Block and Broken, or Phase and Exhausted), which outrank the zone states.
// X38.06 adds HELD (above a stun), GRABBING (below it) and TIRED (a refused attack). X38.07 moves LOW HP into the HP
// bar's label ("HP 4 · LOW!"), where the bar already turns red and pulses.
```

**SIDE_GAP**
```
// Layout: the arena is the largest W:H rectangle that fits the window with a SIDE_GAP margin.
// X38.10: on windows wider than GUTTER_ASPECT the layout keeps a gutter either side of the arena (17% of the width,
// GUTTER_MIN–GUTTER_MAX px), shrinking the arena if it must, and the player cards stand there as tall cards. Narrower
// windows keep X38.09's horizontal cards in the plaza strips.
```

## src/js/main.js

**hudStrip**
```
// HUD strip: the arena's top and bottom bands behind the fences, in CSS pixels. Cards sit at the strip's ends on their
// spawn's side (data-ns and data-ew turn their stamp, caption and debug readout toward the road and the centre), the clock
// centred in the top strip. X38.09 drops the brand block (the build label moved to the pause menu); the debug readout
// keeps the bottom strip.
```

**MATCH_PAUSE**
```
// Pause menu: any joined player opens it (Esc, or Start on their gamepad), and hiding the tab opens it too. Navigate with
// the D-pad or left stick and A, the arrows or either keyboard's up and down and Enter, Space or a Push key, or the
// mouse. B, Start or a keyboard's Ability resumes.
// Resuming is instant by default (X39.01); resumeDelay above 0 runs that countdown first. Leaving the match needs a second press.
// X38.09: PAUSED top left with the build label under it, over the blurred arena; pills on the right. The debug overlay
// stays on F3. Quit Match goes to character select.
// X39.17: in the lobby, Resume, Settings, Key Bindings, Audio, Drop Out (pick who) and Main Menu (a second press leaves).
```

**(no declaration)**
```
// X39.03: the pause menu shows one frozen frame, so its blur isn't recomputed over a moving picture every frame.
```

**matchLive**
```
// X39.03: one animation-frame driver for everything: the frame monitor, the portraits (drawn first, while the page
// layout is still clean), the lobby and menu animation, then the match frame while a match runs (matchLive), then the
// F2 overlay. It schedules itself first, so an error in one frame never stops the next.
```

**PERF_RING**
```
// X39.03 performance monitor. Every animation frame, menus included, feeds a ring of frame intervals; the display's
// refresh (refreshMs) is the 20th percentile of the last REFRESH_SPAN of them, re-measured every 30 frames, so it
// follows the window to another screen within a few seconds. A frame is late when it takes over LATE_K refreshes.
// Match frames outside the pause also feed the match's statistics (perfMatch, in the results JSON) and Auto quality's
// autoWindow-second windows. A window is judged against the refresh measured when it ends, and Auto drops only after
// two bad windows in a row, so a one-off hitch or the moment the window moves to a slower screen never counts. Each match and round starts with a short grace period, so building
// the street layer and sprites never counts against the machine.
```

## src/js/bootcamp.js

**bootOn**
```
// ================================================================================================================
// X39.17 Bootcamp lobby (candidate C9). Main menu → Bootcamp → match: instead of character select, a playable army camp
// in a forest clearing, in the match's own camera, where candidates join, warm up along a numbered course and gather on
// the parade ground to start. bootOn while it runs (phase 'camp'); the layout (placeLayout), the floor and the 3D
// statics branch on it. Lobby deaths count for nothing.
// Blockout v5: every building, station and tree in grey at its footprint, with collision; colour only where it marks
// function. The clearing uses all the ground the fixed camera shows: it runs BOOT_N past the match's north building
// line and BOOT_S past its south one (bootSpan), with a meadow ring between the sand camp and a thin, set-back tree line.
// The plan is in sheet units: u across from x 0, v down from the match's north building line (yT), on the agreed
// BOOT_W × BOOT_D sheet, scaled to the current W and play depth; v runs negative into the north extension.
```

**bootTrafficLanes**
```
// No road traffic in the lobby: the railcart (pass 2) is the vehicle lesson.
```

## src/js/bootcamp-world.js

**(no declaration)**
```
// ---- 5 Railcart: two steel rails on the sleepers, striped buffer stops; the cart (static until pass 2). ----
```

**(no declaration)**
```
// The Command chalkboard: CONTROLS in chalk (pass 2 writes your device's controls here).
```

**bootRoom**
```
// ---------- Bootcamp pass 2: what the camp does ----------
// Use = the Heavy input (pad Y, keyboard T or ;), free because Heavy is a hold on the attack button. In range of
// something usable a device-specific prompt shows over it: the Armory door swaps Block and Phase, the Command door
// opens your controls on a chalkboard over the tent, each lever flips its rule, and an instructor gives the next tip.
// The changing room is walked into: Use cycles species, Push/Dash accepts, the Ability backs out.
// Instructors and Straw Candidates are scripted props (npc players): no AI, they never move on their own, and physics,
// hits, grabs, throws and deaths treat them as players. The railcart is one vehicle swinging along its rails. Nothing
// here is recorded in match stats; the lobby's own record (bootLast) goes in the results JSON.
```

## src/js/bootcamp-play.js

**bootLive3D**
```
// ---------- Bootcamp pass 2: drawing ----------
// Moving and live parts (boot3D): the cart, the swinging bags, the lever arms, the cutouts falling, the mannequin in
// the changing room's occupant's colour, the curtain shut while someone is inside, the instructors' hats and the
// Straw Candidates' rosettes.
```

## src/js/gl.js

**world**
```
// ================================================================================================================
// X39.04 3D view (renderMode '3d'). The simulation is untouched and stays on its 2D plane: game x is world x, game y is
// world z (south, toward the camera) and world y is height. Everything here only reads game state; renderMode '2d', or
// a WebGL2 failure, puts X39.03's drawing back. The core (matrices, unit shapes, mesh baking with inverted-hull
// outlines, the shadow map and the camera fit) is X38.05's, from X38.04 and X36.I10. The look follows Happy Tree
// Friends, read like Boomerang Fu: hard two-band cel shading, outlines in a darker shade of each part's own colour, soft
// lilac shadows, no fog, and critters whose whole body is their slot colour. Floor cues and gore decals are X39.03's own
// 2D drawing, redrawn each frame into a decal texture laid on the floor; upright cues are X39.03's 2D drawing pinned
// over the view on #ov3d.
```

**skinSphere**
```
// Skin shapes (pass 5 fixes) carry texture coordinates: u runs round from the back (the seam) through the front (+x,
// u = .5), v from the top down (the cone: from its base up).
```

**MAIN_VS**
```
// uWob shimmers a phasing ghost: its vertices sway sideways with height and time. The shadow lookup is pushed out along
// the normal by uNOff (about two shadow texels, more as the surface turns from the sun), so lit faces never shadow
// themselves (pass 5 fixes: the acne striping on roofs and walls). uPull moves a part toward the camera: a bruised eye's
// outline hull, so its ring shows round the bulging eye instead of hiding inside the head.
```

**MAIN_FS**
```
// Modes: 0 lit, 1 flat (outlines, eyes, teeth, silhouettes), 2 textured ground (lit, then the decal layer laid on top),
// 3 fresnel glass, 4 skin (a critter part's painted markings, pass 5 fixes: two textures of signed distances, one role
// per channel, A light, dark, pink, white and B ink, red, purple, fill, laid over the part's colour in a fixed order
// with edges kept crisp at any size; uRole holds the eight role colours), 6 (pass 12) a lit texture with its own
// alpha, for lettering laid over a surface, 7 (X39.10 pass 14 fix) the same unlit, like the floor decals, for the zone
// ring draped over the kerbs. Lighting is hard two-band cel
// shading: the sunny side takes uLit, the rest uShade (a cool lilac), and shadows blend softly between them. Inside the
// bores past the portals (uTun: x0, x1, centre z, half-width; uTunH: roof height, darkest) everything fades
// toward dark with depth, so the traffic comes out of the dark as it did in 2D.
```

**shadowMaps**
```
// The current context's shadow maps of one size (pass 6): the frame's (dyn) and, once statics are drawn, the statics' own
// (st), with the statics mesh and light it was drawn for.
```

**PM**
```
// An entry for any mesh (pass 5 fixes): its model matrix and, for an outline, its hull (meshO, or the mesh itself) drawn
// through mo. o.skin ({a, b, roles}) paints the part's markings (mode 4). X39.10: o.tex lays a texture over the mesh's own
// UVs (mode 2, no decal; with o.alpha, mode 6, see-through where the texture is); o.olv draws a baked hull in its own vertex colours (each part's darker shade).
```

## src/js/skins.js

**SDF**
```
// ---------- Skins (pass 5 fixes) ----------
// Each critter part's markings are designed in its own texture space and placed where X39.03 draws them: belly,
// muzzle, cheeks, stripes, whisker dots, spots, the penguin's mask, the mouths and the injuries. A texture holds one
// role per channel as a signed distance (.5 on the edge), so the shader keeps edges crisp at any size. A mark is centred
// on the part's surface and drawn in avatar units (y down) through a projection about its own centre (gnomonic on
// curved parts, orthographic on flat ears), so it keeps its shape on the curve. Built on first use as pixels shared by
// both contexts, and uploaded once per context.
```

**(no declaration)**
```
// X39.08 smug: a one-sided grin, its right corner hitched up, with a tooth (the fill, white for this face) under it;
// the mouse and cat show their own teeth instead, and the toad's grin is as wide as its mouth.
```

## src/js/world3d.js

**DECAL_S**
```
// ---------- Static world ----------
// Rebuilt whenever the arena, the avenue, the furniture, the side edges or the outline width change. The floor reuses
// X39.03's street drawing; everything that stands up is geometry, with the same footprints as the 2D drawing.
// X39.10 pass 5: the deck stands 116u (was 84) so the bores clear the ice-cream truck's cone (81u) under a 96u roof.
```

**ensureStatics**
```
// X39.10 pass 7: the world mesh is also keyed by the south camps' roof spots (southFlatSpots), so a window resize that
// moves a south board rebuilds the roofs under it; the ground textures are kept unless the layout changes.
```

**o4**
```
// X39.10 pass 11: the street-level town past the floor (groundsMeshes) and the far lawn under it, both with the
// cuttings left open.
```

**GROUNDS_S**
```
// X39.10 pass 11: the street-level grounds past the floor, each a texture (buildGrounds3D) on its own geometry: the
// town hall's grounds behind the north building line, across the whole width, laid just over the floor; and on each
// side, from the north building line to the floor's south edge, the pavements, the lawn over the tunnel and the
// cutting, whose floor eases down the ramp (rampY) and runs on level into the bores.
// X39.10 pass 13: at the play floor's density, so nothing steps at the mouth lines.
```

**buildFloor3D**
```
// ---------- Floor textures ----------
// The arena floor is X39.03's street drawing without anything that stands up: lawn, sidewalks, the avenue and its
// markings, the zebras, the ground decor and the side aprons (their dashed line when soft). X39.10 pass 4: it runs
// TUNNEL_EXT past each end, to the tunnel mouths, with flat beds on the strips' plazas.
```

**drawRampLips**
```
// X39.10 pass 11: a hatched yellow band across each carriageway at the top of the ramp, where a critter stops.
```

**drawStripDecor**
```
// X39.10 pass 4: flat beds and leaves on the plazas between the arena's ends and the tunnel mouths. Drawing only, so
// nothing there can stop a thrown player. X39.10 pass 13: the beds are flush, on the paving grid: a flower bed of one
// flagstone in the first course and a grass plot of half a stone in the second, wherever one fits inside the strip.
```

**buildOuter3D**
```
// Past the grounds: plain lawn at low resolution (X39.10 pass 11: the avenue runs underground out here).
// X39.10 pass 13: under the same dim as everything past the mouth lines, with coarser clumps for its low resolution.
```

**GROUNDS_DIM**
```
// X39.10 pass 11: one grounds texture over R at GROUNDS_S: the lawn, the pavements and the avenue running on down each
// ramp to its portal, a paved walk over each portal, the town hall's grounds (drawGroundsPlan), all under GROUNDS_DIM.
```

**buildGrounds3D**
```
// X39.10 pass 13: the plazas' paving, the sport lanes and every pattern run on from the floor without a seam; the walk
// over each portal is pavement slabs.
```

**gardenPlan**
```
// X39.10 pass 11: the town hall's west grounds in world units, shared by the texture (drawGroundsPlan) and the planting
// (hallGrounds3D); the east side mirrors them about W/2. Along the fence a flower border and a gravel walk. Beside the
// pavilion a parterre: two box-hedged beds either side of a round fountain in a gravel circle. Past it a lawn with a
// winding gravel path, benches facing the arena and round flower beds, and a walk along the hall's back. Everything
// stays under about one door, in front of the tree belt (backdrop3D).
```

**buildApronCanvas**
```
// Pass 5 fixes: X39.03's paving behind the south row, so a low or wide camera never shows bare lawn past its roofs.
// X39.10 pass 13: at this low resolution only broad colour (the flagstone tone with soft blotches, no joints that
// would blur), under the one dim past the mouth lines.
```

**r**
```
// X39.04 pass 5: the arena is a closed box, as in 2D. Both rows stop at its ends (a building cut by an end keeps the
// part inside, as the 2D canvas clipped it) and the raised decks fill everything beyond. X39.10 pass 4: the south row
// runs on to the tunnel mouths; the town hall keeps its place and its gardens run on. X39.10 pass 7: the south row
// is one roofscape (southRow3D) over southBuildings, a flat terrace and a ridge-mounted pole by each south camp
// (spots). X39.10 pass 11: no decks; the street-level town runs on past the mouths, the avenue down into the
// underpass (underpass3D), the south row with it and the town hall's grounds behind the fence (hallGrounds3D).
```

**(no declaration)**
```
// X39.17: in the lobby the forest clearing (bootWorld3D) replaces the town rows, the underpass and the grounds.
```

**shop3D**
```
// North row: full-height shopfronts facing the arena, as X38.11 drew them: wall, cornice, plinth, a door at one end, a
// shop window across the rest under a striped scalloped awning, and a gabled roof (dimmed, like the 2D roofs).
```

**roofParapets**
```
// Where two roofs of a row meet edge to edge, their end walls share a plane and flicker as a dashed seam; a thin gabled
// parapet a little above both, in the taller one's darker shade, caps every join (pass 5 fixes).
```

**HALL**
```
// X39.10 pass 3: the town hall in five parts, storybook civic. Two storeys (HALL.F doors) of cream plaster on a terracotta
// brick plinth (the flag columns' brick) under slate-teal hipped roofs. The centre block carries a shallow four-column
// portico (double door under a segmental fanlight, three steps) and the clock tower, which rises from the portico's
// entablature through the eave to a pyramid roof and a gold finial. Its top stays inside the frame (hallPlan lowers the
// clock up to half a door when the camera leaves less room). Link wings run in bays of about HALL.bay doors, arched windows
// below and square windows above. An end pavilion stands just inside each side line, stepped forward, quoined, under a
// front gable with a round window and its own hipped roof. Beyond each pavilion a garden fence (a low brick wall,
// slate-teal railings with gold tips, capped brick piers) runs to the arena's end in front of a dimmed garden (X39.10
// pass 11: on past the mouth line, in front of the town hall's grounds, hallGrounds3D). Window
// boxes, flowers and the topiary are extras, dropped on Low. Collision is unchanged: nothing stands proud of the old
// plinth (.3 door past the building line).
```

**hallGrounds3D**
```
// X39.10 pass 11: the town hall's grounds on side s (gardenPlan, mirrored for the east). The pass 3 fence (a low brick
// wall, slate-teal railings with gold tips, capped brick piers) runs along the building line from the pavilion to the
// gate at the mouth line (underpass3D), then on, dimmed, past the window's edge. Behind it, dimmed: the flower border,
// the parterre's box hedges, diamond flower beds and clipped cones round a stone fountain, the park's benches (pass
// 10's), round flower beds and a row of low shrubs between the tree belt's trunks.
```

**(no declaration)**
```
// The fence: pass 3's from the pavilion to the gate pier, then the same dimmed to the grounds' end.
```

## src/js/town3d.js

**LOW_D**
```
// South row (X39.10 pass 7, replacing pass 5's low closed boxes): a storybook roofscape of the same shops and houses,
// seen from above. The camera looks north, so only the roofs and the south (camera-facing) faces show.
// - Height: the eave on the building line stays under .7 u (cornice, gutter and flat-roof parapets at .64 u at most), so
//   nothing covers a critter pushed against the south fence. A part set back d u behind the line may rise about
//   .7 + 2.15·d u before it reaches the plaza on screen (measured at the default pitch from 1280×720 to 2560×1080); the
//   ridges (SOUTH.ridgeD back), chimneys and smoke stay well under that.
// - Forms: mostly side-gabled, the ridge along the street; every few buildings a front gable (the ridge across the
//   street behind a single-storey shop front, its back gable end facing the camera with a round window) or a step up in
//   ridge height; the row's two end buildings hipped; by each south billboard a flat roof terrace (concrete inside a
//   cream parapet) and, next to it, the plain side gable whose ridge carries the board's pole (spots, ridgeMount).
// - Materials (SOUTH_ROOFS): half terracotta, three in ten warm grey slate, two in ten the hall's slate-teal, in a fixed
//   order (SOUTH_SEQ) along the row so neighbours never share one, each roof's tone nudged a little. Tiles are courses laid over each roof face (tileFace): straight on terracotta and grey, fish-scale
//   on slate-teal. Gabled roof solids take the building's pastel wall colour, so their gable ends read as walls.
// - Details: one cream cornice with a gutter along the whole street; ridge caps; chimney stacks; dormers with pastel
//   frames on the camera-facing slopes; on the flat roofs a hatch. Chimney pots, window boxes, skylights, planters, the
//   parasol (each flat roof's terrace, away from the billboard pole) and smoke are extras (X), dropped on Low.
//   Everything is dimmed a little toward the roof shade (sDim), as outside play.
// Collision is unchanged: the row stands behind the old building line, as before.
```

**southBuildings**
```
// The south row's buildings from west to east, any over 4 u wide (the middle one) split in two. Shared by southRow3D and
// the south camps' ridge mounts (ridgeMount), so both see the same houses. X39.10 pass 11: the row runs on past the
// mouth lines to the grounds' ends (GROUNDS_EXT).
```

**n**
```
// X39.10 pass 11: the forms and the roof materials count from the first house past the west mouth line, as pass 7 laid
// them out, eastward and then westward over the row's new west end, so the houses between the mouths keep theirs.
```

**(no declaration)**
```
// Where two gabled roofs meet: a thin party parapet in the darker roof shade, or, where one ridge stands taller, its
// gable wall rising over the lower roof (pass 5's join fix, so the meeting end walls never flicker).
```

**DECK_Z0**
```
// X38.10's side decks (2D only since X39.10 pass 11): a paved block either side of the avenue past each arena end, laid
// out by drawDecks with these beds. TUN's tile colours line the 3D bores (underpass3D) for their first TUN_DEPTH; past
// that the tunnel's fade has them dark.
```

**UP**
```
// X39.10 pass 11: the underpass, in the hall's cream stone and dimmed with the rest of the town past the mouth lines.
// - The cutting: from each mouth line to the portal (RAMP_LEN) a retaining wall RAMP_WALL thick along each edge of the
//   road, its top level with the pavement under a coping and a stone balustrade, pilasters and a string course on its
//   face, a darker plinth following the ramp at its foot. With a median, a kerbed grass island runs down the middle.
// - The portal: a headwall with a cornice at ground level, a balustraded parapet over it carrying pass 5's bunting, and
//   over each bore a raised stone panel with the town crest (a gold star on slate-teal in a cream border), facing the
//   arena. Pass 5's navy and cream clearance bars, tiled bores and centre pier stay, the pier in plain stone with a
//   projecting nose, banded at its foot and head. The road's slab and walls run on DECK_LEN into the dark.
// - The gates: at the mouth line, a balustrade across each pavement between a pier at the cutting's corner (carrying a
//   no-pedestrians sign to the arena), a middle pier and the fence's gate pier or a pier against the south row, so
//   the stop there shows.
```

**x**
```
// The fence's gate pier on the building line, taller, with a gold ball (pass 3's end pier), not dimmed.
```

**podium3D**
```
// X39.09 (C4) the Mayor's podium: an 8u kerb along both edges, mouth to mouth (X39.10 pass 4: between the arena's ends,
// with a striped kerb across each end, then round the grass island on to the mouth). X39.10 pass 11: the centre pier
// between the bores is underpass3D's (pass 5's VOTE! poster is removed). X39.10 pass 14: the side kerbs are plain stone
// in 60u blocks, jointed like the floor's kerbs; the navy and cream stripes stay on the end caps only. (Pass 14 fix 2:
// the dais is flat, drawn by drawMedian alone.)
```

**kerbWalls3D**
```
// Wall-mode side edges (sideEdges 0): X38.11's raised kerb wall on the out-of-bounds line, and the low striped road
// barrier across the avenue that the traffic runs over.
```

**FURN**
```
// Street furniture at its class's height (solid tall, low waist-high, hurdle ankle-high), chunky and rounded, on the
// 2D capsules' own footprints. Colours are X39.03's.
// X39.10 pass 10: the furniture palette and heights. Hurdle: an ankle-high box-hedge bed in terracotta brick edging (the
// roofscape's brick), under bedH + about 8. Low wall: a waist-high park bench, cream slats on the town hall's
// slate-teal cast iron, on a paved pad. Solid: a lollipop tree, pink on the west half and yellow on the east, on a
// knee-high cream-stone planter with the hall's coping, its canopy clear of the tallest critter's head.
```

**(no declaration)**
```
// X39.10 pass 8: a pedestrian signal or crossing sign (see SIGNAL, crossParts). A south piece's upper part is drawn
// each frame instead, so it can fade (street3D).
```

**(no declaration)**
```
// X39.10 pass 6: a north camp column is a low concrete footing (CAMP_FOOT_H) under the billboard's metal pole, or a
// bare flagpole where no board stands (drawn each frame, poles3D). Pass 9: the score flagpoles are gone.
```

**(no declaration)**
```
// X39.10 pass 10: each class has one height band and a base drawn exactly on its collision capsule (FURN). The tree's
// canopy is drawn each frame so it can fade (treeCanopy, street3D).
```

**backdrop3D**
```
// The town past the play area: lollipop trees and soft lilac hills behind the north row, trees beyond the portals and
// low bushes past the south row (nothing tall near the camera). X39.10 pass 11: behind the town hall's grounds a belt
// of trees across their whole width: a front row of smaller trees between the shrubs (hallGrounds3D), their crowns
// along the window's top edge, and two rows of full-size trees behind; the old deck trees stand at street level past
// the portals, clear of the cuttings; the bushes run the south row's length.
```

## src/js/critters3d.js

**RAT_TAIL**
```
// ---------- Critters ----------
// X39.04 Happy Tree Friends critters: the picked species (rat, cat, frog, penguin) in the Happy Tree Friends look (a big
// round head, huge bulging eyes), the whole body in the slot colour. Pass 5 fixes: each species' face and markings are
// X39.03's own (the rat's buck teeth and heart nose, the cat's triangle ears, stripes and fang, the frog's wide smile,
// the penguin's mask), painted on the parts as skins. A figure is
// built in its own frame (+x forward, +y up, +z to the side, feet at y=0) in units of R, the drawn body radius
// (hitbox radius × PLAYER_VISUAL_SCALE × critterScale), and stands about CR.top·R tall. Presentation only: the hitbox is still
// the same circle. Pose names are X39.03's (avPose).
// X39.07: the mouse's long, thin pink tail (control points and radii, as CR_TAIL).
```

**CR_LEG_WALK**
```
// Poses whose legs keep walking while the critter moves (pass 5 fixes): the upper body holds its pose.
```

**CARRY_ARMS**
```
// Carrying a part (pass 6 fixes): poses whose arms give way to the carry. Head and torso go up in both hands overhead;
// anything smaller is brandished in the right hand. Held, stunned, knocked back, flinching and throwing keep their arms.
// The carry arms bend at an elbow held out to the side, so they clear the head: hand (h) and elbow (e), +z to the side.
```

**CR_TAIL**
```
// Rig groups (X38.07's rig parts) and their joints in figure units: ragdoll flops turn about the joints, severed parts
// centre on CR_CENTRE, and stumps sit on the joints facing CR_STUMP_N (away from the torso).
// Tails (pass 5 fixes): control points (forward, up) from the rump, and radii. The rat's leaves low, trails out and lifts
// its last third; the cat's sweeps out behind, rises to the shoulder and curls its tip away from the head.
```

**PUMP_PUFF**
```
// o: {sp, color, x, z, y (lift), yaw, R, pose, t, walk, phase, charge, full, face, crown, alpha, sil, tilt {x, z, a},
// squash, dmg, seed, wob, sway ({ta, tb, ea}: tail yaw and lift and ear tilt, from the springs), look ([x, y] toward a screen point, for a critter facing the camera), solid (a flat
// silhouette colour, with solidInk), carry ('big' or 'small': the arms of a carry) and out (receives the body frame Bm
// and the hands in it, for the carried part)}. Faces: horror, annoyed, strain, dead, blink, happy. Remains also pass root (a world matrix in place of x, z and yaw, already scaled by R), hide
// (rig groups left out, each capped with a stump), only (one group alone, with its own stump), flop ({group: {a}}) and
// gore (Full level: red stumps; otherwise bloodless pink).
// X39.05 taunt hands in figure units [forward, up, out]; s is the side (+1 right). o: {kind, k (0-1), rude}. Pass 1
// fixes: the raised hands sit out past the head's side (the frog's is the widest, .98), so no arm crosses it: Swear pumps
// a wide V, alternating; the Cheeky hands wave beside the head.
// X39.07: the raised hands' reach out to the side (TAUNT_SPREAD) is per species, just clearing its head and ears; the
// penguin's flippers keep the widest.
```

**PUMP_RIM**
```
// X39.08 pumped (o.pumped {k: 1, easing to 0 over the last PUMP_EASE seconds; age: seconds since the taunt ended}): a
// pulsing warm-orange rim on every outline, rising embers and the smug face. The orange sits between Ember's red and the
// parry gold, apart from both.
```

**PUMP_EMBER_EASE**
```
// X39.10 (C8): with the On-critter HUD the embers (o.pumped.e) thin out over the buff's last PUMP_EMBER_EASE seconds.
```

**tauntElbow**
```
// The throat slash's elbow (pass 1 fixes): out to the side and forward, so the arm wraps round the body, never through it.
```

**(no declaration)**
```
// X39.13: standing or walking, the critter droops forward in proportion to the health it has lost (o.hurt, 0–1, times
// hurtDroop: at ×1 X39.10's slump at 0 HP); in the danger zone (injury tier 3) it also sways and pants, under either HUD.
// X39.14: Broken (o.dazed) sways, wider and slower standing still (the dazed idle) and lighter on the move; Exhausted
// (face tired) hangs forward.
```

**(no declaration)**
```
// X39.08 pumped species touches: the cat's ears flick back, the mouse's whiskers twitch in bursts.
```

**(no declaration)**
```
// Feet step with the walk, and (pass 5 fixes) in any grounded pose while moving, by speed; the penguin's are orange. Ragdolls and a severed leg keep a short shin.
```

**(no declaration)**
```
// Tails (pass 5 fixes): one smooth tapered tube through a few control points, bent along its length by the springs
// (the yaw and lift grow toward the tip) with a gentle wiggle; the cat's carries its stripe rings. The penguin's stays
// a dark cone.
```

**TS**
```
// Body: the belly is painted (and, hurt, the scratches or scuffs).
// X39.07: each species' silhouette: the penguin's egg, the mouse's round body, the tabby's slim one, the toad's
// wide squat one (its head sinks into it).
```

**(no declaration)**
```
// X39.05 pass 1 fixes: the penguin is an egg, its head blended into the body by a neck part carrying the same bib.
```

**(no declaration)**
```
// X39.07: the cat's fluffy white ruff.
```

**fa**
```
// X39.07 pass 1: the painted pad still faces forward, but its beans (the frog's finger dots) turn about the facing
// axis to point along the forearm, so they sit low on a hanging paw and high on a raised one; a forearm reaching
// forward leans them up, palm out.
```

**(no declaration)**
```
// X39.05: the taunting hand's finger (up, censored, at Rude; a thumb down at Cheeky).
```

**(no declaration)**
```
// Head: everything above the neck nods with the walk. Its markings, mouth and injuries are painted (hA, hB); points
// of X39.03's front view map onto the head's surface (onFace: a frame on the surface, +x out of it, +y up it).
```

**(no declaration)**
```
// X39.08 pumped: the toad puffs its throat sac once, in the first PUMP_PUFF seconds.
```

**lidC**
```
// The bruise (Full) or black eye (tier 2 up) is the right eye's own outline, thicker and coloured, pulled toward the
// camera so it rings the bulging eye. Every critter's lids are its body colour (X39.05 pass 1 fixes: the penguin's too).
```

**(no declaration)**
```
// X39.08 smug: a half-lidded glare under a brow tilted down and in; both lift away over the last PUMP_EASE seconds.
```

**(no declaration)**
```
// X39.05: the raspberry's tongue (the penguin's comes out of its beak).
```

**(no declaration)**
```
// X39.08 smug: a star glint flashes on the tooth (the toad's painted one, the penguin's beak tip).
```

**(no declaration)**
```
// X39.08 pumped embers: sparks rising round the body, in the root frame so they never lean with it.
```

**(no declaration)**
```
// Injuries by health tier and gore level (X38.07's marks; pass 5 fixes): the scratches, nosebleed, bruise, torn ear
// and seep are painted; the plaster, bandage and its knot, the lids above, the falling drips and the sweat are meshes.
```

**readyShake**
```
// X39.14 Ready (fxReadyShake): a quick squash-and-stretch shake-off over the first 0.4 s of the ready pop.
```

**q**
```
// Secondary motion (pass 5): the tail swings against turns and lifts with speed and knockback, the ears press back,
// each on a damped spring, clamped so the tail never dips into the ground.
```

**(no declaration)**
```
// X39.05: where the censor mosaic sits in the world: the taunting hand, or the rump.
```

**carryKind**
```
// What a carried remain needs (pass 6 fixes): 'big' (a head or torso, both hands overhead) or 'small'.
```

## src/js/vehicles3d.js

**CAR_SIL**
```
// ---------- Vehicles ----------
// X39.10 pass 12: storybook die-cast toys, from three reference vehicles, front +x: the lemon taxi as a Checker Marathon,
// the ice-cream truck as a Mister Froggee step-van (cream over an orange band) and the sports car as a toy GT40 (mint,
// coral stripe, white roundels). Lengths and hitboxes are X39.03's; bodies stay inside them, and only wheels, mirrors,
// bumper guards and the van's loudspeaker stand up to about 3 u proud. The van stays under the bores' clearance bars.
// Each body panel is a loft (VEH_LOOK): rounded sections swept along x with real wheel arches, its livery painted in
// four views (each side, top, front and back) and baked into a texture over the loft's own UVs (loftBake); bumpers,
// lamps, grilles and roof props are the shared shapes. Every vehicle sits on a soft contact shadow, its hubs turn with
// the distance travelled and its body bobs a little. The van's lettering and mascot, mirrors, grille bars and hub
// detail are extras, dropped on Low. Hidden vehicles on the arena show as silhouettes in their telegraph colour.
```

## src/js/effects3d.js

**lyingAt**
```
// ---------- Remains ----------
// X38.07's remains in 3D, presentation only as before. Positions, fake height z, spin a and the limb flops are X39.03's
// own (stepRemains); only the drawing is new. A ragdoll lies on its back, head along a, × eyes up, its limbs flopping
// about their joints; a headless body stands spurting first (stand), then falls. A severed part is its rig group alone
// with a stump: it tumbles about its own axis in the air and lies flat once grounded. Eyeballs trail their nerve, guts
// are a pink chain and the dropped crown is the worn one. At Low quality the flops stay rigid.
```

**(no declaration)**
```
// X39.05: a dark crack across the band for every hit the crown has taken.
```

**fx3D**
```
// ---------- Effects ----------
// X39.03's effects in 3D (scene.fx; positions and timing are the 2D code's): sparks and bits arc up and fall, flashes
// swell, the truck's boom balloons, smoke poofs puff upward, car-wreck panels tumble, speed streaks stretch, and the
// protection bubble's pop throws a ring and spikes. Ground rings stay floor decals; stars, numbers and comic bursts
// stay upright overlays.
```

**drawSpeech**
```
// X39.05 taunt art, shared by both renderers and the Controls icon. A comic speech bubble whose grawlix (#@%$!…) is
// coloured, popping in over the first 0.12 s, its tail at the origin; and a censor mosaic of shifting squares (a few
// tones of the slot colour, skin and ink) centred on the origin, size px across.
```

**REFRESH_FX**
```
// X39.10 (C8) taunt refreshed: a cream megaphone in the slot colour pops in over the head (above the name tag) with gold
// sparks circling out, holds, then fades over its last third. Overlay pixels, so it reads at any camera distance.
```

**drawSwipes**
```
// X39.05 swipe arcs: the strike's true reach and arc on the floor in the slot colour, a white edge sweeping across it
// through the active frames, then fading. Floor decals, so they show in both renderers.
```

**sealCv**
```
// X39.05 the Mayor's Seal, painted on the road under the zone: a ring of bunting pennants, a cream band lettered round,
// and a gold star and crown in the middle. Drawn once into a sprite, stamped each frame under the zone tint. X39.10
// pass 14: inlaid inside the dais (sealR), more opaque, like a mosaic.
```

**sh**
```
// X39.05 Smash-style shield: a glowing sphere centred on the critter's body (half its height), enclosing it whole at
// full stamina and shrinking to blockBubbleMinScale at empty, so limbs poke out. Slot colour with a white-hot rim and
// core (shader mode 5), reddening as stamina runs low; a ripple and flash on each absorbed hit; gold in the parry window.
```

**(no declaration)**
```
// X39.14: below the crack line (blockHitCost: one more push breaks it) white cracks flicker over the shield.
```

**(no declaration)**
```
// X39.14 Broken (fxBrokenDazed): pale, smaller, slower stars on a wider, lower orbit than the gold parry-stun stars;
// both show when both apply.
```

**(no declaration)**
```
// X39.14 Exhausted (fxExhaustedLook): sweat drops flicked off the head, and the ghost's last wisps leaking up off the body.
```

**(no declaration)**
```
// X39.14 phase deny: a grey puff bursting off the body (the X39.13 floor flash under guardCue X39.13).
```

## src/js/civic3d.js

**CAMP_SLOGANS**
```
// ---------- X39.10 (C8) civic props ----------
// With the On-critter HUD the town carries what the cards and the clock block showed. Presentation only.
// - Campaign camps (X39.10 pass 6): each joined player's billboard stands in the screen corner where X39.09's card sat
//   (campRect, following the spawn corner). A wide face (CAMP_ASPECT) on a monopole that stands under its inner third,
//   turned CAMP_YAW in toward the arena's centre line and leaning back so the face sits nearly square to the camera
//   (campLean). Under the face: a terracotta slatted skirt, a catwalk whose railing carries bunting in the slot colour,
//   and (pass 9) a win lamp per round needed; ladder rungs run up the slate-teal pole. The face is a texture (campFaceCanvas) in a thin slate frame.
//   North camps rise on a thick metal pole from a concrete footing at the north plaza's outer flag spots (streetProps, role
//   'camp'; the pole as thick as the spot's collision), reaching outward, their
//   catwalk over the tallest critter's head and their top inside the window. South camps stand (pass 7) on a flat roof of
//   the south row in a steel base frame (X39.10 pass 11: the row runs on past the mouths; the side decks are gone).
//   A dead player's board greys, with WE ARE N% THERE! taped across it (BACK SOON! at 0%; X39.12 fix: the board stays
//   put and the vote % moves from the top row onto the tape); its lit lamps stay in colour.
// - The score (pass 9, replacing pass 6's score flags): each board shows its player's vote % in the face's top row,
//   beside the P tag (campPct3D), and its catwalk carries roundWins lamps, lit in the slot colour for each round won.
// - The hall clock faces the camera: the long hand turns once a minute and the short hand once in 12 minutes of round
//   time; with roundTimeLimit a wedge shows the time left, red for the last URGENT_TIME seconds and in overtime.
// - Rush lights (X39.10 pass 2): the crossings' traffic lights (street3D, under either HUD) show the wave phase. X39.10
//   pass 8: two pedestrian heads at the central crossing, green figure at rest; the tunnels' lane lamps are gone.
// The fixed parts are baked into one mesh per layout and roster (civicKey); boards, lamps, the vote % and hands move each frame.
```

**campRect**
```
// X39.09's card box in window pixels for a spawn corner (a stand-in gutter on windows too narrow for gutters).
```

**campPlan**
```
// Plans a camp: its face is CAMP_PX wide at 1280×720 (scaling with the window), shrunk in steps until it fits.
// - North: the pole rises from the corner's camp column; the catwalk clears the tallest critter's head (flagLow) and the
//   pole is as tall as keeps the face's top 4 px inside the window. A face that can't fit even at that height shrinks.
// - South: the face is centred on the card box, its pole's visible length about half the face's height on screen,
//   standing on a flat roof of the south row (pass 7; X39.10 pass 11: the row runs on past the mouths, so never on a deck); it slides
//   inward to stay in the window and shrinks (to 55%) while it would still leave it.
// Bf is the camp's frame at the pole's foot.
```

**ridgeMount**
```
// X39.10 pass 7 fix: a south camp planned onto the south row moves its pole (only) one building sideways, to the ridge of
// the neighbour whose middle stays under the face (the one nearest the face's centre, within .4 of its width), and the
// board stays where it was; the planned building keeps its flat roof terrace (southRow3D). The pole keeps its depth and
// stands on a saddle over the ridge (campBake). With no such neighbour, or no room under the catwalk, it stays on the
// flat roof. c.flatX and c.poleX record both for the roofs.
```

**spotMemo**
```
// X39.10 pass 7: [planned x, pole x] for each south camp standing on the south row (not on a deck), for its flat roof
// terrace and its pole's house (southRow3D). Every corner is planned alike, whoever holds it, on the steady view so screen shake never moves them;
// kept until the window or the layout changes.
```

**campBake**
```
// The camp's fixed parts, baked in its frame: the pole (on a concrete footing),
// ladder rungs down to the footing, the catwalk on its beams, the slatted skirt, the railing with its bunting and three
// lamp housings. A north camp's footing is baked with the town (furniture3D). X39.10 pass 7: a south camp on the south
// row stands on its flat roof (c.roof, from c.base) in a slate steel base frame with a diagonal brace from each corner;
// pass 7 fix: moved onto a house's ridge (c.ridge), on an A-frame saddle: a platform over the ridge carrying the pole's
// foot, two legs down each slope to foot plates on the tiles, and a brace from each foot up to the pole.
```

**N**
```
// X39.10 pass 9: a win lamp per round needed (roundWins), spread evenly along the rail: a stem, a slate housing and a
// round lens leaned back toward the camera like the face, about CAMP_LAMP of the face's width across.
```

**(no declaration)**
```
// Every spawn corner gets a board: its player's, or (pass 6 fix) an empty one with the rent placeholder.
```

**campBoard3D**
```
// The board (its slate frame and face). X39.10 pass 15: the frame is a square-cornered box, bd wider than the face all
// round (pass 6's rounded frame cut its corners back past the face's). While its player is dead the frame greys over a
// third of a second; X39.12 fix: the board no longer tips (its far end sagged through the catwalk and pole).
```

**campVote**
```
// X39.10 pass 9: the vote % in the face's top row (pct, in face texture pixels, measured by campFaceCanvas): a whole
// number rounded down (100 only for the round's winner), in the slot colour outlined in ink. It bumps (grows and
// whitens) at each FILL_MILESTONE and stays in colour, on its own cream patch, while the rest of a dead player's face
// greys. Drawn on its own texture, redrawn only when what it shows changes.
```

**campLamps3D**
```
// X39.10 pass 9: the catwalk's win lamps: a dark lens until that round is won, then the slot colour with a soft halo,
// dead or alive; an empty corner's stay dark. The round's winner lights its new lamp with a white flash and sparks.
```

**campFaceCanvas**
```
// The board's face (X39.10 pass 6): cream, with the critter's bust big at the outer end, cropped by the frame; the name
// huge in ink with the P tag pill (slot colour, white text) in the top corner away from the bust; one slogan line in the
// slot colour outlined in ink. Greyed with a tape across it while the player is dead (campTape). Pass 9: the top row is
// 1.5 pills tall and leaves the box beside the pill (c.pct, toward the bust) for the vote %, drawn over it each frame
// (campPct3D); the name and slogan are about 15% smaller.
```

**campTape**
```
// X39.12 fix: the dead board's yellow tape. It reads WE ARE N% THERE! in ink with N% in the slot colour outlined in ink
// (BACK SOON! at 0%), sized to fit 80% of the face's width so it never runs off the tilted tape.
```

**poles3D**
```
// X39.10 pass 6, under either HUD and behind the menus: where no board stands, the camps' columns as bare flagpoles drawn
// each frame (pass 9: the score flagpoles are gone).
```

**street3D**
```
// X39.10 pass 8, under either HUD: each pedestrian head lit from the wave phase: the green walking figure outside waves,
// outside play and through the lull; the red standing figure blinking through the rush warning and steady through the
// rush. A lit figure glows on its dark lens with a soft halo round the lens.
```

**(no declaration)**
```
// X39.10 pass 10: each tree's canopy, fading to FADE_MIN while a critter or vehicle stands behind it on screen.
```

## src/js/render3d.js

**RING_S**
```
// ---------- Floor decals ----------
// X39.10 pass 14 fix: in 3D the zone ring is a band of geometry lying on the ground, climbing the island's kerbs where it
// crosses them, so the kerbs never hide it and it stays on the zone's true edge. drawZoneRing paints it each frame into
// its own small texture (every state: neutral, held, the RECOUNT! dashes and rim) and the band shows it unlit, like the
// floor decals, in the transparent pass, so critters, cars and shadows still cover it. The tint and Seal stay on the floor.
```

**floor3D**
```
// Drawn each frame with X39.03's own 2D code, in world units, into the decal texture: the zone, blood, ground rings, the
// lane telegraphs, spawn pads and each player's disc and rings, without the car-threat "!" (floor3D), which stands over
// the head instead. Critters, cars, remains and airborne pieces shadow from the shadow map, or (Low, or shadows off) as
// soft lilac blobs: critters and airborne or standing remains as ellipses, cars as their footprints.
```

**THROW_ARROW_LEN**
```
// X39.15 throw cues on the floor, in world units. Trail (fxThrowTrail): a thrown critter's last TRAIL_LIFE s of flight
// as a streak in the thrower's colour, thinning and fading toward its tail. Arrow (fxThrowArrow): while a grabber winds
// up (Snap) or holds (Current), an arrow in their colour runs out along the throw from beyond the victim's rim (the body
// hides rim cues, so it starts 12 u past it). In Snap a white core fills toward the head over the wind-up, and the arrow
// flashes white just before the throw.
```

**drawPlayerGround**
```
// A player's floor cues, from X39.03's drawPlayerAvatar: a filled disc in the slot colour (Boomerang Fu's player glow),
// the hitbox ring (dashed while phasing), knockback and protection rings, the facing arrow with the charge arrow (X39.10 pass 2: under the X39.09 cards only), the
// phase arc, the defence and combat cues, the out-of-bounds ring and the immunity flash.
```

**statics3D**
```
// The town's static meshes: X39.10 pass 3's hall extras (window boxes, flowers, topiary) only above Low.
```

**tunBox**
```
// X39.10 pass 11: the tunnels' fade starts at the portals, below the bores' roof (uTunH).
```

**collect3D**
```
// The arena's 3D list: vehicles, each live critter with its cues (and any dropping in), the remains and the effects;
// X39.10: with the On-critter HUD, the civic props.
```

**smoke3D**
```
// X39.10 pass 7: soft puffs drifting up from one or two of the south row's chimneys (R3.smoke: x, y, z, u), an extra.
```

**P3**
```
// X39.04 pass 6: the game view's frame costs, for the F2 overlay and the results JSON (view3d). Main-thread time runs
// from draw3D's start to its end, split into the floor decals (drawn and uploaded), the draw list, submitting the scene
// and the pinned overlay. GPU time is the scene's, from EXT_disjoint_timer_query_webgl2 where Chrome exposes it (one
// query a frame, read a few frames later without waiting; null without the extension, never estimated). The match
// totals count match frames outside the pause, as perfFrame does.
```

**drawBackdrop3D**
```
// Behind the menus: the empty town from the arena camera (pass 3 brings it to life).
```

**(no declaration)**
```
// X39.08: 3D only. Without WebGL2 the arena says so instead of drawing.
```

## src/js/views3d.js

**UG**
```
// ---------- Small views ----------
// Portraits, the lobby's critter cards and the Key Bindings mascot are 3D critters rendered on one shared offscreen
// WebGL context (UG) and copied into their own 2D canvases, so every frame, plate and overlay around them stays X39.03's
// 2D drawing. smallRender draws a list into the top-left w×h of the offscreen canvas and returns that canvas.
```

**drawBust3D**
```
// A portrait bust in X39.03's frame, a little wider so the ears (and a crown) fit: the ears' tips .1 units under the
// canvas top. Modes:
// idle (breathing), blink, win (arms up, happy eyes), ko (× eyes, faded) and sil (a dark silhouette).
```

**sprite3D**
```
// ---------- Settings previews ----------
// X39.04: in 3D, every actor a settings preview draws is a 3D render on the offscreen context, in its place and at its
// size: critters (avDraw, so every pose, view, face and flop carries over), vehicles (drawVehicle, seen from the arena
// camera's angle) and fallen bodies and severed parts (drawPiece). The previews' own ground, telegraphs, rings, bubbles
// and diagrams stay X39.03's 2D drawing, and the chart previews (charge timeline, force, phase meter, damage and the
// minimaps) are untouched. sprite3D tells a 2D context that takes these 3D renders: a settings preview, or the main
// menu's paper (pass 5).
```

**avDraw3D**
```
// A critter as avDraw draws it: feet at the origin, r pixels per avatar unit, front, back or side view (flip turns the
// side view), spin and tilt as a roll in the screen's plane. X39.12 fix: a rolled critter renders into a square round
// its roll pivot (1.2 figure units up) that holds the upright box at any angle, so tumbling ears and feet aren't clipped.
```

**MENU_SKY**
```
// ---------- Main menu ----------
// X39.04 pass 5: the menu is X39.03's own composition (drawMainMenu): paper, the torn band, the FROGXEL logo with a
// "3D MADNESS" ribbon, sparkles and the same layout. Its critters and debris are 3D renders at X39.03's spots and sizes
// (sprite3D), each critter shown once: the hero in front, one standing mid-distance, one tumbling, and the fourth as
// the gag's victim. The band is a window onto the live 3D town on the world canvas behind: an orthographic camera,
// rolled with the band and tilted 10° down, looks across the avenue at the north shopfronts and town hall, drifting
// sideways, against X39.03's band sky. X39.03's gag state runs on: band position s maps to world x and the band's
// cross axis v to height, so the taxi and its victim play on the north middle lane, in 3D.
```

**drawDebris3D**
```
// The menu's debris as 3D: a torn ear, an eyeball on its nerve and a tail, about 40 units across like X39.03's drawings.
```

**camK**
```
// ---------- Camera outside play ----------
// The camera may move once a round has ended (precedent X38.05); during play it is the fixed arena view. At a round's
// end it leans a little toward the winner; on the match's last round it closes in on the winner and drifts slowly.
// camK eases toward that blend and back to the arena view during the next countdown.
```

**ovD**
```
// ---------- Upright overlay ----------
// The upright 2D cues pinned over the 3D view on #ov3d: health bars, the out-of-bounds countdown, tutorial bubbles, the
// car-threat "!", name tags, cartoon stars and damage numbers, debug labels and the round-end iris (comic bursts and
// stamps moved into the scene in the pass 6 fixes: drawComics3D). X39.03's drawing runs unchanged in a frame whose origin is a projected world point and whose scale is that
// point's pixels per world unit; the tags and badges keep a fixed pixel size.
```

**liftOv**
```
// X39.14: moves whatever is drawn next up the screen by px CSS pixels (overhead cues stacking above the guard icon).
```

**overlayPlayer**
```
// One player's upright cues: the health bar at the feet (X39.03's, in the avatar's own frame), then over the head the
// out-of-bounds digit, the tutorial bubble, or else the name tag, with the grab ring and the car-threat badge beside it.
```

**gi**
```
// X39.14 guard icon over the head, above the stars; the digit, bubble, name tag and megaphone stack above it (lift).
```

**(no declaration)**
```
// Grab rings (pass 5 fixes): X39.03's hitbox rings, upright beside the tag (the grabber's left, the victim's right). The grabber's white ring empties as its
// hold runs out; the victim's ring in its colour fills with each mash press, rimmed gold while it can counter. X39.15
// pass 1: none under Snap, which has no hold or mash (the throw arrow is its grab cue).
```
