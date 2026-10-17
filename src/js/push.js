function movePushLunge(p,dt){let l=p.pushLunge,step=Math.min(dt,l.time),speed=settings.pushLungeDistance/Math.max(.001,
 settings.pushLungeDuration)*(l.cancelled?settings.blockMotionScale:1),result=moveBodyAgainstWalls(p,l.x*speed*step,l.y*speed*step,playerWallRadius(p),
 playerWallMargin(p)),slideX=result.hitX?0:l.x,slideY=result.hitY?0:l.y;p.stats.distance+=len(result.movedX,result.movedY);
 p.stats.lungeDistance+=len(result.movedX,result.movedY);l.time=Math.max(0,l.time-step);if((result.hitX||result.hitY)&&len(slideX,
 slideY)<=WALL_SLIDE_EPS)l.ending=true;if(pushOutOfObstacles(p,playerWallRadius(p),BLOCK_LUNGE))l.ending=true;if(l.time<=.0001)l.ending=true}
function sweptPlayerContact(p,q,radius=p.r+q.r){let sx=p.frameStartX-q.frameStartX,sy=p.frameStartY-q.frameStartY,vx=(p.x-p.frameStartX)-(q.x-q.frameStartX),
 vy=(p.y-p.frameStartY)-(q.y-q.frameStartY),c=sx*sx+sy*sy-radius*radius;if(c<=0)return 0;let a=vx*vx+vy*vy;if(a<.000001)return null;let b=2*(sx*vx+sy*vy),
 disc=b*b-4*a*c;if(disc<0)return null;let time=(-b-Math.sqrt(disc))/(2*a);return time>=0&&time<=1?time:null}
function resolvePushLungeContacts(){let contacts=[];for(let p of players){if(!p.alive||!p.pushLunge)continue;let contact=null;for(let q of players){
 if(q===p||!q.alive||!q.frameContactEligible)continue;let time=sweptPlayerContact(p,q);if(time==null)continue;
 let px=p.frameStartX+(p.x-p.frameStartX)*time,py=p.frameStartY+(p.y-p.frameStartY)*time,qx=q.frameStartX+(q.x-q.frameStartX)*time,
 qy=q.frameStartY+(q.y-q.frameStartY)*time,forward=(qx-px)*p.pushLunge.x+(qy-py)*p.pushLunge.y;if(forward<=.01)continue;if(isPhasing(q)){
 if(!p.pushLunge.phasedThrough.has(q)){p.pushLunge.phasedThrough.add(q);pushPhased(q,p)}continue}if(!contact||time<contact.time)contact={attacker:p,target:q,
 time,x:p.pushLunge.x,y:p.pushLunge.y,force:p.pushLunge.force,
 kind:p.pushLunge.cancelled?'cancelled':inParryWindow(q.block)?'parried':q.block.blocking?'blocked':isKnockedBack(q)||snapLocked(q)?'immune':'hit'}}
 if(contact)contacts.push(contact)}
 // A lunge passes straight through a phasing target: no contact, no knockback, and the lunge carries on.
 // Every contact but a hit stops the lunge against the target like a wall and counts as a miss: a lunge its own attacker
 // cancelled by blocking, a parrying target (who stuns the attacker), a blocking target (whose bubble pays
 // blockHitCost), or a knocked-back target (immune). A hit on a stunned target lands normally and ends the stun.
 for(let c of contacts){let p=c.attacker,hit=c.kind==='hit';logEv('pushContact',p,{q:c.target.id,out:c.kind});p.x=p.frameStartX+(p.x-p.frameStartX)*c.time;
  p.y=p.frameStartY+(p.y-p.frameStartY)*c.time;finishPushLunge(p,hit);if(!hit)stopAtPlayer(p);if(c.kind==='immune')c.target.immuneFlash=.3;
  else if(c.kind==='blocked')absorbPush(c.target);else if(c.kind==='parried')parryPush(c.target,p)}
 let landed=contacts.filter(c=>c.kind==='hit');if(contacts.some(c=>c.kind==='immune'))beep(150,.07,'triangle');let impacts=new Map();for(let c of landed){
  c.attacker.stats.hits++;c.attacker.stats.pushesLanded++;if(c.target.stunT>0)c.attacker.stats.parryPunishes++;
  if(c.target.gcDown)c.attacker.stats.punishesLanded++;let impact=impacts.get(c.target)||{x:0,y:0,attackers:[]};impact.x+=c.x*c.force;impact.y+=c.y*c.force;
  impact.attackers.push(c.attacker);impacts.set(c.target,impact)}for(let [target,impact] of impacts){rescueFrom(target,impact.attackers,norm(impact.x,
  impact.y));interruptAction(target);markHit(target,impact.attackers,'push');cancelMotionForPush(target);target.stunT=0;target.knockKind='push';
  target.thrown=false;target.pushedBy=impact.attackers;target.slamCounted=false;target.knockActive=true;target.kx=impact.x;target.ky=impact.y}
  if(landed.length)beep(105,.1,'square');for(let p of players)if(p.pushLunge?.ending)finishPushLunge(p,false)}
function absorbPush(q){q.stats.pushesBlocked++;q.blockHitFx=BLOCK_HIT_FX;beep(140,.09,'triangle',.06);beep(95,.12,'sine',.05);if(absorbBlockHit(q.block))blockBroken(q)}
// A parry costs the parrier nothing and ends their own stun. The attacker is stunned in place and, with the Block
// loadout, loses parryStaminaDrain block stamina, which can break their block (not again while already locked out).
// A Phase attacker has no block to drain and takes the stun alone.
function parryPush(q,a){logEv('parry',q,{q:a.id});q.block.parryHit=true;q.stunT=0;q.stats.parries++;a.stats.timesParried++;
 a.stunT=settings.parryStunTime;a.vx=0;a.vy=0;a.kx=0;a.ky=0;a.pushLunge=null;
 dropGuard(a.block);
 if(a.ability==='block'&&a.block.lock<=0&&!guardCooling(a.block)&&drainBlock(a.block,settings.parryStaminaDrain))blockBroken(a);
 parryFeedback(gameScene,q,a)}
// quickRebreaks (X40.01): a break within QUICK_REBREAK s of the end of the player's previous break lockout.
const QUICK_REBREAK=1.5;
function blockBroken(p){p.stats.blocksBroken++;if(p.block.sinceLock<QUICK_REBREAK)p.stats.quickRebreaks++;p.gcDown='broken';p.blockBreakFx=BLOCK_BREAK_FX;beep(1650,.04,'square',.035);beep(980,.07,'sawtooth',.04,.02);beep(420,.14,'triangle',.04,.05)}
// Hold-to-charge: strength rises from pushChargeMin to 1 over pushChargeTime along a log curve, front-loaded by
// pushChargeCurve (k). With charging off every push is full strength. Steps (pushChargeSteps): pushChargeMin until
// pushStepMidTime, pushStepMidStrength until pushChargeTime, then full. chargeStep is the step a hold has reached (0
// tap, 1 mid, 2 full) on those thresholds in either mode, so the step stats compare across modes; a mid step at or past
// pushChargeTime is skipped.
function chargeMidTime(){return Math.min(settings.pushStepMidTime,settings.pushChargeTime)}
function chargeStep(t){return t>=settings.pushChargeTime?2:t>=chargeMidTime()?1:0}
function chargeStrength(t){if(!settings.pushChargeEnabled)return 1;if(settings.pushChargeSteps){let lv=chargeStep(t);
 return lv===2?1:lv===1?Math.max(settings.pushChargeMin,settings.pushStepMidStrength):settings.pushChargeMin}let u=clamp(t/settings.pushChargeTime,0,1),
 k=settings.pushChargeCurve,m=settings.pushChargeMin;return m+(1-m)*Math.log1p(k*u)/Math.log1p(k)}
const TAP_TIME=.1;
// Charge pose: the body is the charge cue (the ring is off by default). chargePoseK is how far into the charge pose a
// charger is, times chargePoseScale. Smooth: hold time over pushChargeTime. Steps: a fixed lean per step (STEP_POSE),
// eased in over CHARGE_EASE, with a squash pulse over CHARGE_PULSE as the mid step lands. chargeFlashK is the
// full-charge white body flash (fxChargeFlash), 1 → 0 over CHARGE_FLASH from reaching full; a released charge waiting
// out the cooldown keeps its pose but doesn't flash.
const CHARGE_EASE=.08,CHARGE_PULSE=.16,CHARGE_FLASH=.2,STEP_POSE=[.3,.65,1];
function chargePoseK(p){if(p.chargeT==null)return 0;let t=p.chargeT,k;
 if(!settings.pushChargeSteps)k=clamp(t/settings.pushChargeTime,0,1);
 else{let m=chargeMidTime(),T=settings.pushChargeTime,lv=chargeStep(t),at=lv===2?T:lv===1?m:0,from=lv===2?STEP_POSE[m<T?1:0]:lv===1?STEP_POSE[0]:0;k=from+(STEP_POSE[lv]-from)*clamp((t-at)/CHARGE_EASE,0,1);if(lv>=1&&m<T&&t-m<CHARGE_PULSE)k+=.35*Math.sin(Math.PI*(t-m)/CHARGE_PULSE)}
 return k*settings.chargePoseScale}
function chargeFlashK(p){if(!settings.fxChargeFlash||!settings.pushChargeEnabled||p.chargeT==null||p.chargeReleased||p.chargeDecayed)return 0;let d=p.chargeT-settings.pushChargeTime;return d>=0&&d<CHARGE_FLASH?1-d/CHARGE_FLASH:0}
// Max hold (pushMaxHold > 0): pushMaxHold s after reaching full, a held charge either fires itself (Fire) or drops back
// to tap strength until released (Decay to tap). 0 keeps a full charge for as long as the button is held.
const MAX_HOLD_ACTIONS=['fire','decay'];
function maxHoldCheck(p){if(!(settings.pushMaxHold>0)||p.chargeDecayed||p.chargeT<settings.pushChargeTime+settings.pushMaxHold)return;
 if(settings.pushMaxHoldAction==='decay'){p.chargeT=0;p.chargeDecayed=true;p.chargeFull=false;p.chargeStepN=0;p.stats.maxHoldDecays++;logEv('maxHold',p,{act:'decay'});sweep(700,220,.18,'triangle',.025)}
 else{p.stats.maxHoldFires++;logEv('maxHold',p,{act:'fire'});if(p.pushT>0)p.pushQueued=true;p.chargeReleased=true}}
// A press needs a charge; a press with none counts as an empty press. With charging on the press starts a charge and
// the release fires it; a release while another lunge or the gap (pushGap) is still running waits for both, then fires.
// pushQueued marks a release that had to wait for the gap, counted as pushesQueued when it fires.
// The charge is spent on firing, so a cancelled charge (Block raised, Phase entered, hit, stunned, killed) costs nothing.
function pushInput(p,i,dt){
 if(p.chargeT!=null){if(!p.chargeReleased&&i.pushHeld){if(!p.chargeDecayed)p.chargeT+=dt;chargeCue(p,dt);maxHoldCheck(p)}else{if(!p.chargeReleased&&p.pushT>0)p.pushQueued=true;p.chargeReleased=true}if(p.chargeReleased&&!p.pushLunge&&p.pushT<=0)firePush(p);return}
 if(!i.push||p.protected)return;
 if(pushCharged()&&p.charges<1){p.stats.emptyPushPresses++;beep(120,.06,'triangle',.03);return}
 if(!settings.pushChargeEnabled){if(!p.pushLunge&&p.pushT<=0){p.chargeT=0;firePush(p)}return}
 Object.assign(p,{chargeT:0,chargeReleased:!i.pushHeld,chargeTick:0,chargeFull:false,chargeStepN:0,chargeDecayed:false,pushQueued:!i.pushHeld&&p.pushT>0});
 if(p.chargeReleased&&!p.pushLunge&&p.pushT<=0)firePush(p)}
function firePush(p){let held=p.chargeT||0,s=chargeStrength(held),lv=chargeStep(held),charged=pushCharged();p.chargeT=null;p.chargeReleased=false;p.chargeDecayed=false;if(charged){p.charges--;if(p.chargeRefill<=0)p.chargeRefill=settings.pushRecovery}p.pushT=pushGap();p.pushFlash=.22;
 let st=p.stats;st.pushes++;st.pushAttempts++;if(p.pushQueued){st.pushesQueued++;p.pushQueued=false}if(charged)st.pushChargesSpent++;st.chargeSum+=s;if(settings.pushChargeEnabled){if(s>=.999)st.fullChargePushes++;if(held<TAP_TIME)st.tapPushes++;st[['pushesTap','pushesMid','pushesFull'][lv]]++}
 logEv('push',p,{s:+s.toFixed(2),held:+held.toFixed(2),lv});beginPushLunge(p,s);beep(150+90*s,.05+.04*s,'sawtooth')}
function cancelCharge(p){p.chargeT=null;p.chargeReleased=false;p.pushQueued=false;p.chargeDecayed=false}
// Entering Phase drops any push charge in progress (no Push charge is spent) and starts a fresh count of cars passed.
// Missed tap: a dull thud and a grey rim flash (fxParryWhiff). Parry back after a break: a soft two-note chime
// (fxParryReady). A safe exit pops white; a refused phase press beeps and flashes the meter ring grey.
const WHIFF_FX=.3,DENY_FX=.3;
function parryMissFeedback(p){p.whiffFx=WHIFF_FX;beep(140,.09,'triangle',.04)}
function parryReadyChime(){beep(1320,.07,'sine',.03);beep(1760,.09,'sine',.025,.06)}
// Cooldown: a soft chime when a player's guard is full again.
function guardReadyChime(p){beep(880,.08,'sine',.03);beep(1175,.12,'sine',.026,.07);if(p)p.guardReadyFx=GUARD_READY_FX}
// C8: the taunt reward is ready again: a bright three-note fanfare under the megaphone pop.
function refreshChime(){beep(988,.06,'square',.02);beep(1319,.08,'square',.02,.07);beep(1976,.14,'sine',.022,.14)}
function phaseSaved(p){p.stats.phaseSaves++;gameScene.fx.push({kind:'pop',p,color:'#fff',t:0,life:.35});beep(660,.06,'sine',.03)}
function phaseDenied(p){p.stats.phaseDenied++;p.stats.crackedRaises++;p.phaseDenyFx=DENY_FX;beep(150,.05,'triangle',.02)}
function phaseEntered(p){if(p.chargeT!=null){cancelCharge(p);p.stats.chargesCancelled++}p.stats.phaseEntries++;p.phasedCars=new Set();p.lastPhaseCars=new Set();phaseEnterFeedback(gameScene,p)}
// A manual exit is free; running dry is an Exhaustion.
function phaseExited(p,forced){if(forced){p.stats.exhaustions++;p.gcDown='exhausted';phaseExhaustFeedback(gameScene,p)}else phaseExitFeedback(gameScene,p)}
function pushPhased(q,a){q.stats.pushesPhased++;a.stats.pushesIntoPhase++;phaseRippleFeedback(gameScene,q)}
// Charging cue: soft ticks rising in pitch with strength, then one bright ping on reaching full. Steps: no ticks; a low
// thup as the mid step lands and the same ping at full. A decayed charge (max hold) is silent.
function chargeCue(p,dt){if(p.chargeDecayed)return;if(settings.pushChargeSteps){let lv=chargeStep(p.chargeT);if(lv>(p.chargeStepN||0)){p.chargeStepN=lv;
 if(lv===2){p.chargeFull=true;beep(1320,.09,'sine',.035);beep(1760,.12,'sine',.025,.05)}else{beep(196,.08,'triangle',.045);noise(.05,.025,500,0,'lowpass')}}
 return}let s=chargeStrength(p.chargeT);if(s>=.999){if(!p.chargeFull){p.chargeFull=true;beep(1320,.09,'sine',.035);beep(1760,.12,'sine',.025,.05)}return}
 p.chargeTick-=dt;if(p.chargeTick<=0){p.chargeTick=.075;beep(300+600*s,.035,'triangle',.018)}}
function stepCharges(p,dt){let max=settings.pushCharges;p.charges=Math.min(p.charges,max);if(p.charges>=max){p.chargeRefill=0;return}p.chargeRefill-=dt;if(p.chargeRefill<=0){p.charges++;p.chargeRefill=p.charges<max?settings.pushRecovery+p.chargeRefill:0}}
// Steering turns a knockback toward the held direction by at most maxTurn radians, keeping its speed.
function turnToward(kx,ky,ix,iy,maxTurn){let speed=len(kx,ky),cur=Math.atan2(ky,kx),d=Math.atan2(iy,ix)-cur;d=Math.atan2(Math.sin(d),Math.cos(d));let a=cur+clamp(d,-maxTurn,maxTurn);return{x:Math.cos(a)*speed,y:Math.sin(a)*speed}}
// A thrown player steers at throwSteerScale of the rate.
function steerKnockback(p,i,il,dt){let rate=settings.knockbackSteerRate*(p.thrown?settings.throwSteerScale:1);if(il<=.1||rate<=0)return;let r=turnToward(p.kx,p.ky,i.x,i.y,rate*Math.PI/180*dt);p.kx=r.x;p.ky=r.y}
// Deaths during a knockback credit whoever caused it; otherwise the last attacker (strike, throw or push) within
// killCreditTime. vehicle is 'car', 'truck', 'sport' or 'ko' (health ran out to a strike, throw or slam). A death
// breaks any grapple. Death clears Phase and Exhausted; the meter is full again.
function deathCredit(p){let list=p.knockActive&&p.pushedBy?p.pushedBy:p.lastHitBy&&simTime-p.lastHitT<=settings.killCreditTime+1e-9?p.lastHitBy:[];return list.filter(a=>a!==p)}
function creditKind(p){return p.knockActive&&p.pushedBy?(p.knockKind||'push'):p.lastHitKind||'push'}
// How a death comes apart (spawnRemains) and which way it flies: a KO by the last damage taken (heavy, throw,
// otherwise light), a vehicle by type, or a phase that ended inside the vehicle. The direction is the vehicle's travel,
// else the knockback if moving, else away from the attacker, else the victim's facing.
function deathStyleFor(p,vehicle,car,credit,kind){let a=credit[0],kd=len(p.kx||0,p.ky||0);
 p.deathDir=car?car.angle:kd>20?Math.atan2(p.ky,p.kx):a?Math.atan2(p.y-a.y,p.x-a.x):Math.atan2(p.fy,p.fx);
 p.deathStyle=vehicle==='oob'?'oob':vehicle==='ko'?(p.lastDamageKind==='heavy'?'heavy':p.lastDamageKind==='part'?'part':p.lastDamageKind==='throw'||kind==='throw'?'throw':'light'):car&&p.lastPhaseCars?.has(car)?'phase':vehicle==='truck'?'truck':vehicle==='sport'?'sport':'car'}

// ---------- Death, damage and respawn (from combat.js, which left the build in kungfu-combat S2). King of the Hill's;
// the duel has its own (src/js/duel-strike.js). Dead on the branch until S5 ----------
function die(p,cause,vehicle,car){if(!p.alive)return;p.carGraceT=0;{let wp=wavePhase();if(wp==='rush')p.stats.rushDeaths++;else if(wp)p.stats.lullDeaths++}
 breakGrapple(p);if(vehicle==='truck')p.stats.truckDeaths++;else if(vehicle==='sport')p.stats.sportCarDeaths++;else if(vehicle==='car')p.stats.carDeaths++;
 dropCarry(p);let oob=vehicle==='oob',credit=oob?(p.oobCredit||[]).filter(a=>a!==p):deathCredit(p),kind=oob?'push':creditKind(p),ko=vehicle==='ko';
 deathStyleFor(p,vehicle,car,credit,kind);roundDeaths[p.deathStyle]=(roundDeaths[p.deathStyle]||0)+1;
 if(ko){p.stats.combatDeaths++;for(let a of credit)a.stats.combatKOs++}else if(oob){p.stats.oobDeaths++;for(let a of credit)a.stats.ringOuts++}else for(let a of credit)a.stats.trafficKillsCaused++;
 if(kind==='throw')for(let a of credit)a.stats.throwKills++;
 p.hp=0;Object.assign(p,COMBAT_RESET,{deathCredit:credit,alive:false,respawn:settings.respawnDelay,
  phaseState:freshPhase()});p.lastPhaseCars.clear();p.block.blocking=false;p.block.parryT=0;p.block.parryOnly=false;p.stats.deaths++;p.deathVariant=null;
  deathFeedback(gameScene,p,vehicle,car?car.angle:Math.atan2(p.fy,p.fx),credit,kind);
  if(p.deathStyle==='heavy'&&p.deathVariant==='head')for(let a of credit)a.stats.headsOff++;logEv('death',p,{cause:vehicle,by:credit.map(a=>a.id),kind,
  style:p.deathStyle});deathReactions(p)}
// Living players within reactionRadius of a death pull a horror face for REACT_TIME (cosmetic only).
const REACT_TIME=.8,ANNOY_TIME=.4;
function deathReactions(p){if(!settings.reactions)return;for(let q of players)if(q!==p&&q.alive&&len(q.x-p.x,q.y-p.y)<=settings.reactionRadius)q.horrorT=REACT_TIME}
function respawn(p){let s=spawnOf(p);Object.assign(p,COMBAT_RESET,freshCharges(),{hp:settings.maxHealth,hpLag:settings.maxHealth,x:s.x,y:s.y,alive:true,protected:true,respawn:0,block:freshBlock(),phaseState:freshPhase(),pushT:0});faceCenter(p)}
function stepCombatTimers(p,dt){if(p.pumpT>0)p.stats.timePumped+=Math.min(dt,p.pumpT);for(let k of ['flinchT','grabImmuneT','tiredFx','throwFxT','spinFx','mashFx','horrorT','annoyT','pumpT','guardReadyFx','refreshFx','campPulse'])p[k]=Math.max(0,(p[k]||0)-dt)}
// Regeneration (healthRegen per second, off at 0) waits healthRegenDelay after the last damage.
function regenHealth(p,dt){if(settings.healthRegen>0&&p.hp<settings.maxHealth&&simTime-p.lastDamageT>=settings.healthRegenDelay)p.hp=Math.min(settings.maxHealth,p.hp+settings.healthRegen*dt);if(p.hp>settings.maxHealth)p.hp=settings.maxHealth}
function markHit(q,by,kind){q.lastHitBy=by;q.lastHitT=simTime;q.lastHitKind=kind;if(q.tauntCut===simTime){q.tauntCut=-1;tauntPunished(q,by.filter(a=>a&&a!==q))}
 if(q.carGraceT>0){let rivals=by.filter(a=>a&&a!==q);if(rivals.length){q.carGraceT=0;q.stats.graceCancelsSuffered++;
 for(let a of rivals)a.stats.graceCancelsCaused++}}}
// Cancels whatever the player was doing: a push charge (free), a strike or grab in progress, a push lunge.
function interruptAction(q){if(q.chargeT!=null)cancelCharge(q);q.atk=null;q.tapT=null;if(q.pushLunge)q.pushLunge=null;if(q.taunt){if(tauntRewardsOn()&&simTime>=q.tauntReadyT)q.stats.tauntRewardsCut++;q.taunt=null;q.tauntCut=simTime}}
// Damage from any source. kind: 'light', 'heavy', 'throw', 'car' or 'slam'. Spawn protection blocks it. Reaching 0
// dies: a car kill keeps its vehicle's death, everything else is a KO.
// Pumped: the attacker's tauntDamageBuff adds to everything they deal, and the victim's tauntDefenceBuff takes its
// share off everything they take, cars and slams included.
function applyDamage(p,amount,kind,by,car){if(!p.alive||p.protected||amount<=0)return;
 if(by&&by!==p&&by.pumpT>0&&settings.tauntDamageBuff>0){let extra=amount*settings.tauntDamageBuff;by.stats.buffDamage+=extra;amount+=extra}
 if(p.pumpT>0&&settings.tauntDefenceBuff>0){let cut=amount*settings.tauntDefenceBuff;p.stats.damagePrevented+=cut;amount-=cut}p.lastDamageKind=kind;dropCarry(p);let dealt=Math.min(amount,p.hp);p.hp-=amount;p.lastDamageT=simTime;
 let s=p.stats;s.damageTaken+=dealt;if(kind==='car')s.damageTakenCars+=dealt;else if(kind==='throw')s.damageTakenThrows+=dealt;else if(kind==='light'||kind==='heavy')s.damageTakenStrikes+=dealt;if(by&&by!==p)by.stats.damageDealt+=dealt;
 logEv('damage',p,{by:by&&by!==p?by.id:-1,k:kind,amt:dp1(dealt),...(car?{car:car.type}:{})});damageFeedback(gameScene,p,amount,kind);
 if(p.hp<=1e-9){p.hp=0;if(kind==='car')die(p,VEHICLES[car.type].cause,car.type,car);else die(p,'KO','ko',null)}}

// ---------- Block stamina (from guard.js, which left the build in kungfu-combat S4) ----------
// King of the Hill's Block & Parry meter, kept for the dead code that still calls it (movement, grapple, mash, phase,
// traffic, the old HUD and drawings) until it leaves with push.js in S5. The duel's own guard is src/js/duel-guard.js.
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
function inParryWindow(b){return b.blocking&&b.parryT>0}
// A press would open a parry window now: not blocking, no lockout or cooldown, and enough stamina to survive the raise.
function parryReady(b){return !b.blocking&&b.lock<=0&&!guardCooling(b)&&b.parryCd<=0&&b.stamina>raiseCost()}
// Returns true when the drain broke the block.
function drainBlock(b,amount){b.stamina-=amount;if(b.stamina<=1e-9){breakBlockState(b);return true}return false}
// Returns true when the hit broke the block.
function absorbBlockHit(b){if(!b.blocking)return false;b.stamina-=settings.blockHitCost;if(b.stamina<=1e-9){breakBlockState(b);return true}return false}
function crackLine(){return clamp(settings.blockHitCost,0,1)}
function guardState(p){return p.ability==='phase'?p.phaseState:p.block}
