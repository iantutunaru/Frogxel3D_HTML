# Scope gameplay key interception

Status: resolved
Spec: ../spec.md (decision 6)

## What

The global `keydown` handler prevents default gameplay keys even in the settings textarea and focused controls (P2).

## Acceptance

- Typing and arrow-key editing work in the settings JSON textarea.
- Arrow keys adjust a focused slider without joining a player.
- Gameplay input still works after clicking an in-game HUD button.

## Comments

2026-09-24 — Implemented in `prototypes/24-integration.html`. Isolated function checks passed in the browser; manual playtest verification remains.
