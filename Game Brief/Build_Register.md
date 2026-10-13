# Frogxel Build Register

Every integration build and experiment, with its version, status, and owner. Read this before creating a build. Update it in the same change that creates a build or settles an experiment.

- Design authority: `Frogxel_GDD_v0.3.md`
- Milestones and depth targets: `Roadmap.md`
- Playtest evidence: `Playtests/`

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

## Integration builds

Era is the design direction at the time:
- **DP**: Dungeon prize-runner
- **CP**: City prize-runner
- **CK**: City King of the Hill
- **CM**: City melee King of the Hill: health, melee and the storybook cute-gore look

Milestones apply from build 37 onward. Dates are first commits.

| ID | Version | Class | Date | Owner | Era | Summary |
| --- | --- | --- | --- | --- | --- | --- |
| I01 | 0.1.0 | Feature | 2026-09-13 | Ianis | DP | First Dungeon greybox: spikes, lever, ice, boulders, Relic, Final Delivery, pickups |
| I02 | 0.2.0 | Feature | 2026-09-13 | Ianis | DP | River Dungeon: rivers, bridges, levers; dash speed doubled |
| I03 | 0.3.0 | Feature | 2026-09-13 | Ianis | DP | Grid Dungeon: log rivers, moving boulders, prize throw, recovery lock |
| I04 | 0.3.1 | Tune | 2026-09-13 | Ianis | DP | Speed tuning; stable log riding |
| I05 | 0.3.2 | Fix | 2026-09-13 | Ianis | DP | Knockback velocity separated from movement velocity |
| I06 | 0.4.0 | Feature | 2026-09-14 | Ivan | DP | Arcade instant movement; slip only on ice |
| I07 | 0.5.0 | Feature | 2026-09-14 | Ivan | DP | Guided river dash |
| I08 | 0.6.0 | Feature | 2026-09-14 | Ivan | DP | Walking requires path support |
| I09 | 0.6.1 | Fix | 2026-09-14 | Ivan | DP | Body-vs-wall collision radius |
| I10 | 0.7.0 | Feature | 2026-09-16 | Ianis | DP | Power-up pickups removed |
| I11 | 0.8.0 | Feature | 2026-09-16 | Ianis | DP | Knockback system rework; recovery lock removed; push force doubled |
| I12 | 0.9.0 | Feature | 2026-09-21 | Ivan | DP | Push lunge; one live prize per tier; join by movement |
| I13 | 0.9.1 | Fix | 2026-09-21 | Ivan | DP | Dashes and pushes getting stuck |
| I14 | 0.9.2 | Fix | 2026-09-21 | Ivan | DP | Wall margin consistency |
| I15 | 0.10.0 | Pivot | 2026-09-21 | Ivan | CP | **Dungeon → City.** Traffic junction; fixed prize slots; tied rounds replayed |
| I16 | 0.11.0 | Feature | 2026-09-22 | Ianis | CP | Ring roads; cars ignore lights |
| I17 | 0.12.0 | Feature | 2026-09-23 | Ianis | CP | Pedestrian fences |
| I18 | 0.12.1 | Tune | 2026-09-23 | Ianis | CP | Traffic retune; settings ranges |
| I19 | 0.13.0 | Feature | 2026-09-23 | Ianis | CP | Safe median, tunnel, overpass, crossings |
| I20 | 0.14.0 | Feature | 2026-09-23 | Ianis | CP | Base bollards |
| I21 | 0.14.1 | Tune | 2026-09-23 | Ianis | CP | Bollard preview with owner colours |
| I22 | 0.14.2 | Fix | 2026-09-23 | Ianis | CP | Bollard arcs follow ring-road geometry |
| I23 | 0.15.0 | Feature | 2026-09-23 | Ivan | CP | Centre overpass; traffic on both roads kills |
| I24 | 0.15.1 | Fix | 2026-09-24 | Ianis | CP | Fixes from 23 review; fixed timestep; import validation |
| I25 | 0.16.0 | Feature | 2026-09-24 | Ianis | CP | River loop and boats; drowning; bollards only while carrying |
| I26 | 0.17.0 | Feature | 2026-09-24 | Ianis | CP | Corner parks; park and median prizes |
| I27 | 0.18.0 | Feature | 2026-09-24 | Ianis | CP | Bollards block only their owner |
| I28 | 0.18.1 | Tune | 2026-09-24 | Ianis | CP | Cartographic readability restyle; P4 Violet; car telegraphs |
| I29 | 0.19.0 | Feature | 2026-09-24 | Ianis | CP | Loose-prize return; bollard retract delay |
| I30 | 0.20.0 | Feature | 2026-09-24 | Ianis | CP | Carrier safe-point drops; road bollards; tunnel fences |
| I31 | 0.20.1 | Fix | 2026-09-24 | Ianis | CP | Fixes from 30 review; throws judged by landing spot |
| I32 | 0.21.0 | Pivot | 2026-09-24 | Ianis | CP | **Open plaza.** Water, boats, bollards, parks, guided dash removed; six-lane avenue |
| I33 | 0.22.0 | Feature | 2026-09-24 | Ianis | CP | Street furniture; trucks; sport lanes; parallelogram bases |
| I34 | 0.23.0 | Pivot | 2026-09-29 | Ianis | CK | **Prize-runner → King of the Hill.** Arcade UI; pause menu; Frogxel3D branding |
| I35 | 0.24.0 | Feature | 2026-09-29 | Ianis | CK | Zone fill timers; grab/throw/daze removed; knockback steering |
| I36 | 0.25.0 | Feature | 2026-09-29 | Ianis | CK | Held Block with stamina |
| I37 | 0.26.0 | Feature | 2026-10-02 | Ianis | CK · M1 | Avenue, median, death effects, portraits, frog scale, Parry, round limit, charged Push; Dash off |
| I38 | 0.27.0 | Feature | 2026-10-04 | Ianis | CK · M1 | Loadout baseline: X37.02–X37.06 merged; 2026-10-04 tuning baseline as defaults; Dash removed; first `BUILD` stamp |
| I39 | 0.28.0 | Feature | 2026-10-06 | Ianis | CM · M1 | Promotes X38.11: melee and a health pool, slapstick storybook town, character select and onboarding, match polish, tunnels and HUD, readable bounds |
| I40 | 0.29.0 | Feature | 2026-10-13 | Ianis | CM · M1 | Promotes X39.17 (the 3D view and the X39.04–X39.17 line, bootcamp lobby); approved as the base without the first-time-player table session its spec called for. Source now in src/ with a build; 2D world renderer retired, WebGL2 required |

### Integration notes

Short notes only. The full history is in git. The detailed changelog for 23–36 was deleted from AGENTS.md in `f9b0316` and can be read with `git show f9b0316^:AGENTS.md`. The per-build `.scratch/` specs were deleted in `6fdbfd1` and can be read from `3c3244b`.

**I01–I05.** Three Dungeon layouts built in a day from GDD v0.1. Pickups (Shield, Boost, Power) existed only here and in 06–09.

**I06.** Ianis's first build 06 and a reverted GDD "v0.2" draft ("Dungeon Rat Prize Crossing", `a673af1`) were reverted by Ivan, who then made this build. Instant movement has been the baseline ever since. Its direct approval was never recorded.

**I12.** Combines X11.01–X11.04.

**I15.** These departures from GDD v0.1 were never explicitly approved:
- the fixed economy of four 1-point prizes and one 3-point prize
- no Relic
- tied rounds replayed instead of golden-prize sudden death

The I23 review recorded them as unresolved.

**I23.** Defects from its review were fixed in I24. Since then:
- Push force = `pushForce` + `pushMomentumScale` × pre-lunge velocity.
- Repeat-push immunity applies.
- A hidden tab pauses the game.

**I25–I31.** The water-and-bollards era. Every rule from it was removed in I32.

**I32.** Promotes X31.01. Cars are the only lethal hazard.

**I33.** A "Prototype 34 (Big City)" commit deleted this file by mistake. It was reverted the same day (`32aa02d`).

**I34.** Promotes X33.01. Gameplay is unchanged from the experiment; only the UI changed.

**I35.** Knockback steering deliberately breaks the earlier rule that knockback locks all input.

**I36.** Block is not in GDD v0.1. Its closest relative there is the Shield pickup.

**I39.** Promotes X38.11 unchanged except its `BUILD` stamp, title, labels and JSON `prototype` name. Both designers signed off on 2026-10-06 after a playtest. It contains the whole X38.01 → 02 → 06 → 07 → 08 → 09 → 10 → 11 chain.
- **Baseline changes from GDD v0.2.** GDD v0.3 (2026-10-06) absorbs them, so they are no longer deviations:
  - Health and melee (X38.06). Contact with traffic is no longer lethal, and players can hurt each other directly; this breaks Pillar 2 (one offensive verb) and the §1/§7 lethal-contact rule.
  - Grab and throw return (X38.06).
  - Slapstick gore and a pastel storybook town in place of the City styling (X38.07).
  - The cream storybook menus, the Phase pad default R1 (X38.08), and the Boomerang Fu-style tally, awards and pause screens (X38.09).
  - Tunnel traffic with decks (X38.10).
  - Out-of-bounds deaths at the ends (X38.11).
- The sign-off playtest is logged in [Playtests/2026-10-06.md](Playtests/2026-10-06.md).
- Closed report: the first-round tutorial showed Phase as R2. It was not reproduced in X38.11, where the bubble reads the live binding; the builds before X38.08 default Phase to R2. Closed on 2026-10-06.

**I38.** Built from X37.06 on 2026-10-04 from a `draft` spec, at the owner's request. The second designer's sign-off was given; its date was not recorded.
- Defaults are the [2026-10-04 tuning baseline](Playtests/2026-10-04-tuning-baseline.md), with `carParryEnabled` and `carParryTrucks` on.
- Slider ranges are widened: `zoneRadius` minimum 45, `pushForce` maximum 4000.
- Dash, its inputs (G, `.`, pad B), and its settings are gone. Imported settings that still carry them list them as ignored.
- Settings import warns when the file's `id` differs, including unstamped files.

**I37.** Created by renaming X36.I09, so it contains the whole X36.I01–I09 chain.
- Known issue: its results JSON reported `prototype:'36-experiment-ianis-09-charged-push'`. Corrected to `'37-integration'` on 2026-10-04 (metadata only).
- This build is the reference for GDD v0.2.

**37-series text patch (2026-10-04).** Text only; no gameplay change. Applied to I37 and X37.01–X37.06:
- The join-screen "Two inside" card says fill holds outside the zone. It switches to "drain" only when `zoneDrainRate` is above 0. It used to always say "drain", although the default is 0.
- The obstacle setting labels now name only pieces that block movement:
  - Solid: lamps, bins, trees.
  - Low walls: benches, café tables.
  - Hurdles: hedges.
  - Planters and bike racks remain as decoration behind the fences.
- The on-screen labels are corrected: X37.04 "37 · 03" → "37 · 04", and X37.06 "37 · 05" → "37 · 06".

### Planned

Each entry here is that build's spec. There is no separate issue tracker; see `docs/agents/issue-tracker.md`.

**Status lifecycle:** `draft` → `agreed` → `building` → `shipped`, or `dropped`.
- Integration builds need both designers' agreement to become `agreed`.
- An experiment's owner may agree it alone.
- When a build ships, rewrite its entry as an ordinary Register entry above.
- An entry longer than about 15 lines moves to `Game Brief/Specs/<ID>-<slug>.md` and is linked from here.

| ID | Planned version | Class | Spec | Status |
| --- | --- | --- | --- | --- |
| X39.04 | `0.28.0+X39.04` | Experiment | [X39.04 — 3D](Specs/X39.04-3d.md) | building (pass 6 fixes built; awaiting first look) |
| X39.05 | `0.28.0+X39.05` | Experiment | [X39.05 — Trash Talk](Specs/X39.05-trash-talk.md) | building (pass 1 fixes built) |
| X39.07 | `0.28.0+X39.07` | Experiment | [X39.07 — Critter Redesign](Specs/X39.07-critter-redesign.md) | building (pass 2 fix built: crown seat) |
| X39.06 | `0.28.0+X39.06` | Experiment | [X39.06 — 2D Trash Talk](Specs/X39.06-2d-trash-talk.md) | building (built; awaiting first look) |
| X39.08 | `0.28.0+X39.08` | Experiment | [X39.08 — Shield, Controls, Taunt](Specs/X39.08-shield-controls-taunt.md) | building (pass 1 fix built: taunt facing) |
| X39.09 | `0.28.0+X39.09` | Experiment | [X39.09 — Guard, Throws, Podium](Specs/X39.09-guard-throws-podium.md) | building (built; awaiting podium look approval) |
| X39.09 (C1) | `0.28.0+X39.09` | Experiment | [C1 — Stamina A](#c1--stamina-a) | building in X39.09 |
| X39.09 (C2) | `0.28.0+X39.09` | Experiment | [C2 — Stamina B](#c2--stamina-b) | building in X39.09 |
| X39.09 (C3) | `0.28.0+X39.09` | Experiment | [C3 — Damage and throw retune](#c3--damage-and-throw-retune) | building in X39.09 |
| X39.09 (C4) | `0.28.0+X39.09` | Experiment | [C4 — Median centre](#c4--median-centre) | building in X39.09 |
| X39.08 (C5) | `0.28.0+X39.08` | Experiment | [C5 — Block vs cars](#c5--block-vs-cars) | building in X39.08 |
| X39.08 (C6) | `0.28.0+X39.08` | Experiment | [C6 — Simple controls](#c6--simple-controls) | building in X39.08 |
| X39.08 (C7) | `0.28.0+X39.08` | Experiment | [C7 — Taunt reward](#c7--taunt-reward) | building in X39.08 |
| X39.10 | `0.28.0+X39.10` | Experiment | [X39.10 — Indicator Language](Specs/X39.10-indicator-language.md) | building (pass 15 built: vehicles from the bores, square billboard frames) |
| X39.10 (C8) | `0.28.0+X39.10` | Experiment | [C8 — Indicator language](#c8--indicator-language) | building in X39.10 |
| X39.11 | `0.28.0+X39.11` | Experiment | [X39.11 — Anti-spam](Specs/X39.11-anti-spam.md) | building (built; awaiting hands-on check) |
| X39.12 | `0.28.0+X39.12` | Experiment | [X39.12 — Playtest Logger](Specs/X39.12-playtest-logger.md) | building (fix built: dead boards, tumbling critters; awaiting hands-on check) |
| X39.13 | `0.28.0+X39.13` | Experiment | [X39.13 — Health Readability](Specs/X39.13-health-readability.md) | building (built; awaiting hands-on check) |
| X39.14 | `0.28.0+X39.14` | Experiment | [X39.14 — Guard Readability](Specs/X39.14-guard-readability.md) | building (built; awaiting hands-on check) |
| X39.15 | `0.28.0+X39.15` | Experiment | [X39.15 — Grab Modes](Specs/X39.15-grab-modes.md) | building (pass 1 built: Snap readability; awaiting hands-on check) |
| X39.16 | `0.28.0+X39.16` | Experiment | [X39.16 — Charge Pose](Specs/X39.16-charge-pose.md) | building (built; awaiting hands-on check) |
| X39.17 | `0.28.0+X39.17` | Experiment | [X39.17 — Bootcamp Lobby](Specs/X39.17-bootcamp-lobby.md) | building (pass 2 built: interactions, instructors, dummies, railcart, data; awaiting hands-on check) |
| X39.17 (C9) | `0.28.0+X39.17` | Experiment | [C9 — Warm-up lobby](#c9--warm-up-lobby) | building in X39.17 |
| TBD (C10) | `0.28.0+X39.NN` | Experiment | [C10 — Block refills during its lockout](#c10--block-refills-during-its-lockout) | draft |

#### 2026-10-07 playtest candidates

C1–C9 come from the [2026-10-07 playtest](Playtests/2026-10-07.md). Each one is a hypothesis to test, not a decision.
- Each copies X39.07, so the 3D look stays. A rules-only candidate may copy X39.06 (2D) when that's quicker.
- A candidate gets its `X39.NN` ID when building starts.
- Values given here are starting points for its grilling session.
- Every candidate's playtest also checks the two new M1 open questions: readability at 4 players, and parrying against several attackers.

#### C1 — Stamina A

**Hypothesis.** Stamina feels fair when only defence spends it.
- Light, Heavy, Grab and Parry cost no stamina, and neither does a missed parry.
- Stamina is spent only while Block or Phase is held.
- It regenerates continuously, with no pause after spending, except while it's being held.
- Tickets: [x] grilling (2026-10-08, with C2–C4); [x] build in [X39.09](Specs/X39.09-guard-throws-podium.md); [ ] table playtest against X39.08.
- Grilling outcome: C1 and C2 became one guard meter shared by Block and Phase, with `guardRecharge` Continuous (C1, the default), Cooldown (C2) or X39.08. Raising the guard and a missed parry are free too; absorbing hits and cars still costs meter.

#### C2 — Stamina B

**Hypothesis.** A cooldown reads more simply than a meter.
- There is no stamina.
- Block and Phase each last a fixed duration, then go on cooldown.
- Attacks and parries are free.
- Tickets: [x] grilling (2026-10-08, with C1, C3, C4); [x] build in [X39.09](Specs/X39.09-guard-throws-podium.md); [ ] table playtest against C1.
- Grilling outcome: built as the guard meter's Cooldown mode: releasing after a hold longer than the parry window locks the guard for `guardCooldown` (3 s), then it is full; a parry tap starts none, and a break starts the same cooldown. The card shows a ring.

#### C3 — Damage and throw retune

**Hypothesis.** Lowering Heavy damage and making throws worth more spreads play across the verbs.
- Heavy damage comes down. Starting point: 50, which is 4 hits to kill at 200 HP.
- Throw damage goes up. Starting point: 60.
- Throws get their own force setting. Starting point: about 1.5× today's distance, about 375 u.
- A throw into a car or a building deals an impact bonus.
- Tickets: [x] grilling (2026-10-08, with C1, C2, C4); [x] build in [X39.09](Specs/X39.09-guard-throws-podium.md); [ ] table playtest against X39.08.
- Grilling outcome: Heavy 50 (Light stays 34), throws 60 at `throwForce` 3000 (about 375 u), and a 30 impact once per throw against walls, buildings, obstacles and cars, plus bowling into players (on). `damageTune` X39.08 switches it all back.

#### C4 — Median centre

**Hypothesis.** Fights read better when no cars run through the zone.
- A median holds the whole zone, which needs at least 180 u. The width stays exposed (`medianWidth`).
- Traffic still crosses the arena between the spawns and the zone.
- This reverses the 2026-10-04 decision "Avenue median: Removed" (`Roadmap.md`) for this experiment only.
- Tickets: [x] grilling (2026-10-08, with C1–C3); [x] build in [X39.09](Specs/X39.09-guard-throws-podium.md); [ ] table playtest against X39.08.
- Grilling outcome: a 200 u median dressed as the Mayor's podium (stage boards, carpet, a raised striped kerb, a lectern and flags in the out-of-bounds band), ending at tunnel columns that split each mouth into two bores; 3 lanes each way stay, pushed outward.

#### C5 — Block vs cars

**Hypothesis.** A shield that handles cars makes the defence worth its button and gives players a hiding spot.
- Players can move while blocking, slowed.
- An A/B setting decides what happens when a car meets the shield:
  - the car stops dead and holds up its lane until the block drops;
  - the car deflects the player sideways with no damage;
  - the car passes through the player;
  - the car is destroyed.
- Each car contact drains stamina.
- Phase gets the same protection, so the loadouts stay comparable.
- Tickets: [x] grilling (2026-10-08, with C6 and C7); [x] build in [X39.08](Specs/X39.08-shield-controls-taunt.md); [ ] table playtest.
- Grilling outcome: only **Destroy** was built, against None (X39.07). Stop, Deflect and Pass were not built. Parry no longer touches cars.

#### C6 — Simple controls

**Hypothesis.** Fewer buttons keep casual players in the game without flattening play.
- An A/B setting for the attack:
  - Light removed; Heavy is the only strike.
  - Light and Heavy on one button: tap for Light, hold for Heavy.
- Grab and Throw share one button: press to grab, press again to throw.
- Players can move while taunting.
- Tickets: [x] grilling (2026-10-08, with C5 and C7); [x] build in [X39.08](Specs/X39.08-shield-controls-taunt.md); [ ] table playtest with first-time players.
- Grilling outcome: Tap/Hold is the default, Heavy only the B option. Push while grabbing became a short grab dash.

#### C7 — Taunt reward

**Hypothesis.** A reward turns taunting into a risk-and-reward choice.
- An A/B setting for what a finished taunt grants:
  - a Push charge;
  - a burst of zone score;
  - stamina;
  - a short damage buff.
- Getting hit mid-taunt cancels the reward.
- Tickets: [x] grilling (2026-10-08, with C5 and C6); [x] build in [X39.08](Specs/X39.08-shield-controls-taunt.md); [ ] table playtest.
- Grilling outcome: a finished taunt grants stamina, a damage buff and a damage-taken reduction together, each tunable, behind a cooldown.

#### C8 — Indicator language

**Hypothesis.** Players read their state on the arena, without looking at the cards.
- HP, stamina and Push charges are shown on or around each critter.
- Not everything is a bar. Options to explore: body state, pips, rings, posture.
- The cards keep score, round pips and the crown.
- Tickets: [x] grilling with a preview sheet (2026-10-08); [x] build in [X39.10](Specs/X39.10-indicator-language.md); [ ] table playtest against X39.09 cards.
- Grilling outcome: no HUD cards at all. HP is body state, the guard is a floor arc, a megaphone pops when the taunt reward is ready again, score is flags with round-win stars at the town hall under a physical clock, and each player's portrait is a campaign billboard in the old card corner. Push charges are removed and Push is called Push/Dash. `hudStyle` and `pushLimit` switch back to X39.09.

#### C9 — Warm-up lobby

**Hypothesis.** A pressure-free warm-up teaches the controls better than round-1 bubbles.
- Character select becomes a small playable arena.
- Joined players move and use every verb on each other and on a training dummy, with button prompts, until everyone is ready.
- Tickets: [x] grilling with research and a layout sheet (2026-10-11); [x] build in [X39.17](Specs/X39.17-bootcamp-lobby.md); [ ] table playtest with first-time players.
- Grilling outcome: character select becomes a playable bootcamp for political candidates. Players join in place, choose at a Wardrobe and lockers, flip Traffic and Grab levers, warm up at stations taught by four instructors, and start by gathering on a ready stage.

#### C10 — Block refills during its lockout

From the X39.14 grilling session (2026-10-11), not the 2026-10-07 playtest.

**Hypothesis.** Block feels fair after a break when it comes back partly refilled, as Phase does.
- Today Block's meter stays at 0 through its 2 s break lockout, then refills over 3 s. So it is usable again at 0%, and a raise breaks again almost at once. Phase refills during its own lockout.
- Smash refills the shield to 50–75% after a break ([research](Research/2026-10-11-defensive-state-readability.md)).
- A rule change, so it was kept out of X39.14, which only changes readability.
- Tickets: [ ] grilling; [ ] build; [ ] table playtest against X39.14.

## Experiments

| ID | File | Owner | Based on | Tests | Status |
| --- | --- | --- | --- | --- | --- |
| X11.01 | `11-experiment-01-push-dash` | Ianis | I11 | Push lunge | Adopted → I12 |
| X11.02 | `11-experiment-02-wall-slide` | Ianis | X11.01 | Dashes slide along walls | Adopted → I12 |
| X11.03 | `11-experiment-03-max-push-lunge` | Ianis | X11.02 | Longer push lunge | Adopted → I12 |
| X11.04 | `11-experiment-04-one-per-prize-tier` | Ianis | X11.03 | One live prize per tier | Adopted → I12 |
| X16.01 | `16-experiment-01-pedestrian-fences` | Ianis | I16 | Pedestrian fences | Adopted → I17 |
| X31.01 | `31-experiment-01-open-plaza` | Ianis | I31 | Remove water, boats, bollards | Adopted → I32 |
| X33.01 | `33-experiment-01-king-of-the-hill` | Ianis | I33 | Zone mode with grab/throw | Adopted → I34 |
| X36.01 | `36-experiment-01-directional-block` | Ivan | I36 | Block as a facing arc; flanking | **Rejected**: see notes |
| X36.I01 | `36-experiment-ianis-01` | Ianis | I36 | Horizontal avenue; corner streets removed | Adopted → I37 |
| X36.I02 | `36-experiment-ianis-02-compact-plaza` | Ianis | X36.I01 | Compact plaza (`roadScale`, `arenaWidth`) | **Parked**: revisit at M3 Arenas |
| X36.I03 | `36-experiment-ianis-03-3d` | Ianis | X36.I01 | WebGL 3D avenue | **Parked**: Unity open question (camera) |
| X36.I04 | `36-experiment-ianis-04-death-feedback` | Ianis | X36.I01 | Death and respawn effects | Adopted → I37 |
| X36.I05 | `36-experiment-ianis-05-character-art` | Ianis | X36.I04 | Character portraits | Adopted → I37 |
| X36.I06 | `36-experiment-ianis-06-median` | Ianis | X36.I05 | Safe median on the avenue | Adopted → I37; see notes |
| X36.I07 | `36-experiment-ianis-07-frog-scale` | Ianis | X36.I06 | `worldZoom` frog scale | Adopted → I37 |
| X36.I08 | `36-experiment-ianis-08-parry` | Ianis | X36.I07 | Parry window; round time limit and overtime | Adopted → I37 |
| X36.I09 | *(renamed to `37-integration`)* | Ianis | X36.I08 | Charged Push with 2 charges | Adopted → became I37 |
| X36.I10 | `36-experiment-ianis-10-3d-charged-push` | Ianis | X36.I03 + X36.I09 | 3D with charged Push | **Parked**: Unity open question (camera) |
| X37.01 | `37-experiment-01-phasing` | Ianis | I37 | Phase as a toggle; replaces Block, Parry, Dash | **Rejected**: hold version preferred |
| X37.02 | `37-experiment-02-hold-phase` | Ianis | X37.01 | Phase held, with trigger hysteresis | Adopted → I38 (via X37.05) |
| X37.03 | `37-experiment-03-character-avatars` | Ianis | I37 | Upright animal avatars (presentation) | Adopted → I38 |
| X37.04 | `37-experiment-04-player-size` | Ianis | X37.03 | `playerSize` scales the hitbox | Adopted → I38 (size 2) |
| X37.05 | `37-experiment-05-ability-loadout` | Ianis | X37.02 + X37.04 | Per-player loadout: Block+Parry or Phase | Adopted → I38 |
| X37.06 | `37-experiment-06-car-parry` | Ianis | X37.05 | Parry destroys vehicles | Adopted → I38 (base) |
| X38.01 | `38-experiment-01-mash-friendly-defence` | Ianis | I38 | Mash-tolerant parry, phase safe exit and entry minimum, defence cues ([spec](Specs/shipped/X38.01-mash-friendly-defence.md)) | Adopted → I39 |
| X38.02 | `38-experiment-02-character-select` | Ianis | X38.01 | Vector portraits matching the avatars, character pick, ready plus hold-to-start lobby ([spec](Specs/shipped/X38.02-character-select.md)) | Adopted → I39 |
| X38.03 | `38-experiment-03-zone-reskin` | Ianis | X38.02 | Grim S.T.A.L.K.E.R.-style Zone reskin (mutants and a BTR as traffic, Cordon look) with level-2 violence, identical rules ([spec](Specs/shipped/X38.03-zone-reskin.md)) | **Rejected**: Zone theme won't return; kept as a learning detour on vibe-coding limits and future depth |
| X38.04 | `38-experiment-04-zone-3d` | Ianis | X38.03 (renderer from X36.I10) | The Zone reskin in a hand-written WebGL2 3D view, rules identical; `renderMode` 2D restores X38.03's look ([spec](Specs/shipped/X38.04-zone-3d.md)) | **Rejected**: Zone theme won't return; kept as a learning detour on vibe-coding limits and future depth |
| X38.05 | `38-experiment-05-zone-slice` | Ianis | X38.04 | X38.04 polished into a finished slice in five passes (flow, onboarding, feel, audio, visuals), rules identical, with a vibecoding log ([spec](Specs/shipped/X38.05-zone-slice.md)) | **Rejected**: Zone theme won't return; kept as a learning detour on vibe-coding limits and future depth |
| X38.06 | `38-experiment-06-melee-health` | Ianis | X38.02 | Light and Heavy strikes, a grapple with throw, mash break and counter, a 100 HP health pool, shared stamina, and weight- and speed-scaled car damage ([spec](Specs/shipped/X38.06-melee-health.md)) | Adopted → I39 |
| X38.07 | `38-experiment-07-slapstick-gore` | Ianis | X38.06 | Cute-gore slapstick restyle: chibi critters, ragdolls and cause-based dismemberment, throwable parts, a pastel storybook town, moral cards ([spec](Specs/shipped/X38.07-slapstick-gore.md)) | Adopted → I39 |
| X38.08 | `38-experiment-08-onboarding-polish` | Ianis | X38.07 | Key Bindings page, a per-player first-round tutorial, a cleaner character select with a start circle and a Controls overlay, comic death bursts instead of the HUD caption, a Boomerang Fu-style main menu, music at 15%; rules identical ([spec](Specs/shipped/X38.08-onboarding-polish.md)) | Adopted → I39 |
| X38.09 | `38-experiment-09-match-polish` | Ianis | X38.08 | Cat ear fix, smaller neutral comic bursts under players and traffic, a crown for the last round's winner (a throwable part on death), the town drawn past the arena with dashed invisible walls and traffic beyond them, paved park plazas, smaller HUD cards, Boomerang Fu-style round tally, match awards and pause; rules identical ([spec](Specs/shipped/X38.09-match-polish.md)) | Adopted → I39 (via X38.10) |
| X38.10 | `38-experiment-10-tunnels-and-hud` | Ianis | X38.09 | Raised paved decks over side tunnels the traffic comes out of, only flat decor beyond the fences, tall player cards in side gutters, a new match clock, a crown-on-cushion tally centrepiece and a cream Audio panel; rules identical ([spec](Specs/shipped/X38.10-tunnels-and-hud.md)) | Adopted → I39 |
| X38.11 | `38-experiment-11-readable-bounds` | Ianis | X38.10 | Soft side edges with a 3 s out-of-bounds death (accelerating blink, countdown, ring-out credit, close calls) or an A/B kerb wall, building rows instead of the plaza fences, everything outside play dimmed, Bounds settings and four awards ([spec](Specs/shipped/X38.11-readable-bounds.md)) | Adopted → I39 |
| X39.01 | `39-experiment-01-combat-focus` | Ianis | I39 | Instant resume, doubled health and damage, per-type vehicle speed and damage with slow-lane trucks, authored traffic waves (rush, lull, warning, escalating patterns), and a short car-hit stagger with traffic grace, plus Waves stats and four awards ([spec](Specs/shipped/X39.01-combat-focus.md)) | Open |
| X39.02 | `39-experiment-02-traffic-modes` | Ianis | X39.01 | Four traffic modes switched in the lobby by a ready player's Light or in Settings: Classic (I39's lanes, damage and throw), Steady (X39.01 steady lanes), Waves (X39.01) and Random (waves with no escalation) ([spec](Specs/shipped/X39.02-traffic-modes.md)) | Open |
| X39.03 | `39-experiment-03-performance` | Ianis | X39.02 | Same rules and High look at a fraction of the frame cost: arena canvas at on-screen size, backdrop repainted only on change, vehicle and comic sprites, pause freeze, interpolation above 80 Hz; Quality Auto/High/Low, a low-latency canvas option, an F2 performance overlay and a `performance` block in the results JSON ([spec](Specs/shipped/X39.03-performance.md)) | Open |
| X39.04 | `39-experiment-04-3d` | Ianis | X39.03 (renderer core from X38.05) | The game in a hand-written WebGL2 3D view with rules identical: a Happy Tree Friends look (cel shading, outlines in each part's darker shade, lilac shadows, critters whose body is their slot colour) under a fixed Boomerang Fu-style camera, built in six passes; `renderMode` 2D restores X39.03 ([spec](Specs/X39.04-3d.md)) | Open |
| X39.05 | `39-experiment-05-trash-talk` | Ianis | X39.04 | Rude taunts on the D-pad (bleeped swears, mosaic middle finger, `tauntLevel`), flying parts that deal damage and shatter (the crown survives 3 hits), a Smash-style shield centred on the body, longer and wider strikes, and an Election Day framing that makes the zone the Mayor's Seal ([spec](Specs/X39.05-trash-talk.md)) | Open |
| X39.06 | `39-experiment-06-2d-trash-talk` | Ianis | X39.05 | X39.05's rules and settings in 2D with the 3D renderer removed, and its 3D-only extras redrawn in the storybook 2D style: taunt poses with finger and mosaic, the Smash shield, an overhead or club carry pose, tail and ear springs, name tags with a threat badge, the winner's cheer, cartoon-cloud bursts and gore bouncing off building fronts ([spec](Specs/X39.06-2d-trash-talk.md)) | Open |
| X39.07 | `39-experiment-07-critter-redesign` | Ianis | X39.05 | Each critter gets its own silhouette, signature feature, face-to-belly marking and appendages at the redesigned penguin's level: a mouse, a tabby with a white ruff and paws, a squat toad; per-species taunt arm spread and tongues from an open mouth; presentation only, 3D only ([spec](Specs/X39.07-critter-redesign.md)) | Open |
| X39.08 | `39-experiment-08-shield-controls-taunt` | Ianis | X39.07 | Candidates C5–C7 together: a moving shield that destroys cars for stamina (parry no longer touches cars), tap/hold attacks on one button, Grab presses twice to throw and Push while grabbing dashes, moving taunts, and a finished taunt makes the player pumped (stamina, damage buff, damage reduction); 3D only ([spec](Specs/X39.08-shield-controls-taunt.md)) | Open |
| X39.09 | `39-experiment-09-guard-throws-podium` | Ianis | X39.08 | Candidates C1–C4 together: one guard meter for Block and Phase that only defence spends, refilling Continuously (C1) or after a Cooldown (C2); Heavy 50, harder and longer throws with an impact bonus and bowling (C3); and a 200 u median dressed as the Mayor's podium that holds the whole zone, with tunnel columns (C4); each with a one-tap X39.08 value; 3D only ([spec](Specs/X39.09-guard-throws-podium.md)) | Open |
| X39.10 | `39-experiment-10-indicator-language` | Ianis | X39.09 | Candidate C8: no HUD cards; HP as body state, a floor guard arc, a taunt-refreshed pop, the vote % and a win lamp per round on each billboard (pass 9, replacing score flags), a physical clock at the town hall, rush lights, a striped contested Seal, and a campaign billboard on a pole per player in the old card corners; Push charges removed (Push/Dash limited by its animation); each with a one-tap X39.09 value; 3D only ([spec](Specs/X39.10-indicator-language.md)) | Open |
| X39.11 | `39-experiment-11-anti-spam` | Ianis | X39.10 | Mash fixes: a missed parry tap costs stamina in every guard mode (`parryWhiffScope`), and under `pushLimit` Animation a Push/Dash waits 0.4 s from firing (`pushCooldown`); each with a one-tap X39.10 value; 3D only ([spec](Specs/X39.11-anti-spam.md)) | Open |
| X39.12 | `39-experiment-12-playtest-logger` | Ianis | X39.11 | Playtest logger: a session log of events, inputs, 10 Hz snapshots, F7–F9 and L3 + R3 markers and post-match player ratings, auto-saved per match and exported as one session file; rules identical ([spec](Specs/X39.12-playtest-logger.md)) | Open |
| X39.14 | `39-experiment-14-guard-readability` | Ianis | X39.13 | Guard at a glance: a meter icon over the head (a shield or a ghost; grey while it can't be used, cracked while Block can't take a push), Broken (dazed under pale stars) and Exhausted (pale, sweat, wisps) looks, a gold Ready pop once the guard can take a push again, and a Full sparkle; a `guardCue` A/B against X39.13's floor arc; `punishesLanded` and `crackedRaises` stats; rules identical ([spec](Specs/X39.14-guard-readability.md)) | Open |
| X39.15 | `39-experiment-15-grab-modes` | Ianis | X39.14 | Grab modes switched in the lobby by a ready player's Grab or in Settings: Snap (default; a grab throws by itself after a 0.25 s windup aimed with the stick, both untouchable, a 0.1 s live window, clashes, 1 s grab immunity from landing), Current (X39.14) and None (parts and the crown only); a Guard-breaker only option; bowling off by default; a floor throw arrow and a throw trail; `grabMisses`, `grabRefused`, `grabClashes`, `timesThrown` and `timeHeldOrThrown` stats ([spec](Specs/X39.15-grab-modes.md)) | Open |
| X39.16 | `39-experiment-16-charge-pose` | Ianis | X39.15 | Charge read from the body: the charge ring off by default (it sat under the HP ring), a stronger charge pose (`chargePoseScale` 1.5×) and a white body flash at full; Push/Dash charges in steps (tap 0.35, mid 0.65 at 0.35 s, full at 0.8 s; `pushChargeSteps`, smooth curve one tap away); an optional max hold (`pushMaxHold`, off) that fires or decays to tap; `pushesTap`/`pushesMid`/`pushesFull` and max-hold stats; rules otherwise identical ([spec](Specs/X39.16-charge-pose.md)) | Open |
| X39.17 | `39-experiment-17-bootcamp-lobby` | Ianis | X39.16 | Candidate C9: a playable bootcamp lobby replaces character select. Players join in place from a recruitment bus and gather on a ready stage to start. A Wardrobe, lockers and physical Traffic and Grab levers replace the card picks. Stations (push lane, sparring, throw range, crossing drill, Mini Seal) have four scripted instructors who give one tip at a time. The election text is on a plaque, and the controls are on an HQ screen ([spec](Specs/X39.17-bootcamp-lobby.md)) | Open |
| X39.13 | `39-experiment-13-health-readability` | Ianis | X39.12 | Health at a glance: injury tiers at 90/60/30%, the body darkening and drooping with every lost point, and an `hpCue` A/B (Body only / Floor HP ring (default) / Health bar); the low-HP threshold follows tier 3; rules identical ([spec](Specs/X39.13-health-readability.md)) | Open |

### Experiment notes

**X39.17.** Agreed in a grilling session on 2026-10-11 from candidate C9, with [research](Research/2026-10-11-warm-up-lobbies-in-party-games.md) on playable lobbies in party games and an in-chat layout sheet. Built from X39.16 in two passes: pass 1 is the parade ground's layout, collision and look, checked on the game's own screenshots before pass 2 adds the stations' behaviour, the instructors, the choices and the data. It is adopted once a table session with first-time players finds and uses every verb in the lobby without being told, and plays a cleaner first match than under X39.16 with round-1 bubbles on. Deviations for this experiment only: GDD §17's no-bots rule allows the instructors and Straw Candidates as scripted, non-AI training props; GDD §12's join screen, character select, ready and hold-to-start, Tips overlay and per-player tutorial toggle are replaced by the lobby; and AGENTS.md's simple join screen gives way to joining inside the lobby. Pass 1 (2026-10-11) builds the lobby in the match's own world and camera: the town hall row as the barracks with CANDIDATE and BOOTCAMP banners, one eastbound drill lane between tunnel portals, fences, the bus and pads, the Wardrobe, the HQ desk, the sparring pit, the push lane, the throw range, the plaque, the ready stage, the levers, the lockers and the Mini Seal. Players join by pressing in place. With 2+ joined and all on the ready stage, POLLS OPEN IN 3 starts the match. Back to Bootcamp returns here. The designer rejected pass 1's town-square look on review. A second grilling (2026-10-11) moved the lobby to an army camp in a forest clearing out of town. The map went through four in-chat versions to plan v4, which is now built as a grey blockout in the game's camera for approval before any art. See the [spec](Specs/X39.17-bootcamp-lobby.md).

**X39.16.** Agreed in a grilling session on 2026-10-11 from the designer's report that the Push/Dash charge ring overlaps the HP ring (r+13 vs r+14, same colour, HP drawn on top). The session used [research](Research/2026-10-11-one-button-dash-push-in-party-brawlers.md) on one-button dash and shove in brawlers and party games. Built the same day from X39.15; both are settled at the same playtest. The critter's existing charge pose becomes the cue: stronger, with a white flash at full, and the ring is off. Charging moves in three steps so a half hold is predictable. The tap hop is unchanged, so it still works as a sidestep. It is adopted once a table session shows players can read an opponent's charge without the ring and choose mid on purpose. Smooth wins if steps feel clunky. Deviations: none against LOCKED rules; GDD §4 and §13's charge ring and log curve (PROTOTYPE DEFAULT) are off by default. See the [spec](Specs/X39.16-charge-pose.md).

**X39.15.** Agreed in a grilling session on 2026-10-11 from the designer's report that grabbing and throwing players disrupts the flow and is hard to use when four players attack each other: victims are held out of play, third players get free hits, nobody can tell who is doing what, and grabs miss at random in a crowd. The session used [research](Research/2026-10-11-grab-and-throw-in-party-brawlers.md) on how brawlers and party games handle grabs. Built the same day from X39.14. It is adopted once a 4-player table session plays a match under each `grabMode` and players prefer Snap to Current without being asked which they prefer, with `timeHeldOrThrown` clearly lower under Snap. None wins if nobody misses grabbing critters. Deviations for this experiment only:
- GDD §5 Grapple under Snap: no hold, drag, mash-out or default counter, a self-firing aimed throw, and windup invulnerability.
- None: no grapple at all.
- Guard-breaker only: a grab works only on a guarding, Broken, Exhausted or stunned critter.
- GDD §4: hitting a Snap pair no longer frees the victim.
- C3: bowling defaults to off, which changes Current too. Turn it on for a strict X39.14 comparison.

The lobby's Grab chip sits beside Controls, because next to the Traffic chip it squeezed the options line.

Pass 1 (2026-10-11, from a grilling session on the designer's screenshot, checked by sim steps and a magnified frame) makes Snap readable:
- **Timing:** Snap gets its own 0.2 s start-up (`snapStartup`), so a quick hit can stop it; Current and None keep 0.12 s. The windup is 0.4 s, up from 0.25 s.
- **Connect:** a GRAB! stamp with a 0.06 s hit-stop.
- **Cues:** X39.14's overhead grab rings and the floor countdown ring are gone under Snap. The throw arrow is its one grab cue.
- **Counter:** stays off; hitting the grabber first is the answer.

See the [spec](Specs/X39.15-grab-modes.md).

**X39.14.** Agreed in a grilling session on 2026-10-11 from the designer's report that players can't tell when Block is ready again or fully recovered, with [research](Research/2026-10-11-defensive-state-readability.md) on defensive-state readability and an in-chat preview sheet. Built the same day from X39.13, with identical rules. It is adopted once one table session plays a match under each `guardCue` and players can say, unprompted, when their guard is usable again and when it's full, with more `punishesLanded` per Broken/Exhausted event under X39.14. Deviations for this experiment only: the guard leaves the floor for an icon over the head (the arc survives as `guardCue` X39.13), and the pale Broken stars are as big as the gold stun stars rather than smaller, because smaller ones were unreadable at the play camera. Block refilling during its lockout is logged as candidate [C10](#c10--block-refills-during-its-lockout). See the [spec](Specs/X39.14-guard-readability.md).

**X39.13.** Agreed in a grilling session on 2026-10-10 from the designer's report that about 60–70% of the damage caused no visible change and that players found health hard to judge. Built the same day from X39.12 after its fix, with identical rules. It is adopted once one table session compares the `hpCue` values and players can tell, without the cards, which critter is close to a KO. Deviations for this experiment only: an HP cue joins C8's body-only HP, defaulting to a floor HP ring; the damage-look tiers and the low-HP threshold move to 90/60/30%; and the ring sits outside the guard arc and drains from the bottom, agreed late in the session once a ring on the disc's rim proved hidden under the critters. See the [spec](Specs/X39.13-health-readability.md).

**X39.12.** Agreed in a grilling session on 2026-10-10, after the 2026-10-07 playtest saved no results. Built the same day from X39.11, with identical rules. It is adopted once one real table session gives a session file that a playtest note can be written from, with no noticeable frame drops at 4 players. No deviations. Fix (2026-10-10, from a grilling session on the designer's screenshots): a dead player's billboard no longer tips; its tape reads WE ARE N% THERE! with N% in the slot colour (BACK SOON! at 0%) and the top-row % hides while dead; rolled critters (the menu tumblers, the BONK pedestrian, preview spins) render unclipped. See the [spec](Specs/X39.12-playtest-logger.md).

**X39.11.** Agreed in a grilling session on 2026-10-10 from the designer's report that players spam parry by mashing Block and spam Push/Dash by mashing it. Built the same day from X39.10 pass 15. It stays Open until a table playtest against X39.10, flipping `parryWhiffScope` and `pushCooldown` between matches. Deviations for this experiment only: missed parries cost stamina again in every guard mode (reversing X39.09 for missed taps only; raising stays free); under Animation a push waits 0.4 s from firing. See the [spec](Specs/X39.11-anti-spam.md).

**X39.10.** Agreed in a grilling session on 2026-10-08 from candidate C8, with an in-chat preview sheet. It stays Open until a table playtest against X39.09 cards at 4 players, flipping `hudStyle` and `pushLimit` between matches. Deviations for this experiment only: no HUD cards (the C8 entry had kept score, round pips and the crown on them); no Push charges; Push is called Push/Dash in player-facing text. Pass 2 (2026-10-08, from a grilling session on the first look) removes the floor arrow and parry diamond in On-critter mode, turns the billboards in, moves the traffic lights to the crossings, removes the lamps, makes the north row one town hall, and flies the score flags from pavement flagpoles on brick columns where the north trees stood. Pass 3 (2026-10-08, from a grilling session, look approved on the game's own screenshots) rebuilds the town hall as a two-storey storybook civic building: a centre block with a portico under a clock tower carrying the match clock (a frog crest under the X39.09 cards), link wings, end pavilions and garden fences, under slate-teal roofs; art only. Pass 4 (2026-10-08, from a grilling session, checked on the game's own 1920×1080 screenshots) moves the tunnel mouths 180 u out to the sides of a 16:9 window and runs the avenue, a grass median past each podium end, both plazas, the south row and the town hall's gardens out to them; the new strip is walkable out-of-bounds apron, so the safe area is unchanged, though vehicles show about 0.5–0.9 s sooner. Pass 4 deviations: the podium's lecterns and flags are removed, and the mouth position is a fixed value with no X39.09 toggle. The north billboards' placement is left to a separate pass. Pass 5 (2026-10-08, from a grilling session on three real tunnel photos, checked on the game's own screenshots) rebuilds the tunnel mouths as Queensway-style twin bores: a concrete headwall and parapet with a green railing and the bunting, navy and cream clearance bars, a concrete centre pier with the VOTE! poster, a lawn over every deck top with beds along the coping, and tiled, lamp-lit bores; art only. Pass 5 deviations: one rush lamp per lane on the headwalls, lit like the crossings' traffic lights under either HUD, which replaces the mouth outline and reverses pass 2's removal of the tunnel-mouth lights; and the side decks stand 116 u (was 84) so the bores clear the trucks. Pass 6 (2026-10-08, from a grilling session on a real billboard photo) rebuilds the campaign billboards as wide faces (2.2:1) on slate-teal monopoles with a slatted skirt, a catwalk with bunting and lamps: the critter's bust, its name, one slogan and a P tag on cream. The north boards rise from the north plaza's outer flag columns, which settles their placement; the score flags move to each player's spawn quarter, with two new south flagpoles in place of the south plaza's central trees. Pass 6 deviations: the score flags fly at a fixed height and fill with the slot colour from the pole instead of rising, because a south flag has about 10 u to rise before it covers the near lane; and the north boards come out at about 65% of the agreed 300×136 px at 1280×720, the most that fits between the critters' heads and the window's top. Pass 7 (2026-10-08, from a grilling session, checked on the game's own screenshots) rebuilds the south row as a storybook roofscape: tiled side gables in terracotta, warm grey and fish-scale slate-teal, front gables and stepped ridges, hipped ends, dormers and chimneys under one cream cornice. The eave stays under 0.7 u, and each south billboard's pole stands on an A-frame saddle on a house's ridge, next to a flat roof terrace; the boards are not moved; art only. Pass 8 (2026-10-08, from a grilling session on three reference photos, checked on the game's own screenshots) replaces the traffic lights with one central crossing per carriageway on the portico–Seal axis, a Hong Kong-style pedestrian signal about four critters tall on the approach side of each (a camera-facing walk/stop head at the top beside an unlit side-on vehicle head, a push-button box) and a navy crossing sign about three critters tall on the other side, so each spawn quarter gets one piece, the south pair fading while traffic or a critter passes behind them: the green walking figure at rest, the red standing figure blinking through the warning and steady through the rush. Pass 8 deviations: the kerb pieces are solid r 7 (was 5); pass 2's vehicle-style rush lights and median signals are replaced; pass 5's tunnel rush lamps and the bore lamps are removed; and the crossings move from the spawn lines to the centre line. Pass 9 (2026-10-08, from two grilling sessions, checked on the game's own screenshots) removes the score flags and their poles and puts X39.09's trees back on those four spots. Each billboard now shows its player's vote % in the face's top row beside the P tag: a whole number that bumps at each milestone and stays in colour while the player is dead. Its catwalk carries a lamp per round needed, lit in the slot colour for each round won, with a flash and sparks on the win. A first attempt with spawn stages, rim fills and lecterns was rejected on screenshots and removed; the spawn pads are X39.09's. Pass 9 deviations: the flags' removal reverses pass 2's and pass 6's flagpoles; the restored trees follow the Solid setting as in X39.09; the lamps no longer go out on death; the name and slogan are about 15% smaller. Pass 10 (2026-10-10, from a grilling session, checked on the game's own screenshots) rebuilds the street furniture as one authored layout: per quarter a tree on a knee-high stone planter between the centre crossing and the spawn, and a kerb flower bed and a bench backed against the building row between the spawn and the open end, all clear of the spawn rings and outside the billboards' screen areas, with flat paving, a drain and leaves in the open ends. Each class has one height band (ankle-high bed, waist-high bench, tall tree), each base drawn on its collision, and tree canopies fade while something is behind them. Pass 10 deviations: `obstacleDensity` is removed with no one-tap X39.09 value; the café, bin, kerb hedges and pass 9's south outer trees are gone. Pass 11 (2026-10-10, from a grilling session, checked on the game's own screenshots at 1280×720, 1920×1080 and 2560×1080) makes the land behind and beside the town hall coherent from 16:9 to 21:9. The town is at street level. The hall's grounds run the whole width behind the fence: a parterre with a fountain beside each pavilion, a park with a winding path, benches and flower beds toward the edges, and a tree belt whose crowns line the window's top edge. Past each mouth line the avenue eases down about 116 u over 380 u into a cream-stone cutting with balustrades and a portal carrying a town crest over each bore. Each pavement is gated with a balustrade at the mouth line, a no-pedestrians sign on the corner pier, and a hatched band across each carriageway. The fence and the south row run on to the window's edge, and all scenery past the mouth lines shares one mild dim; art only. Pass 11 deviations: pass 4 and 5's raised decks and the garden step are replaced (2D unchanged); pass 5's headwall and railing are restyled in stone and the VOTE! poster is removed; at 21:9, vehicles show on the ramp a little before the mouth line, with the timing unchanged; the stop on the road is marked but has no barrier. Pass 12 (2026-10-10, from a grilling session on reference photos, checked on the game's own screenshots) rebuilds the three vehicles as storybook die-cast toys inside their hitboxes: a Checker Marathon taxi in warm yellow with a checker beltline and a small roof lamp, a Mister Froggee step-van ice-cream truck in cream over an orange band with a serving window, lettering, a frog-faced cone mascot and a soft-serve cone on the roof, and a toy GT40 in mint with a coral stripe and numbered roundels. Each has wheel arches, a contact shadow, turning hubs and a small body bob; art only, 3D only. Pass 12 deviations: the ice-cream truck's X39.03 cab and trailer are replaced by the step-van; the Tips icons stay 2D and still show the old vehicles. Pass 13 (2026-10-10, from a grilling session with an approved preview sheet, checked on the game's own screenshots) gives every floor layer one palette: a slate road, cream-white markings, one stone family shared with the hall, and two greens. The green slab lawn of the plazas becomes paving (pavement slabs, a header course and two courses of flagstones), with per-stone painted shading, world-anchored patterns that run on past the mouth lines without seams, flush beds and tree grates on the grid, one lawn for every grass surface, and one dim past the mouth lines; art only. Pass 13 deviations: the I39 violet road and green plazas are re-keyed at the designer's request; pass 10's flagstone band and pass 4's oval beds are removed. Pass 14 (2026-10-10, from the same grilling session) turns the podium from stage decking into a stone civic island: flagstones in a border course, plain stone kerbs with the navy and cream stripes only on the end caps, and a raised sandstone dais round the inlaid Seal. The dais follows the zone radius, capped at the island and set inside the zone ring so ownership always shows, and short navy runners lead in on the axis; art only, physics flat. Pass 14 deviations: X39.09's stage boards, carpet and striped side kerbs are replaced, and with a median the Seal fills the dais's inside instead of the whole zone. Pass 14 fix (2026-10-10, from a grilling session on the designer's screenshot): in 3D the zone ring is a band of geometry that follows the ground and climbs the island's kerbs, painted each frame by the same ring code, so the kerbs no longer hide its top and bottom arcs. Pass 14 fix 2 (2026-10-10, from a grilling session) makes the dais flat: a border of curved stones in the island's own tone around the Seal, with the navy runners laid across it to the Seal's rim. Pass 15 (2026-10-10, from a grilling session on the designer's screenshot, checked on the game's own screenshots at 1280×720, 1920×1080 and 2560×1080) fixes two visual bugs. Vehicles no longer appear and vanish on pass 11's open ramps: each route runs on into the bores, so vehicles start and end deep in the dark tunnels, with the timing at the mouths unchanged (the wave cycle is planned a few seconds ahead, and the players see its phases at the real time). The billboards' rounded frames become square-cornered, so the face's corners no longer stick out past them. Art only; pass 15 has no deviations. Its Push/Dash question got a provisional no on 2026-10-10 (mashing fires about 5 pushes a second, twice walking speed); X39.11 tests a 0.4 s cooldown. See the [spec](Specs/X39.10-indicator-language.md).

**X39.09.** Agreed in a grilling session on 2026-10-08 from candidates C1–C4 and built the same day. It stays Open until a table playtest against X39.08, flipping `guardRecharge`, `damageTune` and the podium width between matches. Deviations for this experiment only: attacks, grabs and parries cost no stamina (outside the X39.08 guard mode); Block and Phase share one guard meter; the avenue has a median again, as the Mayor's podium, reversing the 2026-10-04 decision "Avenue median: Removed". See the [spec](Specs/X39.09-guard-throws-podium.md).

**X39.08.** Agreed in a grilling session on 2026-10-08 from candidates C5, C6 and C7, the pumped look approved on a preview sheet from the game's own renderer, and built the same day. It stays Open until a table playtest against X39.07. Deviations for this experiment only: parry no longer touches cars; Push while grabbing is a grab dash, not a throw; taunts grant rewards; the 2D gameplay renderer is removed. See the [spec](Specs/X39.08-shield-controls-taunt.md).
- Pass 1 fix (2026-10-08): a taunter faces the nearest living rival every step (the bum taunt turns its rump to them), switching only to a rival under 80% of the current one's distance; with none alive the facing holds.

**X39.07.** Built on 2026-10-07 from grilling sessions, with every critter approved on preview sheets rendered by the game's own 3D renderer. It stays Open until a table playtest against X39.05. Deviations for this experiment only:
- X39.05's deviations carry over, including its pass 1 fixes.
- Presentation only, with rules identical. 3D only: the 2D look keeps X39.05's critters.
- Pass 1 fixes (2026-10-07): the cat's paw beans and the frog's finger dots point along the forearm, so they sit low on a hanging paw (idle, walk, stun) and high on a raised one; the pad still faces forward.
- Table playtest (2026-10-07) with outside players, on its own rather than against X39.05: rubric 2.6, which fails the gate ([log](Playtests/2026-10-07.md)). Its feedback became candidates C1–C9 under Planned, plus a pass 2 crown fix.
- Pass 2 fix (2026-10-08): the worn 3D crown sits on its own head-frame seat (`CROWN_SEAT3D`), so it's no longer buried in the sunk toad head; it now rests across the eye domes. The mouse and cat crowns, which floated slightly, now sit flush. `CR_TOP`, and with it the shield, cues and overlays, is unchanged.

**X39.06.** Built on 2026-10-07 from a grilling session, in one pass before a designer first look. It stays Open until a table playtest, which can compare it with X39.05 in 3D. Deviations for this experiment only:
- X39.05's deviations carry over, except the view: this build is 2D only, as AGENTS.md asks.
- Gore bounces off the building fronts and deck walls in 2D; X39.04 did this in 3D only.
- Comic bursts are X39.04's cartoon clouds instead of X39.03's halftone star.
- The 3D view settings and the Camera tab are gone. Imported X39.04 and X39.05 files list those keys as ignored.

**X39.05.** Built on 2026-10-07 from a grilling session. It stays Open until a table playtest of full matches. Deviations for this experiment only:
- X39.04's deviations carry over.
- GDD §13: flying parts deal damage instead of a no-damage bonk.
- GDD §5: Light, Heavy and Grab reach grow and their arcs widen. Timings are unchanged.
- GDD §11: a new Taunt action on the D-pad and a keyboard key.
- The zone, its pill, the tutorial goal, the win lines and the morals are reworded as an election. Scoring is unchanged.
- New art is made for 3D only. The 2D renderer keeps X39.04's look.
- Pass 1 fixes (2026-10-07): gamepad audio unlock, taunt arms that clear every head and body, and a redesigned penguin (egg body, rockhopper crests, a beak that does its expressions and tongue). The rat, cat and frog follow in X39.07.

**X39.04.** Built from a grilling session on 2026-10-06, in six passes with a designer first look after each; pass 1 (renderer, arena, critters, vehicles) landed the same day. It stays Open until a table playtest against the in-build 2D toggle. Deviations for this experiment only:
- X39.03's deviations carry over. Rules are identical.
- GDD v0.2's 2D View lock, its "No 3D" scope line and AGENTS.md's "2D for now" are relaxed for the view. The simulation stays 2D and the view stays one fixed, shared camera during play.
- The camera may move outside play (precedent X38.05).
- AGENTS.md "preserve City styling": the storybook town is restyled after Happy Tree Friends, with identical layout and collision. No Happy Tree Friends characters are copied.
- Pass 5 fixes (2026-10-06): each species keeps X39.03's own face and markings instead of the spec's first shared Happy Tree Friends anatomy, so the cat and frog no longer read as mice.
- One rule change, at the designer's request: picking up a part, an eyeball or the crown restarts its lifetime (`partPickRefresh`, on by default; off restores X39.03's rule).
- Pass 6 fixes (2026-10-06): `comicScale` defaults to 1.3×, in both renderers, so 2D at default sizes comics 1.3× X39.03's; 1× restores it.

**X39.03.** Built on 2026-10-06 from a grilling session, after X39.02 lagged on the second designer's PC. That PC was driving a 30 Hz TV over HDMI, which caps the frame rate and adds latency that no code change removes. The build stays Open until it is played on that setup and on a main monitor with the F2 overlay. Deviations for this experiment only:
- X39.02's deviations carry over. Rules are identical.
- The pause menu shows a frozen game picture instead of a moving one.
- Quality is a rendering layer that never rewrites the designer's settings. Low halves particles, drops, decals and remains at runtime and drops the block bubble's glow.
- Two items from the agreed plan were not done, with reasons in the spec: baking gore decals into a layer, and Low turning comic halftones off.

**X39.02.** Built on 2026-10-06 from a grilling session, to compare traffic patterns back to back in one build. It stays Open until a table playtest of full matches in each mode. Deviations for this experiment only:
- X39.01's deviations carry over.
- Classic mode restores I39's traffic rules inside an X39.01 build: lane speeds, trucks in either avenue lane, weight × speed damage and the 45° throw, with no stagger or grace. Its defaults (`carDamage` 80, `carHitForce` 10) keep I39's hits to KO and throw distances at 200 hp.
- Random mode keeps the wave cycle but draws every pattern evenly, with no escalation and no hard-only overtime.
- The lobby: a ready player's Light cycles the shared traffic mode instead of playing the locked beep.

**X39.01.** Built on 2026-10-06 from the designers' notes after the I39 playtest. It stays Open until a table playtest of full matches. Deviations for this experiment only:
- I39's accepted baseline deviations carry over.
- GDD controls: resuming is instant (`resumeDelay` 0) instead of a 3 s countdown.
- GDD flow: with waves on, no traffic runs during the countdown.
- GDD Traffic (PROTOTYPE DEFAULT): waves of authored patterns replace steady lanes. Speed and damage are set per vehicle type, and trucks keep to the outer lane.
- X38.06: flat car damage replaces the weight × speed formula. A short stagger along the car, with traffic grace, replaces the sideways throw.
- Rolling roadblock was agreed as two trucks side by side. The slow-lane rule allows one truck per carriageway, so it runs one truck each way.

**X38.11.** A rule change at the arena's ends and a presentation pass, built on 2026-10-06 from the designer's review of X38.10 against Boomerang Fu. It stays Open until a table playtest of full matches. Deviations for this experiment only:
- X38.10's deviations carry over.
- GDD §7 "the only cause of death is overlapping a vehicle" (PROTOTYPE DEFAULT): staying past an out-of-bounds line for `oobKillTime` also kills. This is consistent with the LOCKED rule "players shove; the environment kills".
- Building rows replace the plaza fences on the same line.

**X38.10.** Presentation only; rules are identical to X38.09. Built on 2026-10-06 from the designer's review of X38.09; it stays Open until a table playtest of full matches. Deviations for this experiment only:
- X38.09's deviations carry over.
- X38.09's traffic beyond the dashed walls is withdrawn: vehicles come out of tunnels again.

**X38.09.** Presentation only; rules are identical to X38.08. Built on 2026-10-06; it stays Open until a table playtest of full matches. Deviations for this experiment only:
- X38.08's deviations carry over.
- AGENTS.md on-screen prototype label: the build label leaves the gameplay HUD for the pause menu (and stays in the main menu, title and JSON).
- AGENTS.md post-match summary: the required stats table sits behind a Stats pill on the round tally and awards screens.
- The tally, awards and pause screens follow the Boomerang Fu references instead of the dark arcade UI.

**X38.08.** Presentation, onboarding and input setup only; rules are identical to X38.07. Built on 2026-10-06; it stays Open until a table playtest with first-time players. Deviations for this experiment only:
- X38.07's deviations carry over.
- AGENTS.md styling: the main menu, character select, Key Bindings page and their overlays use a cream storybook look; Settings, Audio, pause, results and the HUD stay dark.
- The gamepad's Phase button defaults to R1, like Block.

**X38.07.** Mostly presentation; remains are cosmetic and never affect gameplay. Built in seven passes on 2026-10-05; it stays Open until a table playtest against X38.06. Deviations for this experiment only:
- X38.06's deviations carry over.
- GDD §10 "effects are restrained" (PROTOTYPE DEFAULT): gore is the point of the build.
- AGENTS.md "preserve City styling": the City becomes a pastel storybook town with identical layout and collision.
- The simple circle mode (`avatars` off) is removed.

**X38.06.** Deliberate deviations, for this experiment only: GDD §1 and §7 (no health, contact is lethal), §14 (no health-bar combat), Pillar 2 (one offensive verb) and the I35 removal of grab and throw. Push is unchanged and deals no damage. Three buttons are added per control scheme.

**X11.04.** Its results JSON reports `'11-integration'`. Left uncorrected, because old builds are preserved.

**X36.01.** Rejected by designer decision on 2026-10-04. The defensive verb is now a loadout choice between Block+Parry and Phase (X37.05).

**X36.I01–I10.** A personal chain, numbered outside the convention and committed without specs. It's a sequence, not independent copies of I36.
- No `ianis-09` file exists; it became I37.
- X36.I06's on-screen label wrongly says "05".

**X36.I06.** The 2026-10-04 tuning baseline sets `medianWidth: 0`, which removes the median. This is recorded as a deliberate decision in `Roadmap.md`, so the merged feature isn't undone silently.

**X38.05.** Presentation, flow and onboarding only; rules are identical to X38.04. It was built in five passes, all accepted at the first look on 2026-10-05; the spec's vibecoding log and summary answer the vibecoding question. It stays Open until the table playtest with outside players. Deviations for this experiment only:
- X38.04's deviations carry over.
- The camera may move outside play (between rounds and in the match-win ceremony). During play it stays fixed and shared.
- Player-facing onboarding counts as game UI, not the banned test guide.
- The 2D renderer is frozen at X38.04's state.

**X38.04.** Presentation only; rules are identical to X38.03. One deliberate deviation, for this experiment only: GDD v0.2's 2D View lock, its "No 3D" scope line and AGENTS.md's "2D for now" are relaxed for the view. The simulation stays 2D and the view stays one fixed, shared camera. X38.03's own deviations carry over. Its result feeds the Roadmap's Unity camera question.

**X38.03.** Presentation only; rules are identical to X38.02. Two deliberate deviations, for this experiment only: City styling is replaced, and the GDD §1 "Funny" target experience is replaced by a serious tone. Every visual is code-drawn and every sound synthesised; no S.T.A.L.K.E.R. or G.A.M.M.A. assets are used.

**X37.04, X37.06.** Their on-screen labels read "37 · 03" and "37 · 05". Corrected on 2026-10-04 (see the 37-series text patch under Integration notes).

**X37.03.** Its results JSON reported `'36-experiment-ianis-09-charged-push'`. Corrected to `'37-experiment-03-character-avatars'` on 2026-10-04 (metadata only).
