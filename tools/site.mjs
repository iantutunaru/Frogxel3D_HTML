// Assembles the published site in _site/: a copy of site/ (the landing page, pictures, icons), copies of the
// builds it links to in _site/builds/, a builds/index.html, a 404.html and .nojekyll. The frozen sources in
// prototypes/ and on the kungfu-combat branch are never changed; only the copies are:
//   - each copy's <title> becomes the card's words with the build code ("Frogxel I03: Dungeon race");
//   - a small fixed link "Frogxel: all builds" back to the landing page is added before </body>;
//   - the site's tab icons are linked in <head> (without them the browser asks for /favicon.ico at the domain
//     root, outside the project site, and gets a 404);
//   - the "Leave site?" (beforeunload) handler is taken out of I40, I42 and K08;
//   - K08 is published under a lower-case name, builds/k08-duel-play.html.
// It stops with an error when anything it expects to change is not found, so a silent no-op is never published.
//
//   node tools/site.mjs                  # K08 read with `git show kungfu-combat:prototypes/K08-duel-play.html`
//   node tools/site.mjs --k08 path.html  # K08 from a file (the Pages workflow fetches the branch and passes it)
//
// GitHub Pages workflow: .github/workflows/pages.yml. Local preview: the `site` entry in .claude/launch.json
// serves _site on port 8133; run this script again to rebuild it.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const OUT = '_site';
const UNLOAD = "window.addEventListener('beforeunload',e=>{if(logLive()||session.unsaved){e.preventDefault();e.returnValue=''}});";
const BUILDS = [
  { src: 'prototypes/03-integration.html', out: '03-integration.html', title: 'Frogxel I03: Dungeon race' },
  { src: 'prototypes/15-integration.html', out: '15-integration.html', title: 'Frogxel I15: City traffic' },
  { src: 'prototypes/34-integration.html', out: '34-integration.html', title: 'Frogxel I34: King of the Hill' },
  { src: 'prototypes/39-integration.html', out: '39-integration.html', title: 'Frogxel I39: Storybook town' },
  { src: 'prototypes/40-integration.html', out: '40-integration.html', title: 'Frogxel I40: First 3D build', unload: true },
  { src: 'prototypes/42-integration.html', out: '42-integration.html', title: 'Frogxel I42: the final build', unload: true },
  { k08: true, src: 'kungfu-combat:prototypes/K08-duel-play.html', out: 'k08-duel-play.html', title: 'Frogxel K08: Kung fu duel', unload: true },
];
// Top centre, 4 px from the top: the one edge spot free on all seven first screens and on I42's join screen,
// whose four corners hold its heading, join hint, Back/Traffic cards and Controls/Tips cards (FH-Q47).
export const HOME_LINK = '<a href="../" id="frogxel-all-builds" style="position:fixed;top:4px;left:50%;transform:translateX(-50%);z-index:2147483647;white-space:nowrap;'
  + 'font:600 14px/1.2 system-ui,\'Segoe UI\',Roboto,sans-serif;color:#0d5f69;background:rgba(255,253,248,.92);'
  + 'border:1px solid #e4dccd;border-radius:8px;padding:4px 8px;text-decoration:none">Frogxel: all builds</a>';

// The landing page's icon links, for pages one folder down (builds/) or at any depth (an absolute base).
const icons = base => `<link rel="icon" href="${base}favicon.ico" sizes="16x16 32x32">\n`
  + `<link rel="icon" href="${base}favicon.svg" type="image/svg+xml">\n`;

class SiteError extends Error {}
const fail = msg => { throw new SiteError(msg); };

function readBuild(b, k08File) {
  if (!b.k08) {
    if (!fs.existsSync(b.src)) fail(`build file not found: ${b.src}`);
    return fs.readFileSync(b.src, 'utf8');
  }
  if (k08File) {
    if (!fs.existsSync(k08File)) fail(`K08 file not found: ${k08File}`);
    return fs.readFileSync(k08File, 'utf8');
  }
  try {
    return execFileSync('git', ['show', b.src], { maxBuffer: 1 << 26, stdio: ['ignore', 'pipe', 'pipe'] }).toString('utf8');
  } catch (e) {
    return fail(`could not read ${b.src} with git show: ${e.stderr?.toString().trim() || e.message}`);
  }
}

export function patchBuild(html, b) {
  const titles = html.match(/<title>[^<]*<\/title>/g) ?? [];
  if (titles.length !== 1) fail(`${b.out}: expected one <title>, found ${titles.length}`);
  html = html.replace(titles[0], `<title>${b.title}</title>`);
  if (b.unload) {
    const n = html.split(UNLOAD).length - 1;
    if (n !== 1) fail(`${b.out}: expected one beforeunload handler, found ${n}`);
    html = html.replace(UNLOAD, '/* leave-page handler removed in the published copy (tools/site.mjs) */');
  }
  if (html.includes('beforeunload')) fail(`${b.out}: a beforeunload handler is left that this script does not know`);
  if (/rel=["']?icon/.test(html)) fail(`${b.out}: already links an icon; check before adding the site's`);
  const heads = html.split('</head>').length - 1;
  if (heads !== 1) fail(`${b.out}: expected one </head> for the icon links, found ${heads}`);
  html = html.replace('</head>', icons('../') + '</head>');
  const end = html.lastIndexOf('</body>');
  if (end < 0) fail(`${b.out}: no </body> to put the link before`);
  return html.slice(0, end) + HOME_LINK + '\n' + html.slice(end);
}

const page = (title, body, iconBase) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
${icons(iconBase)}<style>
  body { margin: 0; background: #f7f1e6; color: #2b2a33; font: 1rem/1.5 system-ui, "Segoe UI", Roboto, sans-serif; }
  .wrap { max-width: 40rem; margin: 0 auto; padding: 2rem 1.5rem; }
  h1 { font-size: 2rem; line-height: 1.1; margin: 0 0 1rem; letter-spacing: -0.5px; }
  a { color: #0d5f69; font-weight: 600; }
  a:focus-visible { outline: 3px solid #b4501f; outline-offset: 3px; }
</style>
</head>
<body>
<div class="wrap">
${body}
</div>
</body>
</html>
`;

function main() {
  const argv = process.argv.slice(2);
  let k08File = null;
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--k08') k08File = argv[++i] ?? fail('--k08 needs a file');
    else fail(`unknown argument ${argv[i]}`);
  }
  if (!fs.existsSync('site/index.html')) fail('run from the repo root: site/index.html not found');

  // Empty _site in place (a local preview server may be serving the folder itself).
  fs.mkdirSync(OUT, { recursive: true });
  for (const f of fs.readdirSync(OUT)) fs.rmSync(path.join(OUT, f), { recursive: true, force: true });
  fs.cpSync('site', OUT, { recursive: true });
  fs.mkdirSync(path.join(OUT, 'builds'), { recursive: true });

  for (const b of BUILDS) {
    const html = patchBuild(readBuild(b, k08File), b);
    fs.writeFileSync(path.join(OUT, 'builds', b.out), html);
    console.log(`site: builds/${b.out}  "${b.title}"${b.unload ? ', beforeunload removed' : ''}`);
  }

  fs.writeFileSync(path.join(OUT, 'builds', 'index.html'), page('Frogxel builds',
    '<h1>Frogxel builds</h1>\n<p><a href="../#builds">See all builds</a></p>', '../'));
  fs.writeFileSync(path.join(OUT, '404.html'), page('Frogxel: page not found',
    '<h1>Page not found</h1>\n<p><a href="/Frogxel3D_HTML/">Go to the Frogxel home page</a></p>', '/Frogxel3D_HTML/'));
  fs.writeFileSync(path.join(OUT, '.nojekyll'), '');

  // Every local address the landing page links to or loads must exist in _site.
  const index = fs.readFileSync(path.join(OUT, 'index.html'), 'utf8');
  const refs = new Set();
  for (const m of index.matchAll(/(?:href|src)="([^"#:]+)"/g)) refs.add(m[1]);
  for (const m of index.matchAll(/srcset="([^"]+)"/g)) for (const part of m[1].split(',')) refs.add(part.trim().split(/\s+/)[0]);
  const missing = [...refs].filter(r => !fs.existsSync(path.join(OUT, r)));
  if (missing.length) fail(`index.html refers to files not in _site: ${missing.join(', ')}`);
  console.log(`site: ${OUT}/ assembled, ${refs.size} local references checked`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  try { main(); } catch (e) {
    console.error('site: ' + (e instanceof SiteError ? e.message : e.stack));
    process.exit(1);
  }
}
