# Enforce repeat-push immunity

Status: resolved
Spec: ../spec.md (decision 2)

## What

`resolvePushLungeContacts()` accepts targets already in knockback and replaces their velocity (P2).

## Acceptance

- A lunge reaching a knocked-back target stops at contact; the target's knockback is unchanged.
- The attempt counts as a miss, not a landed push; no prize drop.
- The target shows a brief block flash.
- Same-step pushes on a non-immune target still sum.

## Comments

2026-09-24 — Implemented in `prototypes/24-integration.html`. Isolated function checks passed in the browser; manual playtest verification remains.
