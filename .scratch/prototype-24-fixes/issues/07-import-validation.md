# Validate settings import steps

Status: resolved
Spec: ../spec.md (decision 7)

## What

Import clamps ranges but accepts fractional counts such as `roundWins: 1.5` and `ringCars: 8.5` (P2).

## Acceptance

- Numbers round to the control step, then clamp.
- Wrong types keep the current value.
- The import reports every adjustment and skipped key.

## Comments

2026-09-24 — Implemented in `prototypes/24-integration.html`. Isolated function checks passed in the browser; manual playtest verification remains.
