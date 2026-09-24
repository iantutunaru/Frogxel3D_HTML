# Prototype 27 — owner-only bollards

Source: `prototypes/26-integration.html` → `prototypes/27-integration.html`.
Decisions agreed with the designer on 2026-09-24 (grilling session). All Prototype 26 rules remain established except where this spec changes bollard behaviour.

## Scope

Bollards become a handicap for the carrier: they block only the carrying player whose colour they are. Rework the bollard layout to suit this rule.

## Decisions

1. **Who is blocked** — A raised bollard blocks only its owner, and only while the owner's bollards are up, which happens while that player carries. This applies to walking, dashing (including dash planning and refusals), push lunges, and knockback. Every other player passes through, and so does traffic.
2. **Shared pieces** — The two median crossing pieces stay shared: NE belongs to P1 and P3, SW to P2 and P4. A raised shared piece blocks only the owner or owners who currently have their bollards up.
3. **Prizes** — A thrown prize is stopped only by its thrower's bollards. The thrower's bollards stay raised until that prize lands (about 0.2 s at default settings), so a carrier cannot throw a prize over their own wall. Resting and dropped prizes ignore bollards and are never pushed out by them.
4. **Funnels** — Each plaza funnel loses its park-side branch: P1 west, P4 north, P3 south, and P2 east.
5. **Road extensions** — Each remaining funnel branch runs along the road edge until it is level with the median crossing piece on its side. There it turns at a right angle and crosses the nearer carriageway square, parallel to the crosswalk stripes, as a straight continuation of the crossing piece. P1 and P3 connect to the NE crossing, and P2 and P4 to the SW crossing. The extensions sit on the centre side of the crosswalks and belong to a single base. Revised after the first review: an earlier slanted version formed a zig-zag. After a second review, each L-shaped wall and its crossing piece moved a fixed 40 u (`ROAD_WALL_SHIFT`) along the road toward the centre, with no setting. This widens the walkable gap between the wall's corner and the base's bank arc. The crossing pieces now sit 320 u from the centre instead of 360 u.
6. **Park edges** — A bank arc that ends at the edge strip continues along that strip toward the park corner. At NW, P1 runs along the top edge and P4 down the left edge. At SE, P2 runs along the bottom edge and P3 up the right edge. The two ends at each corner leave `parkCornerGap` of clear space (default 100 u, range 40–300, step 5) so a carrier can still hop onto a boat there.
7. **Unchanged** — Gate spurs, island rings and their gaps, the raise warning, bollard visuals, and all Prototype 26 terrain and prizes. The settings screen and HUD key state the new rule.
