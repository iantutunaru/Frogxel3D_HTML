// Isolated function checks only; no browser playthrough or prototype modification.
const fs = require('node:fs');
const vm = require('node:vm');
const html = fs.readFileSync('prototypes/30-integration.html', 'utf8');
const source = html.match(/<script>([\s\S]*?)<\/script>/)[1];
new vm.Script(source);
const controls = new Map([...html.matchAll(/<input data-setting="([^"]+)"[^>]*>/g)].map(m => [m[1], Object.fromEntries([...m[0].matchAll(/([\w-]+)="([^"]*)"/g)].map(a => [a[1], a[2]]))]));
const noop = () => {};
const context = new Proxy({}, { get: () => noop, set: () => true });
const element = () => ({ classList: { contains: () => false, add: noop, remove: noop, toggle: noop }, getContext: () => context, dataset: {}, style: {}, querySelector: () => null });
const elements = new Map();
const document = { addEventListener: noop, querySelectorAll: () => [], querySelector: s => {
  const key = s.match(/data-setting="([^"]+)"/);
  if (key) return controls.get(key[1]);
  if (!elements.has(s)) elements.set(s, element());
  return elements.get(s);
}};
const sandbox = { document, window: { addEventListener: noop }, navigator: { getGamepads: () => [] }, performance, console, setInterval: noop, setTimeout: noop, clearTimeout: noop, requestAnimationFrame: noop, cancelAnimationFrame: noop, Element: class {} };
vm.createContext(sandbox);
vm.runInContext(source.replace('renderJoin();bindSettings();', 'globalThis.inspect = code => eval(code); audioOn=false; rebuildWater(); rebuildBollardGeometry();'), sandbox);
const run = code => sandbox.inspect(code);
console.log('JavaScript syntax: PASS');
console.log('Default settings round trip:', run('JSON.stringify(validateSettings(JSON.parse(JSON.stringify(DEFAULTS))).settings)===JSON.stringify(DEFAULTS)'));
console.log('Results JSON round trip:', run('JSON.parse(resultsJSON()).prototype'));
console.log('Guided dash cancellation with push:', run(`(() => {
 players=[makePlayer({slot:0,type:'keyboard',keyset:0},0)];
 let p=players[0]; Object.assign(p,{x:900,y:450,protected:false,fx:0,fy:-1,dashT:.13});
 p.dashGuide={elapsed:0,startX:900,startY:450,lastSafeX:900,lastSafeY:450,fromBoat:null,support:{type:'ground',x:900,y:300},complete:false};
 beginPushLunge(p);
 walls.push({x:850,y:410,w:100,h:20});
 try { updatePlayers(STEP); return 'no error'; } catch(e) { return e.message; } finally { walls.length=0; }
})()`));
console.log('River preview versus real planner:', run(`(() => {
 settings={...DEFAULTS,dashSpeed:900}; boats=[]; walls.length=0;
 let p=makePlayer({slot:0,type:'keyboard',keyset:0},0);
 Object.assign(p,{x:900,y:413,fx:0,fy:-1,protected:false});
 let range=settings.dashSpeed*DASH_DURATION;
 return {range,previewNeeds:settings.riverWidth+PLAYER_R,previewSaysClears:range>=settings.riverWidth+PLAYER_R,planner:planWaterDash(p,range).mode};
})()`));
console.log('Death drop at original spawn in Final Delivery:', run(`(() => {
 settings={...DEFAULTS}; boats=[]; phase='final'; placePrizeSlots();
 let p=makePlayer({slot:0,type:'keyboard',keyset:0},0); players=[p];
 Object.assign(p,{x:900,y:900,protected:false});
 let pr={x:900,y:900,safeX:900,safeY:900,slotId:'center',tier:3,r:19,lock:0}; prizes=[pr];
 pickPrize(p,pr); die(p,'traffic');
 let before={x:pr.x,y:pr.y,loose:pr.loose}; updatePrizes(15.01);
 return {before,prizeRemains:prizes.includes(pr),timeouts:p.stats.prizesTimedOut};
})()`));
console.log('Bollards after thrower death:', run(`(() => {
 settings={...DEFAULTS}; players=[makePlayer({slot:0,type:'keyboard',keyset:0},0)];
 players[0].alive=false; prizes=[{lastHolder:0,flight:{remaining:200},x:900,y:900,r:13}];
 bollardStates[0]={mode:'up',time:0}; updateBollards(.51);
 return {mode:bollardStates[0].mode,prizeStillFlying:!!prizes[0].flight};
})()`));
console.log('Final-step freeze and exported score consistency:', run(`(() => {
 settings={...DEFAULTS}; players=[makePlayer({slot:0,type:'keyboard',keyset:0},0),makePlayer({slot:1,type:'keyboard',keyset:1},1)];
 players[0].score=players[0].stats.score=2;
 Object.assign(players[1],{x:1674,y:900,carry:{tier:3,slotId:'center'}});
 phase='final'; phaseTime=STEP; roundWinner=null; roundDraw=false; roundData=[];
 simulate(STEP); let data=JSON.parse(resultsJSON());
 return {phase,live:players.map(p=>p.score),exported:data.match.completedRounds[0].players.map(p=>p.score),winner:data.match.completedRounds[0].winner};
})()`));
console.log('Throw launch crossing open water:', run(`(() => {
 settings={...DEFAULTS,bollardsEnabled:false}; phase='regulation';
 bollardStates=Array.from({length:4},()=>({mode:'down',time:0})); rebuildActiveBollards();
 let b={id:0,x:900,y:350,angle:Math.PI,turn:0}; boats=[b];
 let p=makePlayer({slot:0,type:'keyboard',keyset:0},0);
 Object.assign(p,{x:900,y:350,boat:b,boatA:0,boatC:0,fx:0,fy:-1,protected:false}); players=[p];
 p.carry={tier:1,r:13,slotId:'nw',safeX:prizeSlots[0].x,safeY:prizeSlots[0].y}; prizes=[];
 let crossesOpenWater=inWater(900,315)&&!boatUnder(900,315);
 throwPrize(p); let launch={x:prizes[0].x,y:prizes[0].y};
 for(let i=0;i<30;i++)updatePrizes(STEP);
 return {crossesOpenWater,launch,landed:{x:prizes[0].x,y:prizes[0].y},spawn:{x:prizeSlots[0].x,y:prizeSlots[0].y},splashes:p.stats.prizesSplashed};
})()`));
