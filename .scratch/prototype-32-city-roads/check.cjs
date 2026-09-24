// Isolated function checks for Prototype 32, not a browser playthrough. Run from the repository root.
const fs = require('node:fs');
const html = fs.readFileSync('prototypes/32-integration.html', 'utf8');
const source = html.split('<script>')[1].split("document.addEventListener('visibilitychange'")[0].replace('(()=>{', '');
new Function(html.split('<script>')[1].split('</script>')[0]); // whole-script syntax
const controls = new Map([...html.matchAll(/<input data-setting="([^"]+)"[^>]*>/g)].map(m => [m[1], Object.fromEntries([...m[0].matchAll(/([\w-]+)="([^"]*)"/g)].map(a => [a[1], a[2]]))]));
// A canvas context that accepts every call, so the draw path runs without a browser.
const noop = new Proxy(function () {}, { get: (t, k) => k === Symbol.toPrimitive ? () => 0 : noop, apply: () => noop, set: () => true });
const canvas = { getContext: () => noop, width: 500, height: 84, classList: { add() {}, remove() {}, contains: () => false } };
const document = { querySelector: s => { const k = s.match(/data-setting="?([^"\]]+)"?/); return k ? controls.get(k[1]) : canvas; }, querySelectorAll: () => [] };
// Experiment 31-01 settings, including keys this prototype removed.
const older = { parkPrizeDistance: 815, medianPrizeDistance: 885, prizeDelayNE: 4, prizeDelaySW: 4, riverWidth: 90, dashSpeed: 1200, carSpeed: 200 };
const results = {};
new Function('document', 'navigator', 'performance', 'requestAnimationFrame', 'cancelAnimationFrame', 'setTimeout', 'results', 'older', source + `
audioOn=false;toast=()=>{};placePrizeSlots();
const check=(name,value)=>{results[name]=value};
const r1=v=>+v.toFixed(1);
let input={};inputFor=p=>({x:0,y:0,push:false,dash:false,drop:false,...(input[p.id]||{})});
const reset=()=>{settings={...DEFAULTS};phase='regulation';placePrizeSlots();prizes=[];spawnQueue=[];poofs=[];players=[];cars=[];input={}};
const player=(id,x,y,fx,fy)=>{let p=makePlayer({slot:id,type:'keyboard',keyset:0},id);Object.assign(p,{x,y,fx,fy,protected:false});return p};

check('Default settings round trip',JSON.stringify(validateSettings(JSON.parse(JSON.stringify(DEFAULTS))).settings)===JSON.stringify(DEFAULTS));
{let r=validateSettings(older);check('Older import: removed keys ignored, shared keys kept',{skipped:r.skipped,adjusted:r.adjusted,dashSpeed:r.settings.dashSpeed,carSpeed:r.settings.carSpeed,cornerCarSpeed:r.settings.cornerCarSpeed,removedPresent:Object.keys(older).filter(k=>!(k in DEFAULTS)&&k in r.settings)})}
{let r=validateSettings({cornerRoadDistance:843.2,cornerPrizeDistance:2000,cornerCarSpawnInterval:.01});check('New settings snap to their controls',r.adjusted)}
check('Results JSON prototype',JSON.parse(resultsJSON()).prototype);
check('Shared stats present',['score','prizesBanked','prizesDropped','deaths','pushesLanded','carrierInterceptions','timeCarrying','prizesTimedOut'].every(k=>k in freshStats()));

// 1. Layout geometry at defaults.
reset();
check('Avenue half-width and lane centres',{half:MAIN_ROAD_HALF,lanes:MAIN_LANES});
check('Corner street centres',cornerRoadCenters().map(c=>[r1(c.x),r1(c.y)]));
{let g=roadClearances();check('Clearances (street→pad, avenue→pad, triangle leg)',[r1(g.cornerToBase),r1(g.mainToBase),r1(g.triangleLeg)])}
check('Prize slots',prizeSlots.map(s=>[s.id,r1(s.x),r1(s.y)]));
{let nw=prizeSlots[0],leg=roadClearances().triangleLeg;check('NW prize: distance to walls vs to street edge',[r1(nw.x),r1((leg-nw.x-nw.y)/Math.SQRT2)])}

// 2. Traffic lanes: 6 avenue + 4 corner, every lane has a half-turn twin running the mirrored route.
reset();seedTraffic();
check('Lane counts',{main:trafficLanes.filter(l=>l.kind===MAIN_TRAFFIC).length,corner:trafficLanes.filter(l=>l.kind===CORNER_TRAFFIC).length});
{let twin=l=>trafficLanes.find(m=>m!==l&&m.kind===l.kind&&l.route.points.every((p,i)=>{let q=m.route.points[i];return Math.abs(p.x+q.x-W)<.01&&Math.abs(p.y+q.y-H)<.01}));check('Every lane has a half-turn twin',trafficLanes.every(l=>twin(l)))}
{let mirror=l=>trafficLanes.find(m=>m.kind===l.kind&&l.route.points.every((p,i)=>{let q=m.route.points.at(-1-i);return Math.abs(p.x-q.y)<.01&&Math.abs(p.y-q.x)<.01}));check('Every lane mirrors across the NW–SE diagonal (reversed)',trafficLanes.every(l=>mirror(l)))}
check('Corner lane offsets from street centre',trafficLanes.filter(l=>l.kind===CORNER_TRAFFIC).map(l=>{let c=cornerRoadCenters().sort((a,b)=>Math.hypot(a.x-l.route.points[60].x,a.y-l.route.points[60].y)-Math.hypot(b.x-l.route.points[60].x,b.y-l.route.points[60].y))[0];return r1(Math.hypot(l.route.points[60].x-c.x,l.route.points[60].y-c.y))}));
check('Tunnel mouths (route distance to the arena edge)',trafficLanes.map(l=>r1(tunnelExit(l.route))));
check('Corner routes start and end off-arena',trafficLanes.filter(l=>l.kind===CORNER_TRAFFIC).every(l=>[l.route.points[0],l.route.points.at(-1)].every(p=>p.x<-40||p.y<-40||p.x>W+40||p.y>H+40)));
check('Next car emergence is finite',trafficLanes.every(l=>Number.isFinite(nextEmergence(l))));
check('Zebra stripes symmetric',roadStrips().map(r=>{let s=zebraStripeCentres(r).sort((a,b)=>a-b);return{count:s.length,symmetric:s.every((v,i)=>Math.abs(v+s[s.length-1-i])<1e-9),outer:s.at(-1)+ZEBRA_STRIPE/2,half:r.half}}));

// 3. Corner cars move at the corner speed; avenue cars at the avenue speed.
reset();settings.cornerCarSpeed=300;seedTraffic();{let c=cars.find(c=>c.lane.kind===CORNER_TRAFFIC),m=cars.find(c=>c.lane.kind===MAIN_TRAFFIC),cp=c.progress,mp=m.progress;updateTraffic(.5);check('Lane speeds (corner, avenue)',[r1((c.progress-cp)/.5),r1((m.progress-mp)/.5)])}

// 4. A corner-street car kills; the corner prize triangle and the plaza are safe from it.
reset();seedTraffic();{let car=cars.find(c=>c.lane.kind===CORNER_TRAFFIC&&c.x>100&&c.y>100&&c.x<W-100&&c.y<H-100);let p=player(0,car.x,car.y,0,1),q=player(1,prizeSlots[0].x,prizeSlots[0].y,0,1);players=[p,q];cars=[car];checkTrafficHits();check('Corner car kills on its street',{streetAlive:p.alive,prizeSpotAlive:q.alive})}
reset();seedTraffic();{let car=cars.find(c=>c.lane.kind===MAIN_TRAFFIC&&c.x>400&&c.x<1400&&c.y>400&&c.y<1400);let p=player(0,car.x,car.y,0,1),q=player(1,900,900,0,1);players=[p,q];cars=[car,{...car,x:900,y:900}];checkTrafficHits();check('Avenue kills on the road, spares the median',{roadAlive:p.alive,medianAlive:q.alive})}

// 5. Corner prize distance clamps against the street and the walls, and follows the street.
reset();settings.cornerPrizeDistance=885;placePrizeSlots();check('Prize clamped from 885 (street at 840)',[r1(cornerPrizeEffectiveDistance()),r1(prizeSlots[0].x)]);
settings.cornerRoadDistance=1000;placePrizeSlots();check('Prize clamped with street at 1000',[r1(cornerPrizeEffectiveDistance()),r1(prizeSlots[0].x),r1(roadClearances().triangleLeg)]);
settings.cornerRoadDistance=760;settings.cornerPrizeDistance=1185;placePrizeSlots();check('Street at 760: pad clearance, deepest prize',[r1(roadClearances().cornerToBase),r1(prizeSlots[0].x)]);

// 6. A carrier's prize rests where the carrier died, even on a street.
reset();{let p=player(0,prizeSlots[0].x+150,prizeSlots[0].y+150,0,1);p.carry={tier:1,r:13,slotId:'nw'};players=[p];die(p,'traffic');let pr=prizes[0];check('Carrier death drops at the death spot',{x:r1(pr.x),y:r1(pr.y),loose:pr.loose})}

// 7. Loose timer at spawn and away from it.
reset();{let pr={tier:1,slotId:'nw',x:prizeSlots[0].x,y:prizeSlots[0].y,r:13,lastHolder:-1,lock:0,lockPlayer:-1,repickBlockedFor:-1,flight:null,loose:null};startLooseTimer(pr);check('No timer at spawn',pr.loose)}
reset();{let pr={tier:1,slotId:'se',x:1300,y:1300,r:13,lastHolder:-1,lock:0,lockPlayer:-1,repickBlockedFor:-1,flight:null,loose:null};prizes=[pr];startLooseTimer(pr);for(let i=0;i<Math.ceil(settings.looseReturnTime/STEP)+2;i++)updatePrizes(STEP);check('Loose prize expires and requeues',{inPlay:prizes.length,queued:spawnQueue.map(q=>q.id)})}

// 8. A scripted four-player round with random inputs runs to the end, and every draw and preview path runs.
reset();{let err=null,rand=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(7);
 try{players=[0,1,2,3].map(i=>makePlayer({slot:i,type:'keyboard',keyset:0},i));settings.regulation=20;settings.finalDelivery=10;
  show=()=>{};updateHUD=()=>{};banner=()=>{};
  startRound();cancelAnimationFrame(raf);
  for(let step=0;step<120*40&&phase!=='roundEnd';step++){for(let p of players)input[p.id]={x:rand()*2-1,y:rand()*2-1,push:rand()<.02,dash:rand()<.02,drop:rand()<.005};simulate(STEP);if(step%30===0)draw()}
  drawSpawnPreview();drawRoadPreview();drawPreviews()}catch(e){err=e.stack.split('\\n').slice(0,3).join(' | ')}
 check('Scripted round',{err,phase,round:roundData.length,scores:players.map(p=>p.score),deaths:players.map(p=>p.stats.deaths),exportedRounds:JSON.parse(resultsJSON()).match.completedRounds.length})}
`)(document, { getGamepads: () => [] }, { now: () => 0 }, () => 0, () => {}, () => 0, results, older);
for (const [k, v] of Object.entries(results)) console.log(k.padEnd(58), JSON.stringify(v));
