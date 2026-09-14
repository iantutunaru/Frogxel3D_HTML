## Agent skills

### Grilling

When using `grill-me` or the `grilling` skill, ask exactly one question per turn and wait for the user's answer before asking the next question.

### Issue tracker

Issues are tracked as local Markdown files under `.scratch/`. See `docs/agents/issue-tracker.md`.

### Triage labels

Triage uses the default five-role label vocabulary. See `docs/agents/triage-labels.md`.

### Domain docs

This is a single-context repository. See `docs/agents/domain.md`.

## HTML game prototypes

### Design authority

Before designing, implementing, reviewing, or tuning gameplay, read `Game Brief/Multiplayer_Prize_Runner_GDD_v0.2.md`. It is the current gameplay source of truth. Treat `Game Brief/Multiplayer_Prize_Runner_GDD_v0.1.md` and existing prototypes as historical playtest evidence, not design authority.

Treat the current GDD's decision labels as follows:

- `LOCKED`: preserve the rule unless the user explicitly requests a deviation. Identify any requested deviation in the handoff.
- `PROTOTYPE DEFAULT`: use it as the initial behavior or value and expose it for tuning where practical.
- `PLAYTEST / TBD`: treat it as an open experiment rather than settled design.

Build integration prototypes that test the game loop as a whole. Keep every main prototype playable from joining through match completion and restart. Create focused experiments by copying an integration prototype instead of weakening the main sequence.

### Files and dependencies

- Store all integration prototypes and experimental copies in `prototypes/`.
- Name main prototypes `NN-integration.html`, using a zero-padded sequence such as `01-integration.html`.
- Name experimental copies `NN-experiment-NN-description.html`, where the first number identifies the source integration prototype.
- Preserve previous numbered prototypes. Create the next file instead of overwriting an earlier version.
- Each prototype is one genuinely self-contained, offline-shareable HTML file with inline HTML, CSS, and JavaScript.
- Use no network requests, CDNs, external runtime dependencies, or separately loaded assets.
- For now, use code-drawn Canvas visuals and Web Audio effects. Use no embedded artwork.

### Runtime and presentation

- Target current desktop Google Chrome.
- Implement the game in 2D for now, using a fixed shared gameplay view and functional Dungeon styling.
- Adapt the layout to the browser viewport and ensure it fits and remains usable at 1280x720 or larger.
- Favor gameplay readability: distinct player colors, clear prize states, visible carrier state, hazard telegraphs, and restrained effects.
- Support 2–4 local human players through gamepads and a shared keyboard. Do not add bots.
- Begin with a simple join screen where players claim slots before the match starts.

### Settings and playtest data

- Provide a dedicated pre-game settings screen for exposed tuning values.
- Add live previews to settings sections when a preview materially helps a designer understand the value.
- Store defaults in the HTML file and reset to them on each load. Do not use cookies, `localStorage`, IndexedDB, or other browser persistence.
- Support settings export and import as JSON.
- Record score, prizes banked, prizes dropped, deaths, pushes landed, carrier interceptions, and time spent carrying for each player. Show these in a post-match summary and include them in the results JSON export. Version-specific statistics may be added without removing the shared fields.
- Do not add an in-prototype test guide or version-notes panel.

### Handoff and verification

Keep gameplay verification manual; do not automate full browser playthroughs. Run inexpensive checks appropriate to the change, such as validating HTML and JavaScript syntax and exercising settings and results JSON round trips when practical. In the chat handoff, provide concise manual test cases for a game designer that cover the changed behavior, full match flow, local inputs, relevant settings and previews, JSON round trips, layout, restart behavior, and visible failures such as console errors. Clearly identify hardware-dependent gamepad checks.
