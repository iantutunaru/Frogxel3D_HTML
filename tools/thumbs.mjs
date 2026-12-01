// Captures the landing page's thumbnails: opens each milestone build in headless Chrome at 1280x720, waits for it
// to draw, optionally presses keys to reach a play screen, keeps the full frame in the temp folder
// (frogxel-thumbs-raw/<id>.jpg), crops it around the action and writes site/thumbs/<id>.jpg and <id>.webp:
// 320x180 for a card (twice its 160x90 size on the page); for the hero I42-420, -840 and -1280 (the srcset);
// og.jpg, the 1200x630 link-preview picture cut from I42's frame; and the README's banner
// (docs/media/banner.jpg, 1280x360, the top of the same frame). The canvas hands a lossless PNG to
// tools/thumbs-encode.py (Python with Pillow), which writes progressive JPEGs without a colour profile at
// quality 65 and WebP at quality 70.
//
//   node tools/thumbs.mjs                # every build in BUILDS
//   node tools/thumbs.mjs I15 K08        # only these
//   node tools/thumbs.mjs --raw I15      # re-crop the kept frames without capturing again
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
// once the keys are done (countdown, first seconds of play). crop: [x, y, w, h] of the 1280x720 frame, 16:9,
// default the whole frame. out: [[width, file suffix, height?]...], default one 320 px card image (height
// defaults to 16:9). from: use another entry's raw frame (no capture). jpegOnly: no WebP. dir: written there
// instead of site/thumbs.
const OLD = ['KeyF', 'Slash', { click: 'Start' }];               // 2D builds: claim two slots, click Start
const NEW = ['Enter', 'KeyF', 'Slash', 'KeyF', 'Slash', { hold: 'Enter', ms: 3500 }]; // Play, join, ready, hold start
export const BUILDS = [
  { id: 'I03', file: 'prototypes/03-integration.html', keys: OLD, after: 2500, crop: [180, 150, 920, 518] },
  { id: 'I15', file: 'prototypes/15-integration.html', keys: OLD, after: 2500, crop: [72, 162, 704, 396] },
  { id: 'I34', file: 'prototypes/34-integration.html', keys: OLD, after: 4500, crop: [294, 166, 692, 389] },
  { id: 'I39', file: 'prototypes/39-integration.html', keys: NEW, after: 5000, crop: [212, 120, 856, 482] },
  { id: 'I40', file: 'prototypes/40-integration.html', keys: NEW, after: 5000, crop: [100, 40, 900, 506] }, // shows its 3D bootcamp lobby
  // title screen: the hero, cut above the debug strip ("LOGGING", "Export Session") at y 655
  { id: 'I42', file: 'prototypes/42-integration.html', crop: [64, 0, 1152, 648], out: [[420, '-420'], [840, '-840'], [1280, '-1280']] },
  { id: 'K08', branch: 'kungfu-combat', file: 'prototypes/K08-duel-play.html', keys: NEW, after: 5000, crop: [350, 125, 580, 326] },
  { id: 'og', from: 'I42', crop: [24, 0, 1232, 647], out: [[1200, '', 630]], jpegOnly: true }, // link preview
  // the README's banner: the logo and the roofline, cut above the PLAY button at y 335
  { id: 'banner', from: 'I42', crop: [64, 0, 1152, 324], out: [[1280, '', 360]], jpegOnly: true, dir: 'docs/media' },
];

const OUT = 'site/thumbs';
const RAW = path.join(os.tmpdir(), 'frogxel-thumbs-raw');
const args = process.argv.slice(2);
const fromRaw = args.includes('--raw');
const only = args.filter(a => a !== '--raw');
if (!CHROME) throw new Error('Chrome not found; set CHROME_PATH');
fs.mkdirSync(OUT, { recursive: true });
fs.mkdirSync(RAW, { recursive: true });

const browser = await puppeteer.launch({
  executablePath: CHROME, headless: true,
  args: ['--autoplay-policy=no-user-gesture-required', '--enable-unsafe-swiftshader', '--window-size=1280,720'],
});
try {
  const work = await browser.newPage();   // a blank page whose canvas does the cropping and scaling
  for (const b of BUILDS.filter(b => !only.length || only.includes(b.id))) {
    const rawFile = path.join(RAW, `${b.from ?? b.id}.jpg`);
    if (!fromRaw && !b.from) await capture(b, rawFile);
    const raw = fs.readFileSync(rawFile).toString('base64');
    for (const [w, suffix, h] of b.out ?? [[320, '']]) {
      const out = await work.evaluate(async (b64, crop, w, h) => {
        const img = new Image(); img.src = 'data:image/jpeg;base64,' + b64; await img.decode();
        const [x, y, cw, ch] = crop ?? [0, 0, img.width, img.height];
        const c = document.createElement('canvas'); c.width = w; c.height = h ?? Math.round(w * 9 / 16);
        const g = c.getContext('2d'); g.imageSmoothingQuality = 'high';
        g.drawImage(img, x, y, cw, ch, 0, 0, c.width, c.height);
        return c.toDataURL('image/png').split(',')[1];
      }, raw, b.crop ?? null, w, h ?? null);
      const png = path.join(RAW, `${b.id}${suffix}.png`);
      fs.writeFileSync(png, Buffer.from(out, 'base64'));
      const py = process.env.PYTHON ?? (process.platform === 'win32' ? 'python' : 'python3');
      if (b.dir) fs.mkdirSync(b.dir, { recursive: true });
      process.stdout.write(execFileSync(py, ['tools/thumbs-encode.py', png, path.join(b.dir ?? OUT, `${b.id}${suffix}`),
        ...(b.jpegOnly ? ['--jpeg-only'] : [])]));
    }
  }
} finally {
  await browser.close();
}

async function capture(b, rawFile) {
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
  fs.writeFileSync(rawFile, await page.screenshot({ type: 'jpeg', quality: 92 }));
  await page.close();
}
