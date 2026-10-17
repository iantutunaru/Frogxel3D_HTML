// ---------- Anim Lab: Reversal and Block pose (kungfu-combat, S4) ----------
// Reversal plays the duel's catch on two critters facing each other 2.2 R apart: the next species throws Strike (its
// clip from the start, at the duel's startup speed) while the Counterer sweeps Outward Block's forearm up; on the hit
// frame the strike is caught and the counterer plays Shoulder Throw at Settings › Duel › Defence's speeds, turned so its
// catching hand meets the striker. Victim: Pinned ragdoll (the duel's: the fist or foot pinned to the hand, lifted,
// then thrown, through duelPinAim and duelThrowLaunch) or Victim clip (Shoulder Throw, Victim frames 60–100 through the
// whole-body retarget, faced to the counterer, then released into the ragdoll at the same frame with the same launch),
// for comparing the two. A line says how the body landed and how far from the counterer.
// Block pose picks Settings › Duel › Defence's Block pose and shows it, paused on its held frame, on the whole row.
// S5: the strike picks the counter as the duel does: the roundhouse is leg-caught (the takedown, the foot pinned between
// both hands, through duelTdAim and S4's throw launch); the flying knee and the flying kick are redirected (deflected
// at a duel-like speed, no catch). The Lab plays neither the knee's leap nor its height lift. With Fence (Grab, S5) a
// fence stands 2 R past where the body is thrown, and a body that hits it hard enough splats.
const LAB_REV_GAP=2.2,LAB_VICTIM=['shoulder_throw_victim',60,100];
function labDefHTML(){return `<h3>Reversal (S4, S5)</h3>
  <div class="lab-row"><label>Strike <select id="labRevStrike"><option value="0">jab</option><option value="1">hook</option><option value="2">roundhouse (leg-catch)</option>
   <option value="6">flying knee (redirect)</option><option value="8">flying kick (redirect)</option></select></label>
  <label>Counterer <select id="labRevWho">${LAB_SPECIES.map(s=>`<option>${s}</option>`).join('')}</select></label></div>
  <div class="lab-row"><label>Victim <select id="labRevVictim"><option value="pin">Pinned ragdoll</option><option value="clip">Victim clip</option></select></label><button type="button" id="labRev">Reversal</button></div>
  <div id="labRevInfo"></div>
  <h3>Block pose</h3><div class="lab-row"><select id="labBlockPose">${Object.keys(DUEL_BLOCK_POSE).map(k=>`<option value="${k}">${k} f${DUEL_BLOCK_POSE[k][1]}</option>`).join('')}</select><button type="button" id="labBlockShow">Show</button></div>`}
function labDefBind(){$('#labRev').onclick=labRev;let bp=$('#labBlockPose');bp.value=settings.duelBlockPose;
 bp.onchange=()=>{settings.duelBlockPose=bp.value};$('#labBlockShow').onclick=()=>{settings.duelBlockPose=bp.value;let [clip,f]=DUEL_BLOCK_POSE[bp.value];
  lab.rev=null;lab.rag=null;animPlay(lab.pl,clip,{blend:0,queue:[]});lab.pl.from=null;lab.pl.t=f/ANIM_FPS;lab.play=false;labForm()}}
function labRev(){let S=settings,R=labR(),lib=animLib(),mi=+$('#labRevStrike').value,ci=LAB_SPECIES.indexOf($('#labRevWho').value),clip=DUEL_MOVES[mi],md=ANIM_MOVES[clip],
  X=DUEL_CTX[mi],ss=animSs(clip)||1,t0=(X?.t0||0)/ANIM_FPS,hitT=((md.s+1)/ANIM_FPS-t0)/ss,ax=-LAB_REV_GAP/2*R,cx=LAB_REV_GAP/2*R,apl=animPlayer(clip),pl=animPlayer('outward_block'),
  kind=mi===2?'leg':X?'redir':'arm';
 apl.ss=ss;apl.t=t0;pl.t=DUEL_SWEEP[0]/ANIM_FPS;pl.speed=(DUEL_SWEEP[1]-DUEL_SWEEP[0])/ANIM_FPS/Math.max(.05,hitT);lab.grab=null;
 lab.rag=null;lab.rev={t:0,ph:'strike',hitT,mi,md,R,U:R,g:8*S.duelJumpHeight*R/S.duelJumpTime**2,csp:LAB_SPECIES[ci],asp:LAB_SPECIES[(ci+1)%4],ax,az:0,cx,cz:0,
  ya:0,yc:Math.PI,apl,pl,clipMode:kind==='arm'&&$('#labRevVictim').value==='clip',rg:null,pin:null,vpl:null,yv:0,hand:null,hv:[0,0,0],done:0,info:'',kind,splat:null,
  box:labFenceOn()?kind==='redir'?{x0:-1e9,x1:cx+2*R,z0:-1e9,z1:1e9}:{x0:ax-2*R,x1:1e9,z0:-1e9,z1:1e9}:null};lab.play=true}
function labRevStep(dt){let L=lab.rev;if(!L)return;L.acc=(L.acc||0)+dt;while(lab.rev&&L.acc>=STEP){L.acc-=STEP;labRevTick(STEP)}$('#labRevInfo').textContent=lab.rev?lab.rev.info:$('#labRevInfo').textContent}
function labRoot(x,z,yaw,R){return M4.ch(M4.t(x,0,z),M4.ry(yaw),M4.s(R))}
// The counterer's catching hand in the world, and its speed.
function labRevHand(L,dt){let lib=animLib(),c=lib[L.pl.clip],a=animRetarget(animPose(L.pl),c,L.csp),h=ap3(labRoot(L.cx,L.cz,L.yc,L.R),a.hand[settings.duelRevHand==='hold'?'L':'R']);
 if(L.hand&&dt>0)L.hv=sub3(h,L.hand).map(v=>v/dt);L.hand=h;return h}
function labRevTick(dt){let L=lab.rev,S=settings,lib=animLib(),{a:fa,rel,b}=DUEL_CTR;L.t+=dt;
 if(L.ph==='strike'){animStep(L.apl,dt);animStep(L.pl,dt);if(L.t<L.hitT)return;
  if(L.kind!=='arm'){labRevS5(L);return}
  // The catch: the striker's pose becomes the ragdoll (or the victim clip starts); the counterer turns its hand to it.
  let c=lib[L.apl.clip],a=animRetarget(animPose(L.apl),c,L.asp),th=Math.PI-duelCtrOffset();L.yc=-th;animPlay(L.pl,DUEL_CTR.clip,{blend:.05});L.pl.t=fa/ANIM_FPS;L.ph='pin';
  if(L.clipMode){let v=lib[LAB_VICTIM[0]],P=animSample(v,LAB_VICTIM[1]/ANIM_FPS,false),n=aj(P,'nose'),hd=aj(P,'head');L.yv=Math.atan2(n[2]-hd[2],n[0]-hd[0]);
   L.vpl=animPlayer(LAB_VICTIM[0]);L.vpl.t=LAB_VICTIM[1]/ANIM_FPS}
  else{L.rg=ragFromPose(a,labRoot(L.ax,L.az,L.ya,L.R),L.asp,L.R);L.pin=duelPin(L.rg,DUEL_CATCH_PART[L.md.limb]??5)}
  noise(.07,.11,2200,0,'bandpass');beep(520,.05,'square',.05);return}
 if(L.kind!=='arm'){labRevS5Tick(L,dt);return}
 let f=L.pl.clip===DUEL_CTR.clip?L.pl.t*ANIM_FPS:b;
 if(L.pl.clip===DUEL_CTR.clip){L.pl.speed=f<rel?(rel-fa)/ANIM_FPS/Math.max(.05,S.duelRevToRel):(b-rel)/ANIM_FPS/Math.max(.05,S.duelRevFollow);if(f>=b-1e-3)animPlay(L.pl,'fighting_idle',{blend:.25,loop:true})}
 animStep(L.pl,dt);let h=labRevHand(L,dt);
 if(L.ph==='pin'){if(L.rg){duelPinAim(L.rg,L.pin,h,f,L.U,dt);ragStep(L.rg,dt,L.g,null)}
  else{L.vpl.speed=(LAB_VICTIM[2]-LAB_VICTIM[1])/ANIM_FPS/Math.max(.05,S.duelRevToRel);animStep(L.vpl,dt)}
  if(f>=rel){L.ph='thrown';let v=L.pin?.v||L.hv;if(!L.rg){let c=lib[LAB_VICTIM[0]];L.rg=ragFromPose(animRetarget(animPose(L.vpl),c,L.asp),labRoot(L.ax,L.az,L.yv,L.R),L.asp,L.R)}
   duelThrowLaunch(L.rg,v,L.cx,L.cz,L.U,L.g);sweep(260,980,.2,'sine',.045)}
  L.info=`${L.clipMode?'victim clip':'pinned'} · throw f${Math.round(f)}`;return}
 labLandTick(L,dt,L.clipMode?'victim clip':'pinned','counterer');if(L.done>1.2){$('#labRevInfo').textContent=L.info;lab.rev=null}}
// A thrown or knocked body until it settles (Reversal's and Grab's, src/js/animlab-ctx.js): against L.box's fence it
// may splat (the duel's speed and motion); the line says how it landed and how far from (L.cx, L.cz).
function labLandTick(L,dt,tag,who){if(L.splat){if(ragSplatStep(L.rg,L.splat,dt)){L.splat=null;L.rg.calm=0}}else{ragStep(L.rg,dt,L.g,L.box);
  if(L.box&&!L.splatted&&L.rg.wallHit&&L.rg.wallHit.v>=settings.duelSplatSpeed*L.U){L.splat=ragSplatStart(L.rg,L.rg.wallHit);L.splatted=true;noise(.09,.12,600,0,'lowpass');beep(70,.12,'square',.05)}}
 let pv=L.rg.P[0],far=(Math.hypot(pv[0]-L.cx,pv[2]-L.cz)/L.R).toFixed(2);if(!L.splat&&ragSettled(L.rg))L.done+=dt;
 L.info=`${tag}${L.splatted?' · SPLAT!':''} · ${L.done>0?`landed on its ${ragLanded(L.rg)}`:'in the air'}, ${far} R from the ${who}`}
function labRevDraw(list){let L=lab.rev,lib=animLib(),R=L.R,t=lab.last*.001,col=sp=>LAB_COLORS[LAB_SPECIES.indexOf(sp)],o=sp=>({sp,color:col(sp),R,pose:'idle',t,seed:LAB_SPECIES.indexOf(sp),sil:rgb(col(sp))});
 critter3D(list,{...o(L.csp),x:L.cx,z:L.cz,yaw:L.yc,anim:animRetarget(animPose(L.pl),lib[L.pl.clip],L.csp)});
 if(L.box)labFenceDraw(list,L.box,R);
 if(L.rg)critter3D(list,{...o(L.asp),x:0,z:0,yaw:0,anim:ragPose(L.rg,0,0,0,R),dazed:true});
 else if(L.vpl)critter3D(list,{...o(L.asp),x:L.ax,z:L.az,yaw:L.yv,anim:animRetarget(animPose(L.vpl),lib[L.vpl.clip],L.asp)});
 else critter3D(list,{...o(L.asp),x:L.ax,z:L.az,yaw:L.ya,anim:animRetarget(animPose(L.apl),lib[L.apl.clip],L.asp)})}
