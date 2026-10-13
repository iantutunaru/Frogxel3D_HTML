// Helpers the recipe scripts share for Game Brief/Build_Register.md and src/ stamps.
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { ROOT, read, BuildError } from './build.mjs';

export const REGISTER = path.join(ROOT, 'Game Brief', 'Build_Register.md');

// Appends a row to the table whose header line starts with `header`.
export function appendRow(text, header, row) {
  const lines = text.split('\n'), h = lines.findIndex(l => l.startsWith(header));
  if (h < 0) throw new BuildError(`Build_Register.md: no table headed "${header}"`);
  let end = h + 2;
  while (end < lines.length && lines[end].startsWith('|')) end++;
  lines.splice(end, 0, row);
  return lines.join('\n');
}

// Last row of the table headed `header`, split into cells.
export function lastRow(text, header) {
  const lines = text.split('\n');
  let i = lines.findIndex(l => l.startsWith(header)) + 2;
  while (i + 1 < lines.length && lines[i + 1].startsWith('|')) i++;
  return lines[i].split('|').slice(1, -1).map(s => s.trim());
}

// Writes text (LF) to a file, keeping CRLF if the file on disk uses it.
export function save(file, text) {
  const crlf = fs.existsSync(file) && fs.readFileSync(file, 'utf8').includes('\r\n');
  fs.writeFileSync(file, crlf ? text.replace(/\n/g, '\r\n') : text);
}

// Rewrites a file in place, failing unless `re` matches exactly once.
export function edit(file, re, to) {
  const text = read(file), n = (text.match(new RegExp(re.source, 'g')) || []).length;
  if (n !== 1) throw new BuildError(`${path.relative(ROOT, file)}: expected one match of ${re}, found ${n}`);
  save(file, text.replace(re, to));
}

export function owner() {
  try { return execSync('git config user.name', { cwd: ROOT }).toString().trim().split(/\s+/)[0]; } catch { return 'TBD'; }
}

export const today = () => new Date().toISOString().slice(0, 10);

// Parses `--key value` options and positional arguments.
export function parseArgs(argv, known) {
  const o = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    if (!argv[i].startsWith('--')) { o._.push(argv[i]); continue; }
    const k = argv[i].slice(2);
    if (!known.includes(k)) throw new BuildError(`unknown option --${k}`);
    o[k] = argv[++i];
  }
  return o;
}
