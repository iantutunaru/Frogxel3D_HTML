# Guided sessions

What is particular to this project when the user does a round. Where the user tests: Chrome. The
`guided-session` skill gives the rest. A part that says `none yet` is written by the first round or ticket that
learns it; until then the skill's default holds.

## Tools between rounds

A dev build (`node tools/build.mjs --dev`, written to `prototypes/_dev/`) has `window.DBG` (`tools/dbg.js`), driven
from the browser pane: state, start a match, step, end rounds, fake pads, freeze a frame.

## Before a round

`npm run check` passes (build, lint, smoke in headless Chrome); `npm install` once before the first run.

## Checklists and results

One file per round in `docs/sessions/`, named `<topic>-r<N>.md` (no tickets here), results under its
`## Results`. Raw recordings and photos stay on the user's PC; only cut media (`docs/media/`) is committed.

## Writes and undo

none yet

## Safety

none yet

## Overrides

none yet
