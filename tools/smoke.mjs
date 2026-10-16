// Smoke check: builds with --dev, loads the page in headless Chrome and drives it through window.DBG.
// Fails on any console error or uncaught exception, or when a step does not reach the state it should.
//
//   node tools/smoke.mjs              smoke the current src/ with every open experiment on, as a K build has them
//   node tools/smoke.mjs --exp ID     smoke with only that experiment's flag on
//   node tools/smoke.mjs --headed     show the browser window
//
// Steps (kungfu-combat): main menu; the Anim Lab; settings export, edit and import (and the build-ID warning); the duel
// against the sparring dummy from one pad: walk, run, jump, roll, crouch, crouch-walk and the fences; a third player
// refused; restart; a duel of two pads with no dummy; the results JSON; quit to character select and the main menu.
// King of the Hill's rounds, tally and awards are out of the branch's flow until S2 brings KO and rounds.
// Gameplay feel stays a manual check.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import puppeteer from 'puppeteer-core';
import { build, write, experiments, DEV_DIR, BuildError } from './build.mjs';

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
  const all = !exp.length, b = await build({ dev: true, exp: all ? (await experiments()).map(e => e.id) : exp });
  const out = path.join(DEV_DIR, all ? 'smoke.html' : `smoke-${exp.join('+')}.html`);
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
  DEFAULTS_SEEN = await dbg('({...DEFAULTS})');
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
    let j=JSON.parse($('#settingsJson').value);j.duelRunSpeed=settings.duelRunSpeed+1;
    $('#settingsJson').value=JSON.stringify(j);$('#importSettings').click();
    let ok1=settings.duelRunSpeed===j.duelRunSpeed&&!$('#jsonError').textContent;
    j.id='X00.00';$('#settingsJson').value=JSON.stringify(j);$('#importSettings').click();
    let warn=$('#jsonError').textContent;settings={...DEFAULTS};updateSettingsUI();goMainMenu();
    ({ok1,warn,keys:Object.keys(j).length})`);
  step('settings JSON round trip', rt.ok1, `${rt.keys} keys`);
  step('settings import warns on another build ID', rt.warn.includes('X00.00'), rt.warn.slice(0, 80));

  // kungfu-combat: the duel. One pad against the sparring dummy (on by default), driven through a faked pad.
  const st = await dbg(`DBG.start(1)`);
  step('duel starts: one pad and the dummy', st.players.length === 2 && st.players[1].dummy && st.phase === 'play', `phase ${st.phase}`);
  await sleep(800);
  const pad = (code) => dbg(`let g=navigator.getGamepads()[0];${code}`);
  const p0 = async (code) => (await dbg(`${code};DBG.state()`)).players[0];
  let m = await p0(`DBG.teleport(0,W/2-duelArena().h*.6,H/2+duelArena().h*.5);navigator.getGamepads()[0].axes[0]=.5;DBG.step(.6)`);
  step('half tilt walks', m.st === 'ground' && m.clip === 'walking' && Math.abs(m.v - settings0('duelWalkSpeed') * .5 / .9) < .3, `${m.v} R/s, ${m.clip}`);
  m = await p0(`navigator.getGamepads()[0].axes[0]=1;DBG.step(.4)`);
  step('full tilt runs', m.clip === 'running' && Math.abs(m.v - settings0('duelRunSpeed')) < .3, `${m.v} R/s`);
  m = await p0(`DBG.press(0,0,true);DBG.step(1/120);DBG.press(0,0,false);DBG.step(settings.duelJumpTime/2)`);
  const peak = await dbg(`settings.duelJumpHeight*duelU()`);
  step('jump rises to its height', m.st === 'air' && m.clip === 'jump' && Math.abs(m.z - peak) < peak * .1, `z ${m.z} of ${peak.toFixed(1)}`);
  m = await p0(`DBG.step(settings.duelJumpTime/2+.05)`);
  step('jump lands', m.st === 'ground' && m.z === 0, `st ${m.st}`);
  m = await p0(`DBG.teleport(0,W/2-duelArena().h*.6,H/2+duelArena().h*.5);let x0=players[0].x;DBG.press(0,1,true);DBG.step(1/120);window.__x0=x0`);
  step('crouch while moving rolls', m.st === 'roll' && /roll/.test(m.clip), `${m.st}, ${m.clip}`);
  m = await p0(`DBG.step(settings.duelRollTime+.05)`);
  const rolled = await dbg(`(players[0].x-window.__x0)/duelU()`);
  step('roll ends crouched, about its distance on', m.st === 'crouch' && rolled > 5 && rolled < 9, `${rolled.toFixed(1)} R, ${m.st}`);
  m = await p0(`DBG.step(.4)`);
  step('crouch-walk', m.st === 'crouch' && m.clip === 'crouched_walking' && Math.abs(m.v - settings0('duelCrouchSpeed')) < .3, `${m.v} R/s`);
  m = await p0(`navigator.getGamepads()[0].axes[0]=0;DBG.step(.5)`);
  step('crouch held still', m.st === 'crouch' && m.clip === 'standing_to_crouched' && m.v === 0, m.clip);
  m = await p0(`DBG.press(0,1,false);navigator.getGamepads()[0].axes[0]=1;navigator.getGamepads()[0].axes[1]=1;DBG.step(4)`);
  const inside = await dbg(`let A=duelArena(),p=players[0],r=playerWallRadius(p);p.x<=A.x1-r+.01&&p.y<=A.y1-r+.01&&p.x>A.x1-r-1&&p.y>A.y1-r-1`);
  step('fences stop the run in the corner', inside, `at ${m.x}, ${m.y}`);
  await pad(`g.axes[0]=0;g.axes[1]=0`);
  await sleep(600);
  const third = await dbg(`DBG.pads(3);joinPad(1);joinPad(2);joined.length`);
  step('1v1: a third player is refused', third === 2, `${third} joined`);
  await dbg(`joined=joined.slice(0,1)`);
  const rs = await dbg(`pauseAction('restart');0`);
  await sleep(100);
  const re = await dbg(`DBG.state()`);
  step('restart puts the fighters back', rs === 0 && re.phase === 'play' && re.players[0].x < re.players[1].x && re.players[0].v === 0, `x ${re.players.map(p => p.x).join('/')}`);
  await sleep(600);
  const quit = await dbg(`pauseAction('lobby');pauseAction('lobby');0`);
  await sleep(100);
  step('quit goes to character select', quit === 0 && await dbg(`$('#join').classList.contains('active')&&!matchLive`));

  // Two pads: no dummy.
  const two = await dbg(`joined=[];DBG.start(2)`);
  step('duel of two pads, no dummy', two.players.length === 2 && two.players.every(p => !p.dummy) && two.phase === 'play');
  const played = await dbg(`DBG.step(3)`);
  step('3 s of duel', played.phase === 'play' && played.players.every(p => Number.isFinite(p.x) && Number.isFinite(p.y) && p.z === 0));
  await sleep(1000);

  // Results JSON: parses and carries the stamp (no rounds complete in S1's duel).
  const res = await dbg(`let r=JSON.parse(resultsJSON());({id:r.id,version:r.version,again:JSON.stringify(JSON.parse(JSON.stringify(r)))===JSON.stringify(r)})`);
  step('results JSON', res.id && res.again, `${res.id} v${res.version}`);

  const back = await dbg(`leaveMatch('menu');({live:matchLive,menu:$('#mainMenu').classList.contains('active')})`);
  step('back to the main menu', back.menu && !back.live, back.live ? 'match still live' : '');
  await sleep(500);
}

// A setting's default, for the expected values above.
const settings0 = k => DEFAULTS_SEEN[k];
let DEFAULTS_SEEN = {};

if (import.meta.url === pathToFileURL(process.argv[1]).href) main()
  .catch(e => { errors.push('crash'); console.error('smoke: ' + (e instanceof BuildError ? e.message : e.stack)); })
  .finally(async () => {
    await browser?.close();
    console.log(errors.length ? `smoke: FAILED (${[...new Set(errors)].join(', ')})` : 'smoke: passed');
    process.exit(errors.length ? 1 : 0);
  });
