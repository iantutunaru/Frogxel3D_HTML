# Lobby readability, framing and polish

Research for step 1 of the [lobby rebuild](../Specs/lobby-rebuild.md) (2026-10-13). A gap study on top of
[warm-up lobbies](2026-10-11-warm-up-lobbies-in-party-games.md), which covers join, pick and start mechanics; those are
not repeated here. Question: what makes a playable lobby read at a glance, feel low-pressure and look crafted, and how
can a code-drawn fixed-camera hub get there?

Method: the 2026-10-11 games revisited through new lenses, the three designer screenshots, and craft sources (Sakurai,
the Smash Ultimate stage talk, Xbox accessibility guidelines, Project Horseshoe, the Level Design Book). Limits: no
developer write-up turned up on the hub design of UCH, Rubber Bandits, the LBP pod, Fall Guys, Moving Out 2, Heave Ho,
Boomerang Fu, Pikuniku or TowerFall. Launch reviews describe Rubber Bandits' hub as a jail cell
([source](https://gamechronicles.com/rubber-bandits-playstation-4/)); the hideout in the screenshot is a later version
**[unverified]**. Screen-share percentages are my own estimates from the screenshots. Claims marked **[unverified]**
could not be confirmed online.

## 1. What games do

### Status, focal point and framing

| Game | Player status | "What next" focal point | Camera and room |
| --- | --- | --- | --- |
| Rubber Bandits (hideout) | Top strip: portrait, score, name in slot colour; empty slot is a grey circle | A glowing doorway under a neon ONLINE sign, with arrows pointing at it | Fixed, near-frontal, one room; characters ~24% of screen height ([ref](refs/lobby/rubber-bandits-hideout.webp)) |
| UCH (Treehouse) | Bottom strip: animal name and "Pick Level" in slot colour; free slots read "Press (A)" | None central; level placards spread across the tree | Fixed wide shot of the whole hub; characters ~3% of height ([ref](refs/lobby/ultimate-chicken-horse-treehouse.webp)) |
| LittleBigPlanet (pod) | Single player; a radial menu on the side | Three labelled planets, the middle one lit | Fixed, frontal, enclosed cabin; Sackboy ~20% of height ([ref](refs/lobby/littlebigplanet-vita-pod.webp)); the PS3 pod is a navigation hub ([source](https://giantbomb.com/wiki/Objects/Pod)) |
| Smash Bros (select) | Port panels at the bottom; unjoined slots are dimmed, joined ones coloured ([source](https://mechanicsofmagic.com/2023/04/20/short-exercise-visual-design-of-games-26/)) | The roster grid; equal portrait sizes keep the pick neutral | Menu, no room. Tilting the C-stick turns the screen: "goofing around" gets a response ([source](https://sourcegaming.info/2016/06/07/rethinking-your-menus-sakurais-famitsu-column-vol-138/)) |
| Splatoon 3 (lobby) | Menu overlay | A walkable room replacing a name list; reviewers found it confusing at first, and the locker area hidden behind frosted glass ([source](https://www.techradar.com/features/splatoon-3s-best-new-feature-is-an-absolute-game-changer)) | Free third-person camera ([source](https://nintendolife.com/reviews/nintendo-switch/splatoon-3)) |
| Knockout City (hideout) | Matchmaking status | Practice dummy and every special ball | Rooftop hangout; Shacknews called it one of the year's best pre-game lobbies ([source](https://shacknews.com/article/128164/shacknews-best-sports-game-of-2021-knockout-city?amphtml=1)) |
| Spelunky 2 (Base Camp) | — | Doors to the run and shortcuts | Unlocked characters "mill about", offering encouragement and advice, and you can practise "in safety" ([source](https://store.steampowered.com/app/418530/Spelunky_2/)) |
| Duck Game | One small room per player | The shotgun in your room | The camera opens a new room per joined pad (see 2026-10-11) |

### Teaching and pressure

| Game | How it teaches | Pressure |
| --- | --- | --- |
| Splatoon 3, Knockout City | Dummies that react, every tool to try, a reset (see 2026-10-11) | None: optional, untimed |
| Mario Party Superstars | The minigame's rules screen lets everyone practise before it counts ([source](https://twinfinite.net/guides/mario-party-superstars-minigames-how-practice/)); per-player ready ticks **[unverified]** | Low: practice right before use |
| Fall Guys | Rules on the loading screen sometimes clash with the background; the same text over the course flyover reads much better ([source](https://caniplaythat.com/2020/08/12/fall-guys-deaf-hoh-review/)) | Low, just in time |
| Rubber Bandits | Before each level, loot, power-ups, spawns and exits are highlighted ([source](https://gamechronicles.com/rubber-bandits-playstation-4/)) | Low, in the match |
| Mario (3D Land) | One core idea per level, introduced safely, then developed ([source](https://www.gamedeveloper.com/design/the-secret-to-i-mario-i-level-design)) | Builds gradually |
| Party Animals, Brawlhalla | Separate tutorial NPC or training menu; skill did not carry over (see 2026-10-11) | Detached from play |

## 2. Craft sources

| Source | Claim | Use here |
| --- | --- | --- |
| Smash Ultimate stage team, CEDEC 2019 ([source](https://nintendoeverything.com/super-smash-bros-ultimate-devs-on-the-art-and-graphical-style-keeping-the-file-size-low-more/)) | Foreground, midground and background layers; the standing line gets most focus; platforms and grabbable edges are lit "even if unnatural"; a fixed ~30° view, since steeper hid fighters on ledges | Light the playable and usable, not the scenery |
| Sakurai, menu column ([source](https://sourcegaming.info/2016/06/07/rethinking-your-menus-sakurais-famitsu-column-vol-138/)) | Icons and colour over text; plain intent ("Play by Yourself"); confirm every input with colour or sound; cut items | Glyph-first signs, a sting per input |
| Sakurai, effects vs characters ([source](https://www.gonintendo.com/contents/12076-sakurai-discusses-visual-effects-and-character-prominence-in-his-latest-video)) and lighting ([source](https://gonintendo.com/contents/8966-sakurai-creating-games-video-details-the-importance-of-lighting-and-atmosphere)) | Flashy effects bury characters; varied lighting makes a simple asset vivid | Juice stays smaller than the players; spend effort on light |
| Level Design Book, lighting ([source](https://book.leveldesignbook.com/process/lighting)) | Bright draws the eye, dark recedes; light the main exits; midtone albedo | The start landmark is the brightest thing |
| Disney "weenie", Rogers at GDC 2009 ([source](https://boingboing.net/2009/03/27/gamedesign-lessons-f.html/amp)) | A visible landmark pulls people towards it | One "start here" landmark |
| Xbox XAG 101 ([source](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/101)), Game Accessibility Guidelines ([source](https://gameaccessibilityguidelines.com/use-an-easily-readable-default-font-size/)) | Console text ≥ 26 px at 1080p (2.4% of height); GAG says 28 px as a minimum, not a target; outline world text so any background works | Minimums only; the references run 3–6% |
| Project Horseshoe 2017, coziness ([source](https://www.projecthorseshoe.com/reports/featured/ph17r3.htm)) | Safety, abundance, softness: warm palette without harsh contrast, warm light from a clear source, enclosed spaces, soft continuous audio, threats muted and distant | Tone recipe for a home base |
| Juice it or Lose It ([source](https://www.gamedeveloper.com/design/video-is-your-game-juicy-enough-)), The Art of Screenshake ([source](https://kenney.nl/learn/must-see-videos-for-indie-developers)) | Tweens, squash and stretch, sound and shake make plain shapes feel good | Polish at state changes is cheap in code |
| Media Molecule, Develop 2009 ([source](https://www.mcvuk.com/littlebigplanets-design-secrets-revealed/)) | One handmade material language held LBP together | Pick one material language and keep to it |

## 3. Designer references

### LittleBigPlanet Vita pod ([image](refs/lobby/littlebigplanet-vita-pod.webp))

- **Framing:** frontal, symmetrical, fixed. A cardboard cabin's arched window frames the three destinations, and
  Sackboy stands centre-bottom on a giant console, about 20% of screen height.
- **Labels:** three handwritten words (Story, Community, My Levels), about 5% of height, in one warm red; the menu
  tooltip is a separate UI style.
- **Status UI:** single player, so none; a side radial menu holds character and options.
- **Focal point:** the central globe, the largest and most lit object, directly above the player.
- **Figure–ground:** the brown, low-detail cabin recedes; the glowing planets and starfield are the only saturated
  things. Three destinations only.

### Rubber Bandits hideout ([image](refs/lobby/rubber-bandits-hideout.webp))

- **Framing:** fixed, slightly high and frontal; the room fills the frame and the three characters stand in a row in
  the middle, about 24% of height.
- **Labels:** neon or plate signs, each one to two words (ONLINE, MISSIONS, LOBBY CODE, JOIN FRIEND), about 3–4% of
  height; mode toggles are lit switches with the current option glowing.
- **Status UI:** a top strip, one slot per player in its colour (blue, green, orange) with portrait, score and name;
  the empty fourth slot is grey.
- **Focal point:** the glowing doorway, centre frame, the brightest area, with two arrows aimed at it.
- **Figure–ground:** a clean, mid-toned wooden floor with red-and-white target rugs where players stand; crates,
  dumpster, plants and sofas crowd the sides; usable things are neon or lit. Fuzzy characters pop against the warm
  green walls.

### Ultimate Chicken Horse treehouse ([image](refs/lobby/ultimate-chicken-horse-treehouse.webp))

- **Framing:** a fixed wide shot of a 2D cutaway, tree above and dirt below. Characters are tiny (~3% of height):
  the hub is a diorama menu, not a stage.
- **Labels:** many small placards (Rooftops, The Farm, Random, Credits, Shared Controller Couch), mostly 2–3% of
  height; the level preview art does most of the work.
- **Status UI:** the largest text on screen is the bottom strip, about 6% of height: "Sheep / Pick Level" and
  "Chicken / Pick Level" in slot colours, then "Press (A)" with a glyph for each free slot.
- **Focal point:** none; destinations spread evenly. The strip carries "what next".
- **Figure–ground:** strong sky/ground split and readable silhouettes, but busy; it relies on the strip.

**Takeaway.** Rubber Bandits is the closest model for a fixed-camera brawler: a room-sized frame, big characters, one
lit door, a colour strip. UCH contradicts trait 6 in the spec (a close camera); it works because its strip and level
art carry the meaning.

## 4. Patterns for a 2–4 player fixed-camera push-and-throw brawler lobby

1. **[Join] Status lives in a screen-edge strip.** One slot per player in its colour with species icon, name and
   state; free slots are grey with the join glyph and key ("Press A / Enter"). Nothing floats over heads, except a
   brief pop on join.
2. **[Ready/start] One lit "start here" landmark.** A door or stage, centre-back, the brightest and most saturated
   object in the room, with a ready slot per player that fills in that player's colour; the strip mirrors it with a
   tick. Every other prop is quieter.
3. **[All] Value hierarchy.** A clean, mid-tone, low-detail floor; anything usable is lit and saturated and has a
   floor ring; décor is darker, desaturated and pushed to the edges and back wall. Light usable things "unnaturally"
   if needed (Smash).
4. **[All] Text budget.** At most about six world labels, one to three words, each about 4% of screen height or more
   (≥ 29 px at 720p), on an outlined plate. Glyph and pictogram first, word second.
5. **[All] A tight, fixed lobby camera.** A compact room filling the frame, three to five destinations, characters
   about 15–25% of screen height, at an angle that never lets props hide a player. The camera moves only for the two
   transitions.
6. **[Teach] Self-explaining toy stations.** Each has a plate showing the input glyph, then an arrow, then the result
   pictogram, plus a looping ghost demo of the move; a target that reacts big (a pop, a number, a spin) and resets
   itself. Untimed, unscored, skippable.
7. **[Teach] One verb per toy, hazard shown safely.** Push and dash knock a wobbly dummy; throw sinks a dummy into a
   basket; a toy taxi loops a small track and bumps a dummy, so its path reads before anyone gets hit; the ring is a
   small rug where pushing someone out rings a bell.
8. **[Teach] Move the rest to the moment of use.** Round-1 tips and a pre-match flyover that labels hazards and
   zones (Fall Guys, Rubber Bandits); a mechanic the room cannot show cheaply is taught there, not in the lobby.
9. **[Something to do] Reward goofing around.** Props that bounce, squeak or tip when pushed or thrown, so waiting
   players find play by accident (Sakurai's C-stick).
10. **[Tone] Cozy cues.** Warm light from visible lamps, an enclosed room, soft continuous ambience and music,
    nothing threatening. Hosts, if any, are residents who cheer and react, never block or lecture (Spelunky 2).
11. **[Hype] Juice at state changes only.** Join: pop-in, a sting, the strip slot slides in. Ready: tick and chime.
    All ready: the landmark brightens, a music layer comes in, countdown. Kickoff: a camera move into the arena. Keep
    effects smaller than the players.
12. **[Tone/polish] One material and palette.** A few flat colours with real light and soft shadows instead of fake
    textures; one material language (paper, felt or painted wood); fewer, finished booths.

## Pitfalls

- Signs sized for the designer's monitor; text under 26 px at 1080p, or text without a plate against busy art.
- Everything equally saturated or equally detailed: nothing reads as usable (the "blends in" problem).
- Status shown only in the world (over heads), hidden whenever players bunch up.
- A wide camera that shrinks characters, unless a strip and art carry the meaning as in UCH.
- Teaching through NPC dialogue or required drills: it feels like homework and skill doesn't carry over.
- Hazards taught by hurting the player; timers or scores in the lobby.
- Effects or juice that hide players; fake procedural textures (noise, stripes) standing in for materials.
- Many half-built destinations instead of a few finished ones; stations hidden behind glass (Splatoon).

## Inputs for the evaluation

| Complaint | Patterns |
| --- | --- |
| everything blends in | 2, 3, 12 |
| environment looks low effort and unreadable | 3, 12 |
| it's hard to understand what you need to do | 1, 2, 6 |
| all text/signs is too small | 4, 5 |
| road and textures look artificial | 12 |
| hats don't seat proper on sergeants | 10 (hosts become residents), 12 |
| sergeants need more polish | 10, 12 |
| should feel less as a bootcamp and more like lobby | 10, 5 |
| feels too much pressure now | 6, 8, 10 |
| some mechanics are not taught well (push/dash, taxi, throw, sand ring) | 6, 7, 8 |
| armoury and changing room feel half assed | 12, 5 (fewer destinations) |
