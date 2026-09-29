# Experiment 33-01: King of the Hill

Source: `prototypes/33-integration.html` → `prototypes/33-experiment-01-king-of-the-hill.html`.
The designer agreed these decisions on 2026-09-29 in a grilling session. The Prototype 33 rules stand except where this spec changes them.

This experiment asks whether City traffic, Push, and Dash support a short, combat-focused King-of-the-Hill mode with no safe ground. It stays outside the integration sequence until playtests answer that question. It replaces the unbuilt Crown Control draft, which was deleted.

## Intentional GDD deviations

- A central scoring zone replaces prize collection and banking. There are no prizes of any tier.
- Regulation defaults to 60 seconds. There is no Final Delivery.
- A tied round goes to sudden death instead of a replay.
- Bases become small circular spawn points with no scoring role.
- Players can grab and throw rivals who are sliding or dazed (toggleable).

## Zone and scoring

- A static circle at the arena centre. `zoneRadius` defaults to 150u (range 90–240u), with a live preview. At 240u it still stays within the avenue.
- A player is in the zone when they are alive, not held, and their centre is inside the circle.
- Only a player alone in the zone scores. When two or more players are inside, nobody scores.
- Scoring is one point per completed second. Fractions carry over between visits within a round and reset each round.
- Drawing: a translucent tint on the asphalt and a ring drawn above traffic. Empty is neutral white. With a lone scorer it fills with that player's colour and shows a progress arc to their next point. Contested shows pulsing white-and-grey stripes. Gold stays unused.

## Round and match flow

- Regulation is 60 seconds of live play. The highest score wins the round. The match is first to `roundWins` (default 2).
- If the leaders are tied when time runs out, sudden death starts. Everyone keeps playing. Only a point from a tied leader ends the round. Other players still contest and push, but they cannot score.
- Dying costs only time (`respawnDelay`, default 2 s).
- The established fixed-step, freeze-on-round-end, and pause rules carry over from Prototype 24.

## Map

- The green median is gone. The avenue has six 80u lanes, three each way, meeting at a solid double centre line through the zone. It is 496u wide instead of 620u.
- The inner lanes stay sport-only and run through the middle of the zone. Other lanes mix trucks in at `truckChance`.
- Traffic speed and timing keep the Prototype 33 values and controls.
- The corner streets stay. The corner triangles are empty (future power-up spots) apart from existing furniture.
- Lanes, zebras, spawn points and the zone remain symmetric under the half-turn and under reflection across the NW–SE diagonal.
- Furniture keeps the Prototype 33 layout rules. Avenue-edge pieces follow the narrower avenue. A piece is hidden if it would crowd a spawn point instead of a pad.

## Spawn points

- Each spawn point is a circle centred where the Prototype 33 pad centre was. Its radius is twice the player's drawn radius (about 41u).
- Spawn protection lasts until the player's centre leaves the circle. Round-to-round spawn assignment is unchanged.
- `baseWallInset` is removed.

## Removed

Prizes, carrying, Drop and its input, prize throws, loose-prize return, prize respawn settings, `cornerPrizeDistance`, and `finalDelivery`. Push remains Push. Combat values are unchanged from Prototype 33.

## Grab and throw

`grabThrowEnabled` (default on) toggles this whole section.

- A player can be grabbed while sliding from knockback, and during a daze after the knockback stops. `dazeDuration` defaults to 0.25 s (range 0–1.5). While dazed the player stands still with no input. The daze exists only while grabbing is enabled.
- Pressing Push with a grabbable rival within `grabRange` (default 18u beyond both bodies' edges, range 0–60) grabs the nearest one instead of lunging. Grabbing ignores push recovery, so a pusher can follow up on their own push. Grabbing someone mid-slide stops their knockback.
- While holding, the holder moves at `holdMoveScale` (default 85%) and cannot Dash. The held player is carried in front of the holder and does not count as in the zone. They still collide with traffic and can die.
- Pressing Push again throws in the facing direction. The throw is knockback at `throwForce` (default 1400), with the usual slides, obstacle slams, knockback immunity, and no chain reaction. A throw starts push recovery.
- The holder lets go automatically after `holdMaxTime` (default 1.5 s). A push that lands on the holder, or the holder's death, also releases the held player.
- A released or thrown player cannot be grabbed again for `regrabImmunity` (default 1.5 s).
- The settings preview shows grab reach, the grab window after a standing push, and push versus throw distance.

## Statistics

The shared fields remain. Score, deaths, and pushes landed are real. Prizes banked, prizes dropped, carrier interceptions, and time spent carrying are always 0, and are never reused for other data.

A "King of the Hill" results heading adds:

- time in zone
- time scoring
- time contested
- evictions: the last player to hold the zone alone leaves it because of your push, throw, or grab, or dies to traffic during knockback you caused. They keep that status while others contest the zone, because an attacker usually has to step in, and so contest it, before the push lands.
- traffic kills caused (a death during knockback you caused, or while you held them)
- grabs, throws, and throw kills
- times grabbed

The "City" heading keeps obstacle slams, truck deaths, and sport-car deaths. Each round in the results JSON records whether it went to sudden death, and who was tied.

Importing a Prototype 33 settings file accepts the shared values and lists the retired keys it ignored.

## Playtest questions

1. Can anyone hold the zone for long, or does traffic plus pushing make it a scramble?
2. Does contest-blocks-scoring create fights rather than stalemates?
3. Does 60 s produce several lead changes?
4. Is grab-and-throw worth its complexity? Compare with the toggle off.
5. Is the dash back from spawn too long or too short a penalty?
