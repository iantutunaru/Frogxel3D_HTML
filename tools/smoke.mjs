// Smoke check: builds with --dev, loads the page in headless Chrome and drives it through window.DBG.
// Fails on any console error or uncaught exception, or when a step does not reach the state it should.
//
//   node tools/smoke.mjs              smoke the current src/ with every open experiment on, as a K build has them
//   node tools/smoke.mjs --exp ID     smoke with only that experiment's flag on
//   node tools/smoke.mjs --headed     show the browser window
//
// Steps (kungfu-combat): main menu; the Anim Lab; settings export, edit and import (and the build-ID warning); the duel
// against the sparring dummy from one pad: walk, run, jump, roll, crouch, crouch-walk and the fences; a third player
// refused; restart; a duel of two pads with no dummy: the jab → hook → roundhouse string, a head hit, a jab whiffing
// over a crouch, S3's knockdown (the roundhouse floors the victim, which lands on its back; only the stomp hits it, once;
// each get-up: in place, roll away, the get-up kick), a KO, a double KO, rounds to the tally and awards, the results
// JSON and rematch; the dummy striking on its rhythm, knocked down and getting up; quit to character select and the
// main menu. The Anim Lab's Ragdoll button. S4: a reversal catching each string hit, the counter-throw into the ragdoll,
// block, chip, a guard break, the anti-mash lockout, the dummy reversing and blocking, the Lab's Reversal and Block pose,
// and Key Bindings' one Reverse / Block cell. S5: the flying knee (and a crouch ducking it), the slide sweep (knocking
// down, under a block, and a jump clearing it), the flying kick, a grab and its slam, a grab beating a block, a tech,
// the leg-catch on a kick, the air redirect on a flying kick, a grab thrown into the fence (a wall-splat), the dummy's
// context moves, leg-catch and tech, and the Lab's redirect, Grab into a fence and knee sphere. K08: the stick walking
// and LT running, Split strings (X jab, Y hook, B kick, any order, 3 at most) and One's, the knee from a held run, the
// sweep buffer (and a crouch let go dropping it), the Fixed camera (and Framing), Settings › Duel's rows, the Controls
// card and Key Bindings' K08 slots, the dummy's 25% reverse and block rolls, Spar (moving, strings of every strike,
// context moves, running), and a dummy match through the tally, one ratings card (none for the dummy) and the awards.
// The old dummy tests pin K07's dummy (String, no reversals, blocks or techs). Pad: A jump, X/Y/B strikes, LB grab, RB
// reverse, LT run (6), RT crouch (7).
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
  const lab3 = await dbg(`DBG.lab('fighting_idle',10,{cam:'side'});$('#labRagThen').value='place';$('#labRag').click();let n=0,got=[];
    while(lab.rag&&n<600){labRagStep(1/60);n++;for(let s of lab.rag?.slots||[])if(s?.gu&&!got.some(x=>x.startsWith(s.sp)))got.push(s.sp+':'+s.gu.k)}
    let info=got.join(' ');$('#labBack').click();({done:!lab.rag,info,s:(n/60).toFixed(1)})`);
  step('Anim Lab ragdoll: knocked down, lands, gets up', lab3.done && /:back|:front/.test(lab3.info), `${lab3.info} in ${lab3.s} s`);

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
  const k07Dummy = `settings.duelDummyMoves='string';settings.duelDummyReverse='off';settings.duelDummyBlock='off';settings.duelDummyTech='off';`;
  const st = await dbg(`settings.duelDummyAttack='off';${k07Dummy}DBG.start(1)`);
  step('duel starts: one pad and the dummy, round intro', st.players.length === 2 && st.players[1].dummy && st.phase === 'countdown', `phase ${st.phase}`);
  step('the intro ends in play', (await dbg(`DBG.play()`)).phase === 'play');
  await sleep(800);
  const pad = (code) => dbg(`let g=navigator.getGamepads()[0];${code}`);
  const p0 = async (code) => (await dbg(`${code};DBG.state()`)).players[0];
  let m = await p0(`DBG.teleport(0,W/2-duelArena().h*.6,H/2+duelArena().h*.5);navigator.getGamepads()[0].axes[0]=.5;DBG.step(.6)`);
  step('half tilt walks at half the walk speed', m.st === 'ground' && m.clip === 'walking' && Math.abs(m.v - settings0('duelWalkSpeed') * .5) < .3, `${m.v} R/s, ${m.clip}`);
  m = await p0(`navigator.getGamepads()[0].axes[0]=1;DBG.step(.4)`);
  step('full tilt without Run walks', m.clip === 'walking' && Math.abs(m.v - settings0('duelWalkSpeed')) < .3, `${m.v} R/s`);
  m = await p0(`DBG.press(0,6,true);DBG.step(.4)`);
  step('Run (LT) held runs', m.clip === 'running' && Math.abs(m.v - settings0('duelRunSpeed')) < .3, `${m.v} R/s`);
  m = await p0(`DBG.press(0,0,true);DBG.step(1/120);DBG.press(0,0,false);DBG.step(settings.duelJumpTime/2)`);
  const peak = await dbg(`settings.duelJumpHeight*duelU()`);
  step('jump rises to its height', m.st === 'air' && m.clip === 'jump' && Math.abs(m.z - peak) < peak * .1, `z ${m.z} of ${peak.toFixed(1)}`);
  m = await p0(`DBG.step(settings.duelJumpTime/2+.05)`);
  step('jump lands', m.st === 'ground' && m.z === 0, `st ${m.st}`);
  m = await p0(`DBG.teleport(0,W/2-duelArena().h*.6,H/2+duelArena().h*.5);let x0=players[0].x;DBG.press(0,7,true);DBG.step(1/120);window.__x0=x0`);
  step('crouch while moving rolls', m.st === 'roll' && /roll/.test(m.clip), `${m.st}, ${m.clip}`);
  m = await p0(`DBG.step(settings.duelRollTime+.05)`);
  const rolled = await dbg(`(players[0].x-window.__x0)/duelU()`);
  step('roll ends crouched, about its distance on', m.st === 'crouch' && rolled > 5 && rolled < 9, `${rolled.toFixed(1)} R, ${m.st}`);
  m = await p0(`DBG.step(.4)`);
  step('crouch-walk', m.st === 'crouch' && m.clip === 'crouched_walking' && Math.abs(m.v - settings0('duelCrouchSpeed')) < .3, `${m.v} R/s`);
  m = await p0(`navigator.getGamepads()[0].axes[0]=0;DBG.step(.5)`);
  step('crouch held still', m.st === 'crouch' && m.clip === 'standing_to_crouched' && m.v === 0, m.clip);
  m = await p0(`DBG.press(0,7,false);navigator.getGamepads()[0].axes[0]=1;navigator.getGamepads()[0].axes[1]=1;DBG.step(4)`);
  const inside = await dbg(`let A=duelArena(),p=players[0],r=playerWallRadius(p);p.x<=A.x1-r+.01&&p.y<=A.y1-r+.01&&p.x>A.x1-r-1&&p.y>A.y1-r-1`);
  step('fences stop the run in the corner', inside, `at ${m.x}, ${m.y}`);
  await pad(`g.axes[0]=0;g.axes[1]=0;DBG.press(0,6,false)`);
  await sleep(600);
  const third = await dbg(`DBG.pads(3);joinPad(1);joinPad(2);joined.length`);
  step('1v1: a third player is refused', third === 2, `${third} joined`);
  await dbg(`joined=joined.slice(0,1)`);
  const rs = await dbg(`pauseAction('restart');0`);
  await sleep(100);
  const re = await dbg(`DBG.state()`);
  step('restart puts the fighters back', rs === 0 && re.phase === 'countdown' && re.players[0].x < re.players[1].x && re.players[0].v === 0, `x ${re.players.map(p => p.x).join('/')}`);
  await sleep(600);
  const quit = await dbg(`pauseAction('lobby');pauseAction('lobby');0`);
  await sleep(100);
  step('quit goes to character select', quit === 0 && await dbg(`$('#join').classList.contains('active')&&!matchLive`));

  // Two pads: no dummy.
  const two = await dbg(`joined=[];DBG.start(2)`);
  step('duel of two pads, no dummy', two.players.length === 2 && two.players.every(p => !p.dummy) && two.phase === 'countdown');
  const played = await dbg(`DBG.step(3)`);
  step('3 s of duel', played.phase === 'play' && played.players.every(p => Number.isFinite(p.x) && Number.isFinite(p.y) && p.z === 0));
  await sleep(1000);

  // S2 striking (K08's Split). P1 jabs, then presses Y during the jab and B during the hook: jab → hook → roundhouse, all landing.
  const str = await dbg(`DBG.face(0,1);let a=players[0],b=players[1],clips=[],hp0=b.hp;DBG.attack(0);
    for(let g=0;g<480;g++){let k=a.mv.atk;if(k&&k.i===clips.length-1&&k.i<2&&k.next==null)DBG.strike(0,k.i+1);else stepOnce();let c=a.mv.atk&&a.mv.pl.clip;if(c&&clips.at(-1)!==c)clips.push(c)}
    ({clips,landed:a.stats.strikesLanded,head:a.stats.headHits,longest:a.stats.longestString,lost:hp0-b.hp,alive:b.alive})`);
  step('Split string: X jab → Y hook → B roundhouse', str.clips.join() === 'left_jab,right_hook,roundhouse_kick', str.clips.join(' → '));
  step('the string lands 3 hits, the jab on the head', str.landed === 3 && str.longest === 3 && str.head >= 1 && str.lost > 0 && str.alive, `${str.landed} landed, ${Math.round(str.lost)} damage`);
  // Split: any order, repeats too, never past 3 (hook → hook → jab, a fourth press ignored); One: K07's X string, Y and B idle.
  const anyo = await dbg(`for(let g=0;g<900&&players[1].mv.st!=='ground';g++)stepOnce();DBG.step(1);DBG.face(0,1);let a=players[0],b=players[1],seq=[1,1,0,2],keys=[],n=1;b.hp=b.hpMax;DBG.strike(0,1);
    for(let g=0;g<480;g++){let k=a.mv.atk;if(k&&k.str.k===n&&n<4&&k.next==null&&k.i<3){DBG.strike(0,seq[n]);n++}else stepOnce();let c=a.mv.atk&&a.mv.atk.n+':'+a.mv.pl.clip;if(c&&keys.at(-1)!==c)keys.push(c)}
    ({clips:keys.map(c=>c.split(':')[1])})`);
  step('Split: any order and repeats, 3 hits at most', anyo.clips.join() === 'right_hook,right_hook,left_jab', anyo.clips.join(' → '));
  const one = await dbg(`for(let g=0;g<900&&players[1].mv.st!=='ground';g++)stepOnce();DBG.step(1);settings.duelStrikeButtons='one';let a=players[0],b=players[1],clips=[],s0=a.stats.strikes;b.hp=b.hpMax;DBG.face(0,1);
    DBG.strike(0,1);DBG.strike(0,2);let idle=a.stats.strikes-s0;DBG.step(.2);DBG.attack(0);
    for(let g=0;g<480;g++){let k=a.mv.atk;if(k&&k.i===clips.length-1&&k.i<2&&k.next==null)DBG.attack(0);else stepOnce();let c=a.mv.atk&&a.mv.pl.clip;if(c&&clips.at(-1)!==c)clips.push(c)}
    settings.duelStrikeButtons=DEFAULTS.duelStrikeButtons;({idle,clips})`);
  step('Strike buttons One: X throws K07\'s string, Y and B do nothing', one.idle === 0 && one.clips.join() === 'left_jab,right_hook,roundhouse_kick', `${one.idle} from Y/B, ${one.clips.join(' → ')}`);
  const duck = await dbg(`let a=players[0],b=players[1];for(let g=0;g<900&&b.mv.st!=='ground';g++)stepOnce();DBG.step(1);b.hp=b.hpMax;DBG.face(0,1);DBG.press(1,7,true);DBG.step(.5);let w0=a.stats.whiffs,hp=b.hp;
    DBG.attack(0);DBG.step(1);DBG.press(1,7,false);({whiffs:a.stats.whiffs-w0,lost:hp-b.hp})`);
  step('a jab whiffs over a crouch', duck.whiffs === 1 && duck.lost === 0, `${duck.whiffs} whiff, ${duck.lost} damage`);

  // S3 knockdown. The roundhouse floors P2, who lands on its back; the HUD tags it DOWN; a jab passes over the body,
  // a stomp lands once.
  const kd = await dbg(`DBG.step(1);let a=players[0],b=players[1],k0=a.stats.knockdowns;b.hp=b.hpMax;b.x=W/2;b.y=H/2;DBG.face(0,1);DBG.attack(0);
    for(let g=0;g<480&&b.mv.st!=='down';g++){let k=a.mv.atk;if(k&&k.i<2&&k.next==null)DBG.strike(0,k.i+1);else stepOnce()}let st=b.mv.st,s=DBG.settle(1);updateHUD();
    for(let g=0;g<200&&a.mv.atk;g++)stepOnce();({st,s,kd:a.stats.knockdowns-k0,tag:$('#duelHud .dh.down .dh-down')?.textContent||''})`);
  step('the roundhouse knocks down: a ragdoll that lands on its back', kd.st === 'down' && kd.s?.set && kd.s.landed === 'back' && kd.kd === 1, `${kd.st}, ${kd.s?.landed} after ${kd.s?.t} s`);
  step('the HUD tags the downed fighter', kd.tag === 'DOWN');
  const stomp = await dbg(`let a=players[0],b=players[1],U=duelU(),s=ragShape(b.mv.down.rg);Object.assign(a,{x:s.hip[0]-U,y:s.hip[1],fx:1,fy:0});
    let h0=b.hp;DBG.attack(0);let first=a.mv.atk&&DUEL_MOVES[a.mv.atk.i];for(let g=0;g<200&&!b.mv.down?.stomped&&b.mv.st==='down';g++)stepOnce();
    let h1=b.hp;for(let g=0;g<200&&a.mv.atk;g++)stepOnce();let lay=b.mv.down&&ragLanded(b.mv.down.rg);DBG.attack(0);let second=a.mv.atk&&DUEL_MOVES[a.mv.atk.i];DBG.step(.5);
    ({first,second,lay,dmg:Math.round(h0-h1),again:Math.round(h1-b.hp),stomps:a.stats.stompsLanded})`);
  step('the stomp hits the downed body, once', stomp.first === 'stomp' && stomp.dmg === settings0('duelDmgStomp') && stomp.stomps === 1 && stomp.again === 0 && stomp.lay === 'back', `${stomp.first} ${stomp.dmg}, then ${stomp.second} ${stomp.again}; still on its ${stomp.lay}`);
  const up = await dbg(`let b=players[1],m=b.mv;for(let g=0;g<600&&m.st!=='ground';g++)stepOnce();DBG.step(.3);b.x=W/2;b.y=H/2;let n0=b.stats.getupPlace;DBG.face(0,1);DBG.down(1,0);DBG.settle(1);
    for(let g=0;g<600&&m.st==='down';g++)stepOnce();let k=m.getup?.k,c=m.pl.clip;for(let g=0;g<600&&m.st==='getup';g++)stepOnce();
    ({k,c,st:m.st,n:b.stats.getupPlace-n0})`);
  step('nothing chosen: gets up in place from the back', up.k === 'back' && up.c === 'getting_up_from_back' && up.st === 'ground' && up.n === 1, `${up.c}, then ${up.st}`);
  const roll = await dbg(`let b=players[1],m=b.mv;DBG.step(.3);b.x=W/2;b.y=H/2;DBG.face(0,1);DBG.down(1,0);DBG.settle(1);DBG.step(settings.duelDownMin+.05);let x0=b.x,y0=b.y;
    let g=navigator.getGamepads()[1];g.axes[1]=1;stepOnce();let k=m.getup?.kind;for(let n=0;n<600&&m.st==='getup';n++)stepOnce();g.axes[1]=0;
    ({k,st:m.st,d:+(len(b.x-x0,b.y-y0)/duelU()).toFixed(1),n:b.stats.getupRoll})`);
  step('a direction while down rolls away', roll.k === 'roll' && roll.st === 'ground' && Math.abs(roll.d - settings0('duelGetRollDist')) < 1 && roll.n === 1, `${roll.d} R`);
  const kick = await dbg(`let a=players[0],b=players[1],m=b.mv,U=duelU();DBG.step(.3);b.x=W/2;b.y=H/2;DBG.face(0,1);DBG.down(1,0);DBG.settle(1);DBG.step(settings.duelDownMin+.05);
    Object.assign(a,{x:b.x-1.7*U,y:b.y,fx:1,fy:0});let h=a.hp;DBG.attack(1);let k=m.getup?.kind,c=m.pl.clip;DBG.step(1.2);({k,c,st:m.st,dmg:Math.round(h-a.hp),n:b.stats.getupKick})`);
  step('Attack while down: the get-up kick lands', kick.k === 'kick' && kick.c === 'kick_up' && kick.st === 'ground' && kick.dmg > 0 && kick.n === 1, `${kick.c}, ${kick.dmg} damage`);

  // S4 defence. P2 taps RB just before each string hit lands: caught, pinned to P2's hand, thrown into the ragdoll on its back.
  const revs = [];
  for (const i of [0, 1, 2]) revs.push(await dbg(`DBG.step(.3);DBG.stand(0);DBG.stand(1);let a=players[0],b=players[1];a.hp=b.hp=100;b.mv.def=duelDefFresh();DBG.face(0,1);DBG.step(.5);
    let c0=b.stats.counters;duelStartStrike(a,${i});let md=duelMoveCfg(${i}).md,pressed=false,pinned=false,ctr=false;
    for(let g=0;g<600;g++){if(!pressed&&duelAtkFrame(a)>=md.s-3){DBG.press(1,5,true);stepOnce();DBG.press(1,5,false);pressed=true;continue}stepOnce();
     pinned||=!!a.mv.down?.pin;ctr||=!!b.mv.ctr;if(a.mv.st==='down'&&!a.mv.down.pin&&a.mv.down.set)break}
    ({move:DUEL_MOVES[${i}],pinned,ctr,st:a.mv.st,landed:a.mv.down&&ragLanded(a.mv.down.rg),dmg:Math.round(100-a.hp),bhp:Math.round(b.hp),n:b.stats.counters-c0})`));
  step('a reversal catches each string hit', revs.every(r => r.pinned && r.ctr && r.n === 1 && r.bhp === 100), revs.map(r => `${r.move}: ${r.n ? 'caught' : 'hit'}`).join(', '));
  step('the counter-throw: pinned, thrown into the ragdoll, on its back, for the throw damage', revs.every(r => r.st === 'down' && r.landed === 'back' && r.dmg === settings0('duelRevDmg')),
    revs.map(r => `${r.landed} ${r.dmg}`).join(', '));
  const blk = await dbg(`for(let g=0;g<600&&players[0].mv.st!=='ground';g++)stepOnce();DBG.step(.3);DBG.stand(0);DBG.stand(1);let a=players[0],b=players[1];a.hp=b.hp=100;b.mv.def=duelDefFresh();DBG.face(0,1);
    DBG.press(1,5,true);DBG.step(.4);let blk0=b.mv.def.blk;DBG.attack(0);for(let g=0;g<480;g++){let k=a.mv.atk;if(k&&k.i<2&&k.next==null)DBG.strike(0,k.i+1);else stepOnce();if(!a.mv.atk&&g>60)break}
    let r={blk0,blocks:b.stats.strikesBlocked,chip:+(100-b.hp).toFixed(1),guard:Math.round(b.mv.def.guard),pose:b.mv.pl.clip,st:b.mv.st,whiffs:a.stats.whiffs};DBG.press(1,5,false);r`);
  step('block: a held RB blocks the string in the block pose', blk.blk0 && blk.blocks === 3 && blk.st === 'ground' && blk.pose === 'body_block', `${blk.blocks} blocked, ${blk.pose}`);
  step('chip damage gets through and drains the guard', blk.chip > 0 && blk.chip < 30 && blk.guard === settings0('duelGuard') - 64, `${blk.chip} chip, guard ${blk.guard}`);
  const brk = await dbg(`DBG.step(.5);let a=players[0],b=players[1],d=b.mv.def;DBG.face(0,1);DBG.press(1,5,true);DBG.step(.3);d.guard=10;let g0=b.stats.guardBroken;DBG.attack(0);
    let stag=0;for(let g=0;g<200;g++){stepOnce();stag=Math.max(stag,d.stag)}let r={broken:b.stats.guardBroken-g0,stag:+stag.toFixed(2),blk:d.blk};DBG.press(1,5,false);DBG.step(1);r.refill=Math.round(d.guard);r`);
  step('a guard break: the stagger, then the guard refills', brk.broken === 1 && brk.stag > .5 && !brk.blk && brk.refill >= settings0('duelGuard') * settings0('duelBreakRefill') - 1, `stagger ${brk.stag} s, guard ${brk.refill}`);
  const mash = await dbg(`DBG.step(1);let a=players[1],d=a.mv.def;DBG.press(1,5,true);stepOnce();let open1=d.win>0;DBG.press(1,5,false);DBG.step(.15);
    DBG.press(1,5,true);stepOnce();let open2=d.win>0,blk2=d.blk;DBG.press(1,5,false);DBG.step(.6);DBG.press(1,5,true);stepOnce();let open3=d.win>0;DBG.press(1,5,false);DBG.step(.3);({open1,open2,blk2,open3})`);
  step('anti-mash: a press within the lockout only blocks', mash.open1 && !mash.open2 && mash.blk2 && mash.open3, JSON.stringify(mash));

  // S5 context moves. Each from DBG.reset; `fall` steps until P2 is down and settled (or a time runs out).
  const fall = (n = 900) => `for(let g=0;g<${n};g++){stepOnce();if(b.mv.st==='down'&&!b.mv.down.pin&&!b.mv.down.splat&&b.mv.down.set&&!a.mv.ctr)break}`;
  const ab = `let a=players[0],b=players[1],U=duelU();`;
  const knee = await dbg(`DBG.reset(10);${ab}DBG.run(3,true);let mv=a.mv.atk&&DUEL_MOVES[a.mv.atk.i];${fall()}
    ({mv,st:b.mv.st,dmg:Math.round(100-b.hp),n:a.stats.kneesLanded})`);
  step('Run held + a strike: the flying knee hits the head and knocks down', knee.mv === 'flying_knee_punch_combo' && knee.st === 'down' && knee.dmg === Math.round(settings0('duelDmgKnee') * settings0('duelXHead')) && knee.n === 1, `${knee.mv}, ${knee.dmg} damage`);
  // K08: the knee wants Knee run speed × Run speed; walking (no LT) a full tilt jabs.
  const walkK = await dbg(`DBG.reset(10);${ab}let g=navigator.getGamepads()[0];g.axes[0]=1;for(let n=0;n<600&&len(a.x-b.x,a.y-b.y)>3*U;n++)stepOnce();let v=+(a.mv.spd/U).toFixed(2);DBG.attack(0);g.axes[0]=0;
    let mv=a.mv.atk&&DUEL_MOVES[a.mv.atk.i];DBG.reset(10);a.mv.run=true;a.mv.spd=settings.duelKneeRun*settings.duelRunSpeed*U*.98;let slow=duelKneeFast(a);a.mv.spd/=.98;({v,mv,slow,fast:duelKneeFast(a)})`);
  step('a walk at full tilt jabs; the knee wants 80% of run speed', walkK.mv === 'left_jab' && !walkK.slow && walkK.fast, `${walkK.mv} at ${walkK.v} R/s`);
  const duckK = await dbg(`DBG.reset(10);${ab}DBG.press(1,7,true);DBG.step(.3);let d0=b.stats.ducked;DBG.run(3,true);for(let g=0;g<400&&a.mv.atk;g++)stepOnce();DBG.press(1,7,false);DBG.step(.3);
    ({hp:b.hp,ducked:b.stats.ducked-d0,st:b.mv.st,past:b.x<a.x})`);
  step('a crouch ducks the knee, which flies over', duckK.hp === 100 && duckK.ducked === 1 && duckK.past, JSON.stringify(duckK));
  const swp = await dbg(`DBG.reset(3);${ab}DBG.press(0,7,true);DBG.step(.25);DBG.attack(0);let mv=a.mv.atk&&DUEL_MOVES[a.mv.atk.i];${fall()}DBG.press(0,7,false);
    ({mv,st:b.mv.st,lan:b.mv.down&&ragLanded(b.mv.down.rg),dmg:Math.round(100-b.hp),n:a.stats.sweepsLanded})`);
  step('crouched + a strike: the slide sweep knocks down onto the back', swp.mv === 'soccer_tackle' && swp.st === 'down' && swp.lan === 'back' && swp.dmg > 0 && swp.n === 1, `${swp.mv}, ${swp.dmg} damage, on its ${swp.lan}`);
  // K08's sweep buffer: a strike (B, the kick) in the crouch's first step waits and sweeps at the hold; let go first and nothing comes.
  const buf = await dbg(`DBG.reset(3);${ab}DBG.step(.5);DBG.press(0,7,true);stepOnce();DBG.strike(0,2);let early=!!a.mv.atk,t=STEP*2;for(let g=0;g<120&&!a.mv.atk;g++){stepOnce();t+=STEP}
    let mv=a.mv.atk&&DUEL_MOVES[a.mv.atk.i];${fall()}DBG.press(0,7,false);({early,mv,t:+t.toFixed(3),st:b.mv.st})`);
  step('a strike before the sweep\'s hold is buffered: the sweep fires at the hold', !buf.early && buf.mv === 'soccer_tackle' && Math.abs(buf.t - settings0('duelSweepHold')) < .03 && buf.st === 'down', `swept at ${buf.t} s`);
  const bufX = await dbg(`DBG.reset(3);${ab}DBG.step(.5);let s0=a.stats.strikes;DBG.press(0,7,true);stepOnce();DBG.attack(0);DBG.step(.05);DBG.press(0,7,false);DBG.step(.4);({n:a.stats.strikes-s0,st:b.mv.st})`);
  step('crouch let go before the hold drops the buffer', bufX.n === 0 && bufX.st === 'ground', JSON.stringify(bufX));
  const swpB = await dbg(`DBG.reset(3);${ab}DBG.press(1,5,true);DBG.step(.4);let bk=b.mv.def.blk,b0=b.stats.strikesBlocked;DBG.press(0,7,true);DBG.step(.25);DBG.attack(0);${fall()}DBG.press(0,7,false);DBG.press(1,5,false);
    ({bk,st:b.mv.st,blocked:b.stats.strikesBlocked-b0})`);
  step('the sweep goes under a block', swpB.bk && swpB.st === 'down' && swpB.blocked === 0, JSON.stringify(swpB));
  const swpJ = await dbg(`DBG.reset(3);${ab}let j0=b.stats.jumpedSweeps;DBG.press(0,7,true);DBG.step(.25);DBG.attack(0);DBG.step(.2);DBG.press(1,0,true);stepOnce();DBG.press(1,0,false);
    for(let g=0;g<400&&a.mv.atk;g++)stepOnce();DBG.press(0,7,false);DBG.step(.5);({hp:b.hp,st:b.mv.st,jumped:b.stats.jumpedSweeps-j0})`);
  step('a jump clears the sweep', swpJ.hp === 100 && swpJ.st === 'ground' && swpJ.jumped === 1, JSON.stringify(swpJ));
  const fk = await dbg(`DBG.reset(5);${ab}let g=navigator.getGamepads()[0];g.axes[0]=.9;DBG.step(.2);DBG.press(0,0,true);stepOnce();DBG.press(0,0,false);DBG.step(.3);DBG.attack(0);g.axes[0]=0;
    let mv=a.mv.atk&&DUEL_MOVES[a.mv.atk.i],air=a.mv.st;${fall()}({mv,air,st:b.mv.st,dmg:Math.round(100-b.hp),n:a.stats.flyingKicksLanded,ast:a.mv.st})`);
  step('in the air + Attack: the flying kick lands and knocks down', fk.mv === 'flying_kick' && fk.air === 'air' && fk.st === 'down' && fk.dmg > 0 && fk.n === 1 && fk.ast === 'ground', `${fk.dmg} damage`);
  const grb = await dbg(`DBG.reset(1.4);${ab}DBG.grab(0);let held=false,pin=false;for(let g=0;g<900;g++){stepOnce();held||=!!b.mv.held;pin||=!!b.mv.down?.pin;if(b.mv.st==='down'&&!b.mv.down.pin&&b.mv.down.set&&!a.mv.ctr)break}
    ({held,pin,st:b.mv.st,lan:b.mv.down&&ragLanded(b.mv.down.rg),dmg:Math.round(100-b.hp),n:a.stats.grabsLanded})`);
  step('Grab: held, pinned by the hips, slammed onto the back', grb.held && grb.pin && grb.st === 'down' && grb.lan === 'back' && grb.dmg === settings0('duelDmgGrab'), `${grb.dmg} damage, on its ${grb.lan}`);
  const grbB = await dbg(`DBG.reset(1.4);${ab}DBG.press(1,5,true);DBG.step(.4);let bk=b.mv.def.blk,n0=a.stats.grabsLanded;DBG.grab(0);${fall()}DBG.press(1,5,false);({bk,st:b.mv.st,n:a.stats.grabsLanded-n0})`);
  step('a grab beats a block', grbB.bk && grbB.st === 'down' && grbB.n === 1, JSON.stringify(grbB));
  const tech = await dbg(`DBG.reset(1.4);${ab}let t0=b.stats.grabTechs;DBG.grab(0);for(let g=0;g<200&&!b.mv.held;g++)stepOnce();DBG.step(.1);DBG.grab(1);
    for(let g=0;g<900;g++){stepOnce();if(a.mv.st==='down'&&!a.mv.down.pin&&a.mv.down.set&&!b.mv.ctr)break}({n:b.stats.grabTechs-t0,ast:a.mv.st,bst:b.mv.st,ahp:Math.round(a.hp),bhp:b.hp})`);
  step('Grab while grabbed: the tech flips it', tech.n === 1 && tech.ast === 'down' && tech.bst === 'ground' && tech.bhp === 100 && tech.ahp < 100, JSON.stringify(tech));
  const leg = await dbg(`DBG.reset(2.2);${ab}let c0=b.stats.legCatches;duelStartStrike(a,2);let md=duelMoveCfg(2).md,pr=false,kind=null,pin=null;
    for(let g=0;g<900;g++){if(!pr&&duelAtkFrame(a)>=md.s-3){DBG.press(1,5,true);stepOnce();DBG.press(1,5,false);pr=true;continue}stepOnce();kind??=b.mv.ctr?.kind;pin??=a.mv.down?.pin?.kind;
     if(a.mv.st==='down'&&!a.mv.down.pin&&a.mv.down.set&&!b.mv.ctr)break}({kind,pin,n:b.stats.legCatches-c0,lan:a.mv.down&&ragLanded(a.mv.down.rg),dmg:Math.round(100-a.hp)})`);
  step('Reverse on a kick: the leg-catch', leg.kind === 'leg' && leg.pin === 'leg' && leg.n === 1 && leg.lan === 'back' && leg.dmg === settings0('duelLegDmg'), `${leg.kind}, ${leg.dmg} damage, on its ${leg.lan}`);
  const red = await dbg(`DBG.reset(5);${ab}let r0=b.stats.redirects,g=navigator.getGamepads()[0];g.axes[0]=.9;DBG.step(.2);DBG.press(0,0,true);stepOnce();DBG.press(0,0,false);DBG.step(.3);DBG.attack(0);g.axes[0]=0;
    let pr=false,kind=null;for(let n=0;n<900;n++){if(!pr&&a.mv.atk&&duelAtkFrame(a)>=duelMoveCfg(8).md.s-2){DBG.press(1,5,true);stepOnce();DBG.press(1,5,false);pr=true;continue}stepOnce();kind??=b.mv.ctr?.kind;
     if(a.mv.st==='down'&&a.mv.down.set)break}({kind,n:b.stats.redirects-r0,ast:a.mv.st,dmg:Math.round(100-a.hp),bhp:b.hp})`);
  step('Reverse on a flying kick: the air redirect', red.kind === 'redir' && red.n === 1 && red.ast === 'down' && red.dmg === settings0('duelRedirDmg') && red.bhp === 100, `${red.dmg} damage to the flyer`);
  const spl = await dbg(`DBG.reset(1.4);${ab}b.x=duelArena().x1-1.6*U;a.x=b.x-1.4*U;snapPrev();let s0=a.stats.wallSplats,w0=a.stats.throwsIntoWall,sp=false;DBG.grab(0);
    for(let g=0;g<900;g++){stepOnce();sp||=!!b.mv.down?.splat;if(b.mv.st==='down'&&!b.mv.down.pin&&!b.mv.down.splat&&b.mv.down.set&&!a.mv.ctr)break}
    ({sp,n:a.stats.wallSplats-s0,wall:a.stats.throwsIntoWall-w0,lan:b.mv.down&&ragLanded(b.mv.down.rg),dmg:Math.round(100-b.hp)})`);
  step('a grab thrown into the fence: a wall-splat', spl.sp && spl.n === 1 && spl.wall === 1 && spl.dmg === settings0('duelDmgGrab') + settings0('duelSplatDmg'), `${spl.dmg} damage, on its ${spl.lan}`);
  // K08's Duel camera: Fixed holds one shot with the whole arena in view; Framing follows the fighters.
  const camf = await dbg(`DBG.reset(2.2);let U=duelU(),e1=duelCam(STEP).eye.join();players[0].x-=8*U;DBG.step(.5);let e2=duelCam(STEP).eye.join(),q=duelCamFixed(),A=duelArena(),h=crR(players[0])*2.75,
    pa=M4.ap(q.vp,A.cx,0,A.cy),pb=M4.ap(q.vp,A.cx,h,A.cy),frac=Math.abs(pb[1]/pb[3]-pa[1]/pa[3])/2,
    inside=[[A.x0,A.y0],[A.x1,A.y0],[A.x0,A.y1],[A.x1,A.y1]].every(([x,y])=>{let v=M4.ap(q.vp,x,0,y);return Math.abs(v[0]/v[3])<=1&&Math.abs(v[1]/v[3])<=1});
    settings.duelCamMode='framing';duelCamReset();let f1=duelCam(STEP).eye.join();players[0].x+=8*U;duelCamReset();let f2=duelCam(STEP).eye.join();settings.duelCamMode=DEFAULTS.duelCamMode;
    ({same:e1===e2,inside,frac:+(frac*100).toFixed(1),moves:f1!==f2})`);
  step('Duel camera Fixed: one shot, the whole arena in view', camf.same && camf.inside, `a fighter ${camf.frac}% of the view's height at 1280×720`);
  step('Duel camera Framing follows the fighters', camf.moves);
  await dbg(`DBG.reset(2.2);0`);
  const ko = await dbg(`DBG.step(1);DBG.face(0,1);players[1].hp=5;DBG.attack(0);for(let g=0;g<600&&!duelKO;g++)stepOnce();
    ({alive:players[1].alive,wins:players[0].roundWins,call:$('#callout').textContent,end:roundData.at(-1)?.endReason})`);
  step('a KO: the struck fighter comes apart, P1 takes the round', !ko.alive && ko.wins === 1 && ko.call.includes('K.O.') && ko.end === 'ko', ko.call);
  const r2 = await dbg(`for(let g=0;g<4000&&duelKO;g++)stepOnce();DBG.play();({round,hp:players.map(p=>p.hp),alive:players.every(p=>p.alive)})`);
  step('next round starts fresh', r2.round === 2 && r2.alive && r2.hp.every(h => h === 100), `round ${r2.round}`);
  const dko = await dbg(`DBG.face(0,1);players[0].hp=players[1].hp=5;DBG.press(0,2,true);DBG.press(1,2,true);stepOnce();DBG.press(0,2,false);DBG.press(1,2,false);
    for(let g=0;g<600&&!duelKO;g++)stepOnce();let w=duelKO?.winner;for(let g=0;g<4000&&duelKO;g++)stepOnce();({w:w===null,round,wins:players.map(p=>p.roundWins)})`);
  step('a trade KOs both: double K.O. replays the round', dko.w && dko.round === 2 && dko.wins.join() === '1,0', `round ${dko.round}, wins ${dko.wins}`);
  const tally = await dbg(`DBG.ko(0,1);DBG.ko(0,1);({flow,phase,t:$('#tallyRound').textContent})`);
  step('first to 3: the tally', tally.flow === 'tally' && tally.t.includes('WINS THE DUEL'), tally.t);
  const aw = await dbg(`DBG.finish(0);({flow,t:$('#awTitle').textContent,aw:Object.values(matchAwards).flat().map(a=>a.id)})`);
  step('awards', aw.flow === 'awards' && aw.t.includes('WINS THE DUEL'), `${aw.t}: ${aw.aw.join(', ')}`);

  // Results JSON: the stamp and every round, with the shared and the duel's stats.
  const res = await dbg(`let r=JSON.parse(resultsJSON()),R=r.match.completedRounds,q=R[0].players[0];({id:r.id,version:r.version,again:JSON.stringify(JSON.parse(JSON.stringify(r)))===JSON.stringify(r),
    ends:R.map(d=>d.endReason).join(),need:r.match.requiredRoundWins,shared:['score','prizesBanked','prizesDropped','deaths','pushesLanded','carrierInterceptions','timeCarrying'].every(k=>k in q),
    duel:['strikes','strikesLanded','whiffs','headHits','longestString','counters','timesCountered','strikesBlocked','guardBroken','blocksBroken','chipDamage','parryWhiffs',
    'knees','kneesLanded','sweeps','flyingKicks','grabAttempts','grabsLanded','grabTechs','throwsIntoWall','legCatches','redirects','wallSplats','wallSplatted'].every(k=>k in q)})`);
  step('results JSON', res.id && res.again && res.ends === 'ko,doubleKO,ko,ko' && res.need === 3 && res.shared && res.duel, `${res.id} v${res.version}, rounds ${res.ends}`);
  const rem = await dbg(`flowAt-=FLOW_LOCK*1000;awardAction('rematch');({phase,round,wins:players.map(p=>p.roundWins),hp:players.map(p=>p.hp),flow})`);
  step('rematch', rem.phase === 'countdown' && rem.round === 1 && rem.wins.join() === '0,0' && !rem.flow, `phase ${rem.phase}`);

  // The dummy strikes on its rhythm (Steady, every 1.5 s) while a fighter stands in its range.
  const dum = await dbg(`leaveMatch('select');joined=[];settings.duelDummyAttack='steady';${k07Dummy}DBG.start(1);DBG.play();DBG.face(0,1,2.4);DBG.step(3.2);
    ({strikes:players[1].stats.strikes,hp:players[0].hp})`);
  step('the dummy attacks on its rhythm', dum.strikes >= 1 && dum.hp < 100, `${dum.strikes} strikes, P1 at ${Math.round(dum.hp)}`);
  const dd = await dbg(`settings.duelDummyAttack='off';let d=players[1],m=d.mv;DBG.face(0,1,2.4);DBG.down(1,0);let s=DBG.settle(1);let k=null;
    for(let g=0;g<900&&m.st!=='ground';g++){stepOnce();k??=m.getup?.kind}({landed:s?.landed,k,st:m.st,got:d.stats.getupPlace+d.stats.getupRoll+d.stats.getupKick})`);
  step('the dummy is knocked down and gets up', dd.landed && dd.k && dd.st === 'ground' && dd.got === 1, `landed on its ${dd.landed}, ${dd.k}`);
  // S4: told to, the dummy reverses your jab, then blocks your string.
  const drev = await dbg(`let a=players[0],d=players[1];for(let g=0;g<600&&d.mv.st!=='ground';g++)stepOnce();settings.duelDummyReverse='always';DBG.step(.5);DBG.stand(0);a.hp=100;DBG.face(0,1);
    let c0=d.stats.counters;DBG.attack(0);for(let g=0;g<600;g++){stepOnce();if(a.mv.st==='down'&&!a.mv.down.pin&&a.mv.down.set)break}({n:d.stats.counters-c0,st:a.mv.st,dmg:Math.round(100-a.hp)})`);
  step('the dummy reverses', drev.n === 1 && drev.st === 'down' && drev.dmg === settings0('duelRevDmg'), `${drev.n} reversal, ${drev.dmg} damage`);
  const dblk = await dbg(`let a=players[0],d=players[1];for(let g=0;g<900&&a.mv.st!=='ground';g++)stepOnce();settings.duelDummyReverse='off';settings.duelDummyBlock='always';DBG.step(.5);d.hp=100;DBG.face(0,1);
    let b0=d.stats.strikesBlocked;DBG.attack(0);for(let g=0;g<480;g++){let k=a.mv.atk;if(k&&k.i<2&&!k.next)DBG.attack(0);else stepOnce();if(!a.mv.atk&&g>60)break}
    settings.duelDummyBlock='off';({n:d.stats.strikesBlocked-b0,hp:+d.hp.toFixed(1)})`);
  step('the dummy blocks', dblk.n === 3 && dblk.hp > 70 && dblk.hp < 100, `${dblk.n} blocked, at ${dblk.hp}`);
  // S5: Dummy moves walks the dummy to each context move's range and throws it; it leg-catches a kick and techs a grab.
  const dmv = await dbg(`let r={};for(let mv of ['knee','sweep','flykick','grab']){settings.duelDummyAttack='steady';settings.duelDummyEvery=.5;settings.duelDummyMoves=mv;DBG.reset(3);
    let a=players[0],d=players[1],seen=null;for(let g=0;g<900;g++){stepOnce();if(d.mv.atk)seen??=DUEL_MOVES[d.mv.atk.i];if(a.mv.st==='down')break}r[mv]=seen+':'+a.mv.st}
    settings.duelDummyAttack='off';settings.duelDummyMoves='string';settings.duelDummyEvery=DEFAULTS.duelDummyEvery;DBG.reset(2.4);r`);
  step('the dummy throws the knee, sweep, flying kick and grab', dmv.knee === 'flying_knee_punch_combo:down' && dmv.sweep === 'soccer_tackle:down' && dmv.flykick === 'flying_kick:down'
    && dmv.grab === 'double_leg_takedown_attacker:down', JSON.stringify(dmv));
  const dctr = await dbg(`settings.duelDummyReverse='always';DBG.reset(2.2);let a=players[0],d=players[1],kind=null;duelStartStrike(a,2);for(let g=0;g<600;g++){stepOnce();kind??=d.mv.ctr?.kind;if(kind)break}
    settings.duelDummyReverse='off';settings.duelDummyTech='always';DBG.reset(1.4);let t0=d.stats.grabTechs;DBG.grab(0);for(let g=0;g<600;g++){stepOnce();if(a.mv.st==='down')break}
    settings.duelDummyTech='off';let r={kind,tech:d.stats.grabTechs-t0,ast:a.mv.st};DBG.reset(2.4);r`);
  step('the dummy leg-catches a kick and techs a grab', dctr.kind === 'leg' && dctr.tech === 1 && dctr.ast === 'down', JSON.stringify(dctr));

  // K08: the dummy's 25% rolls (both on 25%: a quarter reversed, a quarter blocked).
  const rolls = await dbg(`let q=players[0],d=players[1],c={rev:0,blk:0,none:0};DBG.reset(2.4);settings.duelDummyReverse=settings.duelDummyBlock='quarter';
    for(let n=0;n<4000;n++){q.mv.atk={i:0,n:1e6+n};d.mv.def=duelDefFresh();d.mv.stun=0;duelDummyDef(d);c[d.mv.def.plan||'none']++}q.mv.atk=null;
    settings.duelDummyReverse=settings.duelDummyBlock='off';DBG.reset(2.4);c`);
  step('Dummy reverses and blocks 25%: a quarter each', Math.abs(rolls.rev / 4000 - .25) < .03 && Math.abs(rolls.blk / 4000 - .25) < .03, JSON.stringify(rolls));
  // K08's Spar (the defaults): it moves, strings every strike, throws context moves and runs, through its own controls.
  const spar = await dbg(`leaveMatch('select');joined=[];for(let k of ['duelDummyAttack','duelDummyMoves','duelDummyReverse','duelDummyBlock','duelDummyTech'])settings[k]=DEFAULTS[k];
    DBG.start(1);DBG.play();let a=players[0],d=players[1],U=duelU(),clips=new Set(),ctx=new Set(),maxK=0,ran=false,path=0,lx=d.x,ly=d.y,ds=[];
    for(let g=0;g<60/STEP;g++){a.hp=1e9;stepOnce();let k=d.mv.atk;if(k){clips.add(DUEL_MOVES[k.i]);if(k.i<3)maxK=Math.max(maxK,k.str.k)}if(d.mv.plan)ctx.add(d.mv.plan.move);
     ran||=d.mv.run;path+=len(d.x-lx,d.y-ly);lx=d.x;ly=d.y;if(g%30===0&&!k&&!d.mv.plan&&d.mv.st==='ground'&&a.mv.st==='ground')ds.push(len(a.x-d.x,a.y-d.y)/U)}
    ds.sort((x,y)=>x-y);({moves:settings.duelDummyMoves,clips:[...clips],ctx:[...ctx],maxK,ran,path:+(path/U).toFixed(1),med:+(ds[ds.length>>1]||0).toFixed(1),phase})`);
  step('Spar is the default: it moves and keeps near', spar.moves === 'spar' && spar.path > 20 && spar.med > 1.5 && spar.med < 5, `${spar.path} R walked, median ${spar.med} R apart`);
  step('Spar strings mixed strikes, more than one hit', ['left_jab', 'right_hook', 'roundhouse_kick'].filter(c => spar.clips.includes(c)).length >= 2 && spar.maxK >= 2, `${spar.clips.join(', ')}; longest ${spar.maxK}`);
  step('Spar throws context moves', spar.ctx.length >= 1, `${spar.ctx.join(', ')}, ran ${spar.ran}`);
  const sparK = await dbg(`DBG.reset(3);let a=players[0],d=players[1],ran=false,mv=null;d.mv.plan={move:'knee',ph:'range',t:0};
    for(let g=0;g<4/STEP&&!mv;g++){a.hp=100;stepOnce();ran||=d.mv.run;if(d.mv.atk)mv=DUEL_MOVES[d.mv.atk.i]}({ran,mv,run:duelRunButton()})`);
  step("Spar's knee holds Run (its own controls)", sparK.ran && sparK.run && sparK.mv === 'flying_knee_punch_combo', JSON.stringify(sparK));
  // N1: a dummy match through the tally to the ratings (one card, the human's; none for the dummy) and the awards.
  const rate = await dbg(`leaveMatch('select');joined=[];settings.duelDummyAttack='off';${k07Dummy}DBG.start(1);DBG.ko(0,1);DBG.ko(0,1);DBG.ko(0,1);let t=flow;flowAt-=FLOW_LOCK*1000;flowContinue();
    let f=flow,cards=$$('#rtCards .rt-card').length;flowAt-=FLOW_LOCK*1000;for(let n=0;n<4;n++)rateStep(players[0],{act:true});({t,f,cards})`);
  await sleep(700);
  const rate2 = await dbg(`({flow,by:Object.keys(mlog?.ratings?.byPlayer||{}).length,aw:$('#awTitle').textContent})`);
  step('a dummy match: tally, one ratings card, then the awards', rate.t === 'tally' && rate.f === 'ratings' && rate.cards === 1 && rate2.flow === 'awards' && rate2.by === 1,
    `${rate.t} → ${rate.f} (${rate.cards} card) → ${rate2.flow}: ${rate2.aw}`);
  const back = await dbg(`leaveMatch('menu');({live:matchLive,menu:$('#mainMenu').classList.contains('active')})`);
  step('back to the main menu', back.menu && !back.live, back.live ? 'match still live' : '');
  const lab4 = await dbg(`DBG.lab('fighting_idle',0,{cam:'side'});$('#labRevStrike').value='2';$('#labRev').click();let n=0;while(lab.rev&&n<900){labRevStep(1/60);n++}
    let info=$('#labRevInfo').textContent;$('#labBlockPose').value='block';$('#labBlockShow').click();let bp=lab.pl.clip;$('#labBack').click();({info,bp,s:settings.duelBlockPose})`);
  step('Anim Lab: Reversal throws the caught roundhouse; Block pose shows', /leg-catch .*landed on its back/.test(lab4.info) && lab4.bp === 'block' && lab4.s === 'block', lab4.info);
  // S5: the Lab's redirect, Grab (with Fence: a splat) and the knee's sphere on the knee.
  const lab5 = await dbg(`DBG.lab('fighting_idle',0,{cam:'side'});$('#labRevStrike').value='8';$('#labRev').click();let n=0;while(lab.rev&&n<1500){labRevStep(1/60);n++}let red=$('#labRevInfo').textContent;
    $('#labFence').checked=true;$('#labGrab').click();n=0;while(lab.grab&&n<1500){labGrabStep(1/60);n++}let grab=$('#labGrabInfo').textContent;$('#labFence').checked=false;
    let k=DBG.lab('flying_knee_punch_combo',26,{cam:'side'});$('#labBack').click();({red,grab,limb:k.move.limb})`);
  step('Anim Lab: the redirect, Grab into the fence, the knee sphere', /^redirect .*landed/.test(lab5.red) && /SPLAT!/.test(lab5.grab) && lab5.limb === 'knR', `${lab5.red}; ${lab5.grab}`);
  await dbg(`settings.duelBlockPose=DEFAULTS.duelBlockPose;0`);
  const kbr = await dbg(`openKeybinds('menu');let t=$('#kbTable').textContent;settings.duelStrikeButtons='one';settings.duelRunInput='auto';renderKeybinds();let t1=$('#kbTable').textContent;closeKeybinds();
    settings.duelStrikeButtons=DEFAULTS.duelStrikeButtons;settings.duelRunInput=DEFAULTS.duelRunInput;renderControls();let c=$('#ctlTable').textContent;
    ({rb:/RB/.test(t),phase:/Phase/.test(t),k08:['Run','Jab','Hook','Kick'].every(w=>t.includes(w))&&/LT/.test(t),one:!/Hook|Kick|Run/.test(t1)&&t1.includes('Attack'),card:/Strikes/.test(c)&&/Run/.test(c)})`);
  step('Key Bindings: one Reverse / Block pad cell, no Phase', kbr.rb && !kbr.phase);
  step('Key Bindings: Run, Jab, Hook and Kick slots (One and Auto hide them); the Controls card', kbr.k08 && kbr.one && kbr.card, JSON.stringify(kbr));
  const rows = await dbg(`let ks=DUEL_TAB.secs.flatMap(s=>s.rows).map(r=>r.k).filter(Boolean);({miss:ks.filter(k=>DEFAULTS[k]===undefined),k08:['duelRunInput','duelStrikeButtons','duelCamMode','duelCamFixMargin','duelSparMin','duelSparMax','duelKneeRun'].every(k=>ks.includes(k))})`);
  step('Settings › Duel: every row has a default, the K08 rows are there', !rows.miss.length && rows.k08, rows.miss.join(', '));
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
