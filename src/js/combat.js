function die(p,cause,vehicle,car){if(!p.alive)return;p.carGraceT=0;{let wp=wavePhase();if(wp==='rush')p.stats.rushDeaths++;else if(wp)p.stats.lullDeaths++}breakGrapple(p);if(vehicle==='truck')p.stats.truckDeaths++;else if(vehicle==='sport')p.stats.sportCarDeaths++;else if(vehicle==='car')p.stats.carDeaths++;dropCarry(p);let oob=vehicle==='oob',credit=oob?(p.oobCredit||[]).filter(a=>a!==p):deathCredit(p),kind=oob?'push':creditKind(p),ko=vehicle==='ko';deathStyleFor(p,vehicle,car,credit,kind);roundDeaths[p.deathStyle]=(roundDeaths[p.deathStyle]||0)+1;
 if(ko){p.stats.combatDeaths++;for(let a of credit)a.stats.combatKOs++}else if(oob){p.stats.oobDeaths++;for(let a of credit)a.stats.ringOuts++}else for(let a of credit)a.stats.trafficKillsCaused++;
 if(kind==='throw')for(let a of credit)a.stats.throwKills++;
 p.hp=0;Object.assign(p,COMBAT_RESET,{deathCredit:credit,alive:false,respawn:bootOn?(p.npc==='dummy'?2:BOOT_RESPAWN):settings.respawnDelay,phaseState:freshPhase()});p.lastPhaseCars.clear();p.block.blocking=false;p.block.parryT=0;p.block.parryOnly=false;p.stats.deaths++;p.deathVariant=null;deathFeedback(gameScene,p,vehicle,car?car.angle:Math.atan2(p.fy,p.fx),credit,kind);if(p.deathStyle==='heavy'&&p.deathVariant==='head')for(let a of credit)a.stats.headsOff++;logEv('death',p,{cause:vehicle,by:credit.map(a=>a.id),kind,style:p.deathStyle});deathReactions(p)}
// X38.07: living players within reactionRadius of a death pull a horror face for REACT_TIME (cosmetic only).
const REACT_TIME=.8,ANNOY_TIME=.4;
function deathReactions(p){if(!settings.reactions)return;for(let q of players)if(q!==p&&q.alive&&len(q.x-p.x,q.y-p.y)<=settings.reactionRadius)q.horrorT=REACT_TIME}
function respawn(p){let s=spawnOf(p);Object.assign(p,COMBAT_RESET,freshCharges(),{hp:settings.maxHealth,hpLag:settings.maxHealth,x:s.x,y:s.y,alive:true,protected:true,respawn:0,block:freshBlock(),phaseState:freshPhase(),pushT:0});faceCenter(p)}
// Melee and health (X38.06). Every player has hp out of maxHealth; 0 is a death like any other (die, vehicle 'ko').
// Light and Heavy strikes run start-up, active and recovery phases (strikeCfg reads their settings). In the active phase
// every valid player inside the arc (arc degrees wide, reach past both bodies) is hit once: Block absorbs it for stamina,
// an open parry window stuns the attacker as for a push, and anything else takes damage, knockback along the strike's
// facing and a flinch that cancels their charge, strike or grab start-up. Phasers and spawn-protected players are out of
// reach; a knocked-back target is immune and flashes, as for a push. No combos: hits never chain into each other.
// X39.09 (C3) damage tune: C3 uses the sliders; X39.08 restores Heavy 100, throws of 20 at the Push force, no impact.
const DAMAGE_TUNES=['c3','x39.08'],X8_DAMAGE={heavy:100,throw:20};
function damageC3(){return settings.damageTune!=='x39.08'}
function heavyDmg(){return damageC3()?settings.heavyDamage:X8_DAMAGE.heavy}
function throwDmg(){return damageC3()?settings.throwDamage:X8_DAMAGE.throw}
function throwForceNow(){return damageC3()?settings.throwForce:settings.pushForce}
function throwImpactOn(){return damageC3()&&settings.throwImpactDamage>0}
function strikeCfg(kind){let k=kind==='heavy'?'heavy':'light';return{damage:k==='heavy'?heavyDmg():settings.lightDamage,startup:settings[k+'Startup'],active:settings[k+'Active'],recovery:settings[k+'Recovery'],arc:settings[k+'Arc']*Math.PI/180,reach:settings[k+'Reach'],knock:settings[k+'Knockback'],flinch:settings[k+'Flinch'],blockCost:settings[k==='heavy'?'blockHeavyCost':'blockLightCost']}}
// A grab has a start-up, then either holds (and ends) or misses into grabMissRecovery. X39.15 Snap: an active window
// (snapActive) follows the start-up, catching anyone who steps in. None: a miss costs no recovery.
function grabActiveTime(){return grabSnapOn()?settings.snapActive:0}
// X39.15 pass 1: Snap has its own, longer start-up (snapStartup), so a quick hit can stop it; Current and None keep grabStartup.
function grabStartupTime(){return grabSnapOn()?settings.snapStartup:settings.grabStartup}
function grabMissTime(){return grabNone()?0:settings.grabMissRecovery}
function attackTotal(a){if(a.kind==='grab')return grabStartupTime()+grabActiveTime()+(a.missed?grabMissTime():0);let c=strikeCfg(a.kind);return c.startup+c.active+c.recovery}
function attackStage(a){if(a.kind==='grab')return a.t<grabStartupTime()?'startup':a.t<grabStartupTime()+grabActiveTime()?'active':'recovery';let c=strikeCfg(a.kind);return a.t<c.startup?'startup':a.t<c.startup+c.active?'active':'recovery'}
const GRAB_ARC=Math.PI*2/3,HOLD_TURN=Math.PI*3,SNAP_TURN=Math.PI*4,CLASH_KNOCK=350,TRAIL_LIFE=.35,RESCUE_KNOCK=500,BREAK_KNOCK=500,TIRED_FX=.6,THROW_FX=.25,SPIN_FX=.3,MASH_FX=.12;
const STAMINA_COST={light:'staminaLightCost',heavy:'staminaHeavyCost',grab:'staminaGrabCost'};
function stepCombatTimers(p,dt){if(p.pumpT>0)p.stats.timePumped+=Math.min(dt,p.pumpT);for(let k of ['flinchT','grabImmuneT','tiredFx','throwFxT','spinFx','mashFx','horrorT','annoyT','pumpT','guardReadyFx','refreshFx','campPulse'])p[k]=Math.max(0,(p[k]||0)-dt)}
// Regeneration (healthRegen per second, off at 0) waits healthRegenDelay after the last damage.
function regenHealth(p,dt){if(settings.healthRegen>0&&p.hp<settings.maxHealth&&simTime-p.lastDamageT>=settings.healthRegenDelay)p.hp=Math.min(settings.maxHealth,p.hp+settings.healthRegen*dt);if(p.hp>settings.maxHealth)p.hp=settings.maxHealth}
function lowHp(p){return p.alive&&p.hp>0&&p.hp<settings.maxHealth*settings.hpTier3/100}
function grapple(p){return p.holding?{g:p,v:p.holding}:p.heldBy?{g:p.heldBy,v:p}:null}
function markHit(q,by,kind){q.lastHitBy=by;q.lastHitT=simTime;q.lastHitKind=kind;if(q.tauntCut===simTime){q.tauntCut=-1;tauntPunished(q,by.filter(a=>a&&a!==q))}if(q.carGraceT>0){let rivals=by.filter(a=>a&&a!==q);if(rivals.length){q.carGraceT=0;q.stats.graceCancelsSuffered++;for(let a of rivals)a.stats.graceCancelsCaused++}}}
// Shared stamina (sharedStamina, X39.08 guard mode only): attacks spend the Block stamina or the Phase meter. A move the
// meter cannot pay for is refused with a "tired" cue. A spend never breaks a block or exhausts a phase; it restarts the
// meter's refill delay. In Continuous and Cooldown attacks are free.
function staminaMeter(p){return p.ability==='phase'?p.phaseState.meter:p.block.stamina}
function guardState(p){return p.ability==='phase'?p.phaseState:p.block}
// X39.14 guard cues. gcDown marks Broken (a block break) or Exhausted (a phase run dry) for as long as the lockout, or a
// Cooldown-mode cooldown, lasts; it drives the looks (guardCue X39.14) and punishesLanded (either cue). Ready comes once
// after any lockout or cooldown: for Block when the crack heals (stamina reaches blockHitCost, so the guard can take a
// push), for Phase once it can enter (phaseMinEnter). Full comes when the meter is full again after the icon was up
// (gcNeed). Both log an event; under X39.14 Ready pops gold with the guard chime and Full sparkles with a soft tick.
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
function guardIconPath(x,kind,s){x.beginPath();if(kind==='phase'){x.arc(0,-s*.15,s,Math.PI,TAU);x.lineTo(s,s);for(let i=0;i<3;i++){let x0=s-i*s*2/3;x.quadraticCurveTo(x0-s/3,s*.55,x0-s*2/3,s)}}else{x.moveTo(-s,-s);x.lineTo(s,-s);x.lineTo(s,0);x.quadraticCurveTo(s,s*.9,0,s*1.35);x.quadraticCurveTo(-s,s*.9,-s,0)}x.closePath()}
function drawGuardIcon(x,g,s){let top=g.kind==='phase'?-s*1.15:-s,bot=g.kind==='phase'?s:s*1.35,a0=x.globalAlpha*(g.alpha??1);x.save();x.globalAlpha=a0;x.lineJoin='round';x.lineCap='round';
 guardIconPath(x,g.kind,s);x.strokeStyle='rgba(255,255,255,.6)';x.lineWidth=Math.max(4,s*.6);x.stroke();x.fillStyle='rgba(21,23,26,.78)';x.fill();
 x.save();guardIconPath(x,g.kind,s);x.clip();let h=(bot-top)*clamp(g.m,0,1);x.fillStyle=g.grey?PHASE_GREY:'#fff';x.fillRect(-s-2,bot-h,2*s+4,h);x.restore();
 guardIconPath(x,g.kind,s);x.strokeStyle=PAL.ink;x.lineWidth=Math.max(2,s*.24);x.stroke();
 if(g.crack){x.beginPath();x.moveTo(-s*.1,-s);x.lineTo(s*.3,-s*.35);x.lineTo(-s*.3,s*.2);x.lineTo(s*.16,s*.85);x.strokeStyle=PAL.ink;x.lineWidth=Math.max(1.6,s*.2);x.stroke()}
 if(g.flash>0){let k=g.flash;x.globalAlpha=a0*k*.8;guardIconPath(x,g.kind,s);x.fillStyle=PARRY_GOLD;x.fill();x.globalAlpha=a0*k;x.strokeStyle=PARRY_GOLD;x.lineWidth=Math.max(2,s*.32);x.beginPath();x.arc(0,s*.1,s*1.5+(1-k)*s*1.6,0,TAU);x.stroke()}
 if(g.sparkle>0){let k=g.sparkle;x.globalAlpha=a0*Math.min(1,k*1.5);for(let i=0;i<4;i++){let a=i*TAU/4+.6+(1-k)*1.4,r=s*1.45+(1-k)*s*.8,px=Math.cos(a)*r,py=s*.1+Math.sin(a)*r,z=s*(.25+.3*k);x.beginPath();for(let j=0;j<8;j++){let rr=j%2?z*.32:z,aa=j*Math.PI/4;x.lineTo(px+Math.cos(aa)*rr,py+Math.sin(aa)*rr)}x.closePath();x.fillStyle='#fff';x.fill();x.strokeStyle=PARRY_GOLD;x.lineWidth=1;x.stroke()}}
 x.restore()}
function spendStamina(p,cost){if(!attackCostsOn()||cost<=0)return true;if(staminaMeter(p)<cost-1e-9)return false;
 if(p.ability==='phase'){p.phaseState.meter=Math.max(0,p.phaseState.meter-cost);p.phaseState.wait=guardRegenDelay()}else{p.block.stamina=Math.max(0,p.block.stamina-cost);if(p.block.lock<=0)p.block.wait=guardRegenDelay()}return true}
// Cancels whatever the player was doing: a push charge (free), a strike or grab in progress, a push lunge.
function interruptAction(q){if(q.chargeT!=null)cancelCharge(q);q.atk=null;q.tapT=null;if(q.pushLunge)q.pushLunge=null;if(q.taunt){if(tauntRewardsOn()&&simTime>=q.tauntReadyT)q.stats.tauntRewardsCut++;q.taunt=null;q.tauntCut=simTime}}
function turnFacing(p,tx,ty,maxTurn){let cur=Math.atan2(p.fy,p.fx),d=Math.atan2(ty,tx)-cur;d=Math.atan2(Math.sin(d),Math.cos(d));let a=cur+clamp(d,-maxTurn,maxTurn);p.fx=Math.cos(a);p.fy=Math.sin(a)}
// Pressing an attack cancels a push charge for free and faces the pressed direction. Spawn-protected players can't.
// X39.08 Tap/Hold: a Light press starts a pending tap (tapT) while the player walks on. Releasing before heavyHoldTime
// fires Light; reaching it starts Heavy, with the held time (tapHeld) already spent on its wind-up. Grab wins over a
// pending tap. In heavy and split modes the input already names the strike.
function attackPress(p,i,dt){if(i.grab){p.tapT=null;return 'grab'}if(settings.attackMode!=='tap')return i.heavy?'heavy':i.light?'light':null;
 if(p.tapT==null){if(!i.light)return null;if(!i.lightHeld)return 'light';p.tapT=0;return null}
 p.tapT+=dt;if(!i.lightHeld){p.tapT=null;return 'light'}if(p.tapT>=settings.heavyHoldTime-1e-9){p.tapHeld=p.tapT;p.tapT=null;return 'heavy'}return null}
function startAttack(p,i,il,kind){if(p.protected){beep(150,.05,'triangle',.02);return false}
 if(!spendStamina(p,settings[STAMINA_COST[kind]])){tiredFeedback(p);return false}
 if(p.chargeT!=null)cancelCharge(p);if(il>.1){p.fx=i.x/il;p.fy=i.y/il}
 p.atk={kind,t:0,hit:new Set(),missed:false,done:false,swung:false};p.stats[kind==='grab'?'grabAttempts':kind+'Attacks']++;logEv('attack',p,{k:kind});attackStartFeedback(p,kind);return true}
// Light: walk at lightMoveScale with the facing locked. Heavy: rooted, turning at heavyTurnRate through the wind-up;
// the facing locks when the swing goes active and the swing steps heavyStep forward. Grab: rooted; it resolves at the
// end of its start-up (X39.15 Snap: through its active window too; None: parts only).
function attackStep(p,i,il,dt){let a=p.atk;a.t+=dt;let stage=attackStage(a);
 if(a.kind==='grab'){p.vx=0;p.vy=0;if(stage!=='startup'&&!a.done){if(!a.tried){a.tried=true;if(!grabNone()&&tryGrab(p)||tryPickPart(p))return}else if(stage==='active'&&tryGrab(p))return;
  if(stage!=='active'){a.done=true;a.missed=true;grabMissed(p,a)}}}
 else if(a.kind==='light'){let sp=settings.moveSpeed*settings.lightMoveScale;p.vx=i.x*sp;p.vy=i.y*sp}
 else if(stage==='startup'){if(il>.1)turnFacing(p,i.x/il,i.y/il,settings.heavyTurnRate*Math.PI/180*dt);p.vx=0;p.vy=0}
 else if(stage==='active'){let c=strikeCfg('heavy'),sp=c.active>0?settings.heavyStep/c.active:0;p.vx=p.fx*sp;p.vy=p.fy*sp}
 else{p.vx=0;p.vy=0}
 if(a.kind!=='grab'&&stage!=='startup'&&!a.swung){a.swung=true;swingFeedback(p,a.kind);let c=strikeCfg(a.kind);gameScene.fx.push({kind:'swipe',p,heavy:a.kind==='heavy',arc:c.arc,reach:c.reach,act:c.active,t:0,life:c.active+.15})}
 moveWalkingPlayer(p,dt);
 if(p.atk===a&&a.t>=attackTotal(a)-1e-9){if(a.kind!=='grab'&&!a.hit.size)logEv('whiff',p,{k:a.kind});p.atk=null}}
function strikeable(q){return q.alive&&!isPhasing(q)&&!q.protected}
// q is in p's arc when the gap between the bodies is within reach and q's body overlaps the arc's angle.
function inArc(p,q,arc,reach){let dx=q.x-p.x,dy=q.y-p.y,d=len(dx,dy);if(d-p.r-q.r>reach)return false;if(d<.001)return true;let off=Math.acos(clamp((dx*p.fx+dy*p.fy)/d,-1,1));return off<=arc/2+Math.asin(clamp(q.r/d,0,1))}
// All of a step's strikes are found before any applies, so two players who hit each other on the same step both land.
function resolveStrikes(){let hits=[];
 for(let a of players){let k=a.atk;if(!a.alive||!k||k.kind==='grab'||attackStage(k)!=='active')continue;let c=strikeCfg(k.kind);
  for(let q of players){if(q===a||k.hit.has(q)||!strikeable(q)||!inArc(a,q,c.arc,c.reach))continue;k.hit.add(q);
   hits.push({a,q,kind:k.kind,c,out:isKnockedBack(q)||snapLocked(q)?'immune':q.block.blocking?(inParryWindow(q.block)?'parried':'blocked'):'hit'})}}
 for(let h of hits){let {a,q,c}=h;if(!q.alive)continue;logEv('strike',a,{q:q.id,k:h.kind,out:h.out});
  if(h.out==='immune'){q.immuneFlash=.3;beep(150,.07,'triangle')}
  else if(h.out==='parried'){a.stats.strikesParried++;a.atk=null;parryPush(q,a)}
  else if(h.out==='blocked'){a.stats.strikesBlocked++;q.blockHitFx=BLOCK_HIT_FX;strikeBlockedFeedback(q,h.kind);if(drainBlock(q.block,c.blockCost))blockBroken(q)}
  else landStrike(a,q,h.kind,c)}}
function landStrike(a,q,kind,c){let dir={x:a.fx,y:a.fy};rescueFrom(q,[a],dir);if(q.gcDown)a.stats.punishesLanded++;if(q.stunT>0){a.stats.parryPunishes++;q.stunT=0}interruptAction(q);
 q.flinchT=Math.max(q.flinchT,c.flinch);q.stats.flinches++;a.stats[kind+'Hits']++;
 q.vx=0;q.vy=0;q.kx=dir.x*c.knock;q.ky=dir.y*c.knock;q.knockActive=c.knock>settings.knockbackStopSpeed;q.pushedBy=q.knockActive?[a]:null;q.knockKind='strike';q.thrown=false;q.slamCounted=false;
 markHit(q,[a],'strike');strikeHitFeedback(a,q,kind);applyDamage(q,c.damage,kind,a)}
// Damage from any source. kind: 'light', 'heavy', 'throw', 'car' or 'slam'. Spawn protection blocks it. Reaching 0
// dies: a car kill keeps its vehicle's death, everything else is a KO.
// X39.08 pumped: the attacker's tauntDamageBuff adds to everything they deal, and the victim's tauntDefenceBuff takes its
// share off everything they take, cars and slams included.
function applyDamage(p,amount,kind,by,car){if(!p.alive||p.protected||amount<=0)return;
 if(by&&by!==p&&by.pumpT>0&&settings.tauntDamageBuff>0){let extra=amount*settings.tauntDamageBuff;by.stats.buffDamage+=extra;amount+=extra}
 if(p.pumpT>0&&settings.tauntDefenceBuff>0){let cut=amount*settings.tauntDefenceBuff;p.stats.damagePrevented+=cut;amount-=cut}p.lastDamageKind=kind;dropCarry(p);let dealt=Math.min(amount,p.hp);p.hp-=amount;p.lastDamageT=simTime;
 let s=p.stats;s.damageTaken+=dealt;if(kind==='car')s.damageTakenCars+=dealt;else if(kind==='throw')s.damageTakenThrows+=dealt;else if(kind==='light'||kind==='heavy')s.damageTakenStrikes+=dealt;if(by&&by!==p)by.stats.damageDealt+=dealt;
 logEv('damage',p,{by:by&&by!==p?by.id:-1,k:kind,amt:dp1(dealt),...(car?{car:car.type}:{})});damageFeedback(gameScene,p,amount,kind);
 if(p.hp<=1e-9){p.hp=0;if(kind==='car')die(p,VEHICLES[car.type].cause,car.type,car);else die(p,'KO','ko',null)}}
// Grapple. A grab takes the nearest valid player in reach and in front: alive, solid, unprotected, not knocked back,
// not already in a grapple, and past their grab immunity. It ignores Block and parry windows, and ends a stun.
function grabbable(q){return q.alive&&!isPhasing(q)&&!q.protected&&!isKnockedBack(q)&&!q.holding&&!q.heldBy&&q.grabImmuneT<=0}
// X39.15 Guard-breaker only (grabGuardOnly): a grab connects only on a critter who is blocking, Broken or Exhausted
// (gcDown) or parry-stunned. The nearest valid critter in reach is the target; the nearest one refused for not guarding
// is remembered so a miss can flash them immune.
function guardBreakable(q){return q.block.blocking||!!q.gcDown||q.stunT>0}
function grabTarget(g){let best=null,bd=Infinity,refused=null,rd=Infinity;for(let q of players){if(q===g||!grabbable(q)||!inArc(g,q,GRAB_ARC,settings.grabReach))continue;let d=len(q.x-g.x,q.y-g.y);if(settings.grabGuardOnly&&!guardBreakable(q)){if(d<rd){rd=d;refused=q}continue}if(d<bd){bd=d;best=q}}return{best,refused}}
