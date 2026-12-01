# Frogxel3D HTML prototype: handoff

**Frozen on 2026-10-21; public portfolio piece since 2026-11-29.** Frogxel was redesigned from scratch as GDD v1.0,
a slapstick saboteur errands race, built in a separate private repo (Frogxel Town Mayhem). Nothing is built here
any more; work here keeps the README, the landing page (`site/`) and the docs correct.

## What is where

- **`main`**: I42 v0.31.0 (`prototypes/42-integration.html`) plus experiments X42.01 to X42.06, built and never
  settled (their specs are in `Game Brief/Specs/`; X42.06's file has all six).
- **`kungfu-combat`**: a 1v1 duel with physical, animation-driven fighting, frozen at K08 (tag
  `kungfu-K08-reference`, `prototypes/K08-duel-play.html`). Its spec is `Game Brief/Specs/kungfu-combat.md`.
- **`lobby`**: the bootcamp lobby and its rebuild (X41.01, X41.02), parked.
- **GitHub Pages**: `.github/workflows/pages.yml` publishes `site/index.html` with I42, the milestone builds
  listed there and K08 (fetched from the `kungfu-combat` branch). Add a build to the page by adding it to `site/index.html` and to the
  workflow's copy list.

## Reading the old prototype

Open a `prototypes/*.html` file in Chrome to play it. `npm install` once, then `npm run check` (build, lint, smoke)
still works on `src/`; usage is in each `tools/` script's header.

## Going public (the user's steps)

Prepared on 2026-12-01; `main` and `kungfu-combat` were rewritten (FH-Q23, FH-Q29), so the first push is forced.

1. `git push --force-with-lease origin main kungfu-combat`
2. `git push -u origin lobby` and `git push origin kungfu-K08-reference`
3. GitHub, repo Settings, General: change visibility to **Public**.
4. Settings, Pages: Source **GitHub Actions**; then Actions, "Pages", **Run workflow**. The site is
   `https://iantutunaru.github.io/Frogxel3D_HTML/`.
5. Repo About (gear icon): a one-line description and the site as Website.
6. Record the gameplay video (`docs/sessions/video-r1.md`).
7. Once the site works: `git branch -D backup/pre-gdd-removal backup/kungfu-pre-mixamo` (they hold the removed
   files; never push them, nor the local `claude/*` branches).

Thumbnails: `node tools/thumbs.mjs [ids]` rewrites `site/thumbs/`. Local site check: copy `site/` and the builds
into `_site/` as the workflow does, then start the `site` preview (`.claude/launch.json`, port 8133).

## Next chat: open after the web-check (2026-12-01)

A web-check of `site/index.html` (quick depth, 1280 and 375) found nothing that stops a visitor. Fixed in this
chat: visited link colour (navigation-099, rule), whole card clickable by a stretched link (navigation-109), H2s
aligned (layout-048), sizes in rem and breakpoints in em (accessibility-041), pitch 54ch (layout-121), CTA teal
used only on buttons (layout-136), names before build codes (content-063), plain browser note (content-148),
GitHub marked in the button label (navigation-112), shorter hero alt (accessibility-057) and title (content-118),
phone tap padding (phone-021), facts grid on phones (type-154), focus ring #b4501f at 4.55:1, facts dates now
13 Sep to 18 Oct. Rechecked: last card ends at 790 px at 1280x800, H2 tops both 349 px, 375 px has no sideways
scroll, no dashes.

Questions for the user (ask in one grilling round):

1. **Real laptop fold.** At 1280x800 the viewport was emulated; a real laptop's browser leaves about 650 to 690 px,
   so the third row of builds would be cut (layout-124, rule). Options: shrink the header (smaller hero, one-line
   facts), or drop the "one screen" limit and keep the layout. Raising body text to 15 px (type-113) also needs room.
2. **Contact on the page** (layout-003): add an email or LinkedIn line in the footer? Which one?
3. **Author's name on the first screen:** the names are only in the footer, below the fold.

Left for later, no decision needed: thumbnails at 352x198 and cropped around the action (images-107, images-018),
a 2x hero via srcset (images-109), a favicon (images-063). Change `tools/thumbs.mjs`, then rerun it.
