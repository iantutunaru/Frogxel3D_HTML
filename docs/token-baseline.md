# Frogxel: token baseline (workflow overhaul stage 0, 2026-10-13)

Measured with `node tools/usage.mjs` (ccusage 20.0.30 for $, transcripts for the rest; column meanings are in the
script's header). Re-run it after each overhaul stage and on the first real feature chat afterwards, and add rows
below. All chats ran on Opus 5.5. The full per-chat table is not kept here: regenerate it with `--md`.

## Baseline by era

| era | chats | $ | $/chat | chats >= $10 | calls | avg ctx k (per call) | chats past 250k | cache rd M | cache wr M | out M |
|---|---|---|---|---|---|---|---|---|---|---|
| 2D, 09-24 to 10-04 | 41 | 249 | 6.1 | 5 | 2871 | 203 | 18 | 575 | 8.7 | 3.3 |
| 3D, 10-05 to 10-12 | 44 | 586 | 13.3 | 25 | 6028 | 265 | 31 | 1583 | 19.1 | 6.5 |

Whole repo since 2026-09-24: $835 in 86 chats.

Most expensive chats (all 3D era except c4442a62 and cefc3b66, which were early 3D/reskin builds):

| date | chat | $ | turns | calls | avg ctx k | max ctx k | out k | proto ~k | what |
|---|---|---|---|---|---|---|---|---|---|
| 10-06 | 9eac0189 | 46.42 | 13 | 257 | 502 | 861 | 424 | 18 | 3D Boomerang Fu-style prototype |
| 10-11 | 60416f19 | 40.95 | 23 | 247 | 497 | 873 | 428 | 142 | X39.17 bootcamp lobby |
| 10-07 | 2baffd1b | 39.12 | 23 | 304 | 406 | 744 | 283 | 101 | experiment improvements |
| 10-05 | 9e1acb39 | 36.08 | 21 | 306 | 382 | 690 | 337 | 53 | cute-gore experiment variant |
| 10-06 | 3c1ca14f | 26.26 | 13 | 229 | 370 | 569 | 272 | 0 | X39.04 polish pass 6 |
| 10-01 | c4442a62 | 24.71 | 27 | 178 | 386 | 626 | 292 | 69 | 3D prototype from charged push |

## Where the money went

A least-squares fit of ccusage cost to token types over all 86 chats gives about $0.20/M cache read, $6.8/M cache
write and $23/M output. Spend splits roughly into:

- **Cache reads, about half ($436).** Every call re-reads the whole context. 3D-era calls averaged 265k context, and 31 of
  44 chats went past 250k (the worst reached 873k). The cost comes from long chats with many fix rounds, more than
  from any single read.
- **Output, about a quarter ($225).** 3D-era chats averaged about 147k output tokens. Edits on the prototype's long lines
  (513 lines over 300 chars, the longest 5.3k chars) put large `old_string`/`new_string` pairs into output, then into
  context, and the whole-file copy per experiment adds to that.
- **Cache writes, about a quarter ($188).** These are full-context rewrites after pauses (a playtest longer than the
  cache lifetime) on chats that were already long.
- **Direct prototype reads are not the main line.** About 36k tokens per 3D chat came from `prototypes/*.html`
  (`proto ~k`), but the material stays in context and is re-read on every following call.
- **Fixed floor:** a chat starts at about 62-64k tokens (system prompt, tools, CLAUDE.md/AGENTS.md, memory index).

The 3D era doubled $/chat: the file grew from 512 KB to 1.09 MB, and chats ran longer (137 vs 70 calls per chat on average)
because every pass waited on a manual look in the browser pane. Comparison target from Sparta STALKER after its
overhaul: $1.4-4.9 per single-task chat, and under $8 for a feature chat that stays under 250k.

## Overhaul stages

Record per stage: $, calls, avg/max ctx, and smoke/build runs. Compare with $13.3/chat and 265k average context.

| date | chat | stage | $ | turns | calls | start ctx k | avg ctx k | max ctx k | out k | notes |
|---|---|---|---|---|---|---|---|---|---|---|
| 10-13 | 1b42787f | 0: grilling (6 rounds, 2 Explore subagents), usage.mjs, baseline, overhaul doc | 3.07 | 9 | 59 | 64 | 82 | 140 | 44 | final figures |
| 10-13 | 6de571e2 | 1: split X39.17 into src/ (one-off split script, parse check per chunk), build.mjs, byte-identical check | 2.01 | 3 | 30 | 64 | 111 | 140 | 32 | no subagents; the file was mapped with awk/grep outlines, never read whole; includes the commit and this docs pass |
| 10-13 | 12d7cb62 | 2: lint, smoke, `--dev`/DBG, `--exp` flags, recipe scripts (tried in a scratch repo copy), settings | 3.56 | 1 | 64 | 65 | 120 | 171 | 55 | one claude-code-guide subagent; about 6 smoke runs (~15 s each) and 4 lint runs; figures taken before this docs commit |
| 10-13 | e21c1679 | 3: retire 2D, comments, reflow, budget splits, I40; tools coverage, same-code, reflow | 11.00 | 1 | 190 | 64 | 157 | 283 | 90 | two Sonnet subagents (comment rewrite, ~150k tokens each); about 6 smoke and 2 coverage runs; went past 250k late in the chat; figures taken before this docs commit |
| 10-13 | 3c4df204 | 4: AGENTS.md rewrite, HANDOFF.md, INDEX.md, register split (one-off script), Roadmap, domain.md | 3.00 | 1 | 46 | 64 | 120 | 179 | 38 | one Sonnet subagent (cold start from HANDOFF.md, 65k tokens; found two gaps, fixed); recipe scripts tried on the new register in a scratch copy; no smoke runs (docs only); figures taken before this docs commit |
| 10-13 | 5ec79ee4 | 5: X40.01 Block refills during its lockout (grilling, recipe, flagged code, check, DBG look) | 2.6 | 6 | 55 | 65 | 115 | 150 | 31 | first feature chat on the workflow, against $13.3/chat in the 3D era; no subagents; 3 smoke runs; figures taken before this docs commit |
