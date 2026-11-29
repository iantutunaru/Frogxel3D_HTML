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
