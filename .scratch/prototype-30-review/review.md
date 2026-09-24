# Prototype 30 review — 2026-09-24

Scope: the entire `prototypes/30-integration.html`, against the GDD, repository rules, and established Prototype 24–30 decisions. Read-only review of gameplay; the prototype is unchanged. Two independent reviews covered technical behavior and specification alignment. Findings below were corroborated with source inspection and isolated Node function checks, not automated browser playthroughs.

## Standards / technical

### P1 — Guided Dash + Push can freeze the game

Source: `prototypes/30-integration.html:423`, cancellation at line 392, animation loop at line 544.

`moveGuidedDash()` can call `cancelGuidedDash()`, clearing `p.dashGuide`. The caller immediately reads `p.dashGuide.complete`. The resulting exception stops the loop before its next animation frame is scheduled.

Reproduced using the default map and boats: start aboard boat 1 at approximately `(1049.824, 313.533)`, face 67.5 degrees in canvas coordinates, begin Dash and Push, and update boat/player motion. The planner accepts the guided dash; cancellation then produces `Cannot read properties of null (reading 'complete')`. No synthetic obstacle is required. Handle the cancelled state explicitly before inspecting the guide or lunge.

### Efficiency follow-up — Dash planning repeats expensive geometry checks

Source: line 386, `planWaterDash()`, and `fullLandingSupport()`.

Every candidate can sample whole-body support against boats and land and then sample its wall path, before sorting all surviving candidates. Native Node measurements at `(900,280)` facing south were about 2.1 ms at defaults and 23–26 ms at maximum dash speed and forgiveness. These are isolated timings on this host, not Chrome frame measurements. Initial VM benchmarks were discarded because cross-context lookup overhead inflated them.

Consider cheap geometric rejection, evaluating candidates in preference order, and reusing invariant calculations. Profile in Chrome before treating this as an established runtime bottleneck. Self-contained HTML is a repository requirement, so file size alone is not a module-splitting violation.

## Spec

### Superseded finding — A throw can cross water without resetting

Source: line 405, `throwPrize()`, and line 448, `updatePrizes()`.

The prize is initially moved about 45 units away from the player, then its flight starts with `overWater:false`. That initial movement checks walls but does not record water crossings. A boat rider near `(900,350)` can throw north across open water onto the island: the prize launches at about `y=304.835`, finishes at `y=202.835`, and records no splash instead of returning to its park spawn. Test uses normal-sized deck geometry centred on the river and bollards disabled to isolate the water rule.

At the time of the audit, Prototype 30 decision 6 explicitly retained the rule that throws crossing water reset. The designer subsequently approved judging throws only by their landing surface (see agreed decisions below). This finding is therefore superseded: preserving a safe boat-to-shore throw is now desired behavior. Do not add crossing-based resets to the launch segment.

### Agreed behavior change — Safe landings survive water crossings

The current `updatePrizes()` records `flight.overWater`, and `settlePrize()` passes that history to `placePrize()`. As a result, throws across the small centre ponds reset even when they land safely on the other bank. Under the newly agreed rule, remove water-crossing history as a reason to reset a safely landed prize. Retain open-water landing resets and attachment to boats. This is an intentional rule change, not a regression against the old specification.

### P2 — A dead thrower's bollards lower before landing

Source: line 315, `updateBollards()`.

The owner lookup requires `p.alive` both for carrying and for an outstanding thrown prize. Death therefore starts retraction while the prize is still flying. With a 0.5-second delay, raised posts become down after 0.51 seconds despite an active flight. Long throws or short delays make this affect whether the thrown prize passes its owner's posts.

Prototype 29 decision 10 says the countdown starts at landing; Prototype 30 decision 11 preserves this. Outstanding flights must keep their owner's posts raised independently of the owner's survival.

### P2 — A prize returned to its own spawn can time out

Source: line 245, `startLooseTimer()`, called by death/drop/landing paths.

The timer is assigned unconditionally. A pickup followed by a death returning the central prize to its exact original spawn gives it 15 seconds; in Final Delivery it is then removed permanently and credits a timeout. Prototype 29 decision 1 explicitly exempts prizes resting at spawn. Establish the timer from the final resting position, after safe-point/water resolution.

### P2 — River preview overstates dash reach

Source: line 152, `drawRiverPreview()`.

The preview uses `channel width + one player radius`, while walking keeps the whole body on the near bank and landing requires whole-body support on the far bank. With width 90 and dash speed 900, the preview claims the 117-unit dash clears a 107-unit requirement. The actual planner refuses a northward crossing from `(900,413)` with no boat available. Both banks' body clearance and the planner's real sampling must inform the preview. The boat-hop estimate similarly omits part of the body-clearance cost.

## Unresolved design alignment

- The designer's small-pond throw concern is resolved by the agreed landing-only rule below; implementation is pending.
- GDD §§5–6 and 10 specify player-scaled 1/2/3-point availability and a late Relic. The current fixed four 1-point plus one 3-point economy remains an explicitly deferred inherited departure, not a newly discovered regression.
- GDD §8 specifies golden-prize sudden death among tied players. The current replay of tied rounds remains an explicitly deferred inherited departure.
- GDD §3 requires solid body-blocking. `resolvePlayers()` at line 432 skips every pair involving a guided dash, allowing those players to pass through others. This is an inherited river-dash exception whose approval was not found; clarify whether it is intentional before changing it.
- Protected targets can still be pushed. The GDD clearly prevents offensive exploitation by protected players, but does not settle whether protection must also block nonlethal pushes. Do not treat this ambiguity as a confirmed defect.

Recorded intentional City changes, removed pickups, owner-only bollards, throw/drop inputs, repeat-push immunity, pre-lunge momentum, and the approved 0.1-second frame cap were respected as the baseline.

## Agreed decisions after review

1. **Throw water handling — approved by the designer on 2026-09-24.** A thrown prize may cross any water, including ponds and rivers. Landing on land keeps it in play; landing on a boat attaches it to that boat; landing in open water resets it to its spawn. This explicitly supersedes the water-crossing reset rule in Prototype 25 decision 8 and Prototype 30 decision 6. Prototype 30 has not been edited; this is the target rule for the next implementation.

## Verification

Run from the repository root:

```powershell
node .scratch/prototype-30-review/check.cjs
node .scratch/prototype-30-review/technical-check.cjs
```

JavaScript syntax and default settings JSON round trip pass. Results serialization passes. A targeted final-step scenario confirms live scores and exported scores both remain 2–0, with P1 the winner; the prior post-finish scoring defect did not reproduce. Isolated checks reproduce the five findings above. These scripts print evidence rather than serving as a production test suite.

Manual verification still needed:

1. Join 2–4 humans; exercise both keyboard layouts. Complete regulation, Final Delivery, a tie, a match, replay, and return-to-lobby flow.
2. From a moving boat, combine Dash and Push near shore/fences; check cancellation and the browser console. Test opponent body-blocking during guided dashes.
3. Throw from boats toward shore; die during a long throw and observe bollards until landing. Check safe drops on land, road and moving boats, then return a prize to its original spawn in both phases.
4. Compare channel/dash and boat-hop previews with real attempts at several widths and speeds; test loose-return toggle/delay and bollard delay, including zero.
5. Export/import default and customized settings JSON; check invalid values are reported. Export populated results and compare winner, scores and shared statistics with the table.
6. At 1280×720, inspect lobby, settings/previews, arena/HUD and the wide results table for clipping or inaccessible controls. Hide/resume the tab and verify countdown and frozen timer.
7. Hardware-dependent: verify gamepad join/leave, analogue motion, Push/Throw, Dash, Drop, Start, reconnection and simultaneous mixed keyboard/gamepad input. Profile simultaneous river dashes in Chrome, especially at maximum dash speed/forgiveness.

Updated totals after the designer's throw decision: technical axis has one confirmed P1 defect and one efficiency follow-up; specification axis has three remaining confirmed P2 defects against the previous rules, plus one approved behavior change awaiting implementation. The original crossing-related throw finding is superseded. Open design questions are excluded from defect totals.
