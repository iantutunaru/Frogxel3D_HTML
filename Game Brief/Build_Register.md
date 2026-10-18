# Frogxel Build Register

Every integration build and experiment, with its version, status, and owner. Read this before creating a build. Update it in the same change that creates a build or settles an experiment.

- Design authority: `Frogxel_GDD_v0.3.md`
- Milestones and depth targets: `Roadmap.md`
- Playtest evidence: `Playtests/`
- Settled history (I01–I39, every experiment up to X40.01): [Build_Register_Archive.md](Build_Register_Archive.md)

## Version rules

**Build number.** The `NN` in `prototypes/NN-integration.html`. It only ever increases and never changes after creation.

**Version.** Format `0.FEATURE.FIX`. `1.0.0` is the M6 Unity-handoff build.

| Class | Use when the build... | Version bump |
| --- | --- | --- |
| **Pivot** | replaces the game mode, theme, or arena concept wholesale | FEATURE (+1, FIX resets to 0) |
| **Feature** | adds, removes, or reworks a mechanic, mode, arena, or rule | FEATURE (+1, FIX resets to 0) |
| **Tune** | changes defaults, ranges, readability, or presentation only | FIX (+1) |
| **Fix** | corrects bugs without intended design change | FIX (+1) |

If a build mixes classes, use the highest one: Pivot > Feature > Tune > Fix.

**Integration ID.** `I<build>`, for example `I38`.

**Experiment ID.** `X<source build>.<NN>`, for example `X37.05` for `37-experiment-05-...`. Experiments have no version of their own. Their version is the source version plus the ID as build metadata, for example `0.26.0+X37.05`. The owner goes in this register, never in the file name.

**Experiment status.**
- **Open**: being tested.
- **Adopted**: agreed for an integration build. Record the target build; "pending 38" until that build exists.
- **Rejected**: one-line reason required.
- **Parked**: one-line reason and revisit milestone required.

**Stamping (build 38 onward).** Every build declares `id`, `build`, and `version` once, near `DEFAULTS`, in this shape:

```js
const BUILD = {id: 'I38', build: '38', version: '0.27.0'};
```

The stamp then appears in:
- the `<title>`, for example `Frogxel3D — I38 v0.27.0`
- the existing on-screen prototype label
- the settings export JSON
- the results export JSON

Settings import warns when the imported file's `id` differs from the running build's.

**Owner.** The person who committed the build. Integration builds are agreed by both designers. Experiments may be made independently.

**Archiving.** When an integration build settles the open experiments, their rows and notes move to the archive,
and so do integration rows and notes older than the previous integration build.

## Integration builds

Era is the design direction at the time:
- **DP**: Dungeon prize-runner
- **CP**: City prize-runner
- **CK**: City King of the Hill
- **CM**: City melee King of the Hill: health, melee and the storybook cute-gore look

Milestones apply from build 37 onward. Dates are first commits.

| ID | Version | Class | Date | Owner | Era | Summary |
| --- | --- | --- | --- | --- | --- | --- |
| I41 | 0.30.0 | Feature | 2026-10-13 | Ianis | CM · M1 | Adopts X40.01 (Block refills during its break lockout) without its table playtest, by the designer's call on 2026-10-13, so the lobby rebuild can branch from it |
| I42 | 0.31.0 | Feature | 2026-10-16 | Ianis | CM · M1 | Character select returns (play → choose your critter → go): the bootcamp lobby and the X41.01/X41.02 lobby rebuild leave main for the `lobby` branch, after the 2026-10-16 playtest |

### Integration notes

**I42.** Decided in a grilling session on 2026-10-16 after two X41.02 playtests
([notes](Playtests/2026-10-16.md)): main goes back to Play → character select → go. "Choose your critter" returns as
it was before X39.17 (restored from `4cdda22`): critter and Block/Phase pick, the Tutorial chip, the Traffic and Grab
chips, Controls and Tips, and hold to start (`startHoldTime` 3 s, back in the settings' Lobby category). Quit Match and
the awards' Character Select return to it. The bootcamp lobby (X39.17) and the lobby rebuild (X41.01, X41.02, Parked)
leave main for the `lobby` branch, so the results JSON drops its `lobby` block and the settings lose the bootcamp's
`lobby*` keys and `tutorialBubbles`. Rules are identical to I41.
- **Baseline changes from GDD v0.3** (carried from I40, whose full note is in the
  [archive](Build_Register_Archive.md)). A GDD v0.4 should absorb them:
  - View (§1, §17): a fixed, shared 3D camera during play over the 2D simulation. (X39.04)
  - Flow: instant resume; no traffic during the countdown with waves on. (X39.01)
  - Health and damage: 200 HP; Heavy 50, harder and longer throws with an impact bonus (`damageTune` C3). (X39.01,
    X39.09)
  - Traffic: authored waves by default, per-vehicle speed and damage, slow-lane trucks, a car-hit stagger. (X39.01,
    X39.02)
  - Parts: flying parts deal damage; picking one up restarts its lifetime. (X39.04, X39.05)
  - Melee and taunts (§5, §11): longer reach and wider arcs; a Taunt action with rewards; the election wording.
    (X39.05, X39.08)
  - Controls: tap and hold attacks on one button. (X39.08)
  - Defence: a moving shield that destroys cars; one guard meter for Block and Phase (`guardRecharge` Continuous),
    a missed parry costs stamina (X39.08, X39.09, X39.11); Block refills during its break lockout (X40.01).
  - Push (§4, §13): Push/Dash without charges, stepped charging, a 0.4 s cooldown, the charge read from the body pose.
    (X39.10, X39.11, X39.16)
  - Grapple (§5): `grabMode` Snap, a self-firing aimed throw with no hold, drag, mash-out or default counter. (X39.15)
  - Arena: the Mayor's podium on the median; one authored street-furniture layout. (X39.09, X39.10)
  - HUD and cues: no HUD cards; HP on the body plus a floor ring; a guard icon over the head; billboards with the vote
    % and round lamps. (X39.10, X39.13, X39.14)
  - Playtest logger: a session log per match, with markers and ratings. (X39.12)
  - The I40 lobby deviation (§12, §17: the bootcamp in place of character select) no longer applies on main.
  - Controls: gamepad buttons use Xbox names, LB, RB and RT for L1, R1 and R2. (After I42, unflagged with X42.03's
    fixes; in I43 either way.)
- **Table playtests still owed:** as listed in I40's note, less X39.17 (it left with the bootcamp), plus X40.01's.

**I41.** Adopts X40.01 (C10) on 2026-10-13 without the table playtest its spec called for, by the designer's call,
so the lobby rebuild experiments branch from the settled guard rule. Under Continuous, Block's meter refills
through its break lockout. The "Block refills while Broken" setting (on) and the Quick re-breaks stat stay as the A/B
switch for that owed playtest. Otherwise identical to I40: its GDD v0.3 deviations and owed playtests (I40 note in
the [archive](Build_Register_Archive.md)) still apply, with X40.01 added. [Spec](Specs/shipped/X40.01-block-break-refill.md).

### Planned

Each entry here is that build's spec. There is no separate issue tracker; see `docs/agents/issue-tracker.md`.

**Status lifecycle:** `draft` → `agreed` → `building` → `shipped`, or `dropped`.
- Integration builds need both designers' agreement to become `agreed`.
- An experiment's owner may agree it alone.
- When a build ships, rewrite its entry as an ordinary Register entry above.
- An entry longer than about 15 lines moves to `Game Brief/Specs/<ID>-<slug>.md` and is linked from here.

| ID | Planned version | Class | Spec | Status |
| --- | --- | --- | --- | --- |
| kungfu-combat branch | — | Experiments | [Kung fu combat](Specs/kungfu-combat.md): Lugaru-style 1v1 combat in slices S0–S6 (baked Mixamo tracks, 2.5D, limb hit zones, ragdoll knockdowns, reversals), builds `K01`+ on the `kungfu-combat` branch, cut from main at X42.06 | building (branch): S0 done (K01, fixed as K02; test passed, go on the bake); S1 done (K03; test passed); S2 done (K04; test passed); S3 done (K05; test passed); S4 done (K06; test passed, the gate is a keep); S5 built (K07); its test round 1 found 17 notes, grilled into fix builds K08 (play) and K09 (look); K08 built, its test next |
| K01 | `0.31.0+K01` | Experiment (branch) | Kung fu combat S0, Anim Lab: the bake tool, 26 baked clips, the clip player and retarget, the Anim Lab; retargeting check → go ([S0 build note](Specs/kungfu-combat.md#s0-build-note-k01-2026-10-16)). Built 2026-10-16; its test gave three retarget notes, fixed in K02 | shipped (branch) |
| K02 | `0.31.0+K02` | Experiment (branch) | Kung fu combat S0 fixes from K01's test: head nod and tilt against the chest (Head ×), the baked nose point's real head turn (Neck cap), the body following the hips through a full spin (Twist cap against the hips), IK elbows and knees at the chibi's limb lengths with a stance spread, a per-move startup speed in the Lab ([S0 test, round 1](Specs/kungfu-combat.md#s0-test-round-1-k01--k02-2026-10-16)). Built 2026-10-16; S0 test passed on it (go) | shipped (branch) |
| K03 | `0.31.0+K03` | Experiment (branch) | Kung fu combat S1, duel movement: the 1v1 duel replaces King of the Hill on the branch: 2.5D height, walk, automatic run, jump, crouch, crouch-walk and roll through the baked clips (Walking and Crouched Walking added), stride-matched feet (Cadence ×, Step lift ×), the framing camera, a fenced dojo yard, the dev-only sparring dummy, Settings › Duel ([S1 build note](Specs/kungfu-combat.md#s1-build-note-k03-2026-10-16)). Built 2026-10-16; S1 test passed on it | shipped (branch) |
| K04 | `0.31.0+K04` | Experiment (branch) | Kung fu combat S2, duel striking: the standing Attack string (jab → hook → roundhouse) through the clip player with per-move startup speed, hit spheres on the baked hand and foot against head, torso and leg hurt zones (a crouch tucks the head under the lifted jab), procedural hit reactions, hit-stun, knockback, damage, KO into the cute-gore death, rounds first to 3 with an intro, KO hold, Victory and double K.O., a health-bar HUD, the tally, duel awards and results JSON, the dummy's attack rhythm, Settings › Duel › Strikes, Hits, KO and rounds; combat.js left the build ([S2 build note](Specs/kungfu-combat.md#s2-build-note-k04-2026-10-16)). Built 2026-10-16; S2 test passed on it | shipped (branch) |
| K05 | `0.31.0+K05` | Experiment (branch) | Kung fu combat S3, duel knockdown: the roundhouse (and every KO) throws the struck fighter into a 3D ragdoll (spring-linked particles on the 7-part rig, landing on its back or front), a ground state with a down clock, get up in place (getting_up_from_back or _front, by how it landed), roll away or the get-up kick (kick_up), the stomp as the only hit on a downed fighter, the KO's cute gore on the ragdoll, a DOWN cue on the floor disc and the HUD, the dummy's get-up and stomp, the Anim Lab's Ragdoll button, Settings › Duel › Knockdown; the Lab and the duel share one copy of the startup speeds ([S3 build note](Specs/kungfu-combat.md#s3-build-note-k05-2026-10-17)). Built 2026-10-17; S3 test passed on it | shipped (branch) |
| K06 | `0.31.0+K06` | Experiment (branch) | Kung fu combat S4, duel defence (the gate): Reverse/Block on one button (a 0.15 s reversal window, a held block, a 0.35 s anti-mash lockout), the arm-catch counter-throw against every standing strike (the striker a ragdoll pinned to the counterer's hand, lifted and thrown by Shoulder Throw, Aggressor into S3's ground state, 25 damage), block with a guard meter, chip, pushback and a guard break, reversal feedback, a guard bar on the HUD, the dummy reversing and blocking, the Anim Lab's Reversal (pinned ragdoll or victim clip) and Block pose, Settings › Duel › Defence, defence stats and the Turn the Tables award; guard.js left the build; Key Bindings' one Reverse / Block cell ([S4 build note](Specs/kungfu-combat.md#s4-build-note-k06-2026-10-17)). Built 2026-10-17; S4 test passed on it (the gate: keep) | shipped (branch) |
| K07 | `0.31.0+K07` | Experiment (branch) | Kung fu combat S5, context moves: Attack running throws the flying knee (Flying Knee Punch Combo: a head-only leap a crouch ducks), crouched the slide sweep (Soccer Tackle: legs only, always knocks down, goes under a block, a jump clears it), in the air the flying kick (Flying Kick); Grab (Double Leg Takedown – Attacker) beats block and the reversal window, holds, aims, techs and slams; Reverse leg-catches kicks and redirects flying moves; bodies driven into the fences wall-splat; the dummy's context moves, leg-catch and tech; Settings › Duel › Context moves, Grab and counters; Context moves stats and the Wall Decorator award; the Anim Lab's leg-catch, redirect, Grab and Fence; push.js, grapple.js, mash.js (with movement.js and rules.js) left the build ([S5 build note](Specs/kungfu-combat.md#s5-build-note-k07-2026-10-17)). Built 2026-10-17; S5 test round 1 on it found 17 notes, fixed in K08 (play) and K09 (look) ([S5 test, round 1](Specs/kungfu-combat.md#s5-test-round-1-k07--k08-k09-2026-10-17)) | shipped (branch) |
| K08 | `0.31.0+K08` | Experiment (branch) | Kung fu combat S5 fixes, play: a held Run button (pad LT; walk 4.5, run 10 R/s, the stick's tilt walking; the knee at 80% of run speed; Run input Button / Auto); Strike buttons Split (X jab, Y hook, B kick, chained in any order up to 3) / One, crouch on RT, grab on LB, Key Bindings' Run, Hook and Kick slots; the sweep buffer; the jab lunge 0.7 R; the Fixed duel camera (Duel camera Fixed / Framing); the Spar dummy (the default; reverses and blocks 25%, techs 50%); no ratings card for the dummy ([S5 fix build note (K08)](Specs/kungfu-combat.md#s5-fix-build-note-k08-2026-10-18)). Built 2026-10-18; its test is next | shipped (branch) |
| lobby branch | — | Experiments | [Lobby rebuild](Specs/lobby-rebuild.md) L1–L5 (Campaign HQ room, status strip, toy stations, join and ready, kickoff) continue on the `lobby` branch, off main since I42 | parked (branch) |
| X42.01 | `0.31.0+X42.01` | Experiment | [X42.01 — Mash-friendly melee and match rules](Specs/X42.01-mash-friendly-melee.md) | shipped |
| X42.02 | `0.31.0+X42.01.X42.02` | Experiment | [X42.02 — Character select rework](Specs/X42.02-character-select-rework.md) | shipped |
| X42.03 | `0.31.0+X42.01.X42.02.X42.03` | Experiment | [X42.03 — Menu stage](Specs/X42.03-menu-stage.md) | shipped |
| X42.04 | `0.31.0+X42.01.X42.02.X42.03.X42.04` | Experiment | [X42.04 — Pad icon prompts](Specs/X42.04-pad-icons.md) | shipped |
| X42.05 | `0.31.0+X42.01.X42.02.X42.03.X42.04.X42.05` | Experiment | [X42.05 — UI stage scaling](Specs/X42.05-ui-stage.md) | shipped |
| X42.06 | `0.31.0+X42.01.X42.02.X42.03.X42.04.X42.05.X42.06` | Experiment | [X42.06 — Settings: Basic and Advanced on the stage](Specs/X42.06-settings-rework.md) | shipped |

## Experiments

| ID | File | Owner | Based on | Tests | Status |
| --- | --- | --- | --- | --- | --- |
| X42.01 | `42-experiment-01-mash-friendly-melee` | Ianis | I42 | From the 2026-10-16 playtests: attacks out of Block and Phase, an input buffer (per player on character select), heavyHoldTime 0.22, a Snap mash-out, a slower grab, lower throw damage, and a match rules panel on character select | Open |
| X42.02 | `42-experiment-02-character-select-rework` | Ianis | I42 + X42.01 | From the designer's review of X42.01's character select: a three-row screen on a scaled 1920×1080 stage (two-step critter and ability picks, hold Ⓐ to start), Match options on the View button with Save (tutorial and input buffer become match options), How to Play on the main menu | Open |
| X42.03 | `42-experiment-03-menu-stage` | Ianis | I42 + X42.01 + X42.02 | X42.02's follow-up: the main menu's buttons and corner lines and the Key Bindings screen move onto X42.02's scaled 1920×1080 stage, so they read the same at 1280×720 and 2560×1440; the main menu's art still fills the window | Open |
| X42.04 | `42-experiment-04-pad-icons` | Ianis | I42 + X42.01 + X42.02 + X42.03 | X42.03's follow-up: every player-facing gamepad prompt outside Key Bindings (tutorial bubbles, pause and audio hints, the main menu's Confirm, rating cards, character select's toast) shows Key Bindings' round Xbox pad icons instead of text keycaps; Start becomes the Menu icon (≡) | Open |
| X42.05 | `42-experiment-05-ui-stage` | Ianis | I42 + X42.01 + X42.02 + X42.03 + X42.04 | X42.03's follow-up: the audio menu, round tally, awards, rating cards, Stats panel and pause menu move onto a scaled stage, so they read the same at 1280×720 and 2560×1440; stage portraits draw at the screen's resolution | Open |
| X42.06 | `42-experiment-06-settings-rework` | Ianis | I42 + X42.01 + X42.02 + X42.03 + X42.04 + X42.05 | X42.05's follow-up: one Settings screen on the 1280×720 stage: Basic for players, Advanced adds the tuning rows; grouped tabs, search, changed marks, help strip, pad and keyboard | Open |

### Experiment notes

**X42.01.** Grilled on 2026-10-16 from that day's playtests ([notes](Playtests/2026-10-16.md)). One experiment, every change behind its own setting: attacks out of Block and Phase, an input buffer (switchable per player on their card), `heavyHoldTime` 0.22, a Snap mash-out (3 presses break free, each cuts the throw 20%), a 0.3 s Snap start-up and 0.6 s miss recovery, throws 40 + 20; and a Match rules panel on character select that replaces the Traffic and Grab chips. Deviations for this experiment only: GDD §3 (no attacking while blocking), §5 (phasers can't attack; Snap has no mash-out) and §12 (the card's Grab and the footer chips). The melee and panel halves may settle separately. [Spec](Specs/X42.01-mash-friendly-melee.md).

**X42.02.** Grilled on 2026-10-16 from the designer's review of X42.01's character select, with preview sheets. Built on X42.01: its entry in `src/experiments.js` has `with: ['42.01']`, so its build turns `mashMelee` on too, and it replaces X42.01's Match rules panel and Buffer chip. Character select becomes three rows on a scaled stage: borderless player circles with a two-step pick (◀▶ critter, Ⓐ, ◀▶ Block or Phase, Ⓐ ready; Ⓑ steps back), a hold-Ⓐ start band that only counts a fresh press once everyone is ready, and a pad-glyph legend. Match options opens on any joined player's View (Tab or M), edits a draft, Ⓐ saves and Ⓑ discards; it adds `tutorialBubbles` (off) and `inputBuffer` (on) for everyone. Controls and Tips leave character select; How to Play joins the main menu with 3D tip critters. Deviations for this experiment only: GDD §12 (card controls, hold to start, the tutorial per player, the overlays, the main menu). [Spec](Specs/X42.02-character-select-rework.md). Fixed on 2026-10-16 before any playtest (spec's Fixes; file rebuilt with `--force`): critters centred in their circles, neighbours' arrows no longer overlap, the start line centred in its band.

**X42.03.** Grilled on 2026-10-16 as X42.02's agreed follow-up. Built on X42.02 (`with: ['42.01', '42.02']`: `with` does not chain, so both are listed) and reuses its `csFit` stage. Layout only, no rule change and no GDD deviation. Sizes are today's at 1280×720 ×1.5 on the stage, so a 720p window looks as before. Settled at the designer's desk, no table playtest; it settles with X42.02 or right after it and goes if X42.02 is rejected. Settings and the pause menu keep their layout (a later follow-up). [Spec](Specs/X42.03-menu-stage.md). Fixed on 2026-10-16 before the desk check (spec's Fixes; file rebuilt with `--force`): Key Bindings' Gamepad column and footer use pad icons; unflagged, every L1, R1 and R2 became LB, RB and RT.

**X42.04.** Grilled on 2026-10-16 as the follow-up agreed in X42.03's fix pass (f366fe2). Built on X42.03 (`with: ['42.01', '42.02', '42.03']`) because it reuses X42.02's `csBtn` and matches X42.03's Key Bindings icons; a new experiment rather than a change to X42.03, so X42.03's desk check stays as specified. Presentation only, no rule change and no GDD deviation. The tutorial bubble draws a canvas twin of the icons (`padIconCanvas`); the Controls overlay and I42's join cards follow through the shared `keycaps()` helper but can't be reached on X42.02's character select, so they are untested. Settles with X42.03 or right after it, at the desk.

**X42.05.** Grilled on 2026-10-16 from the designer's X42.04 desk check: at about 2000×1125 the audio menu, round tally, awards and rating cards stayed at their pixel-capped `clamp()` sizes. Built on X42.04 (`with: ['42.01', '42.02', '42.03', '42.04']`) because it reuses X42.02's `csFit` stage; it is X42.03's owed pause-menu follow-up too. Those four screens, the Stats panel and the pause menu sit on a 1280×720 stage scaled by 1.5× the 1920 stage's factor, so 1280×720 looks as before and larger windows enlarge it; backdrops still fill the window. Portraits on any stage draw at the screen's resolution. Presentation only, no rule change and no GDD deviation. Settings stays as it is (a later follow-up). Settles with X42.03 or right after it, at the desk. [Spec](Specs/X42.05-ui-stage.md).

**X42.06.** Grilled on 2026-10-16 as X42.05's Settings follow-up (26 questions, then a mock-up sheet). Built on X42.05 (`with: ['42.01', '42.02', '42.03', '42.04', '42.05']`) because it uses its 1280×720 stage. One screen with a Basic/Advanced toggle: Basic holds the player rows (volumes, display, controls, match rules), Advanced adds every tuning row in six groups of tabs, with search, a Changed only filter, a help strip, default ticks, changed dots and per-row reset; pad, keyboard and mouse drive it. Rows come from a table (`setrows.js`) generated from the old HTML; the old screen stays hidden and keeps drawing the previews. The main menu's Audio button goes. Presentation only, no rule change and no GDD deviation. Settles with X42.05 or right after it, at the desk. [Spec](Specs/X42.06-settings-rework.md).
