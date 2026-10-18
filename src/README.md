# src/

The prototype's source. `node tools/build.mjs` joins it into one HTML file (see the header of `tools/build.mjs`).
The split was made at function boundaries from X39.17 with no code changes, so code sits where it sat in the single
file: some files mix rules with their settings previews. Each `js/` file must parse on its own (the build checks).
Source files stay under about 40 KB (the build warns); split a file that grows past it at a function boundary (or a
CSS rule or settings category) and check the split with `node tools/same-code.mjs`. The 2D canvas code left is the
HUD, UI overlays, the 3D floor's decal texture and settings previews; the world is drawn only in 3D.

| File | Holds |
|---|---|
| `page.html` | page shell and screens markup; includes the CSS and settings files below and the script |
| `style.css` | CSS: shared UI, storybook screens (main menu, character select, overlays, Key Bindings), settings |
| `style-match.css` | CSS: game layout, 3D view, perf overlay, match clock, player cards, HUD meters and stamps |
| `style-flow.css` | CSS: Audio panel, round tally, awards, player ratings, on-critter HUD |
| `style-set.css` | X42.06's Settings screen on the stage (`#settings.sx`) |
| `style-lab.css` | kungfu-combat: the Anim Lab screen |
| `style-cs.css` | CSS: X42.02's character select, Match options and How to Play stage; X42.03's main menu and Key Bindings on it (`.mst`); X42.05's 1280×720 overlay stage (`.ui-stage`, `.ust`) |
| `settings.html` | settings screen (under X42.06 it stays in the page hidden, and its previews move into the new screen): header, JSON box, category nav; Score, Lobby, Round, Movement (with the knockback steer rows), Guard meter |
| `settings-rules.html` | settings categories Phase, Combat, Traffic |
| `settings-view.html` | settings categories Streets to Playtest Log; closes the settings screen |
| `experiments.js` | open experiment flags (`EXP.<flag>`); see its header and `tools/new-experiment.mjs` |

`js/`, in run order (all inside one strict IIFE, sharing one scope):

| File | Holds |
|---|---|
| `core.js` | world zoom, `BUILD`, `DEFAULTS`, key bindings, rule helpers (traffic modes), quality |
| `join.js` | `show`, `clamp`, `beep`, `toast`; the join cards |
| `menus.js` | main menu (paper, band onto the 3D town, gag, debris), Tips, Controls, Key Bindings, Audio menu, pad menu steps |
| `settings.js` | pattern import, `bindSettings`, `fmtSetting`, `updateSettingsUI`, taunt and zone previews |
| `phase.js` | phase rules (`stepPhase`) and the phase previews; the guard-meter helpers Phase shares (`guardCool`, `guardCooling`, `startCool`, `endHold`, from push.js), `pushForceFor` and `turnToward` for the knockback steer preview |
| `previews-moves.js` | road, obstacle, comic and avatar previews |
| `previews-combat.js` | car damage, wave, traffic and bounds previews, the settings preview loop (`PREVIEW_DRAWS`), spawns (the grapple, damage and push previews left in kungfu-combat S5) |
| `arena.js` | spawns, `applyZoom`, road geometry, obstacles, fences, `placeLayout`, collisions |
| `players.js` | `freshStats`, `makePlayer`, camp slogans, intro card, `startRound` (the duel's), input, tutorials, walls and bodies (`moveBodyAgainstWalls`, `moveWalkingPlayer`) |
| `feedback.js` | car damage (`VEHICLE_MASS`), strike and block feedback, taunts |
| `duel.js` | kungfu-combat: the 1v1 duel that replaces King of the Hill's sim (`DUEL` in core.js): input (K08's Strike buttons and Run input), walk, run, jump, crouch, roll, height (`p.z`), the dummy, collisions, `duelArena`, the duel's flow (`duelPlayers`, `duelStartRound`) |
| `csx.js` | X42.02 (`EXP.csRework`): three-row character select, Match options with Save, How to Play, the scaled stage; X42.03 (`EXP.menuStage`) puts the main menu and Key Bindings on it; X42.05 (`EXP.uiStage`) puts the audio menu, tally, awards, ratings, Stats panel and pause menu on a 1280×720 stage (`uiStageInit`) |
| `setrows.js`, `setrows2.js` | X42.06 (`EXP.settingsRework`): the Settings row table, tabs and sections (fields in setrows.js's header) |
| `duel-set.js` | kungfu-combat: Settings › Duel (`DUEL_TAB`), the King of the Hill tabs hidden on the branch, the duel's Controls card rows and Key Bindings rows (`duelKbRows`) |
| `setx.js` | X42.06: the Settings screen from the row table: Basic/Advanced, nav, rows, help strip, previews, search, Changed only, JSON modal, pad and keyboard |
| `padicons.js` | X42.04 (`EXP.padIcons`): pad prompts as X42.02's round Xbox icons (`padIco`), their canvas twin for the tutorial bubble (`padIconCanvas`), the page's fixed pad keycaps swapped at load |
| `traffic.js` | routes, vehicle types and lanes, waves, out of bounds, threats |
| `match.js` | zone, round time, flow (tally, next round, rematch), stats, results JSON |
| `log.js` | playtest log and session export, ratings, awards, stats panel, flow input |
| `draw2d-town.js` | interpolation; 2D floor layers for the 3D decal texture: zone floor, spawns, beds, ground decor; building sizes |
| `draw2d-road.js` | 2D floor layers and previews: side edges, ground, plazas, minimap, road, median, telegraphs |
| `avatar2d.js` | species, avatar units, face anchors, crowns, gore colours, health tiers and body colour |
| `player2d.js` | sign frames and portraits (busts are `drawBust3D`; on a stage they draw at its scale under X42.05), `drawPlayerAvatar`, threat and combat cues, HP ring, the Phase arc |
| `remains.js` | remains, decals, gore, kicked parts, comic bursts, iris |
| `audio.js` | voice blips, music, volumes, audio wake |
| `fx.js` | scene, shake, death and other feedback effects, respawn drop-in, bursts, `PARRY_GOLD` (the stars' gold) |
| `hud.js` | preview frog, slapstick preview, HUD cards and clock |
| `main.js` | `layout`, backdrop, callouts, `simulate`, pause menu, main `loop`, perf stats |
| `gl.js` | WebGL2 core: matrices, colours, geometry, shaders, shadows, tubes |
| `skins.js` | critter skins, static key, `ensureStatics` |
| `world3d.js` | grounds, floor, shops, roofs, town hall |
| `town3d.js` | south row, balustrades, underpass, podium, kerbs, furniture, backdrop |
| `critters3d.js` | `critter3D` (with `o.anim`, a baked clip's pose), crowns, `playerCritter` |
| `anim.js` | kungfu-combat: baked clips (`animLib`), the clip player with fades, a queue and per-move startup speed (`animSs`: the duel's moves read Settings), `animRetarget` (Landmark with IK elbows and knees, or Limb reach; head against the chest; `ANIM_TUNE`; S3's whole-body retarget for the get-up clips), `animMix`, `ANIM_MOVES` frame data |
| `anim-data-N.js` | baked Mixamo tracks written by `tools/bake-anims.mjs`: never edit or read them |
| `ragdoll.js` | kungfu-combat S3: the 3D ragdoll (Verlet particles on the 7-part rig): `ragFromPose`, `ragLaunch`, `ragStep` (S4's pin), `ragPose` (a critter3D pose), `ragShape` (its hurt zones), back or front; S5: the fence impact (`wallHit`) and the wall-splat motion (`ragSplatStep`) |
| `duel-anim.js` | kungfu-combat: each fighter's clip from its movement state (`duelWant`), stride-matched walk clips, the crouch-walk sink and head tuck, `duelCritter` |
| `duel-strike.js` | kungfu-combat S2: the Attack string, hit spheres against hurt zones (`duelShape`, `duelHits`), damage, hit-stun, knockback, KO, procedural hit reactions, eyes on the opponent, the dummy's rhythm |
| `duel-down.js` | kungfu-combat S3: knockdown into the ragdoll (`duelRagOf`, `duelFall`), the down clock, the get-ups (in place, roll away, the get-up kick), the stomp, who may be hit, the KO's gore on the ragdoll, the floor cue, the dummy's get-up; S5's wall-splat |
| `duel-guard.js` | kungfu-combat S4: Reverse/Block (the window, anti-mash lockout, block, guard meter, guard break), the catch, the pin and the counter-throw (`duelPinAim`, `duelThrowLaunch`, shared with the Lab), the dummy's reversals and blocks |
| `duel-moves.js` | kungfu-combat S5: the context moves (`DUEL_CTX`: the flying knee, the slide sweep, the flying kick, the grab's timing), which Attack throws (`duelGroundAttack`, `duelAirAttack`; K08's sweep buffer), their travel and height, the dummy's context-move plans; K08's Spar dummy (`duelSparInput`) |
| `duel-grab.js` | kungfu-combat S5: the grab (reach, hold, tech, aim, slam, a throw into the fence), the leg-catch and the air redirect, shared with the Lab |
| `duel-match.js` | kungfu-combat S2: rounds (intro, KO hold, double KO, match end), the health-bar HUD (S4's guard bar), the duel's awards and stats panel; S5's stats (`duelStats0`) |
| `duel-world.js` | kungfu-combat: the dojo yard floor, fences, the contact disc (`duelGround`) and the framing camera (`duelCam`) |
| `vehicles3d.js` | lofts, liveries, vehicle parts and kit, `car3D` |
| `effects3d.js` | 3D remains, effects, speech, taunts, swipes, seal, cues |
| `civic3d.js` | campaign boards and faces, civic props, poles, clock, street |
| `render3d.js` | zone ring, decals, throw cues, `renderScene`, `draw3D`, perf, camera, `layout3D`, `initRenderer` |
| `views3d.js` | small views, settings previews, menu 3D, upright overlay, iris |
| `animlab.js` | kungfu-combat: the Anim Lab (main menu pill or `#lab`), with S3's Ragdoll button |
| `animlab-def.js` | kungfu-combat S4: the Anim Lab's Reversal (pinned ragdoll or victim clip) and Block pose |
| `animlab-ctx.js` | kungfu-combat S5: the Anim Lab's leg-catch and redirect previews, Grab (with Aim) and Fence |
| `init.js` | global key and gamepad handlers, DOM handlers, start-up |
