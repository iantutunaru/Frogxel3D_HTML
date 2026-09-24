# Prototype 31 — Prototype 30 review fixes

Source: `prototypes/30-integration.html` → `prototypes/31-integration.html`.
Decisions agreed with the designer on 2026-09-24 (grilling session over `.scratch/prototype-30-review/review.md`). All Prototype 30 rules remain established except where item 2 replaces them.

## Fixes

1. **Guided Dash + Push** — When a guided dash is cancelled during a dash-push, the player is restored to the take-off boat or last safe point as before. The push then ends at once and counts as a miss (`pushLungesMissed`). The player cannot hit anyone from the restored position. This fixes the Prototype 30 crash, where the caller read `p.dashGuide` after the cancellation had cleared it.
2. **Throws are judged only by landing** — A thrown prize may cross any water. Landing on land keeps it in play, landing on a boat attaches it to that boat, and landing in open water resets it to its spawn (`prizesSplashed`). This replaces Prototype 25 decision 8 and Prototype 30 decision 6. `flight.overWater` and the `crossedWater` parameter of `placePrize()` are removed. Boat-to-shore throws are intended.
3. **Bollards and dead throwers** — An outstanding throw keeps its thrower's bollards raised even after the thrower dies. The `bollardDelay` retract countdown starts at landing (Prototype 29 decision 10).
4. **Loose-return timer** — `startLooseTimer()` runs after the prize has reached its final resting point (drop, death drop, swap drop, throw landing). A prize resting at its own spawn (within 1 unit, not on a boat) gets no timer, so Final Delivery can no longer remove it by timing out.
5. **River preview** — The channel cross-section asks the real `planWaterDash()`. The probe crossing is south of the top island, with the player's whole body on the plaza bank, facing north.
   - The empty-handed case must land on the island, with no boats present.
   - The 3-point carrier case must land on a boat that reaches mid-channel as the dash ends.
   - Each "needs" marker is the shortest reach the planner accepts, found by bisection to 0.5 units.
   - The probe uses slot −1, so bollards never block it.
   - It recomputes only when `riverWidth`, `dashSpeed`, `dashTargetForgiveness`, or `boatSpeed` changes.
6. **Dash-planning speed** — `planWaterDash()` first collects intents and in-range sample spots exactly as before. It then tries the spots in the old preference order: farthest travel, then smallest |lateral|, with ties kept in sampling order by the stable sort. The first spot that passes whole-body support, the intent/carrier filter, and the wall sweep is the landing. Whole-body support stops at the first failing sample, testing rim samples first. Landings must be identical to Prototype 30's.

## Out of scope (unchanged)

The fixed prize economy and Relic, tied-round replay, the guided-dash body-blocking exception, and pushes on protected players remain open design questions.

## Verification

`node .scratch/prototype-31-fixes/check.cjs` covers the following:
- whole-script syntax, the default settings round trip, and the results `prototype` field
- the real-map Dash + Push reproduction: no error, the lunge ends, and one miss is counted
- throws: boat-to-island, pond-crossing onto the far bank, and a throw landing in open water that resets
- dead-thrower bollards: up while the prize flies, down after landing plus the delay
- a Final Delivery death drop at spawn: no timer and no timeout, and a drop away from spawn still starts its timer
- preview versus planner agreement at several widths and speeds
- 12,000 random planner cases against Prototype 30's planner: 0 mismatches
- planner timings at default and maximum settings: about 1.8 → 0.15 ms and 22 → 0.8 ms in native Node
