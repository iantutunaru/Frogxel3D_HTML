# Prototype 33: City Streets

Source: `prototypes/32-integration.html` → `prototypes/33-integration.html`.
The designer agreed these decisions on 2026-09-24 in a grilling session. The Prototype 32 rules stand except where this spec changes them.

## Bases

- Each base pad is a parallelogram. Its flat side faces its wall, and its two slanted sides run parallel to the avenue and the corner streets. The pad is 192u wide along the wall and 162u deep, so its area matches the Prototype 32 pads.
- `baseWallInset` (default 16u, range 0–32) sets a visual-only curb between the wall's ground edge and the pad. It is too narrow to walk through.
- The slanted sides sit on the lines x + y = 953 and x + y = 1145 (N pad; the others follow by symmetry). That centres each pad in its plaza strip, 153u from the avenue and from the default corner street. The pads no longer meet the corner street at `cornerRoadDistance` 760.
- Banking and spawn protection use the drawn parallelogram exactly. A body counts as inside when its circle touches the pad. The spawn point is the pad's centroid.

## Obstacles

Obstacles come in three classes, told apart by silhouette and shadow length rather than colour.

| Class | Pieces | Walking | Dash | Thrown prize | Knockback | Push lunge |
|---|---|---|---|---|---|---|
| Solid (tall) | lamp post, kiosk, tree | blocks | blocks | stops; drops at its base | blocks | stops as a miss |
| Low wall (waist-high) | bench | blocks | blocks | passes over | blocks | stops as a miss |
| Hurdle (ankle-high) | hedge, bollard chain | blocks | passes over | passes over | blocks | stops as a miss |

- A dash that ends over a Hurdle lands at the nearest clear spot along the dash line, preferring ahead.
- A throw aimed through a Solid stops on the thrower's side. The thrower cannot re-grab a blocked throw until they step away, which uses the push-drop re-pick block.
- A dash-push is a dash, so it passes Hurdles. A Solid or Low wall ends it as a miss.
- A prize that comes to rest inside any obstacle moves to the nearest clear spot. This covers drops, deaths, swaps, and landings.
- Knockback into an obstacle loses the velocity component into it and slides along it.
- Collision shapes are capsules (a segment plus a radius). Circles are capsules of zero length.

### Layout

- The layout is fixed and authored in one quarter, then reflected to all four. It is symmetric under the half-turn and under reflection across the NW–SE diagonal.
- Sparse (the default) places 34 pieces, 8–9 per quarter: 14 Solid, 8 Low wall, and 12 Hurdle. Normal places 46.
  - Along the avenue: lamp posts, and hedges with a gap at each zebra.
  - Along the corner streets: a lamp post and a bollard chain on the base side.
  - In the middle of each plaza strip, a pocket park: a tree flanked by benches, with a kiosk toward each pad.
- Normal adds an avenue lamp near each tunnel, a street-side bench, and a lamp post in each corner triangle.
- Street-edge pieces move with `cornerRoadDistance`. A piece is hidden if it would touch a road, come within a body's width of a pad, crowd a prize spawn ring, or sit too near a wall. The obstacle preview reports how many pieces are hidden.
- Obstacles never sit on roads, the median, or zebras. Cars ignore them.

## Traffic

- Trucks are twice as long as cars and drive at their lane's speed. Each new vehicle in a non-sport lane is a truck with probability `truckChance` (default 20%).
- Spawn spacing keeps the usual gap between the two vehicles, allowing for a truck's length. Corner-street routes extend a truck length past each edge, so trucks also appear from inside tunnels.
- The avenue's two inner, median-side lanes are sport-only. They run at `sportCarSpeed` × the avenue speed (default 1.6×) and spawn at `sportSpawnMultiplier` × the avenue interval (default 1.5×). They carry no trucks.
- Sport cars are low and wedge-shaped, with dark racing stripes on a light body. Sport lanes carry chevron markings.
- Spawn timing is otherwise unchanged. There are no platoons.

## Style

- The ground keeps the Prototype 28 lightness rules. The street detail consists of paving slabs, sidewalk bands and kerbs, asphalt grain, worn lane paint, manholes, and kerb drains.
- The arena border is drawn as building frontages seen from above: roofs and awnings in muted, non-player hues. The roads' tunnel mouths cut through them.
- Static ground, frontages, and obstacles are drawn once to a cached layer, which is rebuilt when a layout setting changes.

## Settings, statistics, and export

- The new group is "Bases & obstacles". It contains `baseWallInset`, the `solidObstacles`, `lowWallObstacles`, and `hurdleObstacles` toggles, and `obstacleDensity` (0 = Sparse, 1 = Normal). It has a layout minimap coloured by class and a side-on diagram of what passes over each class.
- The Traffic group adds `truckChance`, `sportCarSpeed`, and `sportSpawnMultiplier`. Its timing preview shows an avenue lane with trucks, a sport lane, and a corner street.
- New per-player statistics are `throwsBlocked`, `obstacleSlams` (counted once per knockback), `truckDeaths`, and `sportCarDeaths`. They appear under a "City" subheading in the results and are included in the results JSON. `deaths` stays the total.
- Prototype 32 settings JSON imports cleanly, and missing keys keep their defaults. The results `prototype` field is `33-integration`.

## Verification

`node .scratch/prototype-33-city-streets/check.cjs` runs these checks:

- whole-script syntax, the settings round trip, a Prototype 32 import, and snapping for the new settings
- pad geometry: area, symmetry, road-parallel sides, spawn inside the pad, and the inset
- banking on the parallelogram edge, with no banking in the old rectangle's corner
- obstacle counts, symmetry, and fit at Sparse and Normal density and at street distances 760 and 1000
- each class rule: walking, dashing over a Hurdle, dashing into a Low wall, throwing over a Low wall, throwing into a Solid (point-blank and in flight), knockback slams, push lunges, and drop nudging
- sport lanes, speeds, truck spacing at 60% trucks, 0% trucks, tunnel margins, and deaths split by vehicle type
- a scripted four-player round to `roundEnd`, which also draws, runs the previews, and builds the results

A browser load at 1280×720 rendered the settings previews and the arena with no console errors.
