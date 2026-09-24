# Prototype 32: City Roads

Source: `prototypes/31-experiment-01-open-plaza.html` → `prototypes/32-integration.html`.
The designer agreed these decisions on 2026-09-24 in a grilling session. The designer's sketch indicated intent, not placement. Every lane and position is exact and mirror-symmetric.

## Promotion

Experiment 31-01 Open Plaza is promoted to the integration line. Its rules are now established. There is no water, boat, bollard, fence, safe point, or guided dash. Cars are the only lethal hazard, and every dash is straight. Drops and throws rest where they land.

The designer confirmed the rule that Experiment 31-01 had left open. A dead carrier's prize rests where they died, even on a road, until the loose-return timer sends it home.

## Avenue (NE–SW)

- There are three 80u lanes per carriageway, centred 102, 182, and 262u from the centre line. Each road edge has an 8u shoulder.
- The median is unchanged at 96u. The road is 620u wide, up from 460u. The nearest base pad corner is 111u from the road edge.
- The zebras stay at `CROSSWALK_ALONG = 421` and cross all three lanes. Their stripes are symmetric about the median.
- The median no longer holds prizes.

## Corner streets (NW and SE)

- Each street is straight, parallel to the avenue, and two-way. It has one 80u lane each way and a dashed centre line, but no median. Including shoulders it is 176u wide.
- Each street runs edge to edge. Tunnel mouths, shadows, lips, and the lane telegraph match the avenue. Each lane runs a car length past the arena edge.
- `cornerRoadDistance` (default 840u, range 760–1000) is the distance from the arena centre to the street's centre line, measured along the NW–SE diagonal. It moves both streets symmetrically. At the default, the base-side edge is 80u, measured perpendicular, from the nearest pad corners: the top and left pads in NW, and the bottom and right pads in SE. At 760 it touches them.
- The lane direction follows the avenue's convention. On every road, the NW-side lane runs SW and the SE-side lane runs NE. The layout therefore has half-turn symmetry and mirrors across the NW–SE diagonal.
- `cornerCarSpeed` and `cornerCarSpawnInterval` set the streets' own traffic, defaulting to the avenue values. `carSpawnJitter` and `carTelegraphLead` are shared by every lane.
- Each street has one visual-only zebra, centred where the street crosses the NW–SE diagonal.

## Parks and prizes

- The parks are removed. The corner triangles beyond the streets are plain plaza.
- There are two 1-point prizes on the NW–SE diagonal, one in each corner triangle, plus the unchanged 3-point centre prize. That is 5 points on the map, down from 7. Rounds are timed, so no target needed scaling.
- `cornerPrizeDistance` (default 1070u) replaces `parkPrizeDistance` and is measured from the centre along the diagonal. The default places the prize at the triangle's visual centre, about (143, 143), which is equally far from both walls and the street edge.
- The effective distance is clamped. The 40u spawn ring must stay clear of the street edge, and the prize must stay at least `GROUND_EDGE` + 40u from the walls. The prize preview reports any clamping.

## Settings, statistics, and export

- These settings are removed: `parkPrizeDistance`, `medianPrizeDistance`, `prizeDelayNE`, and `prizeDelaySW`. Older JSON imports and silently ignores them.
- These settings are added: `cornerRoadDistance`, `cornerPrizeDistance`, `cornerCarSpeed`, and `cornerCarSpawnInterval`.
- The Traffic group has a two-lane timing preview, with the avenue on top and the corner streets below. It also has a layout minimap showing street, pad, and triangle clearances.
- The statistics are unchanged from Experiment 31-01. The results `prototype` field is `32-integration`.

## Verification

`node .scratch/prototype-32-city-roads/check.cjs` runs these checks:

- whole-script syntax, the default settings round trip, an older-settings import, and snapping for the new settings
- the layout geometry: centres, clearances, and the prize position
- 6 avenue lanes and 4 street lanes, each with a half-turn twin and a mirror across the NW–SE diagonal
- zebra stripe symmetry
- per-road lane speeds
- street and avenue kills, with the median and the prize spot staying safe
- prize clamping as the street moves
- the carrier death drop and the loose timer
- a scripted four-player round to `roundEnd`, which also draws and runs the previews

A browser load at 1280×720 rendered the arena, the settings previews, and the tunnel mouths.
