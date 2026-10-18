// ---------- Duel defence (kungfu-combat, S4) ----------
// Reverse/Block on one button (the Ability slot: H, `,`, pad RB or RT by Block on gamepad). It works standing, walking
// or running (the run brakes); crouched, rolling, airborne, stunned, down, getting up, countering or during your own
// strike a press is dropped, never buffered. Defending plants the fighter, facing the opponent within the snap range.
// A press opens the reversal window (Reversal window s; the floor disc's white ring, Outward Block's forearm sweep): a
// strike landing inside it is caught (duelCatch). Still held when it closes, the fighter blocks (the Block pose held);
// let go, the window runs out and the fighter is free. Anti-mash: for Anti-mash lockout s after any release a press
// skips the window and blocks at once. A held block never reverses.
// Block (duelBlockLand) stops the standing strikes (the string and the get-up kick): the guard meter (Guard) drains by
// the strike's base damage, Chip of the would-be damage gets through (it can KO), and the blocker slides back. Out of
// block the guard refills at Guard regen per second after Guard regen delay. At 0 it breaks: Guard break stagger s with
// no input, dizzy, hittable; then it refills to Guard after break.
// The catch: the striker goes ragdoll at once (src/js/duel-down.js), the striking fist or foot pinned to the
// counterer's lifting (or holding) hand, which plays Shoulder Throw, Aggressor (DUEL_CTR: its grab to its release in
// Catch to release s, then the follow-through in Follow-through s, then a 0.25 s fade to the idle). At the release the
// body flies off along the hand's swing to land Throw distance R from the counterer, turned so it lands on its back,
// for a flat Throw damage that can KO; then S3's ground state (get-ups, one stomp). The counterer cannot be hit.
// Feedback: Reversal hit-stop and slow motion, a slap, a shake, both pads rumbling, a REVERSAL! stamp; a thud and a
// harder shake where the body lands.
const DUEL_CTR={clip:'shoulder_throw_aggressor',a:58,rel:98,b:115},DUEL_CATCH_PART={haL:4,haR:5,ftL:6,ftR:7},DUEL_PIN_EASE=.15,DUEL_PIN_DAMP=.88,
 DUEL_BLOCK_POSE={block:['block',20],body_block:['body_block',36],outward_block:['outward_block',26]},DUEL_SWEEP=[8,20];
function duelDefFresh(){return{held:false,prev:false,win:0,blk:false,lock:0,caught:false,guard:settings.duelGuard,wait:0,stag:0,flashT:-9}}
// The button: the Ability key, or RB (K08: RT crouches, so its option went).
function duelDefHeld(p){let j=p.input;if(j.type==='keyboard'){let k=keysets[j.keyset];return keys.has(k.ability)||pressed.has(k.ability)}
 if(j.type!=='pad')return false;let g=navigator.getGamepads?.()[j.pad];return!!g?.buttons[PAD_R1]?.pressed}
function duelCanDefend(p,i){let m=p.mv;return m.st==='ground'&&!m.crouch&&!i.crouch&&!m.atk&&!m.ctr&&m.stun<=0&&m.def.stag<=0}
function duelDefending(p){let d=p.mv?.def;return!!d&&(d.win>0||d.blk)}
// Every step for a living fighter on its feet: the press, window, block, lockout and guard. Returns true while it
// defends (planted; the caller does nothing else).
function duelDefStep(p,i,dt){let m=p.mv,d=m.def??=duelDefFresh(),S=settings,was=d.prev,edge=i.def&&!was;d.prev=d.held=!!i.def;
 if(d.lock>0)d.lock-=dt;if(!i.def&&was)d.lock=S.duelRevLock;if(!i.def)d.blk=false;
 if(d.stag>0&&(d.stag-=dt)<=0){d.stag=0;d.guard=S.duelGuard*S.duelBreakRefill}
 if(m.stun>0||m.st!=='ground'||m.atk||m.ctr){d.win=0;d.blk=false}
 else if(edge&&duelCanDefend(p,i)){if(p.taunt)cancelTaunt(p);if(d.lock>0)d.blk=true;else{d.win=S.duelRevWindow;d.caught=false;p.stats.parryAttempts++}}
 if(d.win>0&&(d.win-=dt)<=0){d.win=0;if(d.held)d.blk=true;else if(!d.caught){p.stats.parryWhiffs++;logEv('reversalWhiff',p)}}
 let on=d.win>0||d.blk;if(on){d.wait=S.duelGuardWait;p.stats.timeBlocking+=d.blk?dt:0;m.run=false;m.spd=0;p.vx=p.vy=0;m.crouch=false;duelSnap(p);return true}
 if((d.wait-=dt)<=0&&d.stag<=0)d.guard=Math.min(S.duelGuard,d.guard+S.duelGuardRegen*dt);return false}
// The clip defending wants (duelWant): the forearm sweep through the window, then the Block pose held still.
function duelDefWant(p){let d=p.mv.def;if(d.win>0){let [a,b]=DUEL_SWEEP;return{key:'rev',clip:'outward_block',t0:a/ANIM_FPS,speed:(b-a)/ANIM_FPS/Math.max(.04,settings.duelRevWindow),blend:.04}}
 let [clip,f]=DUEL_BLOCK_POSE[settings.duelBlockPose]||DUEL_BLOCK_POSE.body_block;return{key:'blk',clip,t0:f/ANIM_FPS,speed:0,blend:.1}}

// ----- Block -----
// The stomp and S5's slide sweep (it goes under) are never blocked.
function duelBlockable(c){return c.i!==3&&c.i!==7}
function duelBlockLand({p,q,z,c}){let S=settings,U=duelU(),m=q.mv,d=m.def,a=p.mv.atk,dx=q.x-p.x,dy=q.y-p.y,l=len(dx,dy)||1,dir={x:dx/l,y:dy/l},
  chip=c.dmg*S['duelX'+DUEL_ZONE_KEY[z]]*S.duelChip;if(a)a.blocked=true;
 d.guard=Math.max(0,d.guard-c.dmg);d.wait=S.duelGuardWait;d.flashT=simTime;
 let kb=Math.max(c.knock*S.duelBlockPush,.3)*U*2/DUEL_KB_TIME;m.kb={vx:dir.x*kb,vy:dir.y*kb,t:0,T:DUEL_KB_TIME};
 m.react={zone:'block',t:.3*DUEL_REACT_PEAK,dur:.3,lx:1,lz:0,side:'L'};
 q.hp=Math.max(0,q.hp-chip);q.lastDamageT=simTime;q.stats.strikesBlocked++;q.stats.chipDamage+=chip;q.stats.damageTaken+=chip;p.stats.damageDealt+=chip;
 logEv('block',q,{by:p.id,move:c.clip,chip:dp1(chip),guard:Math.round(d.guard)});
 strikeBlockedFeedback(q,c.i===2?'heavy':'light');gameScene.fx.push({kind:'flash',x:q.x,y:q.y,r:q.r*PLAYER_VISUAL_SCALE*.8,t:0,life:.07});
 gameScene.hitStop=Math.max(gameScene.hitStop,.04);if(gameScene.rumble)padRumble(q,80,.3,.4);if(q.hp>0&&chip>0){q.hpLagHold=.35;q.dmgFlashK=.3;q.dmgFlashT=q.dmgFlashDur=.08}
 if(d.guard<=0)duelGuardBreak(q,p);if(q.hp<=0)duelKOd(q,p,c,dir)}
function duelGuardBreak(q,p){let S=settings,m=q.mv,d=m.def;d.guard=0;d.blk=false;d.win=0;d.stag=S.duelBreakStun;m.stun=Math.max(m.stun,S.duelBreakStun);
 q.stats.guardBroken++;p.stats.blocksBroken++;logEv('guardBreak',q,{by:p.id});
 sweep(900,180,.22,'square',.04);noise(.12,.07,3200,0,'highpass');gameScene.fx.push({kind:'stamp',x:q.x,y:q.y,text:'GUARD BREAK!',color:q.color,t:0,life:.9});
 if(S.screenShake){gameScene.shakeAmp=Math.max(gameScene.shakeAmp,.5*S.shakeIntensity);gameScene.shakeTime=gameScene.shakeT=.15}if(gameScene.rumble)padRumble(q,220,.8,.6)}

// ----- The reversal: catch, pin, throw -----
let duelSlowT=0;
function duelSlowK(dt){if(duelSlowT<=0)return 1;duelSlowT-=dt;return settings.duelRevSlowX}
// p's strike c lands inside q's window: p goes ragdoll pinned to q's hand; q plays the throw. S5 (src/js/duel-grab.js):
// the move picks the counter: the punches this arm-catch, the roundhouse and the get-up kick the leg-catch, the flying
// knee and the flying kick the air redirect.
function duelCatch(h){let {p,q,c}=h;if(c.i===2||c.i===4)return duelLegCatch(h);if(c.i===6||c.i===8)return duelRedirect(h);let m=p.mv,n=q.mv,rg=duelRagOf(p);if(!rg)return false;n.def.caught=true;n.def.win=0;
 let dx=p.x-q.x,dy=p.y-q.y,th=Math.atan2(dy,dx)-duelCtrOffset();q.fx=Math.cos(th);q.fy=Math.sin(th);q.yaw3=Math.atan2(-q.fy,q.fx);
 if(p.taunt)cancelTaunt(p);if(m.getup){m.getup=null}
 let i=DUEL_CATCH_PART[c.md.limb]??5;duelFall(p,rg,false,q);m.down.pin={by:q,...duelPin(rg,i)};
 n.ctr={kind:'arm',v:p,t:0,rel:false};n.atk=null;n.run=false;n.spd=0;q.vx=q.vy=0;
 q.stats.counters++;p.stats.timesCountered++;q.stats.knockdowns++;p.stats.knockedDown++;logEv('reversal',q,{on:p.id,move:c.clip});
 duelCatchFeel(p,q,m.down.pin.from);return true}
// The clip's catching hand at the grab frame, as an angle off its facing: the counterer turns by it so the hand meets
// the striker.
const duelCtrOff={};
function duelCtrOffset(){let k=settings.duelRevHand==='hold'?'haL':'haR';if(duelCtrOff[k]!=null)return duelCtrOff[k];let c=animLib()[DUEL_CTR.clip];if(!c)return 0;
 let P=animSample(c,DUEL_CTR.a/ANIM_FPS,false),h=aj(P,k),o=aj(P,'hips');return duelCtrOff[k]=Math.atan2(h[2]-o[2],h[0]-o[0])}
// The counterer's throw: the clip at the throw's two speeds; the release at its frame; at its end a fade to the idle.
function duelCtrWant(){return{key:'ctr',clip:DUEL_CTR.clip,t0:DUEL_CTR.a/ANIM_FPS,speed:1,blend:.05}}
function duelCounterStep(p,dt,i){if(p.mv.ctr.kind!=='arm'){duelTakedownStep(p,dt,i);return}let m=p.mv,k=m.ctr,S=settings,{a,rel,b}=DUEL_CTR,f=m.key==='ctr'?m.pl.t*ANIM_FPS:a;k.t+=dt;p.vx=p.vy=0;m.spd=0;
 if(m.key==='ctr')m.pl.speed=f<rel?(rel-a)/ANIM_FPS/Math.max(.05,S.duelRevToRel):(b-rel)/ANIM_FPS/Math.max(.05,S.duelRevFollow);
 if(!k.rel&&f>=rel){k.rel=true;duelThrowRelease(k.v,p)}
 if(f>=b-1e-3||k.t>4){if(!k.rel)duelThrowRelease(k.v,p);m.ctr=null;animPlay(m.pl,'fighting_idle',{blend:.25,loop:true});m.key='idle';m.keyT=0}}
// The pinned body (called before its ragdoll steps): the fist or foot eased onto the counterer's hand over
// DUEL_PIN_EASE s (the rubbery stretch of a caught limb easing back to its reach meanwhile), kept no lower than where it was caught until the lift (frames 74–92), which raises it Throw lift R
// above the hand. Retargeted, the clip's lifting hand tops out at the chibi's chest, too low to take a body off its
// feet (without the raise the caught body only stood there holding hands), and its grab drops to the knees (followed,
// it yanked the body into the floor and bounced it up). The hanging body is damped (DUEL_PIN_DAMP per step) so it
// follows the hand rather than whipping above it.
const DUEL_LIFT=[74,92];
function duelPinStep(p,d,dt){let pin=d.pin,q=pin.by,s=q.alive&&duelShape(q);if(!s){d.pin=null;d.rg.pin=null;return}
 if(pin.kind){let h=duelHandsMid(s),n=q.mv;duelTdAim(d.rg,pin,[h[0],h[2],h[1]],n.key==='ctrG'||n.key==='ctrL'?n.pl.t*ANIM_FPS:DUEL_TD.grab,dt);return}
 let h=s.limb[settings.duelRevHand==='hold'?'haL':'haR'];duelPinAim(d.rg,pin,[h[0],h[2],h[1]],q.mv.key==='ctr'?q.mv.pl.t*ANIM_FPS:DUEL_CTR.a,duelU(),dt)}
// The pin's aim for this step (the duel's and the Anim Lab's): h the counterer's hand in the ragdoll's world ([x,
// height, z]), f the throw clip's frame, U world units per R. Keeps the hand's speed for the release (pin.v).
function duelPinAim(rg,pin,h,f,U,dt){let e=clamp((f-DUEL_LIFT[0])/(DUEL_LIFT[1]-DUEL_LIFT[0]),0,1),se=e*e*(3-2*e),
  at=[h[0],Math.max(h[1],pin.from[1])*(1-se)+h[1]*se+settings.duelRevLift*U*se,h[2]],k=clamp(pin.t/DUEL_PIN_EASE,0,1);k=k*k*(3-2*k);pin.t+=dt;
 if(pin.last&&dt>0)pin.v=sub3(at,pin.last).map(v=>v/dt);pin.last=at;rg.pin.at=pin.from.map((v,j)=>v+(at[j]-v)*k);rg.pin.L=pin.L0*(1-k);
 let D=Math.pow(DUEL_PIN_DAMP,dt/STEP);rg.P.forEach((P,i)=>{rg.Q[i]=sub3(P,sub3(P,rg.Q[i]).map(x=>x*D))})}
// A pin on rg's particle i (the caught fist or foot), its reach starting at the caught stretch.
function duelPin(rg,i){let from=rg.P[i].slice(),L0=Math.hypot(...sub3(rg.P[i<6?1:0],from));rg.pin={i,at:from.slice(),L:L0};return{i,t:0,from,last:null,v:[0,0,0],L0}}
// The release: off along the hand's swing (or away from the counterer), its pelvis peaking at Throw height R (or
// falling from where it is, if higher), timed to land Throw distance R out, spun about
// the axis that turns its belly straight up by the landing (× Throw spin ×), from whatever pose the pin left it in; then
// the flat damage, which can KO. DUEL_THROW_CARRY makes up for the air
// and floor drag (measured: without it the body came to rest about 80% of the way).
const DUEL_THROW_CARRY=.75;
function duelThrowRelease(p,q){let m=p.mv,d=m.down;if(!d?.pin)return;let S=settings,v=d.pin.v;d.pin=null;d.rg.pin=null;
 let dir=duelThrowLaunch(d.rg,v,q.x,q.y,duelU(),duelJump().g);d.thrown=true;
 let dmg=S.duelRevDmg;p.hp=Math.max(0,p.hp-dmg);p.lastDamageT=simTime;p.stats.damageTaken+=dmg;p.stats.hitsTaken++;q.stats.damageDealt+=dmg;
 p.dmgFlashK=.8;p.dmgFlashT=p.dmgFlashDur=.25;p.hpLagHold=.35;sweep(260,980,.2,'sine',.045);noise(.22,.045,1200,0,'bandpass');
 logEv('throw',q,{on:p.id,dmg});if(p.hp<=0){duelKOd(p,q,{i:5,clip:DUEL_CTR.clip,knock:S.duelRevDist},dir);duelRoundOver()}else voiceBlip(p,'ow')}

// The release's launch (the duel's and the Anim Lab's): rg the ragdoll, v the hand's speed, (cx, cz) the counterer,
// U world units per R, g gravity. Returns the throw's direction {x, y}. o (S5's leg-catch) sets its own distance and
// peak height (R).
function duelThrowLaunch(rg,v,cx,cz,U,g,o){let S=settings,pv=rg.P[0],hx=v[0],hz=v[2],hl=Math.hypot(hx,hz);rg.pin=null;if(hl<U){hx=pv[0]-cx;hz=pv[2]-cz;hl=Math.hypot(hx,hz)||1}hx/=hl;hz/=hl;
 let D=o?.dist??S.duelRevDist,tx=cx+hx*D*U,tz=cz+hz*D*U,y0=Math.max(0,pv[1]-.3*rg.R),vu=Math.sqrt(2*g*Math.max(0,(o?.up??S.duelRevUp)*U-pv[1])),T=(vu+Math.sqrt(vu*vu+2*g*y0))/g,
  fw=ragFrame(rg).fwd,ax=cross3(fw,[0,1,0]),al=Math.hypot(...ax),turn=Math.acos(clamp(fw[1],-1,1));
 ragLaunch(rg,[(tx-pv[0])/T*DUEL_THROW_CARRY,vu,(tz-pv[2])/T*DUEL_THROW_CARRY],al>.05?turn/T*S.duelRevSpin:0,STEP,al>.05?ax.map(x=>x/al):null);return{x:hx,y:hz}}

// ----- The sparring dummy's defence -----
// Dummy reverses and Dummy blocks: Off, Always, Half (a 50% roll per strike; the reversal rolled first) or K08's Quarter
// (25% of all strikes: the block's roll covers the strikes the reversal left, so with both on Quarter it is 25% reverse,
// 25% block, 50% neither). Reversing, it presses just as your strike's active frames come (and holds nothing);
// blocking, it holds from your wind-up to 0.3 s after your string ends. It keeps the lockout and guard rules.
const DUMMY_DEF_P={off:0,always:1,half:.5,quarter:.25};
function duelDummyDef(p){let S=settings,m=p.mv,d=m.def??=duelDefFresh(),q=duelFoe(p),a=q?.mv?.atk,pr=DUMMY_DEF_P[S.duelDummyReverse]??0,
  roll=(v,k=1)=>v==='quarter'?Math.random()<.25*k:v==='always'||v==='half'&&Math.random()<.5;
 if(m.stun>0||d.stag>0||m.st!=='ground'){d.plan=null;return false}
 if(a&&a.i!==3&&a.n!==d.seen){d.seen=a.n;d.plan=roll(S.duelDummyReverse)?'rev':roll(S.duelDummyBlock,pr<1?1/(1-pr):0)?'blk':null}
 if(a&&a.n===d.seen)d.idleT=0;else d.idleT=(d.idleT||0)+STEP;
 if(d.plan==='blk'){if(d.idleT>.3)d.plan=null;return true}
 if(d.plan==='rev'&&a&&a.n===d.seen){let c=duelMoveCfg(a.i),f=duelAtkFrame(q),pl=q.mv.pl,tta=(c.md.s-f)/ANIM_FPS/Math.max(.1,(pl.speed||1)*(pl.ss??c.ss));
  if(f>0&&tta<=S.duelRevWindow*.35){d.plan=null;return true}}
 return false}
