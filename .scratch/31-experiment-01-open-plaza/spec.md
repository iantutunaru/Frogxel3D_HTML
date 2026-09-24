# Experiment 31-01: Open Plaza

Source: `prototypes/31-integration.html` → `prototypes/31-experiment-01-open-plaza.html`.
The designer agreed these decisions on 2026-09-24 in a grilling session. This file is an experiment. Later integrations do not build on it unless the designer promotes it, so AGENTS.md has no entry for it.

## Question

How does the City loop play when bases are open and the NE–SW traffic is the only hazard?

## Removed

1. **Water.** The river loop, island rings, edge strips, and centre ponds all become walkable plaza, so nobody drowns.
2. **Boats.** Boats are gone, along with boarding, riding, and prizes carried on decks.
3. **Bollards.** Every owner bollard is gone: bank arcs, edge-strip runs, park spurs, island rings, funnels, median crossing pieces, and the Prototype 30 road bollards. The raise and retract delay goes with them.
4. **Permanent fences.** The NE–SW road railings and the Prototype 30 tunnel-mouth fences are both removed, so the road is open along its whole length.
5. **Water-only rules.** These are removed: carrier safe points, guided and refused dashes, the boat-only carrier dash, and water resets for drops and throws.

## Resulting rules

- Cars on the NE–SW road are the only lethal hazard. The green median stays safe.
- Every dash is a plain straight dash, carrying or not. The existing prize-weight dash penalties still apply.
- Drops, push drops, swap drops, and throws rest wherever they land.
- **Implementation choice:** a carrier's prize stays where the carrier died, usually on the road. The grilling did not settle this case, so it was chosen as the plain reading of "drops land where they happen." The designer should confirm it.
- The loose-prize return and every other Prototype 31 rule are unchanged.

## Layout (unchanged positions)

- Base pads, prize spots, `parkPrizeDistance`, and `medianPrizeDistance` are unchanged.
- The road keeps its median and tunnels. The zebra centres are fixed at `CROSSWALK_ALONG = 421`, the Prototype 31 default position, which Prototype 31 derived from railing and bollard geometry.
- The parks keep their Prototype 31 outline. The former ring shores (radius 403 around each ring centre) and the edge strips (118 units) are cut out and drawn as plaza, with a kerb on every park edge. This is visual only.
- The tunnel mouths are now the arena edge. There, a shadow darkens cars as they come out, and a dark lip marks each mouth. The lane telegraph still lights `carTelegraphLead` seconds before a car's nose reaches the edge.

## Code, settings, and statistics

- **Code.** The water, boat, bollard, fence, safe-point, and guided-dash code is deleted outright. Ice code remains dormant, as it has been since Prototype 24.
- **Settings.** These are removed: `dashTargetForgiveness`, `bollardsEnabled`, `bollardDelay`, `islandGapWidth`, `parkSpurLength`, `bollardLineOpacity`, `riverWidth`, `boatCount`, and `boatSpeed`. The Base bollards and River & boats groups and their previews are gone.
- **Importing older JSON.** Prototype 31 settings JSON still imports. Removed keys are silently ignored.
- **Statistics.** These are removed: `unsafeDashesBlocked`, `drownings`, `pushDrownings`, `boatBoardings`, `boatBoardingsCarrying`, `prizesSplashed`, and `timeOnBoatCarrying`. The shared AGENTS.md fields and `prizesTimedOut` remain.
- **Results export.** The `prototype` field in the results export is `31-experiment-01-open-plaza`.

## Verification

`node .scratch/31-experiment-01-open-plaza/check.cjs` runs these checks:

- whole-script syntax, the default settings round trip, and a Prototype 31 settings import
- the results `prototype` field, and that no water stats remain
- a 3-point carrier dashing across the former channel, travelling the full step-quantised distance
- walking across the former channel
- a standing push that lands, with the target surviving
- a throw, a manual drop, and a carrier death, each resting where it happened
- traffic killing a player on the road but not on the median
- tunnel-mouth distances
- the loose timer: no timer at spawn, and expiry followed by respawn
- a scripted four-player random-input round to `roundEnd`, which also draws and runs the previews

A browser load at 1280×720 rendered the arena, parks, and tunnel mouths with no console errors.
