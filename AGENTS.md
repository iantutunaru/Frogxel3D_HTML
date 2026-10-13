## Workflow overhaul in progress

Read `docs/workflow-overhaul.md` first and continue from the next open stage in its table. Until stage 4 rewrites this
file, that doc overrides the rules below on single hand-edited files, whole-file experiment copies and 2D. The
prototype source now lives in `src/` (map: `src/README.md`) and `node tools/build.mjs` builds it; scratch builds go to
the git-ignored `prototypes/_dev/`.

## Agent skills

### Grilling

When using `grill-me` or the `grilling` skill, ask in numbered rounds: each round asks every question whose prerequisites are settled, each with a recommended answer, then waits for the user's answers before the next round.

### Issue tracker

There is no separate issue tracker: build specs and tickets live in the Planned section of `Game Brief/Build_Register.md`. See `docs/agents/issue-tracker.md`.

### Domain docs

This is a single-context repository. See `docs/agents/domain.md`.

## HTML game prototypes

### Design authority

Before designing or changing gameplay, read `Game Brief/Frogxel_GDD_v0.3.md` and the current milestone in `Game Brief/Roadmap.md`. `Game Brief/Frogxel_GDD_v0.2.md` and `Game Brief/Multiplayer_Prize_Runner_GDD_v0.1.md` are frozen history; consult them only for parked designs or earlier rules that v0.3 points to. Treat the GDD's decision labels as follows:

- `LOCKED`: preserve the rule unless the user explicitly requests a deviation. Identify any requested deviation in the handoff.
- `PROTOTYPE DEFAULT`: use it as the initial behavior or value and expose it for tuning where practical.
- `PLAYTEST / TBD`: treat it as an open experiment rather than settled design.

Build integration prototypes that test the game loop as a whole. Keep every main prototype playable from joining through match completion and restart. Create focused experiments by copying an integration prototype instead of weakening the main sequence.

### Files and dependencies

- Store all integration prototypes and experimental copies in `prototypes/`.
- Name main prototypes `NN-integration.html`, using a zero-padded sequence such as `01-integration.html`.
- Name experimental copies `NN-experiment-NN-description.html`, where the first number identifies the source integration prototype. Never put a person's name in a file name; the owner belongs in the build register.
- Preserve previous numbered prototypes. Create the next file instead of overwriting an earlier version.
- Each prototype is one genuinely self-contained, offline-shareable HTML file with inline HTML, CSS, and JavaScript.
- Use no network requests, CDNs, external runtime dependencies, or separately loaded assets.
- For now, use code-drawn Canvas visuals and Web Audio effects. Use no embedded artwork.

### Build register and versions

Every new integration build or experiment gets an entry in `Game Brief/Build_Register.md` in the same change, following the version rules, IDs, and statuses defined there. Settling an experiment updates its status there. Stamp each build's `BUILD` constant (`id`, `build`, `version`) into the `<title>`, the on-screen prototype label (shown in the main menu and pause menu, not on the gameplay HUD), and the settings and results JSON exports; warn on settings import when the file's `id` differs.

### Runtime and presentation

- Target current desktop Google Chrome.
- Implement the game in 2D for now, using a fixed shared gameplay view. Use Dungeon styling for the original arena. Preserve the established storybook town styling (I39's pastel City avenue) when extending the City prototypes.
- Adapt the layout to the browser viewport and ensure it fits and remains usable at 1280x720 or larger.
- Favor gameplay readability: distinct player colors, clear prize states, visible carrier state, hazard telegraphs, and effects that never hide play.
- Support 2–4 local human players through gamepads and a shared keyboard. Do not add bots.
- Begin with a simple join screen where players claim slots before the match starts.

### Settings and playtest data

- Provide a dedicated pre-game settings screen for exposed tuning values.
- Add live previews to settings sections when a preview materially helps a designer understand the value.
- Store defaults in the HTML file and reset to them on each load. Do not use cookies, `localStorage`, IndexedDB, or other browser persistence.
- Support settings export and import as JSON.
- Record score, prizes banked, prizes dropped, deaths, pushes landed, carrier interceptions, and time spent carrying for each player. Show these in a post-match summary, which may sit behind a Stats pill on the round tally and awards screens, and include them in the results JSON export. Version-specific statistics may be added without removing the shared fields.
- Do not add an in-prototype test guide or version-notes panel. Player-facing onboarding (tutorial bubbles, Controls and Tips overlays) is game UI and is allowed.

### Handoff and verification

Keep gameplay verification manual; do not automate full browser playthroughs. Run inexpensive checks appropriate to the change, such as validating HTML and JavaScript syntax and exercising settings and results JSON round trips when practical. In the chat handoff, provide concise manual test cases for a game designer that cover the changed behavior, full match flow, local inputs, relevant settings and previews, JSON round trips, layout, restart behavior, and visible failures such as console errors. Clearly identify hardware-dependent gamepad checks.
