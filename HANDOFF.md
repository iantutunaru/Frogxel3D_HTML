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
The landing page audit's fixes are in (FH-Q40) and Ivan has approved his lines (FH-Q75), so the steps can start.

1. Done: Ivan approved his credit lines as written (FH-Q75, 2026-12-01).
2. `git push --force-with-lease origin main kungfu-combat`
3. `git push -u origin lobby` and `git push origin kungfu-K08-reference`
4. GitHub, repo Settings, General: change visibility to **Public**.
5. Settings, Pages: Source **GitHub Actions**; then Actions, "Pages", **Run workflow**. The site is
   `https://iantutunaru.github.io/Frogxel3D_HTML/`.
6. Repo About (gear icon): a one-line description and the site as Website.
7. Record the gameplay video (`docs/sessions/video-r1.md`), and run the usability test on the public site
   before the link goes on the CV and LinkedIn (`docs/sessions/landing-page-usability-r1.md`, FH-Q57).
8. Once the site works: `git branch -D backup/pre-gdd-removal backup/kungfu-pre-mixamo` (they hold the removed
   files; never push them, nor the local `claude/*` branches).

Thumbnails: `node tools/thumbs.mjs [ids]` rewrites `site/thumbs/` (each build's crop is in its `BUILDS` entry;
`--raw` re-crops the last captured frames without capturing again). It needs Python with Pillow
(`tools/thumbs-encode.py` writes the JPEG and WebP files); `node tools/icons.mjs` redraws the icons from
`favicon.svg`. Local site check: `node tools/site.mjs` assembles `_site/` as the workflow does, then start the
`site` preview (`.claude/launch.json`, port 8133).

## Next chat: after the site is public (fixes and both rounds done 2026-12-01)

**Model: Opus, high effort.** What is left is checking the live site and reading the usability test's notes.

**Done (2026-12-01, third chat)**

- **Two rounds, all recommendations taken:** FH-Q45 to FH-Q60 (the findings) and FH-Q66 to FH-Q71 (after the fix
  pass was measured), in `docs/decisions/process.md`. FH-Q61 to FH-Q65 are another chat's, on `measure.js`. The
  next id is FH-Q79.
- **The fixes are in** (commits 0d196d6 the page, e1332c5 the publishing script, and the second round's edits).
  One Opus agent worked from `_audit/fix-list.md` (42 items, each with a measured target); the coordinating chat
  measured again in the browser pane. At 1280x680 (content width 1265) the last card ends at 672 to 674 px
  (target 680), all six cards 92 px tall; at 375x812 no sideways scroll, the touch line shows, the builds come
  before the controls; at 1100 two columns with nothing cut off. `npm run check` passes.
- **No decided fix was dropped.** With every fix in, the page first ran to 728 px. What brought it back: the
  two-player sentence stands in the How to play card (FH-Q66), the K08 card's shorter words (FH-Q67), 4 px of
  vertical padding in the cards, 12 px at the top of the page, and the lead in its short form.
- **`tools/site.mjs`** assembles `_site/` for the workflow and the local preview and changes the copies only:
  titles, a fixed link "Frogxel: all builds" at the top centre (FH-Q69), the `beforeunload` handler out of I40,
  I42 and K08, K08 as `builds/k08-duel-play.html`, a `builds/index.html` and a `404.html` (FH-Q68). It stops with
  an error when something it expects is missing. The workflow has not run yet.
- **A lone player in I42, looked at in the browser:** the start circle shows "WAIT, Need 2+ players" and the
  empty P2 card shows "/ Push/Dash to join"; joining Player 2 with /, readying both and holding Enter starts a
  match.
- **The usability script** (`docs/sessions/landing-page-usability-r1.md`) is filled in and its tasks approved
  (FH-Q57, FH-Q58, FH-Q71). Its "Automatic (done)" line is written when the session is prepared.
- **The report** carries an "After the fixes" paragraph at its top; the fixed page has not had a full check of
  its own.

**Left, in order**

1. **The user's steps** under "Going public": 2 to 5 done on 2026-12-01 (pushed, public, Pages on, the manual
   workflow run deployed; the earlier red run is the push's, made before Pages was on). bfc9e82 (tab icons) is pushed
   and live. Left: push the print fix (below), the About box (6), then 7 and 8.
2. **Done in the browser (2026-12-01, fourth chat):**
   - I03, I15, I39 and I40 show "Frogxel: all builds" at top centre, clear of the title; at its centre the link
     is the top element (I40).
   - Live site: landing page, I42, K08, `builds/` and the 404 page (status 404, link to `/Frogxel3D_HTML/`) all
     work. Each build logged a 404 for `/favicon.ico` at the domain root: the copies linked no icon. Fixed in
     `tools/site.mjs` (bfc9e82, pushed and deployed): builds, `builds/index.html` and `404.html` link both
     icons; live I42 loads `favicon.ico` and `favicon.svg` from the site (200). Pages are cached up to 10
     minutes: add `?v=n` to see a fresh copy.
   - Favicon at a true 16 px (the .ico's 16 frame, on light and dark): reads as a frog face, eyes and mouth hold.
   - Print (headless Chrome PDF, A4 and Letter): two pages, no sideways overflow, touch line hidden. Fixed
     with print-only rules (FH-Q76, FH-Q77): the main button prints as black text in a black outline, "How to
     play" opens page 2 with its card. The screen look is unchanged (checked in the pane).
   - Back on I40: closed on the code evidence (FH-Q78). The pane never shows "Leave site?" (not even for a
     control page whose listener always asks); the copy contains no `beforeunload` and `onbeforeunload` is null.
   - Still open: a real screen at 100% (the user's).
3. **Next:** after the push, the printed live page; a link-preview check of
   the address on LinkedIn; the speed entries, navigation-116, testing-045 and accessibility-051; real devices
   and other browsers.
4. **The usability test** (FH-Q57), then its notes read with the `usability-test` skill.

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

## Start line

**Model:** Opus, high effort.

    Read HANDOFF.md and continue from "Left, in order".
