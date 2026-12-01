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

## Next chat: the findings round, then the fixes (audit started 2026-12-01)

**Model: Fable, high effort.** Why Fable: the chat argues layout picks and runs the findings round (FH-Q41,
FH-Q43); the user asked that Fable judge and Opus fix.

**Start with the round.** Read this section and the report down to the end of "Against a pick or a limit" (about
95 lines), run `mattpocock-skills:grilling`, and ask the questions below as the chat's first act. Two chats have
now run out of room before it: the second one spent its room on printing the entries and building the report,
and the size hook stopped new questions at 250k just as the round was ready.

**Done (2026-12-01, second chat)**

- **The report:** `docs/checks/landing-page-2026-12-01.md` (commit d95b17b, listed in `docs/INDEX.md`): 39
  findings, 5 rows against a pick or a limit, then every entry's verdict: 91 not met, 38 cannot tell, 410 met,
  552 does not apply (1,091). It is built by `python _audit/build_report.py` from `_audit/report-head.md` (the
  hand-written head, findings, picks and "Cannot tell"), `_audit/report-tail.md` ("Not covered"), `merge.py` (the
  verdict files, the checkers' tables and `OVERRIDES`, the lines settled in `verified.md` and `page-checks.md`)
  and `kinds.json`. The script refuses nothing but prints `problems` when an entry stands in no section or in
  two, and `dashes` when the file holds an em or en dash: both must be empty. An `_audit/report-words.md`, if
  present, is placed before "## Met". Change a finding in `report-head.md`, then rebuild.
- **A new finding, number 2, on a rule (persuasion-111):** a match starts only with two players joined
  (`src/js/join.js` 51 `if(joined.length<2)return 'Need 2+ players'`, the same line in I42; a search of `src/js`
  found no bot), so one person alone cannot start a match by the page's steps, and the page does not say so.
  From the code only: what the game shows at that moment was not looked at in the browser.
- **The usability-test script, a draft:** `docs/sessions/landing-page-usability-r1.md` (an Opus agent wrote it,
  this chat read it and checked its two code facts). Its question list is `_audit/usability-plan.md`: 20
  questions, 12 for a person. Tasks: the first screen for five seconds, T1 the usual minute (where the first
  click goes), T2 start a round alone, T3 open an earlier version from inside the game, T4 how it was made
  (GitHub), T5 reach the author (LinkedIn). The parts marked `[to settle: ...]` wait for the round (Q13, Q14).
- **The words check (`web-text`, FH-Q42):** done and in the report as "## The words (web-text check)". An Opus
  agent read 235 `text` entries (`_audit/words.md`): 105 met, 20 bent, 1 missing, 109 do not apply. This chat
  read its fault list against the page, printed the seven entries new to it and overruled one line (content-010,
  a rule whose statement only describes). The section is built by `python _audit/build_words.py` from
  `_audit/words-top.md` (the table of proposed wording) into `_audit/report-words.md`; then rebuild the report.

**Left, in order**

1. **The findings round** (`mattpocock-skills:grilling`; `web-look` was loaded in the second chat: no option
   sheet is drawn, every option below is one change with a measured trial, and a sheet is drawn only if the user
   asks to see one). Log the answers in `docs/decisions/process.md` from FH-Q45 on. The questions, each with the
   recommendation the second chat reached (finding numbers are the report's):
   - **Q1 Phone visitors and Play (finding 1).** A plain line at the Play button on touch screens (`@media
     (pointer: coarse)`, so a tablet gets it and a narrow PC window does not): "The game needs a keyboard or a
     gamepad. Open this page on a computer to play." The button stays (FH-Q24). Other options: by width under
     35em; change the button's label on a phone; leave it. Recommended: the line, by touch.
   - **Q2 One person alone (finding 2).** One sentence in "How to play": on your own, join the second player
     too (its Push key is /) and ready both. Ask the user first whether that is right for I42 (they know the
     game). Recommended: add it; exact words with the words check.
   - **Q3 The build pages (findings 3, 4, 10; navigation-019 open).** One `pages.yml` step that writes into the
     published copies only: (a) a small fixed link "Frogxel: all builds", (b) the `<title>` in the card's words
     ("Frogxel I03: Dungeon race"), (c) `builds/index.html` and a `404.html`, (d) drops the builds'
     `beforeunload` handler (I42, I40, K08), so Back never asks. Recommended: all four; the sources stay frozen.
   - **Q4 The title (finding 5).** The h1's grey words become "couch party brawler prototype" (one line at
     1280, 0 px). Recommended: yes, and no extra "portfolio piece" line (content-024, weak, logged as bent).
   - **Q5 The pitch in two paragraphs (finding 6),** same words, 4 px. Recommended: yes.
   - **Q6 The hero (findings 7, 12; pick FH-Q33's 320 px).** A link to the final build; re-cropped above the
     debug labels; 404 px wide so it lines up with the second build column (0 px). Recommended: all three.
   - **Q7 The Play button (finding 11).** 260 px wide with 19 px text; the GitHub button's border in grey ink so
     the teal fill is Play's alone (0 px). Recommended: yes.
   - **Q8 Text sizes (finding 13; pick FH-Q33's 15 px).** Body text at 16 px, the note at 16 px, the keys, codes
     and dates at 14 px (6 px in all). Other options: keep 15 px and raise only the note and the labels; leave
     it. Recommended: 16 px; the pitch goes to 18 px only if it keeps four lines.
   - **Q9 The total (FH-Q33's aim).** The recommended fixes cost more than the 10 px to spare (16 px text and
     labels 6, pitch split 4, one leading 3, spacing-008 6). Recommended: the target stands (last card at or
     under 680 px at 1280x680, measured as a whole); the fix pass may win room from the page's 16 px top padding;
     if room still runs out, drop in this order: spacing-008, the leading, the pitch split.
   - **Q10 On a phone (findings 25, 26, 15).** Side padding 15 px; the build list before the controls under
     35em; the start steps as a numbered list at every width. Recommended: all three.
   - **Q11 The footer and what is only logged (findings 31, 30, 12; the pick rows).** A dated line ("Prototype
     finished Oct 2026. Page updated Dec 2026."), which leaves Ivan's credit words alone. Logged as bent on
     purpose, no change: no search, the address (navigation-130, a rule; FH-Q25 stands), the critters facing
     the viewer, ranges written with "to". Recommended: yes to all.
   - **Q12 Extras (findings 34 to 38, and outside the rulebook).** Link-preview tags with a picture (visitors
     come from LinkedIn, so this one is on their path), `favicon.ico` and a home-screen icon, structured data,
     a print style, the hero in three sizes and WebP. Recommended: all five.
   - **Q13 The usability test: when and where.** After the fixes; on the public site (only there the GitHub
     link works) before the link goes on the CV and LinkedIn; about 30 minutes. This puts the test after "Going
     public" step 5. The other option, the local copy before the push, keeps FH-Q40's order and loses the
     GitHub task. Recommended: after the fixes, on the public site.
   - **Q14 The participant** (`usability-test` skill, section 2): one to three outsiders, best someone who hires
     or works in games (pass on the conflict between testing-008 and testing-086); a Windows PC, Chrome guest
     window, keyboard only; five background lines written down, no recording; English. Recommended: as listed.
   - **Q15 Everything else in the findings table goes to the fix list as written** (16 to 24, 27 to 29, 32,
     33, 39), unless the user strikes a number. The ones a visitor can see or read: 17 shorter alt texts, 19
     "AI" in small capitals, 22 and 23 corners and gaps, 27 duller visited buttons, 28 fewer linked words in
     the footer, 29 the K08 address in lower case, 32 "You can still play every build." Recommended: yes.
   - **Q16 The words** (the table in the report's "The words" section, 14 rows of now and proposed): which
     rows the user takes. Recommended: all, with three notes. The start steps must also carry Q2's second
     player. "all are in the GitHub repo" in the lead is a fact to check first (are all 42 builds in the public
     repo after FH-Q23 and FH-Q29?). The extra line "A finished portfolio prototype, not a released game."
     (content-024) is offered against Q4's "no extra line": the user picks. "five weeks" in the settled pitch
     against the shared rule's figures: the user's call.
2. **Log the answers** (FH-Q45 on), and write each look pick with the ids it follows and bends, as `web-look`
   step 6 asks, so a later check lists them under "Against a pick or a limit".
3. **Fixes:** one Opus agent gets the list with each fix's measured target (the report's Fix cells, the answers
   of the round, the total of Q9); Fable measures again and commits. Any change to the pitch or the footer goes
   to Ivan with step 1 of "Going public".
4. **The usability script:** fill its `[to settle: ...]` parts from Q13 and Q14, the user approves the tasks,
   commit; the "Automatic (done)" line is written when the session is prepared.
5. **Still open in the browser** (the report's "Cannot tell", last group): Back during and after a match on
   I42, I40 and K08 (navigation-019, a rule; Q3's (d) settles it by removing the dialog); what a lone player
   sees at "Need 2+ players"; the other six builds' first screens; print preview; the favicon at a true 16 px; a
   real screen at 100% for the 13 px text.
6. **After the site is public:** the speed entries, navigation-116 (that `builds/` answers GitHub's 404 is an
   inference until then), testing-045 and accessibility-051 (MDN Baseline), real devices and other browsers.

**Gotchas**

- **Room:** the report's findings rows carry each entry's words, so the round needs no entry printed again.
  Do not read `_audit/shown-notmet.txt`, `notmet-dump.txt` or the checked files (about 60,000 tokens together).
- **`rb.py show` with many ids** writes its output to a file under `%TEMP%/web-rulebook/` and prints only the
  path. **Bash heredocs** with quotes inside fail here: write a script file and run it by path.
- **The local site:** `preview_start` "site" (port 8133) serves `_site`, whose `index.html` is the same file as
  `site/index.html`. Unlike GitHub Pages, it lists folders.
- **The browser pane** draws a 1280 window at 0.625 scale: a screenshot or the `zoom` action shows no fine
  detail there. For a close-up, scale `.wrap` with a CSS transform and say "magnified". After a resize, reload
  before measuring. The last card's bottom reads 667.7 or 669.7 from run to run: compare differences. A real
  200% text setting moves the em breakpoints, so 1280 goes one column.
- **Keys in a build:** `computer key` presses reach the game (Play, join, ready worked); a held Enter sent by
  script did not start the match. The builds' `logLive` and `session` are not globals.
- **`measure.js` before `2026-12-01a`** misread a picture with `srcset`, recorded no scrollbar width and skipped
  two-line blocks. Fixed in agent-setup on `ianis/web-check-measure-fixes` (FH-Q61 to FH-Q65); until that pull
  request is merged, a chat on another PC or on `main` runs the old script: check `page.script`.
