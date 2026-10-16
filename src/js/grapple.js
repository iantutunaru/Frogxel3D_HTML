// Snap clash: two live grabs that would take each other on the same step bounce both apart, and nobody is thrown. The
// other grab counts as live if it goes live this step, whichever of the two the step processes first.
function tryGrab(g){let {best,refused}=grabTarget(g);if(refused&&g.atk)g.atk.refused=refused;if(!best)return false;
 let qa=best.atk;if(grabSnapOn()&&qa&&qa.kind==='grab'&&!qa.done&&qa.t+STEP>=grabStartupTime()-1e-9&&grabTarget(best).best===g){grabClash(g,best);return true}
 g.atk=null;seize(g,best,true,true);return true}
// A Snap connect stamps GRAB! in the grabber's colour over the victim and holds the frame SNAP_HITSTOP.
const SNAP_HITSTOP=.06;
function snapConnectFeedback(g,v){gameScene.fx.push({kind:'stamp',x:v.x,y:v.y,text:'GRAB!',color:g.color,t:0,life:.6});gameScene.hitStop=Math.max(gameScene.hitStop||0,SNAP_HITSTOP)}
function grabMissed(p,a){let q=a.refused;if(q&&q.alive&&!grabNone()){q.immuneFlash=.3;p.stats.grabRefused++;beep(150,.07,'triangle')}if(!grabNone())p.stats.grabMisses++;logEv('grabMiss',p,q?{refused:q.id}:undefined);grabMissFeedback(p)}
function grabClash(a,b){let n=norm(b.x-a.x,b.y-a.y);for(let [p,s] of [[a,-1],[b,1]]){p.atk=null;p.stats.grabClashes++;p.kx=n.x*s*CLASH_KNOCK;
 p.ky=n.y*s*CLASH_KNOCK;p.knockActive=true;p.pushedBy=null;p.knockKind='break';p.thrown=false;p.slamCounted=false;p.grabImmuneT=Math.max(p.grabImmuneT,
 settings.grabImmunity)}
 logEv('grabClash',a,{q:b.id});gameScene.fx.push({kind:'stamp',x:(a.x+b.x)/2,y:(a.y+b.y)/2,text:'CLASH!',color:'#fff3c4',t:0,life:.8});beep(880,.05,'square',.04);beep(660,.08,'square',.035,.04);padRumble(a,90,.4,.4);padRumble(b,90,.4,.4)}
// Snap: both sides of a wind-up are untouchable by strikes, pushes, grabs, parts and bowling (cars still hit).
function snapLocked(p){return !!(p.holding?p.snapHold:p.heldBy&&p.heldBy.snapHold)}
// counterable: the victim gets grabCounterWindow to flip the grab (a counter's own grab can't be countered).
function seize(g,v,counterable,counted){dropCarry(v);if(v.stunT>0)g.stats.parryPunishes++;if(counted&&v.gcDown)g.stats.punishesLanded++;interruptAction(v);v.stunT=0;v.flinchT=0;v.vx=v.vy=v.kx=v.ky=0;v.knockActive=false;v.pushedBy=null;v.thrown=false;
 let b=v.block;if(b.blocking){dropGuard(b);b.parryT=0;b.parryOnly=false}b.needsRelease=true;
 let snap=grabSnapOn();counterable=counterable&&(!snap||settings.snapCounter);
 g.holding=v;v.heldBy=g;g.snapHold=snap;g.holdT=snap?settings.snapWindup:settings.grabHoldTime;g.grabDash=null;g.grabDashUsed=false;v.mash=0;v.counterT=counterable?settings.grabCounterWindow:0;v.canCounter=counterable;
 if(counted){g.stats.grabsLanded++;v.stats.timesGrabbed++}logEv('grab',g,{q:v.id,counter:!counted});if(snap)snapConnectFeedback(g,v);markHit(v,[g],'grab');placeVictim(g,v);grabFeedback(g,v)}
// Ends a grapple with no knockback (a timeout drop, a death, a throw or a break applies its own). Both sides get
// grabImmunity so the grab can't chain straight back.
// Snap: the victim's immunity is snapImmunity, counted again from landing (immuneOnLand).
function releaseGrab(g){let v=g.holding;if(!v)return;let snap=g.snapHold;g.holding=null;g.snapHold=false;g.grabDash=null;v.heldBy=null;g.holdT=0;v.mash=0;
 v.counterT=0;v.canCounter=false;v.grabImmuneT=snap?settings.snapImmunity:settings.grabImmunity;v.immuneOnLand=snap;g.grabImmuneT=Math.max(g.grabImmuneT,
 settings.grabImmunity)}
function breakGrapple(p){let g=grapple(p);if(g)releaseGrab(g.g)}
// The victim hangs in front of the grabber. When a wall or obstacle stops the victim, the grabber is held back by the
// same amount, so the pair stops together.
function placeVictim(g,v){let d=g.r+v.r+2,tx=g.x+g.fx*d,ty=g.y+g.fy*d,r=playerWallRadius(v);moveBodyAgainstWalls(v,tx-v.x,ty-v.y,r,playerWallMargin(v));pushOutOfObstacles(v,r,BLOCK_WALK);
 let ex=v.x-tx,ey=v.y-ty;if(len(ex,ey)>.5){let gr=playerWallRadius(g);moveBodyAgainstWalls(g,ex,ey,gr,playerWallMargin(g));pushOutOfObstacles(g,gr,BLOCK_WALK)}
 v.vx=v.vy=v.kx=v.ky=0;v.fx=-g.fx;v.fy=-g.fy}
// The grabber drags at grabDragScale and turns at HOLD_TURN. C6: Grab again throws. Push is a grab dash (grabDashScale
// above 0) or, at 0, throws too. The hold drops after grabHoldTime, dash or not. Snap: the grabber stands and swings
// the victim round toward the stick (fast enough to reach any direction within the wind-up), then throws when it runs
// out.
function snapStep(g,i,il,dt){let v=g.holding,rate=Math.max(SNAP_TURN,Math.PI/Math.max(.05,settings.snapWindup));if(il>.1)turnFacing(g,i.x/il,i.y/il,rate*dt);g.vx=g.vy=0;moveWalkingPlayer(g,dt);placeVictim(g,v);
 g.holdT-=dt;if(g.holdT<=0)throwVictim(g)}
function holdStep(g,i,il,dt){if(g.snapHold){snapStep(g,i,il,dt);return}let v=g.holding;if(il>.1)turnFacing(g,i.x/il,i.y/il,HOLD_TURN*dt);
 if(i.grab||i.push&&settings.grabDashScale<=0){throwVictim(g);g.vx=g.vy=0;moveWalkingPlayer(g,dt);return}
 if(i.push)startGrabDash(g);
 if(g.grabDash)moveGrabDash(g,dt);else{let sp=settings.moveSpeed*settings.grabDragScale;g.vx=i.x*sp;g.vy=i.y*sp;moveWalkingPlayer(g,dt)}placeVictim(g,v);
 g.holdT-=dt;if(g.holdT<=0){logEv('grabDrop',g,{q:v.id});releaseGrab(g);dropFeedback(g,v)}}
// Grab dash: once per grab, for one Push charge, the grabber lunges along their facing at the Push lunge's speed
// for grabDashScale of its duration, dragging the victim (who hangs in front, so a car in the way meets them first). No
// charge-up and no damage; the grapple and its hold timer carry on.
function startGrabDash(g){if(g.grabDash)return;if(g.grabDashUsed||g.charges<1){beep(120,.06,'triangle',.03);return}g.charges--;if(g.chargeRefill<=0)g.chargeRefill=settings.pushRecovery;g.grabDashUsed=true;
 g.grabDash={x:g.fx,y:g.fy,t:Math.max(.02,settings.pushLungeDuration*settings.grabDashScale)};g.stats.grabDashes++;g.pushFlash=.22;sweep(180,420,.12,'sawtooth',.03);noise(.1,.03,900,0,'bandpass')}
function moveGrabDash(g,dt){let d=g.grabDash,step=Math.min(dt,d.t),speed=settings.pushLungeDistance/Math.max(.001,settings.pushLungeDuration),r=playerWallRadius(g),res=moveBodyAgainstWalls(g,d.x*speed*step,d.y*speed*step,r,playerWallMargin(g));pushOutOfObstacles(g,r,BLOCK_WALK);
 g.vx=g.vy=0;g.stats.distance+=len(res.movedX,res.movedY);d.t-=step;if(d.t<=1e-4)g.grabDash=null}
// A throw: throwForce (the 'x39.08' damage tune: the full push force) along the grabber's facing, plus throwDamage. It
// spends no push charge, and the thrown player steers at throwSteerScale. The thrower is credited for anything the
// throw causes.
function throwVictim(g){let v=g.holding,cut=throwCut(g,v),F=throwForceNow()*cut;releaseGrab(g);v.throwCut=cut;if(cut<1)v.stats.throwDamageCut+=throwDmg()*(1-cut);v.stats.timesThrown++;v.trail=[];v.trailColor=g.color;v.kx=g.fx*F;v.ky=g.fy*F;
 v.knockActive=true;v.pushedBy=[g];v.knockKind='throw';v.thrown=true;v.impactDone=false;v.slamCounted=false;g.stats.throws++;logEv('throw',g,{q:v.id});
 g.throwFxT=THROW_FX;markHit(v,[g],'throw');throwFeedback(g,v);applyDamage(v,throwDmg()*cut,'throw',g)}
// C3 throw impact: a thrown player still in flight who hits a wall, building, obstacle or car takes
// throwImpactDamage, once per throw, credited to the thrower (pumped buffs apply). With throwBowling a player they fly
// into takes it too and is knocked on along the flight (a shield absorbs it like a push; a phaser is passed through).
// The podium's kerb never blocks, so it is never an impact.
function inFlight(p){return p.alive&&p.thrown&&p.knockKind==='throw'&&!p.impactDone&&isKnockedBack(p)}
function thrower(p){return(p.pushedBy||[]).find(a=>a&&a!==p)||null}
function impactHit(q,by,dmg){let before=q.hp;applyDamage(q,dmg,'throw',by);let dealt=Math.max(0,before-Math.max(0,q.hp));q.stats.impactsTaken++;if(by)by.stats.impactDamage+=dealt;return dealt}
function throwImpact(p,kind,q=null){if(!throwImpactOn()||p.impactDone)return;p.impactDone=true;let by=thrower(p),dmg=settings.throwImpactDamage*(p.throwCut??1);
 if(by){by.stats.throwImpacts++;by.stats[kind==='car'?'carImpacts':kind==='player'?'bowlingHits':'wallImpacts']++}
 impactFeedback(p,kind);impactHit(p,by,dmg)}
function bowl(p,q,n){let by=thrower(p),speed=knockbackSpeed(p);throwImpact(p,'player',q);if(!q.alive||q.protected||snapLocked(q))return;
 if(q.block.blocking){absorbPush(q);return}
 interruptAction(q);breakGrapple(q);if(by)markHit(q,[by],'throw');q.vx=q.vy=0;q.kx=n.x*speed*BOWL_CARRY;q.ky=n.y*speed*BOWL_CARRY;q.knockActive=isKnockedBack(q);q.pushedBy=by&&q.knockActive?[by]:null;q.knockKind='throw';q.thrown=false;q.slamCounted=false;q.stunT=0;
 impactHit(q,by,settings.throwImpactDamage)}
const BOWL_CARRY=.6;
function impactFeedback(p,kind){gameScene.fx.push({kind:'stamp',x:p.x,y:p.y,text:kind==='player'?'STRIKE!':kind==='car'?'SPLAT!':'WHAM!',color:'#fff3c4',t:0,life:.8});noise(.12,.05,700);beep(95,.12,'square',.05);if(gameScene.rumble)padRumble(p,160,.6,.5)}
// The victim's turn: Grab inside the counter window flips the grapple; otherwise every button press fills the break.
function heldStep(v,i,dt){v.stats.timeHeld+=dt;v.stats.timeHeldOrThrown+=dt;v.counterT=Math.max(0,v.counterT-dt);v.vx=v.vy=0;
 if(i.grab&&v.canCounter&&v.counterT>0){counterGrab(v);return}
 if(i.mash&&v.heldBy.snapHold&&snapMashOn()){snapMashStep(v);return}
 if(i.mash&&!v.heldBy.snapHold){v.mash++;v.mashFx=MASH_FX;mashFeedback(v);if(v.mash>=settings.grabBreakPresses)breakFree(v)}}
function counterGrab(v){let g=v.heldBy;releaseGrab(g);v.grabImmuneT=0;g.grabImmuneT=0;v.immuneOnLand=false;seize(v,g,false,false);v.stats.counters++;g.stats.timesCountered++;counterFeedback(v,g)}
function breakFree(v){let g=v.heldBy;releaseGrab(g);v.stats.grabBreaks++;logEv('grabBreak',v,{q:g.id});let n=norm(v.x-g.x,v.y-g.y);for(let [p,s] of [[v,1],[g,
 -1]]){p.kx=n.x*s*BREAK_KNOCK;p.ky=n.y*s*BREAK_KNOCK;p.knockActive=true;p.pushedBy=null;p.knockKind='break';p.thrown=false;p.slamCounted=false}breakFeedback(v,
 g)}
// Striking or pushing either member of a grapple frees the victim and knocks the other member away from the hit one;
// an outsider who does it scores a rescue.
function rescueFrom(target,by,dir){let gp=grapple(target);if(!gp)return;let other=target===gp.g?gp.v:gp.g;releaseGrab(gp.g);logEv('rescue',gp.v,{by:by.map(a=>a.id)});for(let a of by)if(a!==gp.g&&a!==gp.v)a.stats.thirdPartyRescues++;
 let n=norm(other.x-target.x,other.y-target.y);other.kx=n.x*RESCUE_KNOCK;other.ky=n.y*RESCUE_KNOCK;other.knockActive=true;other.pushedBy=null;other.knockKind='break';other.thrown=false;gameScene.fx.push({kind:'stamp',x:gp.v.x,y:gp.v.y,text:'FREE!',color:gp.v.color,t:0,life:.8})}
// Each vehicle type deals its own flat damage (taxiDamage, truckDamage, sportDamage). A survivor staggers: a short
// carHitThrow shove along the vehicle's travel, no input lock, and carHitGrace of traffic grace (vehicles pass through;
// a rival's push, strike, grab or throw ends it, markHit). A vehicle hit breaks a grapple. Classic: damage is carDamage
// × mass (taxi and sports car 1, truck 2) × speed ÷ carSpeed, and a survivor is thrown at 45°, forward with the vehicle
// and toward the side of the lane they were on, at carHitForce per point of damage, with no stagger and no grace.
const VEHICLE_MASS={car:1,sport:1,truck:2};

// ---------- Damage tunes, grab targets and combat constants (from combat.js, which left the build in kungfu-combat S2;
// dead on the branch until S5's grab rework) ----------
// C3 damage tune (damageTune): 'c3' uses the sliders; 'x39.08' sets Heavy 100, throws of 20 at the Push force, no
// impact.
const DAMAGE_TUNES=['c3','x39.08'],X8_DAMAGE={heavy:100,throw:20};
function damageC3(){return settings.damageTune!=='x39.08'}
function heavyDmg(){return damageC3()?settings.heavyDamage:X8_DAMAGE.heavy}
function throwDmg(){return damageC3()?settings.throwDamage:X8_DAMAGE.throw}
function throwForceNow(){return damageC3()?settings.throwForce:settings.pushForce}
function throwImpactOn(){return damageC3()&&settings.throwImpactDamage>0}
// Snap has its own, longer start-up (snapStartup), so a quick hit can stop it; Current and None keep grabStartup.
function grabStartupTime(){return grabSnapOn()?settings.snapStartup:settings.grabStartup}
const GRAB_ARC=Math.PI*2/3,HOLD_TURN=Math.PI*3,SNAP_TURN=Math.PI*4,CLASH_KNOCK=350,TRAIL_LIFE=.35,RESCUE_KNOCK=500,BREAK_KNOCK=500,TIRED_FX=.6,THROW_FX=.25,SPIN_FX=.3,MASH_FX=.12;
function grapple(p){return p.holding?{g:p,v:p.holding}:p.heldBy?{g:p.heldBy,v:p}:null}
function turnFacing(p,tx,ty,maxTurn){let cur=Math.atan2(p.fy,p.fx),d=Math.atan2(ty,tx)-cur;d=Math.atan2(Math.sin(d),Math.cos(d));let a=cur+clamp(d,-maxTurn,maxTurn);p.fx=Math.cos(a);p.fy=Math.sin(a)}
// q is in p's arc when the gap between the bodies is within reach and q's body overlaps the arc's angle.
function inArc(p,q,arc,reach){let dx=q.x-p.x,dy=q.y-p.y,d=len(dx,dy);if(d-p.r-q.r>reach)return false;if(d<.001)return true;let off=Math.acos(clamp((dx*p.fx+dy*p.fy)/d,-1,1));return off<=arc/2+Math.asin(clamp(q.r/d,0,1))}
// Grapple. A grab takes the nearest valid player in reach and in front: alive, solid, unprotected, not knocked back,
// not already in a grapple, and past their grab immunity. It ignores Block and parry windows, and ends a stun.
function grabbable(q){return q.alive&&!isPhasing(q)&&!q.protected&&!isKnockedBack(q)&&!q.holding&&!q.heldBy&&q.grabImmuneT<=0}
// Guard-breaker only (grabGuardOnly): a grab connects only on a critter who is blocking, Broken or Exhausted (gcDown)
// or parry-stunned. The nearest valid critter in reach is the target; the nearest one refused for not guarding is
// remembered so a miss can flash them immune.
function guardBreakable(q){return q.block.blocking||!!q.gcDown||q.stunT>0}
function grabTarget(g){let best=null,bd=Infinity,refused=null,rd=Infinity;for(let q of players){if(q===g||!grabbable(q)||!inArc(g,q,GRAB_ARC,
 settings.grabReach))continue;let d=len(q.x-g.x,q.y-g.y);if(settings.grabGuardOnly&&!guardBreakable(q)){if(d<rd){rd=d;refused=q}continue}if(d<bd){bd=d;best=q}}
 return{best,refused}}
