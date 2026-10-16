// Normal ground maps input straight to velocity. Only the marked slip area uses momentum. A knocked-back player can
// only steer the slide (steerKnockback); facing and Push wait until it ends.
// Block can be raised at any time. C5: a blocker walks at blockMoveScale (0 plants them), with no steering a slide or
// Push; facing follows input. Raising it brakes a slide (blockSlideFriction) and a push lunge, whose push is cancelled.
// Phase is held. It cannot be entered during the player's own push lunge (a missed lunge stays punishable), while
// stunned, or, unless phaseDuringKnockback, while knocked back; those presses are dropped and need a fresh press. A
// phaser moves at phaseMoveScale of top speed and cannot press Push or charge. Each player only ever holds one of the two.
function updatePlayers(dt){
 for(let p of players){p.frameStartX=p.x;p.frameStartY=p.y;p.frameContactEligible=p.alive;p.frameLunging=!!p.pushLunge}
 for(let p of players){
  p.pushT=Math.max(0,p.pushT-dt);p.pushFlash=Math.max(0,p.pushFlash-dt);p.immuneFlash=Math.max(0,(p.immuneFlash||0)-dt);p.blockHitFx=Math.max(0,
   p.blockHitFx-dt);p.blockBreakFx=Math.max(0,p.blockBreakFx-dt);p.parryFx=Math.max(0,(p.parryFx||0)-dt);p.whiffFx=Math.max(0,(p.whiffFx||0)-dt);
   p.phaseDenyFx=Math.max(0,(p.phaseDenyFx||0)-dt);stepCombatTimers(p,dt);
  if(!p.alive){p.stats.timeDead+=dt;p.respawn-=dt;if(p.respawn<=0)respawn(p);continue}stepCharges(p,dt);if(onMedian(p))p.stats.timeOnMedian+=dt;regenHealth(p,dt);
  // busy: a strike or grab in progress, a flinch, or either side of a grapple. Block and Phase cannot start while busy.
  settleKnockback(p);let i=bufferInput(p,inputFor(p));if(p.taunt&&tauntCancelPress(i))cancelTaunt(p);let knocked=isKnockedBack(p),il=len(i.x,i.y),max=settings.moveSpeed,
   busy=!!(p.atk||p.holding||p.heldBy||p.flinchT>0||p.taunt),guard=stepBlock(p.block,i.block&&!busy,dt,p.stunT>0),blocking=p.block.blocking,ph=p.phaseState,
   ev=stepPhase(ph,i.phase&&!busy,dt,!busy&&!p.pushLunge&&p.stunT<=0&&(!knocked||settings.phaseDuringKnockback),settings.phaseSafeExit&&ph.on&&cars.some(car=>carOverlaps(p,car)));
  if(ev.entered)phaseEntered(p);if(ev.saved)phaseSaved(p);if(ev.denied)phaseDenied(p);if(ev.exited||ev.exhausted)phaseExited(p,ev.exhausted);if(ph.on)p.stats.timePhasing+=dt;
  // Cooldowns counted, a chime when a guard cools back to full, and seconds spent holding it.
  for(let g of [p.block,ph])if(g.cools){p.stats.guardCooldowns+=g.cools;g.cools=0}if((p.ability==='phase'?ev.ready:guard.ready)&&p.alive&&!guardCue14())guardReadyChime(p);if(blocking||ph.on)p.stats.timeGuarding+=dt;
  // C8: a break lockout ending flashes the guard arc gold too (Block's parry chime, when on, covers the sound).
  {let gl=guardState(p).lock>0;if(p.guardLocked&&!gl&&critterHud()&&!guardCue14()){p.guardReadyFx=GUARD_READY_FX;if(!(p.ability==='block'&&settings.fxParryReady))guardReadyChime(p)}p.guardLocked=gl}
  // C8: the taunt reward's cooldown running out pops a megaphone over the head.
  if(critterHud()&&tauntRewardsOn()&&p.tauntReadyT>0&&!p.tauntRefreshed&&simTime>=p.tauntReadyT){p.tauntRefreshed=true;p.refreshFx=REFRESH_FX;refreshChime()}
  if(guard.started){beep(560,.06,'sine',.035);if(p.pushLunge)p.pushLunge.cancelled=true;if(p.block.stamina+raiseCost()<crackLine()-1e-9)p.stats.crackedRaises++}
  if(guard.broke)blockBroken(p);if(guard.whiff)p.stats.parryWhiffs++;if(guard.spent)p.stats.whiffMeterSpent+=guard.spent;if(guard.opened)p.stats.parryAttempts++;if(guard.missed&&settings.fxParryWhiff)parryMissFeedback(p);
  if(p.block.lock>0)p.parryRearm=true;else if(p.parryRearm&&parryReady(p.block)){p.parryRearm=false;if(settings.fxParryReady&&!guardCue14())parryReadyChime()}if(blocking)p.stats.timeBlocking+=dt;guardCueStep(p,dt);
  if(p.chargeT!=null&&(blocking||knocked||p.stunT>0||busy))cancelCharge(p);
  if(p.tapT!=null&&(blocking||knocked||p.stunT>0||busy||ph.on||p.pushLunge||p.carry))p.tapT=null;
  // A held victim only mashes or counters; the grabber places them (holdStep).
  if(p.heldBy){heldStep(p,i,dt);continue}
  if(knocked){if(p.thrown){p.stats.timeHeldOrThrown+=dt;if(p.trail)p.trail.push({x:p.x,y:p.y,t:simTime})}p.vx=0;p.vy=0;if(!blocking)steerKnockback(p,i,il,dt);
   let knockFriction=(onIce(p)?settings.iceFriction:KNOCKBACK_FRICTION)*(blocking?settings.blockSlideFriction:1),knockDecay=Math.exp(-knockFriction*dt);
   p.kx*=knockDecay;p.ky*=knockDecay;moveWalkingPlayer(p,dt);settleKnockback(p);continue}
  // A parry stun roots the player in place: no walking, turning, Push or held Block until it runs out.
  if(p.stunT>0){p.stunT=Math.max(0,p.stunT-dt);p.stats.timeStunned+=dt;p.vx=0;p.vy=0;moveWalkingPlayer(p,dt);continue}
  // A flinch roots the victim like a stun. A grabber walks the victim; a strike or grab in progress runs its own movement.
  if(p.flinchT>0){p.vx=0;p.vy=0;moveWalkingPlayer(p,dt);continue}
  if(p.holding){holdStep(p,i,il,dt);continue}
  if(p.atk){attackStep(p,i,il,dt);continue}
  // Taunts: the taunter walks (tauntMoveSlow); a hit, grab, push or car ends it early (interruptAction), and the
  // player's own Push, attack, Grab or ability cancels it (above).
  if(p.taunt){tauntStep(p,dt,i);continue}
  if(i.taunt>=0&&settings.tauntLevel>0){if(canTaunt(p,blocking,ph)){startTaunt(p,i.taunt);tauntStep(p,0);continue}beep(150,.05,'triangle',.02)}
  if(mashOn()&&(i.light||i.heavy||i.grab)&&!p.carry&&!p.pushLunge&&(blocking||ph.on)&&leaveGuard(p))blocking=false;
  if(p.carry&&(i.light||i.heavy||i.grab)){if(blocking||ph.on)beep(150,.05,'triangle',.02);else throwPart(p)}
  else if(blocking||ph.on||p.pushLunge){if(i.light||i.heavy||i.grab){beep(150,.05,'triangle',.02);if(mashOn())p.stats.pressesEaten++}}
  else{let kind=attackPress(p,i,dt),held=p.tapHeld;p.tapHeld=0;if(kind&&startAttack(p,i,il,kind)){if(kind==='heavy'&&held>0){p.atk.t=Math.min(held,settings.heavyStartup*.95);p.stats.heavyHolds++}else if(kind==='light'&&settings.attackMode==='tap')p.stats.lightTaps++;attackStep(p,i,il,0);continue}}
  // Current input sets facing before actions so Push uses the pressed direction.
  if(!p.pushLunge&&il>.1){p.fx=i.x/il;p.fy=i.y/il}
  if(!blocking){if(ph.on){if(i.push)beep(150,.05,'triangle',.02)}else pushInput(p,i,dt)}if(p.chargeT!=null&&!p.pushLunge)max*=settings.pushChargeMoveScale;if(ph.on)max*=settings.phaseMoveScale;
  if(p.pushLunge)movePushLunge(p,dt);else{if(onIce(p)){if(il>.05){p.vx+=i.x*settings.acceleration*dt;p.vy+=i.y*settings.acceleration*dt}else{
   let slipDecay=Math.exp(-settings.iceFriction*dt);p.vx*=slipDecay;p.vy*=slipDecay}let speed=len(p.vx,p.vy);if(speed>max){p.vx=p.vx/speed*max;
   p.vy=p.vy/speed*max}}else{p.vx=i.x*max;p.vy=i.y*max}if(blocking){p.vx*=settings.blockMoveScale;p.vy*=settings.blockMoveScale}moveWalkingPlayer(p,dt)}
 }
 resolvePushLungeContacts();resolveStrikes();resolvePlayers();settleObstacleOverlaps();
 for(let p of players)if(p.alive)settleKnockback(p);
 for(let p of players){if(!p.alive)continue;if(p.knockActive&&!isKnockedBack(p)){p.knockActive=false;p.thrown=false;p.knockKind=''}if(p.immuneOnLand&&!isKnockedBack(p)){p.immuneOnLand=false;p.grabImmuneT=Math.max(p.grabImmuneT,settings.snapImmunity)}
  if(p.trail){p.trail=p.trail.filter(q=>simTime-q.t<TRAIL_LIFE);if(!p.trail.length&&!p.thrown)p.trail=null}if(p.protected){let s=spawnOf(p);if(len(p.x-s.x,p.y-s.y)>SPAWN_R)p.protected=false}}
}
function stopAtPlayer(p){p.vx=0;p.vy=0}
// After all movement: a lunge that ended over a Hurdle lands clear of it, and anything shoved into furniture by a
// player collision is pushed back out.
function settleObstacleOverlaps(){for(let p of players){if(!p.alive||p.pushLunge)continue;let r=playerWallRadius(p);if(p.frameLunging&&overlapsObstacle(p,r,HURDLE))landClearOfHurdle(p);if(pushOutOfObstacles(p,r,BLOCK_WALK))pushOutOfWalls(p,r,playerWallMargin(p))}}
function removeKnockbackInto(p,nx,ny){let amount=p.kx*nx+p.ky*ny;if(amount>0){p.kx-=nx*amount;p.ky-=ny*amount}}
// A planted blocker is anchored: walking bodies that meet one take the whole separation. Knocked-back bodies
// still yield to everyone, as before. Phasers pass through everyone; a phase that ends inside another player resolves
// here as an ordinary overlap.
function resolvePlayers(){for(let pass=0;pass<3;pass++)for(let a=0;a<players.length;a++)for(let b=a+1;b<players.length;b++){let p=players[a],q=players[b];
 if(!p.alive||!q.alive||isPhasing(p)||isPhasing(q))continue;let dx=q.x-p.x,dy=q.y-p.y,d=len(dx,dy),min=p.r+q.r;if(d>=min)continue;let n=d>.001?{x:dx/d,y:dy/d}:{
 x:(a+b)%2?1:-1,y:0};if(settings.throwBowling&&throwImpactOn()){if(inFlight(p)&&!inFlight(q))bowl(p,q,n);else if(inFlight(q)&&!inFlight(p))bowl(q,p,{x:-n.x,
 y:-n.y})}if(!p.alive||!q.alive)continue;let over=min-d,pKnocked=isKnockedBack(p),qKnocked=isKnockedBack(q),pForced=pKnocked,qForced=qKnocked,
 pAnchored=p.block.blocking&&!pForced,qAnchored=q.block.blocking&&!qForced,pMoves=pForced&&!qForced||qAnchored&&!pAnchored&&!pForced&&!qForced;if(pMoves){
 moveBodyAgainstWalls(p,-n.x*over,-n.y*over,playerWallRadius(p),playerWallMargin(p))}else if(qForced&&!pForced||pAnchored&&!qAnchored){moveBodyAgainstWalls(q,
 n.x*over,n.y*over,playerWallRadius(q),playerWallMargin(q))}else{moveBodyAgainstWalls(p,-n.x*over*.5,-n.y*over*.5,playerWallRadius(p),playerWallMargin(p));
 moveBodyAgainstWalls(q,n.x*over*.5,n.y*over*.5,playerWallRadius(q),playerWallMargin(q))}if(pKnocked)removeKnockbackInto(p,n.x,n.y);
 if(qKnocked)removeKnockbackInto(q,-n.x,-n.y);dx=q.x-p.x;dy=q.y-p.y;let remaining=Math.max(0,min-len(dx,dy));if(remaining>0){if(pMoves)moveBodyAgainstWalls(p,
 -n.x*remaining,-n.y*remaining,playerWallRadius(p),playerWallMargin(p));else moveBodyAgainstWalls(q,n.x*remaining,n.y*remaining,playerWallRadius(q),
 playerWallMargin(q))}}for(let p of players)if(p.alive)pushOutOfWalls(p,playerWallRadius(p),playerWallMargin(p))}
