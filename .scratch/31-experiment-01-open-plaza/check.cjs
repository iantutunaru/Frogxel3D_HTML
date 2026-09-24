// Isolated function checks for Experiment 31-01, not a browser playthrough. Run from the repository root.
const fs = require('node:fs');
const html = fs.readFileSync('prototypes/31-experiment-01-open-plaza.html', 'utf8');
const source = html.split('<script>')[1].split("document.addEventListener('visibilitychange'")[0].replace('(()=>{', '');
new Function(html.split('<script>')[1].split('</script>')[0]); // whole-script syntax
const controls = new Map([...html.matchAll(/<input data-setting="([^"]+)"[^>]*>/g)].map(m => [m[1], Object.fromEntries([...m[0].matchAll(/([\w-]+)="([^"]*)"/g)].map(a => [a[1], a[2]]))]));
// A canvas context that accepts every call, so the draw path runs without a browser.
const noop = new Proxy(function () {}, { get: (t, k) => k === Symbol.toPrimitive ? () => 0 : noop, apply: () => noop, set: () => true });
const canvas = { getContext: () => noop, width: 500, height: 84, classList: { add() {}, remove() {}, contains: () => false } };
const document = { querySelector: s => { const k = s.match(/data-setting="?([^"\]]+)"?/); return k ? controls.get(k[1]) : canvas; }, querySelectorAll: () => [] };
const p31 = JSON.parse(JSON.stringify({ riverWidth: 90, boatCount: 12, boatSpeed: 110, bollardsEnabled: true, bollardDelay: .5, islandGapWidth: 120, parkSpurLength: 100, bollardLineOpacity: .3, dashTargetForgiveness: 1, dashSpeed: 1200 }));
const results = {};
new Function('document', 'navigator', 'performance', 'requestAnimationFrame', 'cancelAnimationFrame', 'setTimeout', 'results', 'p31', source + `
audioOn=false;toast=()=>{};placePrizeSlots();
const check=(name,value)=>{results[name]=value};
let input={};inputFor=p=>({x:0,y:0,push:false,dash:false,drop:false,...(input[p.id]||{})});
const reset=()=>{settings={...DEFAULTS};phase='regulation';placePrizeSlots();prizes=[];spawnQueue=[];poofs=[];players=[];cars=[];input={}};
const player=(id,x,y,fx,fy)=>{let p=makePlayer({slot:id,type:'keyboard',keyset:0},id);Object.assign(p,{x,y,fx,fy,protected:false});return p};

check('Default settings round trip',JSON.stringify(validateSettings(JSON.parse(JSON.stringify(DEFAULTS))).settings)===JSON.stringify(DEFAULTS));
{let r=validateSettings(p31);check('Prototype 31 import: removed keys ignored, shared keys kept',{skipped:r.skipped,adjusted:r.adjusted,dashSpeed:r.settings.dashSpeed,removedPresent:Object.keys(p31).filter(k=>k!=='dashSpeed'&&k in r.settings)})}
check('Results JSON prototype',JSON.parse(resultsJSON()).prototype);
check('Stats have no water fields',Object.keys(freshStats()).filter(k=>/drown|boat|splash|unsafe/i.test(k)));
check('Shared stats present',['score','prizesBanked','prizesDropped','deaths','pushesLanded','carrierInterceptions','timeCarrying'].every(k=>k in freshStats()));

// 1. A 3-point carrier dashes north across the former channel south of the top island: a full, straight dash.
reset();{let p=player(0,900,480,0,-1);p.carry={tier:3,r:19,slotId:'center'};players=[p];input[0]={dash:true};updatePlayers(STEP);input[0]={};
 // The dash moves once per whole simulation step, as in Prototype 31.
 for(let i=0;i<40;i++)updatePlayers(STEP);let expected=Math.floor(DASH_DURATION/STEP)*STEP*settings.dashSpeed*dashWeightFor(p);
 check('Carrier dash across former water',{travelled:+(480-p.y).toFixed(1),expected:+expected.toFixed(1),x:p.x,alive:p.alive,stillCarrying:!!p.carry})}

// 2. Walking over the former river and pond: no bank blocks the way.
reset();{let p=player(0,900,560,0,-1);players=[p];input[0]={y:-1};for(let i=0;i<240;i++)updatePlayers(STEP);check('Walk across former channel',{y:+p.y.toFixed(1),alive:p.alive})}

// 3. A push from standing sends the target the push-preview distance with no drowning anywhere.
reset();{let a=player(0,600,900,1,0),b=player(1,660,900,1,0);players=[a,b];input[0]={push:true};updatePlayers(STEP);input[0]={};for(let i=0;i<240;i++)updatePlayers(STEP);
 check('Push lands and target survives',{landed:a.stats.pushesLanded,targetAlive:b.alive,targetMoved:+(b.x-660).toFixed(1)})}

// 4. Throws, drops and death drops stay where they land.
reset();{let p=player(0,300,300,-1,-1);p.carry={tier:1,r:13,slotId:'nw'};players=[p];throwPrize(p);let pr=prizes[0];for(let i=0;i<240&&pr.flight;i++)updatePrizes(STEP);
 check('Throw into the former NW river rests on land',{x:+pr.x.toFixed(1),y:+pr.y.toFixed(1),loose:pr.loose})}
reset();{let p=player(0,1100,400,0,1);p.carry={tier:1,r:13,slotId:'ne'};players=[p];dropPrize(p,true);let pr=prizes[0];check('Manual drop behind the carrier',{x:pr.x,y:pr.y,loose:pr.loose})}
reset();{let p=player(0,1250,550,0,1);p.carry={tier:3,r:19,slotId:'center'};players=[p];die(p,'traffic');let pr=prizes[0];check('Carrier death drops at the death spot',{x:pr.x,y:pr.y,loose:pr.loose,deaths:p.stats.deaths})}

// 5. Cars hit players on the road but not on the median; the tunnel mouth is the arena edge.
reset();{seedTraffic();let car=cars.find(c=>c.x>400&&c.x<1400&&c.y>400&&c.y<1400);let p=player(0,car.x,car.y,0,1),q=player(1,900,900,0,1);players=[p,q];cars=[car,{...car,x:900,y:900}];checkTrafficHits();
 check('Traffic kills on the road, spares the median',{roadAlive:p.alive,medianAlive:q.alive})}
reset();seedTraffic();check('Tunnel mouths (route distance to the arena edge)',trafficLanes.map(l=>tunnelExit(l.route)));
check('Next car emergence is finite',trafficLanes.every(l=>Number.isFinite(nextEmergence(l))));

// 6. Loose timer: a prize at its spawn has no timer; one away from it expires and respawns in regulation.
reset();{let pr={tier:1,slotId:'nw',x:prizeSlots[0].x,y:prizeSlots[0].y,r:13,lastHolder:-1,lock:0,lockPlayer:-1,repickBlockedFor:-1,flight:null,loose:null};startLooseTimer(pr);check('No timer at spawn',pr.loose)}
reset();{let pr={tier:1,slotId:'nw',x:500,y:500,r:13,lastHolder:-1,lock:0,lockPlayer:-1,repickBlockedFor:-1,flight:null,loose:null};prizes=[pr];startLooseTimer(pr);for(let i=0;i<Math.ceil(settings.looseReturnTime/STEP)+2;i++)updatePrizes(STEP);check('Loose prize expires and requeues',{inPlay:prizes.length,queued:spawnQueue.length,poofs:poofs.length})}

// 7. A scripted four-player round with random inputs runs to the end, and every draw and HUD path runs without errors.
reset();{let err=null,rand=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(7);
 try{players=[0,1,2,3].map(i=>makePlayer({slot:i,type:'keyboard',keyset:0},i));settings.regulation=20;settings.finalDelivery=10;
  startRound=startRound;show=()=>{};updateHUD=()=>{};banner=()=>{};
  startRound();cancelAnimationFrame(raf);
  for(let step=0;step<120*40&&phase!=='roundEnd';step++){for(let p of players)input[p.id]={x:rand()*2-1,y:rand()*2-1,push:rand()<.02,dash:rand()<.02,drop:rand()<.005};simulate(STEP);if(step%30===0)draw()}
  drawSpawnPreview();drawPreviews()}catch(e){err=e.stack.split('\\n').slice(0,3).join(' | ')}
 check('Scripted round',{err,phase,round:roundData.length,scores:players.map(p=>p.score),deaths:players.map(p=>p.stats.deaths),dashes:players.map(p=>p.stats.dashes),exportedRounds:JSON.parse(resultsJSON()).match.completedRounds.length})}
`)(document, { getGamepads: () => [] }, { now: () => 0 }, () => 0, () => {}, () => 0, results, p31);
for (const [k, v] of Object.entries(results)) console.log(k.padEnd(56), JSON.stringify(v));
