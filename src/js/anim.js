// ---------- Baked clips (kungfu-combat) ----------
// Mixamo clips baked by tools/bake-anims.mjs into src/js/anim-data-N.js (ANIM_RAW): per frame, ANIM_J's joints in cm in
// the critter's axes (+x forward, +y up, +z the right side), at 30 fps, root motion taken out (its ground travel kept
// as the root channel). animLib() decodes them once. A player (animPlayer) plays one clip, cross-fading from the last
// (every joint lerped), and can queue the next ones. animRetarget turns a sampled human pose into a critter pose that
// critter3D draws (o.anim): body offset and turn, head turn and nod, elbows and hands, hips, knees and feet. nose is a
// point 10 cm along the head bone's forward axis: the head's turn, which joint positions alone do not carry.
const ANIM_RAW=[],ANIM_J=['hips','chest','neck','head','shL','elL','haL','shR','elR','haR','upL','knL','ftL','upR','knR','ftR','nose'],AJ=Object.fromEntries(ANIM_J.map((n,i)=>[n,i])),
 ANIM_FPS=30,ANIM_NJ=ANIM_J.length;
// Retarget tuning, live in the Anim Lab. mode 'zone' maps the hands and feet through the body landmarks (ground, hips,
// shoulders, head centre, head top) onto the critter's, so a head-high jab lands at the critter's face, and spreads
// horizontal distance by hs (R per cm); a planted foot spreads by ls instead (stance, R per cm), blending to hs as it
// lifts. Elbows and knees then sit by two-bone IK at the chibi's own limb lengths (arm, leg in R, two equal segments),
// bending the way the human's do, and stretch only when the hand or foot is out of reach. 'limb' keeps each limb's
// direction at that fixed reach, the chibi's true proportions. lean scales the torso's lean and roll: a chibi's big
// head tips it over where a human leans (limbs keep their place either way). The body faces where the hips face, a
// full turn allowed (a roundhouse spins); twist caps the chest's turn against the hips (degrees). head scales the
// head's nod and tilt against the chest; neck caps the head's turn against the body (degrees). straight draws
// one-segment limbs (no elbows or knees), as the rig did before; blend is the default cross-fade (s). A caller may add
// stride (R per cm) and strideW (0–1): the feet's forward spread then leans that far toward stride, planted or lifted,
// and lift (×) raises each foot's height over its rest that much more (capped under the hips), as far as strideW: the
// duel's walk clips (src/js/duel-anim.js), whose human-sized steps would barely leave a chibi's floor.
const ANIM_TUNE={mode:'zone',hs:.018,ls:.004,arm:.62,leg:.28,lean:.5,twist:60,head:.5,neck:70,straight:false,blend:.12};
// Critter landmarks in figure units: the hips' joint height, the shoulders' and the head's centre and radius (the
// toad's head sinks .3). The foot rests at CR_FOOT_Y.
const CR_HIP=[.04,.3,.27],CR_FOOT_Y=.1;
function crShoulder(sp,s){return[.02,1.02,s*(sp==='penguin'?.58:sp==='frog'?.62:.42)]}
function crHeadY(sp){return sp==='frog'?[1.54,.62]:[1.95,.8]}
let animClips=null;
function animLib(){if(animClips)return animClips;animClips={};
 for(let c of ANIM_RAW){let b=Uint8Array.from(atob(c.d),ch=>ch.charCodeAt(0)),q=c.q,st=ANIM_NJ*3+2,pose=new Float32Array(c.f*ANIM_NJ*3),root=new Float32Array(c.f*2);
  for(let f=0;f<c.f;f++){for(let j=0;j<ANIM_NJ*3;j++){let k=j%3;pose[f*ANIM_NJ*3+j]=q[k]+b[f*st+j]*q[3+k]}for(let k=0;k<2;k++)root[f*2+k]=q[6+k]+b[f*st+ANIM_NJ*3+k]*q[8+k]}
  animSmoothHead(pose,c.f,!!c.loop);animClips[c.n]={name:c.n,frames:c.f,dur:(c.f-1)/ANIM_FPS,loop:!!c.loop,travel:!!c.travel,rest:c.rest,pose,root}}
 let idle=animClips.fighting_idle,st=ANIM_NJ*3,ref=[0,0];
 if(idle){for(let f=0;f<idle.frames;f++){let h=animHead(idle.pose.subarray(f*st,(f+1)*st));ref[0]+=h.nod;ref[1]+=h.tilt}animHeadRef=ref.map(v=>v/idle.frames)}
 return animClips}
// Smooths the head's track (head from the neck, nose from the head) over five frames, weights 1 2 3 2 1: the baked
// head jitters a little, and the chibi's big head magnifies it.
function animSmoothHead(P,n,loop){const W=[1,2,3,2,1],st=ANIM_NJ*3,src=Float32Array.from(P),at=(f,j,k)=>src[f*st+AJ[j]*3+k],
  fr=f=>loop&&n>1?((f%(n-1))+(n-1))%(n-1):clamp(f,0,n-1);
 for(let f=0;f<n;f++)for(let [j,base] of [['head','neck'],['nose','head']])for(let k=0;k<3;k++){let s=0;
  for(let i=-2;i<=2;i++){let q=fr(f+i);s+=W[i+2]*(at(q,j,k)-at(q,base,k))}P[f*st+AJ[j]*3+k]=P[f*st+AJ[base]*3+k]+s/9}}
// The head against the chest: the chest's frame (up from the hips to the neck, right along the shoulders), the
// head's turn in it (from the nose; radians, + as M4.ry turns), then its nod (+ forward) and tilt (+ toward the
// right) in the head's turned frame. animHeadRef: the fighting idle's average nod and tilt, the rest every clip's head
// is measured from.
let animHeadRef=[0,0];
function animHead(P){let up=nrm3(sub3(aj(P,'neck'),aj(P,'hips'))),r0=sub3(aj(P,'shR'),aj(P,'shL')),right=nrm3(sub3(r0,up.map(v=>v*dot3(r0,up)))),fwd=cross3(up,right),
  hf=sub3(aj(P,'nose'),aj(P,'head')),hp=sub3(hf,up.map(v=>v*dot3(hf,up))),fH=Math.hypot(...hp)>1e-3?nrm3(hp):fwd,rH=cross3(fH,up),
  hn=nrm3(sub3(aj(P,'head'),aj(P,'neck'))),hy=dot3(hn,up);
 return{yaw:Math.atan2(-dot3(fH,right),dot3(fH,fwd)),nod:Math.atan2(dot3(hn,fH),hy),tilt:Math.atan2(dot3(hn,rH),hy)}}
// A clip's joints at time t (s) into out (cm), lerped between frames; looping clips wrap, others hold their ends.
function animSample(c,t,loop,out=new Float32Array(ANIM_NJ*3)){let n=c.frames,u=t*ANIM_FPS;u=loop&&n>1?((u%(n-1))+(n-1))%(n-1):clamp(u,0,n-1);
 let f=Math.min(n-2,Math.floor(u)),k=n>1?u-f:0,P=c.pose,a=Math.max(0,f)*ANIM_NJ*3,b=a+(n>1?ANIM_NJ*3:0);for(let j=0;j<ANIM_NJ*3;j++)out[j]=P[a+j]+(P[b+j]-P[a+j])*k;return out}
// The root channel's ground travel (cm, [forward, right]) at time t.
function animRoot(c,t){let u=clamp(t*ANIM_FPS,0,c.frames-1),f=Math.min(c.frames-2,Math.floor(u)),k=u-f,R=c.root;if(c.frames<2)return[0,0];return[R[f*2]+(R[f*2+2]-R[f*2])*k,R[f*2+1]+(R[f*2+3]-R[f*2+1])*k]}
// A player: clip, time, speed, loop (null: the clip's own), a queue of clips to play next, and the clip it fades from.
function animPlayer(name){return{clip:name,t:0,speed:1,loop:null,queue:[],from:null,fade:0,fadeDur:0}}
function animLoops(pl,c){return pl.loop??c.loop}
function animPlay(pl,name,o={}){let lib=animLib();if(!lib[name])return;if(pl.clip&&lib[pl.clip])pl.from={clip:pl.clip,t:pl.t,loop:animLoops(pl,lib[pl.clip])};pl.clip=name;pl.t=0;
 pl.fade=0;pl.fadeDur=o.blend??ANIM_TUNE.blend;pl.loop=o.loop??null;if(o.queue)pl.queue=o.queue.slice()}
// Advances by dt; a queued clip starts one fade before the current one ends, so the fade finishes on its last frame.
// A move's startup plays at its startup speed (the player's own ss when set, else animSs); the rest of the clip at 1.
function animStep(pl,dt){let lib=animLib(),c=lib[pl.clip];if(!c)return;let mv=ANIM_MOVES[pl.clip],ss=pl.ss??animSs(pl.clip),r=dt*pl.speed,d=r*(ss&&mv&&pl.t*ANIM_FPS<mv.s?ss:1);
 pl.t+=d;if(pl.from)pl.from.t+=r;pl.fade+=Math.abs(r);
 if(pl.from&&pl.fade>=pl.fadeDur)pl.from=null;
 if(!animLoops(pl,c)&&pl.queue.length&&pl.t>=c.dur-ANIM_TUNE.blend)animPlay(pl,pl.queue.shift());
 else if(!animLoops(pl,c))pl.t=clamp(pl.t,0,c.dur)}
const animTmp=new Float32Array(ANIM_NJ*3);
// The player's current human pose (cm), faded from the previous clip with a smoothstep.
function animPose(pl,out=new Float32Array(ANIM_NJ*3)){let lib=animLib(),c=lib[pl.clip];if(!c)return null;animSample(c,pl.t,animLoops(pl,c),out);
 let f=pl.from&&lib[pl.from.clip];if(f&&pl.fadeDur>0){let k=clamp(pl.fade/pl.fadeDur,0,1);k=k*k*(3-2*k);animSample(f,pl.from.t,pl.from.loop,animTmp);for(let j=0;j<out.length;j++)out[j]=animTmp[j]+(out[j]-animTmp[j])*k}
 return out}
// Joint j of a pose, as [x, y, z].
function aj(P,j){let i=AJ[j]*3;return[P[i],P[i+1],P[i+2]]}
// Height y (cm) through the landmarks: piecewise linear, carried on past the ends.
function animY(y,hl,cl){let i=1;while(i<hl.length-1&&y>hl[i])i++;return cl[i-1]+(y-hl[i-1])*(cl[i]-cl[i-1])/(hl[i]-hl[i-1])}
// The body's own frame: X carries a figure-unit point on the body (critter3D's Bm without the root) to the figure's
// frame, Xi back. The body turns about (0, .5, 0), as in critter3D.
// A whole-body pose (a.M: a lying clip, a ragdoll, a mix) carries the body's matrix itself, rotation and offset only.
function animBody(a){return a.M||M4.ch(M4.t(a.dx,a.lift,a.dz),M4.t(0,.5,0),M4.rx(a.roll),M4.rz(-a.lean),M4.ry(a.tw),M4.t(0,-.5,0))}
function animBodyInv(a){return a.M?m4RigidInv(a.M):M4.ch(M4.t(0,.5,0),M4.ry(-a.tw),M4.rz(a.lean),M4.rx(-a.roll),M4.t(0,-.5,0),M4.t(-a.dx,-a.lift,-a.dz))}
function m4RigidInv(m){let o=M4.id();for(let r=0;r<3;r++)for(let c=0;c<3;c++)o[c*4+r]=m[r*4+c];for(let r=0;r<3;r++)o[12+r]=-(o[r]*m[12]+o[4+r]*m[13]+o[8+r]*m[14]);return o}
// A rigid matrix's rotation alone.
function m4Rot(m){let o=Float32Array.from(m);o[12]=o[13]=o[14]=0;return o}
const ap3=(m,p)=>M4.ap(m,p[0],p[1],p[2]).slice(0,3),wrapA=a=>Math.atan2(Math.sin(a),Math.cos(a));
// Two-bone IK: the middle joint of a limb from a to t with segments l1 and l2, bent toward pole (toward the direction
// dflt when the pole lies on the line). Out of reach, the limb stretches straight, its segments in proportion.
function animIK(a,t,l1,l2,pole,dflt){let d=sub3(t,a),L=Math.hypot(...d);if(L<1e-6)return add3(a,dflt.map(v=>v*l1));let u=d.map(v=>v/L);
 if(L>=l1+l2)return add3(a,u.map(v=>v*L*l1/(l1+l2)));let p=sub3(pole,a),n=sub3(p,u.map(v=>v*dot3(p,u)));
 if(Math.hypot(...n)<1e-4)n=sub3(dflt,u.map(v=>v*dot3(dflt,u)));n=nrm3(n);let x=(L*L+l1*l1-l2*l2)/(2*L),y=Math.sqrt(Math.max(0,l1*l1-x*x));
 return add3(a,add3(u.map(v=>v*x),n.map(v=>v*y)))}
// Retargets a human pose P (cm) of clip c onto species sp: returns critter3D's o.anim. Hands and feet in the figure's
// frame (hand, foot) are where the hit spheres ride.
function animRetarget(P,c,sp,T=ANIM_TUNE){if(ANIM_FULL.has(c.name))return animRetargetFull(P,c,sp,T);let [hipH,shH,headH,topH,ankH]=c.rest,hc=(headH+topH)/2,[HY,HR]=crHeadY(sp),hl=[0,hipH,shH,hc,topH],cl=[0,CR_HIP[1],1.02,HY,HY+HR],
  Z=p=>[p[0]*T.hs,animY(p[1],hl,cl),p[2]*T.hs],dir=(a,b)=>nrm3(sub3(b,a)),
  hips=aj(P,'hips'),neck=aj(P,'neck'),up=dir(hips,neck),right=dir(aj(P,'shL'),aj(P,'shR')),hr=dir(aj(P,'upL'),aj(P,'upR')),
  yawOf=r=>{let f=cross3(up,r);return Math.atan2(r[0]-f[2],f[0]+r[2])},D=Math.PI/180,hipY=yawOf(hr),chY=yawOf(right),Zh=Z(hips),H=animHead(P),
  a={dx:Zh[0],lift:Zh[1]-CR_HIP[1],dz:Zh[2],lean:clamp(Math.atan2(up[0],up[1])*T.lean,-1.2,1.2),roll:clamp(Math.atan2(up[2],up[1])*T.lean,-.8,.8),
   tw:hipY+clamp(wrapA(chY-hipY),-T.twist*D,T.twist*D),fy:hipY,straight:T.straight,arm:{},leg:{},hand:{},foot:{}};
 // A yaw sums two reads of the facing, each weighted by its own length on the ground: the forward (up × right), which
 // holds when the body rolls into a kick and the shoulder or hip line stands near vertical, and the line itself
 // turned a quarter, which holds when the body leans flat back.
 // The head turns as the human's does (the chest's turn plus the head's own), held within the neck's reach of the body.
 a.hy=clamp(wrapA(chY+H.yaw-a.tw),-T.neck*D,T.neck*D);a.nod=clamp((H.nod-animHeadRef[0])*T.head,-.6,.6);a.tilt=clamp((H.tilt-animHeadRef[1])*T.head,-.5,.5);
 let X=animBody(a),Xi=animBodyInv(a),gy=CR_FOOT_Y-animY(ankH,hl,cl),la=T.arm/2,ll=T.leg/2;
 for(let [s,k] of [[-1,'L'],[1,'R']]){let sh=ap3(X,crShoulder(sp,s)),hip=ap3(X,[CR_HIP[0],CR_HIP[1],s*CR_HIP[2]]),e,h,kn,f;
  let hS=aj(P,'sh'+k),hE=aj(P,'el'+k),hH=aj(P,'ha'+k),hU=aj(P,'up'+k),hK=aj(P,'kn'+k),hF=aj(P,'ft'+k);
  if(T.mode==='limb'){e=add3(sh,dir(hS,hE).map(v=>v*T.arm/2));h=add3(e,dir(hE,hH).map(v=>v*T.arm/2));kn=add3(hip,dir(hU,hK).map(v=>v*T.leg/2));f=add3(kn,dir(hK,hF).map(v=>v*T.leg/2))}
  else{let ds=sub3(sh,Z(hS)),u=clamp((hF[1]-ankH-5)/25,0,1),k=T.ls+(T.hs-T.ls)*u*u*(3-2*u),kx=T.stride!=null?k+(T.stride-k)*(T.strideW??1):k,
    H2=p=>[hip[0]+(p[0]-hU[0])*kx,animY(p[1],hl,cl),hip[2]+(p[2]-hU[2])*k],lg=T.lift!=null?1+(T.lift-1)*(T.strideW??1):1;
   h=add3(Z(hH),ds);e=animIK(sh,h,la,la,add3(Z(hE),ds),[-.3,-1,0]);f=add3(H2(lg===1?hF:[hF[0],Math.min(ankH+(hF[1]-ankH)*lg,hipH*.8),hF[2]]),[0,gy,0]);kn=animIK(hip,f,ll,ll,H2(hK),[1,0,0])}
  a.arm[k]={e:ap3(Xi,e),h:ap3(Xi,h)};a.leg[k]={hip,k:kn,f};a.hand[k]=h;a.foot[k]=f}
 return a}
// Whole-body clips (S3's get-ups): the human lies down and rises, which the standing retarget's lean scale and clamps
// cannot show. The body takes the human torso's whole turn (up from the hips to the neck, right from the shoulder and
// hip lines), its hips at the human's (Landmark heights), lifted until neither the torso nor the head sinks into the
// floor; each limb keeps the human's direction at the chibi's own reach (as Limb reach does), hands and feet above
// the floor. kick_up's feet instead reach as the standing kicks' do (the human's offset from the hip × Spread, the
// knee by IK), so the kick reaches out. The head nods and tilts as in the standing retarget.
const ANIM_FULL=new Set(['getting_up_from_back','getting_up_from_front','kick_up','shoulder_throw_victim']),ANIM_FULL_FEET=new Set(['kick_up']),ANIM_TORSO=[.5,.56,.5];
function animRetargetFull(P,c,sp,T){let [hipH,shH,headH,topH]=c.rest,[HY,HR]=crHeadY(sp),hl=[0,hipH,shH,(headH+topH)/2,topH],cl=[0,CR_HIP[1],1.02,HY,HY+HR],
  dir=(a,b)=>nrm3(sub3(b,a)),hips=aj(P,'hips'),up=dir(hips,aj(P,'neck')),r0=add3(dir(aj(P,'shL'),aj(P,'shR')),dir(aj(P,'upL'),aj(P,'upR'))),
  right=nrm3(sub3(r0,up.map(v=>v*dot3(r0,up)))),fwd=cross3(up,right),H=animHead(P),D=Math.PI/180,
  pos=[hips[0]*T.hs,animY(hips[1],hl,cl),hips[2]*T.hs],Rb=M4.basis([0,0,0],fwd,up,right),uy=[fwd[1],up[1],right[1]],
  low=y=>pos[1]+uy[1]*(y-CR_HIP[1]),ext=Math.hypot(ANIM_TORSO[0]*uy[0],ANIM_TORSO[1]*uy[1],ANIM_TORSO[2]*uy[2]);
 pos[1]+=Math.max(0,ext-low(.7),HR*.95-low(HY));
 let M=M4.ch(M4.t(...pos),Rb,M4.t(0,-CR_HIP[1],0)),Mi=m4RigidInv(M),
  a={M,Mr:Rb,dx:0,lift:0,dz:0,lean:0,roll:0,tw:0,fy:0,straight:T.straight,arm:{},leg:{},hand:{},foot:{},
   hy:clamp(H.yaw,-T.neck*D,T.neck*D),nod:clamp((H.nod-animHeadRef[0])*T.head,-.6,.6),tilt:clamp((H.tilt-animHeadRef[1])*T.head,-.5,.5)},
  floor=q=>[q[0],Math.max(q[1],.08),q[2]],la=T.arm/2,ll=T.leg/2;
 for(let [s,k] of [[-1,'L'],[1,'R']]){let sh=ap3(M,crShoulder(sp,s)),hip=ap3(M,[CR_HIP[0],CR_HIP[1],s*CR_HIP[2]]),
   e=add3(sh,dir(aj(P,'sh'+k),aj(P,'el'+k)).map(v=>v*la)),h=floor(add3(e,dir(aj(P,'el'+k),aj(P,'ha'+k)).map(v=>v*la))),
   kn=add3(hip,dir(aj(P,'up'+k),aj(P,'kn'+k)).map(v=>v*ll)),f=floor(add3(kn,dir(aj(P,'kn'+k),aj(P,'ft'+k)).map(v=>v*ll)));
  if(ANIM_FULL_FEET.has(c.name)){f=floor(add3(hip,sub3(aj(P,'ft'+k),aj(P,'up'+k)).map(v=>v*T.hs)));kn=animIK(hip,f,ll,ll,kn,[1,0,0])}
  a.arm[k]={e:ap3(Mi,e),h:ap3(Mi,h)};a.leg[k]={hip,k:kn,f};a.hand[k]=h;a.foot[k]=f}
 return a}
// Mixes two retargeted poses (k 0 → a, 1 → b) as a whole-body pose: the bodies' matrices (origin and axes lerped, the
// axes squared up again), the limbs and the head's angles. The get-ups fade from the ragdoll this way.
function animMix(a,b,k){if(k<=0)return a;if(k>=1)return b;let A=animBody(a),B=animBody(b),L=(x,y)=>x.map((v,i)=>v+(y[i]-v)*k),col=(m,c)=>[m[c*4],m[c*4+1],m[c*4+2]],
  x=nrm3(L(col(A,0),col(B,0))),y0=L(col(A,1),col(B,1)),y=nrm3(sub3(y0,x.map(v=>v*dot3(y0,x)))),Rb=M4.basis([0,0,0],x,y,cross3(x,y)),
  M=M4.ch(M4.t(...L(col(A,3),col(B,3))),Rb),o={M,Mr:Rb,dx:0,lift:0,dz:0,lean:0,roll:0,tw:0,fy:0,straight:b.straight,arm:{},leg:{},hand:{},foot:{},
   hy:a.hy+(b.hy-a.hy)*k,nod:a.nod+(b.nod-a.nod)*k,tilt:a.tilt+(b.tilt-a.tilt)*k,tuck:(a.tuck||0)+((b.tuck||0)-(a.tuck||0))*k};
 for(let s of ['L','R']){let e=L(a.arm[s].e,b.arm[s].e),h=L(a.arm[s].h,b.arm[s].h);o.arm[s]={e,h};o.hand[s]=ap3(M,h);
  let g=a.leg[s],G=b.leg[s];o.leg[s]={hip:L(g.hip,G.hip),k:L(g.k,G.k),f:L(g.f,G.f)};o.foot[s]=o.leg[s].f}
 return o}
// Move frame data (startup, active, recovery frames at 30 fps, counted in the clip's own frames; the limb carrying the
// hit; its sphere radius in R; ss, the startup's playback speed, so a slow Mixamo wind-up plays fast without being
// trimmed), as the Anim Lab copies it out; S0's are animGuess's first guesses. A clip without an entry starts from animGuess.
// The duel's own moves keep their startup speed in Settings › Duel (ANIM_SS_KEY), the one copy the Anim Lab also
// plays and edits; other clips keep theirs here. stomp is S3's stomp on a downed fighter, kick_up its get-up kick.
// S5's context moves (src/js/duel-moves.js): the flying knee rides the right knee (knR), the slide sweep the lead
// foot, the flying kick the left foot; the grab's hands (double_leg_takedown_attacker) show its contact frames.
const ANIM_MOVES={
 left_jab:{s:16,a:3,r:13,limb:'haL',rad:.32},right_hook:{s:12,a:3,r:16,limb:'haR',rad:.32},roundhouse_kick:{s:22,a:3,r:26,limb:'ftR',rad:.32},
 stomp:{s:19,a:4,r:14,limb:'ftR',rad:.4},kick_up:{s:13,a:5,r:18,limb:'ftR',rad:.4,ss:1},
 flying_knee_punch_combo:{s:24,a:5,r:51,limb:'knR',rad:.4},soccer_tackle:{s:13,a:8,r:32,limb:'ftR',rad:.3},flying_kick:{s:9,a:8,r:18,limb:'ftL',rad:.4},
 double_leg_takedown_attacker:{s:17,a:4,r:84,limb:'haR',rad:.4},
},ANIM_SS_KEY={left_jab:'duelSsJab',right_hook:'duelSsHook',roundhouse_kick:'duelSsKick',stomp:'duelSsStomp',flying_knee_punch_combo:'duelSsKnee',
 soccer_tackle:'duelSsSweep',flying_kick:'duelSsFlyKick',double_leg_takedown_attacker:'duelSsGrab'};
function animSs(clip){let k=ANIM_SS_KEY[clip];return k?settings[k]:ANIM_MOVES[clip]?.ss}
// A first guess: the active frames centre on the limb's farthest reach from the hips.
function animGuess(name){let c=animLib()[name];if(!c)return null;let best={d:-1,f:0,limb:'haL'};
 for(let limb of ['haL','haR','ftL','ftR'])for(let f=0;f<c.frames;f++){let P=c.pose,i=f*ANIM_NJ*3,l=AJ[limb]*3,d=Math.hypot(P[i+l],P[i+l+2])+(limb[0]==='f'?Math.max(0,P[i+l+1]-20)*.5:0);if(d>best.d)best={d,f,limb}}
 let a=Math.max(0,best.f-1);return{s:a,a:3,r:Math.max(0,c.frames-a-3),limb:best.limb,rad:.32,ss:1}}
