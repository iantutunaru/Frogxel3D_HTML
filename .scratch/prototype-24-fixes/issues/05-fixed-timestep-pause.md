# Fixed timestep and hidden-tab pause

Status: resolved
Spec: ../spec.md (decision 5)

## What

`loop()` caps elapsed time at 25 ms and drops the rest, so low frame rates slow the game (P2).

## Acceptance

- Game runs in fixed 1/120 s steps; up to 0.1 s per frame is preserved.
- No input presses are lost or duplicated across frames with zero or several steps.
- Hiding the tab mid-match pauses; any key/button starts a 3-2-1 resume countdown; the round timer does not advance while paused.

## Comments

2026-09-24 — Implemented in `prototypes/24-integration.html`. Isolated function checks passed in the browser; manual playtest verification remains.
