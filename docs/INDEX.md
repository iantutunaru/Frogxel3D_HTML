# Docs index

One line per doc. Start from `HANDOFF.md` at the repo root.

**Frozen since 2026-10-21; a public portfolio piece since 2026-11-29.** The live project is a separate private
repo (Frogxel Town Mayhem, GDD v1.0). Every doc below is the prototype's history; `README.md` is the reader's
entry point.

| Doc | What it is | Read when |
|---|---|---|
| `README.md` | what the prototype is, how to play it, how it was built with AI | a reader's first stop |
| `HANDOFF.md` | current build, branches, Pages, commands | every chat, first |
| `site/index.html` | the GitHub Pages landing page (I42, milestone builds, K08) | changing what the site shows |
| `AGENTS.md` | project rules (loaded through `CLAUDE.md`) | always loaded |
| `src/README.md` | what each source file holds, in run order | finding where code lives |
| `docs/media/` | the README's banner, gameplay picture and cost chart, with the chart's data (`tools/thumbs.mjs`, `tools/still.mjs`, `tools/cost-chart.mjs` make them) | changing the README's pictures |
| `Game Brief/Frogxel_GDD_v0.3.md` | design authority, with LOCKED / PROTOTYPE DEFAULT / PLAYTEST labels | designing or changing gameplay |
| `Game Brief/Roadmap.md` | milestones, M1 open questions and decisions, playtest gate, Unity open questions | choosing what to build or test next |
| `Game Brief/Build_Register.md` | version rules, current integration builds, Planned specs, open experiments | creating or settling a build |
| `Game Brief/Build_Register_Archive.md` | I01 to I38, X11 to X39, candidates C1 to C9 and their notes | tracing why an old rule exists (search it) |
| `Game Brief/Specs/` | overflow specs of open builds; `shipped/` holds settled ones | working on that experiment |
| `Game Brief/Playtests/` | session logs (`_template.md`), the 2026-10-04 tuning baseline | running or reading a playtest |
| `Game Brief/Research/` | party-game research behind X39.14 to X39.17 and the lobby rebuild (`refs/` holds designer screenshots) | revisiting those mechanics; the lobby rebuild |
| `Game Brief/Frogxel_GDD_v0.2.md`, `Multiplayer_Prize_Runner_GDD_v0.1.md` | frozen earlier GDDs | a parked design or rule v0.3 points to |
| `docs/decisions/process.md` | setup and workflow decisions, `FH-Qnn` (from the 2026-11-29 agent-setup sync) | changing the setup or workflow |
| `docs/checks/landing-page-2026-12-01.md` | the full web-check of the landing page against the web design rulebook: 39 findings, and the verdict on each of 1,091 entries; the live-site measurements (`tools/slow-line.mjs`, `tools/click-trial.mjs`, `tools/engines.mjs`) | fixing or re-checking the landing page |
| `docs/sessions.md` | notes for a guided round in Chrome (tools, before a round) | the user tests a build by hand |
| `docs/sessions/landing-page-usability-r1.md` | the facilitator's script for the landing page's usability test (a draft: the participant choices are open) | running that test |
| `docs/agents/issue-tracker.md` | how specs and tickets map onto the register | a skill asks for the issue tracker |
| `docs/agents/domain.md` | where the domain language lives | a skill asks for domain docs |
| `docs/workflow-overhaul.md` | the 2026-10-13 workflow overhaul: decisions and stage notes | changing the tooling or workflow |
| `docs/token-baseline.md` | cost per chat before and during the overhaul | logging a chat's cost |
| `docs/code-history.md` | version-history comments removed from the source (120 KB) | tracing a line's origin (search it) |
