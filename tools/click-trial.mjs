// Time from a click on the landing page's main Play button to the loaded I42 build, with and without a
// speculation rule that prefetches a build while the pointer rests on its link (FH-Q91). It writes
// _site/index-spec.html (the landing page plus the rule) for the run and deletes it after. A fresh headless Chrome
// (empty profile and cache) per run; the pointer rests on the button for each DWELL ms, then clicks. The time is
// the build page's own loadEventEnd, counted from the start of its navigation, so it holds for both kinds of
// navigation (puppeteer's waitForNavigation never returns after a prefetched one).
//
//   node tools/site.mjs; node tools/slow-line.mjs _site 8140 1.6 150     # in another terminal
//   node tools/click-trial.mjs http://localhost:8140/ 3 300,1000,2000
import fs from 'node:fs';
import puppeteer from 'puppeteer-core';
const RULE = '<script type="speculationrules">{"prefetch":[{"where":{"href_matches":"builds/*"},"eagerness":"moderate"}]}</script>\n';
const SPEC = new URL('../_site/index-spec.html', import.meta.url);
const land = fs.readFileSync(new URL('../_site/index.html', import.meta.url), 'utf8');
if (!land.includes('</head>')) throw new Error('no </head> in _site/index.html');
fs.writeFileSync(SPEC, land.replace('</head>', RULE + '</head>'));
const [base, runs = '3', dwells = '300,1000'] = process.argv.slice(2);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const med = a => [...a].sort((x, y) => x - y)[a.length >> 1];
for (const page of ['index.html', 'index-spec.html']) for (const dwell of dwells.split(',').map(Number)) {
  const ts = [], kinds = [];
  for (let r = 0; r < +runs; r++) {
    const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true,
      defaultViewport: { width: 1280, height: 680 } });
    const p = await b.newPage();
    await p.goto(base + page, { waitUntil: 'load' });
    await sleep(1500); // the landing page settles; a visitor reads before pointing
    await p.hover('a.btn.primary');
    await sleep(dwell);
    await p.click('a.btn.primary');
    // The build page's own navigation entry: its time origin is the navigation's start (the click), loadEventEnd
    // is the end of its load event. Polled, because the page is mid-navigation.
    let nav = null;
    for (let i = 0; i < 300 && !nav; i++) {
      await sleep(100);
      try {
        nav = await p.evaluate(() => {
          const e = performance.getEntriesByType('navigation')[0];
          return location.pathname.includes('builds/') && e && e.loadEventEnd > 0 ? { t: e.loadEventEnd, k: e.deliveryType || 'network' } : null;
        });
      } catch { /* context replaced during navigation */ }
    }
    ts.push(nav ? nav.t / 1000 : NaN);
    kinds.push(nav ? nav.k : 'timeout');
    await b.close();
  }
  console.log(`${page.padEnd(16)} dwell ${String(dwell).padStart(4)} ms: ${ts.map(t => t.toFixed(2)).join(', ')} s (median ${med(ts).toFixed(2)}) [${kinds.join(', ')}]`);
}
fs.rmSync(SPEC);
