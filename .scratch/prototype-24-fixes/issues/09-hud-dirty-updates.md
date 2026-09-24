# Update HUD only on change

Status: resolved
Spec: ../spec.md (decision 9)

## What

`updateHUD()` rebuilds its HTML every frame (cleanup).

## Acceptance

- HUD DOM writes happen only when a displayed value changes.

## Comments

2026-09-24 — Implemented in `prototypes/24-integration.html`. Isolated function checks passed in the browser; manual playtest verification remains.
