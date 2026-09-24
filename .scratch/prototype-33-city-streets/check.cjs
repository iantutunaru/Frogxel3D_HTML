// Isolated function checks for Prototype 33, not a browser playthrough. Run from the repository root.
const fs = require('node:fs');
const html = fs.readFileSync('prototypes/33-integration.html', 'utf8');
const source = html.split('<script>')[1].split("document.addEventListener('visibilitychange'")[0].replace('(()=>{', '');
new Function(html.split('<script>')[1].split('</script>')[0]); // whole-script syntax
const controls = new Map([...html.matchAll(/<input data-setting="([^"]+)"[^>]*>/g)].map(m => [m[1], Object.fromEntries([...m[0].matchAll(/([\w-]+)="([^"]*)"/g)].map(a => [a[1], a[2]]))]));
// A canvas context that accepts every call, so the draw path runs without a browser.
const noop = new Proxy(function () {}, { get: (t, k) => k === Symbol.toPrimitive ? () => 0 : noop, apply: () => noop, set: () => true });
const canvas = { getContext: () => noop, width: 500, height: 84, dataset: {}, classList: { add() {}, remove() {}, contains: () => false } };
const document = { querySelector: s => { const k = s.match(/data-setting="?([^"\]]+)"?/); return k ? controls.get(k[1]) : canvas; }, querySelectorAll: () => [], createElement: () => ({ ...canvas }) };
// Prototype 32 defaults, which lack every new key.
const older = { regulation: 180, cornerRoadDistance: 840, cornerPrizeDistance: 1070, carSpeed: 160, cornerCarSpeed: 160, dashSpeed: 1080 };
const results = {};
new Function('document', 'navigator', 'performance', 'requestAnimationFrame', 'cancelAnimationFrame', 'setTimeout', 'results', 'older', source + `
audioOn=false;toast=()=>{};placeLayout();
const check=(name,value)=>{results[name]=value};
const r1=v=>+v.toFixed(1);
let input={};inputFor=p=>({x:0,y:0,push:false,dash:false,drop:false,...(input[p.id]||{})});
const reset=()=>{settings={...DEFAULTS};phase='regulation';placeLayout();prizes=[];spawnQueue=[];poofs=[];players=[];cars=[];input={}};
const player=(id,x,y,fx,fy)=>{let p=makePlayer({slot:id,type:'keyboard',keyset:0},id);Object.assign(p,{x,y,fx,fy,protected:false,baseSlot:id});return p};
const run=(seconds,world=false)=>{for(let i=0;i<Math.round(seconds/STEP);i++){updatePlayers(STEP);if(world)updatePrizes(STEP);for(let k in input){input[k].push=false;input[k].dash=false}}};
// A piece's frame: its midpoint and the unit normal on the side away from the arena centre.
const frame=ob=>{let mx=(ob.ax+ob.bx)/2,my=(ob.ay+ob.by)/2,L=Math.hypot(ob.bx-ob.ax,ob.by-ob.ay),n=L>.01?{x:-(ob.by-ob.ay)/L,y:(ob.bx-ob.ax)/L}:norm(mx-W/2,my-H/2);if((mx-W/2)*n.x+(my-H/2)*n.y<0)n={x:-n.x,y:-n.y};return{mx,my,n}};
const side=(p,f)=>(p.x-f.mx)*f.n.x+(p.y-f.my)*f.n.y;
const clearOf=(o,r)=>!overlapsObstacle(o,r-.05,BLOCK_WALK);

check('Default settings round trip',JSON.stringify(validateSettings(JSON.parse(JSON.stringify(DEFAULTS))).settings)===JSON.stringify(DEFAULTS));
{let r=validateSettings(older);check('Prototype 32 import: new keys keep defaults',{skipped:r.skipped,adjusted:r.adjusted,newDefaults:['truckChance','sportCarSpeed','sportSpawnMultiplier','baseWallInset','solidObstacles','obstacleDensity'].every(k=>r.settings[k]===DEFAULTS[k])})}
{let r=validateSettings({truckChance:23,sportCarSpeed:1.63,baseWallInset:15.5,obstacleDensity:.7,hurdleObstacles:'no'});check('New settings snap to their controls',{adjusted:r.adjusted,skipped:r.skipped})}
check('Results JSON prototype',JSON.parse(resultsJSON()).prototype);
check('Shared and City stats present',['score','prizesBanked','prizesDropped','deaths','pushesLanded','carrierInterceptions','timeCarrying','throwsBlocked','obstacleSlams','truckDeaths','sportCarDeaths'].every(k=>k in freshStats()));

// 1. Bases: parallelograms, symmetric, same area as Prototype 32, spawn inside, inset follows the setting.
reset();
{let area=poly=>Math.abs(poly.reduce((s,p,i)=>{let q=poly[(i+1)%poly.length];return s+p.x*q.y-q.x*p.y},0))/2,same=(a,b)=>a.every(p=>b.some(q=>Math.hypot(p.x-q.x,p.y-q.y)<.01));
 check('North pad vertices',bases[0].map(p=>[r1(p.x),r1(p.y)]));
 check('Pad areas',bases.map(b=>area(b)));
 check('Pads symmetric (S = half-turn of N, W = mirror of N, E = half-turn of W)',[same(bases[2],bases[0].map(p=>({x:W-p.x,y:H-p.y}))),same(bases[3],bases[0].map(p=>({x:p.y,y:p.x}))),same(bases[1],bases[3].map(p=>({x:W-p.x,y:H-p.y})))]);
 check('Slanted sides parallel to the roads (x+y per vertex, N pad)',bases[0].map(p=>r1(p.x+p.y)));
 check('Spawns inside their pads',spawns.map((s,i)=>pointInPoly(s.x,s.y,bases[i])));
 let g=roadClearances();check('Clearances (street→pad, avenue→pad)',[r1(g.cornerToBase),r1(g.mainToBase)]);
 settings.baseWallInset=0;placeLayout();check('Inset 0: N pad wall side y',r1(bases[0][0].y));settings.baseWallInset=32;placeLayout();check('Inset 32: N pad wall side y',r1(bases[0][0].y))}
reset();{let p=player(0,spawns[0].x,spawns[0].y-BASE_DEPTH/2-10,0,1);p.carry={tier:1,r:13,slotId:'nw'};players=[p];updatePlayers(STEP);check('Carrier touching the pad edge banks',p.score)}
reset();{let s=spawns[0],p=player(0,s.x+140,s.y,0,1);p.carry={tier:1,r:13,slotId:'nw'};players=[p];updatePlayers(STEP);check('Carrier in the old rectangle corner but off the parallelogram does not bank',{touching:touchesBase(p.x,p.y,p.r,bases[0]),score:p.score})}

// 2. Obstacle layout.
reset();
{let byClass=c=>obstacles.filter(o=>o.cls===c).length;check('Sparse counts (solid, low, hurdle, total, hidden)',[byClass('solid'),byClass('low'),byClass('hurdle'),obstacles.length,hiddenObstacles]);
 let twin=(o,f)=>obstacles.some(q=>q.kind===o.kind&&[[q.ax,q.ay,q.bx,q.by],[q.bx,q.by,q.ax,q.ay]].some(([ax,ay,bx,by])=>{let a=f(o.ax,o.ay),b=f(o.bx,o.by);return Math.hypot(a.x-ax,a.y-ay)<.01&&Math.hypot(b.x-bx,b.y-by)<.01}));
 check('Every piece has a half-turn twin and a NW–SE mirror',{halfTurn:obstacles.every(o=>twin(o,(x,y)=>({x:W-x,y:H-y}))),mirror:obstacles.every(o=>twin(o,(x,y)=>({x:y,y:x})))});
 check('No piece touches a road, pad, prize ring or wall',obstacles.every(obstacleFits));
 check('Nearest piece to any pad (edge gap)',r1(Math.min(...obstacles.flatMap(o=>capsuleSamples(o).map(p=>Math.min(...bases.map(b=>polyDistance(p.x,p.y,b)))-o.r)))));
 settings.obstacleDensity=1;placeLayout();check('Normal density count and hidden',[obstacles.length,hiddenObstacles]);
 settings.cornerRoadDistance=760;placeLayout();check('Street at 760: count and hidden',[obstacles.length,hiddenObstacles]);
 settings.cornerRoadDistance=1000;placeLayout();check('Street at 1000: count and hidden',[obstacles.length,hiddenObstacles]);
 settings={...DEFAULTS,hurdleObstacles:false,lowWallObstacles:false};placeLayout();check('Only Solids enabled',[...new Set(obstacles.map(o=>o.cls))])}

// 3. Class rules.
reset();
{let hedge=obstacles.find(o=>o.kind==='hedge'),f=frame(hedge),R=PLAYER_R*PLAYER_VISUAL_SCALE,start=hedge.r+R+40;
 let p=player(0,f.mx+f.n.x*start,f.my+f.n.y*start,-f.n.x,-f.n.y);players=[p];input[0]={x:-f.n.x,y:-f.n.y};run(1);check('Walking stops at a Hurdle',{side:r1(side(p,f)),clear:clearOf(p,R)});
 p=player(0,f.mx+f.n.x*(hedge.r+R+2),f.my+f.n.y*(hedge.r+R+2),-f.n.x,-f.n.y);players=[p];input={0:{dash:true}};run(.4);check('Dash crosses a Hurdle and lands clear',{side:r1(side(p,f)),clear:clearOf(p,R)});
 let bench=obstacles.find(o=>o.kind==='bench'),g=frame(bench);p=player(0,g.mx+g.n.x*(bench.r+R+2),g.my+g.n.y*(bench.r+R+2),-g.n.x,-g.n.y);players=[p];input={0:{dash:true}};run(.4);check('Dash stops at a Low wall',{side:r1(side(p,g)),clear:clearOf(p,R)});
 p=player(0,g.mx+g.n.x*(bench.r+R+10),g.my+g.n.y*(bench.r+R+10),-g.n.x,-g.n.y);p.carry={tier:1,r:13,slotId:'nw',lastHolder:-1};players=[p];input={0:{push:true}};run(1.5,true);let pr=prizes[0];check('Throw clears a Low wall',{prizeSide:r1(side(pr,g)),landed:!pr.flight,blocked:p.stats.throwsBlocked,clear:!overlapsObstacle(pr,pr.r-.05,BLOCK_WALK)});
 let lamp=obstacles.find(o=>o.kind==='lamp'),h=frame(lamp);reset();p=player(0,h.mx+h.n.x*(lamp.r+R+10),h.my+h.n.y*(lamp.r+R+10),-h.n.x,-h.n.y);p.carry={tier:1,r:13,slotId:'nw',lastHolder:-1};players=[p];input={0:{push:true}};run(1.5,true);pr=prizes[0];check('Point-blank throw into a Solid drops on the thrower side',{prizeSide:r1(side(pr,h)),distanceFromPost:r1(Math.hypot(pr.x-h.mx,pr.y-h.my)),blocked:p.stats.throwsBlocked,loose:pr.loose});
 reset();p=player(0,h.mx+h.n.x*90,h.my+h.n.y*90,-h.n.x,-h.n.y);p.carry={tier:1,r:13,slotId:'nw',lastHolder:-1};players=[p];input={0:{push:true}};run(1.5,true);pr=prizes[0];check('Thrown prize in flight stops at a Solid',{prizeSide:r1(side(pr,h)),distanceFromPost:r1(Math.hypot(pr.x-h.mx,pr.y-h.my)),blocked:p.stats.throwsBlocked});
 reset();p=player(0,g.mx+g.n.x*(bench.r+R+30),g.my+g.n.y*(bench.r+R+30),0,1);p.kx=-g.n.x*900;p.ky=-g.n.y*900;p.slamCounted=false;players=[p];run(1);check('Knockback into a Low wall slams once and stays clear',{slams:p.stats.obstacleSlams,side:r1(side(p,g)),clear:clearOf(p,R)});
 reset();p=player(0,f.mx+f.n.x*(hedge.r+R+20),f.my+f.n.y*(hedge.r+R+20),-f.n.x,-f.n.y);players=[p];input={0:{push:true}};run(.5);check('Push lunge into a Hurdle ends as a miss',{missed:p.stats.pushLungesMissed,side:r1(side(p,f)),clear:clearOf(p,R)})}

// 4. Resting prizes never stay inside furniture.
reset();{let bench=obstacles.find(o=>o.kind==='bench'),p=player(0,bench.ax,bench.ay,0,1);p.carry={tier:1,r:13,slotId:'nw'};players=[p];dropPrize(p,true,{x:(bench.ax+bench.bx)/2,y:(bench.ay+bench.by)/2});check('Drop onto a bench moves clear',!overlapsObstacle(prizes[0],prizes[0].r-.05,BLOCK_WALK))}

// 5. Traffic.
reset();seedTraffic();
check('Sport lanes (count, offsets)',{count:trafficLanes.filter(l=>l.sport).length,offsets:trafficLanes.filter(l=>l.sport).map(l=>r1(Math.abs((l.route.points[60].x+l.route.points[60].y-W)/Math.SQRT2)))});
{let s=cars.find(c=>c.lane.sport),m=cars.find(c=>!c.lane.sport&&c.lane.kind===MAIN_TRAFFIC),sp=s.progress,mp=m.progress;updateTraffic(.5);check('Sport vs avenue speed',[r1((s.progress-sp)/.5),r1((m.progress-mp)/.5)])}
reset();settings.truckChance=60;seedTraffic();{let minGap=Infinity,sportTrucks=0,trucks=0;for(let i=0;i<120*90;i++){updateTraffic(STEP);if(i%12)continue;for(let lane of trafficLanes){let lc=cars.filter(c=>c.lane===lane).sort((a,b)=>a.progress-b.progress);for(let k=1;k<lc.length;k++)minGap=Math.min(minGap,lc[k].progress-lc[k-1].progress-(lc[k].length+lc[k-1].length)/2)}}for(let c of cars){if(c.type==='truck'){trucks++;if(c.lane.sport)sportTrucks++}}check('90 s at 60% trucks: min bumper gap, trucks on road, trucks in sport lanes',[r1(minGap),trucks,sportTrucks])}
reset();settings.truckChance=0;seedTraffic();for(let i=0;i<120*20;i++)updateTraffic(STEP);check('0% trucks: none appear',cars.filter(c=>c.type==='truck').length);
reset();seedTraffic();check('Routes start and end off-arena by a truck half-length',trafficLanes.every(l=>[l.route.points[0],l.route.points.at(-1)].every(p=>p.x<-TRUCK_LENGTH/2||p.y<-TRUCK_LENGTH/2||p.x>W+TRUCK_LENGTH/2||p.y>H+TRUCK_LENGTH/2)));
check('Next emergence is finite',trafficLanes.every(l=>Number.isFinite(nextEmergence(l))));
reset();seedTraffic();{let lane=trafficLanes.find(l=>l.sport),truckLane=trafficLanes.find(l=>!l.sport&&l.kind===MAIN_TRAFFIC),mk=(lane,type)=>{let c=makeCar(lane,lane.route.total/2,type);return c},a=mk(truckLane,'truck'),b=mk(lane,'sport');let p=player(0,a.x+Math.cos(a.angle)*80,a.y+Math.sin(a.angle)*80,0,1),q=player(1,b.x,b.y,0,1);players=[p,q];cars=[a,b];checkTrafficHits();check('Truck kills along its full length; deaths split by type',{truckHitAt80:!p.alive,truckDeaths:p.stats.truckDeaths,sportDeaths:q.stats.sportCarDeaths,deaths:[p.stats.deaths,q.stats.deaths]})}

// 6. A scripted four-player round with random inputs runs to the end, and every draw and preview path runs.
reset();{let err=null,rand=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(7),stuck=0;
 try{players=[0,1,2,3].map(i=>makePlayer({slot:i,type:'keyboard',keyset:0},i));settings.regulation=20;settings.finalDelivery=10;settings.obstacleDensity=1;
  show=()=>{};updateHUD=()=>{};banner=()=>{};
  startRound();cancelAnimationFrame(raf);
  for(let step=0;step<120*40&&phase!=='roundEnd';step++){for(let p of players)input[p.id]={x:rand()*2-1,y:rand()*2-1,push:rand()<.02,dash:rand()<.02,drop:rand()<.005};simulate(STEP);for(let p of players)if(p.alive&&p.dashT<=0&&overlapsObstacle(p,playerWallRadius(p)-.5,BLOCK_WALK))stuck++;if(step%30===0)draw()}
  drawSpawnPreview();drawRoadPreview();drawPreviews();drawObstaclePreview();drawObstacleClassPreview();showResults();results.resultsHtmlHasCity=/<h3>City<\\/h3>/.test(canvas.innerHTML||'')}catch(e){err=e.stack.split('\\n').slice(0,3).join(' | ')}
 check('Scripted round',{err,phase,round:roundData.length,scores:players.map(p=>p.score),deaths:players.map(p=>p.stats.deaths),slams:players.map(p=>p.stats.obstacleSlams),blocked:players.map(p=>p.stats.throwsBlocked),stepsOverlappingFurniture:stuck,exportedCity:Object.keys(JSON.parse(resultsJSON()).match.completedRounds[0].players[0]).filter(k=>['throwsBlocked','obstacleSlams','truckDeaths','sportCarDeaths'].includes(k)).length})}
`)(document, { getGamepads: () => [] }, { now: () => 0 }, () => 0, () => {}, () => 0, results, older);
for (const [k, v] of Object.entries(results)) console.log(k.padEnd(62), JSON.stringify(v));
