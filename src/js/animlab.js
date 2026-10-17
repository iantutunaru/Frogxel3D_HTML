// ---------- Anim Lab (kungfu-combat) ----------
// A designer tool on its own screen (main menu's Anim Lab pill, or the page opened with #lab), in every K build: it is
// the decision tool of the branch's testing chats, not part of a match. One baked clip plays on the raw Mixamo
// skeleton (scaled uniformly, left limbs blue, right orange) and on a rat, cat, frog and penguin in a row, retargeted
// live (ANIM_TUNE). Play, pause, scrub, speed, loop; a fade to another clip and the jab → hook → roundhouse string;
// the hit sphere riding the move's limb, grey in startup, red while active, pale blue in recovery; the duel's hurt
// zones (Hurt zones, S2); the move's frames
// edited live (with the startup's playback speed: the duel's moves edit Settings › Duel's, the one copy) and copied out
// as an ANIM_MOVES line; Ragdoll (S3) knocks the critters down and gets them up (labRag); Reversal and Block pose (S4,
// src/js/animlab-def.js); S5's leg-catch and air redirect, Grab and Fence (src/js/animlab-ctx.js); the flying knee's
// sphere rides the knee. The root channel shows as dots on the floor, and with Root motion
// the figures travel along it. Rendered on the shared offscreen context (UG) into the Lab's own canvas.
const LAB_SPECIES=['rat','cat','frog','penguin'],LAB_COLORS=['#ff5c7c','#3fa7ff','#4cc95a','#ffb02e'],LAB_GAP=3.8,LAB_FOV=30*Math.PI/180,
 LAB_STRING=['left_jab','right_hook','roundhouse_kick','fighting_idle'],LAB_SPEEDS=[.1,.25,.5,1],
 LAB_CAMS={side:[0,.14],front:[Math.PI/2,.14],play:[0,38*Math.PI/180],top:[0,1.45]},
 LAB_BONES=[['hips','chest'],['chest','neck'],['neck','head'],['neck','shL'],['shL','elL'],['elL','haL'],['neck','shR'],['shR','elR'],['elR','haR'],
  ['hips','upL'],['upL','knL'],['knL','ftL'],['hips','upR'],['upR','knR'],['knR','ftR'],['head','nose']],
 LAB_SLIDERS=[['hs','Spread R/cm',.008,.03,.001],['ls','Stance spread R/cm',0,.03,.001],['arm','Arm reach',.3,1.6,.02],['leg','Leg reach',.15,1.6,.01],
  ['lean','Body lean ×',0,1,.05],['twist','Twist cap °',0,180,5],['head','Head ×',0,1,.05],['neck','Neck cap °',0,120,5],['blend','Fade s',0,.4,.01]];
const lab={open:false,built:false,pl:null,play:true,cam:'side',yaw:0,pitch:.14,zoom:1,focus:-1,axis:[1,0,0],face:0,root:false,hurt:true,skel:true,last:0,raf:0,drag:null,slots:[],vp:null,gapK:1};
function labR(){return PLAYER_R*PLAYER_VISUAL_SCALE*settings.critterScale}
function labMove(name=lab.pl?.clip){return ANIM_MOVES[name]??=animGuess(name)}
function labFrameNo(){let c=animLib()[lab.pl.clip],f=Math.round(lab.pl.t*ANIM_FPS),n=c.frames-1;return animLoops(lab.pl,c)&&n>0?((f%n)+n)%n:clamp(f,0,n)}
// 's' startup, 'a' active, 'r' recovery, or '' outside the move.
function labPhase(mv,f){return!mv?'':f<mv.s?'s':f<mv.s+mv.a?'a':f<mv.s+mv.a+mv.r?'r':''}
function labBuild(){if(lab.built)return;lab.built=true;let lib=animLib(),names=Object.keys(lib),opt=n=>{let c=lib[n];return`<option value="${n}">${n} · ${c.frames}f${c.loop?' · loop':''}${c.travel?' · travels':''}</option>`};
 document.body.insertAdjacentHTML('beforeend',`<section id="animLab" class="screen lab"><div class="lab-view"><canvas id="labView"></canvas>
  <div class="lab-cams" id="labCams">${Object.keys(LAB_CAMS).map(k=>`<button type="button" data-cam="${k}">${k[0].toUpperCase()+k.slice(1)}</button>`).join('')}<button type="button" data-cam="all">All</button></div>
  <div class="lab-phase" id="labPhaseTag"></div><div class="lab-hint">Drag: orbit · wheel: zoom · click a figure: focus · Space: play/pause · ←/→: frame · Esc: back</div></div>
  <aside class="lab-panel"><h2>Anim Lab <small>${BUILD.id} v${BUILD.version}</small></h2>
  <div class="lab-row"><select id="labClip">${names.map(opt).join('')}</select></div>
  <div class="lab-row"><button type="button" id="labPlay">Pause</button><button type="button" id="labRestart">Restart</button><input id="labScrub" type="range" min="0" step="1"><output id="labFrame"></output></div>
  <div class="lab-row"><span class="seg" id="labSpeed">${LAB_SPEEDS.map(v=>`<button type="button" data-v="${v}">×${v}</button>`).join('')}</span><label><input type="checkbox" id="labLoop" checked> Loop</label></div>
  <h3>Blend</h3><div class="lab-row"><select id="labTo">${names.map(opt).join('')}</select><button type="button" id="labBlend">Fade to</button></div>
  <button type="button" id="labString">Play string: jab → hook → roundhouse → idle</button>
  <h3>Retarget</h3><div class="lab-row seg" id="labMode"><button type="button" data-m="zone">Landmark</button><button type="button" data-m="limb">Limb reach</button></div>
  ${LAB_SLIDERS.map(([k,n,a,b,s])=>`<label class="lab-sl">${n}<input type="range" data-k="${k}" min="${a}" max="${b}" step="${s}"><output></output></label>`).join('')}
  <label class="lab-sl">Facing °<input type="range" id="labFace" min="-180" max="180" step="15"><output></output></label>
  <div class="lab-chk"><label><input type="checkbox" id="labStraight"> Straight limbs</label><label><input type="checkbox" id="labSkel" checked> Skeleton</label><label><input type="checkbox" id="labRoot"> Root motion</label><label><input type="checkbox" id="labHurt" checked> Hurt zones</label></div>
  <button type="button" id="labCopyTune">Copy retarget tuning</button>
  <h3>Frame data (30 fps)</h3><div class="lab-fd"><label>Startup<input type="number" min="0" data-f="s"></label><label>Active<input type="number" min="0" data-f="a"></label><label>Recovery<input type="number" min="0" data-f="r"></label>
  <label>Limb<select data-f="limb">${['haL','haR','ftL','ftR','knL','knR'].map(l=>`<option>${l}</option>`).join('')}</select></label><label>Radius<input type="number" min=".05" max="1" step=".02" data-f="rad"></label>
  <label>Startup ×<input type="number" min=".25" max="4" step=".25" data-f="ss"></label></div>
  <div class="lab-row"><button type="button" id="labCopy">Copy</button><button type="button" id="labGuess">Guess</button></div>
  <div id="labInfo"></div>
  <h3>Ragdoll</h3><label class="lab-sl">Launch ×<input type="range" id="labRagL" min=".2" max="3" step=".05" value="1"><output>1</output></label>
  <label class="lab-sl">Hit from °<input type="range" id="labRagDir" min="-180" max="180" step="15" value="0"><output>0</output></label>
  <div class="lab-row"><label>Then <select id="labRagThen"><option value="stay">stay down</option><option value="place">get up</option><option value="roll">roll away</option><option value="kick">get-up kick</option></select></label><button type="button" id="labRag">Ragdoll</button></div>
  <div id="labRagInfo"></div>${labDefHTML()}${labCtxHTML()}<button type="button" id="labBack">Back</button></aside></section>`);
 let set=n=>{let loop=$('#labLoop').checked;animPlay(lab.pl,n,{blend:0,queue:[]});lab.pl.from=null;lab.pl.loop=loop;labForm()};
 $('#labClip').onchange=e=>set(e.target.value);$('#labPlay').onclick=()=>{lab.play=!lab.play};$('#labRestart').onclick=()=>{lab.pl.t=0;lab.pl.from=null;lab.play=true};
 $('#labScrub').oninput=e=>{lab.play=false;lab.pl.from=null;lab.pl.t=+e.target.value/ANIM_FPS};$('#labLoop').onchange=e=>{lab.pl.loop=e.target.checked};
 $('#labSpeed').onclick=e=>{let b=e.target.closest('[data-v]');if(b)lab.pl.speed=+b.dataset.v};
 $('#labBlend').onclick=()=>{let n=$('#labTo').value;animPlay(lab.pl,n,{queue:[]});lab.pl.loop=$('#labLoop').checked;lab.play=true;$('#labClip').value=n;labForm()};
 $('#labString').onclick=()=>{$('#labLoop').checked=false;animPlay(lab.pl,LAB_STRING[0],{queue:LAB_STRING.slice(1)});lab.pl.loop=null;lab.play=true};
 $('#labMode').onclick=e=>{let b=e.target.closest('[data-m]');if(b)ANIM_TUNE.mode=b.dataset.m};
 for(let i of $$('#animLab [data-k]'))i.oninput=()=>{ANIM_TUNE[i.dataset.k]=+i.value};$('#labFace').oninput=e=>{lab.face=+e.target.value};
 $('#labStraight').onchange=e=>{ANIM_TUNE.straight=e.target.checked};$('#labSkel').onchange=e=>{lab.skel=e.target.checked;labLineup()};$('#labRoot').onchange=e=>{lab.root=e.target.checked};$('#labHurt').onchange=e=>{lab.hurt=e.target.checked};
 for(let i of $$('#animLab [data-f]'))i.oninput=()=>{let mv=labMove(),k=i.dataset.f,v=Math.max(0,+i.value||0),key=ANIM_SS_KEY[lab.pl.clip];if(k==='ss'&&key)settings[key]=v;else mv[k]=k==='limb'?i.value:v};
 for(let id of ['labRagL','labRagDir'])$('#'+id).oninput=e=>{e.target.nextElementSibling.value=e.target.value};$('#labRag').onclick=labRag;labDefBind();labCtxBind();
 $('#labGuess').onclick=()=>{ANIM_MOVES[lab.pl.clip]=animGuess(lab.pl.clip);labForm()};
 $('#labCopy').onclick=()=>{let m=labMove();labClip(`${lab.pl.clip}:{s:${m.s},a:${m.a},r:${m.r},limb:'${m.limb}',rad:${m.rad},ss:${animSs(lab.pl.clip)||1}},`,'Frame data copied')};
 $('#labCopyTune').onclick=()=>labClip(JSON.stringify(ANIM_TUNE),'Retarget tuning copied');
 $('#labCams').onclick=e=>{let b=e.target.closest('[data-cam]');if(b)labCam(b.dataset.cam)};$('#labBack').onclick=labClose;
 let cv=$('#labView');cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);lab.drag={x:e.clientX,y:e.clientY,moved:0}};
 cv.onpointermove=e=>{let d=lab.drag;if(!d)return;let dx=e.clientX-d.x,dy=e.clientY-d.y;d.x=e.clientX;d.y=e.clientY;d.moved+=Math.abs(dx)+Math.abs(dy);lab.yaw-=dx*.01;lab.pitch=clamp(lab.pitch+dy*.01,-.3,1.5)};
 cv.onpointerup=e=>{let d=lab.drag;lab.drag=null;if(d&&d.moved<5)labPick(e)};cv.onwheel=e=>{e.preventDefault();lab.zoom=clamp(lab.zoom*Math.pow(1.1,Math.sign(e.deltaY)),.25,4)};
 window.addEventListener('keydown',e=>{if(!lab.open)return;if(isFormField(e.target)&&e.code!=='Escape')return;e.stopImmediatePropagation();
  if(e.code==='Escape'){e.preventDefault();labClose()}else if(e.code==='Space'){e.preventDefault();lab.play=!lab.play}
  else if(e.code==='ArrowLeft'||e.code==='ArrowRight'){e.preventDefault();lab.play=false;lab.pl.from=null;let c=animLib()[lab.pl.clip];lab.pl.t=clamp((labFrameNo()+(e.code==='ArrowLeft'?-1:1))/ANIM_FPS,0,c.dur)}},true)}
async function labClip(s,msg){try{await navigator.clipboard.writeText(s);toast(msg)}catch{prompt('Copy',s)}}
// The figures stand in a row along the camera's right as the preset set it: the skeleton first, then the four critters,
// LAB_GAP R apart (× gapK: Ragdoll spreads them, so a body knocked back never lands in the next slot).
// The camera sits at (sin yaw, cos yaw) round its target: yaw 0 looks from +z, so the figures face screen right.
function labLineup(){let c=Math.cos(lab.yaw),s=Math.sin(lab.yaw),ax=[c,0,-s],n=lab.skel?5:4;lab.axis=ax;
 lab.slots=Array.from({length:n},(_,i)=>{let k=(i-(n-1)/2)*LAB_GAP*lab.gapK*labR();return{sp:lab.skel?(i?LAB_SPECIES[i-1]:null):LAB_SPECIES[i],x:ax[0]*k,z:ax[2]*k}})}
function labCam(k){if(k!=='all'){[lab.yaw,lab.pitch]=LAB_CAMS[k];lab.cam=k;labLineup()}lab.focus=-1;lab.zoom=1;for(let b of $$('#labCams button'))b.classList.toggle('on',b.dataset.cam===lab.cam)}
function labPick(e){let cv=$('#labView'),b=cv.getBoundingClientRect(),best=-1,bd=120;lab.slots.forEach((s,i)=>{let q=labProject(s.x,labR()*1.2,s.z);if(!q)return;
 let d=Math.hypot(q.x-(e.clientX-b.left),q.y-(e.clientY-b.top));if(d<bd){bd=d;best=i}});lab.focus=best===lab.focus?-1:best;lab.zoom=1}
function labProject(x,y,z){if(!lab.vp)return null;let cv=$('#labView'),q=M4.ap(lab.vp,x,y,z);if(q[3]<=0)return null;return{x:(q[0]/q[3]*.5+.5)*cv.clientWidth,y:(.5-q[1]/q[3]*.5)*cv.clientHeight}}
function labForm(){let mv=labMove(),c=animLib()[lab.pl.clip];for(let i of $$('#animLab [data-f]'))i.value=i.dataset.f==='ss'?animSs(lab.pl.clip)||1:mv[i.dataset.f];$('#labScrub').max=c.frames-1;
 for(let i of $$('#animLab [data-k]')){i.value=ANIM_TUNE[i.dataset.k];i.nextElementSibling.value=ANIM_TUNE[i.dataset.k]}}
function labSyncUI(){let c=animLib()[lab.pl.clip],f=labFrameNo(),mv=labMove(),ph=labPhase(mv,f),tr=animRoot(c,c.dur);
 if($('#labClip').value!==lab.pl.clip){$('#labClip').value=lab.pl.clip;labForm()}
 $('#labScrub').value=f;$('#labFrame').value=`${f} / ${c.frames-1}`;$('#labPlay').textContent=lab.play?'Pause':'Play';
 for(let b of $$('#labSpeed button'))b.classList.toggle('on',+b.dataset.v===lab.pl.speed);for(let b of $$('#labMode button'))b.classList.toggle('on',b.dataset.m===ANIM_TUNE.mode);
 for(let i of $$('#animLab [data-k]'))i.nextElementSibling.value=ANIM_TUNE[i.dataset.k];$('#labFace').nextElementSibling.value=lab.face;
 let tag=$('#labPhaseTag');tag.className='lab-phase '+ph;tag.textContent=`${lab.pl.clip} · f${f} · ${ph==='s'?'startup':ph==='a'?'ACTIVE':ph==='r'?'recovery':'—'}`;
 $('#labInfo').textContent=`${c.dur.toFixed(2)} s · move ${mv.s}+${mv.a}+${mv.r} = ${mv.s+mv.a+mv.r} of ${c.frames} frames · startup plays in ${(mv.s/(animSs(lab.pl.clip)||1)).toFixed(1)}f (×${animSs(lab.pl.clip)||1}) · root travel ${Math.round(Math.hypot(...tr))} cm`+
  ` (${(Math.hypot(...tr)*ANIM_TUNE.hs).toFixed(1)} R)${c.travel?', taken out of the pose':''}`}
function labOpen(){labBuild();lab.open=true;if(!lab.pl){lab.pl=animPlayer('left_jab');lab.pl.loop=true}show('animLab');labCam(lab.cam);labForm();
 $('#labFace').value=lab.face;$('#labStraight').checked=ANIM_TUNE.straight;cancelAnimationFrame(lab.raf);lab.last=0;lab.raf=requestAnimationFrame(labFrame)}
function labClose(){lab.open=false;cancelAnimationFrame(lab.raf);goMainMenu()}
function labFrame(now){if(!lab.open)return;lab.raf=requestAnimationFrame(labFrame);let dt=Math.min(.1,(now-(lab.last||now))/1000);lab.last=now;
 if(lab.play){animStep(lab.pl,dt);if(lab.rag)labRagStep(dt);if(lab.rev)labRevStep(dt);if(lab.grab)labGrabStep(dt)}labSyncUI();labDraw()}
function labDraw(){let cv=$('#labView'),d=renderDpr(),w=Math.max(1,Math.round(cv.clientWidth*d)),h=Math.max(1,Math.round(cv.clientHeight*d));if(w<4||h<4||w>4096||h>4096)return;
 if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
 let R=labR(),lib=animLib(),c=lib[lab.pl.clip],HP=animPose(lab.pl),mv=labMove(),ph=labPhase(mv,labFrameNo()),yaw=lab.face*Math.PI/180,cy=Math.cos(yaw),sy=Math.sin(yaw),
  wor=(fx,fz)=>[cy*fx+sy*fz,-sy*fx+cy*fz],tr=lab.root?animRoot(c,lab.pl.t):[0,0],asp=w/h,fs=lab.rev||lab.grab?null:lab.slots[lab.focus],half=lab.rev||lab.grab?3.2*R:fs?3*R:(lab.slots.length*LAB_GAP*lab.gapK/2+1.2)*R,
  T=fs?[fs.x,1.3*R,fs.z]:[0,1.3*R,0],dist=half/(Math.tan(LAB_FOV/2)*Math.min(asp,1.6))*lab.zoom,eye=[T[0]+dist*Math.cos(lab.pitch)*Math.sin(lab.yaw),T[1]+dist*Math.sin(lab.pitch),T[2]+dist*Math.cos(lab.pitch)*Math.cos(lab.yaw)];
 lab.vp=M4.mul(M4.persp(LAB_FOV,asp,dist*.05,dist*6),M4.look(eye,T,[0,1,0]));
 let list=[],sph=(M,p,r,col)=>labSphere(list,M,p,r,col),hitCol=ph==='s'?[.55,.58,.64,.35]:ph==='a'?[1,.2,.25,.55]:ph==='r'?[.55,.72,1,.25]:null,limb=mv?.limb||'haL';
 useGL(UG);P(list,SHAPE.box,M4.t(T[0],-R*.5,T[2]),[R*80,R,R*80],rgb('#e8e1d2'),{ow:0,cast:false});
 if(lab.rev)labRevDraw(list);if(lab.grab)labGrabDraw(list);for(let [i,s] of (lab.rev||lab.grab?[]:lab.slots).entries()){let k=s.sp?ANIM_TUNE.hs:2.75/c.rest[3],o=wor(tr[0]*k*R,tr[1]*k*R),x=s.x+o[0],z=s.z+o[1],Mr=M4.ch(M4.t(x,0,z),M4.ry(yaw),M4.s(R));
  if(c.travel||lab.root)for(let f=0;f<c.frames;f+=3){let q=animRoot(c,f/ANIM_FPS),p=wor(q[0]*k*R,q[1]*k*R);P(list,SHAPE.dot,M4.t(s.x+p[0],.4,s.z+p[1]),[R*.06,.8,R*.06],rgb('#7d6b5a'),{ow:0,cast:false})}
  if(!s.sp){let J=n=>aj(HP,n).map(v=>v*k);for(let [a,b] of LAB_BONES){let g=seg(J(a),J(b)),side=rgb(b.endsWith('L')?'#3f7fe0':b.endsWith('R')?'#ff8a3d':'#3b3f4a');
    P(list,SHAPE.sphere,M4.mul(Mr,g.m),[.045,g.l/2,.045],side,{ow:0})}
   let hd=J('head');P(list,SHAPE.ball,M4.mul(Mr,M4.t(hd[0],hd[1]+.18,hd[2])),[.2,.24,.2],rgb('#3b3f4a'),{ow:0});
   if(hitCol)sph(Mr,J(limb),mv.rad*.7,hitCol);continue}
  if(lab.rag?.slots[i]){labRagDraw(list,lab.rag.slots[i],R,i);continue}
  let a=animRetarget(HP,c,s.sp);critter3D(list,{sp:s.sp,color:LAB_COLORS[LAB_SPECIES.indexOf(s.sp)],x,z,yaw,R,pose:'idle',t:lab.last*.001,anim:a,seed:i,sil:rgb(LAB_COLORS[LAB_SPECIES.indexOf(s.sp)])});
  if(hitCol)sph(Mr,limb[0]==='h'?a.hand[limb[2]]:limb[0]==='k'?a.leg[limb[2]].k:a.foot[limb[2]],mv.rad,hitCol);if(lab.hurt)labHurt(list,Mr,a,s.sp)}
 let img=smallRender(w,h,list,{vp:lab.vp,eye}),x2=cv.getContext('2d');x2.setTransform(1,0,0,1,0,0);x2.clearRect(0,0,w,h);x2.drawImage(img,0,0,w,h,0,0,w,h);
 x2.setTransform(d,0,0,d,0,0);x2.font='800 13px system-ui';x2.textAlign='center';x2.fillStyle='#2b3442';
 for(let s of lab.rev||lab.grab?[]:lab.slots){let q=labProject(s.x,-.2*R,s.z);if(q)x2.fillText(s.sp||'Mixamo',q.x,q.y+16)}}
// The duel's hurt zones (DUEL_HURT, as duelShape tests them), see-through green: the head sphere, the torso from hips
// to shoulders and each leg's thigh and shin, the capsules drawn as stretched spheres.
function labHurt(list,M,a,sp){let X=animBody(a),[HY]=crHeadY(sp),col=[.2,.85,.45,.18],cap=(p,q,r)=>{let g=seg(p,q);P(list,SHAPE.sphere,M4.mul(M,g.m),[r,g.l/2+r,r],col,{pass:'t',ow:0,cast:false})};
 labSphere(list,M,ap3(X,[0,HY,0]),DUEL_HURT.head,col);cap(ap3(X,[0,CR_HIP[1],0]),ap3(X,[0,1.02,0]),DUEL_HURT.torso);
 for(let k of ['L','R']){let g=a.leg[k];cap(g.hip,g.k,DUEL_HURT.legs);cap(g.k,g.f,DUEL_HURT.legs)}}
// A see-through hit sphere at figure point p (radius r, figure units) under the root frame M.
function labSphere(list,M,p,r,col){P(list,SHAPE.sphere,M4.mul(M,M4.t(p[0],p[1],p[2])),[r,r,r],col,{pass:'t',ow:0,cast:false})}
// ----- Ragdoll (S3) -----
// Ragdoll knocks every critter down from the frame it shows: launched as a roundhouse would (its knockback, × Launch ×),
// hit from Hit from ° (0: the front, so it lands on its back), through the duel's ragdoll and its Settings › Duel ›
// Knockdown tuning, on an open floor. Once all have settled and Min down has passed, Then gets each up as the duel
// would (the clip by how it landed, faded from the ragdoll), each on its own clip player; then the row stands again.
function labRag(){lab.rev=null;lab.grab=null;lab.gapK=2.2;labLineup();let R=labR(),lib=animLib(),c=lib[lab.pl.clip],HP=animPose(lab.pl),yaw=lab.face*Math.PI/180,U=R,J={g:8*settings.duelJumpHeight*U/settings.duelJumpTime**2},
  h=Math.PI+(+$('#labRagDir').value)*Math.PI/180+yaw,dir=[Math.cos(h),0,-Math.sin(h)],hs=Math.max(settings.duelKnockKick,1.5)*U/.4*settings.duelRagLaunch*(+$('#labRagL').value);
 lab.rag={t:0,g:J.g,then:$('#labRagThen').value,dir,slots:lab.slots.map(s=>{if(!s.sp)return null;let a=animRetarget(HP,c,s.sp),rg=ragFromPose(a,M4.ch(M4.t(s.x,0,s.z),M4.ry(yaw),M4.s(R)),s.sp,R);
  ragLaunch(rg,[dir[0]*hs,Math.sqrt(2*J.g*settings.duelRagUp*U),dir[2]*hs],settings.duelRagSpin);return{sp:s.sp,rg,gu:null,setT:-1,box:labRagBox(s,dir,R),splat:null}})};lab.play=true}
// The ragdolls step at the sim's fixed STEP (Verlet needs an even step), as many as the frame's time holds.
function labRagStep(dt){let L=lab.rag;if(!L)return;L.acc=(L.acc||0)+dt;while(lab.rag&&L.acc>=STEP){L.acc-=STEP;labRagTick(STEP)}
 $('#labRagInfo').textContent=lab.rag?L.slots.filter(Boolean).map(s=>`${s.sp}: ${s.setT<0?'tumbling':ragLanded(s.rg)==='back'?'landed on back':'landed on front'}`).join(' · '):''}
function labRagTick(dt){let L=lab.rag,S=settings,R=labR(),live=L.slots.filter(Boolean);L.t+=dt;
 for(let s of live){if(s.gu){let g=s.gu,G=DUEL_GETUP[g.k];g.t+=dt;animStep(s.pl,dt);if(g.k==='roll'){let k=duelRollK(G.clip,clamp(g.t/g.dur,0,1),[G.a,G.b]),d=(k-g.rk)*S.duelGetRollDist*R;g.rk=k;s.x+=g.d[0]*d;s.z+=g.d[1]*d}continue}
  if(s.splat){if(ragSplatStep(s.rg,s.splat,dt)){s.splat=null;s.rg.calm=0}continue}ragStep(s.rg,dt,L.g,s.box);
  if(s.box&&!s.splatted&&s.rg.wallHit&&s.rg.wallHit.v>=S.duelSplatSpeed*R){s.splat=ragSplatStart(s.rg,s.rg.wallHit);s.splatted=true;continue}
  if(s.setT<0&&ragSettled(s.rg))s.setT=0;if(s.setT>=0)s.setT+=dt}
 if(L.then!=='stay'&&live.every(s=>s.setT>=S.duelDownMin&&!s.gu))for(let s of live){let fr=ragFrame(s.rg),k=L.then==='place'?ragLanded(s.rg):L.then,G=DUEL_GETUP[k],
   hd=nrm3([fr.up[0],0,fr.up[2]]),f=k==='roll'?[L.dir[0],L.dir[2]]:[hd[0]*G.face,hd[2]*G.face],pv=s.rg.P[0];
  Object.assign(s,{x:pv[0],z:pv[2],yaw:Math.atan2(-f[1],f[0]),pl:animPlayer(G.clip)});s.pl.t=G.a/ANIM_FPS;s.pl.speed=(G.b-G.a)/ANIM_FPS/Math.max(.1,S[G.set]);s.pl.ss=1;
  s.gu={k,t:0,dur:Math.max(.1,S[G.set]),rk:0,d:f,from:ragPose(s.rg,s.x,s.z,s.yaw,R)}}
 if(live.length&&live.every(s=>s.gu&&s.gu.t>=s.gu.dur+.3)){lab.rag=null;lab.gapK=1;labLineup()}}
function labRagDraw(list,s,R,i){let o={sp:s.sp,color:LAB_COLORS[LAB_SPECIES.indexOf(s.sp)],R,pose:'idle',t:lab.last*.001,seed:i,sil:rgb(LAB_COLORS[LAB_SPECIES.indexOf(s.sp)])};
 if(s.box)labFenceDraw(list,s.box,R);if(!s.gu){critter3D(list,{...o,x:0,z:0,yaw:0,anim:ragPose(s.rg,0,0,0,R),dazed:true});return}
 let lib=animLib(),c=lib[s.pl.clip],a=animRetarget(animPose(s.pl),c,s.sp),k=clamp(s.gu.t/DUEL_GETUP_MIX,0,1);
 critter3D(list,{...o,x:s.x,z:s.z,yaw:s.yaw,anim:animMix(s.gu.from,a,k*k*(3-2*k))})}
