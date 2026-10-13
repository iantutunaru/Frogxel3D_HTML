// The layout preview shows the fixed horizontal avenue and the plazas it leaves above and below it.
function drawRoadPreview(){
 let x=$('#roadPreview').getContext('2d'),g=roadClearances();
 x.clearRect(0,0,500,180);x.fillStyle='#171a1f';x.fillRect(0,0,500,180);
 x.save();miniMapFrame(x);drawMiniMap(x);x.restore();
 x.font='bold 13px system-ui';x.fillStyle='#eee';x.fillText(`Avenue across the centre · arena ${W}×${H}u`,192,34);
 x.font='12px system-ui';x.fillStyle='#8d99a7';
 [`Plaza from kerb to fence: ${Math.round(g.plazaDepth)}u each side`,`Spawn point edge to avenue kerb: ${Math.round(g.spawnToRoad)}u`,
  `Spawn point centre to zone edge: ${Math.round(g.spawnToZone)}u`,'Avenue: 3 lanes each way, inner lane sport-only',
  settings.medianWidth?`Median island ${settings.medianWidth}u: safe, walkable ground`:'No median: the carriageways meet',
  `Two spawn points per plaza, mirrored`].forEach((s,i)=>x.fillText(s,192,58+i*20))
}
// Previews show the whole arena at one scale, centred in a 164px box. Minimap strokes scale with the arena so they keep
// their thickness on the preview at any zoom.
function miniMapFrame(x){let w=W+2*TUNNEL_EXT,s=164/Math.max(w,H);x.translate(8+(164-w*s)/2+TUNNEL_EXT*s,8+(164-H*s)/2);x.scale(s,s)}
// The obstacle minimap colours every placed piece by class and counts the pieces this layout hides.
function drawObstaclePreview(){
 let x=$('#obstaclePreview').getContext('2d'),count=cls=>obstacles.filter(o=>o.cls===cls&&!o.fixed).length;
 x.clearRect(0,0,500,180);x.fillStyle='#171a1f';x.fillRect(0,0,500,180);
 x.save();miniMapFrame(x);drawMiniMap(x);drawMiniObstacles(x);x.restore();
 x.font='bold 13px system-ui';x.fillStyle='#eee';x.fillText(`${obstacles.length} pieces · one layout`,192,30);
 x.font='12px system-ui';Object.entries(OBSTACLE_CLASSES).forEach(([cls,c],i)=>{x.fillStyle=OBSTACLE_MAP_COLOR[cls];x.fillRect(192,48+i*22,14,14);x.fillStyle=settings[c.setting]?'#ddd':'#777';x.fillText(`${c.label}: ${settings[c.setting]?count(cls):'off'}`,214,59+i*22)});
 x.fillStyle='#8d99a7';x.fillText(`Spawn points: ${Math.round(SPAWN_R)}u radius, kept clear of furniture`,192,130);
  x.fillStyle=hiddenObstacles?'#ffb36b':'#8d99a7';
  x.fillText(hiddenObstacles?`${hiddenObstacles} pieces hidden by this layout.`:'Every enabled piece fits this layout.',192,150);x.fillStyle='#8d99a7';
  x.fillText(`Always standing, solid: ${obstacles.filter(o=>o.kind==='signal').length} crossing signals, ${obstacles.filter(o=>o.kind==='xsign').length} crossing signs, ${obstacles.filter(o=>o.kind==='flagpole').length} billboard poles`,
  192,170);
}
// Each class's piece side-on at its real height, scaled so a critter would stand about 44 px tall.
const CLASS_PIECE={solid:'tree',low:'bench',hurdle:'flower bed'};
function drawClassPiece(x,cls,mid,g){let k=44/90;x.strokeStyle='#2a1e33';x.lineWidth=1.2;let R=(c,a,b,w,h)=>{x.fillStyle=c;x.fillRect(a,b,w,h);x.strokeRect(a,b,w,h)};
 if(cls==='solid'){R(FURN.trunk,mid-1.5,g-FURN.trunkTop*k,3,(FURN.trunkTop-FURN.planterH)*k);R(FURN.stone,mid-14*k,g-FURN.planterH*k,28*k,FURN.planterH*k);
  x.fillStyle=FURN.canopy[0];x.beginPath();x.arc(mid,g-124*k,27*k,0,TAU);x.fill();x.beginPath();x.arc(mid+21*k,g-110*k,17*k,0,TAU);x.arc(mid-20*k,g-112*k,17*k,
  0,TAU);x.fill()}
 else if(cls==='low'){let w=30*k;R(FURN.pad,mid-w-3,g-1.5,2*w+6,1.5);for(let s of [-1,1])R(FURN.iron,mid+s*(w-2)-1,g-FURN.backH*k,2,FURN.backH*k);R(FURN.slat,mid-w,g-FURN.seatH*k-1.5,2*w,2);R(FURN.slat,mid-w,g-FURN.backH*k,2*w,4)}
 else{R(FURN.brick,mid-21*k,g-FURN.bedH*k,42*k,FURN.bedH*k);x.fillStyle=FURN.box;for(let i=-2;i<=2;i++){x.beginPath();x.arc(mid+i*7*k,g-FURN.bedH*k-1,4.5*k,0,TAU);x.fill()}}}
// Side-on view: each class at its height, with the lunge line passing over or stopping.
function drawObstacleClassPreview(){
 let x=$('#obstacleClassPreview').getContext('2d'),ground=66,lungeY=ground-13;
 x.clearRect(0,0,500,112);x.fillStyle='#13161a';x.fillRect(0,0,500,112);x.font='12px system-ui';x.textAlign='left';
 [['solid',44,BLOCK_LUNGE&SOLID],['low',18,BLOCK_LUNGE&LOW],['hurdle',8,BLOCK_LUNGE&HURDLE]].forEach(([cls,height,lungeBlocked],i)=>{
  let x0=8+i*166,mid=x0+92,on=settings[OBSTACLE_CLASSES[cls].setting];x.globalAlpha=on?1:.4;
  x.strokeStyle='#5b5750';x.lineWidth=2;x.beginPath();x.moveTo(x0,ground);x.lineTo(x0+150,ground);x.stroke();
  drawClassPiece(x,cls,mid,ground);
  for(let [y,blocked,color] of [[lungeY,lungeBlocked,'#67d9ff']]){let end=blocked?mid-(cls==='low'?22:9):x0+146;x.strokeStyle=color;x.lineWidth=3;x.beginPath();
   x.moveTo(x0+8,y);x.lineTo(end,y);x.stroke();x.beginPath();x.moveTo(end-6,y-5);x.lineTo(end,y);x.lineTo(end-6,y+5);x.stroke();if(blocked){
   x.strokeStyle='#ff8b8b';x.beginPath();x.moveTo(end+3,y-5);x.lineTo(end+9,y+5);x.moveTo(end+9,y-5);x.lineTo(end+3,y+5);x.stroke()}}
  x.fillStyle='#eee';x.font='bold 12px system-ui';x.fillText(OBSTACLE_CLASSES[cls].label+': '+CLASS_PIECE[cls]+(on?'':' (off)'),x0,16);x.font='11px system-ui';x.fillStyle='#8d99a7';x.fillText(`lunge ${lungeBlocked?'✕':'✓'} · walk ✕ · knockback ✕`,x0,86);x.globalAlpha=1});
 x.fillStyle='#8f8a7e';x.font='11px system-ui';x.fillText('Blue: push lunge · Walking and knockback stop at every class.',8,105);
}
// Knockback decays exponentially from the push force until it falls to the stop speed.
function pushDistanceFor(force){return Math.max(0,(force-Math.min(settings.knockbackStopSpeed,force))/KNOCKBACK_FRICTION)}
function pushForceFor(momentum){return settings.pushForce+settings.pushMomentumScale*Math.max(0,momentum)}
// Charge curve: strength against hold time, with the tap, half and full points and what each gives standing still.
function drawChargePreview(){let c=$('#chargePreview'),x=c.getContext('2d'),T=settings.pushChargeTime,on=settings.pushChargeEnabled,gx=40,gy=14,gw=230,gh=110,end=T*1.25,tx=v=>gx+v/end*gw,ty=s=>gy+gh-s*gh;
 x.clearRect(0,0,500,170);x.fillStyle='#13161a';x.fillRect(0,0,500,170);x.font='11px system-ui';x.strokeStyle='#2a3038';x.lineWidth=1;x.strokeRect(gx,gy,gw,gh);
  x.fillStyle='#8d99a7';x.fillText('100%',6,gy+8);x.fillText('0%',16,gy+gh);x.fillText('0s',gx-4,gy+gh+14);x.fillText(`${T}s`,tx(T)-8,gy+gh+14);
 x.setLineDash([3,4]);x.strokeStyle='#5d6874';x.beginPath();x.moveTo(tx(T),gy);x.lineTo(tx(T),gy+gh);x.stroke();x.setLineDash([]);
 x.strokeStyle=on?'#f6c85f':'#5d6874';x.lineWidth=3;x.beginPath();for(let i=0;i<=120;i++){let v=end*i/120,y=ty(chargeStrength(v));i?x.lineTo(tx(v),y):x.moveTo(tx(v),y)}x.stroke();
 let st=on&&settings.pushChargeSteps,m=chargeMidTime(),pts=!on?[['press',0]]:st?(m<T?[['tap',0],['mid',m],['full',T]]:[['tap',0],['full',T]]):[['tap',0],['half',T/2],['full',T]],slide0=pushDistanceFor(pushForceFor(0));
 for(let [label,v] of pts){let s=chargeStrength(v);x.fillStyle='#fff';x.beginPath();x.arc(tx(v),ty(s),4,0,TAU);x.fill()}
 x.font='bold 12px system-ui';x.fillStyle='#eee';x.fillText('hold',290,22);x.fillText('strength',330,22);x.fillText('lunge',395,22);x.fillText('push slide',445,22);x.font='12px system-ui';
 pts.forEach(([label,v],i)=>{let s=chargeStrength(v),y=44+i*22;x.fillStyle='#8d99a7';x.fillText(label,290,y);x.fillStyle='#eee';
  x.fillText(`${Math.round(s*100)}%`,340,y);x.fillText(`${Math.round(settings.pushLungeDistance*s)}u`,398,y);
  x.fillText(`${Math.round(pushDistanceFor(pushForceFor(0)*s))}u`,452,y)});
 x.fillStyle='#8d99a7';x.font='11px system-ui';
  x.fillText(on?st?`Steps: tap ${Math.round(settings.pushChargeMin*100)}% · mid ${Math.round(chargeStrength(m)*100)}% at ${m}s · full at ${T}s · walk ${Math.round(settings.pushChargeMoveScale*100)}% while charging`:`Tap ${Math.round(settings.pushChargeMin*100)}% · full at ${T}s · sharpness k ${settings.pushChargeCurve} · walk ${Math.round(settings.pushChargeMoveScale*100)}% while charging`:'Charging off: every push fires on press at full strength',
  8,148);
 x.fillText(`Lunge speed stays ${Math.round(settings.pushLungeDistance/settings.pushLungeDuration)}u/s; a weaker push lunges for less time.`,8,164)}
// Charge pose preview: three hurt critters (so the HP ring shows) hold Push/Dash to tap, mid and full on a shared
// loop, then fire and rest, showing the charge pose, the step pulse and the full-charge flash at the current settings.
let cpPv=null;
function drawChargePosePreview(){let c=$('#chargePosePreview');if(!c)return;let x=c.getContext('2d'),T=settings.pushChargeTime,on=settings.pushChargeEnabled,m=chargeMidTime(),st=on&&settings.pushChargeSteps,
  holds=on?[['tap',.12],[st?'mid':'half',st&&m<T?(m+T)/2:T/2],['full',T+.6]]:[['press',0],['press',0],['press',0]],P=T+1.5,now=performance.now()*.001,ph=now%P;
 cpPv??=[0,1,2].map(i=>Object.assign(pvCombatFrog(i,0,0,1),{fy:0}));
 x.clearRect(0,0,500,172);x.fillStyle='#13161a';x.fillRect(0,0,500,172);x.fillStyle=PAL.land;x.fillRect(8,8,484,156);
 x.font='bold 12px system-ui';x.fillStyle=PAL.ink;x.fillText(`Charge pose ${settings.chargePoseScale.toFixed(1)}× · flash ${settings.fxChargeFlash?'on':'off'} · ring ${settings.fxChargeRing?'on':'off'}`,16,24);
 holds.forEach(([label,h],i)=>{let p=cpPv[i];Object.assign(p,{vx:0,vy:0,chargeT:null,chargeReleased:false,chargeDecayed:false,pushLunge:null,pushFlash:0,hp:settings.maxHealth*.6,hpLag:settings.maxHealth*.6});
  if(on&&ph<h)p.chargeT=ph;else if(ph<h+.25){p.pushLunge={};p.pushFlash=.22*(1-(ph-h)/.25)}
  pvAvatar(x,p,90+i*160,100,22);
  let s=chargeStrength(on?h:0);x.font='11px system-ui';x.fillStyle=PAL.ink;x.textAlign='center';x.fillText(`${label} · ${Math.round(s*100)}% · ${Math.round(settings.pushLungeDistance*s)}u`,90+i*160,154);x.textAlign='left'})}
// Charge pips over five seconds of mashing taps: each ▼ is a push; bars show charges, the refilling one in grey.
// Under Animation there are no charges, so the bar stays full and only the lunge and pushGap space the pushes.
function drawChargeTimeline(){let x=$('#chargeTimeline').getContext('2d'),anim=!pushCharged(),max=anim?1:settings.pushCharges,dur=5,dt=.01,charges=max,refill=0,gap=0,lunge=0,fires=[],samples=[];
 for(let t=0;t<dur;t+=dt){if(charges<max){refill-=dt;if(refill<=0){charges++;refill=charges<max?settings.pushRecovery+refill:0}}gap=Math.max(0,gap-dt);
  lunge=Math.max(0,lunge-dt);if(charges>=1&&gap<=0&&lunge<=0){if(!anim){charges--;if(refill<=0)refill=settings.pushRecovery}gap=pushGap();
  lunge=settings.pushLungeDuration*chargeStrength(0);fires.push(t)}samples.push({t,c:charges,r:charges<max?1-refill/settings.pushRecovery:0})}
 let gx=8,gw=484,gy=16,gh=60,tx=v=>gx+v/dur*gw,bh=gh/max;x.clearRect(0,0,500,110);x.fillStyle='#13161a';x.fillRect(0,0,500,110);
 for(let s of samples){let px=tx(s.t),w=gw/samples.length+.6;for(let k=0;k<max;k++){let y=gy+gh-(k+1)*bh+2;if(k<s.c){x.fillStyle='#f6c85f';x.fillRect(px,y,w,bh-4)}else if(k===s.c){x.fillStyle='rgba(246,200,95,.25)';x.fillRect(px,y+(bh-4)*(1-s.r),w,(bh-4)*s.r)}}}
 x.fillStyle='#fff';for(let v of fires){let px=tx(v);x.beginPath();x.moveTo(px-4,gy-10);x.lineTo(px+4,gy-10);x.lineTo(px,gy-3);x.fill()}
 let first=fires.filter(v=>v<1).length,later=fires.length>2?(fires.at(-1)-fires.at(-2)):0;x.fillStyle='#8d99a7';x.font='11px system-ui';for(let s=0;s<=dur;s++)x.fillText(`${s}s`,Math.min(480,tx(s)),gy+gh+12);
 x.fillStyle='#eee';x.font='12px system-ui';
  x.fillText(anim?`Mashing taps: one push every ${later.toFixed(2)}s · about ${Math.round(settings.pushLungeDistance*chargeStrength(0)/Math.max(later,
  .01))}u/s of travel (walk ${settings.moveSpeed}u/s)`:`Mashing taps: ${first} push${first===1?'':'es'} in the first second, then one every ${later.toFixed(2)}s · ${max} charge${max===1?'':'s'}, ${settings.pushRecovery}s each`,
  8,104)}
function drawPushPreview(){let x=$('#pushPreview').getContext('2d'),rows=[['standing',0,'#f6c85f'],['running',settings.moveSpeed,'#ffa45c'],['charge-walk',
 settings.pushChargeEnabled?settings.moveSpeed*settings.pushChargeMoveScale:settings.moveSpeed,'#67d9ff']],base=pushDistanceFor(pushForceFor(0));x.clearRect(0,
 0,500,84);x.fillStyle='#13161a';x.fillRect(0,0,500,84);x.font='12px sans-serif';rows.forEach(([label,momentum,color],i)=>{
 let d=pushDistanceFor(pushForceFor(momentum)),y=16+i*25;x.fillStyle='#eee';x.fillText(label,8,y+4);x.strokeStyle=color;x.lineWidth=7;x.beginPath();x.moveTo(96,
 y);x.lineTo(96+Math.min(300,d*1.2),y);x.stroke();x.fillStyle='#eee';x.fillText(`${Math.round(d)}u · ${base?(d/base).toFixed(2):'—'}×`,404,y+4)})}
// Avatar preview: the four characters in each view on pavement (each cycling through the slot colours every
// AV_COLOR_TIME, since any player can pick any animal), then all four cycling through the poses with their
// in-game effects (front, side, side flipped, back), POSE_TIME each.
const AV_POSES=['idle','walk','charge','push','block','phase','knock','stun','jab','windup','swing','reach','hold','held','throw','flinch'],AV_POSE_TIME=1.6,AV_COLOR_TIME=2;let avPv=null;
function pvAvatar(x,p,px,py,R){x.save();x.translate(px,py);let k=R*ZOOM/(BASE_PLAYER_R*PLAYER_VISUAL_SCALE);x.scale(k,k);Object.assign(p,{x:0,y:0,r:BASE_PLAYER_R/ZOOM});drawPlayerAvatar(p,x);x.restore()}
// The comic text size (comicScale) on a BONK! stamp, a death burst and a damage number, held at their full size.
function drawComicPreview(){let c=$('#comicPreview');if(!c)return;let x=c.getContext('2d'),Z=ZOOM,u=v=>v/Z,k=.45;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,500,190);x.fillStyle='#13161a';x.fillRect(0,0,500,190);x.fillStyle=PAL.land;x.fillRect(8,8,484,174);
 x.font='bold 12px system-ui';x.fillStyle=PAL.ink;x.fillText(`Comic text ${settings.comicScale.toFixed(2)}×: a stamp, a death burst, a damage number`,16,24);
 let fx=[{kind:'stamp',x:u(95),y:u(112)+PLAYER_R*3.1,text:'BONK!',color:'#ffd23f',seed:7,t:k*.7,life:.7},{kind:'comic',tier:'death',x:u(265),y:u(112),
  word:DEATH_COMIC.car[0],tag:DEATH_COMIC.car[1],fill:COMIC_FILL,ink:COMIC_WORD,seed:11,tilt:-.08,bounds:{w:u(500),h:u(190)},t:k*1.2,life:1.2},{kind:'num',
  x:u(430),y:u(112+k*44)+PLAYER_R*2.6,text:'24',big:true,t:k*.8,life:.8}];
 x.save();x.scale(Z,Z);drawBursts(x,{fx});drawFxOver(x,{fx:[fx[2]],remains:[],drops:[]},[]);x.restore()}
function drawAvatarPreview(){let x=$('#avatarPreview').getContext('2d'),t=performance.now()*.001,dirs=[[0,1],[1,0],[-1,0],[0,-1]],shift=Math.floor(t/AV_COLOR_TIME)%colors.length;
 avPv??={views:AV_SPECIES.flatMap((sp,i)=>[[0,1],[1,0],[0,-1]].map(([fx,fy])=>Object.assign(pvFrog(i,0,0),{fx,fy}))),poses:AV_SPECIES.map((sp,i)=>Object.assign(pvFrog(i,0,0),{fx:dirs[i][0],fy:dirs[i][1]}))};
 x.clearRect(0,0,500,270);x.fillStyle='#13161a';x.fillRect(0,0,500,270);
 x.fillStyle=PAL.land;x.fillRect(8,8,484,112);x.fillRect(8,128,484,134);
 x.font='bold 12px system-ui';x.fillStyle=PAL.ink;x.fillText('Views: front, side, back',16,24);
 for(let [k,p] of avPv.views.entries())Object.assign(p,{sp:AV_SPECIES[Math.floor(k/3)],color:colors[(Math.floor(k/3)+shift)%colors.length]});for(let [i,p] of avPv.poses.entries())Object.assign(p,{sp:AV_SPECIES[i],color:colors[(i+shift)%colors.length]});
 x.font='11px system-ui';AV_SPECIES.forEach((sp,i)=>{let c=(i+shift)%colors.length;x.fillStyle=colors[c];x.textAlign='center';x.fillText(sp.toUpperCase()+' · '+names[c].split(' ')[1],70+i*120,112)});x.textAlign='left';
 avPv.views.forEach((p,k)=>pvAvatar(x,p,30+k*40,74,12));
 let n=Math.floor(t/AV_POSE_TIME),pose=AV_POSES[n%AV_POSES.length],u=(t%AV_POSE_TIME)/AV_POSE_TIME;
 x.font='bold 12px system-ui';x.fillStyle=PAL.ink;x.fillText('Pose: '+pose,16,144);x.font='11px system-ui';x.fillStyle='#5d564a';x.textAlign='right';x.fillText(`${n%AV_POSES.length+1} of ${AV_POSES.length}`,484,144);x.textAlign='left';
 avPv.poses.forEach((p,i)=>{let [fx,fy]=dirs[i];Object.assign(p,{vx:0,vy:0,chargeT:null,pushLunge:null,pushFlash:0,kx:0,ky:0,stunT:0,blockHitFx:0,atk:null,poseOverride:null});p.block.blocking=false;p.phaseState.on=false;p.phaseState.meter=1;
  if(pose==='walk'){p.vx=fx*settings.moveSpeed;p.vy=fy*settings.moveSpeed}
  else if(pose==='charge')p.chargeT=u*settings.pushChargeTime*1.3;
  else if(pose==='push'){p.pushLunge={};p.pushFlash=u<.2?.22*(1-u/.2):0}
  else if(pose==='block'){p.block.blocking=true;p.block.stamina=1-.5*u}
  else if(pose==='phase'){p.phaseState.on=true;p.phaseState.meter=Math.max(.02,1-u);p.vx=fx*settings.moveSpeed*settings.phaseMoveScale;p.vy=fy*settings.moveSpeed*settings.phaseMoveScale}
  else if(pose==='knock'){p.kx=-(fx||.4)*900;p.ky=-fy*900}
  else if(pose==='stun')p.stunT=1;
  else if(pose==='jab')p.atk={kind:'light',t:settings.lightStartup+u*settings.lightActive,hit:new Set()};
  else if(pose==='windup')p.atk={kind:'heavy',t:u*settings.heavyStartup,hit:new Set()};
  else if(pose==='swing')p.atk={kind:'heavy',t:settings.heavyStartup+u*(settings.heavyActive+settings.heavyRecovery),hit:new Set()};
  else if(pose==='reach')p.atk={kind:'grab',t:u*settings.grabStartup*.99,hit:new Set()};
  else p.poseOverride=['hold','held','throw','flinch'].includes(pose)?pose:null;
  pvAvatar(x,p,70+i*120,212,22)})}
