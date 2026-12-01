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

1. Ivan reads and approves his credit lines (FH-Q36): the README's Credits and line 32, the landing page's pitch
   and footer. Change them first if he asks.
2. `git push --force-with-lease origin main kungfu-combat`
3. `git push -u origin lobby` and `git push origin kungfu-K08-reference`
4. GitHub, repo Settings, General: change visibility to **Public**.
5. Settings, Pages: Source **GitHub Actions**; then Actions, "Pages", **Run workflow**. The site is
   `https://iantutunaru.github.io/Frogxel3D_HTML/`.
6. Repo About (gear icon): a one-line description and the site as Website.
7. Record the gameplay video (`docs/sessions/video-r1.md`).
8. Once the site works: `git branch -D backup/pre-gdd-removal backup/kungfu-pre-mixamo` (they hold the removed
   files; never push them, nor the local `claude/*` branches).

Thumbnails: `node tools/thumbs.mjs [ids]` rewrites `site/thumbs/` (each build's crop is in its `BUILDS` entry;
`--raw` re-crops the last captured frames without capturing again). Local site check: copy `site/` and the builds
into `_site/` as the workflow does, then start the `site` preview (`.claude/launch.json`, port 8133).

## Next chat: the landing page is finished (2026-12-01)

Done: the three open questions from the web-check were answered (FH-Q33 to FH-Q36) and applied.

- **Laptop fit (FH-Q33):** smaller header, card titles as links, 160x90 thumbnails, small text 15 px. Measured on
  the local site at 1280x680: the last build card ends at 670 px, both H2 tops at 302 px, pitch lines at most
  70 characters. In a 650 px window the last row shows 72 of its 92 px; the end of the "How to play" paragraph is
  below the fold. Mobile preset (375, DPR 2): no sideways scroll, the hero loads its 1280 image.
- **Contact (FH-Q34):** LinkedIn in the footer.
- **Names (FH-Q35, FH-Q36):** the pitch names Ianis and Ivan; Ivan's credit is senior game developer, design
  advisor, playtester and builder of 9 early builds, in the README and the footer. Ivan approves it before the
  push (step 1 above).
- **No-decision items:** thumbnails 320x180 cropped around the action, 2x hero via srcset, an SVG favicon.

Nothing is open here. Next: the user's "Going public" steps.
