// Settings previews: car damage, waves, traffic, bounds, and the settings preview loop (drawPreviews, PREVIEW_DRAWS). The
// grapple, damage and push previews left in kungfu-combat S5 with the mechanics they showed. Each one is scripted from
// the loop time, so it always shows the current settings; spawns sit at the end of the file.
function hitsToKO(dmg){return dmg>0?Math.ceil(settings.maxHealth/dmg-1e-9):Infinity}
// Car damage table: each vehicle's speed and damage against the health pool, hits to KO, and the stagger (Classic: its
// damage formula and throw distance).
function drawCarDamagePreview(){let c=$('#carDamagePreview');if(!c)return;let x=c.getContext('2d'),max=settings.maxHealth,bw=160;x.clearRect(0,0,500,150);x.fillStyle='#13161a';x.fillRect(0,0,500,150);
 x.font='bold 12px system-ui';x.fillStyle='#eee';let classic=classicTraffic();
  x.fillText(settings.carsLethal?'Vehicles are lethal on contact (car damage ignored)':classic?`Classic: damage = ${settings.carDamage} × weight × speed ÷ ${settings.carSpeed}u/s · bar = ${max} hp · no grace`:`Flat damage per vehicle · bar = ${max} hp · stagger ${settings.carHitThrow}u along the car · ${settings.carHitGrace}s grace`,
  8,17);
 [['car','Taxi'],['truck','Truck'],['sport','Sports car']].forEach(([type,name],i)=>{let y=34+i*36,dmg=carDamageFor(type,previewSpeed(type)),sc=30/VEHICLES.truck.length;
  x.save();x.translate(8+VEHICLES[type].length*sc/2,y+12);x.scale(sc,sc);drawVehicle(x,{x:0,y:0,angle:0,type});x.restore();
  x.fillStyle='#ccd';x.font='12px system-ui';x.fillText(name,70,y+16);x.fillStyle='#2a323c';x.fillRect(150,y+4,bw,16);
  let k=settings.carsLethal?1:clamp(dmg/max,0,1);x.fillStyle=settings.carsLethal||dmg>=max?'#ff4f5e':type==='truck'?'#ff8a1e':type==='sport'?'#fbfaf6':'#ffd23f';x.fillRect(150,y+4,bw*k,16);x.strokeStyle='#8d99a7';x.strokeRect(150.5,y+4.5,bw,16);
  x.fillStyle='#eee';x.font='11px system-ui';x.fillText(settings.carsLethal?'KO':`${Math.round(dmg)} hp · ${dmg>=max?'KO from full':hitsToKO(dmg)+' hits'} · ${classic?`thrown ~${Math.round(settings.carHitForce*dmg/KNOCKBACK_FRICTION)}u`:`${Math.round(previewSpeed(type))}u/s`}`,318,y+16)})}
// Wave preview: a WP_SPAN timeline of lulls (amber warning tails), rushes (labelled with the tiers they draw) and
// their clearing, with a playhead; a six-lane road playing each enabled pattern in turn out of its tunnels (eastbound
// below the centre line); and the pattern list, the one on the road highlighted.
const WP_SPAN=60,WP_ROAD=1100,WP_CLEAR_EST=1.5;let wpCache=null;
// The pool a rush draws from, as the timeline labels it: tiers in Waves, any pattern in Random.
function rushTag(n){return settings.trafficMode==='random'?'any':TIER_TAGS[tierStep(n)]}
function wpPlan(p,seed){let lanes=[0,1].flatMap(()=>[0,1,2].map(()=>({route:{total:WP_ROAD},queue:[],last:null}))),i=0,end=placePattern(p,'pv',lanes,0,0,()=>previewRand(seed+i++*7.31));return{end,rel:lanes.flatMap((l,j)=>l.queue.map(q=>({...q,approach:Math.floor(j/3),idx:j%3})))}}
function drawWavePreview(){let c=$('#wavePreview');if(!c)return;c.hidden=!wavesOn();if(!wavesOn())return;let x=c.getContext('2d'),now=performance.now()*.001,L=8,Wd=484,px=t=>L+Math.min(t,WP_SPAN)/WP_SPAN*Wd;
 x.clearRect(0,0,500,312);x.fillStyle='#13161a';x.fillRect(0,0,500,312);
 let bands=[{kind:'lull',t0:0,t1:settings.firstRushDelay}],t=settings.firstRushDelay,n=0;while(t<WP_SPAN&&n<60){n++;bands.push({kind:'rush',t0:t,
  t1:t+settings.rushDuration,n});t+=settings.rushDuration;bands.push({kind:'clear',t0:t,t1:t+WP_CLEAR_EST});t+=WP_CLEAR_EST;bands.push({kind:'lull',t0:t,
  t1:t+settings.lullDuration});t+=settings.lullDuration}
 let head=now%WP_SPAN,cur=null;x.font='bold 11px system-ui';
 for(let b of bands){if(b.t0>=WP_SPAN)break;let a=px(b.t0),z=px(b.t1);if(head>=b.t0&&head<b.t1)cur=b;
  if(b.kind==='rush'){x.fillStyle='#ff4f5e';x.fillRect(a,20,z-a,22);x.fillStyle='#fff';if(z-a>34)x.fillText(rushTag(b.n),a+4,35)}
  else if(b.kind==='clear'){x.fillStyle='#7a3a42';x.fillRect(a,20,z-a,22)}
  else{x.fillStyle='#2c4036';x.fillRect(a,20,z-a,22);let w0=Math.max(b.t0,b.t1-settings.rushWarnTime);x.fillStyle='#ffb02e';x.fillRect(px(w0),20,z-px(w0),22)}}
 x.fillStyle='#fff';x.fillRect(px(head)-1,15,2,32);
 let label=!cur?'':cur.kind==='rush'?`RUSH ${cur.n} · draws ${settings.trafficMode==='random'?'any pattern':rushTag(cur.n)}`:cur.kind==='clear'?'clearing: the last rush vehicles leave their tunnels':head>=cur.t1-settings.rushWarnTime?'WARNING: horn, tunnel glow, RUSH pip':'LULL: no vehicles';
 x.fillStyle='#eee';x.font='bold 12px system-ui';x.fillText(`${settings.trafficMode==='random'?'Random waves':'Waves'} · ${label}`,8,13);
  x.font='11px system-ui';x.fillStyle='#aab';
  x.fillText(settings.trafficMode==='random'?`Every rush and overtime draws any enabled pattern evenly · clearing shown at ~${WP_CLEAR_EST}s`:`E easy · M medium · H hard · overtime draws hard · clearing shown at ~${WP_CLEAR_EST}s`,
  8,58);
 // The road: three lanes each way, inner lanes at the centre line.
 let RY=68,LP=19,s=Wd/WP_ROAD,laneY=(ap,idx)=>ap===0?RY+3*LP+4+idx*LP+LP/2:RY+(2-idx)*LP+LP/2;
 x.fillStyle=PAL.road;x.fillRect(L,RY,Wd,6*LP+4);x.strokeStyle=PAL.laneMark;x.lineWidth=1.5;x.setLineDash([10,9]);x.beginPath();for(let k of [1,2])for(let yy of [RY+k*LP,RY+3*LP+4+k*LP]){x.moveTo(L,yy);x.lineTo(L+Wd,yy)}x.stroke();x.setLineDash([]);x.fillStyle='#ffd23f';x.fillRect(L,RY+3*LP+1,Wd,2);
 let pats=settings.wavePatterns,key=JSON.stringify([pats,settings.taxiSpeed,settings.truckSpeed,settings.sportSpeed,settings.waveCarGap,settings.patternBeat]);
 if(!wpCache||wpCache.key!==key){let plans=pats.map((p,i)=>wpPlan(p,i*13+5)),tt=0,slots=[];pats.forEach((p,i)=>{if(!p.on||!plans[i].rel.length)return;
  let slow=Math.min(...plans[i].rel.map(r=>typeSpeed(r.type))),d=plans[i].end+(WP_ROAD+TRUCK_LENGTH)/slow+.4;slots.push({i,t0:tt,d});tt+=d});wpCache={key,plans,
  slots,total:tt}}
 let shown=-1;if(wpCache.total>0){let tt=now%wpCache.total,sl=wpCache.slots.find(q=>tt>=q.t0&&tt<q.t0+q.d);if(sl){shown=sl.i;let lt=tt-sl.t0;
  for(let r of wpCache.plans[sl.i].rel){let prog=(lt-r.at)*typeSpeed(r.type),len=VEHICLES[r.type].length;if(prog<0||prog-len>WP_ROAD)continue;let off=(prog-len/2)*s,east=r.approach===0;drawVehicle(x,{x:east?L+off:L+Wd-off,y:laneY(r.approach,r.idx),angle:east?0:Math.PI,type:r.type},s)}}}
 x.fillStyle='#0b0d10';x.fillRect(L,RY+3*LP+3,30,3*LP+1);x.fillRect(L+Wd-30,RY,30,3*LP+1);
 x.fillStyle='#eee';x.font='bold 12px system-ui';x.fillText(shown<0?'No pattern enabled: rushes stay empty':`On the road: ${pats[shown].name} (${TIER_NAMES[pats[shown].tier]})`,8,RY+6*LP+22);
 x.font='11px system-ui';pats.forEach((p,i)=>{let col=i%2,row=Math.floor(i/2),yy=RY+6*LP+42+row*15;if(yy>306)return;
  x.fillStyle=i===shown?'#ffd23f':p.on?'#ccd':'#5d636c';
  x.fillText(`${p.on?'■':'□'} ${p.name} · ${TIER_NAMES[p.tier][0]} · ${p.cars.length} veh · ${wpCache.plans[i].end.toFixed(1)}s`,8+col*246,yy)})}
 // Only the open category's previews are drawn each frame; the rest catch up when their tab opens.
 const PREVIEW_DRAWS=[['boundsPreview',drawBoundsPreview],['oobPreview',drawOobPreview],['carDamagePreview',drawCarDamagePreview],['avatarPreview',drawAvatarPreview],
  ['comicPreview',drawComicPreview],['phaseMeterPreview',drawPhaseMeterPreview],['phaseCrossPreview',drawPhaseCrossPreview],['deathPreview',drawDeathPreview],
  ['slapPreview',drawSlapPreview],['cameraPreview',drawCameraPreview],['outlinePreview',drawOutlinePreview]];
 function pvOn(id){return!!document.getElementById(id)?.closest(EXP.settingsRework?'.cat.active,#sxPv':'.cat.active')}
 function drawPreviews(){for(let [id,f] of PREVIEW_DRAWS)if(pvOn(id))f();let c=$('#movePreview'),x=c.getContext('2d');
  if(terrainActive('ice')&&pvOn('movePreview')){x.clearRect(0,0,c.width,c.height);x.fillStyle='#171a1f';x.fillRect(0,0,c.width,c.height);x.fillStyle='#367b91';
  x.fillRect(250,0,250,84);x.fillStyle='#65717b';for(let i=0;i<500;i+=25)x.fillRect(i,40,15,3);let ice=Math.min(195,
  settings.moveSpeed/(settings.iceFriction*1.6)),turn=Math.min(34,settings.moveSpeed/settings.acceleration*90);x.strokeStyle='#f5d06f';x.lineWidth=5;
  x.beginPath();x.moveTo(22,25);x.lineTo(112,25);x.moveTo(112,25);x.lineTo(112,52);x.stroke();x.beginPath();x.moveTo(272,25);x.bezierCurveTo(272+ice*.45,25,
  272+ice-turn,74,272+ice,74);x.stroke();x.fillStyle='#eee';x.font='12px sans-serif';x.fillText('normal: instant turn / stop',12,75);
  x.fillText('slip: wide turn / long stop',260,75)}
 // Three preview lanes, each a repeating 30-vehicle cycle: an avenue lane with trucks, a sport lane, and an avenue lane
 // running the other way. Below the road, a legend names each vehicle colour.
 if(pvOn('wavePreview'))drawWavePreview();c=$('#trafficPreview');c.hidden=wavesOn();if(!wavesOn()&&pvOn('trafficPreview')){x=c.getContext('2d');x.clearRect(0,0,
  c.width,c.height);x.fillStyle='#171a1f';x.fillRect(0,0,500,190);x.fillStyle=PAL.road;x.fillRect(0,6,500,66);x.strokeStyle=PAL.laneMark;x.lineWidth=2;
  x.setLineDash([12,10]);x.beginPath();for(let y of [28,50]){x.moveTo(0,y);x.lineTo(500,y)}x.stroke();x.setLineDash([]);let now=performance.now()*.001,
  scale=38/CAR_LENGTH;
 PREVIEW_LANES.forEach((lane,row)=>{let times=[],cycle=0,soonest=Infinity,soonType=null,y=17+row*22,left=row===2,type=rollVehicle(lane,previewRand(row*97+1));
  for(let i=0;i<30;i++){let next=rollVehicle(lane,previewRand(row*97+i*3+4));times.push({t:cycle,type});cycle+=nextCarInterval(lane,type,next,
  previewRand(row*97+i*3+5));type=next}for(let k of times){let v=speedIn(lane,k.type)*.55,emerge=60/v,e=(((now-k.t)%cycle)+cycle)%cycle,front=e*v,
  l=VEHICLES[k.type].length*scale,wait=e<emerge?emerge-e:emerge-e+cycle;if(wait<soonest){soonest=wait;soonType=k.type}if(front-l>540)continue;let cx=front-l/2;
  drawVehicle(x,{x:left?500-cx:cx,y,angle:left?Math.PI:0,type:k.type},scale)}
  // Tunnel mouths hide each lane's first 60px; the lane beyond glows in the coming vehicle's colour carTelegraphLead before it emerges.
  if(soonest<=settings.carTelegraphLead)drawLaneTelegraph(x,{x:left?440:60,y,angle:left?Math.PI:0},1-soonest/settings.carTelegraphLead,.3,soonType)});x.fillStyle='#171a1f';x.fillRect(0,6,60,44);x.fillRect(440,50,60,22);
 [['car','Taxi · baseline',8],['truck','Truck · 2× long',150],['sport','Sport · fastest',352]].forEach(([type,label,lx])=>{let l=VEHICLES[type].length*scale;
  x.fillStyle=PAL.road;x.fillRect(lx,80,l+12,20);drawVehicle(x,{x:lx+6+l/2,y:90,angle:0,type},scale);x.fillStyle='#ddd';x.font='bold 12px sans-serif';
  x.fillText(label,lx+l+20,94)});
 x.fillStyle='#eee';x.font='12px sans-serif';
 let avenue=PREVIEW_LANES[0],sport=PREVIEW_LANES[1],line=(label,lane,extra)=>`${label}: every ${laneBaseInterval(lane).toFixed(2)}s ±${settings.carSpawnJitter.toFixed(2)}s at ${Math.round(laneSpeed(lane))}u/s${extra}`;
 x.fillText(line('Outer and middle lanes',avenue,
  classicTraffic()?` · ${settings.truckChance}% trucks, either lane`:` · ${settings.truckChance}% trucks in the outer lane at ${settings.truckSpeed}u/s`),8,
  124);x.fillText(line('Sport lanes (inner)',sport,' · sport cars only'),8,142);
  x.fillText(`${classicTraffic()?'Classic (I39)':'Steady'} · each way: 2 avenue lanes and 1 sport lane`,8,160);
  x.fillText(`Every lane: tunnel exit warning ${settings.carTelegraphLead.toFixed(1)}s, glowing in the coming vehicle's colour`,8,178)}
  cancelAnimationFrame(previewRaf);previewRaf=requestAnimationFrame(()=>{$('#settings').classList.contains('active')&&drawPreviews()})}
// Bounds previews. The map: the arena minimap with the out-of-bounds line, and the numbers that follow from it.
function drawBoundsPreview(){let c=$('#boundsPreview');if(!c)return;let x=c.getContext('2d'),d=settings.oobDepth,u=buildingUnit();
 x.clearRect(0,0,500,200);x.fillStyle='#171a1f';x.fillRect(0,0,500,200);x.save();miniMapFrame(x);drawMiniMap(x);x.restore();
 x.font='bold 13px system-ui';x.fillStyle='#eee';x.fillText(settings.sideEdges?`Soft ends · dashed line ${d}u in`:`Wall ends · kerb wall ${d}u in`,186,30);x.font='12px system-ui';x.fillStyle='#8d99a7';
 [`Play width ${W-2*d}u of ${W}u · crossing ≈ ${((W-2*d)/settings.moveSpeed).toFixed(1)}s`,
  settings.sideEdges?`Past the line: dead after ${settings.oobKillTime}s unless back in`:'No out-of-bounds timer: the kerb stops everyone',
  `Apron ${d}u${settings.sideEdges?` + ${TUNNEL_EXT}u to the tunnel mouth`:''} ≈ ${((d+sideReach())/(2*PLAYER_R*PLAYER_VISUAL_SCALE)).toFixed(1)} frogs wide`,
  `Buildings: door ${Math.round(u)}u (frog ${Math.round(2*PLAYER_R*PLAYER_VISUAL_SCALE)}u) · storey ${Math.round(FACADE_U*u)}u`].forEach((t,i)=>x.fillText(t,
  186,54+i*20))}
// The timer: a frog walks past the line, blinks faster and faster with the count over its head, and either dies at
// zero (odd loops) or steps back in with under a second left (even loops: a close call). Uses the live settings.
function drawOobPreview(){let c=$('#oobPreview');if(!c)return;let x=c.getContext('2d'),T=settings.oobKillTime,walk=1.2,loop=walk+T+1.4,now=performance.now()*.001,n=Math.floor(now/loop),t=now%loop,die=n%2===0,lineX=250,sc=.9;
 x.clearRect(0,0,500,150);x.fillStyle='#171a1f';x.fillRect(0,0,500,150);x.fillStyle=PAL.land;x.fillRect(0,10,lineX,110);x.fillStyle=PAL.land;x.fillRect(lineX,10,250,110);x.fillStyle=APRON_DIM;x.fillRect(lineX,10,250,110);
 x.save();x.lineCap='round';x.setLineDash([16,12]);for(let [lw,col] of [[8,'rgba(42,30,51,.45)'],[4,'#fff']]){x.lineWidth=lw;x.strokeStyle=col;x.beginPath();x.moveTo(lineX,16);x.lineTo(lineX,114);x.stroke()}x.restore();
 if(!settings.sideEdges){x.fillStyle='#eee';x.font='13px system-ui';x.fillText('Wall mode: no timer (the kerb stops players on the line)',60,140);return}
 let out=t>walk,ot=out?Math.min(t-walk,die?T:Math.max(0,T-.6)):0,back=!die&&t>walk+T-.6,px=back?Math.max(200,lineX+70-(t-(walk+T-.6))*260):Math.min(lineX+70,150+t/walk*170),alive=!(die&&ot>=T);
 let p=pvFrog(2,px/sc,70/sc);p.fx=back?-1:1;p.fy=0;if(out&&!back&&alive){p.oobT=ot;let u=clamp(ot/T,0,1);p.oobPhase=OOB_BLINK_MIN*ot+(OOB_BLINK_MAX-OOB_BLINK_MIN)*ot*u*u/3}
 x.save();x.scale(sc,sc);if(alive){drawPlayer(p,x);drawOobCue(x,p)}x.restore();
 x.font='900 22px system-ui';x.textAlign='center';x.lineWidth=5;x.strokeStyle=PAL.ink;let word=!alive?'KA-POOF!':back&&t<walk+T+.6?'PHEW!':'';if(word){x.strokeText(word,lineX+(alive?-60:70),50);x.fillStyle='#ffd23f';x.fillText(word,lineX+(alive?-60:70),50)}x.textAlign='left';
 x.fillStyle='#ddd';x.font='12px system-ui';x.fillText(`Blink ${OOB_BLINK_MIN}→${OOB_BLINK_MAX} Hz over ${T}s · back in with <${CLOSE_CALL_TIME}s left counts as a close call`,8,140)}
// Spawn points sit two in each plaza, SPAWN_ALONG either side of the arena's centre line and SPAWN_KERB out from the
// avenue's kerb. Their radius follows the frog, so they keep their on-screen size. Protection lasts until the centre
// leaves the circle.
const SPAWN_ALONG=250,SPAWN_KERB=100;let SPAWN_R=2*PLAYER_R*PLAYER_VISUAL_SCALE;
// The top-left spawn is authored; the others are its mirrors, clockwise: top-left, top-right, bottom-right, bottom-left.
// Opposite indices (0 and 2, 1 and 3) sit diagonally across the avenue.
const BASE_TRANSFORMS=[(x,y)=>({x,y}),(x,y)=>({x:W-x,y}),(x,y)=>({x:W-x,y:H-y}),(x,y)=>({x,y:H-y})];
const spawns=[];
