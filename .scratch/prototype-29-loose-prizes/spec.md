# Prototype 29 — loose-prize return and bollard retract delay

Source: `prototypes/28-integration.html` → `prototypes/29-integration.html`.
Decisions agreed with the designer on 2026-09-24 (grilling session). All Prototype 28 rules remain established.

## Loose-prize return

1. **Scope** — A prize is loose when it has left its spawn and rests on land or rides a boat. A prize at its spawn (fresh, or returned by a splash or respawn) has no timer and waits indefinitely.
2. **Timer** — The timer starts when the prize comes to rest after a drop, a knock-loose, a death drop, a swap drop, or a throw landing. Picking the prize up clears it, and each new drop or landing restarts it. A prize caught mid-air never starts one.
3. **Expiry in regulation** — The prize leaves play and respawns at its spawn after that slot's respawn delay, with the normal spawn telegraph.
4. **Expiry in Final Delivery** — The prize leaves play for good, like a banked prize.
5. **Visual** — A gold ring drains clockwise around each loose prize and blinks for the last 3 s. Prizes at their spawn keep the idle pulse. Expiry shows a gold poof.
6. **Settings** — `looseReturnEnabled` (checkbox, default on) and `looseReturnTime` (5–60 s, step 1, default 15) sit in the Prize respawns group. The slider is disabled while the checkbox is off.
7. **Stats** — `prizesTimedOut` is credited to the last holder and exported in results JSON. The results table shows it as "Splashed / timed out".

## Bollard retract delay

8. **Triggers** — When the owner stops carrying through a drop, a throw, a knock-loose, or death, raised bollards stay up for `bollardDelay` before sinking. Banking lowers them immediately. If the owner stops carrying during the raise warning, before the bollards are up, they drop without a delay.
9. **Duration** — `bollardDelay` is shared and relabelled "Raise / retract delay". At 0 s, bollards rise and sink instantly.
10. **Throws** — Bollards stay up while the prize flies, and the countdown starts when it lands.
11. **Blocking** — Retracting bollards block exactly like raised ones, including stopping the thrower's own thrown prizes.
12. **Look** — Retracting posts stay solid while their colour cores flicker. A "BOLLARDS ↓ 0.4" label appears near the base. If the owner picks up a prize during the delay, the bollards stay up with no new warning.
