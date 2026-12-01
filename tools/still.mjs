// Captures the README's gameplay picture (docs/media/i42-match.jpg): opens I42 in headless Chrome at 1280x720,
// joins two keyboard players, starts a match and plays a short scripted exchange in the zone, keeping a frame
// every 250 ms in the temp folder (frogxel-still/fNN.jpg). The traffic differs from run to run, so look at the
// frames and name the one to keep; tools/thumbs-encode.py (Python with Pillow) writes it as a progressive JPEG
// at quality 80.
//
//   node tools/still.mjs            # capture 60 frames, keep none
//   node tools/still.mjs 56         # capture, then keep frame 56
//   node tools/still.mjs --raw 56   # keep frame 56 of the last capture
//
// The picture in the repo is frame 56 of the capture of 2026-12-01: P2 holds the zone, P1 stands between two taxis.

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

const FILE = 'prototypes/42-integration.html';
const OUT = 'docs/media/i42-match';   // thumbs-encode.py adds .jpg
const RAW = path.join(os.tmpdir(), 'frogxel-still');
const STEP = 250, LENGTH = 15000;
// [ms after the hold on Enter ends, 'down' | 'up' | 'press', key code]. The countdown ends at about 3400 ms.
// Both players walk to the zone (P1 from the north pavement, P2 from the south), then trade strikes and a push.
const PLAN = [
  [3500, 'down', 'KeyS'], [3500, 'down', 'KeyD'], [3500, 'down', 'ArrowUp'], [3500, 'down', 'ArrowLeft'],
  [4300, 'up', 'KeyD'], [4500, 'up', 'ArrowLeft'], [5150, 'up', 'KeyS'], [5300, 'up', 'ArrowUp'],
  [5500, 'down', 'KeyD'], [5700, 'up', 'KeyD'],
  [5900, 'press', 'KeyG'], [6400, 'press', 'Period'], [6900, 'press', 'KeyG'], [7400, 'press', 'KeyT'],
  [8000, 'press', 'Period'], [8600, 'press', 'KeyF'], [9300, 'press', 'KeyG'], [10000, 'press', 'Semicolon'],
  [10800, 'press', 'KeyR'], [11600, 'press', 'KeyG'], [12400, 'press', 'Slash'], [13200, 'press', 'KeyT'],
];

const args = process.argv.slice(2);
const fromRaw = args.includes('--raw');
const keep = args.find(a => /^\d+$/.test(a));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const frame = n => path.join(RAW, `f${String(n).padStart(2, '0')}.jpg`);

if (!fromRaw) {
  if (!CHROME) throw new Error('Chrome not found; set CHROME_PATH');
  fs.rmSync(RAW, { recursive: true, force: true });
  fs.mkdirSync(RAW, { recursive: true });
  const browser = await puppeteer.launch({
    executablePath: CHROME, headless: true,
    args: ['--autoplay-policy=no-user-gesture-required', '--enable-unsafe-swiftshader', '--window-size=1280,720'],
  });
  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1280, height: 720 });
    await page.goto(pathToFileURL(path.resolve(FILE)).href, { waitUntil: 'load' });
    await sleep(2500);
    // Play, both join, both ready, then hold Enter to start (as NEW in tools/thumbs.mjs)
    for (const k of ['Enter', 'KeyF', 'Slash', 'KeyF', 'Slash']) { await page.keyboard.press(k); await sleep(600); }
    await page.keyboard.down('Enter'); await sleep(3500); await page.keyboard.up('Enter');
    const t0 = Date.now(), plan = [...PLAN];
    let n = 0;
    while (Date.now() - t0 < LENGTH) {
      const t = Date.now() - t0;
      while (plan.length && plan[0][0] <= t) {
        const [, what, key] = plan.shift();
        if (what === 'press') await page.keyboard.press(key); else await page.keyboard[what](key);
      }
      if (t >= n * STEP) fs.writeFileSync(frame(n++), await page.screenshot({ type: 'jpeg', quality: 92 }));
      await sleep(20);
    }
    console.log(`${n} frames in ${RAW}`);
  } finally {
    await browser.close();
  }
}

if (keep !== undefined) {
  if (!fs.existsSync(frame(keep))) throw new Error(`no frame ${keep} in ${RAW}; capture first`);
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  const py = process.env.PYTHON ?? (process.platform === 'win32' ? 'python' : 'python3');
  process.stdout.write(execFileSync(py, ['tools/thumbs-encode.py', frame(keep), OUT, '--q', '80', '--jpeg-only']));
}
