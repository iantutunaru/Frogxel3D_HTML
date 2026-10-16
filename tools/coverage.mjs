// Coverage sweep: finds code that never runs. Builds with --dev, drives headless Chrome through every screen
// (main menu, settings categories and previews, tips, controls, key bindings, audio, character select, a match drawn in real
// time, pause, tally, stats, awards) and reports what V8's block coverage never executed, mapped to src/ lines.
//
//   node tools/coverage.mjs                 uncovered bytes per src/ file, and functions never called
//   node tools/coverage.mjs --file NAME     also every uncovered span of 120+ chars in src/js/NAME.js
//   node tools/coverage.mjs --min N         span length for --file (default 120)
//   node tools/coverage.mjs --exp ID        with that experiment's flag on
//
// "Never ran" is evidence, not proof: rare gameplay events (a throw, a counter, a crash) may not happen in the
// sweep. Use it to find dead branches (2D fallbacks, retired experiments), then confirm by reading the code.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import puppeteer from 'puppeteer-core';
import { build, write, sourceAt, DEV_DIR, BuildError } from './build.mjs';
import { CHROME } from './smoke.mjs';

const argv = process.argv.slice(2), exp = [];
let only = null, min = 120;
for (let i = 0; i < argv.length; i++) {
  if (argv[i] === '--exp') exp.push(...argv[++i].split(',').map(s => s.replace(/^X/i, '')));
  else if (argv[i] === '--file') only = argv[++i].replace(/\.js$/, '');
  else if (argv[i] === '--min') min = +argv[++i];
  else { console.error(`coverage: unknown argument ${argv[i]}`); process.exit(1); }
}
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function sweep(page, dbg) {
  const tryStep = async (name, code, wait = 400) => {
    try { await dbg(code); } catch (e) { console.log(`coverage: step "${name}" threw: ${e.message.split('\n')[0]}`); }
    await sleep(wait);
  };
  await sleep(1500);
  await tryStep('settings', `show('settings');bindSettings();updateSettingsUI()`);
  const cats = await dbg(`[...$$('#cats button')].map(b=>b.dataset.cat)`);
  for (const c of cats) await tryStep(`settings ${c}`, `$$('#cats button').find(b=>b.dataset.cat==='${c}').click();updateSettingsUI()`, 500);
  await tryStep('audio', `goMainMenu();openAudio('menu')`, 600);
  await tryStep('key bindings', `$('#audioPanel').classList.remove('open');openKeybinds('menu')`, 800);
  await tryStep('join', `goMainMenu();show('join')`, 600);
  await tryStep('tips', `toggleTips(true)`, 600);
  await tryStep('controls', `toggleControls(true)`, 600);
  await tryStep('join cards', `toggleControls(false);DBG.pads(2);joinPad(0);joinPad(1);toggleReady(joined[0])`, 1500);
  await tryStep('match', `leaveMatch('menu');DBG.start(2)`, 4000);
  await tryStep('play', `DBG.step(6)`, 3000);
  await tryStep('pause', `pauseMatch('keyboard')`, 800);
  await tryStep('resume', `resumeMatch()`, 2500);
  await tryStep('tally', `DBG.endRound(0)`, 1500);
  await tryStep('tally stats', `$('#tallyStats').click()`, 800);
  await tryStep('awards', `DBG.finish(0)`, 1500);
  await tryStep('awards stats', `$('#awStats').click()`, 800);
  await tryStep('menu', `leaveMatch('menu')`, 1000);
}

async function main() {
  if (!CHROME) throw new Error('Chrome not found; set CHROME_PATH');
  const b = await build({ dev: true, exp });
  const out = path.join(DEV_DIR, 'coverage.html');
  write(out, b.html);
  const browser = await puppeteer.launch({
    executablePath: CHROME, headless: true,
    args: ['--autoplay-policy=no-user-gesture-required', '--enable-unsafe-swiftshader', '--window-size=1280,720'],
    defaultViewport: { width: 1280, height: 720 },
  });
  try {
    const page = await browser.newPage();
    page.on('pageerror', e => console.log('coverage: uncaught: ' + e.message));
    page.on('dialog', d => d.dismiss());
    await page.coverage.startJSCoverage({ includeRawScriptCoverage: true, resetOnNavigation: false, useBlockCoverage: true });
    await page.goto(pathToFileURL(out).href, { waitUntil: 'load' });
    await page.waitForFunction(() => window.DBG, { timeout: 10000 });
    await sweep(page, code => page.evaluate(c => window.DBG(c), code));
    const cov = await page.coverage.stopJSCoverage();
    report(b, cov.find(e => e.text === b.script));
  } finally { await browser.close(); }
}

function report(b, entry) {
  if (!entry) throw new Error('no coverage for the game script');
  const text = b.script, hit = new Uint8Array(text.length).fill(1), dead = [];
  // V8 lists a function's whole range first, then nested blocks; later ranges override earlier ones.
  for (const fn of entry.rawScriptCoverage.functions) {
    for (const r of fn.ranges) hit.fill(r.count ? 1 : 0, r.startOffset, r.endOffset);
    if (fn.functionName && fn.ranges[0].count === 0) dead.push({ name: fn.functionName, at: fn.ranges[0].startOffset });
  }
  const lineStarts = [0];
  for (let i = 0; i < text.length; i++) if (text[i] === '\n') lineStarts.push(i + 1);
  const where = off => {
    let lo = 0, hi = lineStarts.length - 1;
    while (lo < hi) { const m = (lo + hi + 1) >> 1; if (lineStarts[m] <= off) lo = m; else hi = m - 1; }
    return sourceAt(b.parts, lo + 1);
  };
  const files = new Map();
  const add = (file, k, v) => { const f = files.get(file) || { size: 0, cold: 0, spans: [], dead: [] }; files.set(file, f); if (k) f[k] = typeof v === 'number' ? f[k] + v : (f[k].push(v), f[k]); return f; };
  for (const p of b.parts) add(p.file);
  for (let i = 0; i < text.length;) {
    let j = i;
    while (j < text.length && hit[j] === hit[i]) j++;
    const [file] = where(i), s = text.slice(i, j);
    add(file, 'size', j - i);
    if (!hit[i] && s.trim()) { add(file, 'cold', s.replace(/\s/g, '').length); add(file, 'spans', { at: i, s }); }
    i = j;
  }
  for (const d of dead) { const [file, line] = where(d.at); add(file, 'dead', `${d.name}:${line}`); }
  console.log('\ncold KB  of KB  file  (functions never called)');
  for (const [file, f] of [...files].filter(([file]) => file.startsWith('src/')).sort((a, b) => b[1].cold - a[1].cold)) {
    if (!f.cold) continue;
    console.log(`${(f.cold / 1024).toFixed(1).padStart(6)}  ${(f.size / 1024).toFixed(0).padStart(5)}  ${file}` +
      (f.dead.length ? `  (${f.dead.join(' ')})` : ''));
  }
  if (only) {
    const f = files.get(`src/js/${only}.js`);
    if (!f) throw new Error(`no src/js/${only}.js in the build`);
    console.log(`\nuncovered spans of ${min}+ chars in src/js/${only}.js:`);
    for (const sp of f.spans) if (sp.s.length >= min) {
      const [, line] = where(sp.at), flat = sp.s.replace(/\s+/g, ' ');
      console.log(`  ${line}: [${sp.s.length}] ${flat.slice(0, 110)}${flat.length > 110 ? ' …' : ''}`);
    }
  }
}

main().catch(e => { console.error('coverage: ' + (e instanceof BuildError ? e.message : e.stack)); process.exit(1); });
