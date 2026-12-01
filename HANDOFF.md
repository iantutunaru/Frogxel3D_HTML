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
The landing page audit's fixes are in (FH-Q40).

**Hold the push until step 1 is done.** The second developer asked on 2026-12-01 for every mention of him to be
deleted (FH-Q72), and the user said to go ahead with the docs and the git history (FH-Q73). The page, the README
and the current docs no longer name him: they say "the second developer" (rules: `_audit/name_rules.py`).

What is left is the history. Measured on 2026-12-01 over every object of every ref (`python
_audit/name_scan.py`; it prints counts, never the email):

- **262 commits, 15 with his name and private email as author.** Commit objects hold 35 mentions (authors and
  messages). His email is in no file.
- **Old versions of 8 files name him**, and no build file does: `Game Brief/Build_Register.md` (693 mentions over
  all its versions), `docs/decisions/process.md` 96, `Game Brief/Build_Register_Archive.md` 33, `HANDOFF.md` 28,
  `site/index.html` 12, `README.md` 7, `docs/checks/landing-page-2026-12-01.md` 3,
  `Game Brief/Playtests/2026-10-07.md` 2.
- **Refs that hold the old history:** `main`, `kungfu-combat`, `lobby`, both `backup/*`, both `claude/*` (each
  with a worktree: 3 worktrees in all), 10 `refs/codex/turn-diffs/checkpoints/*`, 1 tag, and `origin/main` and
  `origin/kungfu-combat`. So GitHub already has the old history.
- **`git filter-repo` is not installed** (checked: neither the git command nor the Python module).

1. **The history rewrite**, after a short grilling round on three points:
   - **What the 15 commits show as author.** A neutral name ("Second developer", with an address at
     `example.invalid`), or the user's own name. Recommended: the neutral name, because the history then still
     says truthfully that a second person made those builds.
   - **The tool.** Install `git-filter-repo` (a download from PyPI, which needs the user's OK), or use the
     built-in `git filter-branch` with an index filter that rewrites the 8 files' old versions byte for byte.
     Recommended: `git-filter-repo`; git's own manual points to it and warns against `filter-branch`.
   - **The GitHub side.** Unknown, to look up first: whether the GitHub repo is private today, and what GitHub
     keeps after a force push (its page "Removing sensitive data from a repository"). If old commits stay
     reachable there, the sure way is to delete the GitHub repo and create it again before the first public
     push. Also decide what happens to `lobby`, `backup/*`, `claude/*` and the Codex refs: rewritten too, or
     deleted.

   Then, in order: a backup first (`git bundle create` with `--all`, kept outside what is pushed); the rewrite
   of authors, messages and the 8 files with `_audit/name_rules.py`; the commit ids cited in the docs and in
   this file moved to their new values from the tool's old-to-new map; `python _audit/name_scan.py` must print
   an empty token list and one author; `npm run check`. `--force-with-lease` in step 2 needs remote refs that
   match GitHub, so check that command after the rewrite.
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

**Model: Opus, high effort.** First the history rewrite ("Going public", step 1: a round, then the rewrite);
after the push, checking the live site and reading the usability test's notes.

**Done (2026-12-01, third chat)**

- **Two rounds, all recommendations taken:** FH-Q45 to FH-Q60 (the findings) and FH-Q66 to FH-Q71 (after the fix
  pass was measured), in `docs/decisions/process.md`. FH-Q61 to FH-Q65 are another chat's, on `measure.js`. The
  next id is FH-Q74.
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

1. **The history rewrite** ("Going public", step 1, FH-Q73): its round, then the rewrite, then the user's
   steps there.
2. **Still open in the browser:** the other four builds' first screens with the link (the agent looked at
   screenshots of all seven; this chat looked at I42, K08 and I34); Back after a match on I40 (its handler is
   gone by text, never seen to fire); print preview; the favicon at a true 16 px; a real screen at 100%.
3. **After the site is public:** the workflow's first run (it relies on the runner's own Node for
   `tools/site.mjs`); the 404 page and `builds/` on the real host; a link-preview check of the address on
   LinkedIn; the speed entries, navigation-116, testing-045 and accessibility-051; real devices and other
   browsers.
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

    Read HANDOFF.md and do step 1 of "Going public": the round on the history rewrite, then the rewrite.
