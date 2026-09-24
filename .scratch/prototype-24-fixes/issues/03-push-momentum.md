# Push force from pre-lunge momentum

Status: resolved
Spec: ../spec.md (decision 3)

## What

`beginPushLunge()` captures no momentum and contacts apply constant `settings.pushForce` (P2).

## Acceptance

- Force = pushForce + pushMomentumScale × max(0, velocity · facing) at press time.
- New `pushMomentumScale` setting; default gives ~1.5× standing distance for a dash-push.
- Preview shows standing / running / dash-push distances.

## Comments

2026-09-24 — Implemented in `prototypes/24-integration.html`. Isolated function checks passed in the browser; manual playtest verification remains.
