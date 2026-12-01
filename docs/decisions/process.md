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
