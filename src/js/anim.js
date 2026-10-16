// ---------- Baked clips (kungfu-combat) ----------
// Mixamo clips baked by tools/bake-anims.mjs into src/js/anim-data-N.js (ANIM_RAW): per frame, ANIM_J's joints in cm in
// the critter's axes (+x forward, +y up, +z the right side), at 30 fps, root motion taken out (its ground travel kept
// as the root channel). animLib() decodes them once. A player (animPlayer) plays one clip, cross-fading from the last
// (every joint lerped), and can queue the next ones. animRetarget turns a sampled human pose into a critter pose that
// critter3D draws (o.anim): body offset and turn, head turn and nod, elbows and hands, hips, knees and feet.
const ANIM_RAW=[],ANIM_J=['hips','chest','neck','head','shL','elL','haL','shR','elR','haR','upL','knL','ftL','upR','knR','ftR'],AJ=Object.fromEntries(ANIM_J.map((n,i)=>[n,i])),
 ANIM_FPS=30,ANIM_NJ=ANIM_J.length;
// Retarget tuning, live in the Anim Lab. mode 'zone' maps every joint through the body landmarks (ground, hips,
// shoulders, head centre, head top) onto the critter's, so a head-high jab lands at the critter's face, and spreads
// horizontal distance by hs (R per cm); 'limb' keeps each limb's direction at fixed reach (arm, leg in R), the chibi's
// true proportions. lean scales the torso's lean and roll: a chibi's big head tips it over where a human leans
// (limbs keep their place either way); twist caps the torso's turn (degrees); straight draws one-segment limbs (no elbows or knees), as
// the rig did before; blend is the default cross-fade (s).
const ANIM_TUNE={mode:'zone',hs:.018,arm:.62,leg:.28,lean:.5,twist:100,straight:false,blend:.12};
// Critter landmarks in figure units: the hips' joint height, the shoulders' and the head's centre and radius (the
// toad's head sinks .3). The foot rests at CR_FOOT_Y.
const CR_HIP=[.04,.3,.27],CR_FOOT_Y=.1;
function crShoulder(sp,s){return[.02,1.02,s*(sp==='penguin'?.58:sp==='frog'?.62:.42)]}
function crHeadY(sp){return sp==='frog'?[1.54,.62]:[1.95,.8]}
let animClips=null;
function animLib(){if(animClips)return animClips;animClips={};
 for(let c of ANIM_RAW){let b=Uint8Array.from(atob(c.d),ch=>ch.charCodeAt(0)),q=c.q,st=ANIM_NJ*3+2,pose=new Float32Array(c.f*ANIM_NJ*3),root=new Float32Array(c.f*2);
  for(let f=0;f<c.f;f++){for(let j=0;j<ANIM_NJ*3;j++){let k=j%3;pose[f*ANIM_NJ*3+j]=q[k]+b[f*st+j]*q[3+k]}for(let k=0;k<2;k++)root[f*2+k]=q[6+k]+b[f*st+ANIM_NJ*3+k]*q[8+k]}
  animClips[c.n]={name:c.n,frames:c.f,dur:(c.f-1)/ANIM_FPS,loop:!!c.loop,travel:!!c.travel,rest:c.rest,pose,root}}
 return animClips}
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
function animStep(pl,dt){let lib=animLib(),c=lib[pl.clip];if(!c)return;let d=dt*pl.speed;pl.t+=d;if(pl.from)pl.from.t+=d;pl.fade+=Math.abs(d);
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
function animBody(a){return M4.ch(M4.t(a.dx,a.lift,a.dz),M4.t(0,.5,0),M4.rx(a.roll),M4.rz(-a.lean),M4.ry(a.tw),M4.t(0,-.5,0))}
function animBodyInv(a){return M4.ch(M4.t(0,.5,0),M4.ry(-a.tw),M4.rz(a.lean),M4.rx(-a.roll),M4.t(0,-.5,0),M4.t(-a.dx,-a.lift,-a.dz))}
const ap3=(m,p)=>M4.ap(m,p[0],p[1],p[2]).slice(0,3);
// Retargets a human pose P (cm) of clip c onto species sp: returns critter3D's o.anim. Hands and feet in the figure's
// frame (hand, foot) are where the hit spheres ride.
function animRetarget(P,c,sp,T=ANIM_TUNE){let [hipH,shH,headH,topH,ankH]=c.rest,hc=(headH+topH)/2,[HY,HR]=crHeadY(sp),hl=[0,hipH,shH,hc,topH],cl=[0,CR_HIP[1],1.02,HY,HY+HR],
  Z=p=>[p[0]*T.hs,animY(p[1],hl,cl),p[2]*T.hs],dir=(a,b)=>nrm3(sub3(b,a)),
  hips=aj(P,'hips'),neck=aj(P,'neck'),head=aj(P,'head'),up=dir(hips,neck),right=dir(aj(P,'shL'),aj(P,'shR')),hr=dir(aj(P,'upL'),aj(P,'upR')),hn=dir(neck,head),
  tmax=T.twist*Math.PI/180,Zh=Z(hips),a={dx:Zh[0],lift:Zh[1]-CR_HIP[1],dz:Zh[2],lean:clamp(Math.atan2(up[0],up[1])*T.lean,-1.2,1.2),roll:clamp(Math.atan2(up[2],up[1])*T.lean,-.8,.8),
   tw:clamp(Math.atan2(right[0],right[2]),-tmax,tmax),fy:Math.atan2(hr[0],hr[2]),straight:T.straight,arm:{},leg:{},hand:{},foot:{}};
 // The head keeps its eyes on the opponent: it turns back against the torso's twist (Mixamo gives no head yaw).
 a.hy=-a.tw;a.nod=clamp(Math.atan2(hn[0],hn[1])-Math.atan2(up[0],up[1]),-.6,.6);a.tilt=clamp(Math.atan2(hn[2],hn[1])-Math.atan2(up[2],up[1]),-.5,.5);
 let X=animBody(a),Xi=animBodyInv(a),gy=CR_FOOT_Y-animY(ankH,hl,cl);
 for(let [s,k] of [[-1,'L'],[1,'R']]){let sh=ap3(X,crShoulder(sp,s)),hip=ap3(X,[CR_HIP[0],CR_HIP[1],s*CR_HIP[2]]),e,h,kn,f;
  let hS=aj(P,'sh'+k),hE=aj(P,'el'+k),hH=aj(P,'ha'+k),hU=aj(P,'up'+k),hK=aj(P,'kn'+k),hF=aj(P,'ft'+k);
  if(T.mode==='limb'){e=add3(sh,dir(hS,hE).map(v=>v*T.arm/2));h=add3(e,dir(hE,hH).map(v=>v*T.arm/2));kn=add3(hip,dir(hU,hK).map(v=>v*T.leg/2));f=add3(kn,dir(hK,hF).map(v=>v*T.leg/2))}
  else{let ds=sub3(sh,Z(hS)),dh=sub3(hip,Z(hU));e=add3(Z(hE),ds);h=add3(Z(hH),ds);kn=add3(Z(hK),[dh[0],dh[1]*.5,dh[2]]);f=add3(Z(hF),[dh[0],gy,dh[2]])}
  a.arm[k]={e:ap3(Xi,e),h:ap3(Xi,h)};a.leg[k]={hip,k:kn,f};a.hand[k]=h;a.foot[k]=f}
 return a}
// Move frame data (startup, active, recovery frames at 30 fps; the limb carrying the hit; its sphere radius in R), as
// the Anim Lab copies it out; S0's are animGuess's first guesses. A clip without an entry starts from animGuess.
const ANIM_MOVES={
 left_jab:{s:16,a:3,r:13,limb:'haL',rad:.32},right_hook:{s:12,a:3,r:16,limb:'haR',rad:.32},roundhouse_kick:{s:22,a:3,r:26,limb:'ftR',rad:.32},
};
// A first guess: the active frames centre on the limb's farthest reach from the hips.
function animGuess(name){let c=animLib()[name];if(!c)return null;let best={d:-1,f:0,limb:'haL'};
 for(let limb of ['haL','haR','ftL','ftR'])for(let f=0;f<c.frames;f++){let P=c.pose,i=f*ANIM_NJ*3,l=AJ[limb]*3,d=Math.hypot(P[i+l],P[i+l+2])+(limb[0]==='f'?Math.max(0,P[i+l+1]-20)*.5:0);if(d>best.d)best={d,f,limb}}
 let a=Math.max(0,best.f-1);return{s:a,a:3,r:Math.max(0,c.frames-a-3),limb:best.limb,rad:.32}}
