// Breaks long source lines without changing the program (check with tools/same-code.mjs afterwards).
//
//   node tools/reflow.mjs [--over N] [--width W] [FILE...]    default: every src/ file, lines over 300 to at most 160
//   node tools/reflow.mjs --list [--over N]                   only lists the lines over N
//
// JS lines break only between tokens, after ; } , or { (never inside a string, template text or regex, and never
// where a line break would change automatic semicolon insertion). CSS lines break after ; or }. HTML lines break
// only at a space outside tags' attribute values. Continuation lines get the line's indent plus one space. A line
// with no break point before the width (a long string) stays as it is and is reported.
import fs from 'node:fs';
import path from 'node:path';
import * as espree from 'espree';
import { ROOT, rel } from './build.mjs';

const argv = process.argv.slice(2);
let over = 300, width = 160, list = false;
const files = [];
for (let i = 0; i < argv.length; i++) {
  if (argv[i] === '--over') over = +argv[++i];
  else if (argv[i] === '--width') width = +argv[++i];
  else if (argv[i] === '--list') list = true;
  else files.push(path.resolve(argv[i]));
}
if (!files.length) {
  const src = path.join(ROOT, 'src');
  for (const f of fs.readdirSync(src)) if (/\.(html|css)$/.test(f)) files.push(path.join(src, f));
  for (const f of fs.readdirSync(path.join(src, 'js'))) if (f.endsWith('.js')) files.push(path.join(src, 'js', f));
}

// Offsets (within the file) after which a line break is allowed.
// Inside template text (HTML or SVG built for innerHTML), also between two tags when the second is block-level, table
// or SVG markup, where whitespace has no effect on what is shown. same-code ignores whitespace in the same places.
const BLOCK_TAG = /^<\/?(table|thead|tbody|tr|th|td|h[1-6]|div|p|ul|ol|li|section|svg|g|defs|path|circle|rect|ellipse|polygon|polyline|line|text|tspan)\b/;
function jsBreaks(text) {
  const ok = new Set();
  for (const t of espree.tokenize(text, { ecmaVersion: 'latest', range: true })) {
    if (t.type === 'Punctuator' && [';', '}', ',', '{'].includes(t.value)) ok.add(t.range[1]);
    if (t.type === 'Template')
      for (let i = t.value.indexOf('><'); i >= 0; i = t.value.indexOf('><', i + 1))
        if (BLOCK_TAG.test(t.value.slice(i + 1, i + 12))) ok.add(t.range[0] + i + 1);
  }
  return ok;
}
function cssBreaks(text) {
  const ok = new Set();
  let q = null, comment = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (comment) { if (c === '*' && text[i + 1] === '/') { comment = false; i++; } continue; }
    if (q) { if (c === q && text[i - 1] !== '\\') q = null; continue; }
    if (c === '/' && text[i + 1] === '*') { comment = true; i++; continue; }
    if (c === '"' || c === "'") q = c;
    else if (c === ';' || c === '}') ok.add(i + 1);
  }
  return ok;
}
// HTML: a space outside any quoted attribute value; the space itself is replaced by the line break.
function htmlBreaks(text) {
  const ok = new Set();
  let tag = false, q = null, raw = null;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (raw) { if (text.startsWith(raw, i)) raw = null; else continue; }
    if (q) { if (c === q) q = null; continue; }
    if (tag && (c === '"' || c === "'")) { q = c; continue; }
    if (c === '<') {
      tag = true;
      const m = /^<(script|style|pre|textarea)\b/i.exec(text.slice(i, i + 10));
      if (m) { raw = '</' + m[1]; i = text.indexOf('>', i); tag = false; }
    }
    else if (c === '>') tag = false;
    else if (c === ' ') ok.add(-(i + 1));               // negative: replace the space at i
  }
  return ok;
}

let changed = 0, kept = [];
for (const file of files) {
  const text = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n'), name = rel(file);
  const lines = text.split('\n'), long = lines.map((l, i) => [l, i]).filter(([l]) => l.length > over);
  if (!long.length) continue;
  if (list) { for (const [l, i] of long) console.log(`${name}:${i + 1}  ${l.length}`); continue; }
  const kind = file.endsWith('.js') ? 'js' : file.endsWith('.css') ? 'css' : 'html';
  const ok = kind === 'js' ? jsBreaks(text) : kind === 'css' ? cssBreaks(text) : htmlBreaks(text);
  let out = '', at = 0;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i], start = at;
    at += line.length + 1;
    if (line.length <= over) { out += line + '\n'; continue; }
    const indent = line.match(/^\s*/)[0] + ' ';
    let rest = 0, pieces = [];
    while (line.length - rest > width) {
      // The last allowed break before the width; a piece shorter than a quarter of it is not worth a line.
      let cut = -1, drop = 0;
      const lim = rest + (pieces.length ? width - indent.length : width);
      for (let p = lim; p > rest + width / 4; p--) {
        if (ok.has(start + p)) { cut = p; break; }
        if (ok.has(-(start + p + 1))) { cut = p; drop = 1; break; }
      }
      if (cut < 0) for (let p = lim + 1; p < line.length; p++) {   // none in reach: take the next one
        if (ok.has(start + p)) { cut = p; break; }
        if (ok.has(-(start + p + 1))) { cut = p; drop = 1; break; }
      }
      if (cut < 0) break;
      pieces.push(line.slice(rest, cut));
      rest = cut + drop;
      while (line[rest] === ' ' && kind !== 'js') rest++;
    }
    pieces.push(line.slice(rest));
    pieces = pieces.filter(p => p.trim());
    if (pieces.length > 1) changed++;
    if (pieces.some(p => p.length > over)) kept.push(`${name}:${i + 1}`);
    out += pieces.map((p, k) => (k ? indent + p.trimStart() : p)).join('\n') + '\n';
  }
  out = out.slice(0, -1);
  if (out !== text) fs.writeFileSync(file, out);
}
if (!list) {
  console.log(`reflow: broke ${changed} line(s)`);
  if (kept.length) console.log(`reflow: still over ${over} (no break point): ${kept.join(' ')}`);
}
