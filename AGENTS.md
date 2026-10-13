Read `HANDOFF.md` first: the current build, the next step, the commands and the gotchas. `docs/INDEX.md` lists every
other doc with when to read it.

## Agent skills

### Grilling

When using `grill-me` or the `grilling` skill, ask in numbered rounds: each round asks every question whose prerequisites are settled, each with a recommended answer, then waits for the user's answers before the next round.

### Issue tracker

There is no separate issue tracker: build specs and tickets live in the Planned section of `Game Brief/Build_Register.md`. See `docs/agents/issue-tracker.md`.

### Domain docs

This is a single-context repository. See `docs/agents/domain.md`.

## Design authority

Before designing or changing gameplay, read `Game Brief/Frogxel_GDD_v0.3.md` and the current milestone in `Game Brief/Roadmap.md`. The latest integration build's note in `Game Brief/Build_Register.md` lists the baseline changes the GDD has not absorbed yet. `Game Brief/Frogxel_GDD_v0.2.md` and `Game Brief/Multiplayer_Prize_Runner_GDD_v0.1.md` are frozen history; consult them only for parked designs or earlier rules that v0.3 points to. Treat the GDD's decision labels as follows:

- `LOCKED`: preserve the rule unless the user explicitly requests a deviation. Identify any requested deviation in the handoff.
- `PROTOTYPE DEFAULT`: use it as the initial behavior or value and expose it for tuning where practical.
- `PLAYTEST / TBD`: treat it as an open experiment rather than settled design.

Integration builds test the game loop as a whole: keep each one playable from joining through match completion and restart. Focused changes go into experiments, so the main sequence stays whole.

## Source and builds

- The prototype's source is `src/` (map: `src/README.md`). All work happens there; `node tools/build.mjs` joins it into one HTML file.
- `prototypes/*.html` are build outputs, written by the tools and committed so every numbered build stays shareable. Agents never read or edit them: each is a megabyte of context, and `src/` holds the same code.
- Scratch builds go to the git-ignored `prototypes/_dev/` (`--dev` adds the `window.DBG` debug hook). A numbered build is written once and never changes; the build refuses to overwrite one without `--force`.
- The output is one genuinely self-contained, offline-shareable HTML file: inline HTML, CSS and JavaScript, no network requests, CDNs, runtime dependencies or separately loaded assets. Visuals are code-drawn (WebGL2 and Canvas) and sound is Web Audio; no embedded artwork.
- Keep each source file under about 40 KB (the build warns). Split a growing file at a function boundary, CSS rule or settings category, and check the split with `node tools/same-code.mjs`.
- File names: `NN-integration.html` and `NN-experiment-NN-description.html`, where the first number is the source integration build. The owner belongs in the build register, never in a file name.

## Experiments

- An experiment is a flag: an entry in `src/experiments.js` with its code behind `EXP.<flag>`. Start one with `node tools/new-experiment.mjs`, which adds the flag, a spec stub in `Game Brief/Specs/`, the register rows and the build. `node tools/build.mjs --exp 40.03` builds its numbered file, and flags can be combined in a `_dev/` build.
- Settling: adopting removes the flag entry and its `EXP.` branches and keeps the code; rejecting deletes the code. Update the register row, set the spec's `Status:` line and move the spec to `Game Brief/Specs/shipped/`.
- A sweeping rewrite (such as a new renderer) uses a git branch instead of a flag.
- `node tools/new-integration.mjs` cuts the next integration build once every experiment is settled. Then follow the register's **Archiving** rule.

## Build register and versions

Every new integration build or experiment gets an entry in `Game Brief/Build_Register.md` in the same change, following the version rules, IDs and statuses defined there. Settling an experiment updates its status there. Each build stamps its `BUILD` constant (`id`, `build`, `version`) into the `<title>`, the on-screen prototype label (main menu and pause menu, not the gameplay HUD), and the settings and results JSON exports; settings import warns when the file's `id` differs. The recipe scripts restamp all of these.

## Runtime and presentation

- Target current desktop Google Chrome with WebGL2. Without WebGL2 the page shows a note and does not start.
- The gameplay view is 3D: one fixed, shared camera during play over a 2D simulation. The camera may move outside play. 2D canvas drawing is for the HUD, UI overlays, the 3D floor's decal texture and settings previews. Critters, vehicles and remains always draw as 3D renders, previews and menus included.
- 3D serves playtest readability. Renderer and visual experiments must serve the readability of a rule or mechanic; camera and art direction stay Unity open questions that HTML only informs.
- Preserve the storybook town styling of the City avenue.
- Adapt the layout to the browser viewport; it fits and stays usable at 1280x720 or larger.
- Favor gameplay readability: distinct player colors, clear zone and prize states, visible carrier state, hazard telegraphs, and effects that never hide play.
- Support 2–4 local human players through gamepads and a shared keyboard, with no bots. The bootcamp lobby's instructors and Straw Candidates are scripted training props.
- Players join in the bootcamp lobby before the match starts.

## Settings and playtest data

- Provide a dedicated pre-game settings screen for exposed tuning values.
- Add live previews to settings sections when a preview materially helps a designer understand the value.
- Store defaults in the source and reset to them on each load, with no cookies, `localStorage`, IndexedDB or other browser persistence.
- Support settings export and import as JSON.
- Record score, prizes banked, prizes dropped, deaths, pushes landed, carrier interceptions, and time spent carrying for each player. Show these in a post-match summary, which may sit behind a Stats pill on the round tally and awards screens, and include them in the results JSON export. Version-specific statistics may be added without removing the shared fields.
- Player-facing onboarding (tutorial bubbles, the bootcamp's stations and instructors) is game UI. An in-prototype test guide or version-notes panel is not; those notes belong in the register and specs.

## Dev tooling

Dev-only Node scripts in `tools/` (`npm install` once; commands in `HANDOFF.md`, usage in each script's header) and the `--dev` debug hook are allowed. The built HTML stays dependency-free. Anything done by hand a second time becomes a script.

## Handoff and verification

- After every build run `npm run check` (build, lint, smoke). The smoke check covers loading, the menus, a bootcamp match to the awards, rematch, and the settings and results JSON round trips.
- Gameplay feel and readability stay a manual check by the designer. Use `window.DBG` in a `--dev` build for targeted state checks and screenshots, not scripted full playthroughs.
- In the chat handoff, give concise manual test cases for a game designer covering the changed behavior, full match flow, local inputs, relevant settings and previews, layout, restart behavior and visible failures such as console errors. Mark hardware-dependent gamepad checks clearly.
