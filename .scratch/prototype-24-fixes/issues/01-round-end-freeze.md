# Round end freezes the final state

Status: resolved
Spec: ../spec.md (decision 1)

## What

`loop()` keeps simulating after `updateFlow()` records the winner and results snapshot, so a final-frame bank can make live scores disagree with the export (P1).

## Acceptance

- Round end is checked before any other simulation in a step.
- Winner, results table and results JSON match the frozen live state.
- Arena and traffic stop moving once the round ends.

## Comments

2026-09-24 — Implemented in `prototypes/24-integration.html`. Isolated function checks passed in the browser; manual playtest verification remains.
