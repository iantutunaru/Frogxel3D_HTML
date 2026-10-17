// ---------- Duel knockdown (kungfu-combat, S3) ----------
// A move that knocks down (Settings › Duel › Knockdown: the roundhouse by default) or a KO throws the struck fighter
// into a ragdoll tumble (src/js/ragdoll.js): launched along the hit at the move's knockback (at least 1.5 R) over 0.4 s
// × Launch ×, popped Launch up R high and spun about the axis across the hit. A KO launches × KO launch and never gets
// up. While down (p.mv.st 'down', its state in p.mv.down) the fighter has no collision and only the stomp hits it.
// Once the body settles the down clock runs: from Min down the fighter picks Attack (the get-up kick), a direction
// (roll away along it) or Jump or Crouch (get up in place); at Auto get-up it gets up in place by itself. In place
// plays getting_up_from_back or getting_up_from_front by how the body landed. Each get-up (p.mv.st 'getup', p.mv.getup)
// plays the useful frames of its clip time-fitted to its Settings time (DUEL_GETUP), fading from the ragdoll's pose
// over DUEL_GETUP_MIX; all are invulnerable except the kick from its active frames on. The kick snaps to face the
// opponent within the snap range; otherwise the fighter faces as the clip starts from the lying body.
// The stomp: Attack standing next to a downed opponent (its pelvis within Stomp range R) throws the Stomp clip, stepping
// to put its foot on the body; its foot hits the body's head or torso for a flat Stomp damage, jolts the ragdoll and can
// KO. One stomp lands per knockdown.
const DUEL_GETUP={back:{clip:'getting_up_from_back',a:0,b:50,set:'duelGetBack',face:-1},front:{clip:'getting_up_from_front',a:48,b:180,set:'duelGetFront',face:1},
 roll:{clip:'stand_to_roll',a:27,b:60,set:'duelGetRoll'},kick:{clip:'kick_up',a:0,b:36,set:'duelGetKick',face:-1}},DUEL_GETUP_MIX=.2,DUEL_STOMP_REACH=1.5;
function duelRagBox(){let A=duelArena();return{x0:A.x0,x1:A.x1,z0:A.y0,z1:A.y1}}
// The fighter's root (figure units → world) at the sim's facing (the drawn yaw eases after it).
function duelRoot(p){return M4.ch(M4.t(p.x,p.z||0,p.y),M4.ry(Math.atan2(-p.fy,p.fx)),M4.s(crR(p)))}
// Knocks q down (or, ko, throws its KO'd body) from a hit by move c of p along dir. A fighter already down keeps its body.
function duelKnockdown(q,dir,c,p,ko){let m=q.mv,S=settings,U=duelU();if(q.taunt)cancelTaunt(q);
 if(m.st==='down'){m.down.ko||=!!ko;return}
 let rg=duelRagOf(q);if(!rg)return;let J=duelJump(),hs=Math.max(c.knock||0,1.5)*U/.4*S.duelRagLaunch*(ko?S.duelKoLaunch:1);
 ragLaunch(rg,[dir.x*hs,Math.sqrt(2*J.g*S.duelRagUp*U),dir.y*hs],S.duelRagSpin*(ko?1.2:1));duelFall(q,rg,ko,p);
 if(!ko){q.stats.knockedDown++;if(p)p.stats.knockdowns++;logEv('knockdown',q,{by:p?.id??null,move:c.clip})}}
// The ragdoll of the fighter's drawn pose, at rest (null with no pose).
function duelRagOf(q){let m=q.mv,sp=avSpecies(q),cl=animLib()[m.pl.clip],w=duelPose(m.pl,duelPoseBuf),a=cl&&w>=0?duelRetarget(q,cl,sp,w):null;return a&&ragFromPose(a,duelRoot(q),sp,crR(q))}
// Into the down state on the ragdoll rg (pin: S4's catch, set by the caller); by (S5) the fighter who caused it, for
// the wall-splat's credit.
function duelFall(q,rg,ko,by){let m=q.mv;Object.assign(m,{st:'down',down:{rg,t:0,set:false,setT:0,stomped:false,ko:!!ko,hide:null,auto:false,thudT:0,bleed:0,pick:null,pin:null,thrown:false,
  by:by||null,grabbed:null,landDmg:null,splat:null,splatted:false},getup:null,atk:null,react:null,kb:null,stun:0,crouch:false,run:false,spd:0,roll:null,ctr:null,held:null,plan:null,
  topDy:-crR(q)*1.4});if(m.def){m.def.win=0;m.def.blk=false}q.vx=q.vy=q.vz=0;q.z=0}
// While down: the body tumbles and settles; the living pick a get-up once the down clock allows. The dead only tumble.
// A caught body hangs on the counterer's hand (duelPinStep) and never settles until thrown; a thrown body's first
// landing thuds harder and shakes the screen. S5: a redirected body takes its damage as it comes down; a body whose
// torso meets a fence at Wall-splat speed or more splats (duelSplat).
function duelDownStep(p,i,dt){let m=p.mv,d=m.down,S=settings,rg=d.rg,U=duelU();if(d.splat){duelSplatStep(p,d,dt);return}if(d.pin)duelPinStep(p,d,dt);
 let hit=ragStep(rg,dt,duelJump().g,duelRagBox());d.t+=dt;
 let pv=rg.P[0];p.x=pv[0];p.y=pv[2];p.z=0;p.vx=p.vy=0;if(d.pin){rg.calm=0;return}
 if(!d.splatted&&rg.wallHit&&rg.wallHit.v>=S.duelSplatSpeed*U){duelSplat(p,d);return}
 if(d.landDmg&&d.t>.05&&rg.P[0][1]<rg.R*.8)duelLandDamage(p,d);
 if((d.thudT-=dt)<=0&&hit>U*4){d.thudT=.12;let k=clamp(hit/(U*14),.3,1);noise(.07,.05*k,420);beep(92,.07,'triangle',.035*k);
  if(d.thrown){d.thrown=false;sweep(170,42,.26,'sawtooth',.06);if(S.screenShake){gameScene.shakeAmp=Math.max(gameScene.shakeAmp,.9*S.shakeIntensity);gameScene.shakeTime=gameScene.shakeT=.2}}}
 if(d.bleed>0){d.bleed-=dt;if((d.bleedT=(d.bleedT||0)-dt)<=0){d.bleedT=.07;let n=rg.P[1];spray(gameScene,n[0],n[2],n[1],2,null,140,[160,300],.8)}}
 if(!d.set&&ragSettled(rg)){d.set=true;d.setT=0;if(d.ko&&goreFull())addPool(gameScene,pv[0],pv[2],crR(p)*1.1,1.4)}
 if(!p.alive||!d.set)return;d.setT+=dt;if(d.setT<S.duelDownMin&&!d.auto)return;
 let pick=d.auto?'place':i.attack?'kick':i.mag>.3?'roll':i.jump||i.crouchEdge||d.setT>=S.duelDownAuto?'place':null;if(pick)duelGetUp(p,pick,i)}
// Starts a get-up: kind 'place', 'roll' (along the stick) or 'kick'.
function duelGetUp(p,kind,i){let m=p.mv,rg=m.down.rg,S=settings,fr=ragFrame(rg),k=kind==='place'?ragLanded(rg):kind,G=DUEL_GETUP[k],hd=[fr.up[0],fr.up[2]],hl=Math.hypot(...hd);
 if(kind==='roll'){let l=i.mag||1;p.fx=i.x/l;p.fy=i.y/l}else if(hl>.05){p.fx=hd[0]/hl*G.face;p.fy=hd[1]/hl*G.face}
 m.st='getup';m.down=null;m.getup={kind,k,t:0,dur:Math.max(.1,S[G.set]),from:null,d:{x:p.fx,y:p.fy},rk:0};
 if(kind==='kick')duelStartStrike(p,4);
 p.yaw3=Math.atan2(-p.fy,p.fx);m.getup.from=ragPose(rg,p.x,p.y,p.yaw3,crR(p));
 p.stats['getup'+(kind==='place'?'Place':kind==='roll'?'Roll':'Kick')]++;logEv('getup',p,{kind:k})}
// The clip a get-up wants (duelWant): its window time-fitted, no fade (the ragdoll fade is drawn, duelCritter).
function duelGetupWant(p){let m=p.mv,g=m.getup,G=DUEL_GETUP[g.k],sp=(G.b-G.a)/ANIM_FPS/g.dur;
 return m.atk?{key:'atk'+m.atk.n,clip:G.clip,t0:G.a/ANIM_FPS,speed:sp,blend:0,ss:1}:{key:'gu',clip:G.clip,t0:G.a/ANIM_FPS,speed:sp,blend:0}}
// A get-up's step: the roll travels Get-up roll distance along the clip's own travel; the kick counts a whiff once its
// active frames pass and springs Get-up kick lunge R forward over its wind-up. At its time the fighter stands.
function duelGetupStep(p,i,dt){let m=p.mv,g=m.getup,G=DUEL_GETUP[g.k];g.t+=dt;p.vx=p.vy=0;
 if(g.kind==='roll'){let k=duelRollK(G.clip,clamp(g.t/g.dur,0,1),[G.a,G.b]),s=(k-g.rk)*settings.duelGetRollDist*duelU();g.rk=k;p.x+=g.d.x*s;p.y+=g.d.y*s;if(dt>0){p.vx=g.d.x*s/dt;p.vy=g.d.y*s/dt}}
 let a=m.atk;if(a){let c=duelMoveCfg(a.i),md=c.md,f=duelAtkFrame(p);if(!a.over&&f>=md.s+md.a){a.over=true;if(!a.landed&&!a.blocked)p.stats.whiffs++}
  if(f<md.s&&c.lunge){let v=c.lunge*duelU()/Math.max(.05,g.dur*md.s/(G.b-G.a));p.vx=p.fx*v;p.vy=p.fy*v;p.x+=p.vx*dt;p.y+=p.vy*dt}}
 if(g.t>=g.dur){m.st='ground';m.getup=null;m.atk=null;m.crouch=false;m.spd=0}}
// Who a move may strike: a downed fighter only by the stomp (and the stomp nobody else); a get-up never, except the
// kick from its active frames on.
function duelHittable(q,i){let m=q.mv;if(m.ctr)return false;if(i===3)return m.st==='down'&&!m.down.stomped&&!m.down.pin;if(m.st==='down')return false;
 if(m.st==='getup'){let a=m.atk;return!!a&&a.i===4&&duelAtkFrame(q)>=duelMoveCfg(4).md.s}return true}
// The downed opponent a stomp would take: alive, down, not stomped yet, its pelvis within Stomp range.
function duelStompFoe(p){let q=duelFoe(p);return q&&q.mv?.st==='down'&&!q.mv.down.stomped&&!q.mv.down.pin&&len(q.x-p.x,q.y-p.y)<=settings.duelStompRange*duelU()?q:null}
// The stomp faces the torso and steps (at most 1 R either way) so its foot comes down on it.
function duelStompAim(p,q){let s=ragShape(q.mv.down.rg),c=[(s.hip[0]+s.neck[0])/2,(s.hip[1]+s.neck[1])/2],dx=c[0]-p.x,dy=c[1]-p.y,d=len(dx,dy),U=duelU();
 if(d>1e-3){p.fx=dx/d;p.fy=dy/d}p.mv.atk.lunge=clamp(d-DUEL_STOMP_REACH*U,-U,U)/U}
function duelStompLand({p,q,z,c}){let S=settings,m=q.mv,d=m.down,dmg=S.duelDmgStomp,f=p.mv.atk;if(f)f.landed=true;d.stomped=true;
 let ft=duelShape(p).limb[c.md.limb];ragJolt(d.rg,[ft[0],ft[2],ft[1]],[p.fx*duelU()*.5,-duelU()*5,p.fy*duelU()*.5]);
 q.hp=Math.max(0,q.hp-dmg);q.lastDamageT=simTime;p.stats.strikesLanded++;p.stats.stompsLanded++;p.stats.damageDealt+=dmg;q.stats.damageTaken+=dmg;q.stats.hitsTaken++;
 logEv('hit',p,{on:q.id,move:c.clip,zone:z,dmg:dp1(dmg)});strikeHitFeedback(p,q,'heavy');q.dmgFlashK=.8;q.dmgFlashT=q.dmgFlashDur=.25;q.hpLagHold=.35;
 if(q.hp>0)voiceBlip(q,'ow');gameScene.hitStop=Math.max(gameScene.hitStop,S.duelStopTorso/1000);
 if(S.screenShake){gameScene.shakeAmp=Math.max(gameScene.shakeT>0?gameScene.shakeAmp:0,.8*S.shakeIntensity);gameScene.shakeTime=gameScene.shakeT=.18}
 if(gameScene.rumble)padRumble(q,180,.9,.6);if(q.hp<=0)duelKOd(q,p,c,{x:p.fx,y:p.fy})}
// The KO's gore on the ragdoll (koFeedback, in place of spawnRemains): sparks and puffs at the Off and Light gore levels;
// otherwise a spray, and a heavy KO either pops the head off (it flies as a part, the neck spurts while the body
// tumbles) or an eye. The body pools blood where it settles (duelDownStep).
function duelKoRemains(scene,p,style,dir){let S=settings,d=p.mv.down,full=goreFull(),r=p.r*PLAYER_VISUAL_SCALE,x=p.x,y=p.y,cx=Math.cos(dir),cy=Math.sin(dir),
  base={sp:avSpecies(p),color:remainColor(p.color),r,x,y,owner:p.id},head=null;
 if(S.goreLevel<=0){scene.fx.push({kind:'flash',x,y,r:r*1.4,t:0,life:.16},{kind:'poof',x,y:y-r,r:r*1.5,t:0,life:.6});return null}
 if(!full){for(let i=0;i<5;i++)scene.fx.push({kind:'star',x,y:y-r,vx:rand(-160,160),vy:rand(-220,-60),r:rand(5,8),t:0,life:rand(.5,.8)});scene.fx.push({kind:'poof',x,y,r:r*.9,t:0,life:.4})}
 if(style==='heavy'){p.deathVariant=Math.random()<.65?'head':'eye';let a=dir+rand(-.6,.6),s=rand(160,260);
  if(p.deathVariant==='head'){head=d.rg.P[RAG_HEAD];d.hide=new Set(['head']);d.bleed=full?1.6:0;
   addPiece(scene,{...base,kind:'part',g:'head',pick:true,x:head[0],y:head[2],z:head[1],vx:Math.cos(a)*s,vy:Math.sin(a)*s,vz:rand(480,600),va:rand(-14,14),bleed:full?1.4:0})}
  else addPiece(scene,{...base,kind:'eye',r:r*.9,pick:true,vx:Math.cos(a)*s*1.5,vy:Math.sin(a)*s*1.5,vz:rand(380,480),va:rand(-10,10)});
  spray(scene,x,y,r*1.6,14,dir,260,[200,420])}
 else spray(scene,x,y,r,6,dir,180);return head?'apart':'ragdoll'}

// ----- Wall-splat (S5) -----
// The torso meets a fence at Wall-splat speed R/s or more (a knockdown, a throw, a slam, a redirect or a KO launch;
// once per knockdown; the dead too): the body sticks to the fence for Splat stick s, slides down it over Splat slide s,
// then drops away from it turned belly-up (ragSplatStep), so it lands on its back. The living take Wall-splat damage
// (it can KO). SPLAT!, a flat slap, hit-stop, a heavy shake, the pad's rumble. Whoever put the body there counts a
// wall-splat, and a throw into the wall when it was their grab's slam.
function duelSplat(p,d){let S=settings,rg=d.rg,w=rg.wallHit,by=d.by,pv=rg.P[0],n=w.k===0?{x:w.s,y:0}:{x:0,y:w.s};d.splat=ragSplatStart(rg,w);d.splatted=true;d.thrown=false;
 if(by&&by!==p){by.stats.wallSplats++;if(d.grabbed===by)by.stats.throwsIntoWall++}p.stats.wallSplatted++;logEv('wallSplat',p,{by:by?.id??null,v:dp1(w.v/duelU())});
 noise(.09,.12,600,0,'lowpass');beep(70,.12,'square',.05);noise(.05,.08,3000,0,'highpass');
 gameScene.fx.push({kind:'stamp',x:pv[0],y:pv[2],text:'SPLAT!',color:by?.color||'#fff3c4',t:0,life:.9});gameScene.hitStop=Math.max(gameScene.hitStop,S.duelSplatStop/1000);
 if(S.screenShake){gameScene.shakeAmp=Math.max(gameScene.shakeAmp,.9*S.shakeIntensity);gameScene.shakeTime=gameScene.shakeT=.2}if(gameScene.rumble)padRumble(p,220,1,.7);
 if(!p.alive)return;let dmg=S.duelSplatDmg,k=by||p;p.hp=Math.max(0,p.hp-dmg);p.lastDamageT=simTime;p.stats.damageTaken+=dmg;p.stats.hitsTaken++;if(by)by.stats.damageDealt+=dmg;
 p.dmgFlashK=.7;p.dmgFlashT=p.dmgFlashDur=.22;p.hpLagHold=.35;if(p.hp<=0){duelKOd(p,k,{i:12,clip:'fence',knock:1},n);duelRoundOver()}else voiceBlip(p,'ow')}
function duelSplatStep(p,d,dt){d.t+=dt;if(ragSplatStep(d.rg,d.splat,dt)){d.splat=null;d.rg.calm=0}let pv=d.rg.P[0];p.x=pv[0];p.y=pv[2];p.z=0;p.vx=p.vy=0}

// ----- Drawing -----
// The floor cue: the colour disc follows the pelvis, shrinking as it rises; settled, it stretches 1.5× along the body,
// and a ring outside it fills over Min down, then flashes white while the fighter may get up. The dead keep a faint disc.
function duelDownCue(x,p){let m=p.mv,d=m.down,S=settings,rg=d.rg,R=crR(p),r=p.r*PLAYER_VISUAL_SCALE,pv=rg.P[0],fr=ragFrame(rg),k=1/(1+Math.max(0,pv[1]-R*.45)/(R*1.5)),
  ax=Math.atan2(fr.up[2],fr.up[0]),c=add3(pv,fr.up.map(v=>v*R*.45)),st=d.set?1:0;x.save();x.translate(c[0],c[2]);x.rotate(ax);
 let rx=r*(st?1.5:.5+.5*k),ry=r*(st?1:.5+.5*k);x.globalAlpha=(p.alive?.2+.3*k:.12);x.fillStyle=p.color;x.beginPath();x.ellipse(0,0,rx,ry,0,0,TAU);x.fill();
 x.globalAlpha=p.alive?.5+.5*k:.3;x.lineWidth=5;x.strokeStyle='rgba(15,19,24,.35)';x.stroke();x.lineWidth=2.5;x.strokeStyle=p.color;x.stroke();
 if(p.alive&&st){let u=clamp(d.setT/Math.max(.01,S.duelDownMin),0,1),open=u>=1,gr=rx+r*.32,gy=ry+r*.32;x.globalAlpha=1;x.lineCap='round';
  x.lineWidth=7;x.strokeStyle='rgba(15,19,24,.45)';x.beginPath();x.ellipse(0,0,gr,gy,0,0,TAU);x.stroke();
  x.lineWidth=4.5;x.strokeStyle=open?(Math.floor(d.setT*8)%2?'#fff':p.color):p.color;x.beginPath();x.ellipse(0,0,gr,gy,0,-Math.PI/2,-Math.PI/2+TAU*u);x.stroke()}
 x.restore()}
// A downed fighter's critter: the ragdoll's pose, dizzy (or dead, × eyes), the head hidden once it has popped off.
function duelDownCritter(list,p,o){let d=p.mv.down;critter3D(list,{...o,y:0,pose:'idle',anim:ragPose(d.rg,p.x,p.y,o.yaw,o.R),dazed:!d.ko,face:d.ko?'dead':o.face,hide:d.hide||undefined})}

// ----- The sparring dummy down -----
// It picks its get-up (Dummy get-up: In place, Roll away, Kick or Random) 0.3 s after Min down; it rolls away from you.
function duelDummyDown(p){let d=p.mv.down,S=settings;if(!d.set||d.setT<S.duelDownMin+.3)return DUEL_IDLE;
 d.pick??=S.duelDummyGetup==='random'?['place','roll','kick'][Math.floor(Math.random()*3)]:S.duelDummyGetup;let q=duelFoe(p);
 if(d.pick==='kick')return{...DUEL_IDLE,attack:true};if(d.pick==='place')return{...DUEL_IDLE,jump:true};
 let dx=q?p.x-q.x:1,dy=q?p.y-q.y:0,l=len(dx,dy)||1;return{...DUEL_IDLE,x:dx/l,y:dy/l,mag:1}}
