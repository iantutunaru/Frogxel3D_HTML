// Cuts the next integration build from src/.
//
//   node tools/new-integration.mjs --class Feature --summary "<register summary>" [--era "CM · M1"] [--owner Name]
//
// Class is Pivot, Feature, Tune or Fix (see the version rules in Game Brief/Build_Register.md). Restamps src/
// (BUILD in core.js, <title> and pause-menu tag in page.html, PROTOTYPE_FILE in match.js) as I<NN> with the bumped
// version, builds prototypes/NN-integration.html and adds the Integration builds row. Open experiments must be
// settled first: their flags would be off in the build and they cannot be built on the new number.
// Settling the experiments' register statuses (Adopted → I<NN>) stays a hand edit.
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, read, baseStamp, experiments, build, write, BuildError } from './build.mjs';
import { REGISTER, appendRow, lastRow, edit, owner, today, parseArgs, save } from './register.mjs';

async function main() {
  const o = parseArgs(process.argv.slice(2), ['class', 'summary', 'era', 'owner']);
  const cls = o.class, classes = ['Pivot', 'Feature', 'Tune', 'Fix'];
  if (!classes.includes(cls) || !o.summary)
    throw new BuildError('usage: node tools/new-integration.mjs --class Pivot|Feature|Tune|Fix --summary "<text>" [--era "CM · M1"] [--owner Name]');
  const open = await experiments();
  if (open.length) throw new BuildError(`settle the open experiments first: ${open.map(e => 'X' + e.id).join(', ')}`);

  const nums = fs.readdirSync(path.join(ROOT, 'prototypes')).map(f => f.match(/^(\d\d)-integration\.html$/)).filter(Boolean).map(m => +m[1]);
  const nn = String(Math.max(...nums) + 1).padStart(2, '0'), id = `I${nn}`;
  const base = baseStamp(), [, feature, fix] = base.version.split('+')[0].split('.').map(Number);
  const version = cls === 'Pivot' || cls === 'Feature' ? `0.${feature + 1}.0` : `0.${feature}.${fix + 1}`;
  const reg = read(REGISTER), header = '| ID | Version | Class | Date | Owner | Era | Summary |';
  if (new RegExp(`^\\| ${id} \\|`, 'm').test(reg)) throw new BuildError(`the register already has ${id}`);

  const src = f => path.join(ROOT, 'src', f);
  edit(src('js/core.js'), /const BUILD=Object\.freeze\(\{[^}]*\}\);/,
    `const BUILD=Object.freeze({id:'${id}',build:'${nn}',version:'${version}',name:'${nn}: Integration'});`);
  edit(src('page.html'), /<title>Frogxel3D — [^<]*<\/title>/, `<title>Frogxel3D — ${id} v${version}</title>`);
  edit(src('page.html'), /<span id="buildTag">[^<]*<\/span>/, `<span id="buildTag">${id} v${version}</span>`);
  edit(src('js/match.js'), /PROTOTYPE_FILE='[^']*'/, `PROTOTYPE_FILE='${nn}-integration'`);

  const out = await build();
  write(path.join(ROOT, 'prototypes', `${nn}-integration.html`), out.html);
  const era = o.era || lastRow(reg, header)[5];
  save(REGISTER, appendRow(reg, header, `| ${id} | ${version} | ${cls} | ${today()} | ${o.owner || owner()} | ${era} | ${o.summary} |`));
  console.log(`new-integration: ${id} v${version} (${cls}); src/ restamped; register row added`);
  console.log('new-integration: now run node tools/smoke.mjs, and mark the settled experiments "Adopted → ' + id + '" by hand');
}

main().catch(e => { console.error('new-integration: ' + (e instanceof BuildError ? e.message : e.stack)); process.exit(1); });
