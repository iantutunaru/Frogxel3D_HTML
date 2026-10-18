// ---------- Duel context moves (kungfu-combat, S5) ----------
// One Attack button; the fighter's state picks the move (duelGroundAttack, duelAirAttack): next to a downed foe the
// stomp (S3); crouched, once crouch has been held Sweep crouch hold s, the slide sweep (Soccer Tackle; K08: a press
// before the hold is buffered and sweeps once it is reached, unless crouch is let go first); running at Knee run speed
// (× Run speed) or more, the flying knee (Flying Knee Punch Combo); otherwise the jab (S2's string; K08's Split: the
// button's strike). Under Split any strike button throws the context move. In the air, once per jump, from Flying kick from s after takeoff until Flying kick until s before the
// landing, the flying kick (Flying Kick). Grab (R, L, pad Y) throws the grab (src/js/duel-grab.js). Each is one move
// (p.mv.atk, with the string's hit spheres, catches and blocks): no chaining, the full recovery, a whiff punishable.
// DUEL_CTX, per move: the clip frame it starts on (t0); the zones its sphere may hit; the frames it flies (the knee:
// off the ground, no body collision, Knee leap R at the top); the frames its travel runs over and the setting for how
// far; playback segments after the startup [from, to, speed] (a function: a time-fitted speed) and a skip [from, to]
// (the knee's kneeling hold, the grab whiff's drive to its rise); the stat it counts; its hit feedback. The knee
// travels Knee travel R, easing out by its landing (frame 45); the sweep, the flying kick and the grab's lunge follow
// their clip's own ground travel. The flying kick keeps the jump's carry, drives Flying kick drive R on top and owns
// the height: from where it was pressed, rising Flying kick rise R, to the floor by frame 20. A blocked knee or flying
// kick stops dead and drops.
const DUEL_CTX={
 6:{stat:'knees',t0:12,zones:['head'],fly:[17,45],travel:[12,45],dist:'duelKneeDist',seg:[[29,57,()=>28/ANIM_FPS/Math.max(.1,settings.duelKneeFall)]],skip:[57,70],
  fx:{shake:.8,shakeT:.18,rumble:[200,.9,.6]}},
 7:{stat:'sweeps',t0:6,zones:['legs'],travel:[6,30],dist:'duelSweepDist',fx:{shake:.35,shakeT:.12,rumble:[140,.6,.5]}},
 8:{stat:'flyingKicks',t0:3,travel:[3,20],dist:'duelFlyKickDist',land:20,seg:[[21,35,()=>14/ANIM_FPS/Math.max(.1,settings.duelFlyKickLand)]],fx:{shake:.9,shakeT:.2,rumble:[220,1,.6]}},
 9:{t0:5,travel:[5,17],dist:'duelGrabLunge',seg:[[17,38,2],[60,81,1.5]],skip:[38,60],end:81}},
 DUEL_GRAB_STUMBLE=1;
// The playback speed at clip frame f of move i (the startup's speed before its active frames).
function duelCtxRate(i,f){let X=DUEL_CTX[i],c=duelMoveCfg(i);if(f<c.md.s)return Math.max(.1,c.ss);for(let s of X.seg||[])if(f>=s[0]&&f<s[1])return Math.max(.1,typeof s[2]==='function'?s[2]():s[2]);return 1}
// Seconds move i takes from frame a to frame b (its skip left out).
function duelCtxTime(i,a,b){let t=0,X=DUEL_CTX[i];for(let f=a;f<b;f+=.25)if(!X.skip||f<X.skip[0]||f>=X.skip[1])t+=.25/ANIM_FPS/duelCtxRate(i,f);return t}
// The share (0–1) of a clip's ground travel between frames a and b covered by frame f.
function duelTravelK(clip,f,[a,b]){let c=animLib()[clip];if(!c)return clamp((f-a)/(b-a),0,1);let r=g=>animRoot(c,clamp(g,a,b)/ANIM_FPS)[0],r0=r(a),r1=r(b);return r1>r0?clamp((r(f)-r0)/(r1-r0),0,1):clamp((f-a)/(b-a),0,1)}
function duelCtxInit(p,a){let X=DUEL_CTX[a.i];Object.assign(a,{t:0,k:0,k2:0,dir:{x:p.fx,y:p.fy},carry:a.i===8?{x:p.vx,y:p.vy}:{x:0,y:0},z0:p.z||0,vz:0,T:a.i===6?duelCtxTime(6,X.t0,45):0});
 if(X.stat)p.stats[X.stat]++;if(a.i===9)p.stats.grabAttempts++}
// Flying: a context move's airborne part (bodies pass under and over it).
function duelFlying(p){let m=p.mv;return!!m?.atk&&!!DUEL_CTX[m.atk.i]&&m.st==='air'}
function duelCtxStep(p,i,dt){let m=p.mv,a=m.atk,X=DUEL_CTX[a.i],c=duelMoveCfg(a.i),md=c.md,on=m.key==='atk'+a.n,f=duelAtkFrame(p),U=duelU(),S=settings;a.t+=dt;
 if(a.i===9&&on&&f>=md.s&&duelGrabTry(p,a))return;
 if(on&&f>=md.s){m.pl.speed=duelCtxRate(a.i,f);if(X.skip&&!a.skipped&&f>=X.skip[0]){a.skipped=true;animPlay(m.pl,c.clip,{blend:.1});m.pl.t=X.skip[1]/ANIM_FPS;f=X.skip[1]}}
 // Travel, the knee's eased out by time, the rest along the clip's own; the grab's whiff stumbles on.
 let x0=p.x,y0=p.y,k=a.k;if(on&&!a.blocked)k=a.i===6?1-(1-clamp(a.t/Math.max(.05,a.T),0,1))**2:duelTravelK(c.clip,f,X.travel);
 let s=(k-a.k)*S[X.dist]*U;a.k=k;p.x+=a.dir.x*s;p.y+=a.dir.y*s;
 if(a.i===9&&on&&f>=md.s){let k2=duelTravelK(c.clip,f,[md.s,38]),s2=(k2-a.k2)*DUEL_GRAB_STUMBLE*U;a.k2=k2;p.x+=a.dir.x*s2;p.y+=a.dir.y*s2}
 if(a.i===8&&m.st==='air'&&!a.blocked){p.x+=a.carry.x*dt;p.y+=a.carry.y*dt}
 p.vx=dt>0?(p.x-x0)/dt:0;p.vy=dt>0?(p.y-y0)/dt:0;
 // Height: the knee's leap, the flying kick's arc; a blocked one falls.
 if(X.fly||a.i===8){let z;if(a.blocked){a.vz-=duelJump().g*dt;z=Math.max(0,(p.z||0)+a.vz*dt)}
  else if(a.i===6){let [f0,f1]=X.fly;z=f>=f0&&f<f1?S.duelKneeLeap*U*Math.sin(Math.PI*(f-f0)/(f1-f0)):0}
  else{let u=clamp((f-X.t0)/(X.land-X.t0),0,1);z=f>=X.land?0:a.z0*(1-u)+S.duelFlyKickRise*U*Math.sin(Math.PI*u)}
  p.vz=dt>0?(z-(p.z||0))/dt:0;p.z=z;m.st=z>0?'air':'ground';if(!z)p.vz=0}
 // Dodges: a crouch under the knee, a jump over the sweep, counted if the move whiffs.
 if(!a.over&&f>=md.s&&f<md.s+md.a){let q=duelFoe(p);if(q?.mv&&len(q.x-p.x,q.y-p.y)<2.6*U){if(a.i===6&&q.mv.crouch)a.dodge=q;if(a.i===7&&q.mv.st==='air')a.dodge=q}}
 if(!a.over&&on&&f>=md.s+md.a){a.over=true;if(!a.landed&&!a.blocked&&a.i!==9){p.stats.whiffs++;if(a.dodge){a.dodge.stats[a.i===6?'ducked':'jumpedSweeps']++;logEv('dodge',a.dodge,{move:c.clip})}}}
 let clip=animLib()[c.clip],end=Math.min(X.end??md.s+md.a+md.r,clip?clip.frames-1:0);if(on&&f>=end-1e-6){m.atk=null;if(!(p.z>0))m.st='ground'}}
// Attack on the ground. Returns false when the press does nothing (a crouch held too briefly).
function duelGroundAttack(p,i){let m=p.mv,S=settings,st=duelStompFoe(p);
 if(m.crouch||i.crouch){if(m.crouchT<S.duelSweepHold){m.sweepBuf=true;return false}m.sweepBuf=false;duelStartStrike(p,7)}
 else if(st){duelStartStrike(p,3);duelStompAim(p,st)}
 else duelStartStrike(p,duelKneeFast(p)?6:duelSplit()?Math.max(0,i.strike):0);return true}
function duelKneeFast(p){let m=p.mv;return m.run&&m.spd>=settings.duelKneeRun*settings.duelRunSpeed*duelU()}
// Attack in the air: the flying kick, once per jump, inside its window.
function duelAirAttack(p){let m=p.mv,S=settings,J=duelJump(),z=p.z||0,vz=p.vz||0,land=(vz+Math.sqrt(vz*vz+2*J.g*z))/J.g;
 if(m.flew||m.airT<S.duelFlyFrom||land<S.duelFlyLate)return false;m.flew=true;duelStartStrike(p,8);return true}

// ----- The sparring dummy's context moves -----
// Dummy moves: String (S2's rhythm), Knee, Sweep, Flying kick, Grab or Mix (a random one each time). When its rhythm
// fires it walks (or backs off) to the move's range (DUMMY_RANGE, R between centres), then throws it through the
// fighter's own controls: the knee runs in and knees inside 3.2 R, the sweep crouches and sweeps, the flying kick jumps
// toward you and kicks at the top, the grab grabs. Then it plants again (Spar's moves on). A plan gives up after 4 s.
const DUMMY_RANGE={knee:6,sweep:3,flykick:4,grab:1.4};
function duelDummyPick(){let v=settings.duelDummyMoves;if(v==='spar')return'string';return v==='mix'?['string','knee','sweep','flykick','grab'][Math.floor(Math.random()*5)]:v}
function duelDummyPlan(p,dt){let m=p.mv,P=m.plan,q=duelFoe(p),U=duelU(),S=settings,o={...DUEL_IDLE,def:false,pad:true};P.t+=dt;
 if(!q||P.t>4||m.st==='down'||m.st==='getup'||P.fired&&!m.atk&&m.st==='ground'){m.plan=null;return o}if(m.atk){P.fired=true;return o}
 let dx=q.x-p.x,dy=q.y-p.y,d=len(dx,dy)||1,ux=dx/d,uy=dy/d,R=DUMMY_RANGE[P.move]*U;
 if(P.ph==='range'){if(Math.abs(d-R)<.4*U){P.ph='go';P.t2=0}else{let s=d>R?.6:-.6;Object.assign(o,{x:ux*s,y:uy*s,mag:.6})}return o}
 P.t2+=dt;
 if(P.move==='knee'){Object.assign(o,{x:ux,y:uy,mag:1,run:true});if(duelKneeFast(p)&&d<3.2*U){o.attack=true;o.strike=0}}
 else if(P.move==='sweep'){o.crouch=true;if(P.t2>S.duelSweepHold+.05){o.attack=true;o.strike=0}}
 else if(P.move==='flykick'){Object.assign(o,{x:ux*.6,y:uy*.6,mag:.6});if(!P.jumped){o.jump=true;P.jumped=true}else if(m.st==='air'&&(p.vz||0)<=0){o.attack=true;o.strike=0}}
 else if(P.move==='grab')o.grab=true;return o}

// ----- Spar (K08, the default Dummy moves) -----
// Spar moves only through the fighter's own controls (duelSparInput, fed to duelMove as a player's input; Run too).
// Between beats it walks toward a distance (R between centres) re-rolled in SPAR_BAND every 0.5–1 s, backing off
// inside it and closing outside, and turns to face you when it stands. On each beat (a random Spar beat from–to s;
// none while Dummy attacks is Off) it throws, by SPAR_MIX, a string of 1–3 hits (Split: each a random button) after
// stepping in to SPAR_STRIKE R, or a context move through its plan (duelDummyPlan); with Dummy stomps on it walks to
// your hips and stomps you when you are down (once per knockdown). Reversals, blocks, techs and get-ups follow the Dummy settings. It is never planted.
const SPAR_BAND=[2,4],SPAR_STRIKE=2.6,SPAR_MIX=[['string',.55],['knee',.15],['sweep',.1],['flykick',.1],['grab',.1]];
function duelSparOn(){return settings.duelDummyMoves==='spar'}
function duelSparPick(){let r=Math.random();for(let [k,w] of SPAR_MIX)if((r-=w)<0)return k;return'string'}
function duelSparInput(p,dt){let m=p.mv,S=settings,U=duelU(),q=duelFoe(p),o={...DUEL_IDLE,pad:true,def:duelDummyDef(p)},sp=m.spar??={tgt:3,reT:0,beat:null,go:null};
 if(m.st==='down')return duelDummyDown(p);if(m.st==='getup'||!q)return o;if(m.plan)return{...duelDummyPlan(p,dt),def:o.def};
 let dx=q.x-p.x,dy=q.y-p.y,d=len(dx,dy)||1,step=k=>Object.assign(o,{x:dx/d*k,y:dy/d*k,mag:Math.abs(k)}),press=k=>{o.attack=true;o.strike=k},g=sp.go,down=q.mv?.st==='down';
 // A beat's string or stomp: step in, press, then press each next hit while the move plays (it queues).
 if(g){g.t+=dt;if(g.t>3){sp.go=null;return o}
  if(m.atk){let a=m.atk;g.sent=true;if(g.kind==='string'&&a.i<3&&a.next==null&&a.str.k<g.seq.length)press(g.seq[a.str.k]);return o}
  if(g.sent||g.kind==='stomp'&&(!down||q.mv.down?.stomped)){sp.go=null;return o}
  if(g.kind==='stomp'){if(duelStompFoe(p))press(0);else{let h=ragShape(q.mv.down.rg).hip,hx=h[0]-p.x,hy=h[1]-p.y,hd=len(hx,hy)||1;Object.assign(o,{x:hx/hd*.7,y:hy/hd*.7,mag:.7})}return o}
  if(d<=SPAR_STRIKE*U)press(g.seq[0]);else step(.7);return o}
 if(m.atk||m.stun>0)return o;
 if(S.duelDummyAttack!=='off'&&(sp.beat??=rand(Math.min(S.duelSparMin,S.duelSparMax),Math.max(S.duelSparMin,S.duelSparMax)),(sp.beat-=dt)<=0)){sp.beat=null;
  if(down){if(S.duelDummyStomps)sp.go={kind:'stomp',t:0}}else{let mv=duelSparPick(),n=1+Math.floor(Math.random()*3);
   if(mv==='string')sp.go={kind:'string',t:0,seq:Array.from({length:n},(_,k)=>duelSplit()?Math.floor(Math.random()*3):k)};else m.plan={move:mv,ph:'range',t:0}}return o}
 if((sp.reT-=dt)<=0){sp.tgt=rand(...SPAR_BAND);sp.reT=rand(.5,1)}let e=d/U-sp.tgt;if(Math.abs(e)>.3)step(e>0?.6:-.6);return o}
