// ---------- Anim Lab: S5's counters, Grab and Fence (kungfu-combat, S5) ----------
// Reversal's S5 strikes (src/js/animlab-def.js): the roundhouse is leg-caught (the counterer turns the takedown's hands
// to the kick and plays Double Leg Takedown from its catch frame at Settings › Duel's Leg-catch drive; the foot is
// pinned between both hands through duelTdAim, slammed, then thrown through S4's launch as the duel's DUEL_LEG_SLAM);
// the flying knee and the flying kick are redirected: on the hit frame the striker turns ragdoll, deflected Redirect
// angle ° at the speed its move flies in the duel (from Settings: the knee's travel over its time to land, the kick's
// drive over its arc; at least 4 R/s) × Redirect speed, popped Redirect pop R, while the counterer finishes the sweep.
// Grab plays the duel's grab on two critters 1.9 R apart: the Counterer grabs (the takedown from frame 5 at Grab
// startup speed), the next species stands in its fighting idle; on the contact frame (17) its pelvis is pinned between
// the grabber's hands; through the hold the grabber turns to Aim ° (0: straight ahead) over Grab aim turn s; the slam
// throws it as the duel's does. Fence stands a fence 2 R past where Reversal throws the body and 2 R past Grab's body (its farthest part) at the release, across the aim's main axis (and 2 R behind
// each critter Ragdoll knocks down, across the hit's main axis); a body that hits it at Wall-splat speed splats.
const LAB_GRAB_GAP=1.9;
function labCtxHTML(){return `<h3>Grab (S5)</h3><div class="lab-row"><label class="lab-sl">Aim °<input type="range" id="labGrabAim" min="-180" max="180" step="15" value="0"><output>0</output></label></div>
  <div class="lab-row"><label><input type="checkbox" id="labFence"> Fence</label><button type="button" id="labGrab">Grab</button></div><div id="labGrabInfo"></div>`}
function labCtxBind(){$('#labGrab').onclick=labGrab;$('#labGrabAim').oninput=e=>{e.target.nextElementSibling.value=e.target.value}}
function labFenceOn(){return!!$('#labFence')?.checked}
// The fence: posts and rails along each of the box's finite sides, 6 R long, about 1 R tall, as the dojo's.
function labFenceDraw(list,b,R){let H=R*1.05/1.2,wood=rgb(DUEL_WOOD),dark=rgb(DUEL_WOOD_DARK),L=6*R;
 for(let [k,v] of [['x',b.x0],['x',b.x1],['z',b.z0],['z',b.z1]]){if(Math.abs(v)>1e8)continue;for(let i=-3;i<=3;i++){let u=i*L/6,[x,z]=k==='x'?[v,u]:[u,v];P(list,SHAPE.box,M4.t(x,H/2,z),[R*.18,H,R*.18],dark)}
  for(let y of [H*.45,H*.85])P(list,SHAPE.box,M4.t(k==='x'?v:0,y,k==='x'?0:v),k==='x'?[R*.1,R*.16,L]:[L,R*.16,R*.1],wood)}}
// The middle of the counterer's (or grabber's) hands in the Lab's world.
function labHandsMid(L){let c=animLib()[L.pl.clip],a=animRetarget(animPose(L.pl),c,L.csp),M=labRoot(L.cx,L.cz,L.yc,L.R);return add3(ap3(M,a.hand.L),ap3(M,a.hand.R)).map(v=>v/2)}
// Takedown playback (the leg-catch's and the grab's): the drive from frame a, the slam at 1×, the rest as the duel's.
function labTdSpeed(L,f,a,dur){let T=DUEL_TD;L.pl.speed=f<T.drive?(T.drive-a)/ANIM_FPS/Math.max(.05,dur):f<T.lie?1:f<T.rise?2:1.5;if(f>=T.end-1e-3)animPlay(L.pl,'fighting_idle',{blend:.25,loop:true})}
function labRevS5(L){let S=settings,lib=animLib(),c=lib[L.apl.clip],a=animRetarget(animPose(L.apl),c,L.asp);L.rg=ragFromPose(a,labRoot(L.ax,L.az,L.ya,L.R),L.asp,L.R);
 noise(.07,.11,2200,0,'bandpass');beep(520,.05,'square',.05);
 if(L.kind==='leg'){L.yc=-(Math.PI-duelTdOffset());animPlay(L.pl,DUEL_TD.clip,{blend:.05});L.pl.t=DUEL_TD.grab/ANIM_FPS;L.pin={kind:'leg',...duelPin(L.rg,DUEL_CATCH_PART[L.md.limb]??7)};L.ph='pin';return}
 let v=L.mi===6?2*S.duelKneeDist/Math.max(.1,duelCtxTime(6,DUEL_CTX[6].t0,45)):S.duelFlyKickDist/Math.max(.1,duelCtxTime(8,3,20)),sp=Math.max(v,4)*L.U*S.duelRedirKeep,
  A=S.duelRedirAngle*Math.PI/180;ragLaunch(L.rg,[Math.cos(A)*sp,Math.sqrt(2*L.g*S.duelRedirUp*L.U),-Math.sin(A)*sp],S.duelRagSpin);L.ph='thrown';
 L.pl.speed=6/ANIM_FPS/Math.max(.05,S.duelRedirRecover);sweep(320,1300,.18,'sine',.05)}
function labRevS5Tick(L,dt){let S=settings,T=DUEL_TD;
 if(L.pl.clip===T.clip)labTdSpeed(L,L.pl.t*ANIM_FPS,T.grab,S.duelLegDrive);else if(L.pl.clip==='outward_block'&&L.pl.t*ANIM_FPS>=26)animPlay(L.pl,'fighting_idle',{blend:.2,loop:true});
 animStep(L.pl,dt);
 if(L.ph==='pin'){let f=L.pl.clip===T.clip?L.pl.t*ANIM_FPS:T.end;duelTdAim(L.rg,L.pin,labHandsMid(L),f,dt);ragStep(L.rg,dt,L.g,null);
  if(f>=T.rel){L.ph='thrown';L.rg.pin=null;duelThrowLaunch(L.rg,[Math.cos(L.yc)*L.U*2,0,-Math.sin(L.yc)*L.U*2],L.cx,L.cz,L.U,L.g,DUEL_LEG_SLAM);sweep(220,60,.18,'sawtooth',.05)}
  L.info=`leg-catch · slam f${Math.round(f)}`;return}
 labLandTick(L,dt,L.kind==='leg'?'leg-catch':'redirect','counterer');if(L.done>1.2){$('#labRevInfo').textContent=L.info;lab.rev=null}}

// ----- Grab -----
function labGrab(){let S=settings,R=labR(),ci=LAB_SPECIES.indexOf($('#labRevWho').value),ss=animSs(DUEL_TD.clip)||1,cx=LAB_GRAB_GAP/2*R,ax=-LAB_GRAB_GAP/2*R,pl=animPlayer(DUEL_TD.clip);
 pl.t=DUEL_CTX[9].t0/ANIM_FPS;pl.ss=ss;let vpl=animPlayer('fighting_idle');vpl.loop=true;lab.rev=null;lab.rag=null;lab.gapK=1;labLineup();
 lab.grab={t:0,ph:'reach',R,U:R,g:8*S.duelJumpHeight*R/S.duelJumpTime**2,csp:LAB_SPECIES[ci],asp:LAB_SPECIES[(ci+1)%4],cx,cz:0,ax,az:0,yc:Math.PI,
  aim:Math.PI+(+$('#labGrabAim').value)*Math.PI/180,pl,vpl,rg:null,pin:null,done:0,info:'',splat:null,box:null};lab.play=true}
function labGrabStep(dt){let L=lab.grab;if(!L)return;L.acc=(L.acc||0)+dt;while(lab.grab&&L.acc>=STEP){L.acc-=STEP;labGrabTick(STEP)}$('#labGrabInfo').textContent=lab.grab?lab.grab.info:$('#labGrabInfo').textContent}
function labGrabTick(dt){let L=lab.grab,S=settings,T=DUEL_TD,f=L.pl.clip===T.clip?L.pl.t*ANIM_FPS:T.end;L.t+=dt;
 if(L.ph!=='reach'&&L.pl.clip===T.clip)labTdSpeed(L,f,T.grab,S.duelGrabHold);animStep(L.pl,dt);if(L.vpl)animStep(L.vpl,dt);
 if(L.ph==='reach'){L.info=`grab · wind-up f${Math.round(f)}`;if(f<T.grab)return;
  let c=animLib()[L.vpl.clip],a=animRetarget(animPose(L.vpl),c,L.asp);L.rg=ragFromPose(a,labRoot(L.ax,L.az,0,L.R),L.asp,L.R);L.vpl=null;L.pin={kind:'grab',...duelPin(L.rg,0)};L.ph='hold';
  noise(.06,.08,1500,0,'bandpass');beep(330,.06,'square',.04);return}
 if(L.ph==='hold'){if(f<T.drive){let r=Math.PI/Math.max(.02,S.duelGrabTurn)*dt;L.yc+=clamp(wrapAngle(L.aim-L.yc),-r,r)}
  duelTdAim(L.rg,L.pin,labHandsMid(L),f,dt);ragStep(L.rg,dt,L.g,null);L.info=`grab · hold f${Math.round(f)}`;
  if(f>=T.rel){L.ph='thrown';L.rg.pin=null;let dir={x:Math.cos(L.yc),y:-Math.sin(L.yc)};
   let pv=L.rg.P[0],e=Math.max(0,...L.rg.P.map(q=>(q[0]-pv[0])*dir.x+(q[2]-pv[2])*dir.y));L.box=labRagBox({x:pv[0]+dir.x*e,z:pv[2]+dir.y*e},[dir.x,0,dir.y],L.R);duelSlamLaunch(L.rg,dir,duelSlamReach(L.rg,dir,S.duelGrabDist*L.U,L.U,L.box),S.duelGrabSpeed*L.U,L.g);sweep(220,60,.18,'sawtooth',.05)}return}
 labLandTick(L,dt,`grab, aim ${Math.round((L.aim-Math.PI)*180/Math.PI)}°`,'grabber');if(L.done>1.2){$('#labGrabInfo').textContent=L.info;lab.grab=null}}
function labGrabDraw(list){let L=lab.grab,lib=animLib(),R=L.R,t=lab.last*.001,col=sp=>LAB_COLORS[LAB_SPECIES.indexOf(sp)],o=sp=>({sp,color:col(sp),R,pose:'idle',t,seed:LAB_SPECIES.indexOf(sp),sil:rgb(col(sp))});
 if(L.box)labFenceDraw(list,L.box,R);critter3D(list,{...o(L.csp),x:L.cx,z:L.cz,yaw:L.yc,anim:animRetarget(animPose(L.pl),lib[L.pl.clip],L.csp)});
 if(L.rg)critter3D(list,{...o(L.asp),x:0,z:0,yaw:0,anim:ragPose(L.rg,0,0,0,R),dazed:true});
 else critter3D(list,{...o(L.asp),x:L.ax,z:L.az,yaw:0,anim:animRetarget(animPose(L.vpl),lib[L.vpl.clip],L.asp)})}
// Ragdoll's fence (S5): 2 R behind the slot along the hit's main axis.
function labRagBox(s,dir,R){if(!labFenceOn())return null;let b={x0:-1e9,x1:1e9,z0:-1e9,z1:1e9};if(Math.abs(dir[0])>=Math.abs(dir[2]))b[dir[0]<0?'x0':'x1']=s.x+Math.sign(dir[0]||1)*2*R;
 else b[dir[2]<0?'z0':'z1']=s.z+Math.sign(dir[2])*2*R;return b}
