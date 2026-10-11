# Warm-up lobbies in party games

Research for the X39.17 grilling session (2026-10-11), candidate C9. Question: how do local party games and brawlers replace a static character select with a playable lobby, and what goes wrong?

Web coverage of lobby UX is thin; much of what follows comes from wikis and forums. No lobby-specific source turned up for Fall Guys, Gang Beasts' select, Lethal League, Heave Ho, Rubber Bandits, Pikuniku, Boomerang Fu, TowerFall or Smash; those use ordinary menus or select screens as far as could be checked. Claims marked **[unverified]** could not be confirmed online.

## 1. What games do

| Game | Join | Pick | Start | Teach |
| --- | --- | --- | --- | --- |
| Ultimate Chicken Horse (Treehouse) | Press Jump at the "Shared Controller Couch" to add a cursor or player, up to 4 | A cursor hovers over an animal at the base of the tree; press Jump | Each player stands still on a level's platform; a countdown runs, then a random pick among voted platforms ("Random" counts as a vote). Online, the host can force a start by standing on a level button for 20 s, reset by joins | The hub is content: custom levels underground, mystery-box icons advertise unlocks ([source](https://ultimate-chicken-horse.fandom.com/wiki/Treehouse)) |
| Duck Game | Each player spawns in a small personal room; a 5th pad joins on Start and the camera opens a new door | Team and profile inside the room | — | Players grab a shotgun in the room; a review calls it "tutorial and chaotic appetizer" ([source](https://www.rgcd.co.uk/2014/09/duck-game-ouya.html)) |
| Stick Fight | A/X on a pad; keyboard-only local play was initially unsupported | — | The lobby is a fight: the match starts when one player is left standing (forum report) ([source](https://steamcommunity.com/app/674940/discussions/0/1519260397779849675)) | The fight itself |
| Overcooked 2, Moving Out | Select screen | Cycle and confirm | Everyone drives one vehicle on an overworld and drives to a level; players argue over who drives | Overcooked added a separate Practice mode (count-up timer, no order expiry) ([source](https://blog.uat.edu/art-analysis-overcooked-2), [source](https://twinfinite.net/guides/moving-out-play-splitscreen-co-op-multiplayer/)) |
| Splatoon 3 lobby, the Shoal | — | Weapon swap on + at any time | Talk to the Front Desk NPC | Test range with moving squid dummies that show damage numbers, and a reset that clears ink ([source](https://splatoonwiki.org/wiki/Test_Range), [source](https://splatoonwiki.org/wiki/The_Shoal)) |
| Rocket League | — | — | Matchmaking runs in the background | Free Play while waiting; Training tab sets game speed, boost and resets ([source](https://www.epicgames.com/help/c-202300000001622/c-202300000001682/online-free-play-rocket-league-a202300000010866)) |
| Knockout City | — | — | Matchmaking status shown | "Hideout" to practise throws before each match ([source](https://www.godisageek.com/reviews/knockout-city-review/)) |
| Brawlhalla | — | Menu-driven | — | Training room toggles damage, stun, hitboxes and item spawns; players wanted a fully passive dummy and used a human instead ([source](https://brawlhalla.wiki.gg/wiki/Training)) |
| Party Animals | Extra local players press RT | — | Vote among 3 maps | A separate corgi NPC tutorial; a reviewer felt it didn't carry into match skill ([source](https://primagames.com/tips/how-to-play-party-animals-couch-co-op), [source](https://xboxaddict.com/Staff-Review/14894/Party-Animals.html)) |
| Human Fall Flat | Hold Menu on the second pad before the title screen | — | — | Players report device mis-assignment, with two pads driving one body ([source](https://steamcommunity.com/app/477160/discussions/1/1743355067124770724/)) |
| Gang Beasts | — | — | — | Destructoid called the lobby "alpha-like"; in matches, players get stuck out of sight and everyone waits out the clock ([source](https://destructoid.com/?p=209786)) |

## 2. Patterns for a 2–4 player fixed-screen push-and-throw brawler

1. **Join by pressing a button, and appear in the room at once.** Make it obvious which device owns which body, and show a ghost for each free slot.
2. **Pick by touching things in the world** (wardrobes, racks), not with a cursor. Keep colour tied to the slot so readability never depends on the pick.
3. **Start by standing in a zone with a countdown** (UCH). Everyone joined must be in it; stepping out cancels.
4. **Protect the zone from shoving.** In a push game, opponents will knock people out of it. Make occupants unhittable, add a grace period, or make it a capped, deliberate joke.
5. **Stop one player stalling.** Options: a force-start after N seconds of majority (UCH), or an over-the-head "Undecided" sign so the room can see who's holding things up.
6. **Prevent accidental starts:** at least 2 players, a countdown long enough to step off (about 3 s), and the zone away from the spawn.
7. **Let lobby play teach.** Dummies that show feedback (Splatoon's damage numbers) and a reset.
8. **Deliver tips by proximity, one verb per station, short lines** — from signs or an NPC. Separate tutorials don't stick (Party Animals).
9. **Change match options physically** (levers, placards showing the current value), but keep fine tuning behind one door to the existing settings screen so it stays exportable.
10. **Everyone must stay visible.** On one fixed screen nobody drifts off, but tall props must not hide players, and there should be no hiding spots.
11. **Show state in the world**, such as the current mode on a placard; returning to the lobby after a match doubles as the restart flow.

**Pitfalls:** griefing the start zone, unanimous-ready vetoes, accidental starts near spawn, one-driver vehicles, unclear device mapping, tutorial NPCs nobody reads, and settings only reachable through the world.

## 3. How it shaped X39.17

- **Join:** drop-in from the recruitment bus, with a "press to enlist" ghost per free slot (patterns 1, 10).
- **Pick:** Wardrobe booths for species and lockers for the loadout; colour stays with the slot (2).
- **Start:** every joined player on the ready stage, at least 2, 3 s countdown that a lever, loadout change or step-out cancels; the stage is far from the spawn (3, 6).
- **Griefing:** nobody inside the stage can be hit, pushed or thrown (4). An UNDECIDED sign shows who's missing; force-start exists but is off by default (5).
- **Teaching:** four instructors deliver one tip at a time by proximity at stations with straw dummies that pop damage numbers (7, 8).
- **Options:** Traffic and Grab levers with placards; designer tuning stays on the settings screen (9).
