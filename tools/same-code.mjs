// Checks that src/ builds to the same program as at a git ref: for comment, wrapping and file-split passes.
//
//   node tools/same-code.mjs          compares the working tree with HEAD
//   node tools/same-code.mjs REF      compares it with REF
//   node tools/same-code.mjs --file src/js/x.js [...]   compares just those files with HEAD, each on its own
//
// Same program means: the script's syntax tree is identical (so changed comments, whitespace and line breaks pass, but
// a line break that changes automatic semicolon insertion does not); the CSS is identical once comments are dropped
// and whitespace is collapsed (and dropped next to { } ;); the markup is identical once HTML comments are dropped and
// whitespace is collapsed. Whitespace between tags in template text is ignored where the second tag is block-level,
// table or SVG markup (see BLOCK_GAP). Uses the shared build (no --dev, no experiments).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import * as espree from 'espree';
import { build, sourceAt, ROOT, BuildError } from './build.mjs';

const argv = process.argv.slice(2), fileMode = argv[0] === '--file';
const ref = fileMode ? 'HEAD' : argv[0] || 'HEAD';

async function buildAt(rev) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'same-code-'));
  execSync(`git archive ${rev} src tools/build.mjs | tar -x -C "${dir.replace(/\\/g, '/')}"`, { cwd: ROOT, stdio: ['ignore', 'ignore', 'inherit'], shell: 'bash' });
  try { return await (await import(pathToFileURL(path.join(dir, 'tools', 'build.mjs')).href)).build({}); }
  finally { fs.rmSync(dir, { recursive: true, force: true }); }
}

function split(html) {
  const s0 = html.indexOf('<style>'), s1 = html.indexOf('</style>', s0);
  const j0 = html.lastIndexOf('<script>'), j1 = html.indexOf('</script>', j0);
  return { css: normCss(html.slice(s0 + 7, s1)), markup: normHtml(html.slice(0, s0) + html.slice(s1, j0) + html.slice(j1)) };
}

const STRIP = new Set(['range', 'loc', 'start', 'end']);
const tree = code => espree.parse(code, { ecmaVersion: 'latest', sourceType: 'script', range: true, loc: true });
// Template text may break between tags where the second is block-level, table or SVG markup (as tools/reflow.mjs does).
const BLOCK_GAP = /(>)\s+(?=<\/?(table|thead|tbody|tr|th|td|h[1-6]|div|p|ul|ol|li|section|svg|g|defs|path|circle|rect|ellipse|polygon|polyline|line|text|tspan)[\s>/])/g;
const shape = node => JSON.stringify(node, (k, v) => (STRIP.has(k) ? undefined
  : (k === 'raw' || k === 'cooked') && typeof v === 'string' ? v.replace(BLOCK_GAP, '$1') : v));

function firstDiff(a, b) {
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  return i;
}

const normCss = s => s.replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/\s+/g, ' ').replace(/ ?([{};]) ?/g, '$1').trim();
const normHtml = s => s.replace(/<!--[\s\S]*?-->/g, ' ').replace(/\s+/g, ' ').trim();

// Each src/js file parses on its own, so a single file can be checked while other files are mid-edit.
function checkFiles(files) {
  let ok = true;
  for (const f of files) {
    const rel = f.replace(/\\/g, '/'), now = fs.readFileSync(path.join(ROOT, rel), 'utf8').replace(/\r\n/g, '\n');
    const was = execSync(`git show ${ref}:${rel}`, { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 26 }).replace(/\r\n/g, '\n');
    const same = rel.endsWith('.js') ? shape(tree(was).body) === shape(tree(now).body)
      : rel.endsWith('.css') ? normCss(was) === normCss(now) : normHtml(was) === normHtml(now);
    console.log(`same-code: ${same ? 'same' : 'DIFFERS'}  ${rel}`);
    ok &&= same;
  }
  process.exit(ok ? 0 : 1);
}

async function main() {
  if (fileMode) return checkFiles(argv.slice(1));
  const [was, now] = [await buildAt(ref), await build({})];
  let ok = true;
  // The script is one IIFE; compare its statements one by one to say where it differs.
  const body = t => t.body[0]?.expression?.callee?.body?.body ?? t.body;
  const A = body(tree(was.script)), B = body(tree(now.script));
  const n = Math.min(A.length, B.length);
  let i = 0;
  while (i < n && shape(A[i]) === shape(B[i])) i++;
  if (i < n || A.length !== B.length) {
    ok = false;
    const at = B[i] || B[B.length - 1], [file, line] = sourceAt(now.parts, at.loc.start.line);
    console.log(`same-code: script differs from ${ref} at statement ${i + 1} (${A.length} vs ${B.length}), ${file}:${line}`);
  }
  const [a, b] = [split(was.html), split(now.html)];
  for (const k of ['css', 'markup']) if (a[k] !== b[k]) {
    ok = false;
    const d = firstDiff(a[k], b[k]);
    console.log(`same-code: ${k} differs from ${ref}:\n  was: …${a[k].slice(Math.max(0, d - 60), d + 80)}\n  now: …${b[k].slice(Math.max(0, d - 60), d + 80)}`);
  }
  console.log(ok ? `same-code: same program as ${ref} (${B.length} statements)` : 'same-code: FAILED');
  process.exit(ok ? 0 : 1);
}

main().catch(e => { console.error('same-code: ' + (e instanceof BuildError ? e.message : e.stack)); process.exit(1); });
