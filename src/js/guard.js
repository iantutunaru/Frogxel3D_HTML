function guardLegacy(){return settings.guardRecharge==='x39.08'}
function guardCool(){return settings.guardRecharge==='cooldown'}
function guardRegenDelay(){return guardLegacy()?settings.guardRegenDelay:0}
function raiseCost(){return guardLegacy()?settings.blockStartCost:0}
function whiffScoped(){return settings.parryWhiffScope==='all'||guardLegacy()}
function whiffCost(){return whiffScoped()&&settings.mashParry?settings.parryWhiffCost:0}
function attackCostsOn(){return guardLegacy()&&settings.sharedStamina}
// Cooldown mode: the guard is locked for guardCooldown, then full. cools counts them for the stats.
function startCool(s){s.cool=settings.guardCooldown;s.cools=(s.cools||0)+1}
function guardCooling(s){return(s.cool||0)>0}
// X40.01 (blockBreakRefill, Continuous mode only): Block stamina refills through its break lockout, as Phase's meter does.
function blockBreakRefill(){return settings.blockBreakRefill&&settings.guardRecharge==='continuous'}
// A guard going down after a hold: in Cooldown mode a hold longer than the parry window starts the cooldown.
function endHold(s){if(guardCool()&&(s.upT||0)>settings.parryWindow+GUARD_TAP_SLACK)startCool(s);s.upT=0}
function dropGuard(b){if(!b.blocking)return;b.blocking=false;b.wait=guardRegenDelay();endHold(b)}
const BLOCK_HIT_FX=.25,BLOCK_BREAK_FX=.45,PARRY_GOLD='#ffd76a',PARRY_FX=.35;
// Parry: the first parryWindow seconds of every raise (parryT counts it down). A push landing in it is parried instead
// of absorbed (parryHit); a window that closes without one is a whiff, and starts a parryCooldown (parryCd) during
// which raises open no window: Block still works, but cannot parry. A stunned player cannot hold Block: a press raises
// a parry-only shield (parryOnly) that drops when its window closes, even if Block is still held, and cannot be raised
// during the cooldown.
// mashParry: releasing during the window no longer closes it. The raise becomes a parry-only shield that drops when
// the window closes, unless Block is held again by then, which carries on as a normal Block. A missed tap (a whiff
// whose shield drops, or that was released) costs parryWhiffCost stamina, so mashing pays for itself and can break.
function freshBlock(){return{stamina:1,blocking:false,lock:0,wait:0,cool:0,upT:0,cools:0,sinceLock:Infinity,needsRelease:false,parryT:0,parryHit:false,parryOnly:false,parryCd:0}}
function breakBlockState(b){b.blocking=false;b.stamina=0;b.wait=0;b.upT=0;b.needsRelease=true;if(guardCool()){b.lock=0;startCool(b)}else b.lock=settings.guardBreakTime}
// ready: a cooldown just ended (the guard is full again).
function stepBlock(b,held,dt,stunned=false){let started=false,broke=false,whiff=false,missed=false,opened=false,ready=false,spent=0;if(!held)b.needsRelease=false;b.sinceLock+=dt;b.parryCd=Math.max(0,b.parryCd-dt);
 if(b.blocking&&!held){if(settings.mashParry&&b.parryT>0)b.parryOnly=true;else dropGuard(b)}
 if(b.parryT>0){b.parryT=b.blocking?Math.max(0,b.parryT-dt):0;if(b.parryT<=0){whiff=!b.parryHit;if(whiff)b.parryCd=settings.parryCooldown;
  let drop=b.parryOnly&&b.blocking&&(!settings.mashParry||stunned||!held);if(drop){dropGuard(b);b.needsRelease=true}b.parryOnly=false;
  missed=whiff&&(drop||!held);if(missed&&whiffCost()>0){spent=Math.min(Math.max(0,b.stamina),whiffCost());if(drainBlock(b,whiffCost()))broke=true}}}
 if(!b.blocking&&held&&!b.needsRelease&&b.lock<=0&&!guardCooling(b)&&!(stunned&&b.parryCd>0)){b.blocking=started=true;b.upT=0;b.stamina-=raiseCost();b.parryT=b.parryCd>0?0:settings.parryWindow;opened=b.parryT>0;b.parryHit=false;b.parryOnly=stunned}
 if(b.blocking){b.stamina-=dt/settings.guardDuration;b.upT+=dt;if(b.stamina<=1e-9){breakBlockState(b);broke=true}}
 else if(b.lock>0){b.lock=Math.max(0,b.lock-dt);if(b.lock<=0)b.sinceLock=0;if(blockBreakRefill())b.stamina=Math.min(1,b.stamina+dt/settings.guardRegenTime)}
 else if(guardCooling(b)){b.cool=Math.max(0,b.cool-dt);if(b.cool<=0){b.stamina=1;ready=true}}else if(b.wait>0)b.wait=Math.max(0,b.wait-dt);else b.stamina=Math.min(1,b.stamina+dt/settings.guardRegenTime);
 return{started,broke,whiff,missed,opened,ready,spent}}
function whiffCostText(){let parts=[whiffCost()>0?`−${Math.round(whiffCost()*100)}% stamina`:'',settings.parryCooldown>0?`${settings.parryCooldown}s cooldown`:''].filter(Boolean);return parts.join(' + ')||'free'}
function inParryWindow(b){return b.blocking&&b.parryT>0}
// A press would open a parry window now: not blocking, no lockout or cooldown, and enough stamina to survive the raise.
function parryReady(b){return !b.blocking&&b.lock<=0&&!guardCooling(b)&&b.parryCd<=0&&b.stamina>raiseCost()}
// Returns true when the drain broke the block.
function drainBlock(b,amount){b.stamina-=amount;if(b.stamina<=1e-9){breakBlockState(b);return true}return false}
// Returns true when the hit broke the block.
function absorbBlockHit(b){if(!b.blocking)return false;b.stamina-=settings.blockHitCost;if(b.stamina<=1e-9){breakBlockState(b);return true}return false}
// Scripted preview: raise and release early, refill, mash four taps, then hold and absorb a push until the block breaks,
// sit out the lockout and refill to full. The trace is rebuilt only when a block setting changes.
let blockTraceCache={key:'',trace:null};
function blockTrace(){let key=Object.keys(DEFAULTS).filter(k=>k.startsWith('block')||k.startsWith('guard')||k.startsWith('parry')||k==='mashParry').map(k=>settings[k]).join();if(blockTraceCache.key===key)return blockTraceCache.trace;
 let b=freshBlock(),dt=1/60,pts=[],marks=[],phase=0,pt=0,hitDone=false,fullT=0,t=0;
 for(;t<40;t+=dt,pt+=dt){
  if(phase===0&&pt>=.5){phase=1;pt=0;hitDone=false}
  else if(phase===1&&(pt>=Math.min(1,settings.guardDuration*.4)||!b.blocking&&pt>0)){phase=2;pt=0;marks.push({t,type:'release'})}
  else if(phase===2&&pt>=1.3){phase=5;pt=0}
  else if(phase===5&&pt>=.72){phase=6;pt=0}
  else if(phase===6&&pt>=1.3){phase=3;pt=0;hitDone=false}
  else if(phase===3&&(b.lock>0||pt>12)){phase=4;pt=0}
  else if(phase===4){if(b.stamina>=1&&b.lock<=0)fullT+=dt;if(fullT>.6)break}
  let held=phase===1||phase===3||phase===5&&pt%.18<.07,ev=stepBlock(b,held,dt);if(ev.missed)marks.push({t,type:'whiff'});if(ev.started)marks.push({t,type:'press'});
  if(phase===3&&!hitDone&&pt>=.45&&b.blocking){hitDone=true;marks.push({t,type:'hit'});if(absorbBlockHit(b))ev.broke=true}
  if(ev.broke)marks.push({t,type:'break'});
  pts.push({t,s:b.stamina,blocking:b.blocking,parry:inParryWindow(b),parryCd:b.parryCd>0,ready:parryReady(b),lock:b.lock>0||guardCooling(b),cool:guardCooling(b),wait:!b.blocking&&b.lock<=0&&b.wait>0})}
 blockTraceCache={key,trace:{pts,marks,total:t}};return blockTraceCache.trace}
function drawBlockBubble(x,r,stamina,flash,parry=false){let R=Math.max(.5,r*settings.blockBubbleRadius*stamina),g=x.createRadialGradient(0,0,R*.35,0,0,R);
 g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.7,`rgba(255,255,255,${.16+.3*flash})`);g.addColorStop(1,`rgba(255,255,255,${.5+.45*flash})`);x.save();
 x.fillStyle=g;x.beginPath();x.arc(0,0,R,0,TAU);x.fill();if(!lowQuality()){x.shadowColor='#fff';x.shadowBlur=10+14*flash}x.strokeStyle='rgba(255,255,255,.92)';
 x.lineWidth=2.5+3*flash;x.stroke();if(parry){if(!lowQuality()){x.shadowColor=PARRY_GOLD;x.shadowBlur=16}x.strokeStyle=PARRY_GOLD;x.lineWidth=5;x.beginPath();
 x.arc(0,0,R+3,0,TAU);x.stroke()}x.restore()}
function drawBlockShards(x,r,k){x.save();x.strokeStyle=`rgba(255,255,255,${k})`;x.lineWidth=3;x.lineCap='round';for(let i=0;i<9;i++){let a=i/9*TAU+.3,d=r*1.1+(1-k)*r*2.2;x.beginPath();x.moveTo(Math.cos(a)*d,Math.sin(a)*d);x.lineTo(Math.cos(a+.18)*(d+9),Math.sin(a+.18)*(d+9));x.stroke()}x.restore()}

// ---------- Guard cues (from combat.js, which left the build in kungfu-combat S2; dead on the branch until S4) ----------
// The guard's meter: the Block stamina or the Phase meter.
function staminaMeter(p){return p.ability==='phase'?p.phaseState.meter:p.block.stamina}
function guardState(p){return p.ability==='phase'?p.phaseState:p.block}
// Guard cues. gcDown marks Broken (a block break) or Exhausted (a phase run dry) for as long as the lockout, or a
// Cooldown-mode cooldown, lasts; it drives the looks (the 'x39.14' guard cue) and punishesLanded (either cue). Ready
// comes once after any lockout or cooldown: for Block when the crack heals (stamina reaches blockHitCost, so the guard
// can take a push), for Phase once it can enter (phaseMinEnter). Full comes when the meter is full again after the icon
// was up (gcNeed). Both log an event; under the 'x39.14' cue Ready pops gold with the guard chime and Full sparkles
// with a soft tick.
const GC_READY_FX=.6,GC_FULL_FX=.8,GC_FADE=.4;
function guardCue14(){return critterHud()&&settings.guardCue==='x39.14'}
function guardMeter(p){let g=guardState(p);return p.ability==='phase'?g.meter:g.stamina}
function guardLockedNow(g){return g.lock>0||guardCooling(g)}
function crackLine(){return clamp(settings.blockHitCost,0,1)}
function guardCracked(p){return p.ability==='block'&&p.block.stamina<crackLine()-1e-9}
function guardGrey(p){let g=guardState(p);return guardLockedNow(g)||p.ability==='phase'&&g.meter<settings.phaseMinEnter-1e-9}
function brokenLook(p){return p.alive&&p.gcDown==='broken'&&settings.fxBrokenDazed&&guardCue14()}
function exhaustedLook(p){return p.alive&&p.gcDown==='exhausted'&&settings.fxExhaustedLook&&guardCue14()}
function fullTick(){beep(1568,.05,'sine',.014);beep(2093,.06,'sine',.01,.04)}
function guardCueStep(p,dt){let g=guardState(p),phaser=p.ability==='phase',locked=guardLockedNow(g),m=guardMeter(p),held=phaser?g.on:g.blocking;
 p.gcReadyFx=Math.max(0,(p.gcReadyFx||0)-dt);p.gcFullFx=Math.max(0,(p.gcFullFx||0)-dt);
 if(p.gcDown&&!locked)p.gcDown=null;
 if(locked)p.gcRecover=true;
 else if(p.gcRecover&&m>=(phaser?settings.phaseMinEnter:crackLine())-1e-9){p.gcRecover=false;logEv('guardReady',p,{m:+m.toFixed(2)});if(guardCue14()){p.gcReadyFx=GC_READY_FX;guardReadyChime()}}
 if(held||locked||m<.999)p.gcNeed=true;
 else if(p.gcNeed){p.gcNeed=false;logEv('guardFull',p);if(guardCue14()){p.gcFullFx=GC_FULL_FX;if(settings.fxFullSparkle&&!(p.gcReadyFx>0))fullTick()}}}
// The icon's state for a player, or null when it's hidden (Contextual: only while the meter isn't full, then fading out
// after the Full sparkle).
function guardIconState(p){if(!guardCue14()||!p.alive)return null;let always=settings.indicatorVisibility==='always';if(!always&&!p.gcNeed&&!(p.gcFullFx>0))return null;
 return{kind:p.ability==='phase'?'phase':'block',m:guardMeter(p),grey:guardGrey(p),crack:guardCracked(p),flash:(p.gcReadyFx||0)/GC_READY_FX,sparkle:settings.fxFullSparkle?(p.gcFullFx||0)/GC_FULL_FX:0,alpha:always||p.gcNeed?1:Math.min(1,p.gcFullFx/GC_FADE)}}
// The icon, centred on the origin, s px from the centre to each side: a shield (Block) or a ghost (Phase) over a dark
// track, filled from the bottom with the meter, grey while it can't be used and white while it can, cracked while a
// Block couldn't take a push; a gold flash and ring on Ready, four sparkles on Full.
function guardIconPath(x,kind,s){x.beginPath();if(kind==='phase'){x.arc(0,-s*.15,s,Math.PI,TAU);x.lineTo(s,s);for(let i=0;i<3;i++){let x0=s-i*s*2/3;
 x.quadraticCurveTo(x0-s/3,s*.55,x0-s*2/3,s)}}else{x.moveTo(-s,-s);x.lineTo(s,-s);x.lineTo(s,0);x.quadraticCurveTo(s,s*.9,0,s*1.35);x.quadraticCurveTo(-s,s*.9,
 -s,0)}x.closePath()}
function drawGuardIcon(x,g,s){let top=g.kind==='phase'?-s*1.15:-s,bot=g.kind==='phase'?s:s*1.35,a0=x.globalAlpha*(g.alpha??1);x.save();x.globalAlpha=a0;x.lineJoin='round';x.lineCap='round';
 guardIconPath(x,g.kind,s);x.strokeStyle='rgba(255,255,255,.6)';x.lineWidth=Math.max(4,s*.6);x.stroke();x.fillStyle='rgba(21,23,26,.78)';x.fill();
 x.save();guardIconPath(x,g.kind,s);x.clip();let h=(bot-top)*clamp(g.m,0,1);x.fillStyle=g.grey?PHASE_GREY:'#fff';x.fillRect(-s-2,bot-h,2*s+4,h);x.restore();
 guardIconPath(x,g.kind,s);x.strokeStyle=PAL.ink;x.lineWidth=Math.max(2,s*.24);x.stroke();
 if(g.crack){x.beginPath();x.moveTo(-s*.1,-s);x.lineTo(s*.3,-s*.35);x.lineTo(-s*.3,s*.2);x.lineTo(s*.16,s*.85);x.strokeStyle=PAL.ink;x.lineWidth=Math.max(1.6,s*.2);x.stroke()}
 if(g.flash>0){let k=g.flash;x.globalAlpha=a0*k*.8;guardIconPath(x,g.kind,s);x.fillStyle=PARRY_GOLD;x.fill();x.globalAlpha=a0*k;x.strokeStyle=PARRY_GOLD;x.lineWidth=Math.max(2,s*.32);x.beginPath();x.arc(0,s*.1,s*1.5+(1-k)*s*1.6,0,TAU);x.stroke()}
 if(g.sparkle>0){let k=g.sparkle;x.globalAlpha=a0*Math.min(1,k*1.5);for(let i=0;i<4;i++){let a=i*TAU/4+.6+(1-k)*1.4,r=s*1.45+(1-k)*s*.8,px=Math.cos(a)*r,
  py=s*.1+Math.sin(a)*r,z=s*(.25+.3*k);x.beginPath();for(let j=0;j<8;j++){let rr=j%2?z*.32:z,aa=j*Math.PI/4;x.lineTo(px+Math.cos(aa)*rr,py+Math.sin(aa)*rr)}
  x.closePath();x.fillStyle='#fff';x.fill();x.strokeStyle=PARRY_GOLD;x.lineWidth=1;x.stroke()}}
 x.restore()}
