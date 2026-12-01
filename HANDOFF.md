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

Prepared on 2026-12-01; `main` and `kungfu-combat` were rewritten (FH-Q23, FH-Q29), so the first push is forced.
**Hold these steps until the landing page audit below is finished and its fixes are in (FH-Q40).** Ivan's read
(step 1) comes after the fixes too, so he reads the page once.

1. Ivan reads and approves his credit lines (FH-Q36): the README's Credits and line 32, the landing page's pitch
   and footer. Change them first if he asks.
2. `git push --force-with-lease origin main kungfu-combat`
3. `git push -u origin lobby` and `git push origin kungfu-K08-reference`
4. GitHub, repo Settings, General: change visibility to **Public**.
5. Settings, Pages: Source **GitHub Actions**; then Actions, "Pages", **Run workflow**. The site is
   `https://iantutunaru.github.io/Frogxel3D_HTML/`.
6. Repo About (gear icon): a one-line description and the site as Website.
7. Record the gameplay video (`docs/sessions/video-r1.md`).
8. Once the site works: `git branch -D backup/pre-gdd-removal backup/kungfu-pre-mixamo` (they hold the removed
   files; never push them, nor the local `claude/*` branches).

Thumbnails: `node tools/thumbs.mjs [ids]` rewrites `site/thumbs/` (each build's crop is in its `BUILDS` entry;
`--raw` re-crops the last captured frames without capturing again). It needs Python with Pillow
(`tools/thumbs-encode.py` writes the JPEG and WebP files); `node tools/icons.mjs` redraws the icons from
`favicon.svg`. Local site check: `node tools/site.mjs` assembles `_site/` as the workflow does, then start the
`site` preview (`.claude/launch.json`, port 8133).

## Next chat: close the second round, then the user goes public (fixes done 2026-12-01)

**Model: Opus, high effort.** What is left is logging, small page edits and docs; no layout pick is argued.

**Done (2026-12-01, third chat)**

- **The findings round:** the user took all 16 recommendations, logged as FH-Q45 to FH-Q60 in
  `docs/decisions/process.md` (FH-Q61 to FH-Q65 are another chat's, on `measure.js`; the next id is FH-Q66).
- **The fixes are in** (commits 0d196d6 the page, e1332c5 the publishing script). One Opus agent worked from
  `_audit/fix-list.md` (42 items, each with a measured target); the coordinating chat measured again in the
  browser pane. At 1280x680 (content width 1265) the last card ends at 671.7 px (670 before; target 680), all six
  cards 92 px tall; at 375x812 no sideways scroll, the touch line shows, the builds come before the controls; at
  1100 two columns with nothing cut off. `npm run check` passes.
- **No decided fix was dropped.** With every fix in, the page first ran to 728 px. Three changes brought it
  back: the sentence "A match needs two players; two can share a keyboard." stands in the How to play card
  instead of the note (the note is one line again, 24 px); the K08 card reads "A side one-on-one experiment in
  physical fighting." (two lines instead of three, 20 px); the cards' vertical padding is 4 px (12 px). The
  page's top padding is 12 px. The longer lead ("all are in the GitHub repo") took two lines, so the short one
  is in, as FH-Q60 allows.
- **`tools/site.mjs`** assembles `_site/` for the workflow and the local preview and changes the copies only:
  titles, a fixed link "Frogxel: all builds" at the top centre (no corner is free on I42's join screen), the
  `beforeunload` handler out of I40, I42 and K08, K08 as `builds/k08-duel-play.html`, a `builds/index.html` and a
  `404.html`. It stops with an error when something it expects is missing. The workflow has not run yet.
- **A lone player in I42, looked at in the browser:** the start circle shows "WAIT, Need 2+ players" and the
  empty P2 card shows "/ Push/Dash to join"; joining Player 2 with /, readying both and holding Enter starts a
  match. So FH-Q46's words are right.
- **The usability script** (`docs/sessions/landing-page-usability-r1.md`): its open parts are filled from
  FH-Q57 and FH-Q58 (commit 3e83561). The tasks wait for the user's approval.

**Left, in order**

1. **The second round's answers** (asked at the end of the third chat; if the user has not answered, ask again
   with `mattpocock-skills:grilling`, then log from FH-Q66):
   - R1 the two-player sentence in the How to play card (in), or back in the note at the cost of a dropped fix;
   - R2 the K08 card's words: "A side one-on-one experiment in physical fighting." (in), or one of "A one-on-one
     experiment in physical fighting.", "A separate one-on-one fighting experiment.", "Side experiment:
     one-on-one physical fighting." (all measured at two lines);
   - R3 the words of the two small pages (`builds/index.html`: heading and link both "Frogxel: all builds";
     `404.html`: "Page not found" and the same link) and the link preview's picture text ("The Frogxel title
     screen"); recommended: heading "Frogxel builds" with the link "See all builds", and on the 404 page the
     link "Go to the Frogxel home page";
   - R4 the link's place over the games: top centre, just above the town-hall clock during a match;
   - R5 a line under the controls table, "Keys are named as on a US keyboard.": the game reads keys by position
     (`e.code`, `src/js/init.js` 1 and `KEY_GLYPH` in `src/js/core.js` 18), so on another layout Player 2's
     / . ; , sit on other keys;
   - R6 the usability script's tasks: approve or change.
2. **The report:** add a short "After the fixes" paragraph to `_audit/report-head.md` (the commits, the measured
   total, the picks of FH-Q45 to FH-Q60 and the later ids) and rebuild with `python _audit/build_report.py`
   (`problems` and `dashes` must be empty).
3. **Ivan's read** ("Going public" step 1) covers what changed in his lines: the pitch is now two paragraphs
   (his sentence word for word), the footer gained a dated line, and the page's structured data names him as
   contributor (name only).
4. **Still open in the browser:** the other six builds' first screens with the link (the agent looked at
   screenshots; this chat looked at I42, K08 and I34); Back after a match on I40 (its handler is gone by text,
   never seen to fire); print preview; the favicon at a true 16 px; a real screen at 100%.
5. **After the site is public:** the workflow's first run (it relies on the runner's own Node for
   `tools/site.mjs`); a link-preview check of the address on LinkedIn; the speed entries, navigation-116,
   testing-045 and accessibility-051; real devices and other browsers; then the usability test (FH-Q57) and the
   "Automatic (done)" line in its script.

**Gotchas**

- **Room:** the report's findings rows carry each entry's words. Do not read `_audit/shown-notmet.txt`,
  `notmet-dump.txt` or the checked files (about 60,000 tokens together).
- **The local site:** `node tools/site.mjs`, then `preview_start` "site" (port 8133). If the port is held by an
  old server the preview moves to another port and fails; stop it and start again. Unlike GitHub Pages, the
  local server lists folders, and the 404 page's link (`/Frogxel3D_HTML/`) only works on the real site.
- **The browser pane** draws a 1280 window at 0.625 scale: a screenshot shows no fine detail. After a resize,
  reload before measuring. The last card's bottom reads 2 px apart from run to run: compare differences.
- **Keys in a build:** the pane's `computer key` presses arrive without a key code, and the builds read
  `e.code`: F and Enter worked by luck of their names, / did not. Send keys by script instead:
  `dispatchEvent(new KeyboardEvent('keydown', {code: 'Slash', bubbles: true}))` and the matching `keyup`; a
  held Enter is one `keydown`, repeats every 100 ms for 3 s, then `keyup`, which starts the match.
- **`measure.js` before `2026-12-01a`** misread a picture with `srcset`, recorded no scrollbar width and skipped
  two-line blocks. Fixed in agent-setup (FH-Q61 to FH-Q65; pull request #17, merged 2026-12-01). A PC whose
  setup has not pulled since runs the old script: check `page.script`.
