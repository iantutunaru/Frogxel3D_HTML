// Opens the live site (landing page, builds list, I42, K08) in Firefox or WebKit, Safari's engine, at 1280x680;
// prints each page's errors, broken pictures, WebGL2 support and sideways overflow, and saves a screenshot.
// Firefox runs through puppeteer-core (WebDriver BiDi) and the installed Firefox. WebKit needs playwright-core and
// a Playwright WebKit build, which this repo does not install: PLAYWRIGHT_CORE names a folder whose node_modules
// holds playwright-core, WEBKIT_EXE the browser (2026-12-01: another project's playwright-core with WebKit 2368).
//
//   node tools/engines.mjs firefox <outdir>
//   PLAYWRIGHT_CORE=<folder> WEBKIT_EXE=<path to Playwright.exe> node tools/engines.mjs webkit <outdir>
import { createRequire } from 'node:module';
import puppeteer from 'puppeteer-core';
const [engine, out] = process.argv.slice(2);
const BASE = 'https://iantutunaru.github.io/Frogxel3D_HTML/';
const PAGES = [['landing', ''], ['builds', 'builds/'], ['I42', 'builds/42-integration.html'], ['K08', 'builds/k08-duel-play.html']];
const sleep = ms => new Promise(r => setTimeout(r, ms));
let browser, newPage;
if (engine === 'firefox') {
  browser = await puppeteer.launch({ browser: 'firefox', executablePath: 'C:/Program Files/Mozilla Firefox/firefox.exe', headless: true });
  newPage = async () => { const p = await browser.newPage(); await p.setViewport({ width: 1280, height: 680 }); return p; };
} else {
  const pw = createRequire(process.env.PLAYWRIGHT_CORE + '/package.json')('playwright-core');
  browser = await pw.webkit.launch({ executablePath: process.env.WEBKIT_EXE, headless: true });
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 680 } });
  newPage = () => ctx.newPage();
}
console.log(engine, 'version', await browser.version());
for (const [name, path] of PAGES) {
  const p = await newPage(), errors = [];
  p.on('pageerror', e => errors.push('pageerror: ' + (e.message || e)));
  p.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  await p.goto(BASE + path + '?v=' + Date.now(), { waitUntil: 'load', timeout: 60000 });
  await sleep(name.length === 3 ? 4000 : 1500);
  const info = await p.evaluate(() => {
    const c = document.createElement('canvas');
    return {
      title: document.title,
      brokenImgs: [...document.images].filter(i => i.complete && i.naturalWidth === 0 && i.loading !== 'lazy').map(i => i.src),
      webgl2: !!c.getContext('webgl2'),
      canvases: document.querySelectorAll('canvas').length,
      overflowX: document.documentElement.scrollWidth > innerWidth,
    };
  });
  await p.screenshot({ path: `${out}/${engine}-${name}.png` });
  console.log(JSON.stringify({ name, ...info, errors: errors.slice(0, 5) }));
  await p.close();
}
await browser.close();
