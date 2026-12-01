# Frogxel3D HTML prototype: handoff

**Frozen on 2026-10-21; public portfolio piece since 2026-11-29.** Frogxel was redesigned from scratch as GDD v1.0,
a slapstick saboteur errands race, built in a separate private repo (Frogxel Town Mayhem). Nothing is built here
any more; work here keeps the README, the landing page (`site/`) and the docs correct.

## What is where

- **`main`**: I42 v0.31.0 (`prototypes/42-integration.html`) plus experiments X42.01 to X42.06, built and never
  settled (their specs are in `Game Brief/Specs/`; X42.06's file has all six).
- **`kungfu-combat`**: a 1v1 duel with physical, animation-driven fighting, frozen at K08 (tag
  `kungfu-K08-reference`, `prototypes/K08-duel-play.html`). Its spec is `Game Brief/Specs/kungfu-combat.md`.
- **`lobby`**: the bootcamp lobby and its rebuild (X41.01, X41.02), parked.
- **GitHub Pages**: `.github/workflows/pages.yml` publishes `site/index.html` with I42, the milestone builds
  listed there and K08 (fetched from the `kungfu-combat` branch). Add a build to the page by adding it to `site/index.html` and to
  `BUILDS` in `tools/site.mjs`, which the workflow runs.

## Reading the old prototype

Open a `prototypes/*.html` file in Chrome to play it. `npm install` once, then `npm run check` (build, lint, smoke)
still works on `src/`; usage is in each `tools/` script's header.

## Going public (the user's steps)

Steps 1 to 6 are done (pushed, public, Pages on, the About box filled in: read with `gh repo view` on 2026-12-01).

1. Push the commits made since: `git push origin main` (the print fix, the README upgrade, hand-over notes).
2. Repo Settings, General, Social preview: upload `site/thumbs/og.jpg`, so a pasted GitHub link shows the title
   art (FH-Q87; no command does this).
3. Record the gameplay video (`docs/sessions/video-r1.md`), and run the usability test on the public site
   before the link goes on the CV and LinkedIn (`docs/sessions/landing-page-usability-r1.md`, FH-Q57).
4. Once the site works: `git branch -D backup/pre-gdd-removal backup/kungfu-pre-mixamo` (they hold the removed
   files; never push them, nor the local `claude/*` branches).

**Pictures.** `node tools/thumbs.mjs [ids]` rewrites `site/thumbs/` and the README's banner (`docs/media/banner.jpg`;
each crop is in its `BUILDS` entry; `--raw` re-crops the last captured frames without capturing again). It needs
Python with Pillow (`tools/thumbs-encode.py`). `node tools/still.mjs` captures the README's gameplay picture
(`docs/media/i42-match.jpg`): the traffic differs from run to run, so look at the frames and name one.
`node tools/cost-chart.mjs` redraws the README's cost chart from `docs/media/cost-per-chat.csv`.
`node tools/icons.mjs` redraws the icons from `favicon.svg`. Local site check: `node tools/site.mjs` assembles
`_site/` as the workflow does, then start the `site` preview (`.claude/launch.json`, port 8133).

## Next chat: README round 2, then the look on GitHub

**Model: Opus, high effort.** What is left is a short question round, a look at the pushed README and reading the
usability test's notes.

**Done (2026-12-01, fifth chat, on Fable by the user's choice)**

- **README upgrade, round 1** (FH-Q79 to FH-Q87, all recommendations taken; the next id is FH-Q88). Against the
  four READMEs the user named: a banner, a links row, a facts line, a gameplay picture of I42 in the slot the GIF
  will take, a strip of seven dated builds linking to the live site, the cost chart (light and dark), "How to
  play" and "Run it locally" folded. Every sentence about Ivan is unchanged (FH-Q75); the "Built in five weeks"
  sentence moved up under the gameplay picture and gained the line on the tech (no engine, no libraries: checked
  by grep in I42 and K08, which hold no script link and no web address).
- **Checked:** the README went through GitHub's own renderer (`gh api markdown`), which keeps `<picture>`,
  `<details>` and the centred blocks; looked at as a page in headless Chrome. `check_text.py`: 0 issues. The
  audit's Flesch score reads 46 on the file because it counts the HTML; the prose alone reads 70, passive 8%,
  no sentence over 25 words.
- **The numbers in the README hold:** `tools/usage.mjs` run again gives 119 chats, $1,094.03, 968 prompts, medians
  $6.62, $11.77 (5 to 12 Oct) and $4.14 (13 to 21 Oct).
- **Live-site checks** are written into the report (`docs/checks/landing-page-2026-12-01.md`, "Live site,
  measured 2026-12-01"): speed, the newest features against MDN's Baseline, the link-preview tags. The About box
  was found already filled in.

**Left, in order**

1. **The user's steps** under "Going public".
2. **README round 2,** held back because the fifth chat reached its quiet zone. Run the grilling skill; these
   are the questions, each with its recommendation:
   - **Lessons (FH-Q86).** Which of these go into a "What I learned" section under "Built with AI", each one
     tied to its doc? (1) The cost was in the workflow, not the platform: long chats over one 1 MB file, and
     cache reads were about half the spend (`docs/token-baseline.md`, "Where the money went"). (2) Give the
     agent a way to check its own work: a smoke test, a lint and a debug hook took the place of a look by eye
     (`docs/workflow-overhaul.md`, decisions 8 to 10). (3) Prove a refactor changed nothing before building on
     it: the split was byte-identical, later passes compared syntax trees with `tools/same-code.mjs` (decision
     4, stage 3). (4) Experiments are flags, not copies, and each one gets settled: X39.04 to X39.17 were chained
     whole-file copies with none settled, and X42.01 to X42.06 never were (decision 5, "What is where" above).
     (5) A fresh chat per task and a hand-over past 250k context (decision 13). Recommended: 1 to 4, with 5 as a
     clause of 1. The words are the user's voice, so the user reads them before they go in.
   - **Topics (FH-Q87).** Set these with `gh repo edit iantutunaru/Frogxel3D_HTML --add-topic <name>`?
     `game-prototype`, `party-game`, `local-multiplayer`, `html5-game`, `webgl2`, `javascript`,
     `ai-assisted-development`, `claude-code`. Recommended: yes, all eight.
   - **The click on Play on a slow line.** Measured: 1.04 to 1.06 s to a loaded build on this line, 2.7 to
     3.6 s on a throttled one (1.6 Mbit/s), against speed-029 (rule: under 1 s from page to page). A speculation
     rule on the landing page would fetch a build when the pointer rests on its link (Chrome and Edge only,
     about 330 KB per build fetched early). Untested. Recommended: try it locally with the same throttle and
     keep it only if the click drops to about 1.5 s; otherwise log the miss as accepted for a frozen build.
3. **After the push, on github.com:** does the cost chart switch between its light and dark file (the
   `<picture>` uses relative addresses in `srcset`: not verified on GitHub), do the two folds open, do the
   strip's pictures show and link. Then the printed live page (FH-Q76, FH-Q77), and LinkedIn's Post Inspector on
   the site's address (the user's, it needs a sign-in).
4. **Not reached:** Firefox and Safari, real phones, an old browser, and the W3C validators (testing-063: they
   need the page's address sent to an outside service, so ask the user first).
5. **The usability test** (FH-Q57), then its notes read with the `usability-test` skill.

**Gotchas**

- **README links others rely on:** the landing page links to `#built-with-ai`, so that heading keeps its words;
  `docs/sessions/video-r1.md` points at the README's VIDEO comment and its controls table.
- **Room:** the report's findings rows carry each entry's words. Do not read `_audit/shown-notmet.txt`,
  `notmet-dump.txt` or the checked files (about 60,000 tokens together).
- **The local site:** `node tools/site.mjs`, then `preview_start` "site" (port 8133). If the port is held by an
  old server the preview moves to another port and fails; stop it and start again. Unlike GitHub Pages, the
  local server lists folders, and the 404 page's link (`/Frogxel3D_HTML/`) only works on the real site.
- **The browser pane** draws a 1280 window at 0.625 scale: a screenshot shows no fine detail. After a resize,
  reload before measuring. The last card's bottom reads 2 px apart from run to run: compare differences. For
  timings use headless Chrome through `puppeteer-core` (as `tools/thumbs.mjs` does), with a new browser context
  per run for an empty cache.
- **Keys in a build:** the pane's `computer key` presses arrive without a key code, and the builds read
  `e.code`: F and Enter worked by luck of their names, / did not. Send keys by script instead:
  `dispatchEvent(new KeyboardEvent('keydown', {code: 'Slash', bubbles: true}))` and the matching `keyup`; a
  held Enter is one `keydown`, repeats every 100 ms for 3 s, then `keyup`, which starts the match. In headless
  Chrome `page.keyboard` sends real codes (`tools/still.mjs`).
- **Pages are cached for 10 minutes** (`max-age=600` on every file): add `?v=n` to see a fresh copy.
- **`measure.js` before `2026-12-01a`** misread a picture with `srcset`, recorded no scrollbar width and skipped
  two-line blocks. Fixed in agent-setup (FH-Q61 to FH-Q65; pull request #17, merged 2026-12-01). A PC whose
  setup has not pulled since runs the old script: check `page.script`.

## Start line

**Model:** Opus, high effort.

    Read HANDOFF.md and continue from "Left, in order".
