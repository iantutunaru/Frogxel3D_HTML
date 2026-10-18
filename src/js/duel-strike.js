// ---------- Duel striking (kungfu-combat, S2) ----------
// Attack on the ground throws the standing string, jab → hook → roundhouse (DUEL_STRING), through the clip player with
// ANIM_MOVES' frame data (startup s, active a, recovery r, in the clip's own frames) and each move's startup speed
// (Settings › Duel › Strikes). A move's state is p.mv.atk: i its place in the string, n its serial (the clip player's
// key), next a queued Attack, hit the fighters it struck, over once its active frames have passed, str the string's
// landed-hit count. Attack pressed any time during a move queues the next; it starts duelChain frames after the
// active frames, cutting the recovery. Without one the recovery plays out and the string resets; the roundhouse always
// recovers fully. K08's Strike buttons Split: the jab, hook and kick (the roundhouse) each have a button and chain in any
// order, repeats too, up to 3 (str.k counts the string's moves; next is the queued move, the latest press winning); a
// move keeps its own frames, damage and counter wherever it falls. Nothing cancels a move. Running fast, crouched or airborne, Attack throws S5's context moves
// (src/js/duel-moves.js); rolling it does nothing. Every hit snaps to face the opponent within duelSnapRange and lunges forward during
// its wind-up (the dummy's too, or its jab would fall short).
// Hits: during the active frames a sphere (ANIM_MOVES rad, in R) rides the move's hand or foot on the retargeted pose
// and tests the other fighter's hurt zones on its own pose (duelShape): a head sphere, a torso capsule (hips to
// shoulders) and a capsule per leg, in that order, so a jab passes over a crouch. A move strikes a fighter once. Hits
// are gathered for every fighter, then landed together, so two moves meeting on one step trade.
// A hit: damage (the move's × the zone's), hit-stun for the zone (no input; the victim's own move is cut, a
// counter-hit), knockback along the line between them, the zone's procedural reaction (duelReact, drawn in
// duel-anim.js), hit-stop, shake and rumble by zone. At 0 health the fighter is KO'd: a ragdoll with the cute gore on
// it (duelKOd, koFeedback → duelKoRemains) and duelRoundOver.
// S3 adds two moves past the string (src/js/duel-down.js): 3 the stomp, 4 the get-up kick. A move that knocks down
// (Settings' Knocks down) throws the victim into a ragdoll instead of hit-stun, and every KO is a ragdoll.
// S4's counter-throw is 5 (src/js/duel-guard.js). S5's context moves (src/js/duel-moves.js) are 6 the flying knee, 7 the
// slide sweep, 8 the flying kick and 9 the grab; 10 the leg-catch, 11 the air redirect and 12 the wall-splat
// (src/js/duel-grab.js, duel-down.js) name a KO's cause. DUEL_HEAVY KO 'heavy' (the head can pop off).
const DUEL_STRING=['left_jab','right_hook','roundhouse_kick'],DUEL_MOVES=[...DUEL_STRING,'stomp','kick_up','shoulder_throw_aggressor','flying_knee_punch_combo',
 'soccer_tackle','flying_kick','double_leg_takedown_attacker','double_leg_takedown_attacker','outward_block','fence'],
 DUEL_MOVE_KEY=['Jab','Hook','Kick','Stomp','KickUp','Throw','Knee','Sweep','FlyKick','Grab','Leg','Redir','Splat'],DUEL_HEAVY=new Set([2,3,5,6,7,8,9,10,12]),
 DUEL_ZONE_KEY={head:'Head',torso:'Torso',legs:'Legs'};
// Hurt zone radii (R) and, per zone, the reaction's length (s), shake (amplitude × Screen shake, seconds) and the
// victim's rumble [ms, strong, weak].
const DUEL_HURT={head:.55,torso:.6,legs:.35},DUEL_KB_TIME=.2;
const DUEL_ZONE_FX={head:{dur:.25,shake:1,shakeT:.2,rumble:[200,1,.6]},torso:{dur:.3,shake:.6,shakeT:.15,rumble:[150,.7,.5]},legs:{dur:.2,shake:.3,shakeT:.1,rumble:[100,.4,.4]}};
let duelAtkSerial=0;
function duelMoveCfg(i){let S=settings,k=DUEL_MOVE_KEY[i],clip=DUEL_MOVES[i];
 return{i,clip,md:ANIM_MOVES[clip],dmg:S['duelDmg'+k],ss:animSs(clip)||1,lunge:S['duelLunge'+k]||0,knock:S['duelKnock'+k]||0,lift:S['duelLift'+k]||0,kd:i===7||!!S['duelKd'+k],
  stop:S['duelStop'+k]}}
// A punch's height lift (R, duelLiftJab, duelLiftHook): Mixamo's jab lands at a human's shoulder, the chibi's chest, so
// the striking hand rises toward the big head, eased in over the wind-up, held through the active frames and eased out
// over the recovery; the elbow follows by IK. Applied wherever the pose is used (duelShape and the drawing).
// S5: the flying knee's Knee height lift raises the knee and its foot together (the thigh stretches from the hip): on
// the chibi the knee sits by the hips, far below a head. Eased in from the leap (frame 17), out over a third of the fall.
function duelLift(p,a,sp){let at=p.mv.atk;if(!at)return;let c=duelMoveCfg(at.i),md=c.md;if(!c.lift||!md||md.limb[0]==='f')return;let f=duelAtkFrame(p),kn=md.limb[0]==='k',
  sm=x=>x*x*(3-2*x),s0=kn?17:md.s*.4,e=f<md.s?sm(clamp((f-s0)/Math.max(1,md.s-s0),0,1)):f<md.s+md.a?1:1-sm(clamp((f-md.s-md.a)/Math.max(1,md.r*(kn?.3:.6)),0,1));if(e<=0)return;
 let k=md.limb[2],T=ANIM_TUNE,X=animBody(a),Xi=animBodyInv(a);
 if(kn){let g=a.leg[k],up=[0,c.lift*e,0];a.leg[k]={hip:g.hip,k:add3(g.k,up),f:add3(g.f,up)};a.foot[k]=a.leg[k].f;return}
 let sh=ap3(X,crShoulder(sp,k==='L'?-1:1)),h=add3(a.hand[k],[0,c.lift*e,0]),
  el=animIK(sh,h,T.arm/2,T.arm/2,ap3(X,a.arm[k].e),[-.3,-1,0]);a.hand[k]=h;a.arm[k]={e:ap3(Xi,el),h:ap3(Xi,h)}}
// The nearest other living fighter.
function duelFoe(p){let best=null,bd=Infinity;for(let q of players){if(q===p||!q.alive)continue;let d=len(q.x-p.x,q.y-p.y);if(d<bd){bd=d;best=q}}return best}
function duelSnap(p){let q=duelFoe(p);if(!q)return;let dx=q.x-p.x,dy=q.y-p.y,d=len(dx,dy);if(d>1e-3&&d<=settings.duelSnapRange*duelU()){p.fx=dx/d;p.fy=dy/d}}
// want caps the string's length (the dummy's setting; 3 for a player; Spar presses its own buttons); seq the moves a
// Split dummy string throws.
// S5's context moves set up their travel and height (duelCtxInit, src/js/duel-moves.js); the grab is not a strike.
function duelStartStrike(p,i,prev){let m=p.mv;if(p.taunt)cancelTaunt(p);duelSnap(p);
 m.atk={i,n:++duelAtkSerial,next:null,hit:new Set(),over:false,landed:false,want:prev?prev.want:3,str:prev?prev.str:{hits:0,k:0}};if(i<3)m.atk.str.k++;
 if(DUEL_CTX[i])duelCtxInit(p,m.atk);
 m.run=false;m.spd=0;p.vx=p.vy=0;m.crouch=false;if(i!==9)p.stats.strikes++;logEv('strike',p,{move:DUEL_MOVES[i]})}
// The clip frame the move has reached (0 until the clip player has switched to it).
function duelAtkFrame(p){let m=p.mv,a=m.atk;return a&&m.key==='atk'+a.n?m.pl.t*ANIM_FPS:0}
function duelStrikeStep(p,i,dt){let m=p.mv,a=m.atk;if(DUEL_CTX[a.i]){duelCtxStep(p,i,dt);return}let c=duelMoveCfg(a.i),md=c.md,f=duelAtkFrame(p),U=duelU();
 if(i.attack&&a.i<3&&a.str.k<3)a.next=duelSplit()?i.strike:a.i+1;if(p.dummy&&!duelSparOn()&&a.i<3&&a.str.k<a.want)a.next=a.str.seq?.[a.str.k]??a.i+1;
 let lg=a.lunge??c.lunge;if(f<md.s&&lg){let T=md.s/ANIM_FPS/Math.max(.1,c.ss),v=lg*U/Math.max(.02,T);p.vx=p.fx*v;p.vy=p.fy*v;p.x+=p.vx*dt;p.y+=p.vy*dt}else p.vx=p.vy=0;
 if(!a.over&&f>=md.s+md.a){a.over=true;if(!a.landed&&!a.blocked)p.stats.whiffs++}
 if(a.next!=null&&a.over&&f>=md.s+md.a+settings.duelChain){duelStartStrike(p,a.next,a);return}
 let clip=animLib()[c.clip],end=Math.min(md.s+md.a+md.r,clip?clip.frames-1:0);if(f>=end-1e-6&&m.key==='atk'+a.n)m.atk=null}
// Hit-stun and knockback: no input while stunned; the knockback slides the body back, easing out over DUEL_KB_TIME.
function duelKnockStep(p,dt){let k=p.mv.kb;if(!k)return;let u=1-k.t/k.T;if(u<=0){p.mv.kb=null;return}p.x+=k.vx*u*dt;p.y+=k.vy*u*dt;k.t+=dt}

// ----- Hurt zones and hit spheres -----
// A fighter's shape this step, in the sim's world (x, y, height h): the retargeted pose (the one drawn, head tuck
// and lift included, faced by the sim's facing). Cached per sim time.
function duelShape(p){let m=p.mv;if(m.st==='down')return ragShape(m.down.rg);if(m.shape&&m.shape.at===simTime)return m.shape;let c=animLib()[m.pl.clip],sp=avSpecies(p);if(!c)return null;
 let w=duelPose(m.pl,duelPoseBuf),a=duelRetarget(p,c,sp,w),R=crR(p),X=animBody(a),[HY]=crHeadY(sp),
  W=q=>[p.x+R*(q[0]*p.fx-q[2]*p.fy),p.y+R*(q[0]*p.fy+q[2]*p.fx),(p.z||0)+R*q[1]];
 return m.shape={at:simTime,R,head:W(ap3(X,[0,HY-a.tuck,0])),hip:W(ap3(X,[0,CR_HIP[1],0])),neck:W(ap3(X,[0,1.02,0])),
  legs:['L','R'].map(k=>[W(a.leg[k].hip),W(a.leg[k].k),W(a.leg[k].f)]),limb:{haL:W(a.hand.L),haR:W(a.hand.R),ftL:W(a.foot.L),ftR:W(a.foot.R),knL:W(a.leg.L.k),knR:W(a.leg.R.k)}}}
// Distance from point c to the segment a–b (3D).
function duelSegDist(c,a,b){let ab=sub3(b,a),t=clamp(dot3(sub3(c,a),ab)/Math.max(1e-9,dot3(ab,ab)),0,1);return Math.hypot(...sub3(c,add3(a,ab.map(v=>v*t))))}
// The zone a sphere (centre c, radius r) touches first: head, torso, legs, or null. only (S5) limits the zones a move
// tests: the flying knee the head, the slide sweep the legs.
function duelZoneHit(c,r,s,only){let R=s.R,ok=z=>!only||only.includes(z);if(ok('head')&&Math.hypot(...sub3(c,s.head))<r+DUEL_HURT.head*R)return'head';
 if(ok('torso')&&duelSegDist(c,s.hip,s.neck)<r+DUEL_HURT.torso*R)return'torso';
 if(ok('legs'))for(let [h,k,f] of s.legs)if(Math.min(duelSegDist(c,h,k),duelSegDist(c,k,f))<r+DUEL_HURT.legs*R)return'legs';return null}
// After the clip players advance: every active move tests every other fighter; the hits land together.
// The grab (9) takes no sphere: it connects by reach (duelGrabTry, src/js/duel-grab.js).
function duelHits(){let hits=[];for(let p of players){let a=p.mv?.atk;if(!a||!p.alive||a.i===9)continue;let c=duelMoveCfg(a.i),md=c.md,f=duelAtkFrame(p);
  if(f<md.s||f>=md.s+md.a)continue;let s=duelShape(p);if(!s)continue;let ctr=s.limb[md.limb],r=md.rad*s.R,only=DUEL_CTX[a.i]?.zones;
  for(let q of players){if(q===p||!q.alive||a.hit.has(q.id)||!duelHittable(q,a.i))continue;let qs=duelShape(q),z=qs&&duelZoneHit(ctr,r,qs,only);if(z){a.hit.add(q.id);hits.push({p,q,z,c})}}}
 // S4 (src/js/duel-guard.js): a strike landing in the defender's reversal window is caught (S5: by the counter its move
 // calls for; the sweep is never caught); one landing on a block is blocked (the sweep goes under).
 for(let h of hits){if(!h.q.alive)continue;let d=h.q.mv.def;if(h.c.i===3)duelStompLand(h);else if(d?.win>0&&h.c.i!==7)duelCatch(h)||duelLand(h);
  else if(d?.blk&&duelBlockable(h.c))duelBlockLand(h);else duelLand(h)}if(hits.length)duelRoundOver()}
// S5: a context move's own hit-stop, shake and rumble (DUEL_CTX fx), its landed count, its sweep scuff.
function duelLand({p,q,z,c}){let S=settings,U=duelU(),m=q.mv,K=DUEL_ZONE_KEY[z],X=DUEL_CTX[c.i],fx=X?.fx?{...DUEL_ZONE_FX[z],...X.fx}:DUEL_ZONE_FX[z],dmg=c.dmg*S['duelX'+K],
  dx=q.x-p.x,dy=q.y-p.y,d=len(dx,dy)||1,dir={x:dx/d,y:dy/d},a=p.mv.atk;if(m.st==='getup'){m.st='ground';m.getup=null}
 if(a){a.landed=true;if(X)p.stats[X.stat+'Landed']++;else{a.str.hits++;p.stats.longestString=Math.max(p.stats.longestString||0,a.str.hits)}}
 if(m.atk){if(!m.atk.over)p.stats.counterHits++;m.atk=null}
 if(p.taunt)cancelTaunt(p);if(q.taunt)cancelTaunt(q);if(m.st==='roll'){m.st='ground';m.roll=null}
 m.stun=Math.max(m.stun||0,S['duelStun'+K]);m.run=false;m.spd=0;let kd=c.knock*U*2/DUEL_KB_TIME;m.kb={vx:dir.x*kd,vy:dir.y*kd,t:0,T:DUEL_KB_TIME};
 // The impact in the victim's frame: lx along its facing, lz across it; the reaction starts at its peak (held through the hit-stop).
 m.react={zone:z,t:fx.dur*DUEL_REACT_PEAK,dur:fx.dur,lx:dir.x*q.fx+dir.y*q.fy,lz:-dir.x*q.fy+dir.y*q.fx,side:(-dir.x*q.fy+dir.y*q.fx)<0?'L':'R'};
 q.hp=Math.max(0,q.hp-dmg);q.lastDamageT=simTime;
 p.stats.strikesLanded++;p.stats[z+'Hits']++;p.stats.damageDealt+=dmg;q.stats.damageTaken+=dmg;q.stats.hitsTaken++;
 logEv('hit',p,{on:q.id,move:c.clip,zone:z,dmg:dp1(dmg)});
 // Feedback: the strike's sound, flash and particles, the damage flash, then hit-stop, shake and rumble by zone.
 strikeHitFeedback(p,q,c.i===2||c.i===6||c.i===8?'heavy':'light');if(c.i===7){noise(.12,.06,900,0,'lowpass');beep(110,.12,'triangle',.04,.03)}
 let k=clamp(dmg/30,0,1);q.dmgFlashK=k;q.dmgFlashT=q.dmgFlashDur=.08+.22*k;q.hpLagHold=.35;
 if(q.hp>0)voiceBlip(q,'ow');gameScene.hitStop=Math.max(gameScene.hitStop,(X&&c.stop!=null?c.stop:S['duelStop'+K])/1000);
 if(S.screenShake){gameScene.shakeAmp=Math.max(gameScene.shakeT>0?gameScene.shakeAmp:0,fx.shake*S.shakeIntensity);gameScene.shakeTime=fx.shakeT;gameScene.shakeT=fx.shakeT}
 if(gameScene.rumble)padRumble(q,...fx.rumble);
 if(q.hp<=0)duelKOd(q,p,c,dir);else if(c.kd)duelKnockdown(q,dir,c,p)}
// A KO: the body goes ragdoll (launched × KO launch; one already down keeps tumbling) and koFeedback plays its gore on it.
// The roundhouse, the stomp, the counter-throws and S5's context moves KO 'heavy' (DUEL_HEAVY); the punches, the
// get-up kick and the air redirect 'light'.
function duelKOd(q,p,c,dir){Object.assign(q,{alive:false,hp:0,deathStyle:DUEL_HEAVY.has(c.i)?'heavy':'light',deathDir:Math.atan2(dir.y,dir.x),deathVariant:null});
 duelKnockdown(q,dir,c,p,true);Object.assign(q.mv,{atk:null,react:null,kb:null,stun:0});roundDeaths[q.deathStyle]=(roundDeaths[q.deathStyle]||0)+1;
 q.stats.deaths++;q.stats.combatDeaths++;p.stats.combatKOs++;koFeedback(gameScene,q,q.deathDir,[p]);
 gameScene.hitStop=Math.max(gameScene.hitStop,settings.duelKoStop/1000);if(q.deathStyle==='heavy'&&q.deathVariant==='head')p.stats.headsOff++;
 logEv('death',q,{cause:'ko',by:[p.id],move:c.clip,style:q.deathStyle})}

// ----- Procedural hit reactions -----
// The struck zone is pushed along the impact and springs back: it rises to its peak over the first DUEL_REACT_PEAK of
// the reaction, then eases back with one undershoot. Head: the head nods and tilts away from the hit (35°). Torso: the
// chest folds forward (25°). Legs: the hips dip (0.12 R) and the struck leg's knee buckles forward. A blocked hit (S4)
// rocks the guard back: the chest leans back 12° and the head nods 8°. × Hit reaction ×.
const DUEL_REACT_PEAK=.18;
function duelReactStep(p,dt){let r=p.mv.react;if(r&&(r.t+=dt)>=r.dur)p.mv.react=null}
function duelReact(a,r){if(!r)return;let u=clamp(r.t/r.dur,0,1),A=DUEL_REACT_PEAK,v=(u-A)/(1-A),e=u<A?Math.sin(u/A*Math.PI/2):Math.cos(v*Math.PI*1.25)*(1-v),
  k=e*settings.duelReact,D=Math.PI/180;
 if(r.zone==='head'){a.nod+=35*D*k*r.lx;a.tilt+=35*D*k*r.lz}
 else if(r.zone==='torso')a.lean+=25*D*k;else if(r.zone==='block'){a.lean-=12*D*k;a.nod-=8*D*k}
 else{let d=.12*k;a.lift-=d;for(let s of ['L','R']){let g=a.leg[s];g.hip=[g.hip[0],g.hip[1]-d,g.hip[2]];g.k=[g.k[0]+(s===r.side?.1*k:0),g.k[1]-d*.5,g.k[2]]}}}
// Eyes on the opponent: during a strike the head turns toward the nearest fighter, within the neck's reach of the
// body, eased in and out (p.mv.eyes, 0–1) so it never pops. yaw is the drawn facing.
function duelEyes(p,a,yaw,dt){let m=p.mv,on=settings.duelEyesOn&&!!m.atk,q=on&&duelFoe(p);m.eyes=clamp((m.eyes||0)+(q?1:-1)*dt*10,0,1);if(!m.eyes)return;
 q??=duelFoe(p);if(!q)return;let dx=q.x-p.x,dy=q.y-p.y,c=Math.cos(yaw),s=Math.sin(yaw),lx=dx*c-dy*s,lz=dx*s+dy*c,N=ANIM_TUNE.neck*Math.PI/180,
  want=clamp(wrapA(Math.atan2(-lz,lx)-a.tw),-N,N);a.hy+=(want-a.hy)*m.eyes}

// ----- The sparring dummy's rhythm -----
// Off, Steady (every duelDummyEvery s) or Random (between duelDummyMin and duelDummyMax): the clock runs only while a
// fighter is within the snap range, and restarts when they leave or the string ends. Each attack throws
// duelDummyString hits of the string (0: a random 1–3), or, with Dummy stomps on and you down in its reach, the stomp.
function duelDummyWait(){let S=settings;return S.duelDummyAttack==='random'?rand(Math.min(S.duelDummyMin,S.duelDummyMax),Math.max(S.duelDummyMin,S.duelDummyMax)):S.duelDummyEvery}
// S5: Dummy moves other than String start a context move's plan instead (src/js/duel-moves.js).
function duelDummyAttack(p,dt){let m=p.mv,S=settings,q=duelFoe(p);if(S.duelDummyAttack==='off'||m.atk||m.stun>0||m.plan)return false;
 if(!q||len(q.x-p.x,q.y-p.y)>S.duelSnapRange*duelU()){m.wait=null;return false}
 m.wait??=duelDummyWait();if((m.wait-=dt)>0)return false;m.wait=null;let st=S.duelDummyStomps&&duelStompFoe(p),mv=!st&&q.mv?.st!=='down'&&duelDummyPick();
 if(mv&&mv!=='string'){m.plan={move:mv,ph:'range',t:0};return false}duelStartStrike(p,st?3:0);
 if(st)duelStompAim(p,st);else m.atk.want=S.duelDummyString||1+Math.floor(Math.random()*3);return true}
