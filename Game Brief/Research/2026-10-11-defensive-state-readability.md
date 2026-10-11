# Defensive-state readability on the character (research)

Date: 2026-10-11. Question: how do fighting games, platform fighters and party brawlers show defensive states on the character and in the arena, not only on a HUD, so that the owner and opponents can both read them at a glance?

Source tags: **[P]** primary (publisher or developer: manuals, patch notes, dev blogs, talks). **[S]** secondary (community wikis such as SmashWiki, Dustloop, Inkipedia and Mizuumi, or press). **[U]** anecdotal or unverified (forum posts). Where I could not source something, I say so.

## Summary

The strongest genre precedent is Smash Bros. Its shield is the meter. It is a bubble in the player's colour that shrinks as it loses health. A shield break shows on the body in several ways at once: the character pops upward, lands, and then stands dazed with stars or a halo over the head, a flashing red overlay, and a looping "tweet" sound. That stun lasts several seconds and shortens when the player mashes. Street Fighter 6 does the same for stamina exhaustion (Burnout). The model changes colour and the character switches to a tired idle stance, and the characters' faces gradually change with the Drive Gauge level, returning to normal near full. Parries are shown with a short, very bright flash, a distinct sound and a hit-freeze or slowdown (Smash Ultimate, SF6, Rivals of Aether). Rivals also marks the open parry window with a dark outline on the body. I found almost no genre precedent for designer complaint #1 ("ready again") or #2 ("fully recovered"). Smash, Brawlhalla and TowerFall document no cue for "your shield or dodge is back". The best on-body precedents come from outside fighting games: Celeste (hair colour shows whether a dash is available), Splatoon (an ink tank on the character's back shows the level, plus a sparkle and sound when the special is full), Smash's own charge moves (Samus's cannon flashes, Cloud gets a blue aura plus a sound when Limit is full, and Little Mac gets a bell) and Dead Space (the health bar is drawn on the suit's spine). Together they suggest two separate events: a one-shot "ready" pop with sound, and a quieter "full" confirmation.

## 1. Shield or block meter while held

- **Smash: size is the meter.** "Shields are larger the more health they have remaining." In Ultimate the size scale is `(HP/50)*0.85 + 0.15`, so even an empty shield keeps 15% of its size. Ultimate has 50 max HP, depletes 0.15/frame while held (9/s), regenerates 0.08/frame while down (4.8/s), and takes 5.56 s to break from full when held with nothing hitting it. Melee has 60 HP, drains 16.8/s and regenerates 4.2/s. Shields are in the player's colour (P1–P4 red, blue, yellow, green from Melee on). The shrink has a gameplay cost because a small shield "stops covering the hurtbox" and can be shield-poked, so opponents can read the size directly as an opening. [S] https://www.ssbwiki.com/Shield
- **Tint instead of shrink:** Yoshi's egg shield does not shrink. It "gradually acquires a darker tint until becoming completely black." Standard shields have no documented hue shift at low health. [S] https://www.ssbwiki.com/Shield
- **Hit feedback on the shield:** Brawl and Smash 4 shields shed shards on a blocked hit. In Ultimate the shield briefly takes on a checkered, static-like texture. [S] https://www.ssbwiki.com/Shield
- **Overwatch barriers:** Blizzard shipped "Updated visuals for all shields and barriers to increase readability" (PTR, 21 Sep 2018). [P] https://overwatch.blizzard.com/en-gb/news/patch-notes/ptr/2018/09. Community sources say Reinhardt's barrier cracks at health thresholds and that he calls out a failing barrier at low health. I could not open a page to verify the thresholds, so they are not quoted here.
- **Sekiro (a bar, but a widening one):** Posture appears as "a bar above the enemy or below your character." Its "coloration ... expands as Posture gets closer to breaking." [P] https://support.activision.com/sekiro/articles/sekiro-shadows-die-twice-game-mechanics
- **SF6 Drive Gauge (HUD), mirrored on faces:** The gauge sits under the health bar as six green blocks [S] https://words.infil.net/w04-sf6review-p2.html. Character faces change gradually "depending on how much meter is left in the tank": Dee Jay's grin fades and Ryu breathes harder with his mouth more open. [S] https://eventhubs.com/news/2023/jul/31/character-faces-change-sf6-gauge
- **Guilty Gear Strive R.I.S.C.:** This is a HUD-only gauge under the Burst gauge. Blocking fills it, and the next hit becomes a large counter hit. [S] https://www.gfinityesports.com/guilty-gear-strive/guilty-gear-strive-what-is-the-risc-gauge/. It has no on-body read, so it is a counter-example for Frogxel.

## 2. Guard break and the lockout that follows

- **Smash shield break (Melee and later):** The character is "launched a distance upward ... knocked down as they land, then ... stunned." [S] https://www.ssbwiki.com/Shield_break. The dazed state shows:
  - small stars over the head in every game. Smash 4 adds a ring of stars. Ultimate cuts it to 2 stars and adds "a solid orange halo".
  - a flashing red overlay on the model (only for shield breaks in Smash 4 and Ultimate)
  - a "cartoony tweet sound effect" that loops until the stun ends, louder from Brawl on
  - character-specific extras: Samus's suit short-circuits, Captain Falcon says "Oh, no...", and Pikachu's eyes become swirls
  - a 33-frame recovery animation (`FuraFuraEnd`, Smash 4 and Ultimate) when the stun ends. This is a built-in "coming back" beat.

  Duration is `400 − damage%` frames from Brawl on, plus 90 frames in Melee, so about 6.7 s at 0%. Mashing shortens it by 3 frames per input. [S] https://www.ssbwiki.com/Dizzy
- **The shield returns partially refilled:** after the stun the shield resets to 75% HP in Ultimate and 50% in Melee. [S] https://www.ssbwiki.com/Shield_break
- **Sekiro:** a broken enemy "will momentarily become exposed to a Deathblow", and "you will know a Deathblow is available when you see a red marker on your opponent's body." The punish opening is drawn on the victim's body. [P] Activision manual (URL above)
- **Elden Ring:** reaching 0 stamina while guarding causes a guard break that leaves you open to a critical hit or follow-up [S] https://mobalytics.gg/gamebase/guides/elden-ring-tank-build. Guard Boost reduces the stamina cost per block. [S] https://eldenring.wiki.gg/wiki/Guard_Boost. I found no first-party description of the guard-break animation.
- **SF6 Burnout plus Drive Impact:** a Burnout character hit by Drive Impact near the corner becomes stunned (dizzy). [S] https://www.destructoid.com/what-is-burnout-in-street-fighter-6-explained/
- **Party brawlers:** Party Animals shows "stars or swirls ... above the character's head" for a 1–2 s stun. Knockouts leave the critter lying motionless with eyes shut for about 3–5 s, and "mash ... to recover faster" [S] https://www.ludo.guide/guide/party-animals/universal-combat-techniques/status-effects-debuffs. Gang Beasts players can mash to speed recovery while unconscious. [S] https://giantbomb.com/wiki/Games/Gang_Beasts

## 3. The moment guard is usable again (designer complaint #1)

- **Main finding: the fighting-game precedents mostly have no explicit ready cue.**
  - Smash marks the end of shield-break stun only with the recovery animation and the tweet sound stopping. [S] Dizzy page
  - Brawlhalla documents dodge cooldowns of 60 frames on the ground and 163 frames in the air [S] https://brawlhalla.wiki.gg/wiki/Movement. Patch 2.63 set the grounded slow-dodge cooldown to 75 frames [P] https://www.brawlhalla.com/news/patch-2-63-jumps-dodges-balance. Neither source describes a "dodge ready" indicator. The only documented cue is the white flash on a successful dodge.
  - TowerFall lists a 25-frame dodge cooldown with no documented visual. [S] https://towerfall.wiki.gg/wiki/How_to_Play
- **SF6 Burnout end:** Capcom's manual says you "won't be able to use any Drive system techniques until it's fully recovered", so the end of Burnout and "full" are the same event. [P] https://game.capcom.com/manual/SF6/en/ps5/page/3/3 (the page renders with JavaScript; the quote comes from search-indexed text). Estimates of Burnout length range from about 17 s (early build) [S] https://www.eventhubs.com/news/2022/jun/14/burnout-state-street-fighter-6 to "20 or so seconds" [S] infil. Landing attacks speeds recovery. [S] Destructoid
- **Precedents for "ready" from charge mechanics (on the body, with sound):**
  - Samus's arm cannon "will start to flash" while a full Charge Shot is stored. [S] https://www.ssbwiki.com/Charge_Shot
  - When Cloud's Limit fills, he emits a "blue, flame-like aura from his body", together with the FF7 sound. [S] https://www.ssbwiki.com/Limit_Gauge
  - Little Mac's meter turns into a flashing "KO" sign and a boxing-ring bell plays. [S] https://www.ssbwiki.com/Power_Meter
  - Splatoon's sub weapon becoming ready is shown by "a red LED on top of the tank" on the character's back, plus a sound. [S] https://splatoonwiki.org/wiki/Ink_tank
  - Celeste: Madeline's hair is red when she has a dash, turns white as she dashes, and is cyan "when she has no dashes remaining". This is a binary state on the body that is always visible. [S] https://celeste.ink/wiki/Dashing
- **Audio as the ready channel:** Overwatch's GDC 2016 talk set the goal "Play by Sound". Coverage stresses distinct, hard-to-miss cues for abilities and ultimates. [S] https://pcgamesn.com/overwatch/overwatch-devs-on-creating-a-game-you-can-play-by-sound-and-announcing-dolby-atmos-support

## 4. Full refill compared with partly drained (designer complaint #2)

- **Smash:** a lowered shield is invisible, so you can only see its level by raising it. Regenerating from near-break takes 10.39 s in Ultimate and 14.22 s in Melee, and I found no documented "full" cue. [S] https://www.ssbwiki.com/Shield. *Inference:* Smash accepts this blind spot, but Frogxel's players are asking for exactly this read.
- **SF6 does it on the face:** as the meter refills, faces recover, and Dee Jay is "smiling again near full meter". [S] EventHubs (faces). In the Burnout gauge, Capcom later added "a darker gray gradient" in the unrecovered part of the bar to show how much is left to recover. This is reported but not officially confirmed. [S] https://www.eventhubs.com/news/2024/jun/13/sf6-ui-changes-bison
- **Splatoon:** the ink tank on the character's back "shows current ink levels in real time", flashes red when empty, and refills faster while swimming in your own ink [S] Ink tank page. When the special gauge is full, "the player's hair begins to sparkle" and a sound plays. [S] https://splatoonwiki.org/wiki/Special_gauge
- **Dead Space:** health is drawn on the suit's spine. UI lead Dino Ignacio: "Since it's a third person game, the usable data should be behind Isaac." The bar shows well-being "with color as well as height." [S, with developer quote] https://www.killscreen.com/how-dead-space-3-pulled-dieter-rams-and-instagram/ ; GDC 2013 talk listing [P] https://gdcvault.com/play/1017723/Crafting-Destruction-The-Evolution-of
- **For Honor:** getting up from Unbalanced now fully refills stamina (2.37.1). [P] https://www.ubisoft.com/en-us/game/for-honor/news-updates/7Cn4O1wYyV0qXbMOE2gtqI/patch-notes-2371-for-honor

## 5. Parry: window open, success, whiff

- **Window open, shown on the body:** Rivals of Aether has no shield. When parrying, the character "will stand in place and enter a defensive stance, gaining a thick dark outline." [S] https://wiki.gbl.gg/w/Rivals_of_Aether/System. SF6 Drive Parry turns the character blue while held. [S] https://www.dexerto.com/street-fighter/street-fighter-6-drive-gauge-system-2144653/
- **Success:**
  - **Smash Ultimate:** a much brighter flash than a normal block, the defender's eyes glow yellow (red for Meta Knight), a unique animation and a louder sound. The attacker gets 14 extra frames of hitlag, and the defender is intangible during the parry. The window is the first 5 frames of the shield drop. [S] https://www.ssbwiki.com/Perfect_shield
  - **Older Smash games:** "a significant flash on the shield and a distinctive 'chlink' sound." [S] same page
  - **Rivals:** a flash plus a sound. The parried attacker enters "parry stun" and is open to a punish. In 2.1.4.0, parry stun on aerials was changed to include whiffed landing lag "instead of counting 40 frames from the moment they land". [S] wiki; [P] https://rivalsofaether.com/rivals-of-aether-balance-patch-2-1-4-0/
  - **SF6 Perfect Parry:** "the time slows down" [S] Dexerto. Infil compares it to 3rd Strike, "freezing the screen". [S] infil. Since 2025, the screen freeze requires the correct high or low block direction; a wrong direction still gives extra Drive. [P] https://www.streetfighter.com/6/buckler/en/battle_change/202506
- **Whiff and anti-spam:**
  - SF6 Drive Parry has at least 12 active frames followed by 33 recovery frames (2024). After an absorbed hit, regeneration now starts after 20 frames instead of 60. [P] https://www.streetfighter.com/6/buckler/en/battle_change/202405
  - Smash Ultimate forbids several perfect shields in one shield drop (from 3.0.0 on). [S] Perfect shield page
  - In Smash, parrying too early means you get hit and too late means a normal block, so the penalty is simply the normal outcome. I found no dedicated "whiff" visual in any of these games. The punish comes from the recovery frames.

## 6. Intangibility, phase and dodge-through

- **Shown while active:** a successful Brawlhalla dodge is shown by the Legend "flashing white" and playing a dodge animation with a circle that briefly flares out. [S] Brawlhalla wiki Movement. In Smash, intangibility is shown as a tint only in debug or Training displays: blue in Ultimate Training, green with the invincibility toggle. Normal play has no tint. [S] https://www.ssbwiki.com/Intangibility, https://www.ssbwiki.com/Invincibility
- **Warning before it ends:** Mario's Super Star theme "speeds up" as the power wears off (3D Land, 3D World). Mario Kart World plays "a sound effect ... when it is about to run out." [S] https://www.mariowiki.com/Super_Star. Smash's 120-frame post-respawn invincibility has no documented end warning. [S] https://www.ssbwiki.com/Revival_platform. I could not source the common "flicker speeds up before it ends" trope for any of the listed games.
- **Exhausted or cooldown:**
  - Smash Ultimate "dodge staling" stacks up to 5 levels. Each level shortens and delays intangibility and makes the dodge slower or shorter (up to 1.3–1.5× lag, 0.667× air-dodge distance). One level decays every 2 s, so dodges stay fresh if used no more than once per second. Staling has **no visual cue**. [S] https://www.ssbwiki.com/Dodge_staling
  - Brawlhalla and TowerFall cooldowns are covered in section 3. They have no documented cue.

## 7. Stamina exhaustion

- **SF6 Burnout:**
  - "the Drive gauge greys out" and "the animation changes to depict a worn, fatigued state" [S] Destructoid. The same article says the model "becomes saturated of color", which is ambiguous wording; other press describes the character greying out, but I could not open that source.
  - In Burnout, idle stances change to reference older Street Fighter games. [S] EventHubs 2022
  - Mechanics: no Drive techniques, chip damage from blocked specials, and +4 frames of blockstun. [S] infil
- **For Honor Out of Stamina:**
  - In 2.38.0 Ubisoft "visually edited" the OOS contextual hint "to make it more visible to the player". The developer comment says the goal was to help "newer players especially understand these states". [P] https://www.ubisoft.com/en-us/game/for-honor/news-updates/6yK8Z1hgpAoScO2THLLdYD/patch-notes-2380-for-honor. Even a AAA game had to make the exhausted state more visible after launch.
  - In 2.37.1, "Stamina Pause" no longer applies to OOS players. [P] 2.37.1 notes
  - The brief describes OOS as "greyed, slowed, breathing", but I **could not verify that from a first-party source**. Players describe OOS actions as "much slower and sluggish." [U] https://steamcommunity.com/app/304390/discussions/0/135509124603679014/
- **Party Animals:** stamina shows only as a ring around the portrait at the top left of the HUD. [S] https://primagames.com/gaming/where-is-your-stamina-in-party-animals

## Cross-cutting patterns

1. **The body's pose is the main signal for helpless states.** The dazed loop in Smash, the fatigued idle in SF6 Burnout and the motionless knockout in Party Animals are all readable from any camera angle and need no UI. Each needs a pose that the character never adopts otherwise.
2. **Symbols go above the head, not on the floor.** Smash uses stars and a halo, and Party Animals uses stars or swirls. Sekiro draws its red Deathblow marker on the body. For a top-down camera, a symbol above the head is the one cue that the body cannot hide.
3. **Several channels repeat the same state.** A Smash shield break combines motion (the pop-up), pose, an overlay (red flash), an icon (stars) and a sound loop (tweet). No single channel has to carry the read.
4. **Colour shift or desaturation for "weakened".** Examples are the SF6 Burnout grey and the darkening of Yoshi's egg. The player colour stays recognisable when the change is to value or saturation rather than hue.
5. **Shape as the meter.** The Smash shield shrinks and the Sekiro posture colouring expands toward the break. A shape reads in peripheral vision, and the shrink also creates a real gameplay opening.
6. **A one-shot flash with a sound marks events. A loop marks states.** Parries and ready moments use a burst plus a distinct sound (Smash "chlink", Little Mac bell, Cloud's FF7 sound, Splatoon sub-ready). Ongoing states use loops (the tweet loop, Samus's flashing cannon, Cloud's aura).
7. **A quiet cue that stays on while the meter is full.** Cloud's aura, Splatoon's hair sparkle and Celeste's hair colour all show "full" or "available" for as long as it is true, not just once.
8. **Hitlag or slowdown as emphasis.** Smash Ultimate's +14 frames on the attacker and SF6's slowdown make a parry readable to all four players, not only the two involved.
9. **Audio carries timing and attention.** Overwatch's "Play by Sound" goal, the music speed-up before Mario's star ends, and PC Gamer's point that in Knockout City "sound also plays a key role in timing catches" [S] https://www.pcgamer.com/knockout-city-review
10. **Hierarchy and low noise.** Riot: "the amount of attention an ability grabs should match its level of importance", "noise should be kept minimal", and silhouettes are "the single most important thing" for recognition. [P] https://www.leagueoflegends.com/en-us/news/dev/clarity-in-league/

**Anti-patterns**
- Meters that exist only on the HUD (Party Animals stamina, Strive R.I.S.C.). They are fine for duelists but in a 4-player scene nobody looks at them.
- Silent recovery. Smash shield regeneration, Brawlhalla and TowerFall cooldowns, and Ultimate dodge staling have no documented cue, so players have to learn the timing or test it by pressing.
- Floor cues hidden by the body. This is Frogxel's own finding, so floor cues should sit beyond about r+10 from the body.
- Effects bigger than their importance (Riot hierarchy). A "ready" pop must not be louder than a guard break.
- Cues that need fixing after launch, such as For Honor 2.38.0 and the reported SF6 Burnout gradient. Both show that the first pass did not read for new players.

**Gaps:** I could not find a Sakurai "Creating Games" episode about shields or readability (channel: https://www.youtube.com/@sora_sakurai_en). I found nothing usable on defensive-state readability for Stick Fight, Duck Game, Nidhogg, Lethal League, Rumbleverse or Fall Guys, nor for a Tekken guard gauge. I found no first-party description of the Brawlhalla dev intent, the For Honor OOS visuals or the Overwatch barrier crack thresholds.

## Implications for Frogxel (candidates, not decisions)

Context: there is one defensive loadout per player. **Block & Parry** is a shield sphere that shrinks and reddens with a 0–1 meter, includes a 0.15 s parry window at the start of each raise, has a 2 s **Broken** lockout and refills over 3 s. **Phase** is a see-through ghost with a 1.5 s meter and a 1.5 s **Exhausted** lockout. Today the only cue is the floor arc, which the body hides.

- **C1. Ready pop (complaint #1).** When the lockout ends, play one on-body burst. It could be a squash-stretch "shake-off" of the critter plus a short ring that expands outward past r+10 on the camera side, and a distinct short chime that is not used anywhere else. Precedents: the bell, the Cloud sound and Splatoon sub-ready (pattern 6). Tune it to sit below a break in the attention hierarchy.
- **C2. Separate "full" cue (complaint #2).** Use two events. The first is "usable" (C1). The second is "full" when the meter reaches 1, as a smaller sparkle or tick on the critter with a soft tone, like Splatoon's sparkle or SF6's smile returning. Or show "not yet full" with a cue that stays on (pattern 7), such as dimmed eyes or a dimmed antenna, or a small "tank" or leaf on the back that fills (Dead Space, Splatoon). Playtest whether the always-on version or the one-shot version reads better.
- **C3. Broken body state (for punishers).** Use a dazed pose that the critter never adopts otherwise, plus 1–2 stars or a halo **above the head** (the camera always sees it), a desaturated or red-flashing body, and a soft looping sound for the 2 s. All copy Smash. Optionally add a small pop-up at the moment of breaking, so the event is seen even by players who weren't watching.
- **C4. Exhausted body state (Phase).** Make it different from Broken so that loadouts stay distinguishable. A panting or drooping idle and a greyed body, as in SF6 Burnout, with no stars. The ghost alpha snaps back to fully solid with a "thunk", so opponents see that the critter can be hit again.
- **C5. Phase ending warning.** In the last ~0.4 s of the meter, flicker the ghost alpha or speed up a hum (the Mario star speed-up). Its end is when the critter becomes vulnerable, which matters to both players.
- **C6. Shield level while held.** Keep shrink plus redden. Consider a crackle or flicker below about 0.25 (the Overwatch readability pass, Yoshi's darkening) and a short static texture on each blocked hit (Ultimate) so that chip damage reads.
- **C7. Parry window and success.** Show a brief rim or outline on the bubble during the 0.15 s window (Rivals). On success, use a bright flash, glowing eyes, a hit-freeze on the attacker and a distinct "chlink" (Smash Ultimate). Missed parries need no special cue. The recovery from the normal outcome is the punish.
- **C8. Tuning hooks.** Expose cue intensities and durations in Settings, for example ready-pop size and volume, the full-cue mode (one-shot, always on, or off), the dazed overlay strength and the phase warning lead time. Designers can then A/B test them in playtest without new builds.
