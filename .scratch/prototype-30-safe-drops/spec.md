# Prototype 30 — carrier safe-point drops, road bollards, tunnel-mouth fences

Source: `prototypes/29-integration.html` → `prototypes/30-integration.html`.
Decisions agreed with the designer on 2026-09-24 (grilling session). All Prototype 29 rules remain established.

## Carrier safe-point prize drops

Investigation: in Prototype 29, a carrier's death returned the prize to `pr.safeX/safeY`, where the **prize** last rested before pickup (its spawn or last drop point), not where the carrier last stood. Picking the prize up from a boat left that point stale. Push and manual drops that landed over open water reset the prize to its spawn.

1. **Safe point** — While carrying, the carrier's last grounded position is recorded every simulation step. Grounded means alive, not dashing, and not in knockback. Any land counts, including the road carriageways. A boat deck also counts and is stored boat-relative, so it travels with the boat.
2. **Initial point** — Pickup records the current position. A catch made mid-dash starts from the dash's take-off point: the starting boat, or the dash's last safe land point.
3. **Death** — The carried prize goes to the safe point. On a boat, it lands on that boat wherever it is now and rides it. A traffic death on a carriageway leaves the prize in the lane, as a deliberate risk/reward pickup. With no safe point recorded, the Prototype 29 fallback applies.
4. **Push** — The prize drops at the impact point when that point is land or a boat. When it is open water, the prize goes to the carrier's safe point instead of resetting to spawn.
5. **Manual and swap drops** — The same water fallback applies.
6. **Throws** — Unchanged: a throw that crosses or ends in water still resets the prize to its spawn.
7. **Credit** — A death drop now records the dead carrier as `lastHolder`, so a later splash or timeout is credited to them.

## Road bollards (NE and SW crossings)

8. **Placement** — Each crossing's bollard line (the carriageway branch plus the shared median piece) is reflected across the zebra's centre line onto the tunnel side, at the same distance from the zebra. The position is fixed, with no new setting.
9. **Ownership at NE** — The NW carriageway branch belongs to the top base. The median piece is shared by the top and east bases. The SE carriageway branch belongs to the east base.
10. **Ownership at SW** — The SW run is a half-turn copy: the bottom base, a shared median piece, and the west base.
11. **Rules** — All existing bollard rules apply: owner-only blocking, blocking dashes, `bollardDelay` rise and retract, stopping the thrower's own thrown prize, and ghost posts while lowered.

## Tunnel-mouth fences

12. **Placement** — A permanent fence runs along the edge-strip waterline at each tunnel mouth (NE and SW), joining the two road-railing ends via the map corner. It follows `shoreInset`, like the shore bollards.
13. **Rules** — It behaves like the road railings: it blocks walking, dashing, and prizes for everyone, in both directions.
