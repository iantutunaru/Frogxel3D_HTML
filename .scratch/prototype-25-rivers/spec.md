# Prototype 25 — rivers, ponds and boats

Source: `prototypes/24-integration.html` → `prototypes/25-integration.html`.
Decisions agreed with the designer on 2026-09-24 (grilling session). All Prototype 24 rules remain established.

## Scope

Replace the base ring roads and the NW–SE underpass road with water. Add boats. Carriers must use boats to cross water; empty-handed players can dash over the channel.

## Decisions

1. **Jump = Dash** — No new action. A carrier's dash is refused at the bank when it would cross open water bank-to-bank. Carrier hops that land on a boat, or start on a boat and land on the bank, are allowed. Refusal uses the existing unsafe-dash feedback.
2. **Drowning** — Walking keeps the whole body on land: the bank acts like a wall and players slide along it. A player whose centre is knocked over open water (not a boat) drowns immediately: counts as a death, normal respawn, carried prize resets.
3. **Layout** — One continuous river loop near the map edges that bulges inward around each base where the ring road was. Water flows clockwise, including across the NE and SW map edges, so the NE–SW road cannot be walked across there. The NW and SE corner areas left by the removed underpass road become wide pools (not dashable). Two separate ponds (no boats) sit NW and SE of the central crossing where the underpass met the overpass.
4. **Removed** — Underpass road, its cars, all traffic lights, ring roads and ring cars, and their settings. Pedestrian crossings on the old underpass arms go too.
5. **Tunnel flair** — NE–SW cars dive under / emerge from the water at the NE and SW map edges. Visual only.
6. **Boats** — 12 evenly spaced boats moving clockwise at 110 px/s (both tunable, with preview). Size 3 player diameters long × 1 wide. Anyone may board. Riders move with the boat and walk freely on it; the boat's edges act as walls (no walking off). Only a push can send a rider overboard.
7. **Bollards** — Keep the plaza funnel bollards and the crossing bollards on the NE–SW road. Remove the ring-arc bollards, the crossings on the old underpass arms, and the road-edge branches beside the ponds. Add a bank arc along the plaza shore facing each base, owned by that base: two equal pieces around an opening (±0.15 rad) centred on that shore, running from the pool bank to the road edge with the end bollards just touching both (no walkable gap). Funnel branches are shortened (60/70 u instead of 90/105 u) so a walkable gap separates them from the bank arcs. Each base island has a bollard ring just inside its bank, map edge to map edge, with two gaps at ±45° from the plaza-facing direction (`islandGapWidth`, default 120 u clear, range 80–200). All base bollards rise only while that base's player carries a prize; raised bollards also block dashes, so carriers ride the boat to a gap.
8. **Prizes and water** — A thrown or dropped prize that ends in water, or whose throw path crosses water, splashes and resets to its spawn. A prize that lands on a boat stays on (and rides) the boat.
9. **Channel width** — 90 px default, tunable 60–106 with a dash-across preview. Ponds use the same width; the corner pools are too wide to dash.
10. **Traffic** — NE–SW road runs without lights: each lane spawns every 3.2 s ± 0.4 s at 160 px/s (tunable; revised after the first playtest because 1.2 s at 245 px/s made carrying home impossible).
11. **Knockback** — Instant drowning when a knocked-back player's centre crosses water; no sliding over the channel. Push lunges stop at the water's edge.
12. **Empty-handed dash protection** — Keep the prototype 14 guided/blocked dash: near-misses are corrected onto safe ground (`dashTargetForgiveness` returns to settings), hopeless dashes are refused.
13. **Statistics** — Add `drownings` (also counted in deaths), `pushDrownings` (credited to the pusher), `boatBoardings` and `boatBoardingsCarrying`, `prizesSplashed` (also counted in prizes dropped), and `timeOnBoatCarrying`.
