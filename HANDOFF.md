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
  listed there and K08 (fetched from the `kungfu-combat` branch). Add a build to the page by adding it to `site/index.html` and to the
  workflow's copy list.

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
`--raw` re-crops the last captured frames without capturing again). Local site check: copy `site/` and the builds
into `_site/` as the workflow does, then start the `site` preview (`.claude/launch.json`, port 8133).

## Next chat: the landing page audit, report and findings round (started 2026-12-01)

**Model: Fable, high effort.** Why Fable: the chat judges the findings, argues layout picks and runs the
findings round (FH-Q41, FH-Q43); the user asked that Fable judge and Opus fix.

A full web-check of `site/index.html` (FH-Q37 to FH-Q44 in `docs/decisions/process.md`). The working files are
in `_audit/` on this PC (git ignores it, FH-Q44), so work in this checkout, not a worktree. The `web-check`
skill's `full-audit.md` is done up to part C step 5; what is left is its step 6 and `SKILL.md` step 5 (the
report).

**Done**

- The frame, the measures, 16 topic agents (`verdicts-<topic>.md`, 1,091 lines) and 5 checking agents
  (`checked-<topic>.md`).
- **Verified** (`_audit/verified.md`): all 79 "not met" lines the checkers confirmed were read against their
  entry and the cited place, and all 16 lines they changed. 77 hold. Two are overruled: navigation-137 does not
  apply (it asks an order of design work), spacing-004 is met (its words on divider lines are an observation).
- **The browser looks** (`_audit/page-checks.md`): measures at 1280x680, 375x812, 320, 800, the bands 562 to
  1120, text at 200% at 375, close-ups, greyscale, and ten fix trials with their cost in px at 1280x680.
  What they added:
  - **New fault:** with text at 200% on a 375 px phone the page scrolls 59 px sideways (the controls table
    stretches its card to 411 px). Entries type-074, layout-091, layout-147, testing-057.
  - **Confirmed:** near 562 px and 962 px windows the build cards cut their dates and text; up to about 700 and
    1100 px the titles break into three lines or more (layout-172, 178, 115, 138, 122).
  - The hero at 404 px lines up with the second build column and moves the cards 0 px; 16 px for the build
    descriptions moves them 0 px; all 15 px text at 16 px moves them 3 px. The spare room is about 10 px, and
    the trials together would pass it: the fix list needs one target for the total (last card at or under
    680 px at 1280x680), measured as a whole.
  - Looks that came out met: the first screen's order, balance, kerning of the title, the keys table, "I15",
    greyscale, the hero's drawn PLAY beside the real button (the usability test watches the first click).
  - type-164 not met at 375 (the note ends on the single word "keyboard.").

**Left, in order**

1. **The words:** the `web-text` skill on the page's text (FH-Q42).
2. **The report:** `docs/checks/landing-page-2026-12-01.md` in the `web-check` skill's step 5 format, with a line
   in `docs/INDEX.md` (FH-Q44). One fault, one finding: the "Faults" sections of the checked files group them;
   `verified.md` and `page-checks.md` overrule them where they differ. Build the "Met", "Cannot tell" and "Does
   not apply" sections with a script from the 16 verdicts files plus the changes in `verified.md` and
   `page-checks.md`, not by hand. The skill wants every cited id printed by `rb.py show` in the chat that writes
   the report: print the finding ids again (this chat printed about 190 entries with
   `grep -v -E "^- \*\*(Study|Current source)"` for about 25,000 tokens; the 900 met and does-not-apply ids were
   printed in the agents' chats, which the report's "Loaded" line says). Outside the rulebook: no `og:` tags, so
   a pasted link shows no picture; the build pages' own titles ("Prize Runner", and a dash the writing rule
   bans).
3. **The usability-test script** (`usability-test` skill): `verdicts-testing.md` names what each entry asks of
   the test; the "cannot tell" lines that need people are its questions; add the first click (hero or button).
4. **The findings round** (`mattpocock-skills:grilling`; `web-look` for any change to the look), answers logged
   in `docs/decisions/process.md` from FH-Q45 on. Nothing on the page changes before it (FH-Q43). Put it early:
   this chat ran out of room before it. Decisions in sight:
   - phone visitors and Play (a plain line beside Play, or another label, under 35em);
   - a "Frogxel: all builds" link and corrected titles written into the published copies of the builds by
     `pages.yml` (the sources stay frozen), an index page for `builds/`, and whether the same step drops the
     builds' `beforeunload` handler;
   - the hero: a link or not, a re-crop without the debug labels, its width (320 or 404 px, which reopens
     FH-Q33's figure but costs 0 px);
   - the title's tagline ("couch party brawler prototype" fits on one line), a line saying what the page is,
     the pitch split into two paragraphs (4 px; FH-Q35's words stay);
   - text sizes: 16 px (3 px), labels at 14 px and the note at 16 px (3 px more), fewer sizes;
   - the build grid between the widths (one column until two cards of 352 px fit) and the table at 200% text;
   - the 310 px "How to play" column; the order of controls and builds on a phone; the steps as a list;
   - the Play button wider than the GitHub button (260 px costs 0 px), the teal used for Play alone;
   - a dated sign of life in the footer; no search (log it); the address's name (FH-Q25, navigation-130);
   - side padding of 15 px on phones (the hero's `sizes` hard-codes 48px and changes with it);
   - picture weight and formats, home-screen icons, print styles, structured data, link-preview tags;
   - wording outsiders may not know ("Pivot to", "1v1", "RB").
5. **Fixes:** one Opus agent gets the list with each fix's measured target; measure again; commit. Any change
   to the pitch or the footer goes to Ivan with step 1 of "Going public".
6. **Still open in the browser** (list at the end of `page-checks.md`): Back during and after a match on I42,
   I40 and K08 (navigation-019, a rule; from the character-select screen one Back returned with no dialog); the
   other six builds' first screens; print preview; the favicon at a true 16 px; a real screen at 100% for the
   13 px text.
7. **After the site is public:** the speed entries (speed-002, 003, 004, 019, 026, 029, 043), navigation-116
   (that `builds/` answers GitHub's 404 is an inference until then), testing-045 and accessibility-051 (MDN
   Baseline), real devices and other browsers.

**Gotchas**

- **The local site:** `preview_start` "site" works again (port 8133 was free on 2026-12-01 and serves `_site`,
  whose `index.html` is the same file as `site/index.html`). Unlike GitHub Pages, it lists folders.
- **The browser pane** draws a 1280 window at 0.625 scale: a screenshot or the `zoom` action shows no fine
  detail there. For a close-up, scale `.wrap` with a CSS transform and say "magnified". After a resize, reload
  before measuring. The last card's bottom reads 667.7 or 669.7 from run to run: compare differences. A real
  200% text setting moves the em breakpoints, so 1280 goes one column.
- **Keys in a build:** `computer key` presses reach the game (Play, join, ready worked); a held Enter sent by
  script did not start the match. The builds' `logLive` and `session` are not globals.
- **`measure.js` misreports a picture with `srcset`:** it reads `naturalWidth` (line 161), which the browser
  has already divided by the chosen density, so the hero shows as 320x180 and is wrongly flagged `under2x` and
  `stretched`. The real files: `I42.jpg` 640x360 (taken at 1280), `I42-1280.jpg` 1280x720 (taken at 375). Also:
  it records no scrollbar width, and `lines` skips two-line blocks. Candidates for `setup-promote`; ask first.
- **Do not read the 16 checked files again** (about 35,000 tokens): `verified.md`, `page-checks.md` and each
  checked file's "Faults" section carry what the report needs.
