# Grab and throw in party brawlers

Research for the X39.15 grilling session (2026-10-11). Question: how do other brawlers and party games handle grabbing and throwing other players, especially in 4-player free-for-all?

Developer statements on this are rare. Most mechanics below come from wikis, guides and forums. No Sakurai column or GDC talk on grabs in free-for-all turned up, so section 3 is a synthesis, not a citation. Claims marked **[memory]** could not be verified online.

## 1. Approaches

| Approach | Examples | Effect on 4-player flow |
| --- | --- | --- |
| No grab; guard is beaten some other way | Rivals of Aether 1 replaced grabs and shields with a parry, reportedly to cut defensive options and animation scope ([source](https://ogiuemaniax.com/tag/rivals-of-aether/)); Rivals 2 brought them back. TowerFall: dodge and head-stomp, nobody is ever held ([source](https://www.pressreader.com/australia/edge/20140410/283214441171723)). Brawlhalla: no grabs or shields, thrown weapons instead ([source](https://brawlhalla.com/news/patch-2-23)). | Fastest and easiest to read; no time held. Something else has to beat guard. |
| Grab beats guard, then a short throw | Smash Bros. Smash 64 throws automatically after about 1 s. Later games hold the victim for 90 + 1.7 × damage% frames, cut 8 frames per mash input ([source](https://www.ssbwiki.com/Grab), [source](https://www.ssbwiki.com/Grab_release)) | The hold is the weak spot: in free-for-all a third player hits the pair. Smash calls multiplayer grabs "especially risky". |
| Knock down first, then carry | Gang Beasts, Party Animals, Bomberman 64 (stun, then lift and throw) ([source](https://primagames.com/gaming/how-to-wake-up-faster-in-party-animals), [source](https://tasvideos.org/GameResources/N64/Bomberman64)) | Long stretches with no control. It works because those games sell slapstick; players call 5–6 s knockouts unfair ([source](https://steamcommunity.com/app/1260320/discussions/0/3881597531958840526)). |
| Grab as a short tug that steals an objective | Fall Guys: grabbing slows the grabber, and it steals tails and eggs ([source](https://www.gfinityesports.com/article/fall-guys-how-to-grab-guide-ps4-pc)) | Liked when it takes something; resented as griefing when it only holds people back ([source](https://steamcommunity.com/app/1097150/discussions/0/4336358006699724203)). |
| Throw objects, not players | Overcooked **[memory]**, Moving Out ([source](https://www.gfinityesports.com/article/moving-out-review-team-17-game-pass-ps4-switch-xbox-one)), Bomberman's Power Glove ([source](https://www.randomhoohaas.flyingomelette.com/bomb/ds-1/game.html)) | Pressure comes from objects; nobody loses control of their character. |
| The victim becomes a projectile they steer | Knockout City ball form ([source](https://news.xbox.com/en-us/?p=149702)) | The time out of play is just a short flight, but it adds collateral chaos. |

Crowd control in general: Overwatch's director said losing control "generally doesn't feel good", and Overwatch 2 cut most crowd control because stacked effects felt like a pinball machine ([source](https://us.forums.blizzard.com/en/overwatch/t/upcoming-experimental-card/492012/1), [source](https://www.pcgamesn.com/overwatch-2/crowd-control)).

## 2. Anti-frustration techniques

- **A hold cap, or no hold:** Smash 64 throws automatically; later Smash games have a minimum hold that mashing shortens.
- **Grab immunity after a release:** about 60–70 frames in Smash 4 and Ultimate. A grab also misses a target thrown or released in the past second, added specifically against chain grabs.
- **No grabbing anyone already in a grab** (Smash).
- **Release when the grabber is hit** (Smash), or when the carrier's stamina runs out (Party Animals).
- **Throw invulnerability against third parties** (Smash).
- **Victim agency:** mash out, move against the pull (Fall Guys), steer in flight (Knockout City).
- **The grabber pays:** slower movement (Fall Guys), recovery after a missed grab (Smash).
- **A visible countdown:** Ultimate flashes a held fighter yellow in the last 3 s.
- **Mutual grabs cancel:** Ultimate's grab clash.
- **Gate the grab behind a won exchange:** knock down or stun first (Party Animals, Gang Beasts, Bomberman 64).

## 3. Why free-for-all makes grabs worse (synthesis)

- **Third-party punishment:** a grab ties up two players, and a third gets a free hit on both or steals the kill.
- **Time held multiplies:** with 4 players someone is nearly always held.
- **Readability collapses:** overlapping bodies hide who holds whom and where the throw goes.
- **The rock-paper-scissors breaks:** "grab beats guard" needs a one-on-one read. In free-for-all, people guard against the crowd, so grabs punish them for being attacked by someone else.

## 4. How it shaped X39.15

X39.14 had nearly every high-friction feature on the list: a 2 s hold, a grab that works on anyone, rescue by any hit, bowling that hurts bystanders, and 0.6 s immunity counted from release. The grilling session agreed a build that switches between three grab modes in the lobby:
- **Current:** X39.14 as the control.
- **Snap:** Smash 64's short fixed throw, untouchable during the windup, with a clash rule and immunity counted from landing.
- **None:** objects only.

It also adds a "guard-breaker only" option and turns bowling off by default. See the [X39.15 spec](../Specs/shipped/X39.15-grab-modes.md).
