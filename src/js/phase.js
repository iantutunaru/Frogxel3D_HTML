// Phase meter runs from 1 (full) to 0. It is the guard meter, with the guard's values and recharge mode. Phase is held:
// while it is on the meter drains over guardDuration ÷ phaseDrainScale and never refills. Going solid refills it over
// guardRegenTime from empty ('x39.08' mode: after a guardRegenDelay wait); in Cooldown mode a phase longer than the
// parry window starts the cooldown instead. Releasing is instant and free. Running dry forces the player solid and
// Exhausted for guardBreakTime (Cooldown mode: the cooldown): Phase cannot be re-entered, though the meter refills as
// usual. Entering needs only a meter above 0 and no lockout; canEnter carries the player's own blocks (their push
// lunge, a knockback). Only a fresh press enters: every press, entered or blocked, sets needsRelease, so holding
// through a forced exit, a block or a respawn never starts a phase by itself. A fresh state starts with needsRelease
// too, so a button held into a round or a respawn must be pressed again. The game and the settings preview both step
// this state.
// The guard helpers Phase shares with the Block it was built beside (from push.js, which left the build in kungfu-combat
// S5 with the rest of King of the Hill's Block), and a standing push's knockback speed with the steer that bends it
// (the knockback steer preview). Dead with the rest of Phase until Phase returns.
function guardLegacy(){return settings.guardRecharge==='x39.08'}
function guardCool(){return settings.guardRecharge==='cooldown'}
function guardRegenDelay(){return guardLegacy()?settings.guardRegenDelay:0}
// Cooldown mode: the guard is locked for guardCooldown, then full. cools counts them for the stats.
function startCool(s){s.cool=settings.guardCooldown;s.cools=(s.cools||0)+1}
function guardCooling(s){return(s.cool||0)>0}
// A guard going down after a hold: in Cooldown mode a hold longer than the parry window starts the cooldown.
function endHold(s){if(guardCool()&&(s.upT||0)>settings.parryWindow+GUARD_TAP_SLACK)startCool(s);s.upT=0}
function pushForceFor(momentum){return settings.pushForce+settings.pushMomentumScale*Math.max(0,momentum)}
// Steering turns a knockback toward the held direction by at most maxTurn radians, keeping its speed.
function turnToward(kx,ky,ix,iy,maxTurn){let speed=len(kx,ky),cur=Math.atan2(ky,kx),d=Math.atan2(iy,ix)-cur;d=Math.atan2(Math.sin(d),Math.cos(d));let a=cur+clamp(d,-maxTurn,maxTurn);return{x:Math.cos(a)*speed,y:Math.sin(a)*speed}}
const PHASE_GREY='#8a929b',DENY_FX=.3;
function freshPhase(){return{meter:1,on:false,lock:0,wait:0,cool:0,upT:0,cools:0,needsRelease:true,kept:false}}
function phaseRunTime(){return settings.guardDuration/Math.max(.01,settings.phaseDrainScale)}
// phaseSafeExit: while the caller reports the phaser overlapping a vehicle (stuck), turning solid waits: a release or a
// dry meter keeps them a ghost (kept) until clear, then they go solid (Exhausted if dry). A kept exit counts as saved.
// phaseMinEnter: a press below that meter is refused (denied) and needs a fresh press.
function stepPhase(ph,held,dt,canEnter,stuck=false){let entered=false,exited=false,exhausted=false,saved=false,denied=false,ready=false,
  solid=dry=>{saved=ph.kept;ph.on=ph.kept=false;ph.wait=guardRegenDelay();if(dry){exhausted=true;ph.upT=0;if(guardCool())startCool(ph);else ph.lock=settings.guardBreakTime}else{exited=true;endHold(ph)}};
 if(!held)ph.needsRelease=false;
 if(ph.on&&ph.meter<=1e-9){if(!stuck)solid(true)}
 else if(ph.on&&!held){if(stuck)ph.kept=true;else solid(false)}
 else if(ph.on)ph.kept=false;
 else if(held&&!ph.needsRelease){if(canEnter&&ph.lock<=0&&!guardCooling(ph)&&ph.meter>0){if(ph.meter<settings.phaseMinEnter-1e-9)denied=true;else{ph.on=entered=true;ph.upT=0}}ph.needsRelease=true}
 if(ph.on&&ph.meter>1e-9){ph.meter-=dt/phaseRunTime();ph.upT+=dt;if(ph.meter<=1e-9){ph.meter=0;if(stuck)ph.kept=true;else solid(true)}}
 else if(!ph.on){ph.lock=Math.max(0,ph.lock-dt);if(guardCooling(ph)){ph.cool=Math.max(0,ph.cool-dt);if(ph.cool<=0){ph.meter=1;ready=true}}else if(ph.wait>0)ph.wait=Math.max(0,ph.wait-dt);else ph.meter=Math.min(1,ph.meter+dt/settings.guardRegenTime)}
 return{entered,exited,exhausted,saved,denied,ready}}
function isPhasing(p){return !!(p.alive&&p.phaseState?.on)}
// The last phaseWarnTime seconds of meter flicker the ghost.
function phaseWarning(ph){return ph.on&&ph.meter*phaseRunTime()<=settings.phaseWarnTime+1e-9}
// Scripted preview: hold and release early, refill, then hold until the meter runs dry, release, sit out the Exhausted
// lockout, press once below phaseMinEnter (refused) and refill to full. The trace is rebuilt only when a phase setting changes.
let phaseTraceCache={key:'',trace:null};
function phaseTrace(){let key=Object.keys(DEFAULTS).filter(k=>k.startsWith('phase')||k.startsWith('guard')||k==='parryWindow').map(k=>settings[k]).join();if(phaseTraceCache.key===key)return phaseTraceCache.trace;
 let ph=freshPhase(),dt=1/60,pts=[],marks=[],step=0,st=0,fullT=0,t=0,denyDone=false;
 for(;t<40;t+=dt,st+=dt){
  if(step===0&&st>=.5){step=1;st=0}
  else if(step===1&&st>=Math.min(.8,phaseRunTime()*.4)){step=2;st=0}
  else if(step===2&&st>=1.4){step=3;st=0}
  else if(step===3&&st>0&&!ph.on){step=4;st=0}
  else if(step===4){if(ph.meter>=1&&ph.lock<=0)fullT+=dt;if(fullT>.6)break}
  let tryDeny=step===4&&!denyDone&&ph.lock<=0&&ph.meter>0&&ph.meter<settings.phaseMinEnter*.5;if(tryDeny)denyDone=true;let ev=stepPhase(ph,
   step===1||step===3||tryDeny,dt,true);if(ev.denied)marks.push({t,type:'deny'});if(ev.entered)marks.push({t,type:'on'});if(ev.exited)marks.push({t,type:'off'}
   );if(ev.exhausted)marks.push({t,type:'dry'});
  pts.push({t,m:ph.meter,on:ph.on,lock:ph.lock>0||guardCooling(ph),cool:guardCooling(ph),wait:!ph.on&&ph.wait>0})}
 phaseTraceCache={key,trace:{pts,marks,total:t}};return phaseTraceCache.trace}
function drawPhaseMeterPreview(){
 let x=$('#phaseMeterPreview').getContext('2d'),{pts,marks,total}=phaseTrace(),now=(performance.now()*.001)%total,cur=pts[Math.min(pts.length-1,Math.floor(now*60))],gx=150,gw=336,gy=18,gh=100,tx=t=>gx+t/total*gw,sy=s=>gy+gh-clamp(s,0,1)*gh,warnY=sy(settings.phaseWarnTime/phaseRunTime());
 x.clearRect(0,0,500,226);x.fillStyle='#13161a';x.fillRect(0,0,500,226);
 // Graph: phasing spans in white, the Exhausted lockout in grey, then the meter line with on, off and run-dry marks, the
 // flicker threshold and a playhead.
 for(let p of pts)if(p.on||p.lock){x.fillStyle=p.on?'rgba(255,255,255,.1)':'rgba(138,146,155,.22)';x.fillRect(tx(p.t),gy,gw/pts.length+.6,gh)}
 x.strokeStyle='#3a4654';x.lineWidth=1;x.strokeRect(gx,gy,gw,gh);
 if(settings.phaseWarnTime>0){x.setLineDash([4,4]);x.strokeStyle='rgba(255,255,255,.35)';x.beginPath();x.moveTo(gx,warnY);x.lineTo(gx+gw,warnY);x.stroke();x.setLineDash([])}
 if(settings.phaseMinEnter>0){let y=sy(settings.phaseMinEnter);x.setLineDash([2,4]);x.strokeStyle=PHASE_GREY;x.lineWidth=1.5;x.beginPath();x.moveTo(gx,y);x.lineTo(gx+gw,y);x.stroke();x.setLineDash([])}
 x.strokeStyle='#fff';x.lineWidth=2.5;x.beginPath();pts.forEach((p,i)=>i?x.lineTo(tx(p.t),sy(p.m)):x.moveTo(tx(p.t),sy(p.m)));x.stroke();
 for(let m of marks){let mx=tx(m.t);if(m.type==='deny'){x.fillStyle=PHASE_GREY;x.beginPath();x.moveTo(mx,gy-10);x.lineTo(mx-5,gy-2);x.lineTo(mx+5,gy-2);
  x.fill()}else if(m.type==='on'){x.fillStyle='#67d9ff';x.beginPath();x.moveTo(mx,gy-10);x.lineTo(mx-5,gy-2);x.lineTo(mx+5,gy-2);x.fill()}
  else if(m.type==='off'){x.fillStyle='#8d99a7';x.beginPath();x.moveTo(mx,gy-2);x.lineTo(mx-5,gy-10);x.lineTo(mx+5,gy-10);x.fill()}else{x.strokeStyle='#ff4f5e';
  x.lineWidth=3;x.beginPath();x.moveTo(mx-5,gy+gh-10);x.lineTo(mx+5,gy+gh);x.moveTo(mx+5,gy+gh-10);x.lineTo(mx-5,gy+gh);x.stroke()}}
 x.strokeStyle='#67d9ff';x.lineWidth=2;x.beginPath();x.moveTo(tx(now),gy);x.lineTo(tx(now),gy+gh);x.stroke();
 x.fillStyle='#8d99a7';x.font='11px system-ui';x.fillText('meter',gx,gy+gh+13);x.textAlign='right';x.fillText(`${total.toFixed(1)}s loop`,gx+gw,gy+gh+13);x.textAlign='left';
 // Frog at the playhead, drawn as in the game: ghost while phasing (flickering when low), meter arc, a grey pop on running dry.
 let frog=pvFrog(3,68,66);frog.phaseState={meter:cur.m,on:cur.on,lock:cur.lock?1:0,wait:0};drawPlayer(frog,x);
 let dry=marks.filter(m=>m.type==='dry'&&m.t<=now).at(-1),k=dry?clamp((now-dry.t)/.35,0,1):1;if(k<1){x.save();x.globalAlpha=1-k;x.strokeStyle=PHASE_GREY;x.lineWidth=4*(1-k)+.5;x.beginPath();x.arc(68,66,28*(1+k*.8),0,TAU);x.stroke();x.restore()}
 let low=cur.on&&cur.m*phaseRunTime()<=settings.phaseWarnTime+1e-9;
 x.fillStyle=cur.lock?'#ff8b8b':cur.on?'#fff':'#8d99a7';x.font='bold 12px system-ui';x.textAlign='center';x.fillText(cur.cool?'COOLDOWN':cur.lock?'EXHAUSTED':cur.on?(low?'PHASING · LOW':'PHASING'):cur.wait?'REFILL DELAY':cur.m<1?'REFILLING':'READY',68,138);x.textAlign='left';
 x.fillStyle='#ddd';x.font='12px system-ui';
 [`${GUARD_INFO[settings.guardRecharge]}: full meter ${phaseRunTime().toFixed(2)}s · refills in ${settings.guardRegenTime}s${guardRegenDelay()?` after ${guardRegenDelay()}s solid`:''} · releasing is free`,
  `Running dry: forced solid, ${guardCool()?`${settings.guardCooldown}s cooldown`:`Exhausted ${settings.guardBreakTime}s`} · entry needs ${settings.phaseMinEnter?Math.round(settings.phaseMinEnter*100)+'% meter':'any meter'}`,
  `Flicker ${settings.phaseWarnTime?`in the last ${settings.phaseWarnTime}s`:'off'} · move ${settings.phaseMoveScale?Math.round(settings.phaseMoveScale*100)+'%':'rooted'} while phasing · no Push or charge`,
  `Pushes pass through · knockback: ${settings.phaseDuringKnockback?'can phase mid-slide':'presses ignored'} · safe exit ${settings.phaseSafeExit?'on':'off'}`].forEach((s,
  i)=>x.fillText(s,8,160+i*18));
 x.fillStyle='#8d99a7';x.font='11px system-ui';x.fillText('▲ press (grey: refused) · ▼ release · ✕ dry · dashes: flicker · dots: min',150,146)
}
// Crossing preview: the avenue in cross-section, north kerb on the left, with live traffic at its real speeds and spacing.
// A frog phases off the kerb at phaseMoveScale of top speed; the dashed line is where a full meter runs out.
function drawPhaseCrossPreview(){
 let c=$('#phaseCrossPreview'),x=c.getContext('2d'),HALF=MAIN_ROAD_HALF,s=440/(2*HALF+40),speed=settings.moveSpeed*settings.phaseMoveScale,dur=phaseRunTime(),reach=speed*dur,top=26,bot=134,vh=(bot-top)/s/2,now=performance.now()*.001,start=.4,loop=start+dur+1.2,t=now%loop,el=clamp(t-start,0,dur);
 x.clearRect(0,0,500,200);x.fillStyle='#13161a';x.fillRect(0,0,500,200);
 x.font='bold 12px system-ui';x.fillStyle='#eee';x.fillText(`Crossing on a full meter · ${Math.round(speed)}u/s while phasing · dashed: meter runs out`,8,17);
 x.save();x.beginPath();x.rect(0,top,500,bot-top);x.clip();x.translate(250,(top+bot)/2);x.scale(s,s);
 x.fillStyle=PAL.sidewalk;x.fillRect(-HALF-400,-vh,800+2*HALF,2*vh);x.fillStyle=PAL.road;x.fillRect(-HALF,-vh,2*HALF,2*vh);
 if(MEDIAN_HALF){x.fillStyle=PAL.median;x.fillRect(-MEDIAN_HALF,-vh,2*MEDIAN_HALF,2*vh)}
 x.fillStyle=PAL.sportTint;for(let sign of [-1,1])x.fillRect(sign*MAIN_LANES[0]-LANE_WIDTH/2,-vh,LANE_WIDTH,2*vh);
 x.strokeStyle=PAL.laneMark;x.lineWidth=3;x.setLineDash([24,18]);x.beginPath();for(let sign of [-1,1])for(let k of [0,1]){let u=sign*(MAIN_LANES[k]+LANE_WIDTH/2);x.moveTo(u,-vh);x.lineTo(u,vh)}x.stroke();x.setLineDash([]);
 // Northern lanes run one way and southern the other; each lane's vehicles keep its real speed and spawn spacing.
 MAIN_LANES.forEach((o,k)=>{for(let sign of [-1,1]){let lane={kind:MAIN_TRAFFIC,sport:k===0},v=laneSpeed(lane),gap=Math.max(laneBaseInterval(lane)*v,
  TRUCK_LENGTH),off=previewRand(k*7+sign+3)*gap,head=((now*v+off)%gap+gap)%gap;for(let y=-vh-CAR_LENGTH+head-gap;y<vh+CAR_LENGTH;y+=gap)drawVehicle(x,{x:sign*o,
  y:sign>0?y:-y,angle:sign>0?Math.PI/2:-Math.PI/2,type:lane.sport?'sport':'car'})}});
 let endU=-HALF+reach;if(reach>0&&endU<HALF+180){x.strokeStyle='#fff';x.lineWidth=4;x.setLineDash([10,8]);x.beginPath();x.moveTo(endU,-vh);x.lineTo(endU,vh);x.stroke();x.setLineDash([])}
 let frog=pvFrog(2,-HALF+speed*el,0);frog.fx=1;frog.fy=0;frog.phaseState={meter:1-el/dur,on:t>=start&&el<dur,lock:0,wait:t<start?0:1};drawPlayer(frog,x);
 x.restore();
 let edge=-HALF+reach,lanes=0;for(let sign of [-1,1])for(let o of MAIN_LANES){let a=sign*o-LANE_WIDTH/2;lanes+=clamp((edge-a)/LANE_WIDTH,0,1)}
 x.font='12px system-ui';x.fillStyle='#ddd';
 let first=!speed?'Rooted while phasing: cars and pushes pass through you, but you cannot cross':reach>=2*HALF?`Full meter: ${Math.round(reach)}u · clears the whole ${Math.round(2*HALF)}u avenue`:`Full meter: ${Math.round(reach)}u ≈ ${lanes.toFixed(1)} of 6 lanes${MEDIAN_HALF&&edge>=MEDIAN_HALF?' + median':''} (avenue ${Math.round(2*HALF)}u)`;
 [first,`Walking across solid takes ${(2*HALF/settings.moveSpeed).toFixed(1)}s · a fully phased crossing needs ${speed?(2*HALF/speed).toFixed(1)+'s':'—'} of meter`,'Solid again inside a car is a death: plan where the meter runs out'].forEach((line,i)=>x.fillText(line,8,154+i*18))
}
function knockbackTime(force){let stop=Math.min(settings.knockbackStopSpeed,force-.001);return force>stop?Math.log(force/stop)/KNOCKBACK_FRICTION:0}
// A standing push's slide from above: straight (no input), and held fully to either side, turning at most
// knockbackSteerRate toward the input. Steering bends the slide without adding speed.
function steerPath(side){let kx=pushForceFor(0),ky=0,x=0,y=0,dt=STEP,pts=[{x,y}],ix=0,iy=side;for(let t=0;t<5&&len(kx,ky)>settings.knockbackStopSpeed;t+=dt){
 if(side){let r=turnToward(kx,ky,ix,iy,settings.knockbackSteerRate*Math.PI/180*dt);kx=r.x;ky=r.y}let d=Math.exp(-KNOCKBACK_FRICTION*dt);kx*=d;ky*=d;x+=kx*dt;
 y+=ky*dt;pts.push({x,y})}return pts}
function drawSteerPreview(){
 let x=$('#steerPreview').getContext('2d'),paths=[[0,'#f6c85f'],[-1,'#67d9ff'],[1,'#67d9ff']].map(([side,color])=>({pts:steerPath(side),color})),straight=paths[0].pts.at(-1).x||1,sc=Math.min(1.1,300/straight),ox=40,oy=75;
 x.clearRect(0,0,500,150);x.fillStyle='#13161a';x.fillRect(0,0,500,150);
 for(let {pts,color} of paths){x.strokeStyle=color;x.lineWidth=4;x.beginPath();pts.forEach((p,i)=>i?x.lineTo(ox+p.x*sc,oy+p.y*sc):x.moveTo(ox+p.x*sc,oy+p.y*sc));x.stroke();let e=pts.at(-1);x.fillStyle=color;x.beginPath();x.arc(ox+e.x*sc,oy+e.y*sc,5,0,TAU);x.fill()}
 {let r=PLAYER_R*sc;x.save();x.translate(ox,oy);x.strokeStyle=colors[1];x.lineWidth=2;x.beginPath();x.arc(0,0,r,0,TAU);x.stroke();x.translate(0,AV_FOOT*r);avDraw(x,{sp:'cat',color:colors[1],view:'side',flip:-1,pose:'knock',t:0,r,tilt:-.3});x.restore()}
 let end=paths[1].pts.at(-1),prev=paths[1].pts.at(-2)||end,bend=Math.round(Math.abs(Math.atan2(end.y-prev.y,end.x-prev.x))*180/Math.PI),dist=Math.round(len(end.x,end.y));
 x.fillStyle='#eee';x.font='12px sans-serif';x.fillText(`standing push · ${knockbackTime(pushForceFor(0)).toFixed(2)}s slide · ${Math.round(straight)}u straight`,8,16);
 x.fillStyle='#8d99a7';x.fillText(settings.knockbackSteerRate?`Gold: no input · blue: held fully sideways · bends up to ${bend}°, ends ${dist}u away`:'Steering off: the slide cannot be bent',8,140)
}
