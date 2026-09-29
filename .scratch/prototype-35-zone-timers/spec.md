# Prototype 35: Zone Timers

Source: `prototypes/34-integration.html` → `prototypes/35-integration.html`.
The designer agreed these decisions on 2026-09-29 in a grilling session.

This prototype replaces zone points with per-player fill timers, removes grab and throw, and replaces the knockback input lock and daze with limited steering. Everything else in Prototype 34 is unchanged: round wins to match, the lobby, the pause menu, restart flow, traffic, furniture, and the arcade UI.

## Removed

- Grab and throw are removed completely: the code, the Grab & Throw settings section and its preview, the held and holding card states and ring, and the `grabs`, `throws`, `throwKills`, and `timesGrabbed` statistics. Push always lunges.
- The daze after knockback is removed with them (`dazeDuration`).
- The round clock (`regulation`) and sudden death are removed. The results JSON no longer records `suddenDeath` or `tiedLeaders`.

## Knockback steering

**GDD / established-rule deviation:** knockback no longer locks input completely.

- While knocked back, the player's movement input turns the slide's direction toward the held direction by at most `knockbackSteerRate` degrees per second (default 120°/s, range 0–360). 0 restores the full lock.
- Steering adds no speed. The slide keeps its speed and its usual friction.
- Players cannot Dash or Push during knockback. Facing does not change during the slide; it follows input again once the slide ends.
- Repeat-push immunity and momentum-based push force are unchanged.
- The Movement & Push settings get a preview of a standing push's slide path with no steering and with full steering either way.

## Zone timers

- Each player has a fill timer. It fills while that player is alone in the zone.
- The first player to reach `zoneFillTime` (default 20 s, range 5–60) wins the round. The round ends before any other simulation in that step and the arena freezes.
- A player in a contested zone is paused: no fill and no drain.
- A player outside the zone, including while dead, drains at `zoneDrainRate` seconds of fill per second (default 0.25, range 0–2). A timer never drops below 0.
- The king and eviction credit work as in Prototype 34.
- With no round clock, constant contesting can stall a round. This risk was accepted.

## HUD and feedback

- Player cards replace the score with a fill bar and seconds, for example "12.4 / 20". The bar shows whether the timer is filling (glowing), paused (contested stripe), or draining (dimmed).
- The zone badge shows the lone holder's fill as its progress ring.
- The zone stays floor paint only.
- Feedback: a zone pulse and soft tick at every 5 s of fill, then a tick each second over the last 3 s. A low tone plays when a player with fill starts draining.

## Statistics and results

- `score` is the fill in seconds at the round's end, rounded to one decimal. The winner has `zoneFillTime`. Results are sorted by it.
- New statistic: `timeDrained`, the time spent losing fill.
- Evictions and traffic kills caused remain.
