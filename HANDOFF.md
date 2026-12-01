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

## Next chat: finish the landing page audit (started 2026-12-01)

**Model: Fable, high effort.** Why Fable: the chat verifies and judges findings, argues layout picks and runs
the findings round (FH-Q41, FH-Q43); the user asked that Fable judge and Opus fix.

A full web-check of `site/index.html` (FH-Q37 to FH-Q44 in `docs/decisions/process.md`). The working files are
in `_audit/` on this PC (git ignores it, FH-Q44). Follow the `web-check` skill's `full-audit.md` from part C
step 3; the frame is `_audit/frame.md`.

**Done**

- The frame, the measures at 375x812 and 1280x680 (`measure.js` 2026-11-23a), looks at 800 and 1920, and the
  first click of each link (all in `_audit/frame.md`).
- 16 topic agents: `_audit/verdicts-<topic>.md`, 1,091 lines for 1,091 entries. 78 not met, 65 needs the page,
  25 cannot tell. About 1.76 million tokens.
- 5 checking agents (about 0.7 million tokens): `_audit/checked-<topic>.md` for all 16 topics, each with its
  leads, sample, "Needs the page" and "Faults". Every sample held except layout-115, so the checker read the
  whole layout topic (layout-138 changed too). **These files are still leads: nothing is verified by the
  coordinating chat yet.**

**Left, in order**

1. **Verify** into `_audit/verified.md` (`RB show` each entry, look at the cited place):
   - the rule leads: navigation-116 (`builds/` has no index page; that Pages gives a 404 there is an inference),
     navigation-130 (the address names the author, not the game; touches FH-Q25), navigation-019 (Back from a
     build: I42, I40 and K08 have a `beforeunload` handler);
   - the leads against a pick: accessibility-039 and type-113 (15 px text, FH-Q33), type-135 (39 characters a
     line in the 310 px column; the checker found no fix that keeps six cards in view), type-220 (the dash
     rule, stands), layout-048 and layout-051 (the hero's left edge at 832 px against the build column's at
     748 px; the fix makes the hero 404 px wide, which reopens FH-Q33's 320 px);
   - of each of the 5 checkers, 8 lines it confirmed and 8 it dismissed. One wrong line: read its whole file.
2. **The browser looks** into `_audit/page-checks.md`: about 45 "needs the page" items. `checked-type.md` groups
   its 17 into 7 looks, `checked-layout.md` and `checked-spacing.md` their 19 into 7 looks. The rest:
   navigation-019, 042, 055, 068, 103; persuasion-049, 083; trust-002, 003; content-051; accessibility-019
   (greyscale); testing-057; logo-022, 043, 045; phone-006, 046; the look that sizes images-119's fix. Measure
   before believing any size a checker worked out from the code (the squeezed card text near 561 and 961 px
   windows; whether 16 px text keeps the last card above 680 px; spacing-008's fix at 675 px).
3. **The words:** the `web-text` skill on the page's text (FH-Q42).
4. **The report:** `docs/checks/landing-page-2026-12-01.md` in the `web-check` skill's step 5 format, with a line
   in `docs/INDEX.md` (FH-Q44). One fault, one finding: the checkers' "Faults" sections already group them.
   Outside the rulebook, from this chat: no `og:` tags, so a pasted link shows no picture; the build pages'
   own titles ("Prize Runner", and a dash the writing rule bans).
5. **The usability-test script** (`usability-test` skill): `verdicts-testing.md` names what each entry asks of
   the test; the "cannot tell" lines that need people are its questions.
6. **The findings round** (`mattpocock-skills:grilling`; `web-look` for any change to the look). Nothing on the
   page changes before it (FH-Q43). Decisions already in sight:
   - phone visitors and Play (a plain line beside Play, or another label, under 35em);
   - a "Frogxel: all builds" link and corrected titles written into the published copies of the builds by
     `pages.yml` (the sources stay frozen), and an index page for `builds/`;
   - the hero: a link or not, a re-crop without the debug labels, its width (320 or 404 px);
   - the title's tagline ("couch party brawler prototype"), a line saying what the page is, the pitch split
     into two paragraphs (FH-Q35's words stay);
   - text sizes: 16 px where it keeps the six cards in view, fewer sizes;
   - the 310 px "How to play" column; the order of controls and builds on a phone;
   - a dated sign of life in the footer; no search (log it); the address's name (FH-Q25);
   - side padding of 15 px on phones (the hero's `sizes` hard-codes 48px and changes with it);
   - picture weight and formats, home-screen icons, print styles, structured data, link-preview tags;
   - wording outsiders may not know ("Pivot to", "1v1", "RB").
7. **Fixes:** one Opus agent gets the list with each fix's measured target; measure again; commit. Any change
   to the pitch or the footer goes to Ivan with step 1 above.
8. **After the site is public:** the speed entries (speed-002, 003, 004, 019, 026, 029, 043), navigation-116,
   testing-045 (MDN Baseline), real devices and other browsers.

**Gotchas**

- **The local site:** a server from an earlier chat already holds port 8133, so `preview_start` "site" moves to
  another port and serves nothing. Open `http://localhost:8133/index.html` directly; start
  `python -m http.server 8133 --directory _site` only if nothing answers. Unlike GitHub Pages, it lists folders.
- **The browser pane:** after a resize, reload before measuring (lazy pictures stay unloaded otherwise); at
  1280 it reports pixel ratio 1.25; a real 200% text setting moves the em breakpoints, so 1280 goes one column.
- **`measure.js` misreports a picture with `srcset`:** it reads `naturalWidth` (line 161), which the browser
  has already divided by the chosen density, so the hero shows as 320x180 and is wrongly flagged `under2x` and
  `stretched`. The real files: `I42.jpg` 640x360 (taken at 1280), `I42-1280.jpg` 1280x720 (taken at 375). Also:
  it records no scrollbar width, and `lines` skips two-line blocks. Candidates for `setup-promote`; ask first.
- **Counts in the agents' replies** sometimes slip by one; the files are right (checked with `leads.py`).
- `_audit/frame.md`'s hero line was corrected while the topic agents ran; no checker found a verdict resting on
  the old wording.
