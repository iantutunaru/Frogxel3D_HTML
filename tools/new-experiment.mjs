// Starts an experiment on the current integration build.
//
//   node tools/new-experiment.mjs <slug> "<Title>" --tests "<what it tests>" [--flag camelName] [--owner Name]
//
// Takes the next free number for the build in src/ (X<build>.NN), then: adds the flag to src/experiments.js,
// writes a spec stub at Game Brief/Specs/X<build>.NN-<slug>.md, adds the Planned and Experiments rows to
// Game Brief/Build_Register.md, and builds prototypes/<build>-experiment-NN-<slug>.html. The code goes behind
// `if(EXP.<flag>)` tests in src/js; rebuild with `node tools/build.mjs --exp <build>.NN`.
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, read, baseStamp, experiments, expFile, build, write, BuildError } from './build.mjs';
import { REGISTER, appendRow, owner, parseArgs, save } from './register.mjs';

async function main() {
  const o = parseArgs(process.argv.slice(2), ['tests', 'flag', 'owner']);
  const [slug, title] = o._;
  if (!slug || !title || !o.tests)
    throw new BuildError('usage: node tools/new-experiment.mjs <slug> "<Title>" --tests "<what it tests>" [--flag camelName] [--owner Name]');
  const base = baseStamp();
  if (!/^I\d+$/.test(base.id)) throw new BuildError(`src/ is ${base.id}, not an integration build; experiments start from one`);
  const flag = o.flag || slug.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase());
  const who = o.owner || owner();

  // Next number: past every open flag, register row and built file for this build.
  const list = await experiments(), reg = read(REGISTER), b = base.build;
  const used = [
    ...list.filter(e => e.id.startsWith(b + '.')).map(e => +e.id.slice(3)),
    ...[...reg.matchAll(new RegExp(`\\bX${b}\\.(\\d\\d)\\b`, 'g'))].map(m => +m[1]),
    ...fs.readdirSync(path.join(ROOT, 'prototypes')).map(f => f.match(new RegExp(`^${b}-experiment-(\\d\\d)-`))).filter(Boolean).map(m => +m[1]),
  ];
  const nn = String(Math.max(0, ...used) + 1).padStart(2, '0'), id = `${b}.${nn}`, xid = `X${id}`;
  const entry = { id, flag, slug, title };
  if (list.some(e => e.flag === flag)) throw new BuildError(`flag ${flag} is already in src/experiments.js`);

  const version = `${base.version}+${xid}`, file = expFile(entry), spec = `${xid}-${slug}.md`;
  const specPath = path.join(ROOT, 'Game Brief', 'Specs', spec);
  if (fs.existsSync(specPath)) throw new BuildError(`Game Brief/Specs/${spec} exists`);

  // src/experiments.js: the entry goes before the closing `];`.
  const expPath = path.join(ROOT, 'src', 'experiments.js'), src = read(expPath);
  if (!/\n\];\n$/.test(src)) throw new BuildError('src/experiments.js must end with a line `];`');
  const q = s => s.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
  save(expPath, src.replace(/\];\n$/,
    `  {id: '${id}', flag: '${flag}', slug: '${slug}', title: '${q(title)}'},\n];\n`));

  fs.writeFileSync(specPath, `Status: draft

# ${xid} — ${title}

| Field | Value |
| --- | --- |
| File | \`prototypes/${file}\` |
| Owner | ${who} |
| Based on | ${base.id} |
| Version | \`${version}\` |
| Flag | \`EXP.${flag}\` in \`src/experiments.js\`; build with \`node tools/build.mjs --exp ${id}\` |
| Evidence | TODO |

## Question

- ${o.tests}

## Design

TODO

## Settling

Adopted when TODO. Adopting deletes the flag and its \`EXP.${flag}\` tests and keeps the code; rejecting deletes both.
`);

  let text = appendRow(reg, '| ID | Planned version | Class | Spec | Status |',
    `| ${xid} | \`${version}\` | Experiment | [${xid} — ${title}](Specs/${spec}) | draft |`);
  text = appendRow(text, '| ID | File | Owner | Based on | Tests | Status |',
    `| ${xid} | \`${file.slice(0, -5)}\` | ${who} | ${base.id} | ${o.tests} | Open |`);
  save(REGISTER, text);

  const out = await build({ exp: [id] });
  for (const w of out.warnings) console.warn('build: warning: ' + w);
  write(path.join(ROOT, 'prototypes', file), out.html);
  console.log(`new-experiment: ${xid} (EXP.${flag}); spec Game Brief/Specs/${spec}; register rows added`);
}

main().catch(e => { console.error('new-experiment: ' + (e instanceof BuildError ? e.message : e.stack)); process.exit(1); });
