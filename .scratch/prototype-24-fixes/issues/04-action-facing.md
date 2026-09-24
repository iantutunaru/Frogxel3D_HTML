# Facing updates before actions

Status: resolved
Spec: ../spec.md (decision 4)

## What

`updatePlayers()` processes Dash and Push before updating facing, so Up + Dash while facing right dashes right (P2).

## Acceptance

- Up + Dash from a right-facing standstill dashes up.
- Direction + Push lunges in the pressed direction.
- Neutral input keeps previous facing.

## Comments

2026-09-24 — Implemented in `prototypes/24-integration.html`. Isolated function checks passed in the browser; manual playtest verification remains.
