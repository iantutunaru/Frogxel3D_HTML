# Prototype 36: Block

Source: `prototypes/35-integration.html` → `prototypes/36-integration.html`.
The designer agreed these decisions on 2026-09-29 in a grilling session.

This prototype adds a held Block with stamina to Prototype 35. Everything else is unchanged: zone fill timers, traffic, furniture, the arcade UI, the pause menu, and restart flow.

**GDD deviation:** the GDD has no held block. Its closest mechanic is the consumable Shield pickup. Block follows the GDD guardrail that protected players should not use invulnerability offensively.

## Input

- Block is held: H on the WASD keyset, `,` (Comma) on the Arrows keyset, and R1 (standard-mapping button 5) on a gamepad.
- The join cards list Block with the other controls, and the join rules gain a "Hold to block" tile.

## While blocking

- The player is planted: no walking and no knockback steering. Movement input still turns their facing.
- Dash and Push are disabled. Presses made while blocking are dropped, not buffered. Dash cooldown and push recovery keep counting down.
- Pushes cannot move a blocker, from any direction. Cars still kill them.
- A push lunge that reaches a blocker stops against them and counts as a miss. The blocker loses `blockHitCost` stamina, and the bubble flashes with a thud.
- A planted blocker is anchored in body collisions: a walking player who bumps them takes the whole separation. Dashing and knocked-back bodies still yield to everyone, as before. This was an implementation decision that follows from "can't be pushed".

## Raising block mid-motion

Block can be raised at any time, including during a slide, a dash, a push lunge, or push recovery.

- **Slide:** knockback friction is multiplied by `blockSlideFriction` while block is held.
- **Dash:** the rest of the dash moves at `blockMotionScale` of its speed. Its duration is unchanged, so it covers less distance. Hurdle landing still applies.
- **Push lunge:** the push is cancelled. The lunge keeps travelling at `blockMotionScale` of its speed. It counts as an attempt and a miss, push recovery still applies, and it stops against any player it meets.

## Stamina

Stamina runs from 1 (full) to 0.

| Setting | Default | Meaning |
| --- | --- | --- |
| `blockDuration` | 2.0 s | Continuous hold that empties full stamina |
| `blockRegenTime` | 3.0 s | Refill from empty to full |
| `blockRegenDelay` | 0.4 s | Wait after release before refilling starts |
| `blockStartCost` | 0.10 | Stamina paid on each raise |
| `blockHitCost` | 0.35 | Stamina paid per push absorbed |
| `blockBreakTime` | 2.0 s | Lockout after the block breaks |
| `blockSlideFriction` | 3× | Knockback friction multiplier while blocking |
| `blockMotionScale` | 0.4× | Dash and lunge speed after block is raised mid-motion |
| `blockBubbleRadius` | 1.8× | Bubble radius at full stamina, in player radii |

- When stamina reaches 0 from holding, raising, or a hit, the block breaks. The player gets a `blockBreakTime` lockout, then stamina refills from empty with no extra delay.
- After a break, the player must release and press block again. Holding through the lockout does not re-engage it.
- Raising with less stamina than `blockStartCost` breaks the block at once.
- Stamina is full, with no lockout, at round start and on respawn.

## Feedback

- While blocking, a white glowing bubble surrounds the player. Its radius shrinks from `blockBubbleRadius` toward the centre as stamina drains. It flashes on each absorbed push and shatters into shards, with a glass-crack sound, when it breaks. Raising block plays a soft tone.
- The HUD card shows a thin white stamina bar only while stamina is below full. The bar turns grey and cracked during the lockout, and its space is always reserved.
- The card's single status icon becomes a shield labelled BLOCK while blocking, and a cracked shield labelled BROKEN during the lockout. Both outrank the zone states; only death outranks them.
- The F3 debug overlay shows exact stamina, lockout, and refill delay.
- The settings screen gains a Block section. Its looping preview shows a raise and early release, the refill delay, a refill, a hold with an absorbed push until the block breaks, the lockout, and a full refill. It also reports how far blocking brakes a standing push slide and a dash.

## Statistics

`pushesBlocked`, `blocksBroken`, and `timeBlocking` join the per-player statistics under a "Block" results heading and in the results JSON.
