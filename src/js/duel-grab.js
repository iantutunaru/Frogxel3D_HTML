// ---------- Duel grab and counters (kungfu-combat, S5) ----------
// The grab (move 9, Grab: R, L, pad Y): Double Leg Takedown – Attacker. Its level change plays at Grab startup speed
// (frames 5–17, lunging Grab lunge R); on its contact frames (17–21) it takes a standing, walking, running, crouched,
// rolling, striking, blocking or reversing opponent (grabs beat both) whose centre is within Grab reach R, inside 70°
// of the grabber's facing; never a downed, rising, airborne or countering one. A strike landing first cuts it. A whiff
// stumbles on and rises (frames 17–38, then 60–81 at ×1.5). On contact (duelGrabConnect) the victim is held standing
// in front through Tech window s: Grab then flips it (duelGrabTech: TECH!, the victim takes the grabber down, no tech
// back); after it the victim goes ragdoll, its pelvis pinned between the grabber's hands. The hold plays frames 21–38
// in Grab hold s; a direction held turns the grabber (and the body) toward it over Grab aim turn s: the throw's aim.
// The slam (frames 39–43) drives the body down; at frame 43 it flies Grab slam distance R along the grabber's facing
// at Grab slam speed R/s, turned to land on its back, for Grab damage (it can KO); a fence in the way splats it.
// The leg-catch (Reverse against the roundhouse or the get-up kick, duelLegCatch): S4's catch with the takedown in
// place of the shoulder throw: the kicking foot pinned between both hands at its caught height, driven over Leg-catch
// drive s, slammed down at frame 39–43 and released onto its back in front, for Leg-catch damage.
// The air redirect (Reverse against the flying knee or the flying kick, duelRedirect): no catch. The flyer turns
// ragdoll at once, deflected Redirect angle ° to the side it passes on, keeping Redirect speed × of its speed, popped
// Redirect pop R; Redirect damage lands with its body. The counterer finishes the forearm sweep and recovers.
// The counterer or grabber's state is p.mv.ctr {kind 'arm' (S4), 'leg', 'grab' or 'redir', v the victim, t}.
// DUEL_LEG_SLAM: the leg-catch's landing (R from the counterer) and peak height (R), through S4's throw launch.
const DUEL_TD={clip:'double_leg_takedown_attacker',grab:17,hold:21,drive:38,rel:43,lie:46,rise:60,end:81},DUEL_LEG_SLAM={dist:1.4,up:.9},DUEL_TECH_IMMUNE=1.5;
function duelGrabOk(q){let m=q.mv;return q.alive&&!!m&&(m.st==='ground'||m.st==='roll')&&!m.ctr&&!m.held&&!(m.grabImm>0)&&!((q.z||0)>.05*duelU())}
// On the grab's contact frames: takes the opponent in reach.
function duelGrabTry(p,a){let md=duelMoveCfg(9).md,f=duelAtkFrame(p);if(f>=md.s+md.a||p.mv.grabImm>0)return false;let q=duelFoe(p),U=duelU();if(!q||!duelGrabOk(q))return false;
 let dx=q.x-p.x,dy=q.y-p.y,d=len(dx,dy);if(d>settings.duelGrabReach*U||d>1e-3&&(dx*p.fx+dy*p.fy)/d<.35)return false;duelGrabConnect(p,q,false);return true}
function duelGrabConnect(p,q,teched){let m=p.mv,n=q.mv,S=settings,dx=q.x-p.x,dy=q.y-p.y,d=len(dx,dy)||1,f=m.atk&&m.key==='atk'+m.atk.n?duelAtkFrame(p):DUEL_TD.hold;
 p.fx=dx/d;p.fy=dy/d;q.fx=-p.fx;q.fy=-p.fy;Object.assign(m,{atk:null,run:false,spd:0,crouch:false,ctr:{kind:'grab',v:q,t:0,rel:false,f0:clamp(f,DUEL_TD.grab,DUEL_TD.hold)}});p.vx=p.vy=0;
 if(q.taunt)cancelTaunt(q);if(p.taunt)cancelTaunt(p);if(n.atk&&!n.atk.over)p.stats.counterHits++;
 Object.assign(n,{atk:null,roll:null,st:'ground',crouch:false,run:false,spd:0,kb:null,stun:0,plan:null,held:{by:p,t:0,tech:teched?0:S.duelGrabTech,dummy:null},
  react:{zone:'torso',t:.3*DUEL_REACT_PEAK,dur:.3,lx:1,lz:0,side:'L'}});q.vx=q.vy=0;q.z=0;q.vz=0;if(n.def){n.def.win=0;n.def.blk=false}
 p.stats.grabsLanded++;q.stats.timesGrabbed++;logEv('grab',p,{on:q.id,tech:teched});
 gameScene.hitStop=Math.max(gameScene.hitStop,S.duelStopGrab/1000);noise(.06,.08,1500,0,'bandpass');beep(330,.06,'square',.04);if(gameScene.rumble){padRumble(q,120,.6,.4);padRumble(p,80,.4,.3)}
 if(teched)duelHeldRag(q)}
// The held victim (before the ragdoll): stands in front of the grabber, facing it; Grab inside the tech window flips it.
function duelHeldStep(p,i,dt){let m=p.mv,h=m.held,g=h.by,U=duelU();h.t+=dt;p.vx=p.vy=0;m.spd=0;if(m.def){m.def.prev=!!i.def;m.def.win=0;m.def.blk=false}
 if(!g.alive||g.mv.ctr?.v!==p){m.held=null;return}
 let d=clamp(len(p.x-g.x,p.y-g.y),p.r+g.r,1.4*U),k=Math.min(1,dt*20);p.x+=(g.x+g.fx*d-p.x)*k;p.y+=(g.y+g.fy*d-p.y)*k;p.fx=-g.fx;p.fy=-g.fy;
 if(i.grab&&h.t<h.tech){duelGrabTech(p);return}if(h.t>=h.tech)duelHeldRag(p)}
// The dummy techs by Dummy techs (rolled once per grab), 0.1 s in.
function duelDummyHeld(p){let h=p.mv.held,v=settings.duelDummyTech;h.dummy??=v==='always'||v==='half'&&Math.random()<.5;return{...DUEL_IDLE,grab:h.dummy&&h.t>=.1}}
function duelHeldRag(q){let m=q.mv,g=m.held?.by;m.held=null;if(!g)return;let rg=duelRagOf(q);if(!rg)return;duelFall(q,rg,false,g);m.down.pin={by:g,kind:'grab',...duelPin(rg,0)};
 m.down.grabbed=g;q.stats.knockedDown++;g.stats.knockdowns++}
function duelGrabTech(q){let m=q.mv,g=m.held.by,n=g.mv;m.held=null;n.ctr=null;q.stats.grabTechs++;logEv('grabTech',q,{on:g.id});
 gameScene.fx.push({kind:'stamp',x:q.x,y:q.y,text:'TECH!',color:q.color,t:0,life:.9});beep(700,.05,'square',.05);beep(980,.08,'triangle',.05,.04);
 duelGrabConnect(q,g,true);m.grabImm=n.grabImm=DUEL_TECH_IMMUNE}
// The grabber's, leg-catcher's or redirector's step (duelCounterStep sends kinds other than S4's 'arm' here).
function duelTakedownStep(p,dt,i){let m=p.mv,k=m.ctr,S=settings,T=DUEL_TD;k.t+=dt;p.vx=p.vy=0;m.spd=0;
 if(k.kind==='redir'){if(k.t>=S.duelRedirRecover){m.ctr=null;animPlay(m.pl,'fighting_idle',{blend:.2,loop:true});m.key='idle';m.keyT=0}return}
 let f=m.key===(k.kind==='grab'?'ctrG':'ctrL')?m.pl.t*ANIM_FPS:k.f0??T.grab;
 if(m.key.startsWith('ctr'))m.pl.speed=f<T.drive?(T.drive-(k.kind==='grab'?k.f0:T.grab))/ANIM_FPS/Math.max(.05,k.kind==='grab'?S.duelGrabHold:S.duelLegDrive):f<T.lie?1:f<T.rise?2:1.5;
 // The aim: a held direction turns the grabber (and the pinned body with it) until the slam.
 if(k.kind==='grab'&&f<T.drive&&i&&i.mag>.3){let want=Math.atan2(i.y,i.x),now=Math.atan2(p.fy,p.fx),r=Math.PI/Math.max(.02,S.duelGrabTurn)*dt,a=now+clamp(wrapAngle(want-now),-r,r);p.fx=Math.cos(a);p.fy=Math.sin(a)}
 if(!k.rel&&f>=T.rel){k.rel=true;duelSlamRelease(k.v,p,k.kind)}
 if(f>=T.end-1e-3||k.t>5){if(!k.rel)duelSlamRelease(k.v,p,k.kind);m.ctr=null;animPlay(m.pl,'fighting_idle',{blend:.25,loop:true});m.key='idle';m.keyT=0}}
// The clip the counterer or grabber plays (duelWant): S4's throw, or the takedown from its catch or grab frame, or the
// forearm sweep's end.
function duelCtrKindWant(p){let k=p.mv.ctr;if(k.kind==='arm')return duelCtrWant();if(k.kind==='redir')return{key:'ctrR',clip:'outward_block',t0:DUEL_SWEEP[1]/ANIM_FPS,speed:6/ANIM_FPS/Math.max(.05,settings.duelRedirRecover),blend:.04};
 return{key:k.kind==='grab'?'ctrG':'ctrL',clip:DUEL_TD.clip,t0:(k.kind==='grab'?k.f0??DUEL_TD.hold:DUEL_TD.grab)/ANIM_FPS,speed:1,blend:.08}}
// The pin's target for a takedown (the duel's and the Anim Lab's): the middle of the grabber's hands h ([x, height, z]);
// a caught foot stays at its caught height until the drive ends, then eases down with the hands through the slam; a
// grabbed pelvis stays clear of the floor.
function duelTdAim(rg,pin,h,f,dt){let T=DUEL_TD,at=h.slice();if(pin.kind==='leg'){let e=clamp((f-T.drive)/(T.rel-T.drive),0,1),se=e*e*(3-2*e);at[1]=Math.max(h[1],pin.from[1])*(1-se)+h[1]*se}
 else at[1]=Math.max(at[1],rg.R*.45);let k=clamp(pin.t/DUEL_PIN_EASE,0,1);k=k*k*(3-2*k);pin.t+=dt;if(pin.last&&dt>0)pin.v=sub3(at,pin.last).map(v=>v/dt);pin.last=at;
 rg.pin.at=pin.from.map((v,j)=>v+(at[j]-v)*k);rg.pin.L=pin.L0*(1-k);let D=Math.pow(DUEL_PIN_DAMP,dt/STEP);rg.P.forEach((P,i)=>{rg.Q[i]=sub3(P,sub3(P,rg.Q[i]).map(x=>x*D))})}
function duelHandsMid(s){return add3(s.limb.haL,s.limb.haR).map(v=>v/2)}
// The release at frame 43: the body flies along the grabber's facing, timed by distance and speed, turned belly-up by
// its landing; the damage, which can KO. A grab's body counts as thrown (a hard landing; a fence in the way: a throw
// into the wall).
// A fence within Grab slam distance + 1 R of the pelvis along the aim takes the throw: the body flies on into it at the
// slam speed (the pinned body hangs about 2 R off a fence the victim had its back to, beyond a plain slam's reach).
function duelSlamRelease(v,p,kind){let m=v.mv,d=m.down;if(!d?.pin)return;let S=settings,U=duelU(),grab=kind==='grab',dir={x:p.fx,y:p.fy};d.pin=null;d.rg.pin=null;
 if(grab)duelSlamLaunch(d.rg,dir,duelSlamReach(d.rg,dir,S.duelGrabDist*U,U,duelRagBox()),S.duelGrabSpeed*U,duelJump().g);else duelThrowLaunch(d.rg,[dir.x*U*2,0,dir.y*U*2],p.x,p.y,U,duelJump().g,DUEL_LEG_SLAM);d.thrown=true;
 let dmg=grab?S.duelDmgGrab:S.duelLegDmg;v.hp=Math.max(0,v.hp-dmg);v.lastDamageT=simTime;v.stats.damageTaken+=dmg;v.stats.hitsTaken++;p.stats.damageDealt+=dmg;
 v.dmgFlashK=.8;v.dmgFlashT=v.dmgFlashDur=.25;v.hpLagHold=.35;sweep(220,60,.18,'sawtooth',.05);noise(.14,.06,700,0,'lowpass');logEv(grab?'slam':'legThrow',p,{on:v.id,dmg});
 if(S.screenShake){gameScene.shakeAmp=Math.max(gameScene.shakeAmp,.5*S.shakeIntensity);gameScene.shakeTime=gameScene.shakeT=.12}
 if(v.hp<=0){duelKOd(v,p,{i:grab?9:10,clip:DUEL_TD.clip,knock:grab?S.duelGrabDist:1},{x:p.fx,y:p.fy});duelRoundOver()}else voiceBlip(v,'ow')}
// The slam's distance (the duel's and the Anim Lab's): dist, or past a fence of the box {x0, x1, z0, z1} (null: none)
// that lies within dist + 1 R of the pelvis along dir.
function duelSlamReach(rg,dir,dist,U,b){if(!b)return dist;let pv=rg.P[0],r=rg.R*.42,t=Math.min(dir.x>1e-3?(b.x1-r-pv[0])/dir.x:dir.x<-1e-3?(b.x0+r-pv[0])/dir.x:Infinity,
  dir.y>1e-3?(b.z1-r-pv[2])/dir.y:dir.y<-1e-3?(b.z0+r-pv[2])/dir.y:Infinity);return t<=dist+U?Math.max(dist,t+U*.25):dist}
// The body is first raised clear of the floor (the slam leaves it lying there, and floor drag would eat the throw).
function duelSlamLaunch(rg,dir,dist,speed,g){let lo=Math.min(...rg.P.map((p,i)=>p[1]-ragRad(rg.sp,i)*rg.R)),up=Math.max(0,.15*rg.R-lo);for(let i=0;i<RAG_N;i++){rg.P[i][1]+=up;rg.Q[i][1]+=up}
 let pv=rg.P[0],T=Math.max(.06,dist/Math.max(1,speed)),y0=Math.max(0,pv[1]-.45*rg.R),vy=(g*T*T/2-y0)/T,
  fw=ragFrame(rg).fwd,ax=cross3(fw,[0,1,0]),al=Math.hypot(...ax),turn=Math.acos(clamp(fw[1],-1,1));
 ragLaunch(rg,[dir.x*speed,vy,dir.y*speed],al>.05?turn/T:0,STEP,al>.05?ax.map(x=>x/al):null)}

// ----- The leg-catch and the air redirect -----
// S4's catch feel, shared: the slap, hit-stop, slow motion, shake, both pads, the stamp.
function duelCatchFeel(p,q,from){let S=settings;noise(.07,.11,2200,0,'bandpass');beep(520,.05,'square',.05);beep(260,.09,'triangle',.05,.02);
 gameScene.fx.push({kind:'flash',x:from[0],y:from[2],r:q.r*PLAYER_VISUAL_SCALE*1.1,t:0,life:.12},{kind:'stamp',x:q.x,y:q.y,text:'REVERSAL!',color:q.color,t:0,life:1});
 gameScene.hitStop=Math.max(gameScene.hitStop,S.duelRevStop/1000);duelSlowT=S.duelRevSlow;
 if(S.screenShake){gameScene.shakeAmp=Math.max(gameScene.shakeAmp,.6*S.shakeIntensity);gameScene.shakeTime=gameScene.shakeT=.15}
 if(gameScene.rumble){padRumble(p,240,1,.7);padRumble(q,140,.6,.4)}}
// The takedown's hands at its catch frame, as an angle off its facing: the leg-catcher turns by it to meet the foot.
let duelTdOff=null;
function duelTdOffset(){if(duelTdOff!=null)return duelTdOff;let c=animLib()[DUEL_TD.clip];if(!c)return 0;let P=animSample(c,DUEL_TD.grab/ANIM_FPS,false),h=add3(aj(P,'haL'),aj(P,'haR')),o=aj(P,'hips');
 return duelTdOff=Math.atan2(h[2]/2-o[2],h[0]/2-o[0])}
function duelLegCatch({p,q,c}){let m=p.mv,n=q.mv,rg=duelRagOf(p);if(!rg)return false;n.def.caught=true;n.def.win=0;
 let th=Math.atan2(p.y-q.y,p.x-q.x)-duelTdOffset();q.fx=Math.cos(th);q.fy=Math.sin(th);q.yaw3=Math.atan2(-q.fy,q.fx);if(p.taunt)cancelTaunt(p);m.getup=null;
 duelFall(p,rg,false,q);m.down.pin={by:q,kind:'leg',...duelPin(rg,DUEL_CATCH_PART[c.md.limb]??7)};
 n.ctr={kind:'leg',v:p,t:0,rel:false};n.atk=null;n.run=false;n.spd=0;q.vx=q.vy=0;
 q.stats.counters++;q.stats.legCatches++;p.stats.timesCountered++;q.stats.knockdowns++;p.stats.knockedDown++;logEv('reversal',q,{on:p.id,move:c.clip,counter:'leg'});
 duelCatchFeel(p,q,m.down.pin.from);return true}
function duelRedirect({p,q,c}){let S=settings,U=duelU(),m=p.mv,n=q.mv,a=m.atk,rg=duelRagOf(p);if(!rg)return false;n.def.caught=true;n.def.win=0;
 let d=a?.dir||{x:q.x-p.x,y:q.y-p.y},dl=len(d.x,d.y)||1;d={x:d.x/dl,y:d.y/dl};let sp=Math.max(len(p.vx,p.vy),4*U)*S.duelRedirKeep,ox=p.x-q.x,oy=p.y-q.y,
  s=d.x*oy-d.y*ox<0?-1:1,A=s*S.duelRedirAngle*Math.PI/180,nd={x:d.x*Math.cos(A)-d.y*Math.sin(A),y:d.x*Math.sin(A)+d.y*Math.cos(A)};
 if(p.taunt)cancelTaunt(p);ragLaunch(rg,[nd.x*sp,Math.sqrt(2*duelJump().g*S.duelRedirUp*U),nd.y*sp],S.duelRagSpin);duelFall(p,rg,false,q);m.down.landDmg={dmg:S.duelRedirDmg,by:q,dir:nd};
 n.ctr={kind:'redir',v:p,t:0};n.atk=null;n.run=false;n.spd=0;q.vx=q.vy=0;
 q.stats.counters++;q.stats.redirects++;p.stats.timesCountered++;q.stats.knockdowns++;p.stats.knockedDown++;logEv('redirect',q,{on:p.id,move:c.clip});
 sweep(320,1300,.18,'sine',.05);noise(.1,.06,2600,0,'highpass');gameScene.fx.push({kind:'stamp',x:q.x,y:q.y,text:'REDIRECT!',color:q.color,t:0,life:.9});
 gameScene.hitStop=Math.max(gameScene.hitStop,S.duelRedirStop/1000);if(S.screenShake){gameScene.shakeAmp=Math.max(gameScene.shakeAmp,.4*S.shakeIntensity);gameScene.shakeTime=gameScene.shakeT=.12}
 if(gameScene.rumble){padRumble(p,160,.7,.5);padRumble(q,90,.4,.3)}return true}
// A redirected body's damage, when it comes down (duelDownStep).
function duelLandDamage(p,d){let L=d.landDmg;d.landDmg=null;if(!p.alive)return;let dmg=L.dmg;p.hp=Math.max(0,p.hp-dmg);p.lastDamageT=simTime;p.stats.damageTaken+=dmg;p.stats.hitsTaken++;
 L.by.stats.damageDealt+=dmg;p.dmgFlashK=.6;p.dmgFlashT=p.dmgFlashDur=.2;p.hpLagHold=.35;if(p.hp<=0){duelKOd(p,L.by,{i:11,clip:'outward_block',knock:1},L.dir);duelRoundOver()}else voiceBlip(p,'ow')}
