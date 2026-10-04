# Issue tracker: none (Build Register)

This repo has no separate issue tracker and no `.scratch/` folder. Work is specified per build in the **Planned** section of `Game Brief/Build_Register.md`. Design questions go in the open questions of `Game Brief/Roadmap.md`.

## Specs

- A build's Planned entry is its spec: its contents, settings changes, and a `Tickets` checklist.
- Name each entry by its Register ID: `I38` for an integration build, `X38.02` for an experiment. Planned entries for experiments are optional.
- Track state in the Planned table's Status column: `draft` → `agreed` → `building` → `shipped`, or `dropped`.
  - An integration build is `agreed` only when both designers have signed off.
  - An experiment's owner may agree it alone.
- When the build ships, rewrite its Planned entry as an ordinary Register entry and remove it from Planned.

### Overflow specs

When a Planned entry would grow past about 15 lines, move the detail to `Game Brief/Specs/<ID>-<slug>.md` and link it from the entry.
- The file starts with a `Status:` line (same values as the Status column).
- It ends with a `## Tickets` checklist.
- When the build ships, move it to `Game Brief/Specs/shipped/`.

## Triage states

Skills that use triage roles map them onto Status values:

| Skill role | Status |
| --- | --- |
| `needs-triage` | `draft` |
| `needs-info` | `draft`, with the open question written in the entry |
| `ready-for-agent` | `agreed` |
| `ready-for-human` | `agreed`, with "human" noted on the ticket |
| `wontfix` | `dropped` |

## When a skill says "publish to the issue tracker"

- **A spec or ticket for a build:** add or extend that build's Planned entry. Tickets are `- [ ]` items in its `Tickets` checklist.
- **A design question:** add it to the open questions of the relevant milestone in `Roadmap.md`.

## When a skill says "fetch the relevant ticket"

Read the build's Planned entry in `Build_Register.md` and any overflow spec it links to. The user will normally give the build ID.

## Wayfinding operations

Not supported. Use the Roadmap's milestones and open questions instead.
