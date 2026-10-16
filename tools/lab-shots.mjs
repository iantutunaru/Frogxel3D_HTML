// Anim Lab screenshots (kungfu-combat): builds with --dev, opens the Lab in headless Chrome at 1280×720 and saves
// PNGs of clips at their key frames (mid-startup, the first active frame, mid-recovery from ANIM_MOVES or animGuess)
// into prototypes/_dev/lab-shots/: the row from the side at each key frame, then at the active frame the row from the
// front and through the play camera, and each critter close up from the side.
//
//   node tools/lab-shots.mjs                          left_jab, right_hook, roundhouse_kick
//   node tools/lab-shots.mjs fighting_idle stomp      those clips
//   node tools/lab-shots.mjs --mode limb --straight   retarget mode and straight limbs, for comparison
//   node tools/lab-shots.mjs --k                      with every open experiment on, as a K build
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import puppeteer from 'puppeteer-core';
import { build, write, DEV_DIR } from './build.mjs';
import { CHROME } from './smoke.mjs';

const SLOTS = ['skeleton', 'rat', 'cat', 'frog', 'penguin'];

async function main() {
  const argv = process.argv.slice(2), clips = [], o = {};
  let k = false;
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--mode') o.mode = argv[++i];
    else if (argv[i] === '--straight') o.straight = true;
    else if (argv[i] === '--k') k = true;
    else clips.push(argv[i]);
  }
  if (!clips.length) clips.push('left_jab', 'right_hook', 'roundhouse_kick');
  const b = await build({ dev: true, k: k ? 'K00-lab-shots' : null }), file = path.join(DEV_DIR, 'lab-shots.html'), out = path.join(DEV_DIR, 'lab-shots');
  write(file, b.html);
  fs.mkdirSync(out, { recursive: true });
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ['--enable-unsafe-swiftshader', '--window-size=1280,720'],
    defaultViewport: { width: 1280, height: 720 } });
  const page = await browser.newPage(), errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(pathToFileURL(file).href + '#lab', { waitUntil: 'load' });
  await page.waitForFunction(() => window.DBG, { timeout: 10000 });
  const view = await page.$('.lab-view'), tag = (o.mode || 'zone') + (o.straight ? '-straight' : '');
  const shot = async (name, clip, f, extra) => {
    await page.evaluate((c, f, x) => window.DBG.lab(c, f, x), clip, f, { ...o, ...extra });
    await view.screenshot({ path: path.join(out, `${clip}-${tag}-${name}.png`) });
  };
  for (const clip of clips) {
    const m = await page.evaluate(c => window.DBG.lab(c, 0).move, clip);
    const keys = { startup: Math.floor(m.s / 2), active: m.s, recovery: m.s + m.a + Math.floor(m.r / 2) };
    for (const [n, f] of Object.entries(keys)) await shot(`side-${n}-f${f}`, clip, f, { cam: 'side' });
    await shot(`front-active-f${m.s}`, clip, m.s, { cam: 'front' });
    await shot(`play-active-f${m.s}`, clip, m.s, { cam: 'play' });
    for (let i = 1; i < SLOTS.length; i++) await shot(`${SLOTS[i]}-active-f${m.s}`, clip, m.s, { cam: 'side', focus: i });
    console.log(`lab-shots: ${clip} startup ${m.s}, active ${m.a}, recovery ${m.r}, limb ${m.limb}`);
  }
  await browser.close();
  if (errors.length) { console.log('lab-shots: page errors:\n  ' + errors.join('\n  ')); process.exit(1); }
  console.log(`lab-shots: wrote ${path.relative(process.cwd(), out)}`);
}

main().catch(e => { console.error(e); process.exit(1); });
