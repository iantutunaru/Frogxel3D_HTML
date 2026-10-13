// Lints the built script (as one strict IIFE, the way the browser runs it) and reports src/ file:line.
//
//   node tools/lint.mjs            lints the --dev build (game code plus tools/dbg.js)
//   node tools/lint.mjs --exp ID   lints with that experiment's flag on
//
// The rules catch what joining files can break: undefined names, the same name declared twice, unreachable code.
import { Linter } from 'eslint';
import globals from 'globals';
import { build, sourceAt, BuildError } from './build.mjs';

const RULES = { 'no-undef': 'error', 'no-redeclare': 'error', 'no-unreachable': 'error' };

async function main() {
  const argv = process.argv.slice(2), exp = [];
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--exp') exp.push(...argv[++i].split(',').map(s => s.replace(/^X/i, '')));
    else throw new BuildError(`unknown argument ${argv[i]}`);
  }
  const b = await build({ dev: true, exp });
  const messages = new Linter().verify(b.script, {
    languageOptions: { ecmaVersion: 'latest', sourceType: 'script', globals: { ...globals.browser } },
    rules: RULES,
  });
  for (const m of messages) {
    const [file, line] = sourceAt(b.parts, m.line);
    console.log(`${file}:${line}:${m.column}  ${m.ruleId || 'parse'}  ${m.message}`);
  }
  console.log(`lint: ${messages.length ? messages.length + ' problem(s)' : 'clean'}`);
  if (messages.length) process.exit(1);
}

main().catch(e => { console.error('lint: ' + (e instanceof BuildError ? e.message : e.stack)); process.exit(1); });
