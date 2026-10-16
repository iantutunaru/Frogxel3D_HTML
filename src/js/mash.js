// X42.01 (mashMelee): mash-friendly melee, from the 2026-10-16 playtests. Spec: Game Brief/Specs/X42.01-mash-friendly-melee.md.
function mashOn(){return EXP.mashMelee}
// Input buffer: a Light, Heavy or Grab press the player can't act on yet (their own strike or grab, a flinch, a stun, a
// knockback, a push lunge, a grapple they hold) waits inputBufferTime and fires on the first free frame; a newer press
// replaces it. A Block press made during their own strike, grab or flinch fires the same way, as a tap (Block loadout
// only). Strikes still never chain: a buffered press waits out the whole recovery. Each player switches the buffer on
// their card (j.buf, Grab before ready; on by default).
// pressesEaten counts attack presses that did nothing: refused, or buffered and then expired or replaced.
// attackPresses is the total. Presses while dead or held (mash presses) count in neither.
function bufferOn(p){return mashOn()&&p.input.buf!==false&&settings.inputBufferTime>0}
function attackBusy(p){return !!(p.atk||p.holding||p.flinchT>0||p.stunT>0||p.pushLunge||isKnockedBack(p))}
function guardBusy(p){return !!(p.atk||p.holding||p.flinchT>0)}
function bufferInput(p,i){if(!mashOn())return i;let s=p.stats,b=p.buf,kind=i.grab?'grab':i.heavy?'heavy':i.light?'light':null;
 if(b&&simTime>b.until){if(b.kind!=='block')s.pressesEaten++;p.buf=b=null}
 if(p.heldBy){p.buf=null;return i}
 if(kind){s.attackPresses++;if(attackBusy(p)){if(!bufferOn(p)){s.pressesEaten++;return i}if(b&&b.kind!=='block')s.pressesEaten++;
  p.buf={kind,until:simTime+settings.inputBufferTime};return{...i,light:false,heavy:false,grab:false}}p.buf=null;return i}
 if(i.abilityEdge&&p.ability==='block'&&guardBusy(p)&&bufferOn(p)){if(!b)p.buf={kind:'block',until:simTime+settings.inputBufferTime};return i}
 if(!b)return i;
 if(b.kind==='block'){if(guardBusy(p))return i;p.buf=null;s.pressesBuffered++;return{...i,block:true}}
 if(attackBusy(p))return i;p.buf=null;s.pressesBuffered++;return{...i,[b.kind]:true}}
// Attacks out of a guard: an Attack or Grab press while blocking drops the guard (attackOutOfBlock), or while phasing
// turns the player solid (attackOutOfPhase), and the move starts at once with its normal start-up. A phaser overlapping
// a vehicle under phaseSafeExit stays a ghost and the press is refused. Either guard needs a fresh press to come back
// up, though a Block still held when the move ends rises again (the move clears needsRelease, as any busy spell does).
function leaveGuard(p){let ph=p.phaseState;
 if(p.block.blocking){if(!settings.attackOutOfBlock)return false;dropGuard(p.block);p.block.needsRelease=true;p.stats.blockAttacks++;return true}
 if(!ph.on||!settings.attackOutOfPhase||settings.phaseSafeExit&&cars.some(car=>carOverlaps(p,car)))return false;
 ph.on=ph.kept=false;ph.wait=guardRegenDelay();endHold(ph);ph.needsRelease=true;phaseExited(p,false);p.stats.phaseAttacks++;return true}
// Snap mash-out: during the wind-up every press by the victim cuts the throw's damage, force and impact by snapMashCut;
// the snapMashBreak-th press breaks free (0: never), knocking both apart with the victim's snapImmunity.
function snapMashOn(){return mashOn()&&(settings.snapMashBreak>0||settings.snapMashCut>0)}
function snapMashStep(v){v.mash++;v.mashFx=MASH_FX;mashFeedback(v);v.stats.snapMashPresses++;if(settings.snapMashBreak>0&&v.mash>=settings.snapMashBreak)breakFree(v)}
function throwCut(g,v){return snapMashOn()&&g.snapHold?Math.max(0,1-settings.snapMashCut*v.mash):1}
// Presses that fill a held victim's ring: the break count, or under Snap snapMashBreak (5 when only the cut is on).
function mashGoal(v){return v.heldBy?.snapHold?settings.snapMashBreak||5:settings.grabBreakPresses}
// The victim's body shakes with each mash press.
function mashWiggle(p){return mashOn()&&p.heldBy&&p.mashFx>0?Math.sin(p.mashFx*110)*3:0}
