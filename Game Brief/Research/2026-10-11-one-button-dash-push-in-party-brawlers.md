# One-button dash and push in party brawlers (research)

Date: 2026-10-11. Questions: how do shipped games handle (a) one button that does both a short shove and a movement dash or lunge, (b) charged actions, and how the charge is shown without clutter when the character also wears health and other rings, and (c) how dash or push interacts with carrying an object and passing or throwing it?

Related research, not repeated here:
- [Grab and throw in party brawlers](2026-10-11-grab-and-throw-in-party-brawlers.md) covers grabbing and throwing *players* (Smash grab timers, Gang Beasts and Party Animals knockdown-carry, Fall Guys tug, Knockout City ball form).
- [Defensive-state readability](2026-10-11-defensive-state-readability.md) covers on-body "ready" and "full" cues: Celeste's hair colour as dash availability, the Brawlhalla and TowerFall cooldowns with no visual cue, Splatoon's ink tank and Smash charge-move flashes.

Source tags follow the defensive-state note. **[P]** primary (publisher or developer). **[S]** secondary (community wikis, press guides and reviews). **[U]** anecdotal (forum posts, community guides I could not open). Claims marked **unverified** are from memory or from search snippets whose page I could not open.

## Summary

- **One button that both moves and shoves is common, but it is nearly always a dash or dodge that happens to hurt on contact, not a charged attack.** Knockout City's dodge is also its tackle. Overcooked's dash shoves other chefs. Enter the Gungeon's roll damages and knocks back. None of these charge. The shipped way to get two strengths out of one input is a context or modifier: Brawlhalla's dodge button dashes or dodges depending on direction and ground state, Party Animals' heavy punch is punch while running, and Hades turns attack-during-dash into a dash-strike.
- **Hold-to-charge is usually on an *attack or throw* button, rarely on movement.** Examples are Smash smash attacks, Zelda's spin attack, Knockout City throws, Lethal League swings, Splatoon chargers and Party Animals throws. ARMS inverts this: dashing, jumping or blocking *grants* charge to the next punch, so movement feeds the attack without a hold.
- **Charge is almost never drawn as a ring around the body.** The sourced cues are:
  - the body or weapon itself: Smash trembling and flashing, Zelda's blade shine running to the tip, Mega Man X's glow colour, Splatoon 2's glow that brightens as charge builds
  - discrete colour tiers: Mario Kart's spark colours, and Mario Kart World's pulse on each level
  - a one-shot cue at full: Smash's eye glint and Mii Swordfighter's red flash
  - sound during the charge: Smash's crack or drumbeat
  - a slower walk: Knockout City and Splatoon
  - a telegraph on the *target*: Knockout City's red screen border
  - meters on the HUD or above the head, not around the body: Brawl Stars, Lethal League and Party Animals
- **Carrying usually remaps the attack button to throw.** Spelunky, Overcooked 2 (chop and throw), Moving Out (throw and slap), Party Animals and Frogxel's own grapple all do this. Pass is a separate button only in the team-sport game, Knockout City, where it auto-targets a teammate. The dash usually *stays available* while carrying (Overcooked, Frogxel's own Prize Runner v0.1). Where it doesn't, the dash cancels the throw (Knockout City) or drops the item (Enter the Gungeon's Busted Television).

## 1. One button, two jobs: movement plus shove

| Game | Input | What it does | Notes |
| --- | --- | --- | --- |
| **Knockout City** | Dodge (Square, X or Y, Left Ctrl) plus a direction | A short dash; dodging into an opponent tackles them, knocks them back and can knock the ball out of their hands. | [S] controls: https://shacknews.com/article/124663/knockout-city-console-controls-and-pc-keybindings ; tackle and ball knock-out: https://realsport101.com/article/knockout-city-how-to-dodge-attacks-ball-avoid-guide-tips . Press guides note that tackles push opponents into pits (search snippet of https://pushsquare.com/guides/knockout-city-tips-and-tricks-for-beginners, page returned 403). No tackle cooldown was found: **unverified**. |
| **Overcooked 1/2** | Dash (B on Xbox, Alt on PC) | Movement burst. "Dashing into them causes them to get pushed back", which can knock a chef off the stage with an order in hand. | [S] https://www.makeuseof.com/tag/overcooked-tips-victory/ ; mapping [S] https://www.magicgameworld.com/?p=22867 . A community tech guide puts the dash cooldown at "around 150bpm" (about 0.4 s) [U] https://steamcommunity.com/sharedfiles/filedetails/?id=2456165919 (search snippet; the page returned 429). |
| **Enter the Gungeon** | Dodge roll | About 0.7 s and no steering once started. Immune for the first half. Rolling into an enemy deals 3 damage and knocks it back slightly. | [S] https://enterthegungeon.wiki.gg/wiki/Dodge_Roll_(Move) |
| **Brawlhalla** | One dodge button | A side direction on the ground gives a **dash** (movement). Otherwise it gives a **dodge** (invulnerable 12–20 frames; cooldown 60 frames on the ground, 163 in the air). A forward dash can be cancelled into an attack. Dash is locked for 6 frames after a missed attack. | [S] https://brawlhalla.wiki.gg/wiki/Movement ; a 2017 patch made a down-diagonal input prefer dash [P] https://www.brawlhalla.com/news/brawlhalla-update-patch-2-73 |
| **Hades** | Dash, then Attack | Dash-strike: a fast forward attack out of the dash. Attacking during the dash ends its immunity. | Input [S] https://www.pushsquare.com/guides/hades-guide-how-to-play-and-everything-you-need-to-know ; immunity loss from search-indexed Hades wiki text (https://hades.fandom.com/wiki/Unblockable, page returned 402): **unverified** |
| **Party Animals** | Punch while holding Run | Heavy punch. Running modifies the attack button. | [S] https://primagames.com/tips/party-animals-controls-guide-xbox-and-pc |
| **TowerFall** | Dodge | 8-way dash. An arrow that hits during the dodge is caught. Holding Dodge extends it from 20 to 25 frames. The 25-frame cooldown starts only after the dodge ends. Dodging does not shove. | [S] https://towerfall.wiki.gg/wiki/How_to_Play |
| **Fall Guys** | Separate Dive and Grab buttons | There is no push button. Dive is movement that ends belly-down, and pushing is done by bumping or grabbing. | [S] https://outsidergaming.com/fall-guys-complete-controls-guide-for-ps4-ps5-nintendo-switch-xbox-one-xbox-series-xs-and-gameplay-tips-for-beginners/ ; [S] https://www.androidcentral.com/fall-guys-ultimate-knockout-how-dive-and-push |
| **ARMS** | Dash, jump or block | Each grants **charge** to the next punch for a short time (1.1–9.25 s by fighter). There is no hold. | [S] https://armswiki.org/wiki/Charge |
| **Bopl Battle** | Dash ability (chosen pre-match) | Launches toward the cursor with contact damage and knockback. | [U] https://earlyguides.com/bopl-battle/classes |
| **Rocket League** | Driving or boosting into a car | A bump. At supersonic speed it becomes a demolition. The 2020 v1.78 notes tried a forward-hit angle check (40°) for both and were reverted. | [P] https://www.rocketleague.com/news/patch-notes-v1-78 (search snippet; page returned 403) |
| **Frogxel Prize Runner v0.1** (our own, parked) | Dash | Dashing into a player bumps them at about 25% of a push. Dash momentum boosts a following push. | `Game Brief/Multiplayer_Prize_Runner_GDD_v0.1.md` §Dash |

Not found: Gang Beasts, Stick Fight, Duck Game, Stumble Guys, Rubber Bandits and Nidhogg had no sourced dash-shove on one button. Gang Beasts' kick button does tap-versus-hold: a tap after a jump backflips, and holding it after a jump dropkicks [S] https://www.dexerto.com/guides/gang-beasts-control-guide-for-xbox-ps4-pc-1725828 .

## 2. Charge mechanics: time, levels, holding past full, moving while charging

| Game | Tap vs hold | Charge time and levels | Held past full | Movement while charging | Source |
| --- | --- | --- | --- | --- | --- |
| **Smash Bros. smash attacks** | A tap with a stick flick is an uncharged smash. Holding charges it. | Max 60 frames (1 s). Full charge is ×1.4 damage (×1.3671 in Melee). | Ultimate lets you hold for 2 more seconds with no extra power. Some moves are capped at 30 frames or ×1.2. | Rooted. From Brawl on the character animates while charging instead of freezing. Before Ultimate, being hit while charging gave ×1.2 knockback. | [S] https://www.ssbwiki.com/Smash_attack |
| **Smash Bros. charge specials** | Hold. Some auto-store at full. | Varies | Samus's Charge Shot and DK's Giant Punch store the charge when full. A shield cancels and keeps it. | Some allow moving or turning (Kirby's Hammer Flip, Super Scope). | [S] https://www.ssbwiki.com/Charge |
| **Zelda spin attack** (A Link to the Past, Minish Cap, Link's Awakening, Four Swords) | Hold the sword button | About 1 s, or 1.5 s in Minish Cap. One level. | Released when the button is let go | Link's Awakening allows jumping while charging. **unverified:** Link walks while charging with his facing locked. | [S] https://zeldawiki.wiki/wiki/Spin_Attack |
| **Knockout City throw** | Tap gives a slower throw; hold gives a faster one | Continuous. Catches and passes add Overcharge tiers. | **unverified** | Slows to a walk. Dodge or sprint cancels the charge. | [S] https://gamecritics.com/mike-suskie/knockout-city-review/ ; https://realsport101.com/article/knockout-city-how-to-dodge-attacks-ball-avoid-guide-tips |
| **Lethal League** | Hold swing | A full charge doubles ball speed. Early release gives less. | **unverified** | **unverified** | [S] https://tvtropes.org/pmwiki/pmwiki.php/VideoGame/LethalLeague ; ball speed is shown on the HUD [S] https://giantbomb.com/wiki/Games/Lethal_League |
| **Splatoon chargers** | Hold. At least 8 frames before release in Splatoon 3. | 1 s. Partial charge scales damage and range. Only a full charge one-shots or pierces. | A full charge can be stored while submerged for 1.25 s (Splatoon 2 and 3). | Slow walk (0.2 u/frame; 0.02 in Splatoon 3). Charging in the air or on an empty tank is ×1/3 speed. | [S] https://splatoonwiki.org/wiki/Splat_Charger |
| **Party Animals throw** | Grab, then hold the punch button | Holding longer throws farther, "up to a certain degree" | **unverified** | **unverified** | [S] https://primagames.com/tips/party-animals-controls-guide-xbox-and-pc |
| **Boomerang Fu** | Tap throws. Hold shows an aim arrow and sets power. Holding also recalls a stuck boomerang. | **unverified** | **unverified** | **unverified** | [U] https://steamcommunity.com/sharedfiles/filedetails/?id=2204801045 ; [S] https://powerup-gaming.com/boomerang-fu-review-switch-a-throwback-to-throwing-back/ |
| **Moving Out** | Hold the aim button while carrying to show an aim indicator. Release throws. | None (aim only) | n/a | Yes | [S] https://twinfinite.net/guides/moving-out-throw-items/ |
| **Bomberman 64** | Pump a held bomb | Pumping makes the blast bigger. A pumped bomb can't be kicked or picked up again. | n/a | Carrying | [S] https://en.wikipedia.org/wiki/Bomberman_64_(1997_video_game) |
| **Mario Kart mini-turbo** | Hold drift | 2–3 tiers. In Wii the thresholds are 270 and 570 units. | Fires the highest tier reached | Yes (it is driving) | [S] https://www.mariowiki.com/Mini-Turbo |
| **Brawl Stars** (touch) | Tap fires auto-aimed at the nearest target. Drag aims, release fires. Drag back to the centre cancels. | No charge. There are ammo segments and a Super that fills by landing hits. | n/a | Yes | [S] https://www.pocketgamer.com/articles/074501/brawl-stars-tips-and-tricks-a-guide-for-the-beginner-brawler/ (the drag-to-cancel detail is from a weaker search snippet: **unverified**) |
| **Hyper Light Drifter chain dash** | Repeated dash presses inside a timing window | Chains dashes, limited by stamina | n/a | It is movement | [S] https://hyperlightdrifter.fandom.com/wiki/Abilities_and_Upgrades ; the timing is confirmed by a change in the sound's tone [U] https://steamcommunity.com/app/257850/discussions/0/365163686057644206 |

## 3. How charge is shown (and what is *not* used)

| Channel | Examples | Reads for whom |
| --- | --- | --- |
| **Body motion** | Smash 4 and Ultimate use a standard "trembling" charge animation. In Brawl the character keeps animating and flashing [S] https://www.ssbwiki.com/Smash_attack | Everyone, in peripheral vision |
| **Body or weapon glow that grows** | Splatoon 2 added a charger glow that "gets brighter as the charge builds", so opponents can see it [S] https://splatoonwiki.org/wiki/Splat_Charger . Bowser Jr. glows yellow while charging [S] https://www.ssbwiki.com/Charge . Zelda's shine runs along the blade until it "reaches its tip" [S] https://zeldawiki.wiki/wiki/Spin_Attack | Everyone. The weapon itself is the progress bar. |
| **Colour per level** | Mega Man X's body glow is green for a small charge and yellow for a big one [S] https://strategywiki.org/wiki/Mega_Man_X/Weapons . Mario Kart sparks go blue, orange, then purple or rainbow [S] https://www.mariowiki.com/Mini-Turbo | Owner and opponents. Discrete, so easy to tell apart. |
| **Pulse or flash at each level or at full** | Mario Kart World's vehicle and character "pulsate" when a level is reached. Mii Swordfighter "flashes red upon reaching full charge". Smash 4 and Ultimate make the fighter's icon eye glint at full (on the HUD portrait). Link's Awakening's sword starts flashing at full. [S] Mini-Turbo, Charge, and Spin Attack pages above | Owner (the timing cue) |
| **Sound while charging** | Melee and Brawl play a cracking or squeaking sound. Smash 4 uses a drumbeat, twittering, swishing or sharpening by character [S] https://www.ssbwiki.com/Smash_attack . Mario Kart 8 Deluxe has a different sound for the Ultra tier [S] https://www.mariowiki.com/Mini-Turbo | Owner. Weak for spatial reads with 4 players. |
| **Slower movement** | Knockout City walks while charging [S] https://gamecritics.com/mike-suskie/knockout-city-review/ . Splatoon chargers slow you [S] https://splatoonwiki.org/wiki/Splat_Charger | Everyone. The cost is also the tell. |
| **Telegraph on the target** | Knockout City: "a red outline will appear around the edge of a player's screen when they're being targeted" [S] https://gamecritics.com/mike-suskie/knockout-city-review/ | The victim |
| **Aim preview on the ground** | Moving Out shows an aim indicator while aiming [S] https://twinfinite.net/guides/moving-out-throw-items/ . Boomerang Fu shows an arrow [U] https://steamcommunity.com/sharedfiles/filedetails/?id=2204801045 | Owner and opponents |
| **HUD or above-head meters** | Brawl Stars has a health bar and an ammo bar above the head, and the Super button turns yellow when ready [S] https://www.pocketgamer.com/articles/074501/brawl-stars-tips-and-tricks-a-guide-for-the-beginner-brawler/ . Party Animals shows stamina around the portrait (see the defensive-state note). Lethal League shows ball speed at the bottom of the screen [S] https://giantbomb.com/wiki/Games/Lethal_League | Owner. Others rarely look. |

**Rings around the body:** none of the sourced games draws *charge* as a ring around the character. The closest cases are Brawlhalla's one-shot circle that flares on a successful dodge [S] https://brawlhalla.wiki.gg/wiki/Movement , Bayonetta's "magic circle effect" on one Smash special [S] https://www.ssbwiki.com/Charge , and the Smash shield bubble (a defensive meter, see the defensive-state note). Where a meter has to be continuous, games either put it on the HUD or make the body or weapon the meter.

## 4. How carrying changes the button

| Game | When carrying, the attack or shove button… | Pass or throw aim | Dash while carrying | Source |
| --- | --- | --- | --- | --- |
| **Spelunky** | becomes **throw**. The whip works only when the hands are empty. Up throws high, down drops. | Facing, with up and down modifiers | n/a | [S] https://spelunky.fandom.com/wiki/Whip_(HD) (search snippet); Classic controls [S] https://github.com/gondur/spelunky-classic-1.1 ; on Xbox 360, X has "at least four different moves" [S] https://www.mobygames.com/game/62698 |
| **Overcooked 2** | Chop becomes **throw**. Players accidentally throw instead of chopping in busy moments. | Facing direction. Thrown items land in pots or with a teammate. | Yes. Pick up is a separate button. A community tech uses dash momentum to slide a held item about 5 tiles. | [S] https://twinfinite.net/guides/overcooked-2-tips-tricks-beginners/ ; [U] https://steamcommunity.com/sharedfiles/filedetails/?id=2456165919 . "There's no bonus for catching a teammate's throw in midair" [S] https://www.digitallydownloaded.net/?p=43591 . Auto-catch when the hands are empty is **unverified** (search snippet only). |
| **Moving Out 1 and 2** | Throw and slap share one button | Hold the aim button for an indicator, then release (Moving Out 1) | Yes, plus jump-throw for range | [S] https://twinfinite.net/guides/moving-out-throw-items/ ; [S] https://www.magicgameworld.com/moving-out-2-controls-pc-playstation-xbox-switch/ |
| **Party Animals** | The punch button becomes **throw** while grabbing. Hold it to throw farther. | Facing | **unverified** | [S] https://primagames.com/tips/party-animals-controls-guide-xbox-and-pc |
| **Knockout City** | Throw (R2) keeps its own button. **Pass is separate (L1)** and goes to a teammate in sight. Passed balls travel faster when thrown. Dodge while holding cancels the throw. Fake throw is R3. | Auto lock-on. The design favours "position and timing like old school fighting games" and streamlines "passing, ball pick-up and precision aiming". | Dodge yes, but it cancels the throw. Tackling *while holding* is **unverified**. | [S] Shacknews controls (above); "passed balls will travel faster" is a search snippet of https://pushsquare.com/guides/knockout-city-tips-and-tricks-for-beginners (the page returned 403); [S] https://www.gamerevolution.com/guides/683325-knockout-city-how-to-pump-fake-cancel-throw ; design quote [S] https://www.psu.com/news/knockout-city-interview-ps4-the-creation-of-a-multiplayer-success-in-2021/ ; "Because you can pass!" [S] https://www.maxi-geek.com/con/knockout-city-interview-with-velan-studios-guha-bala |
| **Bomberman** (DS and PS1, Power Glove) | Grab and release throws a fixed distance (2 tiles on DS, 5 on PS1). Punch is a separate item and button. | Facing, fixed range | n/a | [S] https://www.randomhoohaas.flyingomelette.com/bomb/ds-1/game.html ; [S] https://randomhoohaas.flyingomelette.com/bomb/psx-wo/game.html |
| **Enter the Gungeon** (Busted Television) | n/a | n/a | Rolling **drops** the carried television | [S] https://enterthegungeon.wiki.gg/wiki/Dodge_Roll_(Move) |
| **TowerFall** | n/a | n/a | The dodge *catches* incoming arrows, so it doubles as a catch | [S] https://towerfall.wiki.gg/wiki/How_to_Play |
| **Frogxel v0.3 grapple** | Push becomes **throw** (full force and no charge spent) | Facing | n/a | `Frogxel_GDD_v0.3.md` §5 Grapple |
| **Frogxel Prize Runner v0.1** (parked) | Carriers **cannot push**; prize weight weakens the dash | Manual drop instead of a pass | Yes | `Multiplayer_Prize_Runner_GDD_v0.1.md` §Dash, §Carrying |

## 5. Anti-spam and cooldowns relevant to a one-button lunge

- **The cooldown starts at the end of the action, not the start.** TowerFall's 25-frame dodge cooldown starts after the dodge, so stalling the dodge delays it [S] https://towerfall.wiki.gg/wiki/How_to_Play .
- **Lockout after a miss.** In Brawlhalla, dash is locked for 6 frames and dodge for 7 after a missed attack [S] https://brawlhalla.wiki.gg/wiki/Movement .
- **Stamina gating.** Hyper Light Drifter chain dashes need stamina [S] https://hyperlightdrifter.fandom.com/wiki/Abilities_and_Upgrades . In Party Animals every action costs stamina [S] https://www.thegamer.com/party-animals-controls-help-tips-tricks/ .
- **A charge that holds but doesn't grow.** Smash Ultimate keeps a full charge for 2 more seconds with no extra power [S] https://www.ssbwiki.com/Smash_attack .
- **A charge cost that is also the tell.** Knockout City and Splatoon slow you while charging (section 2).
- **A minimum charge before release.** Splatoon 3 needs 8 frames [S] https://splatoonwiki.org/wiki/Splat_Charger .
- **A carry penalty.** Carriers in Prize Runner v0.1 have a weight-scaled dash. Gungeon's television drops on a roll.

## 6. Recurring patterns (synthesis)

**One-button dash and push**
1. **The dash is the shove, and contact decides.** In Knockout City, Overcooked and Gungeon, the same movement burst becomes an attack when it touches someone. There is no separate "push mode", so the read is simply "they dashed at me".
2. **A modifier picks the variant, not hold time.** Brawlhalla uses direction and ground state, Party Animals uses run plus punch, and Hades uses dash then attack. Hold time is used for *power*, not to switch between verbs.
3. **When charge exists, it scales one verb continuously, with tiers.** Smash, Lethal League, Splatoon and Mario Kart all do this. Tapping always does *something* useful (a tilt, a slow throw, a weak bunt).

**Charge readability without rings**
4. **The body or the held object is the meter.** Trembling, a brightening glow, a shine running along the weapon, or a colour tier all ride on art that is already on screen, so they add no new shapes.
5. **Discrete tiers beat a continuous fill.** Colours, pulses and a flash at full are each one event. Players read "blue or orange" or "it flashed", not "73% of a ring".
6. **The cost is the tell.** A slower walk while charging shows everyone that a big move is coming, with no UI at all.
7. **Aim previews go on the ground ahead, not around the body.** Moving Out and Boomerang Fu use an arrow or indicator in the aim direction. This matches Frogxel's floor-cue finding: cues beyond about r+10, on the camera side.
8. **Continuous counts go above the head or on the HUD.** Brawl Stars puts ammo above the head and the Super on the HUD. Party Animals puts stamina on the portrait.
9. **Sound is the owner's timing channel.** Smash charge sounds, the Mario Kart Ultra sound and the Hyper Light Drifter tone change all serve the person charging. In 4-player audio it is ambiguous who is charging.

**Carrying, pass and throw**
10. **Context remap is the default.** The attack or shove button becomes throw while carrying (Spelunky, Overcooked 2, Moving Out, Party Animals, Frogxel's grapple). It is cheap on buttons, and the main known failure is an accidental throw when the context changes under pressure (Overcooked).
11. **A separate pass button appears when passing is the core team verb.** Knockout City pairs it with an auto-target so it costs no aim.
12. **Tap and hold on the throw button splits a quick toss from an aimed or strong throw.** Knockout City, Boomerang Fu and Party Animals do this.
13. **The dash usually stays available while carrying, with a cost.** Prize weight weakens it (v0.1), it cancels the throw (Knockout City), or it drops the item (Gungeon's television). The tackle that knocks the ball loose (Knockout City) is the standard anti-carrier play.
14. **Catching is automatic or a timed defensive move.** Overcooked auto-catches (unverified), TowerFall catches by dodge timing, and Knockout City has a catch button with a perfect-catch bonus.

### Pros and cons for a fixed-camera 2–4 player local game

| Pattern | Pro | Con |
| --- | --- | --- |
| Ring around the body for charge | Readable in isolation, shows everyone | Competes with the health bar, block bubble, protection bubble and out-of-bounds ring. The body hides the far side of the ring. Four rings overlap in scrums. |
| The body as the meter (squash, glow, trembling) | No new shapes, and it survives overlap because it moves with the critter | Hard to read *exact* charge. Needs tiers or a flash at full. Colour has to stay a value or brightness shift so the slot hue is kept. |
| Floor arrow or aim preview ahead | Shows *where* the lunge or throw lands, which is the useful fact for victims | Can be hidden by other critters. Must sit beyond about r+10 on the camera side. Four arrows at once add clutter. |
| A slower walk while charging | Free tell, natural anti-camping | Changes game feel. Carriers who are already slow may feel stuck. |
| Context remap (push becomes throw while carrying) | No new button. Frogxel already does it for the grapple. | Accidental throws when a prize is picked up mid-charge. Needs a rule that cancels the charge on pickup. |
| A separate pass button | No accidents, and it can auto-target | Costs a button. Free-for-all has no teammates, so a pass is just a drop or throw. |
| HUD-only meters | Zero clutter in the arena | In a shared view nobody watches the HUD (defensive-state note). |

## 7. Implications for Frogxel (candidates, not decisions)

Context: v0.3 Push is **LOCKED** to its own button, in the facing direction, with a committed miss. Everything else is a PROTOTYPE DEFAULT:
- `pushCharges` 2, each refilling over 1.1 s
- a tap gives 0.35 strength; a full charge takes 0.8 s and pings
- the lunge covers 300 u in 0.25 s
- the charge is shown with a charge arrow plus a charge ring (`fxChargeRing`)

Dash was CUT in I38. In the grapple, Push while holding throws. Prize Runner is PARKED, and its v0.1 rule is that carriers can't push but can dash.

- **O1. Retire the ring and make the body the meter.** Squash the critter lower and wider as the charge builds, and add a subtle tremble in the last 25%. Brighten the slot colour by value rather than hue. On release, stretch along the lunge. This uses Smash's trembling and Splatoon 2's brightening glow. Keep the full-charge ping, and add a one-frame flash or pulse at full (Mii Swordfighter, Mario Kart World). Expose this as `fxChargeStyle` with the options ring, body or both, so the two can be A/B tested.
- **O2. Make the charge arrow a landing preview.** Draw the floor arrow from about r+10 out to the actual lunge length (strength × 300 u), so it shows *where the push will reach*, not an abstract fill. This follows the Moving Out and Boomerang Fu previews and the floor-cue memory.
- **O3. Show tiers, not a continuous fill.** Use three readable steps: tap (0.35), mid and full. Give each a pulse and a tone step, as with Mario Kart sparks and Mega Man X glow colours. Snapping strength to the tiers could be a settings toggle.
- **O4. Slow the walk while charging** (Knockout City, Splatoon). Add `pushChargeWalkScale`, for example 0.6. It is both a tell and an anti-camping cost. Pair it with a cap on holding at full, either Smash Ultimate's hold-without-gain followed by an auto-release, or a slow decay (`pushChargeMaxHold`).
- **O5. Move the charge count off the body ring.** Show the 2 push charges as two small pips above the head (Brawl Stars ammo) or as a binary on-body cue such as a cheek or throat sac that deflates when empty. This follows Celeste's hair and is covered in the defensive-state note. It frees the ring space for health and the bubbles.
- **O6. While carrying, Push becomes Throw or Pass, split by tap and hold.** A tap is a short toss or hand-off forward (a pass to a nearby ally, or a drop in free-for-all). A hold charges an aimed long throw, with O2's arrow as the landing marker. This mirrors Frogxel's grapple throw, Overcooked and Spelunky. Cancel any charge in progress when a prize is picked up, to avoid the accidental-throw failure seen in Overcooked.
- **O7. Keep a weak lunge for carriers as an alternative to O6.** Carriers keep the lunge as pure movement, or bump at about 25% (the v0.1 dash bump), and passing moves to the Grab button, which is free while the hands are full. A push or tackle on a carrier knocks the prize loose, as in Knockout City. This keeps the shove button meaning "move or shove" in every context and uses Grab, which is idle while carrying, for pass or drop.
- **O8. Catching.** Start with auto-catch of a thrown prize for an empty-handed player near the landing point (Overcooked, unverified). Later, an option could add a timed catch for a lunge that meets a thrown prize (TowerFall dodge-catch), as a skill expression.

## 8. How it shaped X39.16

The grilling session (2026-10-11) took a narrower path than the options above. The critter already had a charge pose (lean, squash, strain face, dust, rising ticks, tremble and chime at full), so the ring was a second cue rather than the only one.
- **O1, partly:** the ring is off by default, and the existing pose is strengthened (`chargePoseScale`) and gets a white body flash at full. There is no new squash/brighten system and no `fxChargeStyle` switch; `fxChargeRing` stays as the A/B toggle.
- **O3:** steps (tap, mid, full), each with a fixed pose and one sound, as a toggle against the smooth curve.
- **O4:** the walk slow already existed (`pushChargeMoveScale` 0.6). The hold cap is `pushMaxHold`, off by default, firing or decaying to tap.
- **Rejected for now:** O2, because the designer chose the body over another floor cue. O5, because charges are off under the default Animation limit. O6–O8, because there is nothing to carry in this build.

See the [X39.16 spec](../Specs/shipped/X39.16-charge-pose.md).

## Gaps

- No developer talk on one-button dash and shove design turned up. Velan's interviews cover throw, catch and pass philosophy, but not the tackle. I found no GDC talk from Ghost Town Games about the Overcooked dash.
- The fan wikis for Overcooked, Boomerang Fu, Spelunky and Hades returned 402 errors, so their exact numbers come from search snippets or are unverified.
- I found no usable facts for Stick Fight, Duck Game, Pummel Party, Rubber Bandits, Heave Ho, Pikuniku, Wobbly Life, Untitled Goose Game, Nidhogg or Mario Party on this question. Human Fall Flat and TRDS are covered only for grabbing, in the grab-and-throw note.
- These details are unverified: Knockout City's tackle cooldown and whether you can tackle while holding a ball, the Zelda walk speed while charging, and the Lethal League charge time.
