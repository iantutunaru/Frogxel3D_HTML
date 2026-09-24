// Isolated function checks, not a browser playthrough.
const fs = require('node:fs');
const source = fs.readFileSync('prototypes/30-integration.html', 'utf8')
  .split('<script>')[1].split("document.addEventListener('visibilitychange'")[0]
  .replace('(()=>{', '');
// Run in the native realm: a VM sandbox severely inflates Math/global lookup
// costs and would give misleading planning timings.
new Function('document', 'navigator', source + `
audioOn=false; rebuildWater(); rebuildBollardGeometry(); placePrizeSlots(); makeBoats();
let b=boats[1],p=makePlayer({slot:0,type:'keyboard',keyset:0},0);
Object.assign(p,{x:b.x,y:b.y,boat:b,boatA:0,boatC:0,
  fx:Math.cos(3*Math.PI/8),fy:Math.sin(3*Math.PI/8),protected:false});
players=[p];
console.log('Real-map start:',p.x,p.y,'direction:',p.fx,p.fy);
console.log('Planner:',planWaterDash(p,settings.dashSpeed*DASH_DURATION).mode);
beginDash(p); beginPushLunge(p);
try { for(let i=0;i<16;i++){updateBoats(STEP);updatePlayers(STEP)}
  console.log('No crash');
}catch(e){console.log('Real-map dash + push:',e.message)}
settings={...DEFAULTS}; players=[]; prizes=[]; makeBoats();
let probe=makePlayer({slot:0},0); Object.assign(probe,{x:900,y:280,fx:0,fy:1});
for(let max of [false,true]){
  settings.dashSpeed=max?2000:DEFAULTS.dashSpeed;
  settings.dashTargetForgiveness=max?4:DEFAULTS.dashTargetForgiveness;
  let samples=[];
  for(let i=0;i<4;i++){let start=performance.now();
    planWaterDash(probe,settings.dashSpeed*DASH_DURATION);
    samples.push(+(performance.now()-start).toFixed(1));}
  console.log(max?'Maximum dash settings ms:':'Default dash settings ms:',samples);
}
`)({ querySelector: () => ({ getContext: () => ({}) }) }, { getGamepads: () => [] });
