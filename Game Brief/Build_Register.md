# Frogxel Build Register

Every integration build and experiment, with its version, status, and owner. Read this before creating a build. Update it in the same change that creates a build or settles an experiment.

- Design authority: `Frogxel_GDD_v0.3.md`
- Milestones and depth targets: `Roadmap.md`
- Playtest evidence: `Playtests/`
- Settled history (I01–I38, every experiment up to X39.17): [Build_Register_Archive.md](Build_Register_Archive.md)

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
| I39 | 0.28.0 | Feature | 2026-10-06 | Ianis | CM · M1 | Promotes X38.11: melee and a health pool, slapstick storybook town, character select and onboarding, match polish, tunnels and HUD, readable bounds |
| I40 | 0.29.0 | Feature | 2026-10-13 | Ianis | CM · M1 | Promotes X39.17 (the 3D view and the X39.04–X39.17 line, bootcamp lobby); approved as the base without the first-time-player table session its spec called for. Source now in src/ with a build; 2D world renderer retired, WebGL2 required |

### Integration notes

**I40.** Promotes X39.17, decided in the workflow-overhaul grilling session of 2026-10-13
([docs/workflow-overhaul.md](../docs/workflow-overhaul.md), decision 3). It holds the whole X39.01 → X39.17 chain
except X39.06, the 2D side branch, which is rejected. X39.17 was approved as the base without the first-time-player
table session its spec called for, and no X39 experiment has had its table playtest yet. Their A/B settings stay in
the build for those sessions. The rows, notes and specs are in the [archive](Build_Register_Archive.md#experiments).
- **Source.** The first build cut from `src/` (with `tools/new-integration.mjs`). Rules are identical to X39.17.
  The 2D world renderer is retired: WebGL2 is required, and without it the page shows a note and does not start.
  The pause-menu tag and the results `prototype` name are corrected (X39.17's said X39.09 and X39.16).
- **Baseline changes from GDD v0.3.** Each was an experiment-only deviation in the X39 line. A GDD v0.4 should absorb
  them, as v0.3 absorbed I39's.
  - View (§1 View, LOCKED for HTML; §17 "No 3D"): a fixed, shared 3D camera during play, as decided on 2026-10-13. The
    simulation stays 2D; the camera may move outside play. (X39.04)
  - Flow: instant resume (`resumeDelay` 0); no traffic during the countdown when waves are on. (X39.01)
  - Health and damage: 200 HP; Heavy 50, harder and longer throws with an impact bonus (`damageTune` C3). (X39.01,
    X39.09)
  - Traffic: authored waves by default (`trafficMode`, with Classic, Steady and Random), per-vehicle speed and
    damage, slow-lane trucks, and a car-hit stagger with traffic grace in place of the fling. (X39.01, X39.02)
  - Parts: flying parts deal damage; picking one up restarts its lifetime (`partPickRefresh`). (X39.04, X39.05)
  - Melee and taunts (§5, §11): longer reach and wider arcs; a Taunt action on the D-pad that grants rewards; the
    zone and its text reworded as an election. (X39.05, X39.08)
  - Controls: tap and hold attacks on one button. (X39.08)
  - Defence: a moving shield that destroys cars for stamina, and parry no longer touches cars (X39.08). Block and Phase
    share one guard meter that only defence spends (`guardRecharge` Continuous; X39.09), except that a missed parry
    costs stamina (`parryWhiffScope`; X39.11).
  - Push (§4, §13): Push/Dash with no charges, charging in steps, a 0.4 s cooldown under `pushLimit` Animation, and
    the charge read from the body pose instead of a ring. (X39.10, X39.11, X39.16)
  - Grapple (§5): `grabMode` Snap, a self-firing aimed throw after a windup, with no hold, drag, mash-out or default
    counter, and windup invulnerability. (X39.15)
  - Arena: the median is back as the Mayor's podium, reversing the 2026-10-04 "Avenue median: Removed" decision
    (X39.09). One authored street-furniture layout replaces `obstacleDensity` (X39.10).
  - HUD and cues: no HUD cards (`hudStyle`); HP read from the body plus a floor HP ring (`hpCue`); a guard icon over
    the head (`guardCue`); billboards carry the vote % and the round lamps. (X39.10, X39.13, X39.14)
  - Lobby (§12, §17): the bootcamp replaces the join screen, character select, ready and hold-to-start, the Tips
    overlay and the tutorial toggle. Its instructors and Straw Candidates are scripted training props, not bots.
    (X39.17)
  - Playtest logger: a session log auto-saved per match, with markers and post-match ratings. (X39.12)
- **Table playtests still owed** (each spec's settling test, now run against I40 by flipping its setting):
  C1–C4 (`guardRecharge`, `damageTune`, podium width), C5–C7, C8 (`hudStyle`, `pushLimit`), X39.11
  (`parryWhiffScope`, `pushCooldown`), X39.12 (a session file), X39.13 (`hpCue`), X39.14 (`guardCue`),
  X39.15 (`grabMode`), X39.16 (charge pose), X39.17 (first-time players in the lobby), and X39.01–X39.03
  (traffic modes; X39.03 on the 30 Hz TV setup).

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

### Planned

Each entry here is that build's spec. There is no separate issue tracker; see `docs/agents/issue-tracker.md`.

**Status lifecycle:** `draft` → `agreed` → `building` → `shipped`, or `dropped`.
- Integration builds need both designers' agreement to become `agreed`.
- An experiment's owner may agree it alone.
- When a build ships, rewrite its entry as an ordinary Register entry above.
- An entry longer than about 15 lines moves to `Game Brief/Specs/<ID>-<slug>.md` and is linked from here.

| ID | Planned version | Class | Spec | Status |
| --- | --- | --- | --- | --- |
| TBD (C10) | `0.29.0+X40.NN` | Experiment | [C10 — Block refills during its lockout](#c10--block-refills-during-its-lockout) | draft |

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

### Experiment notes
