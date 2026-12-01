# Process decisions

The user's decisions about this repo's setup and workflow, `FH-Qnn`, newest at the bottom, ids never reused. A
settled decision stands unless the user reopens it. Design decisions before 2026-10-21 live in `Game Brief/`
(GDD labels, `Roadmap.md`, the Build Register).

## Sync with agent-setup (2026-11-29)

- **FH-Q01 The freeze is lifted for now.** The repo is reopened to prepare it for CV display, above all to show
  the latest prototype in `prototypes/`. No new gameplay is designed here; Frogxel Town Mayhem stays the live
  project.
- **FH-Q02 Profile: code.** `AGENTS.md` names `Profile: code`; `CLAUDE.md` imports the code profile and
  `AGENTS.md`.
- **FH-Q03 Entries: Game design and Guided sessions (where: Chrome); no Stage close.** The Game design list is
  filled from this repo's files, unknown fields say `none yet`; the notes file is `docs/sessions.md`. There are no
  ticket stages here.
- **FH-Q04 All 28 base lines added.** `.gitignore` gets the template block; `.gitattributes` gets the base block
  at the top, `* text=auto` becomes `* text=auto eol=lf`. Committed files are already LF; files on disk switch
  to LF at the next checkout.
- **FH-Q05 Decisions log here, prefix FH.** The log is `docs/decisions/process.md` (the code-profile place),
  listed in `docs/INDEX.md`.
- **FH-Q06 `AGENTS.md` Status section.** The "Frozen repo" section is replaced by a Status section: reopened
  2026-11-29 for CV display of I42 (`prototypes/42-integration.html`). The freeze lines in `HANDOFF.md` and
  `docs/INDEX.md` are left for the CV-prep work.
- **FH-Q07 Duplicate skills removed.** The 37 copies in `.agents/skills/` (36 identical to the global
  `mattpocock-skills` plugin 1.2.3, `retro` older than it) are deleted; the plugin serves them.
- **FH-Q08 `skills-lock.json` removed** with them. `docs/agents/` stays: the plugin's skills read it.

## Portfolio display (2026-11-29)

Source: portfolio rounds 1 and 2 (the application itself is tracked outside this repo).

- **FH-Q09 This repo is the process exhibit.** It shows how games are built with AI (builds, playtests, decision
  logs, tests), one item in a portfolio, not the headline game: it is a PC couch party game for 2 to 4 local
  players, with no bot and no touch controls.
- **FH-Q10 Mobile-style games go elsewhere.** Small AI-built mobile-style games are a separate project and repo;
  this repo works only on Frogxel.
- **FH-Q11 Public with full history.** The repo goes public with its full history after a sweep for secrets,
  local paths and private notes. Ivan Tutunaru, co-author, has agreed.
- **FH-Q12 Playable on GitHub Pages.** The I42 build is served from this repo on GitHub Pages; itch.io may come
  later.
- **FH-Q13 Video for solo viewers, no bot.** A 60 to 90 second gameplay video and a GIF at the top of the README,
  plus a controls card for two players on one keyboard, recorded by the user with a second player from a session
  checklist.
- **FH-Q14 README: game first, process as the body.** First screen: one-line pitch, video, play link. Then "Built
  with AI" with measured numbers, how the loop works, why it stopped (the pivot to Frogxel Town Mayhem), and how
  to run it locally. No em or en dashes.
- **FH-Q15 No portfolio-target notes in this repo.** Notes about where the portfolio is sent stay outside it; this
  log words its lines without them.
- **FH-Q16 Process files stay on show.** AGENTS.md, CLAUDE.md, `.claude/`, `docs/agents/`, the decision logs, the
  token baseline and `code-history.md` stay. AGENTS.md's Status is rewritten for a reader; the local path in
  `docs/workflow-overhaul.md` becomes a plain description.
- **FH-Q17 All three branches public.** `kungfu-combat` stays on GitHub, the user pushes `lobby`, and the README
  lists all three directions.
- **FH-Q18 No open licence.** An "All rights reserved, Ian and Ivan Tutunaru" notice.
- **FH-Q19 AI cost and time numbers on show.** "Built with AI" gives chats, dollars and builds per week, re-measured
  across the whole repo with `tools/usage.mjs`.
- **FH-Q20 Link `iantutunaru/ai-agent-setup`** in "Built with AI".
- **FH-Q21 Ivan credited as co-designer and playtester.**
- **FH-Q22 Video this week, screenshots as fallback.** A 20-minute recording session with a second player before
  applying; if none is free, publish with screenshots and add the video later.
- **FH-Q23 The GDD v1.0 record copy never goes public.** `Game Brief/Frogxel_GDD_v1.0.md` (Frogxel Town Mayhem's
  design, a private project) is removed from the three newest commits (`6963999` onward); older commits stay as
  they are, and the user force-pushes `main` once before the repo goes public.
- **FH-Q24 Pages: a landing page.** A big "Play I42" button, a strip of 4 to 6 milestone builds picked from the
  Build Register and approved by the user, and the K08 duel from its branch.
- **FH-Q25 The repo keeps its name** `Frogxel3D_HTML`.
- **FH-Q26 Built in this chat.** README, Pages workflow and landing page, AGENTS.md and HANDOFF rewrites, measured
  AI numbers and the video checklist are made here; the user does the outward steps (force-push, push `lobby`,
  make the repo public, switch Pages on, record the video) from a short list.
- **FH-Q27 Ivan's credit corrected.** The Build Register shows Ivan built I06 to I09, I12 to I15 and I23, so the
  credit is "co-designer, playtester, and builder of 9 of the 42 integration builds" (replaces FH-Q21's wording).
- **FH-Q28 Landing page: the interface layout.** A compact header (title, pitch, "Play I42" and "How it was
  built"), then the controls card beside a dated list of milestone builds with thumbnails, all on the first screen
  at 1280 wide (follows layout-017, bends layout-016; content-053: dated, not numbered).
- **FH-Q29 Raw Mixamo clips leave `kungfu-combat`'s history.** `assets/animations/` (26 FBX clips) is removed
  from the branch's history; the user force-pushes the branch. The baked animation data stays in the builds.
- **FH-Q30 The X38 zone reskin stays.** X38.03 to X38.05 (a code-drawn S.T.A.L.K.E.R. pastiche, no extracted
  assets) stay in the repo and its history, not linked from the landing page.
- **FH-Q31 The 13 to 23 Sep builds were made with Claude** on the user's earlier subscription, whose chat logs are
  not on this PC; the README says so and leaves them out of the measured numbers.
- **FH-Q32 The author's name is Ianis Tutunaru** in the README credits and the rights notice (replaces "Ian" in
  FH-Q18).

## Landing page finish (2026-12-01)

Source: the landing-page grilling rounds after the web-check.

- **FH-Q33 The six milestone builds stay in view on a real laptop.** A laptop browser shows about 650 to 690 px
  of page, so the header shrinks (32 px title, 320 px hero, one-line browser note, tighter margins), each card's
  title becomes its link (the separate "Play" line goes) and its thumbnail is 160x90; small text rises from 14 to
  15 px (type-113). Measured at 1280x680: the last card ends at 670 px; the end of the "How to play" paragraph
  falls below the fold. Replaces FH-Q28's "all on the first screen at 1280".
- **FH-Q34 Contact: LinkedIn in the footer,** the profile link from the user's CV
  (`https://www.linkedin.com/in/ianis-tutunaru/`), live on 2026-12-01. No email address on the page.
- **FH-Q35 Both names in the pitch.** The idea was mainly Ianis's; Ivan advised as a senior game developer. The
  pitch says "Built in five weeks by Ianis Tutunaru, advised by senior game developer Ivan Tutunaru, with an AI
  coding agent writing the code." The footer and README give the detail.
- **FH-Q36 Ivan's credit: advisor, playtester, early builder.** Ivan left as a developer after I23 (23 Sep, just
  before the river boats in I25) and stayed as design advisor and playtester. README: "senior game developer;
  design advisor and playtester, and builder of 9 of the first 23 integration builds (13 to 23 Sep)"; footer:
  "senior game developer: design advice, playtesting, 9 early builds"; the README's "two designers" line matches
  the pitch. Ivan approves these lines before the repo goes public (a HANDOFF step). Replaces FH-Q27's wording.

## Landing page audit (2026-12-01)

Source: the grilling round that opened the full web-check of `site/index.html`.

- **FH-Q37 Full depth, all 16 topics.** One Opus agent per rulebook topic reads every `check` entry (1,091)
  against the page; the coordinating chat (Fable) verifies. The first check was quick and ran before FH-Q33's
  rework.
- **FH-Q38 Who the page is for.** A hiring person at a game studio, arriving from the CV or LinkedIn, mostly on a
  PC, with about a minute. The task: see what was built, by whom and how, then try it or go to GitHub. Findings
  are ranked against that task. Widths: 375 and 1280x680 measured in full; 800 and 1920 looked at for layout.
- **FH-Q39 The first click of each link is in scope:** whether each build opens and how long it takes, what a
  phone visitor gets after Play, whether the GitHub anchor lands, how the link looks pasted into LinkedIn. The
  README's own text is out.
- **FH-Q40 Audit and fixes before the first push;** the speed numbers are measured again on the live site after
  Pages is on.
- **FH-Q41 Layout picks may be argued, names may not.** FH-Q24, FH-Q28 and FH-Q33 can be put to the user again
  where a rule or a finding that stops the visitor speaks against them. FH-Q34 to FH-Q36 stand as they are
  (Ivan is approving those lines).
- **FH-Q42 All the web skills are used:** web-check, web-text on the page's words, a usability-test script for
  what only people can settle, and web-look for any change to the page's look.
- **FH-Q43 Report first, then fixes.** Nothing on the page changes before the user has seen the findings. Fixes
  that need no decision go to one Opus agent as a list with measured targets; Fable measures again and commits.
  Fixes that change what the visitor sees or reads go to the user first.
- **FH-Q44 The report is public, the working files are not.** The report is `docs/checks/landing-page-2026-12-01.md`,
  listed in `docs/INDEX.md`; the agents' files stay in `_audit/`, which git ignores.

## Landing page findings round (2026-12-01)

Source: the grilling round on the audit's report (`docs/checks/landing-page-2026-12-01.md`); finding numbers are
the report's. The user took every recommendation. Each look pick names the rulebook ids it follows and the ids it
bends, so a later check lists the bent ones under "Against a pick or a limit".

- **FH-Q45 A plain line at Play on touch screens (finding 1).** Under `@media (pointer: coarse)`: "The game needs
  a keyboard or a gamepad. Open this page on a computer to play." By touch, not by width: a tablet is wide and
  has no keyboard, a narrow PC window has one. The button stays (FH-Q24). Follows forms-078, persuasion-087.
- **FH-Q46 The page says a match needs two players (finding 2).** The start steps tell a visitor alone to join
  Player 2 as well (Push is /) and ready both; the note says "A match needs two players; two can share a
  keyboard." Follows persuasion-111 (rule). What the game shows a lone player is looked at in the browser during
  the fixes.
- **FH-Q47 The published build pages get a way home (findings 3, 4, 10).** One `pages.yml` step changes the
  published copies only, the frozen sources stay as they are: (a) a small fixed link "Frogxel: all builds",
  looked at over each game's own interface; (b) each `<title>` in the card's words ("Frogxel I03: Dungeon race");
  (c) a `builds/index.html` and a `404.html`; (d) the builds' `beforeunload` handler is dropped (I42, I40, K08),
  so Back never asks. Follows navigation-004, 028, 038, 039, 051, 062, 063, 064, 134, 055, 058, navigation-116
  (rule) and navigation-019 (rule).
- **FH-Q48 The h1 is "Frogxel couch party brawler prototype"** (finding 5), one line at 1280. Follows content-019,
  content-047. Bends content-024: no extra "portfolio piece" line; the title and FH-Q55's dated footer line say it.
- **FH-Q49 The pitch is two paragraphs** (finding 6), the second the credit sentence of FH-Q35 word for word.
  Follows content-015.
- **FH-Q50 The hero is a link, re-cropped, 404 px wide** (findings 7, 12). It links to the final build; the crop
  ends above the debug labels; at 404 px its left edge lines up with the second build column. Replaces FH-Q33's
  320 px. Follows images-015, images-034, layout-048, layout-051. Bends images-031 (the critters face the
  viewer: it is the game's own title screen) and images-119 (no picture's colour is touched).
- **FH-Q51 Play is the largest and the only teal button** (finding 11): 260 px wide with 19 px text; the GitHub
  button's border in the grey ink. Follows forms-100, layout-136.
- **FH-Q52 Body text at 16 px** (finding 13). Body text and the note 16 px; the keys, build codes and dates
  14 px; the pitch stays 17 px and goes to 18 px only if it keeps its line count. Replaces FH-Q33's 15 px.
  Follows type-078, type-113, accessibility-039.
- **FH-Q53 FH-Q33's aim stands as the total target.** After all fixes the last card ends at or under 680 px at
  1280x680, measured as a whole. The fix pass may take room from the page's 16 px top padding. If room runs out,
  drop in this order: finding 23 (group spacing, spacing-008), finding 20 (one leading, type-142), the pitch
  split (FH-Q49). A dropped fix is logged as bent with its id.
- **FH-Q54 On a phone** (findings 25, 26, 15): side padding 15 px under 35em; the build list before the controls
  card under 35em; the start steps a numbered list at every width. Follows phone-030, spacing-014, layout-137,
  content-171. Bends nothing: the phone page keeps everything (content-219), only the order changes.
- **FH-Q55 A dated footer line; four bends on purpose** (findings 31, 30, 12). "Prototype finished Oct 2026. Page
  updated Dec 2026." Ivan's credit words are not touched. Follows trust-008. Bent, no change: no search box
  (navigation-005, search-and-filters-006, content-049: eight pages, each linked from this one); the address
  (navigation-130 (rule); FH-Q25 stands); the critters facing the viewer (images-031); ranges written with "to"
  (type-220, the shared writing rule). The 310 px "How to play" column (type-135, type-229) stays as picked.
- **FH-Q56 The extras, all five** (findings 34 to 38): link-preview tags with a picture (outside the rulebook;
  visitors arrive from LinkedIn), `favicon.ico` and a home-screen icon (images-064, logo-038), structured data
  and `<time>` (content-029), a print style (layout-100, type-247), the hero in three sizes and WebP
  (images-040, 084, 091, 093, 107, 112, 113, 114, 137, 138, 141, speed-024).
- **FH-Q57 The usability test runs on the public site,** after the fixes and before the link goes on the CV and
  LinkedIn, about 30 minutes. It comes after "Going public" step 5; FH-Q40's order holds for the fixes.
- **FH-Q58 The participant:** one to three outsiders, best someone who hires or works in games; one is enough to
  start. A Windows PC, a Chrome guest window, keyboard only; five background lines written down, no recording;
  English.
- **FH-Q59 The rest of the findings go to the fix list as written:** 8, 9, 14, 16 to 24, 27 to 29, 32, 33, 39.
- **FH-Q60 The words: all 14 rows of the report's table,** with four calls. The longer lead ("You can still play
  every build; all are in the GitHub repo. These six show the design changing week by week.") only if the lead
  keeps the lines it has now; the fact holds (`main` tracks 42 integration builds and 60 experiments under
  `prototypes/`, K08 is on `kungfu-combat`). No extra portfolio line (FH-Q48). "five weeks" stays in words: the
  sentence is settled with Ivan (FH-Q35). The note and the start steps carry FH-Q46's second player.

## web-check script fixes promoted to agent-setup (2026-12-01)

Source: the `setup-promote` grilling round on the three `measure.js` faults the landing page audit found
(`HANDOFF.md` gotchas; the report's "The measuring script" line). All three were reproduced on the landing page
before the round. Branch `ianis/web-check-measure-fixes` in agent-setup, commit `6109a47`; the pull request is
the user's to open.

- **FH-Q61 Pictures with `srcset` are read at their file's own size.** `measure.js` loads the chosen file again
  as a plain image and reads its pixels, since the browser's `naturalWidth` is divided by the chosen density
  (the hero's 640 px file read as 320 and was flagged soft). Rejected: only a warning in the note.
- **FH-Q62 The scrollbar width is reported** as `page.scrollbarPx` (15 in the pane's 1280 window), with a note
  that media queries see the whole window and the layout that less the scrollbar.
- **FH-Q63 Line length counts every block of two lines or more, exactly:** the last line's characters are
  counted and the rest divided by the full lines. Rejected: two-line blocks with the old guess (off by up to a
  third); keeping three lines and only saying how many blocks were skipped.
- **FH-Q64 One pull request** for the three, on `ianis/web-check-measure-fixes`; the script's version becomes
  `2026-12-01a`.
- **FH-Q65 These answers are logged here,** not in agent-setup's `decisions.md`: none of the fixes reopens an
  `SU-Q` decision.

## Landing page fixes, second round (2026-12-01)

Source: the grilling round after the fix pass was measured. With every fix of FH-Q45 to FH-Q60 in, the last card
ended at 728 px at 1280x680, and FH-Q53's drop order would still have missed 680. The user took every
recommendation; no decided fix is dropped, and the last card ends at 672 to 674 px (the reading moves 2 px
from run to run).

- **FH-Q66 The two-player sentence stands in the How to play card,** under the controls table, word for word
  ("A match needs two players; two can share a keyboard."). The note is one line again: "Desktop only: keyboard
  or gamepads, no touch (tested in Chrome and Edge)." Changes FH-Q46 and FH-Q60's place for it; in the note it
  cost 24 px.
- **FH-Q67 The K08 card reads "A side one-on-one experiment in physical fighting."** Two lines instead of three
  (20 px). Replaces the "separate" wording of FH-Q60's table; only "1v1" changes from the old sentence.
- **FH-Q68 The small pages' words.** `builds/index.html`: title and heading "Frogxel builds", link "See all
  builds". `404.html`: heading "Page not found", link "Go to the Frogxel home page". The link preview's picture
  text stays "The Frogxel title screen".
- **FH-Q69 The "Frogxel: all builds" link sits at the top centre of every build page.** No corner is free on
  I42's join screen; in a match it sits above the town-hall clock and leaves its face clear.
- **FH-Q70 One line under the controls table: "Keys are named as on a US keyboard."** The game reads keys by
  position (`e.code`: `src/js/init.js` 1, `KEY_GLYPH` in `src/js/core.js` 18), so on another layout Player 2's
  / . ; , are printed on other keys. Found during the fixes, not in the audit.
- **FH-Q71 The usability script's tasks are approved as written** (`docs/sessions/landing-page-usability-r1.md`:
  the first screen for five seconds, then T1 to T5).

Decided by the coordinating chat inside FH-Q53's allowance, no words touched: the cards' vertical padding is
4 px (12 px won), the page's top padding 12 px; the lead keeps its short form because the longer one took two
lines (FH-Q60); visited buttons use a grey fill (white on it at 5.9:1) and the page's visited purple for the
second button's border and text.

## The second name: off, then back (2026-12-01)

Source: the user's messages, passing on what Ivan asked.

- **FH-Q72 to FH-Q74 Ivan is named again; FH-Q35 and FH-Q36 stand.** Ivan first asked for every mention of him
  to be deleted (FH-Q72: off the page and the README; FH-Q73: off the current docs, with the git history to
  follow), then asked to be put back. All three removal commits are reverted, so the page, the README and the
  docs read as they did after the second round (FH-Q66 to FH-Q71). No history was rewritten. Not known: whether
  he has also approved the wording of his credit lines; that step stays in HANDOFF.

## Ivan's approval (2026-12-01)

Source: the user's message ("Ivan approved his contributions, so we can publish").

- **FH-Q75 Ivan approves his credit lines as written.** The README's Credits and line 32, the landing page's
  pitch and footer, and the structured data that names him as contributor stay unchanged. Closes the open point
  of FH-Q72 to FH-Q74; the going-public steps (HANDOFF) can start at the push.

## The printed page and the I40 Back check (2026-12-01)

Source: the grilling round after the fourth chat's browser checks (headless Chrome PDF, A4 and Letter). The user
took every recommendation.

- **FH-Q76 On paper the main button is black text in a 2 px black outline.** Printing drops backgrounds, so "Play
  the final build" (white on teal) came out as faint grey text with no box. A print-only rule in `site/index.html`;
  the screen look is unchanged.
- **FH-Q77 Headings stay on the page of what follows them** (`h2 { break-after: avoid }`, print only). "How to
  play" was left alone at the foot of page 1; it now opens page 2 with its card, on A4 and Letter.
- **FH-Q78 The I40 Back check is closed on the code evidence.** The browser pane never shows "Leave site?" (it left
  a control page whose listener always asks), and the published I40 contains no `beforeunload` code, with
  `onbeforeunload` null. No real press in Chrome is planned.

## README upgrade (2026-12-01)

Source: the grilling round on the README, held against four READMEs the user named as good (Anuken/Mindustry,
4ian/GDevelop, pixijs/pixijs, mattpocock/skills). All four open with a picture and a one-line tagline, three run
77 to 146 lines, and the long one folds its detail into click-to-open blocks; ours had no picture. The user took
every recommendation. FH-Q14 (game first, process as the body), FH-Q35 and FH-Q36 (names and credits) stand.

- **FH-Q79 The README opens with two pictures.** The I42 title art, which carries the FROGXEL logo, as a banner;
  then the pitch and the Play link; then a gameplay picture of I42 mid-match, captured with the thumbnail tool.
- **FH-Q80 Stills now, the GIF after the recording session.** No scripted clip: play driven by a script would
  look stiff. The gameplay still sits in a marked slot that the GIF takes over (FH-Q13 and FH-Q22 stand).
- **FH-Q81 A facts line under the pitch:** the measured numbers (builds, experiments, weeks, chats, cost) on the
  first screen, each one already sourced in the body.
- **FH-Q82 A row of links under the banner, no badges** (Play, all builds, how it was built, design documents,
  decision log). A badge reports a live fact; the repo is frozen and the Play link already proves the site is up.
  No CI workflow is added for a badge.
- **FH-Q83 A milestone strip:** the six milestone thumbnails and K08, dated, each linking to its live build.
- **FH-Q84 Folded:** "How to play" with its controls table, and "Run it locally". "Where things are" and the
  process sections stay open (FH-Q09: the process is the exhibit).
- **FH-Q85 One chart of cost per chat over time** with the 13 Oct overhaul marked, an SVG in the repo, drawn from
  `tools/usage.mjs`.
- **FH-Q86 A "What I learned" section,** three or four lessons, only ones the docs here already record, each tied
  to its doc; the list goes to the user before it goes in.
- **FH-Q87 GitHub settings beside the README.** Topics are set by the assistant with `gh repo edit` once the user
  has approved the list; the social preview picture (`site/thumbs/og.jpg`) is uploaded by the user in Settings.

## README round 2 (2026-12-01)

Source: the grilling round in the sixth chat, on the questions the fifth chat held back. The user took every
recommendation.

- **FH-Q88 "What I learned" holds four lessons,** each tied to its doc: the cost was in the workflow (with the
  fresh chat per task folded in), give the agent a way to check its own work, prove a refactor changed nothing,
  make experiments switchable and decide on every one. The user approved the draft words.
- **FH-Q89 The section speaks in the first person** under the heading "What I learned"; the rest of the README
  stays in the third person.
- **FH-Q90 Eight repo topics:** `game-prototype`, `party-game`, `local-multiplayer`, `html5-game`, `webgl2`,
  `javascript`, `ai-assisted-development`, `claude-code`. Set with `gh repo edit`.
- **FH-Q91 A speculation rule for the Play links is tried locally** with the 1.6 Mbit/s throttle and kept only if
  the click drops to about 1.5 s; otherwise the slow click is logged as accepted for a frozen build.
- **FH-Q92 "Fixing the workflow" gets its missing subject:** "On 13 Oct Ianis measured the cost chat by chat (...)
  and rebuilt the workflow".
- **FH-Q93 The W3C validators may be sent the site's public address** (validator.w3.org for the HTML,
  jigsaw.w3.org for the CSS).
- **FH-Q91, outcome (measured the same day):** the bar is met only when the pointer rests on the button for
  1.5 s or more first; a quick click gains about 0.1 s. The rule stays out and the slow click is accepted
  (`docs/checks/landing-page-2026-12-01.md`, "Sixth chat").

## Worktrees and branches cleaned up (2026-12-01)

Source: the user asked for the clean-up in the sixth chat; a grilling round on what each one held. The user took
every recommendation.

- **FH-Q94 The X39.10 worktree's uncommitted edits are discarded** (one spec line and a rebuilt X39.10 file of
  8 Oct); the worktree and `claude/objective-wiles-919845`, merged into `main`, are removed.
- **FH-Q95 The K08 worktree's uncommitted edits are discarded:** an unfinished, untested Controls card for the
  duel's character select (18 Oct). The worktree and `claude/unruffled-moser-2ca1db`, whose commits are on
  `kungfu-combat`, are removed.
- **FH-Q96 The two `backup/*` branches are deleted once the github.com and live-site checks pass** (they passed
  the same day). They held the GDD v1.0 copy, kept in Frogxel Town Mayhem, and the raw Mixamo clips, which the
  `kungfu-combat` hand-over says how to re-bake. They were never pushed.
