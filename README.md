<p align="center">
  <a href="https://iantutunaru.github.io/Frogxel3D_HTML/"><img src="docs/media/banner.jpg" width="100%" alt="The Frogxel logo above a storybook town. Play the game in your browser."></a>
</p>

# Frogxel: a couch party brawler, prototyped with AI

Brawl for the zone in the middle of a busy storybook avenue. Shove rivals into traffic, trade strikes and throws,
block or slip through their attacks, and hold the zone alone long enough to win the round. 2 to 4 players on one
screen, keyboard or gamepads.

**[Play it in your browser](https://iantutunaru.github.io/Frogxel3D_HTML/)** (desktop Chrome or Edge; two players
can share one keyboard)

<p align="center">
  <a href="https://iantutunaru.github.io/Frogxel3D_HTML/builds/">All builds</a> ·
  <a href="#built-with-ai">How it was built</a> ·
  <a href="#watch-it-change">How it changed</a> ·
  <a href="Game%20Brief/">Design documents</a> ·
  <a href="docs/decisions/process.md">Decision log</a>
</p>

<p align="center">
  <b>42</b> integration builds · <b>60</b> experiments · <b>5</b> weeks · <b>119</b> AI chats measured · <b>$1,094</b> at API prices
</p>

<!-- VIDEO: a 60 to 90 second gameplay clip and a GIF go here, in place of the picture below (see docs/sessions.md, "Gameplay video"). -->
<p align="center">
  <a href="https://iantutunaru.github.io/Frogxel3D_HTML/builds/42-integration.html"><img src="docs/media/i42-match.jpg" width="100%" alt="A match in the final build. The red cat holds the zone in the middle of the avenue; the blue mouse stands on the road between two taxis."></a>
</p>

Built in five weeks by Ianis Tutunaru, advised by senior game developer Ivan Tutunaru, with an AI coding agent
writing the code. No engine and no libraries: plain JavaScript, a hand-written WebGL2 renderer for the 3D builds,
and every build is one self-contained HTML file.

## Watch it change

Every build is still playable. These seven show the design changing week by week: from a dungeon prize race to a
city traffic race to King of the Hill, then from 2D to 3D. Click a picture to play that build.

<table>
  <tr>
    <td align="center" valign="top" width="25%"><a href="https://iantutunaru.github.io/Frogxel3D_HTML/builds/03-integration.html"><img src="site/thumbs/I03.jpg" width="200" alt="Top-down dungeon with rivers, wooden bridges and treasure tokens"></a><br><b>Dungeon race</b><br>I03, 13 Sep<br><sub>Grab treasure, cross rivers, carry it home.</sub></td>
    <td align="center" valign="top" width="25%"><a href="https://iantutunaru.github.io/Frogxel3D_HTML/builds/15-integration.html"><img src="site/thumbs/I15.jpg" width="200" alt="City junction with traffic on two crossing roads"></a><br><b>City traffic</b><br>I15, 21 Sep<br><sub>New setting: a city junction, where cars are the hazard.</sub></td>
    <td align="center" valign="top" width="25%"><a href="https://iantutunaru.github.io/Frogxel3D_HTML/builds/34-integration.html"><img src="site/thumbs/I34.jpg" width="200" alt="Diagonal six-lane avenue with a capture zone in the middle"></a><br><b>King of the Hill</b><br>I34, 29 Sep<br><sub>New goal: hold one zone on a busy avenue.</sub></td>
    <td align="center" valign="top" width="25%"><a href="https://iantutunaru.github.io/Frogxel3D_HTML/builds/39-integration.html"><img src="site/thumbs/I39.jpg" width="200" alt="Storybook street with two critter players, traffic and the zone"></a><br><b>Storybook town</b><br>I39, 6 Oct<br><sub>Strikes, throws, health, a storybook town.</sub></td>
  </tr>
  <tr>
    <td align="center" valign="top"><a href="https://iantutunaru.github.io/Frogxel3D_HTML/builds/40-integration.html"><img src="site/thumbs/I40.jpg" width="200" alt="3D town with a parade ground lobby seen from above"></a><br><b>First 3D build</b><br>I40, 13 Oct<br><sub>The move to 3D, rebuilt in modules with tests.</sub></td>
    <td align="center" valign="top"><a href="https://iantutunaru.github.io/Frogxel3D_HTML/builds/42-integration.html"><img src="site/thumbs/I42-420.jpg" width="200" alt="The Frogxel title screen"></a><br><b>Final build</b><br>I42, 16 Oct<br><sub>Character select returns; the last build on <code>main</code>.</sub></td>
    <td align="center" valign="top"><a href="https://iantutunaru.github.io/Frogxel3D_HTML/builds/k08-duel-play.html"><img src="site/thumbs/K08.jpg" width="200" alt="Two critters facing off in a sand arena"></a><br><b>Kung fu duel</b><br>K08, 18 Oct<br><sub>A side one-on-one experiment in physical fighting.</sub></td>
    <td></td>
  </tr>
</table>

## What this repo shows

A prototype made one playable build at a time, with the whole process left in view:

- **42 integration builds and 60 experiment builds** on `main`, from 13 Sep to 16 Oct 2026, every one still
  playable from `prototypes/`.
- **8 more builds** of a separate physical 1v1 duel experiment on the `kungfu-combat` branch (16 to 18 Oct).
- **Every decision written down:** the design documents with each rule labelled LOCKED, PROTOTYPE DEFAULT or
  PLAYTEST, a register of every build and experiment with its result, playtest reports with logged match data,
  and decision logs.

## Built with AI

Ianis directed and designed; Claude wrote the code in chats, one build or experiment per chat (Claude Code on
Opus 5.5 from 24 Sep).

**The numbers.** From 24 Sep to 21 Oct, measured from the chat logs with `tools/usage.mjs`:

| | |
| --- | --- |
| Claude Code chats | 119 (968 prompts) |
| Cost, API prices (ccusage) | $1,094 in total; median $6.62 a chat |
| Build files added in that time | 82, about $13 each |
| Median cost a chat, 3D era before the overhaul (5 to 12 Oct) | $11.77 |
| Median cost a chat after the overhaul (13 to 21 Oct) | $4.14 |

The builds from 13 to 23 Sep were also made with Claude, on an earlier subscription whose chat logs are not on
this PC, so they are not in these numbers.

**How a build was made.**

1. **Grilling round.** Before a build, the agent asks every open design question in one round, each with a
   recommendation; the answers go into the design document or a decision log.
2. **Spec, then build.** Bigger changes got a spec in `Game Brief/Specs/`; the agent built it as a new experiment
   file beside the current build, so two versions could be played side by side.
3. **Playtest.** The designers played it, often two players on gamepads. An in-game logger saved each match as
   JSON (timings, deaths, ratings), and the agent turned the notes into a playtest report.
4. **Settle.** Each experiment was adopted into the next integration build or binned, and the Build Register says
   which and why.

**Fixing the workflow when it got expensive.** By the 3D builds a chat cost twice as much as in 2D: one 1 MB HTML
file, long chats, every check done by eye. On 13 Oct Ianis measured the cost chat by chat
([docs/token-baseline.md](docs/token-baseline.md)) and rebuilt the workflow
([docs/workflow-overhaul.md](docs/workflow-overhaul.md)): the single file split into modules in `src/` with a build
script, a lint, a smoke test in headless Chrome, and a debug hook (`window.DBG`) so the agent could check its own
work. The median chat cost fell from $11.77 to $4.14.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/media/cost-per-chat-dark.svg">
    <img src="docs/media/cost-per-chat-light.svg" width="860" alt="Bar chart of the cost of each of the 119 chats, oldest first. 2D builds, 24 Sep to 4 Oct: 41 chats, median $5.42. 3D builds, 5 to 12 Oct: 44 chats, median $11.77. After the overhaul, 13 to 21 Oct: 34 chats, median $4.14.">
  </picture>
</p>

**Reused across projects.** The agents' shared rules and skills live in
[ai-agent-setup](https://github.com/iantutunaru/ai-agent-setup); `AGENTS.md` here is this project's part.

### What I learned

1. **Most of the cost came from how I worked, not from the tool.** In the 86 chats measured on 13 Oct, about half
   the spend ($436) was the agent re-reading long chats, many of them past 250k tokens and built around one 1 MB
   file. The fix was a fresh chat for each task, plus a hand-over note once a chat passed 250k
   ([token baseline](docs/token-baseline.md), [overhaul](docs/workflow-overhaul.md) decision 13).
2. **Give the agent a way to check its own work.** A smoke test, a lint and a debug hook replaced me checking every
   change by eye in the browser ([overhaul](docs/workflow-overhaul.md) decisions 8 to 10).
3. **Prove a refactor changed nothing before building on it.** The split into modules had to rebuild byte for
   byte. The cleanups after it were checked by comparing the code's structure with `tools/same-code.mjs`
   ([overhaul](docs/workflow-overhaul.md) decision 4 and the stage notes).
4. **Make experiments switchable, and decide on every one.** X39.04 to X39.17 were whole-file copies, each built
   on the one before, and none was decided until I40. X42.01 to X42.06 never were. The fix was a switch per
   experiment in one source tree ([overhaul](docs/workflow-overhaul.md) decision 5).

## Why it stopped

On 21 Oct Frogxel was redesigned from scratch as a different game (a slapstick saboteur errands race), now built
in a separate private repo. This prototype is frozen as it was; the X42 experiments on `main` were built and never
settled.

## How to play

A match needs two players; two can share one keyboard. The controls are also on the
[landing page](https://iantutunaru.github.io/Frogxel3D_HTML/).

<details>
<summary><b>Starting a match, and the controls</b></summary>

<br>

Click Play. Each player presses Push (F, / or A) to join, picks a critter, and presses Push again to ready up;
then hold Enter or Start to begin. A round is won by holding the zone alone for 20
seconds; the first player to win 2 rounds wins the match. Traffic and the map's edges are the biggest threats.

| Action | Keyboard 1 | Keyboard 2 | Gamepad |
| --- | --- | --- | --- |
| Move | W A S D | Arrow keys | Left stick |
| Push (no damage, knocks back) | F | / | A |
| Light strike | G | . | X |
| Heavy strike | T | ; | Y |
| Grab and throw | R | L | B or LB |
| Block or Phase (your loadout) | H | , | RB or RT |
| Taunt | Y | K | D-pad |

Keys can be rebound in the Controls menu. Esc pauses.

</details>

## Where things are

| Path | What it holds |
| --- | --- |
| `prototypes/` | every build, one self-contained HTML file each; open one in Chrome to play it |
| `src/` | the source of the builds from I40 on ([src/README.md](src/README.md) maps it) |
| `Game Brief/` | design documents (GDD v0.1 to v0.3), roadmap, Build Register, specs, playtests |
| `docs/` | decision logs, workflow and cost notes, [docs/INDEX.md](docs/INDEX.md) lists every doc |
| `tools/` | build, lint, smoke test, debug hook, usage report |
| `site/` | the landing page that GitHub Pages serves |
| branches | `main` (the game), `kungfu-combat` (the 1v1 duel), `lobby` (a parked lobby rebuild) |

<details>
<summary><b>Run it locally</b></summary>

<br>

Open `prototypes/42-integration.html` in Chrome. To rebuild from `src/`: Node 24, then `npm install` and
`npm run check` (build, lint, smoke test).

</details>

## Credits

- **Ianis Tutunaru:** design, direction, playtesting; built the prototype with Claude Code.
- **Ivan Tutunaru:** senior game developer; design advisor and playtester, and builder of 9 of the first 23
  integration builds (13 to 23 Sep).

All rights reserved, Ianis and Ivan Tutunaru. The code and builds are here to read and play, not to reuse.
