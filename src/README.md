# src/

The prototype's source. `node tools/build.mjs` joins it into one HTML file (see the header of `tools/build.mjs`).
The split was made at function boundaries from X39.17 with no code changes, so code sits where it sat in the single
file: some files mix rules with their settings previews. Each `js/` file must parse on its own (the build checks).

| File | Holds |
|---|---|
| `page.html` | page shell and screens markup; includes the two files below and the script |
| `style.css` | all CSS |
| `settings.html` | the settings screen markup |
| `experiments.js` | open experiment flags (`EXP.<flag>`); see its header and `tools/new-experiment.mjs` |

`js/`, in run order (all inside one strict IIFE, sharing one scope):

| File | Holds |
|---|---|
| `core.js` | world zoom, `BUILD`, `DEFAULTS`, key bindings, rule helpers (push gap, grab/traffic modes), quality |
| `join.js` | `show`, `clamp`, `beep`, `toast`; the join cards |
| `menus.js` | main menu (and its town and debris), Tips, Controls, Key Bindings, Audio menu, pad menu steps |
| `settings.js` | pattern import, `bindSettings`, `fmtSetting`, `updateSettingsUI`, taunt and zone previews |
| `guard.js` | guard/block rules (cooldown, parry, block drain) and guard cue previews |
| `previews-defence.js` | indicator, hall, block, shield-car and tap/hold previews; phase rules (`stepPhase`) and previews; steer |
| `previews-moves.js` | road, obstacle, charge, push, comic and avatar previews; `pushDistanceFor`, `pushForceFor` |
| `previews-combat.js` | strike, grapple, snap, damage, wave and bounds previews |
| `arena.js` | spawns, `applyZoom`, road geometry, obstacles, fences, `placeLayout`, collisions |
| `players.js` | `makePlayer`, round bases, camp slogans, intro card, `startRound`, input, tutorials, knockback |
| `push.js` | push lunge and contacts, parry, charge |
| `combat.js` | `die`, `respawn`, damage tables, combat timers, guard icon, strikes, `applyDamage` |
| `grapple.js` | grab, snap, hold, grab dash, throw, impacts, counters |
| `feedback.js` | car damage, combat feedback (sound/fx per event), taunts |
| `movement.js` | `updatePlayers`, `resolvePlayers` |
| `traffic.js` | routes, vehicle types and lanes, waves, out of bounds, threats, shield cars |
| `match.js` | zone, round time, flow (tally, next round, rematch), stats, results JSON |
| `log.js` | playtest log and session export, ratings, awards, stats panel, flow input |
| `draw2d-town.js` | 2D world: interpolation, zone floor, spawns, street, buildings, town hall |
| `draw2d-road.js` | 2D world: side edges, ground, plazas, minimap, road, median, obstacles, telegraphs, vehicles |
| `avatar2d.js` | 2D critter rig (`avDraw`), crowns, injuries, health tiers, portrait palettes |
| `player2d.js` | busts and portraits, `drawPlayerAvatar`, defence and combat cues, HP ring, charge arrow |
| `remains.js` | remains, decals, gore, carrying parts, comic bursts, iris |
| `audio.js` | voice blips, music, volumes, audio wake |
| `fx.js` | scene, shake, death and other feedback effects, respawn drop-in, bursts |
| `hud.js` | preview frog, slapstick preview, HUD cards and clock |
| `main.js` | `layout`, backdrop, callouts, `simulate`, pause menu, main `loop`, perf stats |
| `bootcamp.js` | bootcamp lobby: layout, walls, join and leave, stages, start |
| `bootcamp-world.js` | bootcamp floor and 3D world, signs |
| `bootcamp-play.js` | bootcamp moving parts, changing room, Hill, cart, NPCs, march music, overlay |
| `gl.js` | WebGL2 core: matrices, colours, geometry, shaders, shadows, tubes |
| `skins.js` | critter skins, static key, `ensureStatics` |
| `world3d.js` | grounds, floor, shops, roofs, town hall |
| `town3d.js` | south row, balustrades, underpass, podium, kerbs, furniture, backdrop |
| `critters3d.js` | `critter3D`, crowns, `playerCritter` |
| `vehicles3d.js` | lofts, liveries, vehicle parts and kit, `car3D` |
| `effects3d.js` | 3D remains, effects, speech, taunts, swipes, seal, cues |
| `civic3d.js` | campaign boards and faces, civic props, poles, clock, street |
| `render3d.js` | zone ring, decals, throw cues, `renderScene`, `draw3D`, perf, camera, `layout3D`, `initRenderer` |
| `views3d.js` | small views, settings previews, menu 3D, upright overlay, iris |
| `init.js` | global key and gamepad handlers, DOM handlers, start-up |
