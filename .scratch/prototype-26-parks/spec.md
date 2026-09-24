# Prototype 26 — corner parks

Source: `prototypes/25-integration.html` → `prototypes/26-integration.html`.
Decisions agreed with the designer on 2026-09-24 (grilling session). All Prototype 25 rules remain established.

## Scope

Fill the NW and SE corner pools with park land, move the four 1-point prize spawns, and extend the base bollards over the new land.

## Decisions

1. **Corner pools become parks** — The NW and SE corners use the same water layout as the NE/SW road corners. The only water there is the river rings around the neighbouring base islands and the edge strip (`GROUND_EDGE` + `riverWidth`) where the boats turn. Everything else beyond Prototype 25's pool shore (`PARK_LINE`, x + y = 1036 and its half-turn mirror) is park. The two centre ponds stay water. Boat routes, count, and speed are unchanged.
2. **Parks are visual only** — Grass with mown stripes, flower tufts, and a kerb along the old shore. The park plays exactly like the plaza for walking, dashing, prize landing, and throws. It has no obstacles and no terrain effects.
3. **1-point prize spawns** — The park prizes are NW (≈324, 324) and SE (≈1476, 1476), on the NW–SE diagonal. The median prizes are NE (≈1526, 274) and SW (≈274, 1526), on the NE–SW green median. Reaching a median prize means crossing live traffic, since there is no crosswalk there. The 3-point centre prize is unchanged.
4. **Spawn tuning** — Two symmetric sliders measure distance from the arena centre along the diagonal: `parkPrizeDistance` (default 815, range 430–1060, step 5) moves NW and SE together, and `medianPrizeDistance` (default 885, same range) moves NE and SW together. A live minimap preview in Prize respawns shows all five spawns and warns if a 1-point spawn is over water. Respawn-delay setting keys are unchanged (`prizeDelayNW` etc.); only their labels changed to park/median.
5. **Extended bank arcs** — Each base's bank arc runs from the road railing, along its river bank, through the park until its end bollard touches the edge strip. Owners are unchanged: P1 top and P4 left at NW, P2 bottom and P3 right at SE. The dash-onto-boat opening stays exactly where it was in Prototype 25, centred on the plaza shore between the railing and the park line.
6. **Park gate spurs** — Where each bank arc crosses the park line, a straight spur leaves it and runs along that line toward the park's middle. `parkSpurLength` defaults to 100, range 0–200, step 5, and 0 removes the spurs. At the default the two spurs at each corner leave a walkable gate of about 260 u. Spurs belong to the same base as their arc, rise only while that base's player carries a prize, and block dashes, like all base bollards. The bollard preview shows them live.
