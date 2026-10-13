// Joins src/ into one self-contained prototype HTML file.
//
//   node tools/build.mjs                    writes prototypes/_dev/build.html
//   node tools/build.mjs --out FILE         writes FILE instead
//   node tools/build.mjs --check FILE       also fails unless the output is byte-identical to FILE
//   node tools/build.mjs --force            allows overwriting an existing numbered prototype
//
// src/page.html is the page. A line `<!-- build:include NAME -->` is replaced by src/NAME, and the line
// `<!-- build:js -->` by the files in JS_ORDER, joined in that order (inside the IIFE that page.html opens).
// Sources are read with CRLF normalised to LF, and the output is written with LF, as git stores it.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(ROOT, 'src');

// Run order. Every file in src/js must be listed exactly once.
const JS_ORDER = [
  'core', 'join', 'menus', 'settings', 'guard', 'previews-defence', 'previews-moves', 'previews-combat',
  'arena', 'players', 'push', 'combat', 'grapple', 'feedback', 'movement', 'traffic', 'match', 'log',
  'draw2d-town', 'draw2d-road', 'avatar2d', 'player2d', 'remains', 'audio', 'fx', 'hud', 'main',
  'bootcamp', 'bootcamp-world', 'bootcamp-play', 'gl', 'skins', 'world3d', 'town3d', 'critters3d',
  'vehicles3d', 'effects3d', 'civic3d', 'render3d', 'views3d', 'init',
];

function fail(msg) {
  console.error('build: ' + msg);
  process.exit(1);
}

function args() {
  const a = process.argv.slice(2), o = { out: path.join(ROOT, 'prototypes', '_dev', 'build.html') };
  for (let i = 0; i < a.length; i++) {
    if (a[i] === '--out') o.out = path.resolve(a[++i]);
    else if (a[i] === '--check') o.check = path.resolve(a[++i]);
    else if (a[i] === '--force') o.force = true;
    else fail(`unknown argument ${a[i]}`);
  }
  return o;
}

const read = f => fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n');

function jsFiles() {
  const dir = path.join(SRC, 'js'), have = fs.readdirSync(dir).filter(f => f.endsWith('.js')).map(f => f.slice(0, -3));
  const extra = have.filter(f => !JS_ORDER.includes(f)), missing = JS_ORDER.filter(f => !have.includes(f));
  if (extra.length) fail(`src/js files missing from JS_ORDER: ${extra.join(', ')}`);
  if (missing.length) fail(`JS_ORDER names missing files: ${missing.join(', ')}`);
  return JS_ORDER.map(name => {
    const code = read(path.join(dir, name + '.js'));
    if (!code.endsWith('\n')) fail(`src/js/${name}.js must end with a newline`);
    // Each file holds whole top-level statements, so it must parse on its own.
    try { vm.compileFunction(code); } catch (e) { fail(`src/js/${name}.js does not parse alone: ${e.message}`); }
    return code;
  });
}

function build() {
  const js = jsFiles().join('');
  try { vm.compileFunction("'use strict';" + js); } catch (e) { fail(`joined script does not parse: ${e.message}`); }
  let html = read(path.join(SRC, 'page.html'));
  html = html.replace(/^<!-- build:include (\S+) -->\n/gm, (_, f) => {
    const s = read(path.join(SRC, f));
    if (!s.endsWith('\n')) fail(`src/${f} must end with a newline`);
    return s;
  });
  if (html.split('<!-- build:js -->\n').length !== 2) fail('page.html needs exactly one <!-- build:js --> line');
  return html.replace('<!-- build:js -->\n', () => js);
}

function check(out, file) {
  const want = read(file);
  if (out === want) return console.log(`build: byte-identical to ${path.relative(ROOT, file)}`);
  const a = out.split('\n'), b = want.split('\n');
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  fail(`differs from ${path.relative(ROOT, file)} at line ${i + 1}\n  built: ${(a[i] ?? '<eof>').slice(0, 160)}\n  file:  ${(b[i] ?? '<eof>').slice(0, 160)}`);
}

const o = args(), out = build();
const rel = path.relative(ROOT, o.out);
if (/^prototypes[\\/]\d\d-[^\\/]+\.html$/.test(rel) && fs.existsSync(o.out) && !o.force)
  fail(`${rel} exists; numbered builds are never overwritten (use --force only to restore one)`);
fs.mkdirSync(path.dirname(o.out), { recursive: true });
fs.writeFileSync(o.out, out);
console.log(`build: wrote ${rel} (${(Buffer.byteLength(out) / 1024).toFixed(0)} KB)`);
if (o.check) check(out, o.check);
