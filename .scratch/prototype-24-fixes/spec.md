# Prototype 24 — defect fixes and cleanups

Source: `prototypes/23-integration.html` → `prototypes/24-integration.html`.
Baseline: the Prototype 23 review in `AGENTS.md`. Decisions agreed with the designer on 2026-09-24.

## Scope

Fix the P1/P2 defects and the efficiency/readability follow-ups from the Prototype 23 review. No other gameplay or design changes.

Out of scope (deferred to a later prototype): the prize economy (four 1-point + one 3-point prize), the late Relic, and tie handling (replay vs golden-prize sudden death).

## Decisions

1. **Round end** — The round ends before any other simulation in the step where the timer reaches zero (or Final Delivery has no opportunities left). Nothing after zero counts. Winner, results screen and results JSON come from that frozen state. The whole arena, traffic included, freezes under the results.
2. **Repeat-push immunity** — A target in knockback (`isKnockedBack`) is immune. A push lunge that reaches an immune target stops against it like a wall: no knockback, counted as a miss, attacker keeps the full recovery. A brief outline flash on the target shows the block. Non-immune targets hit in the same step by several attackers still receive the summed force, and every attacker is credited.
3. **Push momentum** — Force = `pushForce` + `pushMomentumScale` × max(0, attacker velocity · facing), sampled when Push is pressed. No grace window after a dash. `pushMomentumScale` is a new setting whose default makes a dash-push travel about 1.5× the standing-push distance. A settings preview compares standing, running and dash-push distances.
4. **Action facing** — Current movement input establishes facing before Dash or Push begins. With no input, the previous facing is kept.
5. **Timing** — Fixed 1/120 s simulation steps with at most 0.1 s of elapsed time per frame; excess is discarded. Input edges persist until a step consumes them. Hiding the tab during a match pauses it; any key or gamepad button resumes it after a 3-2-1 countdown. The round timer does not advance while paused.
6. **Key interception** — Gameplay keys are not intercepted while focus is in a text field, select, slider or other form input.
7. **Settings import** — In-range values are rounded to the control's step and clamped; wrong types keep the current value. The import succeeds and reports every adjustment.
8. **Terrain gating** — Ice and river code stays. Ice becomes a list like rivers. Each terrain's runtime checks, settings and preview activate only when its list is non-empty. River helper stubs regain their real checks (from prototype 14) behind that test.
9. **HUD** — DOM content updates only when displayed values change.

## Tickets

See `issues/`.
