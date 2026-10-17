// Joins src/ into one self-contained prototype HTML file.
//
//   node tools/build.mjs                    writes prototypes/_dev/build.html
//   node tools/build.mjs --exp 40.03        turns on experiment X40.03 and writes prototypes/40-experiment-03-<slug>.html
//   node tools/build.mjs --exp 40.03,40.05  combines flags (written to prototypes/_dev/ unless --out is given)
// An experiment whose entry has `with: ['40.01']` is built on that one: its build turns both flags on.
//   node tools/build.mjs --dev              adds window.DBG (tools/dbg.js) and writes to prototypes/_dev/ only
//   node tools/build.mjs --out FILE         writes FILE instead
//   node tools/build.mjs --check FILE       also fails unless the output is byte-identical to FILE
//   node tools/build.mjs --force            allows overwriting an existing numbered integration build
//   node tools/build.mjs --k K01-anim-lab   a kungfu-combat branch build: every open experiment on, stamped K01, written
//                                           to prototypes/K01-anim-lab.html, never overwritten (like integration builds)
//
// src/page.html is the page. A line `<!-- build:include NAME -->` is replaced by src/NAME, and the line
// `<!-- build:js -->` by the files in JS_ORDER, joined in that order (inside the IIFE that page.html opens).
// src/experiments.js lists the open experiments; the script starts with `const EXP={...}`, empty when none are open.
// An --exp build restamps BUILD, the <title>, the pause-menu build tag and PROTOTYPE_FILE with the experiment's ID.
// Sources are read with CRLF normalised to LF, and the output is written with LF, as git stores it.
//
// Other tools import build() and the helpers below.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(ROOT, 'src');
export const DEV_DIR = path.join(ROOT, 'prototypes', '_dev');
const BUDGET = 40 * 1024;

// Run order. Every file in src/js must be listed exactly once. 'anim-data-*' stands for tools/bake-anims.mjs's files.
const JS_ORDER = [
  'core', 'join', 'menus', 'settings', 'phase', 'previews-moves', 'previews-combat',
  'arena', 'players', 'push', 'grapple', 'feedback', 'movement', 'duel', 'mash', 'rules', 'csx', 'padicons', 'setrows', 'setrows2', 'duel-set', 'setx', 'traffic', 'match', 'log',
  'draw2d-town', 'draw2d-road', 'avatar2d', 'player2d', 'remains', 'audio', 'fx', 'hud', 'main',
  'gl', 'skins', 'world3d', 'town3d', 'critters3d', 'anim', 'anim-data-*', 'ragdoll', 'duel-anim', 'duel-strike', 'duel-down', 'duel-guard', 'duel-match', 'duel-world',
  'vehicles3d', 'effects3d', 'civic3d', 'render3d', 'views3d', 'animlab', 'animlab-def', 'init',
];

const BUILD_RE = /const BUILD=Object\.freeze\(\{id:'([^']*)',build:'(\d+)',version:'([^']*)',name:'([^']*)'\}\);/;

export class BuildError extends Error {}
const fail = msg => { throw new BuildError(msg); };

export const read = f => fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n');
export const rel = f => path.relative(ROOT, f).replace(/\\/g, '/');

// The stamp in src/js/core.js: {id, build, version, name}.
export function baseStamp() {
  const m = read(path.join(SRC, 'js', 'core.js')).match(BUILD_RE);
  if (!m) fail('src/js/core.js has no BUILD line in the expected shape');
  return { id: m[1], build: m[2], version: m[3], name: m[4] };
}

export async function experiments() {
  const url = pathToFileURL(path.join(SRC, 'experiments.js')).href + '?t=' + Date.now();
  const list = (await import(url)).default;
  const seen = new Set();
  for (const e of list) {
    if (!/^\d\d\.\d\d$/.test(e.id)) fail(`experiments.js: bad id ${e.id}`);
    if (!/^[a-z][A-Za-z0-9]*$/.test(e.flag)) fail(`experiments.js: bad flag ${e.flag} (${e.id})`);
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(e.slug)) fail(`experiments.js: bad slug ${e.slug} (${e.id})`);
    for (const k of [e.id, e.flag]) { if (seen.has(k)) fail(`experiments.js: duplicate ${k}`); seen.add(k); }
  }
  return list;
}

// The file name an experiment build is published under, without the folder.
export const expFile = e => `${e.id.slice(0, 2)}-experiment-${e.id.slice(3)}-${e.slug}.html`;

// JS_ORDER with its wildcards expanded, numbered parts in number order.
function jsOrder() {
  const have = fs.readdirSync(path.join(SRC, 'js')).filter(f => f.endsWith('.js')).map(f => f.slice(0, -3));
  return { have, order: JS_ORDER.flatMap(n => !n.endsWith('*') ? [n] : have.filter(f => f.startsWith(n.slice(0, -1)) && /^\d+$/.test(f.slice(n.length - 1)))
    .sort((a, b) => +a.slice(n.length - 1) - +b.slice(n.length - 1))) };
}

function jsParts() {
  const { have, order } = jsOrder();
  const extra = have.filter(f => !order.includes(f)), missing = order.filter(f => !have.includes(f));
  if (extra.length) fail(`src/js files missing from JS_ORDER: ${extra.join(', ')}`);
  if (missing.length) fail(`JS_ORDER names missing files: ${missing.join(', ')}`);
  return order.map(name => {
    const file = `src/js/${name}.js`, code = read(path.join(ROOT, file));
    if (!code.endsWith('\n')) fail(`${file} must end with a newline`);
    // Each file holds whole top-level statements, so it must parse on its own.
    try { vm.compileFunction(code); } catch (e) { fail(`${file} does not parse alone: ${e.message}`); }
    return { file, code };
  });
}

function checkFlags(parts, list) {
  const known = new Set(list.map(e => e.flag)), used = new Set();
  for (const { file, code } of parts) for (const m of code.matchAll(/\bEXP\.(\w+)/g)) {
    if (!known.has(m[1])) fail(`${file} tests EXP.${m[1]}, which is not in src/experiments.js`);
    used.add(m[1]);
  }
  return list.filter(e => !used.has(e.flag)).map(e => `experiment ${e.id} (EXP.${e.flag}) is not tested anywhere yet`);
}

// A kungfu-combat branch build: K<NN>-<slug>.
const K_RE = /^K(\d\d)-([a-z0-9]+(?:-[a-z0-9]+)*)$/;
const kStamp = (base, k) => {
  const [, nn, slug] = k.match(K_RE), id = 'K' + nn;
  return { id, build: base.build, version: `${base.version.split('+')[0]}+${id}`,
    name: `${id}: ${slug.split('-').map(w => w[0].toUpperCase() + w.slice(1)).join(' ')}` };
};

function stampFor(base, exps) {
  const ids = exps.map(e => 'X' + e.id), id = ids.join('+');
  return { id, build: base.build, version: `${base.version.split('+')[0]}+${ids.join('.')}`,
    name: `${exps.map(e => e.id).join('+')}: ${exps.map(e => e.title).join(' + ')}` };
}

function swapOnce(text, re, to, what) {
  if ((text.match(new RegExp(re.source, 'g')) || []).length !== 1) fail(`expected exactly one ${what} to restamp`);
  return text.replace(re, to);
}

// Returns {html, script, parts, stamp, warnings}. `script` is the text of the <script> element and `parts` maps its
// lines back to source files: [{file, line}] where `line` is the script line (1-based) the file starts on.
export async function build({ dev = false, exp = [], k = null } = {}) {
  const list = await experiments(), base = baseStamp();
  if (k && !K_RE.test(k)) fail(`--k wants K<NN>-<slug>, not ${k}`);
  if (k) exp = list.map(e => e.id);
  const find = id => list.find(e => e.id === id) || fail(`no open experiment ${id} in src/experiments.js`);
  // An entry's `with` lists experiments it is built on; they are turned on with it.
  const named = exp.map(find), on = list.filter(e => named.some(n => n === e || (n.with || []).includes(e.id)));
  for (const n of named) for (const id of n.with || []) find(id);
  for (const e of on) if (e.id.slice(0, 2) !== base.build)
    fail(`experiment ${e.id} is based on build ${e.id.slice(0, 2)}, but src/ is build ${base.build}`);
  const parts = jsParts(), warnings = checkFlags(parts, list);
  for (const name of [...fs.readdirSync(SRC).filter(f => /\.(html|css)$/.test(f)), ...jsOrder().order.map(n => `js/${n}.js`)]) {
    const size = fs.statSync(path.join(SRC, name)).size;
    if (size > BUDGET) warnings.push(`src/${name} is ${(size / 1024).toFixed(0)} KB, over the ${BUDGET / 1024} KB budget`);
  }
  parts.unshift({ file: 'src/experiments.js', code: `const EXP=Object.freeze({${list.map(e => `${e.flag}:${on.includes(e)}`).join(',')}});\n` });
  if (dev) parts.push({ file: 'tools/dbg.js', code: read(path.join(ROOT, 'tools', 'dbg.js')) });
  let js = parts.map(p => p.code).join('');
  try { vm.compileFunction("'use strict';" + js); } catch (e) { fail(`joined script does not parse: ${e.message}`); }

  let html = read(path.join(SRC, 'page.html'));
  html = html.replace(/^<!-- build:include (\S+) -->\n/gm, (_, f) => {
    const s = read(path.join(SRC, f));
    if (!s.endsWith('\n')) fail(`src/${f} must end with a newline`);
    return s;
  });
  if (html.split('<!-- build:js -->\n').length !== 2) fail('page.html needs exactly one <!-- build:js --> line');

  let stamp = base;
  if (on.length || k) {
    stamp = k ? kStamp(base, k) : stampFor(base, on);
    const q = s => s.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
    js = swapOnce(js, BUILD_RE, `const BUILD=Object.freeze({id:'${stamp.id}',build:'${stamp.build}',version:'${stamp.version}',name:'${q(stamp.name)}'});`, 'BUILD');
    js = swapOnce(js, /PROTOTYPE_FILE='[^']*'/, `PROTOTYPE_FILE='${k || (named.length === 1 ? expFile(named[0]).slice(0, -5) : stamp.id)}'`, 'PROTOTYPE_FILE');
    html = swapOnce(html, /<title>Frogxel3D — [^<]*<\/title>/, `<title>Frogxel3D — ${stamp.id} v${stamp.version}</title>`, '<title>');
    html = swapOnce(html, /<span id="buildTag">[^<]*<\/span>/, `<span id="buildTag">${stamp.id} v${stamp.version}</span>`, 'buildTag');
  }
  const marker = '<!-- build:js -->\n', at = html.indexOf(marker), open = html.lastIndexOf('<script>', at) + 8;
  html = html.slice(0, at) + js + html.slice(at + marker.length);
  const script = html.slice(open, html.indexOf('</script>', at + js.length));
  let line = html.slice(open, at).split('\n').length;
  for (const p of parts) { p.line = line; line += p.code.split('\n').length - 1; }
  return { html, script, parts: parts.map(p => ({ file: p.file, line: p.line })), stamp, warnings };
}

// Maps a line of the built <script> back to [file, line].
export function sourceAt(parts, scriptLine) {
  let at = null;
  for (const p of parts) if (p.line <= scriptLine) at = p;
  return at ? [at.file, scriptLine - at.line + 1] : ['<page>', scriptLine];
}

function check(out, file) {
  const want = read(file);
  if (out === want) return console.log(`build: byte-identical to ${rel(file)}`);
  const a = out.split('\n'), b = want.split('\n');
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  fail(`differs from ${rel(file)} at line ${i + 1}\n  built: ${(a[i] ?? '<eof>').slice(0, 160)}\n  file:  ${(b[i] ?? '<eof>').slice(0, 160)}`);
}

// Where a build goes when --out is not given.
export function defaultOut({ dev, exp, k }, list) {
  if (k) return path.join(dev ? DEV_DIR : path.join(ROOT, 'prototypes'), `${k}.html`);
  if (exp.length === 1) {
    const name = expFile(list.find(e => e.id === exp[0]));
    return path.join(dev ? DEV_DIR : path.join(ROOT, 'prototypes'), name);
  }
  if (exp.length) return path.join(DEV_DIR, `exp-${exp.join('+')}.html`);
  return path.join(DEV_DIR, 'build.html');
}

export function write(out, html, { force = false } = {}) {
  const r = rel(out);
  // Integration and K builds are never overwritten. An open experiment's own file is rewritten while it is built.
  if (/^prototypes\/(\d\d-integration|K\d\d-[a-z0-9-]+)\.html$/.test(r) && fs.existsSync(out) && !force)
    fail(`${r} exists; numbered builds are never overwritten (use --force only to restore one)`);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, html);
  console.log(`build: wrote ${r} (${(Buffer.byteLength(html) / 1024).toFixed(0)} KB)`);
}

function args(argv) {
  const o = { exp: [] };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--out') o.out = path.resolve(argv[++i]);
    else if (argv[i] === '--check') o.check = path.resolve(argv[++i]);
    else if (argv[i] === '--force') o.force = true;
    else if (argv[i] === '--dev') o.dev = true;
    else if (argv[i] === '--k') o.k = argv[++i];
    else if (argv[i] === '--exp') o.exp.push(...argv[++i].split(',').map(s => s.replace(/^X/i, '')));
    else fail(`unknown argument ${argv[i]}`);
  }
  if (o.dev && o.check) fail('--check compares a shared build; drop --dev');
  if (o.k && o.exp.length) fail('--k turns every open experiment on; drop --exp');
  if (o.dev && o.out && !rel(o.out).startsWith('prototypes/_dev/')) fail('--dev builds go to prototypes/_dev/ only');
  return o;
}

async function main() {
  const o = args(process.argv.slice(2)), b = await build(o);
  for (const w of b.warnings) console.warn('build: warning: ' + w);
  const out = o.out || defaultOut(o, await experiments());
  write(out, b.html, o);
  if (o.check) check(b.html, o.check);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href)
  main().catch(e => { console.error('build: ' + (e instanceof BuildError ? e.message : e.stack)); process.exit(1); });
