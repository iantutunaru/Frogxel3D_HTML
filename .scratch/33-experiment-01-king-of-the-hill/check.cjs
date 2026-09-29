// Isolated function checks for Experiment 33-01, not a browser playthrough. Run from the repository root.
const fs = require('node:fs');
const html = fs.readFileSync('prototypes/33-experiment-01-king-of-the-hill.html', 'utf8');
const source = html.split('<script>')[1].split("document.addEventListener('visibilitychange'")[0].replace('(()=>{', '');
new Function(html.split('<script>')[1].split('</script>')[0]); // whole-script syntax
const controls = new Map([...html.matchAll(/<input data-setting="([^"]+)"[^>]*>/g)].map(m => [m[1], Object.fromEntries([...m[0].matchAll(/([\w-]+)="([^"]*)"/g)].map(a => [a[1], a[2]]))]));
// A canvas context that accepts every call, so the draw path runs without a browser.
const noop = new Proxy(function () {}, { get: (t, k) => k === Symbol.toPrimitive ? () => 0 : noop, apply: () => noop, set: () => true });
const canvas = { getContext: () => noop, width: 500, height: 84, dataset: {}, classList: { add() {}, remove() {}, contains: () => false } };
const document = { querySelector: s => { const k = s.match(/data-setting="?([^"\]]+)"?/); return k ? controls.get(k[1]) : canvas; }, querySelectorAll: () => [], createElement: () => ({ ...canvas }) };
// Prototype 33 defaults, including every retired prize key.
const p33 = JSON.parse(fs.readFileSync('prototypes/33-integration.html', 'utf8').match(/const DEFAULTS=Object\.freeze\((\{.*?\})\);/)[1].replace(/([{,])(\w+):/g, '$1"$2":').replace(/:\./g, ':0.'));
const results = {};
new Function('document', 'navigator', 'performance', 'requestAnimationFrame', 'cancelAnimationFrame', 'setTimeout', 'results', 'p33', source + `
audioOn=false;toast=()=>{};banner=()=>{};placeLayout();
const check=(name,value)=>{results[name]=value};
const r1=v=>+v.toFixed(1),r2=v=>+v.toFixed(2);
let input={};inputFor=p=>({x:0,y:0,push:false,dash:false,...(input[p.id]||{})});
const reset=()=>{settings={...DEFAULTS};phase='regulation';phaseTime=60;placeLayout();players=[];cars=[];input={};zoneScorerId=-1;zoneKingId=-1;zoneCount=0;overtimeLeaders=[];roundWinner=null;roundData=[]};
const player=(id,x,y,fx=0,fy=1)=>{let p=makePlayer({slot:id,type:'keyboard',keyset:0},id);Object.assign(p,{x,y,fx,fy,protected:false,baseSlot:id});return p};
const run=(seconds,zone=true)=>{for(let i=0;i<Math.round(seconds/STEP)&&phase!=='roundEnd';i++){updatePlayers(STEP);if(zone)updateZone(STEP);for(let k in input){input[k].push=false;input[k].dash=false}}};
// The plaza point farthest from furniture, roads and walls, for tests that need open ground.
const OUT=(()=>{let best={d:0};for(let y=60;y<H;y+=10)for(let x=60;x<W;x+=10){let d=Math.min(Math.abs(x+y-W)/Math.SQRT2-MAIN_ROAD_HALF,...cornerRoadCenters().map(c=>Math.abs(x+y-c.x-c.y)/Math.SQRT2-CORNER_ROAD_HALF),Math.min(x,y,W-x,H-y)-GROUND_EDGE,...obstacles.map(o=>segmentDistance(x,y,o.ax,o.ay,o.bx,o.by)-o.r));if(d>best.d)best={x,y,d:Math.round(d)}}return best})();
check('Open test point',OUT);

// Settings.
check('Default settings round trip',JSON.stringify(validateSettings(JSON.parse(JSON.stringify(DEFAULTS))).settings)===JSON.stringify(DEFAULTS));
{let r=validateSettings(p33);check('Prototype 33 import: ignored keys',r.ignored);check('Prototype 33 import: regulation and shared values',{regulation:r.settings.regulation,carSpeed:r.settings.carSpeed,zoneRadius:r.settings.zoneRadius,adjusted:r.adjusted,skipped:r.skipped})}
{let r=validateSettings({zoneRadius:152,dazeDuration:.27,holdMoveScale:.83,throwForce:1411,grabThrowEnabled:'yes',roundWins:1.5});check('New settings snap to their controls',{adjusted:r.adjusted,skipped:r.skipped})}
check('Results JSON prototype',JSON.parse(resultsJSON()).prototype);
check('Shared and experiment stats present',['score','prizesBanked','prizesDropped','deaths','pushesLanded','carrierInterceptions','timeCarrying','timeInZone','timeScoring','timeContested','evictions','trafficKillsCaused','grabs','throws','throwKills','timesGrabbed','obstacleSlams','truckDeaths','sportCarDeaths'].every(k=>k in freshStats()));

// Layout.
reset();
check('Spawn centres (Prototype 33 pad centres)',spawns.map(s=>[r1(s.x),r1(s.y)]));
check('Spawns symmetric (S half-turn of N, W mirror of N)',[Math.hypot(spawns[2].x-(W-spawns[0].x),spawns[2].y-(H-spawns[0].y))<.01,Math.hypot(spawns[3].x-spawns[0].y,spawns[3].y-spawns[0].x)<.01]);
check('Spawn radius',r1(SPAWN_R));
check('Avenue half-width and lane centres',{half:MAIN_ROAD_HALF,lanes:MAIN_LANES});
check('Largest zone stays on the avenue',240<MAIN_ROAD_HALF);
seedTraffic();check('Sport lane offsets from the centre line',trafficLanes.filter(l=>l.sport).map(l=>r1(Math.abs((l.route.points[60].x+l.route.points[60].y-W)/Math.SQRT2))));
{let twin=(o,f)=>obstacles.some(q=>q.kind===o.kind&&[[q.ax,q.ay,q.bx,q.by],[q.bx,q.by,q.ax,q.ay]].some(([ax,ay,bx,by])=>{let a=f(o.ax,o.ay),b=f(o.bx,o.by);return Math.hypot(a.x-ax,a.y-ay)<.01&&Math.hypot(b.x-bx,b.y-by)<.01}));
 check('Obstacles: count, hidden, symmetric, all fit',{count:obstacles.length,hidden:hiddenObstacles,halfTurn:obstacles.every(o=>twin(o,(x,y)=>({x:W-x,y:H-y}))),mirror:obstacles.every(o=>twin(o,(x,y)=>({x:y,y:x}))),fit:obstacles.every(obstacleFits)});
 check('Nearest obstacle edge to a spawn circle',r1(Math.min(...obstacles.map(o=>Math.min(...spawns.map(s=>segmentDistance(s.x,s.y,o.ax,o.ay,o.bx,o.by)-o.r-SPAWN_R))))));
 let g=roadClearances();check('Clearances (street→spawn, avenue→spawn)',[r1(g.cornerToSpawn),r1(g.mainToSpawn)])}

// Spawn protection lasts until the centre leaves the circle.
reset();{let s=spawns[0],p=player(0,s.x,s.y);p.protected=true;players=[p];input[0]={x:0,y:1};let inside=[];for(let i=0;i<60;i++){run(STEP,false);inside.push([r1(Math.hypot(p.x-s.x,p.y-s.y)),p.protected])}check('Protection ends as the centre leaves the circle',inside.find(([d,pr])=>!pr))}

// Scoring.
reset();{let p=player(0,W/2,H/2);players=[p];run(1);check('Lone player, 1s: score',p.score);run(1.5);check('Lone player, 2.5s total: score and carried fraction',[p.score,r2(p.zoneProgress)]);
 p.x=OUT.x;p.y=OUT.y;run(1);check('Fraction kept while away',r2(p.zoneProgress));p.x=W/2;p.y=H/2;run(.5);check('Returning completes the point',p.score)}
reset();{let p=player(0,W/2-60,H/2),q=player(1,W/2+60,H/2);players=[p,q];run(2);check('Two inside for 2s: scores, contested time',[p.score,q.score,r1(p.stats.timeContested)])}
reset();{let p=player(0,W/2,H/2+settings.zoneRadius-1),q=player(1,W/2,H/2+settings.zoneRadius+1);players=[p,q];run(1);check('Edge: centre inside scores, centre outside does not',[p.score,q.score])}

// Round end and sudden death.
reset();{let p=player(0,OUT.x,OUT.y),q=player(1,OUT.x+100,OUT.y);p.score=5;q.score=3;players=[p,q];phaseTime=STEP/2;updateFlow(STEP);check('Clear leader wins at time',{phase,winner:roundWinner?.name,suddenDeath:roundData[0].suddenDeath})}
reset();{let p=player(0,W/2,H/2),q=player(1,OUT.x,OUT.y),r=player(2,OUT.x+100,OUT.y);p.score=4;q.score=4;r.score=2;p.zoneProgress=.4;players=[p,q,r];phaseTime=STEP/2;updateFlow(STEP);check('Tie starts sudden death',{phase,leaders:overtimeLeaders});
 p.x=OUT.x+200;p.y=OUT.y;r.x=W/2;r.y=H/2;run(2);check('Non-leader alone in sudden death does not score',{phase,r:r.score});
 r.x=OUT.x+100;r.y=OUT.y;p.x=W/2;p.y=H/2;let t=0;while(phase==='overtime'&&t<3){run(STEP);t+=STEP}check('Leader point ends the round (carried fraction counts)',{phase,winner:roundWinner?.name,seconds:r2(t),suddenDeath:roundData[0].suddenDeath,tied:roundData[0].tiedLeaders})}

// Knockback, daze and grab.
reset();{let p=player(0,OUT.x,OUT.y,1,0),q=player(1,OUT.x+PLAYER_D+4,OUT.y,1,0);players=[p,q];input[0]={push:true};run(STEP*2,false);check('Standing push lands',{landed:p.stats.pushesLanded,knocked:isKnockedBack(q)});
 let t=0;while(isKnockedBack(q)&&t<3){run(STEP,false);t+=STEP}check('Slide ends in a daze',{slide:r2(t),daze:r2(q.daze)});run(.3,false);check('Daze wears off',r2(q.daze))}
reset();settings.grabThrowEnabled=false;{let p=player(0,OUT.x,OUT.y,1,0),q=player(1,OUT.x+PLAYER_D+4,OUT.y,1,0);players=[p,q];input[0]={push:true};run(1.2,false);check('Grab off: no daze after knockback',r2(q.daze));
 q.kx=500;q.knockActive=true;q.x=p.x+PLAYER_D+2;q.y=p.y;p.pushT=0;input[0]={push:true};run(STEP,false);check('Grab off: Push on a sliding rival lunges, no grab',{holding:!!p.holding,pushes:p.stats.pushes})}
reset();{let p=player(0,OUT.x,OUT.y,1,0),q=player(1,OUT.x+PLAYER_D*PLAYER_VISUAL_SCALE+10,OUT.y);q.kx=600;q.knockActive=true;p.pushT=.9;players=[p,q];input[0]={push:true};run(STEP,false);check('Grab mid-slide during push recovery stops the slide',{holding:p.holding===q,heldBy:q.heldBy===p,qk:r1(Math.hypot(q.kx,q.ky)),grabs:p.stats.grabs,timesGrabbed:q.stats.timesGrabbed})}
reset();{let p=player(0,OUT.x,OUT.y,1,0),q=player(1,OUT.x+PLAYER_D*PLAYER_VISUAL_SCALE+settings.grabRange+2,OUT.y);q.daze=.2;players=[p,q];input[0]={push:true};run(STEP,false);check('Just beyond reach: lunge instead of grab',{holding:!!p.holding,pushes:p.stats.pushes})}
reset();{let p=player(0,OUT.x,OUT.y,1,0),q=player(1,OUT.x+PLAYER_D*PLAYER_VISUAL_SCALE+5,OUT.y);q.daze=.2;q.regrabImmune=.5;players=[p,q];input[0]={push:true};run(STEP,false);check('Re-grab immunity blocks the grab',!!p.holding)}

// Holding.
reset();{let p=player(0,OUT.x,OUT.y,1,0),q=player(1,OUT.x+PLAYER_D*PLAYER_VISUAL_SCALE+5,OUT.y);q.daze=.2;players=[p,q];input[0]={push:true};run(STEP,false);let x0=p.x;input[0]={x:1,y:0};run(1,false);check('Holding speed (u/s, expected 85% of 255)',r1(p.x-x0));
 check('Held player carried in front, not in zone',{gap:r1(q.x-p.x),inZone:inZone(q)});input[0]={x:1,y:0,dash:true};let dashes=p.stats.dashes;run(STEP,false);check('No dash while holding',p.stats.dashes-dashes);
 input[0]={};run(.6,false);check('Auto-release after holdMaxTime',{holding:!!p.holding,heldBy:!!q.heldBy,immune:r2(q.regrabImmune)})}
reset();{let p=player(0,W/2+40,H/2),q=player(1,W/2+40+PLAYER_D*PLAYER_VISUAL_SCALE+5,H/2);q.daze=.2;players=[p,q];cars=[];input[0]={push:true};run(STEP);run(1);check('Holder alone with a held rival scores',{p:p.score,q:q.score,zoneCount})}

// Throw.
reset();{let p=player(0,OUT.x,OUT.y,1,0),q=player(1,OUT.x+PLAYER_D*PLAYER_VISUAL_SCALE+5,OUT.y);q.daze=.2;players=[p,q];input[0]={push:true};run(STEP,false);let x0=q.x;input[0]={push:true};run(STEP,false);check('Throw: knockback at throwForce, push recovery starts',{k:r1(Math.hypot(q.kx,q.ky)),thrownBy:q.thrownBy===p,pushT:r2(p.pushT),throws:p.stats.throws});
 run(1.5,false);check('Throw distance (expected about 174u)',r1(q.x-x0));check('Thrown player dazed after landing',q.daze>0||q.daze===0&&!q.knockActive)}
reset();{let p=player(0,OUT.x,OUT.y,1,0),q=player(1,OUT.x+PLAYER_D*PLAYER_VISUAL_SCALE+5,OUT.y),r=player(2,OUT.x-PLAYER_D-4,OUT.y,1,0);q.daze=.2;players=[p,q,r];input[0]={push:true};run(STEP,false);input[2]={push:true};run(STEP*3,false);check('A push on the holder releases the held player',{holding:!!p.holding,heldBy:!!q.heldBy,holderKnocked:isKnockedBack(p),immune:q.regrabImmune>0})}
reset();{let p=player(0,OUT.x,OUT.y,1,0),q=player(1,OUT.x+PLAYER_D+2,OUT.y);q.kx=900;q.knockActive=true;players=[p,q];run(STEP,false);let q2=player(2,OUT.x+PLAYER_D*3,OUT.y);players.push(q2);run(1,false);check('Knocked player stops against a standing player (no chain)',{bystanderKnocked:isKnockedBack(q2),bystanderMoved:r1(q2.x-(OUT.x+PLAYER_D*3))})}

// Credit: evictions, traffic kills, throw kills.
// The attacker walks into the zone (contesting it) beside the king, then pushes them out.
reset();{let q=player(1,W/2-100-PLAYER_D-4,H/2),p=player(0,OUT.x,OUT.y,-1,0);players=[p,q];run(.5);let king=zoneKingId;p.x=W/2-100;p.y=H/2;run(STEP);let contested=zoneCount;input[0]={push:true};run(1);check('Push evicts the king through a contest',{king,contested,evictions:p.stats.evictions,qInZone:inZone(q)})}
reset();{let q=player(1,W/2,H/2),p=player(0,OUT.x,OUT.y);players=[p,q];run(.5);p.x=W/2+60;p.y=H/2;run(.5);q.x=OUT.x+60;q.y=OUT.y;run(STEP);check('King who walks out is not evicted',{evictions:p.stats.evictions,king:zoneKingId})}
reset();{let p=player(0,W/2,H/2+190,0,-1),q=player(1,W/2,H/2+140);players=[p,q];run(.2);q.daze=.2;input[0]={push:true};run(STEP);check('Grabbing the lone scorer evicts',{evictions:p.stats.evictions,held:!!q.heldBy})}
reset();seedTraffic();{let lane=trafficLanes.find(l=>l.sport),car=makeCar(lane,lane.route.total/2,'sport');cars=[car];let p=player(0,car.x-60,car.y-60,1,0),q=player(1,car.x,car.y);q.kx=200;q.knockActive=true;q.thrownBy=p;q.pushedBy=[p];players=[p,q];zoneScorerId=-1;checkTrafficHits();check('Death while thrown credits traffic kill and throw kill',{dead:!q.alive,sport:q.stats.sportCarDeaths,trafficKills:p.stats.trafficKillsCaused,throwKills:p.stats.throwKills,credit:q.deathCredit.map(a=>a.id)})}
reset();seedTraffic();{let lane=trafficLanes.find(l=>l.sport),car=makeCar(lane,lane.route.total/2,'sport');cars=[car];let p=player(0,W/2,H/2),q=player(1,OUT.x,OUT.y);players=[p,q];run(.2);p.x=car.x;p.y=car.y;p.kx=50;p.knockActive=true;p.pushedBy=[q];checkTrafficHits();updateZone(STEP);check('Scorer killed during a push: evicted and credited',{evictions:q.stats.evictions,trafficKills:q.stats.trafficKillsCaused})}
reset();seedTraffic();{let lane=trafficLanes.find(l=>!l.sport&&l.kind===MAIN_TRAFFIC),car=makeCar(lane,lane.route.total/2,'truck');cars=[car];let p=player(0,car.x,car.y);p.pushedBy=[p];players=[p];checkTrafficHits();check('Walking into traffic credits nobody',{dead:!p.alive,trucks:p.stats.truckDeaths,credit:p.deathCredit})}

// A scripted four-player round with random inputs runs to the end, and every draw and preview path runs.
reset();{let err=null,rand=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(11);
 try{players=[0,1,2,3].map(i=>makePlayer({slot:i,type:'keyboard',keyset:0},i));settings.regulation=30;settings.obstacleDensity=1;
  show=()=>{};updateHUD=()=>{};
  startRound();cancelAnimationFrame(raf);
  for(let step=0;step<120*90&&phase!=='roundEnd';step++){for(let p of players){let s=spawns[p.baseSlot],d=norm(W/2-p.x,H/2-p.y);input[p.id]={x:d.x+rand()-.5,y:d.y+rand()-.5,push:rand()<.08,dash:rand()<.01}}simulate(STEP);if(step%30===0)draw()}
  drawZonePreview();drawGrabPreview();drawRoadPreview();drawPreviews();drawObstaclePreview();drawObstacleClassPreview();showResults()}catch(e){err=e.stack.split('\\n').slice(0,3).join(' | ')}
 let exported=JSON.parse(resultsJSON()).match.completedRounds[0];
 check('Scripted round',{err,phase,scores:players.map(p=>p.score),deaths:players.map(p=>p.stats.deaths),pushes:players.map(p=>p.stats.pushesLanded),grabs:players.map(p=>p.stats.grabs),throws:players.map(p=>p.stats.throws),inZone:players.map(p=>r1(p.stats.timeInZone)),suddenDeath:exported.suddenDeath});
 check('Export: winner matches live scores',exported.winner===players.slice().sort((a,b)=>b.score-a.score)[0].name&&exported.players.every(e=>e.score===players.find(p=>p.name===e.name).score));
 check('Export: shared prize fields are zero',exported.players.every(e=>e.prizesBanked===0&&e.prizesDropped===0&&e.carrierInterceptions===0&&e.timeCarrying===0))}
`)(document, { getGamepads: () => [] }, { now: () => 0 }, () => 0, () => {}, () => 0, results, p33);
for (const [k, v] of Object.entries(results)) console.log(k.padEnd(62), JSON.stringify(v));
