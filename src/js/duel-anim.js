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
const DUEL_LOCO=new Set(['walking','running','crouched_walking']);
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
// The clip the movement state wants: {key, clip, t0 (s), speed, loop, blend}. null while taunting (the old pose draws).
function duelWant(p){let m=p.mv,S=settings,U=duelU(),sp=len(p.vx,p.vy),win=(k,dur,blend)=>{let [clip,a,b]=DUEL_CLIPS[k];return{key:k,clip,t0:a/ANIM_FPS,speed:(b-a)/ANIM_FPS/Math.max(.04,dur),blend}};
 if(p.taunt)return null;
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
 if(w.key!==m.key){animPlay(pl,w.clip,{blend:w.blend,loop:!!w.loop});pl.t=w.t0||0;pl.speed=w.speed||1;m.key=w.key;m.keyT=0}
 if(DUEL_LOCO.has(pl.clip)){let v=len(p.vx,p.vy)/crR(p);pl.speed=clamp(settings.duelCadence*v/(ANIM_TUNE.hs*duelContact(pl.clip)),.3,8)}
 m.keyT+=dt;animStep(pl,dt)}
// The fighter's human pose (cm) with its per-clip changes, faded as animPose fades; returns the walk clips' weight
// in it (0–1), which scales the stride spread.
const duelTmp=new Float32Array(ANIM_NJ*3);
function duelPose(pl,out){let lib=animLib(),c=lib[pl.clip];if(!c)return-1;animSample(c,pl.t,animLoops(pl,c),out);duelMod(pl.clip,out);let w=DUEL_LOCO.has(pl.clip)?1:0,
  f=pl.from&&lib[pl.from.clip];
 if(f&&pl.fadeDur>0){let k=clamp(pl.fade/pl.fadeDur,0,1);k=k*k*(3-2*k);animSample(f,pl.from.t,pl.from.loop,duelTmp);duelMod(pl.from.clip,duelTmp);
  for(let j=0;j<out.length;j++)out[j]=duelTmp[j]+(out[j]-duelTmp[j])*k;w=(DUEL_LOCO.has(pl.from.clip)?1:0)*(1-k)+w*k}
 return w}
// Draws a fighter: the baked pose retargeted onto its critter at its height, facing as the sim faces (eased, as
// playerCritter eases it). A taunt draws through the old pose system.
const duelPoseBuf=new Float32Array(ANIM_NJ*3);
function duelCritter(list,p,t,dt){let m=p.mv??=duelFresh(),want=Math.atan2(-p.fy,p.fx),sp=avSpecies(p),R=crR(p),tt=p.taunt;
 p.yaw3=p.yaw3==null?want:p.yaw3+wrapAngle(want-p.yaw3)*Math.min(1,dt*20);
 let o={sp,color:avatarColor(p),x:p.x,z:p.y,y:p.z||0,yaw:p.yaw3,R,t,seed:p.id,sil:rgb(p.color),face:tt?(tt.rude&&tt.kind!=='butt'?'annoyed':'happy'):null};
 if(tt){critter3D(list,{...o,pose:'taunt',taunt:{kind:tt.kind,k:tt.t/tt.dur,rude:tt.rude}});return}
 let w=duelPose(m.pl,duelPoseBuf),c=animLib()[m.pl.clip];if(w<0||!c){critter3D(list,{...o,pose:'idle'});return}
 let T=w>0?{...ANIM_TUNE,stride:ANIM_TUNE.hs/Math.max(.1,settings.duelCadence),strideW:w,lift:settings.duelStepLift}:ANIM_TUNE;
 critter3D(list,{...o,pose:'idle',anim:animRetarget(duelPoseBuf,c,sp,T)})}
