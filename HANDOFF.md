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

Steps 1 to 6 are done (pushed, public, Pages on, the About box filled in), and so is the push of the fifth chat's
commits (read on 2026-12-01: `main` matched `origin/main`). The backup branches are deleted (FH-Q96).

1. Push the sixth chat's commits: `git push origin main` ("What I learned", the report's new checks, the three
   tools, the decision log, this file).
2. Repo Settings, General, Social preview: upload `site/thumbs/og.jpg`, so a pasted GitHub link shows the title
   art (FH-Q87; no command does this). Read on 2026-12-01: GitHub still shows its generated card.
3. Record the gameplay video (`docs/sessions/video-r1.md`), and run the usability test on the public site
   before the link goes on the CV and LinkedIn (`docs/sessions/landing-page-usability-r1.md`, FH-Q57). Both
   Results sections read "none yet" on 2026-12-01.
4. LinkedIn's Post Inspector on `https://iantutunaru.github.io/Frogxel3D_HTML/` (it needs your sign-in): does
   the preview show the title art, the title and the description?

Never push the local `claude/*` branches a later chat may make.

**Pictures.** `node tools/thumbs.mjs [ids]` rewrites `site/thumbs/` and the README's banner (`docs/media/banner.jpg`;
each crop is in its `BUILDS` entry; `--raw` re-crops the last captured frames without capturing again). It needs
Python with Pillow (`tools/thumbs-encode.py`). `node tools/still.mjs` captures the README's gameplay picture
(`docs/media/i42-match.jpg`): the traffic differs from run to run, so look at the frames and name one.
`node tools/cost-chart.mjs` redraws the README's cost chart from `docs/media/cost-per-chat.csv`.
`node tools/icons.mjs` redraws the icons from `favicon.svg`. Local site check: `node tools/site.mjs` assembles
`_site/` as the workflow does, then start the `site` preview (`.claude/launch.json`, port 8133).

**Measuring.** `tools/slow-line.mjs` serves `_site/` over a simulated line (it slows prefetches too, unlike
Chrome's throttle); `tools/click-trial.mjs` times the click on Play with and without a speculation rule;
`tools/engines.mjs` opens the live site in Firefox or WebKit. Usage is in each header.

## Next chat: the video and the usability test

**Model: Opus, high effort.** Start it once you have done step 3 above (or either half of it).

**Done (2026-12-01, sixth chat)**

- **README round 2** (FH-Q88 to FH-Q93, all recommendations taken; the next id is FH-Q97): "What I learned"
  with four lessons under "Built with AI", in the first person; the missing subject in "Fixing the workflow";
  eight repo topics set with `gh repo edit` and read back.
- **The speculation rule was tried and left out** (FH-Q91 and its outcome): a quick click gains about 0.1 s;
  the 1.5 s bar is met only after the pointer rests 1.5 s or more on the button.
- **Checks, written into the report** (`docs/checks/landing-page-2026-12-01.md`, "Sixth chat"): the W3C HTML and
  CSS validators give no messages for the landing page and `builds/`; Firefox 157 and WebKit load all four pages
  with no errors and draw the 3D title screens; on github.com the cost chart switches between its light and dark
  file, both folds open, every picture and strip link works; the printed live page holds FH-Q76 and FH-Q77.
- **Clean-up** (FH-Q94 to FH-Q96): both old worktrees, their `claude/*` branches and the two `backup/*`
  branches are gone; `main`, `kungfu-combat` and `lobby` remain, locally and on GitHub.

**Left, in order**

1. **The user's steps** under "Going public".
2. **After the push, on github.com:** look at "What I learned" as rendered (logged out), and that the
   `#built-with-ai` link from the landing page still lands on its heading.
3. **The video:** once recorded, the GIF and the clip take the VIDEO slot in the README (`docs/sessions/video-r1.md`
   says how), and the gameplay still leaves.
4. **The usability test's notes,** read with the `usability-test` skill; findings into the report, fixes put to
   the user as a grilling round.
5. **Not reached, and only the user can do them:** real phones (phone-043 to phone-045) and an old browser
   (testing-072). A question for a later round if wanted: try play itself (keys, a gamepad) in Firefox and add
   it to the page's "tested in Chrome and Edge" line.

**Gotchas**

- **README links others rely on:** the landing page links to `#built-with-ai`, so that heading keeps its words;
  `docs/sessions/video-r1.md` points at the README's VIDEO comment and its controls table.
- **Room:** the report's findings rows carry each entry's words. Do not read `_audit/shown-notmet.txt`,
  `notmet-dump.txt` or the checked files (about 60,000 tokens together).
- **The local site:** `node tools/site.mjs`, then `preview_start` "site" (port 8133). If the port is held by an
  old server the preview moves to another port and fails; stop it and start again. Unlike GitHub Pages, the
  local server lists folders, and the 404 page's link (`/Frogxel3D_HTML/`) only works on the real site.
- **The browser pane** draws a 1280 window at 0.625 scale: a screenshot shows no fine detail. After a resize,
  reload before measuring. While the pane is hidden, `innerWidth` reads 0 and heights come out wrong. For
  timings use headless Chrome through `puppeteer-core`, with a new browser per run for an empty cache.
- **Timing a prefetched navigation:** puppeteer's `waitForNavigation` never returns after one; read the new
  page's `performance.getEntriesByType('navigation')[0].loadEventEnd` instead (`tools/click-trial.mjs`).
- **Timers on Windows** wake about every 15 ms: a throttle that sleeps per small chunk runs slower than its rate.
  `tools/slow-line.mjs` uses a token bucket for that reason.
- **The W3C validator's web page** answers automated browsers with a Cloudflare bot check; leave it alone and
  use the JSON interfaces (`https://validator.w3.org/nu/?out=json&doc=...`,
  `https://jigsaw.w3.org/css-validator/validator?output=json&uri=...`).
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
