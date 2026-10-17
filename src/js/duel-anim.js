// ---------- Duel animation (kungfu-combat, S1) ----------
// Each fighter's clip player (p.mv.pl) plays the baked clip its movement state wants (duelWant), cross-fading on every
// change. Clips play their useful part only, time-fitted to the tuning: the jump's airborne frames over the air time,
// the landing squat over duelLandTime, the crouch's drop over duelCrouchDown and the rise over duelCrouchUp, the roll's
// dive-to-rise over duelRollTime. Walk, run and crouch-walk (DUEL_LOCO) loop at a cadence that keeps a planted foot
// moving with the ground: the feet's forward spread is Spread ÷ Cadence × (in R per cm) and the clip plays at the rate
// that turns the clip's planted-foot speed (duelContact, cm/s at 1×) into the fighter's speed. The sideways spread stays
// the retarget's (Stance spread planted, Spread lifted), so feet keep hip width, and each step lifts duelStepLift × higher
// than the human's (a 13 cm walking step would barely leave a chibi's floor). The crouch-walk is sunk to the crouch's
// head height (duelSink × duelSneakSink): every joint but the feet drops, the knees half as far, and the IK bends them.
const DUEL_LOCO=new Set(['walking','running','crouched_walking']),DUEL_CHEER_AT=.6;
// Clip windows in the clip's own frames: [first, last].
const DUEL_CLIPS={air:['jump',16,33],land:['jump',33,44],crouch:['standing_to_crouched',4,19],rise:['crouch_to_stand',22,62]};
const duelContactCache={};
// The clip's planted-foot speed (cm/s at 1×): the mean backward speed of whichever foot is down (within 6 cm of its
// rest height), frame to frame.
function duelContact(name){if(duelContactCache[name])return duelContactCache[name];let c=animLib()[name];if(!c)return 100;let st=ANIM_NJ*3,ank=c.rest[4]+6,s=0,n=0;
 for(let f=0;f<c.frames-1;f++)for(let j of ['ftL','ftR']){let i=f*st+AJ[j]*3;if(c.pose[i+1]>ank)continue;let v=(c.pose[i]-c.pose[i+st])*ANIM_FPS;if(v>0){s+=v;n++}}
 return duelContactCache[name]=n?s/n:100}
// How far the crouch-walk sinks (cm) to reach the crouch's head height: its mean head height less the crouch's last frame.
let duelSinkCm=null;
function duelSink(){if(duelSinkCm!=null)return duelSinkCm;let lib=animLib(),w=lib.crouched_walking,c=lib.standing_to_crouched,st=ANIM_NJ*3,h=AJ.head*3+1;if(!w||!c)return duelSinkCm=0;
 let s=0;for(let f=0;f<w.frames;f++)s+=w.pose[f*st+h];return duelSinkCm=Math.max(0,s/w.frames-c.pose[(c.frames-1)*st+h])}
// A sampled pose's per-clip change: the crouch-walk's sink.
function duelMod(name,P){if(name!=='crouched_walking')return;let d=duelSink()*settings.duelSneakSink;if(!d)return;
 for(let j=0;j<ANIM_NJ;j++){let n=ANIM_J[j];if(n==='ftL'||n==='ftR')continue;P[j*3+1]-=n==='knL'||n==='knR'?d/2:d}}
// The clip the movement state wants: {key, clip, t0 (s), speed, loop, blend, ss (a strike's startup speed)}. null while
// taunting (the old pose draws) or down (the ragdoll draws); a get-up's comes from duelGetupWant. A strike plays its clip (keyed by its serial, so a fresh jab restarts it); the round's
// winner cheers (Victory) from 0.6 s into the KO hold.
function duelWant(p){let m=p.mv,S=settings,U=duelU(),sp=len(p.vx,p.vy),win=(k,dur,blend)=>{let [clip,a,b]=DUEL_CLIPS[k];return{key:k,clip,t0:a/ANIM_FPS,speed:(b-a)/ANIM_FPS/Math.max(.04,dur),blend}};
 if(p.taunt||m.st==='down')return null;if(m.st==='getup')return duelGetupWant(p);if(m.ctr)return duelCtrKindWant(p);if(m.held)return{key:'held',clip:'fighting_idle',loop:true,blend:.08};
 if(duelDefending(p))return duelDefWant(p);
 if(m.atk){let c=duelMoveCfg(m.atk.i),X=DUEL_CTX[m.atk.i];return{key:'atk'+m.atk.n,clip:c.clip,t0:(X?.t0||0)/ANIM_FPS,blend:X?.08:.06,ss:Math.max(.1,c.ss)}}
 if(duelKO?.winner===p&&duelKO.t>=DUEL_CHEER_AT&&m.st==='ground')return{key:'victory',clip:'victory',blend:.25};
 if(m.st==='roll'){let [a,b]=DUEL_ROLL[m.roll.clip];return{key:'roll',clip:m.roll.clip,t0:a/ANIM_FPS,speed:(b-a)/ANIM_FPS/m.roll.dur,blend:.08}}
 if(m.st==='air')return win('air',S.duelJumpTime,.06);
 if(m.landT>0&&sp<S.duelWalkSpeed*U*.3)return win('land',S.duelLandTime,.04);
 if(m.crouch){if(sp>S.duelCrouchSpeed*U*.3)return{key:'sneak',clip:'crouched_walking',loop:true,blend:.15};let w=win('crouch',S.duelCrouchDown,.05);
  if(m.key==='roll'||m.key==='sneak'){w.t0=DUEL_CLIPS.crouch[2]/ANIM_FPS;w.blend=.15}return w}
 if(sp>S.duelWalkSpeed*U*.15)return m.run&&sp>S.duelWalkSpeed*U*1.05?{key:'run',clip:'running',loop:true,blend:.15}:{key:'walk',clip:'walking',loop:true,blend:.18};
 if(m.key==='crouch'||m.key==='rise'&&m.keyT<S.duelCrouchUp)return win('rise',S.duelCrouchUp,.05);
 return{key:'idle',clip:'fighting_idle',loop:true,blend:.2}}
// Advances the fighter's clip player by dt, switching clips when the wanted one changes; loops play at the stride rate.
function duelAnimStep(p,dt){let m=p.mv??=duelFresh(),w=duelWant(p),pl=m.pl;if(!w)return;
 if(w.key!==m.key){animPlay(pl,w.clip,{blend:w.blend,loop:!!w.loop});pl.t=w.t0||0;pl.speed=w.speed||1;pl.ss=w.ss??null;m.key=w.key;m.keyT=0}
 if(DUEL_LOCO.has(pl.clip)){let v=len(p.vx,p.vy)/crR(p);pl.speed=clamp(settings.duelCadence*v/(ANIM_TUNE.hs*duelContact(pl.clip)),.3,8)}
 m.keyT+=dt;animStep(pl,dt)}
// The head tuck (S2): Mixamo's fighting crouch lowers the chibi's head only from 1.95 R to about 1.6 R (its body is
// rigid on hips 0.3 R up), so a jab would still find it. While crouched, the head sinks into the shoulders by
// duelHeadTuck R: fully on the crouch-walk, and on the crouch and rise clips by how far their own head has dropped.
let duelCrouchHeadCm=null;
function duelTuckK(name,P){if(name==='crouched_walking')return 1;if(name!=='standing_to_crouched'&&name!=='crouch_to_stand')return 0;let lib=animLib(),c=lib.standing_to_crouched;
 duelCrouchHeadCm??=c?c.pose[(c.frames-1)*ANIM_NJ*3+AJ.head*3+1]:0;let rest=lib[name].rest[2];return clamp((rest-P[AJ.head*3+1])/Math.max(1,rest-duelCrouchHeadCm),0,1)}
// The fighter's human pose (cm) with its per-clip changes, faded as animPose fades; returns the walk clips' weight
// in it (0–1), which scales the stride spread, and leaves the crouch's tuck weight (0–1) in duelPoseTuck.
const duelTmp=new Float32Array(ANIM_NJ*3);let duelPoseTuck=0;
function duelPose(pl,out){let lib=animLib(),c=lib[pl.clip];if(!c)return-1;animSample(c,pl.t,animLoops(pl,c),out);duelMod(pl.clip,out);let w=DUEL_LOCO.has(pl.clip)?1:0,
  f=pl.from&&lib[pl.from.clip],tk=duelTuckK(pl.clip,out);
 if(f&&pl.fadeDur>0){let k=clamp(pl.fade/pl.fadeDur,0,1);k=k*k*(3-2*k);animSample(f,pl.from.t,pl.from.loop,duelTmp);duelMod(pl.from.clip,duelTmp);
  tk=duelTuckK(pl.from.clip,duelTmp)*(1-k)+tk*k;for(let j=0;j<out.length;j++)out[j]=duelTmp[j]+(out[j]-duelTmp[j])*k;w=(DUEL_LOCO.has(pl.from.clip)?1:0)*(1-k)+w*k}
 duelPoseTuck=tk;return w}
// The retargeted pose a fighter draws and is hit with: the retarget, the head tuck (a.tuck, R) and a punch's lift.
// S5's context moves own their height (p.z, src/js/duel-moves.js): their clip's hips may sink (the knee's kneeling
// landing, the sweep's slide) but never lift the body (a human's 2 m knee leap would carry the chibi 4 R up): the human
// pose's hip rise over its rest is taken off every joint before the retarget (the knee then sits at hip height).
function duelRetarget(p,c,sp,w){let at=p.mv?.atk;if(at&&DUEL_CTX[at.i]&&p.mv.pl.clip===c.name){let rise=duelPoseBuf[AJ.hips*3+1]-c.rest[0];
  if(rise>0)for(let j=0;j<ANIM_NJ;j++)duelPoseBuf[j*3+1]=Math.max(c.rest[4]??0,duelPoseBuf[j*3+1]-rise)}
 let a=animRetarget(duelPoseBuf,c,sp,duelAnimT(w));a.tuck=duelPoseTuck*settings.duelHeadTuck;duelLift(p,a,sp);return a}
// The retarget's tuning for a pose whose walk clips weigh w (duelPose): their stride spread and step lift.
function duelAnimT(w){return w>0?{...ANIM_TUNE,stride:ANIM_TUNE.hs/Math.max(.1,settings.duelCadence),strideW:w,lift:settings.duelStepLift}:ANIM_TUNE}
// Draws a fighter: the baked pose retargeted onto its critter at its height, facing as the sim faces (eased, as
// playerCritter eases it), with its hit reaction and, while striking, its eyes on the opponent (src/js/duel-strike.js).
// topDy (world units) is how far the head sits below its standing height, so the name tag follows a crouch. A taunt
// draws through the old pose system. A fighter down (or KO'd) draws its ragdoll; a get-up fades from it.
const duelPoseBuf=new Float32Array(ANIM_NJ*3);
function duelCritter(list,p,t,dt){let m=p.mv??=duelFresh();if(!p.alive&&!m.down)return;let want=Math.atan2(-p.fy,p.fx),sp=avSpecies(p),R=crR(p),tt=p.taunt;
 p.yaw3=p.yaw3==null||m.down?want:p.yaw3+wrapAngle(want-p.yaw3)*Math.min(1,dt*20);
 let o={sp,color:avatarColor(p),x:p.x,z:p.y,y:p.z||0,yaw:p.yaw3,R,t,seed:p.id,sil:rgb(p.color),face:tt?(tt.rude&&tt.kind!=='butt'?'annoyed':'happy'):null,dazed:m.def?.stag>0||undefined};
 if(m.down){duelDownCritter(list,p,o);return}
 if(tt){critter3D(list,{...o,pose:'taunt',taunt:{kind:tt.kind,k:tt.t/tt.dur,rude:tt.rude}});return}
 let w=duelPose(m.pl,duelPoseBuf),c=animLib()[m.pl.clip];if(w<0||!c){critter3D(list,{...o,pose:'idle'});return}
 let a=duelRetarget(p,c,sp,w),[HY]=crHeadY(sp),g=m.getup;duelReact(a,m.react);duelEyes(p,a,p.yaw3,dt);
 if(g&&g.from&&g.t<DUEL_GETUP_MIX){let k=g.t/DUEL_GETUP_MIX;a=animMix(g.from,a,k*k*(3-2*k))}
 m.topDy=Math.min(0,ap3(animBody(a),[0,HY-a.tuck,0])[1]-HY)*R;critter3D(list,{...o,pose:'idle',anim:a})}
