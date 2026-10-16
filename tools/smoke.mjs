// Smoke check: builds with --dev, loads the page in headless Chrome and drives it through window.DBG.
// Fails on any console error or uncaught exception, or when a step does not reach the state it should.
//
//   node tools/smoke.mjs              smoke the current src/
//   node tools/smoke.mjs --exp ID     smoke with that experiment's flag on
//   node tools/smoke.mjs --headed     show the browser window
//
// Steps: main menu; the Anim Lab (kungfu-combat); settings export, edit and import (and the build-ID warning);
// character select with 2 pad players; a match with simulated play; every round to the awards; the results JSON;
// rematch; back to the main menu.
// Gameplay feel stays a manual check.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import puppeteer from 'puppeteer-core';
import { build, write, DEV_DIR, BuildError } from './build.mjs';

export const CHROME = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
].find(p => p && fs.existsSync(p));


const errors = [];
let browser;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const step = (name, ok, detail = '') => {
  console.log(`smoke: ${ok ? 'ok  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`);
  if (!ok) errors.push(name);
};

async function main() {
  const argv = process.argv.slice(2), exp = [];
  let headed = false;
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--exp') exp.push(...argv[++i].split(',').map(s => s.replace(/^X/i, '')));
    else if (argv[i] === '--headed') headed = true;
    else throw new BuildError(`unknown argument ${argv[i]}`);
  }
  if (!CHROME) throw new Error('Chrome not found; set CHROME_PATH');
  const b = await build({ dev: true, exp });
  const out = path.join(DEV_DIR, exp.length ? `smoke-${exp.join('+')}.html` : 'smoke.html');
  write(out, b.html);

  browser = await puppeteer.launch({
    executablePath: CHROME, headless: !headed,
    args: ['--autoplay-policy=no-user-gesture-required', '--enable-unsafe-swiftshader', '--window-size=1280,720'],
    defaultViewport: { width: 1280, height: 720 },
  });
  const page = await browser.newPage();
  page.on('console', m => { if (m.type() === 'error') { errors.push('console'); console.log('smoke: console error: ' + m.text()); } });
  page.on('pageerror', e => { errors.push('pageerror'); console.log('smoke: uncaught: ' + (e.stack || e.message)); });
  page.on('dialog', d => d.dismiss());
  const dbg = (code) => page.evaluate(c => window.DBG(c), code);

  await page.goto(pathToFileURL(out).href, { waitUntil: 'load' });
  await page.waitForFunction(() => window.DBG, { timeout: 10000 });
  await sleep(800);
  step('main menu', await dbg(`$('#mainMenu').classList.contains('active')`));
  step('build stamp', await dbg(`document.title.includes(BUILD.id)&&$('#buildPill').textContent.includes(BUILD.id)`),
    await dbg('BUILD.id+" v"+BUILD.version'));
  step('WebGL2 renderer', await dbg('!!WG'));

  // kungfu-combat: the Anim Lab opens from its pill, plays the jab → hook → roundhouse string with fades, scrubs, and
  // closes back to the main menu.
  const lab = await dbg(`menuAction('lab');let n=Object.keys(animLib()).length;$('#labString').click();lab.last=0;
    ({open:$('#animLab').classList.contains('active'),n})`);
  step('Anim Lab opens', lab.open && lab.n >= 6, `${lab.n} clips`);
  await sleep(2500);
  const lab2 = await dbg(`let c=lab.pl.clip;DBG.lab('roundhouse_kick',22,{focus:4});let ok=Number.isFinite(lab.pl.t)&&$('#labFrame').value.startsWith('22');
    $('#labBack').click();({c,ok,menu:$('#mainMenu').classList.contains('active')})`);
  step('Anim Lab plays the string and scrubs', lab2.ok && lab2.c !== 'left_jab', `on ${lab2.c} after 2.5 s`);
  step('Anim Lab back to the main menu', lab2.menu);

  // Settings: export, change one value, import it back; then a foreign build ID must warn.
  const rt = await dbg(`show('settings');bindSettings();$('#exportSettings').click();
    let j=JSON.parse($('#settingsJson').value),was=settings.roundWins;j.roundWins=was===1?2:1;
    $('#settingsJson').value=JSON.stringify(j);$('#importSettings').click();
    let ok1=settings.roundWins===j.roundWins&&!$('#jsonError').textContent;
    j.id='X00.00';$('#settingsJson').value=JSON.stringify(j);$('#importSettings').click();
    let warn=$('#jsonError').textContent;settings={...DEFAULTS};updateSettingsUI();goMainMenu();
    ({ok1,warn,keys:Object.keys(j).length})`);
  step('settings JSON round trip', rt.ok1, `${rt.keys} keys`);
  step('settings import warns on another build ID', rt.warn.includes('X00.00'), rt.warn.slice(0, 80));

  // Character select and a match.
  const st = await dbg(`DBG.start(2)`);
  step('match starts with 2 players', st.players.length === 2 && ['countdown', 'play'].includes(st.phase), `phase ${st.phase}`);
  await sleep(1500);
  const played = await dbg(`DBG.step(8)`);
  step('8 s of simulated play', played.phase === 'play' && played.players.every(p => Number.isFinite(p.x) && Number.isFinite(p.y)),
    `phase ${played.phase}, ${played.cars} vehicles, hp ${played.players.map(p => p.hp).join('/')}`);
  await sleep(1000);
  const fin = await dbg(`DBG.finish(0)`);
  step('match reaches the awards', fin.flow === 'awards' && fin.matchOver, `round ${fin.round}, wins ${fin.players.map(p => p.roundWins).join('/')}`);
  await sleep(1000);

  // Results JSON: parses, carries the stamp and every completed round with per-player stats.
  const res = await dbg(`let r=JSON.parse(resultsJSON());({id:r.id,version:r.version,rounds:r.match.completedRounds.length,
    need:settings.roundWins,stats:r.match.completedRounds.every(x=>x.players.length===2&&x.players.every(p=>p.stats||p.score!==undefined)),
    again:JSON.stringify(JSON.parse(JSON.stringify(r)))===JSON.stringify(r)})`);
  step('results JSON', res.id && res.rounds >= res.need && res.stats && res.again, `${res.id} v${res.version}, ${res.rounds} rounds`);

  const re = await dbg(`awardAction('rematch');DBG.step(4)`);
  step('rematch', re.phase === 'play' && re.round === 1 && re.players.every(p => p.roundWins === 0), `phase ${re.phase}`);
  await sleep(800);
  const back = await dbg(`leaveMatch('menu');({live:matchLive,menu:$('#mainMenu').classList.contains('active')})`);
  step('back to the main menu', back.menu && !back.live, back.live ? 'match still live' : '');
  await sleep(500);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) main()
  .catch(e => { errors.push('crash'); console.error('smoke: ' + (e instanceof BuildError ? e.message : e.stack)); })
  .finally(async () => {
    await browser?.close();
    console.log(errors.length ? `smoke: FAILED (${[...new Set(errors)].join(', ')})` : 'smoke: passed');
    process.exit(errors.length ? 1 : 0);
  });
