# Prototype 28 — map readability pass

Source: `prototypes/27-integration.html` → `prototypes/28-integration.html`.
Decisions agreed with the designer on 2026-09-24 (grilling session). All Prototype 27 rules remain established except where decisions 12–13 change the shore bollards and park corners.

## Scope

Make the City map more readable and coherent, and prettier within a prototype style. Water regions, prize spawns, base regions, and road walls are identical to Prototype 27. The only new feedback is the car exit telegraph. After the first review, shore bollards moved onto the waterline and the park corners closed (decisions 12–13). These are the only geometry changes, and they depart from the original "presentation only" scope.

## Decisions

1. **Style** — Clean, cartographic, near-flat. Ground is muted and low-contrast; saturation is reserved for players, prizes, bases, and hazards. At most a subtle shadow under moving things.
2. **Bases** — The real banking and spawn-protection rectangle is drawn as a strong owner-coloured pad (tint, thick border, label). The rest of the island is neutral land. The triangle marker is removed.
3. **Bollard lines** — Lowered bollard lines are always visible as faint lines in the owner's colour, at `bollardLineOpacity` (default 0.30, range 0–0.6; 0 hides them as in Prototype 27). Shared median crossing pieces alternate dashes in both owners' colours. Raised bollards keep their solid-post look.
4. **Ground hierarchy** — Lightness carries rules; hue carries place. All safe land (plaza, parks, islands) sits in one light band. The road is clearly darker. Parks and the median get a soft muted green close in value to the plaza. Crosswalks become faint zebra marks with no red pads.
5. **Water** — Faint clockwise chevrons drift on the river loop only; ponds and island rings are still. A crisp, lighter shore edge replaces the sandy hatched band. Boats are flat light decks with a darker rim and a bow point.
6. **Prizes** — Gold is reserved for prizes. Prizes are larger, with a dark outline and a white numeral, and the 3-point tier is clearly bigger. Resting prizes have a slow idle pulse. Each prize spawn has a faint ground marker.
7. **P4 colour** — P4 Gold becomes P4 Violet.
8. **Layout** — The arena fills the viewport height, with a slim sidebar and a condensed three-line rules key.
9. **Traffic** — Cars are simplified light shapes with a darker windshield band. Where the road emerges from under the river, the lane brightens `carTelegraphLead` seconds before a car appears (default 0.6, range 0.2–1.5, step 0.1), with a live preview in settings.
10. **Players** — Dark outline, clear facing notch, and a gold ring on carriers.
11. **Unchanged** — Lobby, settings, and results styling (apart from P4's name and colour), statistics, and JSON formats. Existing settings previews use the new map rendering.

## Review fixes (2026-09-24)

12. **Shore bollards on the waterline** — Bank arcs, their edge-strip runs, and island rings have their post centres on the waterline, so a carrier loses only the posts' half-width (11 u) of land. When the channel is narrower than about 76 u, the posts move inland just far enough to clear a carrier riding a passing boat (`shoreInset`).
13. **Closed park corners** — The edge-strip runs continue into the NW and SE park corners and meet there. `parkCornerGap` is removed, and imported JSON that still has it ignores the key. This replaces the Prototype 27 corner-gap rule. Owner-only blocking still leaves every carrier the other park edge for boat hops.
14. **Drawing fixes** — The tunnel telegraph starts inside the tunnel and is drawn over the tunnel shadow, so it meets the slanted lip without a gap. Each zebra is centred between the median crossing posts' inner edge and the road railing's inner end (about 421 u from the centre); the railings keep their gaps. "VACANT" is centred in its pad. The 3-point spawn ring and idle pulse stay inside the median.
15. **Ghost posts** — Lowered bollards are drawn as the exact posts that will rise, at the same positions, spacing, and size, faded to `bollardLineOpacity` with a light rim so they read over water. This supersedes the faint lines in decision 3. Warnings pulse the posts; raised bollards are solid posts on a dark bar. Shared median pieces alternate post colours. Posts are spaced evenly (about 23 u) along each whole section, so arcs and straight runs match.
