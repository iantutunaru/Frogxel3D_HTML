# Gate ice and river code by map data

Status: resolved
Spec: ../spec.md (decision 8)

## What

Slip acceleration, slip friction and dash-target forgiveness are exposed although City has no ice or rivers; walking and dashing still run support sampling and river planning (P2 + cleanup).

## Acceptance

- Ice is a list; with none, slip controls and the slip preview are hidden and ice checks skip.
- With no rivers, river dash planning and support sampling skip and dash-target forgiveness is hidden.
- River helpers use their real prototype-14 checks.

## Comments

2026-09-24 — Implemented in `prototypes/24-integration.html`. Isolated function checks passed in the browser; manual playtest verification remains.
