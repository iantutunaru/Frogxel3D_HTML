// Captures the landing page's thumbnails: opens each milestone build in headless Chrome at 1280x720, waits for it
// to draw, optionally presses keys to reach a play screen, and writes site/thumbs/<id>.jpg (640x360, JPEG).
//
//   node tools/thumbs.mjs            # every build in BUILDS
//   node tools/thumbs.mjs I15 K08    # only these
//
// K08 lives on the kungfu-combat branch; it is read with `git show` into a temp file.

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import puppeteer from 'puppeteer-core';

const CHROME = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  '/usr/bin/google-chrome',
].find(p => p && fs.existsSync(p));

// keys: pressed in order after the first wait, each followed by `gap` ms; {hold, ms} holds a key; {click}
// clicks the first button whose text starts with it. after: ms to wait
// once the keys are done (countdown, first seconds of play).
const OLD = ['KeyF', 'Slash', { click: 'Start' }];               // 2D builds: claim two slots, click Start
const NEW = ['Enter', 'KeyF', 'Slash', 'KeyF', 'Slash', { hold: 'Enter', ms: 3500 }]; // Play, join, ready, hold start
export const BUILDS = [
  { id: 'I03', file: 'prototypes/03-integration.html', keys: OLD, after: 2500 },
  { id: 'I15', file: 'prototypes/15-integration.html', keys: OLD, after: 2500 },
  { id: 'I34', file: 'prototypes/34-integration.html', keys: OLD, after: 4500 },
  { id: 'I39', file: 'prototypes/39-integration.html', keys: NEW, after: 5000 },
  { id: 'I40', file: 'prototypes/40-integration.html', keys: NEW, after: 5000 }, // shows its 3D bootcamp lobby
  { id: 'I42', file: 'prototypes/42-integration.html' },          // the title screen: the page's hero
  { id: 'K08', branch: 'kungfu-combat', file: 'prototypes/K08-duel-play.html', keys: NEW, after: 5000 },
];

const OUT = 'site/thumbs';
const only = process.argv.slice(2);
if (!CHROME) throw new Error('Chrome not found; set CHROME_PATH');
fs.mkdirSync(OUT, { recursive: true });

const browser = await puppeteer.launch({
  executablePath: CHROME, headless: true,
  args: ['--autoplay-policy=no-user-gesture-required', '--enable-unsafe-swiftshader', '--window-size=1280,720'],
});
try {
  for (const b of BUILDS.filter(b => !only.length || only.includes(b.id))) {
    let file = b.file;
    if (b.branch) {
      file = path.join(os.tmpdir(), `thumbs-${b.id}.html`);
      fs.writeFileSync(file, execFileSync('git', ['show', `${b.branch}:${b.file}`], { maxBuffer: 1 << 26 }));
    }
    const page = await browser.newPage();
    await page.setViewport({ width: 1280, height: 720 });
    await page.goto(pathToFileURL(path.resolve(file)).href, { waitUntil: 'load' });
    await new Promise(r => setTimeout(r, b.wait ?? 2500));
    for (const k of b.keys ?? []) {
      if (typeof k === 'string') await page.keyboard.press(k);
      else if (k.click) await page.evaluate(s => [...document.querySelectorAll('button')].find(e => e.innerText.trim().startsWith(s))?.click(), k.click);
      else { await page.keyboard.down(k.hold); await new Promise(r => setTimeout(r, k.ms)); await page.keyboard.up(k.hold); }
      await new Promise(r => setTimeout(r, b.gap ?? 600));
    }
    await new Promise(r => setTimeout(r, b.after ?? 0));
    const shot = path.join(OUT, `${b.id}.jpg`);
    const buf = await page.screenshot({ type: 'jpeg', quality: 82 });
    // Downscale to 640x360 in the page itself, so no image library is needed.
    const small = await page.evaluate(async (b64) => {
      const img = new Image(); img.src = 'data:image/jpeg;base64,' + b64; await img.decode();
      const c = document.createElement('canvas'); c.width = 640; c.height = 360;
      c.getContext('2d').drawImage(img, 0, 0, 640, 360);
      return c.toDataURL('image/jpeg', 0.82).split(',')[1];
    }, Buffer.from(buf).toString('base64'));
    fs.writeFileSync(shot, Buffer.from(small, 'base64'));
    console.log(`thumbs: ${shot} (${Math.round(fs.statSync(shot).size / 1024)} KB)`);
    await page.close();
  }
} finally {
  await browser.close();
}
