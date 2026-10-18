// ---------- Duel (kungfu-combat, S1: movement) ----------
// The 1v1 duel replaces King of the Hill's simulation on this branch (simulate calls duelStep): no zone, traffic,
// clock or rounds yet. The 2D sim keeps its circle bodies and gains a height: p.z (world units above the floor) and
// p.vz. Each fighter's movement state is p.mv (duelFresh): st is 'ground', 'air', 'roll', or S3's 'down' and 'getup'
// (src/js/duel-down.js); crouch is the held crouch;
// run the automatic run; spd the ground speed (walls stop the body, not the speed, so a run slides along a fence); holdT how long a direction has been held (the keyboard's run trigger); landT the landing
// squash left; the roll's clip, direction, time and progress along the clip's own travel curve; pl the clip player
// (src/js/duel-anim.js picks its clip from this state). Walls, arena and camera: src/js/duel-world.js.
// Input (duelInput): Move, Jump (the Push slot), Crouch held (the Heavy slot), Attack (the Light slot; S2's string,
// src/js/duel-strike.js; S5's context moves, src/js/duel-moves.js; K08's Split adds Hook and Kick), Run held (K08),
// Reverse/Block held (the Ability slot; S4,
// src/js/duel-guard.js), Grab (S5, src/js/duel-grab.js) and Taunt. Nobody gets input during the round intro or the KO
// hold; a hit-stun keeps only the held Reverse/Block, so a hold through it never presses again. A grabbed fighter
// (p.mv.held) only techs.
const DUMMY_COLOR='#cdb47c';
// One R in world units: the critter's drawn body radius at Critter size 1 (crR without the visual-only scale).
function duelU(){return PLAYER_R*PLAYER_VISUAL_SCALE}
// The jump: its launch speed and gravity from its height and air time (world units, seconds).
function duelJump(){let h=settings.duelJumpHeight*duelU(),T=Math.max(.1,settings.duelJumpTime);return{vz:4*h/T,g:8*h/T/T}}
// S5 adds crouchT (how long crouch has been held on the ground: the sweep's hold), airT and flew (time since takeoff, a
// flying kick thrown), grabImm (no grabbing after a tech), held (grabbed) and plan (the dummy's context move). K08:
// sweepBuf (a strike pressed before the sweep's hold, thrown once it is reached) and spar (Spar's state).
function duelFresh(){return{st:'ground',crouch:false,run:false,spd:0,holdT:0,landT:0,roll:null,airSpeed:0,pl:animPlayer('fighting_idle'),key:'',keyT:0,
 atk:null,stun:0,kb:null,react:null,wait:null,eyes:0,topDy:0,down:null,getup:null,def:duelDefFresh(),ctr:null,crouchT:0,airT:0,flew:false,grabImm:0,held:null,plan:null,sweepBuf:false,spar:null}}
// attack is any strike pressed and strike which (0 jab, 1 hook, 2 kick; Strike buttons One: 0, the Attack button); run
// the Run button held.
const DUEL_IDLE={x:0,y:0,mag:0,pad:false,jump:false,crouch:false,crouchEdge:false,attack:false,strike:-1,run:false,def:false,grab:false,taunt:-1};
function duelSplit(){return settings.duelStrikeButtons==='split'}
function duelRunButton(){return settings.duelRunInput==='button'}
// K08's pad: A jumps, X jabs (One: attacks), Y hooks and B kicks (Split), LB grabs, RB reverses and blocks, LT runs, RT
// crouches (held), the D-pad taunts. Keyboard: the Push key jumps, Light jabs (One: attacks), Hook and Kick (Split),
// Heavy crouches, Run runs. The buttons a mode leaves out do nothing. A stick's tilt is its length past the 0.18 dead
// zone, kept raw so a full tilt reads 1. A trigger holds from PAD_TRIGGER_ON of its travel until it drops below
// PAD_TRIGGER_OFF; RT's press is its hold starting.
function duelTrig(p,g,b,k){let v=g.buttons[b]?.value??0;return p[k]=v>=(p[k]?PAD_TRIGGER_OFF:PAD_TRIGGER_ON)}
function duelInput(p){let j=p.input,o={...DUEL_IDLE,def:duelDefHeld(p)},sp=duelSplit(),hit=(a,b,c)=>{o.strike=a?0:sp&&b?1:sp&&c?2:-1;o.attack=o.strike>=0};
 if(j.type==='keyboard'){let k=keysets[j.keyset],m=k.move;o.x=(keys.has(m.right)?1:0)-(keys.has(m.left)?1:0);o.y=(keys.has(m.down)?1:0)-(keys.has(m.up)?1:0);
  o.jump=pressed.has(k.push);o.crouch=keys.has(k.heavy);o.crouchEdge=pressed.has(k.heavy);hit(pressed.has(k.light),pressed.has(k.hook),pressed.has(k.kick));
  o.run=keys.has(k.run);o.grab=pressed.has(k.grab);if(k.taunt&&pressed.has(k.taunt))o.taunt=Math.floor(Math.random()*4)}
 else if(j.type==='pad'){let g=navigator.getGamepads?.()[j.pad];if(g){let ax=g.axes[0]||0,ay=g.axes[1]||0,b=padEdges[j.pad]||[],was=p.padCrouch;o.pad=true;
  if(len(ax,ay)>.18){o.x=ax;o.y=ay}o.jump=!!b[0];o.crouch=duelTrig(p,g,PAD_R2,'padCrouch');o.crouchEdge=o.crouch&&!was;o.run=duelTrig(p,g,PAD_L2,'padRun');
  hit(b[PAD_X],b[PAD_Y],b[PAD_B]);o.grab=!!b[PAD_L1];for(let d=0;d<4;d++)if(b[PAD_UP+d])o.taunt=d}}
 let l=len(o.x,o.y);if(l>1){o.x/=l;o.y/=l;l=1}o.mag=l;return o}
// One fixed step: the round's clock (duelRoundStep, which slows the step in a KO's slow motion), each living fighter
// moves, bodies and walls resolve, each clip player advances, then the strikes' active frames test their hits.
function duelStep(dt){dt*=duelRoundStep(dt)*duelSlowK(dt);let frozen=phase!=='play'||!!duelKO;
 for(let p of players){p.mv??=duelFresh();if(!p.alive){if(p.mv.down)duelDownStep(p,DUEL_IDLE,dt);continue}duelReactStep(p,dt);if(p.dummy)duelDummy(p,frozen,dt);else duelMove(p,frozen?DUEL_IDLE:duelInput(p),dt)}
 duelCollide();for(let p of players)if(p.alive)duelAnimStep(p,dt);duelHits()}
function duelMove(p,i,dt){let m=p.mv,S=settings,U=duelU();m.landT=Math.max(0,m.landT-dt);m.grabImm=Math.max(0,(m.grabImm||0)-dt);if(m.held){duelHeldStep(p,i,dt);return}
 let dfd=duelDefStep(p,i,dt);
 // Down and getting up (S3, src/js/duel-down.js); the counter-throw (S4, src/js/duel-guard.js) and S5's grab hold.
 if(m.st==='down'){duelDownStep(p,i,dt);return}if(m.st==='getup'){duelGetupStep(p,i,dt);return}duelKnockStep(p,dt);if(m.ctr){duelCounterStep(p,dt,i);return}
 // Hit-stun: no input (a stunned crouch stays down); the knockback slides the body. A move plays out with no new input.
 if(m.stun>0){m.stun=Math.max(0,m.stun-dt);i={...DUEL_IDLE,crouch:m.crouch,def:i.def}}if(dfd)return;
 m.crouchT=m.st==='ground'&&i.crouch&&!m.atk?m.crouchT+dt:0;if(!(m.crouchT>0))m.sweepBuf=false;
 // A move plays out (S5's context moves also in the air); one cut off in the air falls from where it was.
 if(m.atk&&(m.st==='ground'||m.st==='air'&&DUEL_CTX[m.atk.i])){duelStrikeStep(p,i,dt);return}m.atk=null;if(m.st==='ground'&&p.z>0){m.st='air';m.airT=1;m.flew=true}let want=i.mag>.1;
 // Running (K08, Run input Button): Run held with a direction runs; without it the stick walks, its tilt setting the
 // speed. Auto (K07's): a full tilt runs at once, a partial one walks; a key walks duelRunDelay first. Letting go ends it.
 if(!want){m.holdT=0;m.run=false}else{m.holdT+=dt;if(duelRunButton())m.run=i.run&&!i.crouch;else if(i.pad?i.mag>=S.duelRunTilt:m.holdT>=S.duelRunDelay)m.run=true}
 if(p.taunt){if(i.jump||i.crouchEdge||i.attack||i.grab||m.st!=='ground')cancelTaunt(p);else{m.spd=0;tauntStep(p,dt,{x:i.x,y:i.y});return}}
 if(m.st==='roll'){duelRollStep(p,i,dt);return}
 if(m.st==='air'){m.airT+=dt;if(i.attack&&duelAirAttack(p)){duelStrikeStep(p,DUEL_IDLE,dt);return}let J=duelJump();p.vz-=J.g*dt;p.z+=p.vz*dt;
  // Air steer: the takeoff speed is kept; input bends it toward the stick at duelAirSteer of the ground acceleration.
  if(want){let tx=i.x/i.mag*m.airSpeed,ty=i.y/i.mag*m.airSpeed,dx=tx-p.vx,dy=ty-p.vy,d=len(dx,dy),a=S.duelAirSteer*S.duelRunSpeed*U/Math.max(.05,S.duelAccelTime)*dt;
   if(d>a){dx*=a/d;dy*=a/d}p.vx+=dx;p.vy+=dy}
  p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.z<=0&&p.vz<0){p.z=0;p.vz=0;m.st='ground';m.landT=S.duelLandTime;m.spd=len(p.vx,p.vy)}return}
 // Attack on the ground: the stomp, the sweep, the knee or the strike by context (duelGroundAttack; K08: a buffered
 // sweep fires once the crouch's hold is reached); Grab grabs, standing, walking or running.
 if((i.attack||m.sweepBuf&&m.crouchT>=S.duelSweepHold)&&m.stun<=0&&duelGroundAttack(p,i)){duelStrikeStep(p,DUEL_IDLE,dt);return}
 if(i.grab&&!m.crouch&&!i.crouch&&m.stun<=0&&!(m.grabImm>0)){duelStartStrike(p,9);duelStrikeStep(p,DUEL_IDLE,dt);return}
 if(i.taunt>=0&&S.tauntLevel>0&&!p.taunt&&!m.crouch){startTaunt(p,i.taunt);tauntStep(p,0);return}
 // Crouch pressed while moving rolls; a direction pushed while crouched crouch-walks.
 if(i.crouchEdge&&want){duelStartRoll(p,i);return}
 if(i.jump){let J=duelJump(),sp=m.spd;m.st='air';m.crouch=false;m.airT=0;m.flew=false;p.vz=J.vz;p.z=Math.max(p.z,.01);
  m.airSpeed=Math.max(sp,(m.run?S.duelRunSpeed:S.duelWalkSpeed)*U*(want?1:0));return}
 m.crouch=i.crouch;
 let top=!want?0:m.crouch?S.duelCrouchSpeed:m.run?S.duelRunSpeed:S.duelWalkSpeed*(i.pad?clamp(i.mag/(duelRunButton()?1:S.duelRunTilt),.3,1):1),cur=m.spd,
  acc=S.duelRunSpeed*U/Math.max(.02,S.duelAccelTime),dec=S.duelRunSpeed*U/Math.max(.02,S.duelStopTime);top*=U;
 cur=m.spd=top>cur?Math.min(top,cur+acc*dt):Math.max(top,cur-dec*dt);
 let dir=want?{x:i.x/i.mag,y:i.y/i.mag}:{x:p.fx,y:p.fy};p.vx=dir.x*cur;p.vy=dir.y*cur;if(want){p.fx=dir.x;p.fy=dir.y}
 p.x+=p.vx*dt;p.y+=p.vy*dt}
// The roll: a fixed direction (the stick's at the press), duelRollTime long and duelRollDist far, moved along the clip's
// own ground travel (DUEL_ROLL: the frames kept from each clip, the dive to the rise), so it bursts and eases out. It
// ends crouched while crouch is still held, and runs on if a run was going.
const DUEL_ROLL={stand_to_roll:[14,60],run_to_rolling:[15,60]};
function duelStartRoll(p,i){let m=p.mv,d={x:i.x/i.mag,y:i.y/i.mag},clip=m.run&&len(p.vx,p.vy)>settings.duelWalkSpeed*duelU()*1.05?'run_to_rolling':'stand_to_roll';
 if(p.taunt)cancelTaunt(p);m.st='roll';m.crouch=false;m.roll={clip,d,t:0,dur:Math.max(.1,settings.duelRollTime),k:0};p.fx=d.x;p.fy=d.y}
function duelRollK(clip,u,win=DUEL_ROLL[clip]){let c=animLib()[clip],[a,b]=win;if(!c)return u;let r0=animRoot(c,a/ANIM_FPS)[0],r1=animRoot(c,b/ANIM_FPS)[0],
 r=animRoot(c,(a+(b-a)*u)/ANIM_FPS)[0];return r1>r0?clamp((r-r0)/(r1-r0),0,1):u}
function duelRollStep(p,i,dt){let m=p.mv,r=m.roll,dist=settings.duelRollDist*duelU();r.t+=dt;let k=duelRollK(r.clip,clamp(r.t/r.dur,0,1)),s=(k-r.k)*dist;r.k=k;
 p.x+=r.d.x*s;p.y+=r.d.y*s;p.vx=dt>0?r.d.x*s/dt:0;p.vy=dt>0?r.d.y*s/dt:0;
 if(r.t>=r.dur){m.st='ground';m.roll=null;m.crouch=i.crouch;let sp=i.mag>.1&&!m.crouch?(m.run?settings.duelRunSpeed:settings.duelWalkSpeed)*duelU()*.5:0;p.vx=r.d.x*sp;p.vy=r.d.y*sp;m.spd=sp}}
// The dev-only sparring dummy (duelDummy setting): stands in its fighting idle, turns to face the nearest fighter,
// strikes on its rhythm (duelDummyAttack, src/js/duel-strike.js) and reverses or blocks by its settings (duelDummyDef,
// src/js/duel-guard.js). It is planted: bodies that meet it take the whole
// separation (duelCollide); only its strikes' lunges and a hit's knockback move it. S5: a context move's plan
// (duelDummyPlan, src/js/duel-moves.js) moves it through the fighter's own controls until the move is over; grabbed,
// it techs by Dummy techs. K08's Spar (duelSparInput, src/js/duel-moves.js) drives it like a player, never planted.
const DUMMY_TURN=5;
function duelDummy(p,frozen,dt){let m=p.mv;if(m.held){duelHeldStep(p,frozen?DUEL_IDLE:duelDummyHeld(p),dt);return}
 if(duelSparOn()){let i=frozen?DUEL_IDLE:duelSparInput(p,dt);duelMove(p,i,dt);if(!i.mag&&!m.atk&&m.st==='ground'&&!m.ctr&&!m.held&&!frozen)duelDummyFace(p,dt);return}
 if(m.plan&&!frozen){duelMove(p,duelDummyPlan(p,dt),dt);return}m.plan=null;
 p.vx=p.vy=0;m.grabImm=Math.max(0,(m.grabImm||0)-dt);let dfd=duelDefStep(p,{...DUEL_IDLE,def:!frozen&&duelDummyDef(p)},dt);
 if(m.st==='down'){duelDownStep(p,frozen?DUEL_IDLE:duelDummyDown(p),dt);return}
 if(m.st==='getup'){duelGetupStep(p,DUEL_IDLE,dt);return}duelKnockStep(p,dt);if(m.ctr){duelCounterStep(p,dt);return}if(m.stun>0){m.stun=Math.max(0,m.stun-dt);m.wait=null}
 if(dfd){m.wait=null;return}
 if(m.atk){duelStrikeStep(p,DUEL_IDLE,dt);return}if(!frozen&&duelDummyAttack(p,dt)){duelStrikeStep(p,DUEL_IDLE,dt);return}
 if(m.stun<=0)duelDummyFace(p,dt)}
function duelDummyFace(p,dt){let q=duelFoe(p);if(!q)return;
 let want=Math.atan2(q.y-p.y,q.x-p.x),now=Math.atan2(p.fy,p.fx),d=wrapAngle(want-now),a=now+clamp(d,-DUMMY_TURN*dt,DUMMY_TURN*dt);p.fx=Math.cos(a);p.fy=Math.sin(a)}
// Living bodies push apart (height ignored) and lose the speed they push into each other with, the dummy never moves
// (unless a context move's plan moves it), a flying knee or kick passes over (S5), then every fighter stays inside the
// arena's fences.
function duelCollide(){for(let pass=0;pass<3;pass++)for(let a=0;a<players.length;a++)for(let b=a+1;b<players.length;b++){let p=players[a],q=players[b];if(!p.alive||!q.alive||p.mv?.st==='down'||q.mv?.st==='down'||duelFlying(p)||duelFlying(q))continue;let
  dx=q.x-p.x,dy=q.y-p.y,d=len(dx,dy),min=p.r+q.r;if(d>=min)continue;let n=d>.001?{x:dx/d,y:dy/d}:{x:a%2?1:-1,y:0},o=min-d,
  pd=duelPlanted(p),qd=duelPlanted(q),kp=pd?0:qd?1:.5,into=(b,s)=>{let v=(b.vx*n.x+b.vy*n.y)*s;if(v>0){b.vx-=n.x*v*s;b.vy-=n.y*v*s}};
  p.x-=n.x*o*kp;p.y-=n.y*o*kp;q.x+=n.x*o*(1-kp);q.y+=n.y*o*(1-kp);into(p,1);into(q,-1)}
 let A=duelArena();for(let p of players){if(p.mv?.down)continue;let r=playerWallRadius(p),x=clamp(p.x,A.x0+r,A.x1-r),y=clamp(p.y,A.y0+r,A.y1-r);
  if(x!==p.x)p.vx=0;if(y!==p.y)p.vy=0;p.x=x;p.y=y}}
function duelPlanted(p){return p.dummy&&!p.mv?.plan&&!duelSparOn()}
// The arena: a square duelArenaSize R across on the avenue's centre, kept inside the building rows.
function duelArena(){let h=Math.min(settings.duelArenaSize*duelU()/2,fenceV()-PLAYER_R);return{x0:W/2-h,y0:H/2-h,x1:W/2+h,y1:H/2+h,h,cx:W/2,cy:H/2}}

// ---------- Duel flow ----------
// Character select takes one or two fighters; one starts only with the sparring dummy on. The match is rounds of
// KO, first to roundWins (src/js/duel-match.js), with no clock; the pause menu restarts it or leaves.
function duelMinPlayers(){return settings.duelDummy?1:2}
function duelDummyEntry(){let slot=[0,1,2,3].find(i=>!joined.some(x=>x.slot===i)),mine=joined[0]?.sp,pool=AV_SPECIES.filter(s=>s!==mine);
 return{type:'dummy',slot,ability:'block',sp:pool[Math.floor(Math.random()*pool.length)],ready:true,tut:false}}
function duelPlayers(){let list=joined.slice().sort((a,b)=>a.slot-b.slot);if(list.length===1&&settings.duelDummy)list.push(duelDummyEntry());
 return list.map((j,i)=>{let p=makePlayer(j,i);if(j.type==='dummy'){p.dummy=true;p.color=DUMMY_COLOR;p.name=`${names[j.slot].split(' ')[0]} Dummy`}return p})}
// startRound's duel half: fighters at a quarter of the arena from each end, facing each other, full health, then the
// round intro (ROUND n, then FIGHT!: the countdown phase, duelIntro long, nobody moving).
function duelStartRound(){roundDeaths={};placeLayout();let A=duelArena();players.forEach((p,i)=>{let s=i?1:-1;Object.assign(p,{x:A.cx+s*A.h/2,y:A.cy,z:0,vz:0,r:PLAYER_R,
 alive:true,protected:false,respawn:0,score:0,fill:0,fillState:'idle',pushT:0,pushFlash:0,immuneFlash:0,blockHitFx:0,blockBreakFx:0,parryFx:0,
 ...COMBAT_RESET,hp:settings.duelHp,hpLag:settings.duelHp,hpMax:settings.duelHp,dmgFlashT:0,dmgFlashK:0,phaseState:freshPhase(),phasedCars:new Set(),
 lastPhaseCars:new Set(),carGraceT:0,graceCars:new Set(),tauntReadyT:0,fx:-s,fy:0,mv:duelFresh(),yaw3:null,ix:null});p.stats=loggedStats(p,{...freshStats(),...duelStats0()});p.tut=null});
 hideFlow();simTime=0;duelSlowT=0;cars.length=0;phase='countdown';phaseTime=Math.max(.1,settings.duelIntro);duelKO=null;roundWinner=null;overtime=false;zoneScorerId=-1;zoneKingId=-1;zoneCount=0;zonePulse=null;
 clearScene(gameScene,players);shownCount=0;clearPause();hidePauseMenu();consumeInputEdges();
 callout({sub:`FIRST TO ${settings.roundWins}`,big:`ROUND ${round}`},phaseTime*1000);beep(440,.08,'square',.04);show('game');document.body.classList.add('duel');
 buildHUD();updateHUD();last=performance.now();duelCamReset();perfGrace(1000);matchLive=true;pauseDrawn=false;logRoundStart()}
