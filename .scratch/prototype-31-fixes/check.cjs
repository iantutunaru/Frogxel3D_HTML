// Isolated function checks for Prototype 31, not a browser playthrough. Run from the repository root.
const fs = require('node:fs');
const html = fs.readFileSync('prototypes/31-integration.html', 'utf8');
const scriptOf = text => text.split('<script>')[1].split("document.addEventListener('visibilitychange'")[0].replace('(()=>{', '');
const source = scriptOf(html);
new Function(html.split('<script>')[1].split('</script>')[0]); // whole-script syntax
// Prototype 30's planner, renamed, is the reference the optimised planner must match exactly.
const old = fs.readFileSync('prototypes/30-integration.html', 'utf8').split('\n');
const oldPlanner = [old.find(l => l.startsWith('function fullLandingSupport(')), old.find(l => l.startsWith('function planWaterDash(')), old[old.findIndex(l => l.startsWith('function planWaterDash(')) + 1]]
  .join('\n').replace(/fullLandingSupport\(/g, 'fullLandingSupportOld(').replace('function planWaterDash(', 'function planWaterDashOld(');
const controls = new Map([...html.matchAll(/<input data-setting="([^"]+)"[^>]*>/g)].map(m => [m[1], Object.fromEntries([...m[0].matchAll(/([\w-]+)="([^"]*)"/g)].map(a => [a[1], a[2]]))]));
const document = { querySelector: s => { let k = s.match(/data-setting="([^"]+)"/); return k ? controls.get(k[1]) : { getContext: () => ({}), classList: { add() {}, remove() {} } } } };
const results = {};
new Function('document', 'navigator', 'results', source + oldPlanner + `
audioOn=false; rebuildWater(); rebuildBollardGeometry(); placePrizeSlots(); makeBoats();
const check=(name,value)=>{results[name]=value};
const reset=()=>{settings={...DEFAULTS};phase='regulation';rebuildWater();rebuildBollardGeometry();placePrizeSlots();bollardStates=Array.from({length:4},()=>({mode:'down',time:0}));rebuildActiveBollards();prizes=[];boats=[];players=[]};

check('Default settings round trip',JSON.stringify(validateSettings(JSON.parse(JSON.stringify(DEFAULTS))).settings)===JSON.stringify(DEFAULTS));
check('Results JSON prototype',JSON.parse(resultsJSON()).prototype);

// 1. Real-map guided Dash + Push from boat 1 (the review's crash reproduction).
reset();makeBoats();{let b=boats[1],p=makePlayer({slot:0,type:'keyboard',keyset:0},0);
 Object.assign(p,{x:b.x,y:b.y,boat:b,boatA:0,boatC:0,fx:Math.cos(3*Math.PI/8),fy:Math.sin(3*Math.PI/8),protected:false});players=[p];
 beginDash(p);beginPushLunge(p);let guided=!!p.dashGuide,error=null;
 try{for(let i=0;i<16;i++){updateBoats(STEP);updatePlayers(STEP)}}catch(e){error=e.message}
 check('Dash + Push cancel',{guided,error,lungeActive:!!p.pushLunge,missesCounted:p.stats.pushLungesMissed,onBoat:p.boat===b})}

// 2. Throws judged only by landing.
const throwFrom=(x,y,fx,fy,boat)=>{let p=makePlayer({slot:0,type:'keyboard',keyset:0},0);Object.assign(p,{x,y,fx,fy,protected:false,boat:boat||null,boatA:0,boatC:0});players=[p];
 p.carry={tier:1,r:13,slotId:'nw',safeX:prizeSlots[0].x,safeY:prizeSlots[0].y};throwPrize(p);let pr=prizes[0];for(let i=0;i<120&&pr.flight;i++)updatePrizes(STEP);
 let spawn=prizeSlots.find(s=>s.id==='nw');return{landed:{x:+pr.x.toFixed(1),y:+pr.y.toFixed(1)},onLand:landAt(pr.x,pr.y),onBoat:!!pr.boat,resetToSpawn:len(pr.x-spawn.x,pr.y-spawn.y)<1,splashes:p.stats.prizesSplashed}};
reset();settings.bollardsEnabled=false;{let b={id:0,x:900,y:350,angle:Math.PI,turn:0};boats=[b];check('Boat-to-island throw',throwFrom(900,350,0,-1,b))}
reset();settings.bollardsEnabled=false;{let q=ponds[0],c={x:(q.a.x+q.b.x)/2,y:(q.a.y+q.b.y)/2},n={x:Math.SQRT1_2,y:Math.SQRT1_2},o=settings.riverWidth/2+PLAYER_R+2;
 let r=throwFrom(c.x-n.x*o,c.y-n.y*o,n.x,n.y);r.farBank=(r.landed.x-c.x)*n.x+(r.landed.y-c.y)*n.y>settings.riverWidth/2;check('Pond-crossing throw',r)}
reset();settings.bollardsEnabled=false;settings.throwRange=1;check('Throw landing in open water',throwFrom(900,350+settings.riverWidth/2+PLAYER_R+1,0,-1))

// 3. Bollards stay up for a dead thrower until the prize lands, then retract after the delay.
reset();{players=[makePlayer({slot:0,type:'keyboard',keyset:0},0)];players[0].alive=false;let pr={lastHolder:0,flight:{remaining:200},x:900,y:900,r:13};prizes=[pr];
 bollardStates[0]={mode:'up',time:0};updateBollards(.51);let whileFlying=bollardStates[0].mode;pr.flight=null;updateBollards(settings.bollardDelay+.02);
 check('Dead thrower bollards',{whileFlying,afterLandingAndDelay:bollardStates[0].mode})}

// 4. A death drop at the original spawn in Final Delivery has no timer and stays in play.
reset();phase='final';{let slot=prizeSlots.find(s=>s.id==='center'),p=makePlayer({slot:0,type:'keyboard',keyset:0},0);players=[p];Object.assign(p,{x:slot.x,y:slot.y,protected:false});
 let pr={x:slot.x,y:slot.y,safeX:slot.x,safeY:slot.y,slotId:'center',tier:3,r:19,lock:0};prizes=[pr];pickPrize(p,pr);die(p,'traffic');let loose=pr.loose;updatePrizes(15.01);
 check('Death drop at spawn',{loose,prizeRemains:prizes.includes(pr),timeouts:p.stats.prizesTimedOut})}
reset();phase='final';{let slot=prizeSlots.find(s=>s.id==='center'),p=makePlayer({slot:0,type:'keyboard',keyset:0},0);players=[p];Object.assign(p,{x:slot.x+120,y:slot.y,protected:false,fx:1,fy:0});
 let pr={x:slot.x,y:slot.y,safeX:slot.x,safeY:slot.y,slotId:'center',tier:3,r:19,lock:0};prizes=[pr];pickPrize(p,pr);dropPrize(p,true);
 check('Manual drop away from spawn still times out',{loose:pr.loose})}

// 5. River preview agrees with the real planner.
for(let [riverWidth,dashSpeed] of [[90,900],[60,400],[106,2000],[DEFAULTS.riverWidth,DEFAULTS.dashSpeed]]){reset();Object.assign(settings,{riverWidth,dashSpeed});rebuildWater();riverProbe.key='';
 let r=riverDashProbe(),p=makePlayer({slot:0},0);Object.assign(p,{x:W/2,y:RIVER_RADIUS+riverWidth/2+r.inset,fx:0,fy:-1,baseSlot:-1});
 check('River preview w'+riverWidth+' dash'+dashSpeed,{range:r.range,emptyOk:r.emptyOk,planner:planWaterDash(p,r.range).mode,emptyNeed:r.emptyNeed,heavy:+r.heavy.toFixed(1),hopOk:r.hopOk,hopNeed:r.hopNeed})}

// 6. Optimised planner matches Prototype 30's planner exactly.
{let rng=1,rand=()=>(rng=(rng*16807)%2147483647)/2147483647,cases=0,guided=0,mismatches=[],summary=r=>r.mode!=='guided'?r.mode:[r.landing.x,r.landing.y,r.landing.travel,r.landing.lateral,r.landing.support.type,r.landing.support.boat?.id,r.landing.support.a,r.landing.support.c,r.landing.support.x,r.landing.support.y].join();
 for(let trial=0;trial<30;trial++){reset();Object.assign(settings,{riverWidth:60+2*Math.floor(rand()*24),dashSpeed:200+10*Math.floor(rand()*181),dashTargetForgiveness:.25*Math.floor(rand()*17),boatCount:4+Math.floor(rand()*17)});rebuildWater();makeBoats();for(let b of boats)Object.assign(b,pathPose(b.s+rand()*boatPath.total));
  for(let n=0;n<400;n++){let p=makePlayer({slot:Math.floor(rand()*4)},0),a=rand()*TAU;p.fx=Math.cos(a);p.fy=Math.sin(a);p.carry=rand()<.4?{tier:[1,3][Math.floor(rand()*2)]}:null;
   if(rand()<.3){let b=boats[Math.floor(rand()*boats.length)];Object.assign(p,{boat:b,boatA:(rand()*2-1)*(BOAT_HALF_LENGTH-10),boatC:(rand()*2-1)*(BOAT_HALF_WIDTH-6)});Object.assign(p,boatWorld(b,p.boatA,p.boatC))}
   else{let tries=0;do{p.x=40+rand()*(W-80);p.y=40+rand()*(H-80)}while((!fullyCovered(p.x,p.y,p.r,landAt)||rand()<.7&&!inWater(p.x,p.y,settings.riverWidth))&&++tries<500)}
   let range=settings.dashSpeed*DASH_DURATION*dashWeightFor(p),a1=summary(planWaterDash(p,range)),a2=summary(planWaterDashOld(p,range));cases++;if(a1.includes(','))guided++;if(a1!==a2&&mismatches.length<5)mismatches.push({a1,a2})}}
 check('Planner equivalence',{cases,guided,mismatches})}

// 7. Planner timings (native realm), same probe as the review.
reset();makeBoats();{let probe=makePlayer({slot:0},0);Object.assign(probe,{x:900,y:280,fx:0,fy:1});
 for(let max of [false,true]){settings.dashSpeed=max?2000:DEFAULTS.dashSpeed;settings.dashTargetForgiveness=max?4:DEFAULTS.dashTargetForgiveness;let range=settings.dashSpeed*DASH_DURATION,time=f=>{let s=[];for(let i=0;i<4;i++){let t=performance.now();f(probe,range);s.push(+(performance.now()-t).toFixed(2))}return s};
  check((max?'Maximum':'Default')+' settings planner ms',{prototype30:time(planWaterDashOld),prototype31:time(planWaterDash)})}}
`)(document, { getGamepads: () => [] }, results);
for (const [name, value] of Object.entries(results)) console.log(name + ':', JSON.stringify(value));
