// ---------- Ragdoll (kungfu-combat, S3) ----------
// The 3D tumble of a knockdown or a KO, and the Anim Lab's Ragdoll button: the 2D death flop of remains.js (one spinning
// body with springy limbs) grown into 3D as spring-linked particles on the 7-part rig, integrated by Verlet in world
// units (x, height, the sim's y). Eleven particles (RAG_PTS, figure units): the torso is rigid (pelvis, neck, two belly
// points that give it its front and two back points, set apart sideways so it rests steady on its back or front and
// rolls off its side), the head hangs from the neck on a stiff link that may bend but never fold into the chest,
// hands and feet stay within the limb's reach of the shoulder or hip the torso carries, and springs pull them (not
// the head, whose spring would fight the floor and fences and roll the body) toward their rest place, weaker as Limb
// looseness rises (the floppy Lugaru limbs). The torso and the tail are drawn from the torso's frame; elbows and knees
// bend by IK (ragPose).
// Particles collide with the floor and the arena's fences by their radius, bounce (Bounce) and drag on the floor. After
// a launch the body calms down by Settle time: past 60% of it a drag ramps up (never slowing a fall), and it counts as
// settled (ragSettled) from Settle time once it has nearly stopped (at twice Settle time regardless). It lies on its
// back when the belly faces up.
const RAG_N=11,RAG_HEAD=3,RAG_PTS=[[0,.3,0],[0,1.02,0],[.4,.66,-.18],null,[.1,.62,-.66],[.1,.62,.66],[.06,.1,-.27],[.06,.1,.27],[.4,.66,.18],[-.38,.66,-.18],[-.38,.66,.18]],
 RAG_RAD=[.42,.42,.12,0,.15,.15,.13,.13,.12,.12,.12],RAG_TORSO=[0,1,2,8,9,10],RAG_ITER=6;
function ragRest(sp,i){return i===RAG_HEAD?[0,crHeadY(sp)[0],0]:RAG_PTS[i]}
function ragRad(sp,i){return i===RAG_HEAD?crHeadY(sp)[1]*.95:RAG_RAD[i]}
// A ragdoll from a drawn pose: a (animRetarget's, in the figure frame) under the root F (figure units → world, the
// critter's scale R included). R is world units per figure unit. The body is turned about the pelvis until its torso
// faces the root's facing (the fighting stance's twist and a clip's own turn taken out), so a blow to the front tips
// it over backward, not onto its side.
function ragFromPose(a,F,sp,R){let X=animBody(a),[HY]=crHeadY(sp),W=q=>ap3(F,q),B=q=>W(ap3(X,q)),
  P=[B(RAG_PTS[0]),B(RAG_PTS[1]),B(RAG_PTS[2]),B([0,HY-(a.tuck||0),0]),W(a.hand.L),W(a.hand.R),W(a.foot.L),W(a.foot.R),B(RAG_PTS[8]),B(RAG_PTS[9]),B(RAG_PTS[10])],
  rg={sp,R,P,Q:null,t:0,calm:0},f=ragFrame(rg).fwd,ang=Math.atan2(-F[2],F[0])-Math.atan2(-f[2],f[0]),c=Math.cos(ang),s=Math.sin(ang),pv=P[0].slice();
 if(Math.hypot(f[0],f[2])>.2)for(let p of P){let x=p[0]-pv[0],z=p[2]-pv[2];p[0]=pv[0]+x*c+z*s;p[2]=pv[2]-x*s+z*c}
 // Lifted clear of the floor, so pushing a particle out of it never turns into speed.
 let up=Math.max(0,...P.map((p,i)=>ragRad(sp,i)*R-p[1]));for(let p of P)p[1]+=up;rg.Q=P.map(p=>p.slice());return rg}
// The torso's frame in the world: origin O (the figure's foot level under the pelvis), forward, up and right (unit).
function ragFrame(rg){let [pv,nk]=rg.P,bl=add3(rg.P[2],rg.P[8]).map(v=>v/2),up=nrm3(sub3(nk,pv)),mid=add3(pv,up.map(v=>v*Math.hypot(...sub3(nk,pv))*.5)),f0=sub3(bl,mid),
  fwd=nrm3(sub3(f0,up.map(v=>v*dot3(f0,up)))),right=cross3(fwd,up);return{O:sub3(pv,up.map(v=>v*RAG_PTS[0][1]*rg.R)),fwd,up,right}}
function ragAt(fr,q,R){return add3(fr.O,add3(add3(fr.fwd.map(v=>v*q[0]*R),fr.up.map(v=>v*q[1]*R)),fr.right.map(v=>v*q[2]*R)))}
// The launch: every particle takes the velocity v (world units/s) plus a spin of w rad/s about the axis across the hit
// (the head goes with the hit, the feet against it, so a blow to the front lands the body on its back), with a little
// random roll about the hit's own line. axis (unit) spins it about that axis instead, with no roll (S4's throw, so the
// same catch always lands the same way).
function ragLaunch(rg,v,w,dt=STEP,axis=null){let c=rg.P.reduce((s,p)=>add3(s,p),[0,0,0]).map(x=>x/RAG_N),h=nrm3([v[0],0,v[2]]),ax=axis||cross3([0,1,0],h),
  roll=axis?0:rand(-.25,.25)*w;
 rg.P.forEach((p,i)=>{let d=sub3(p,c),u=add3(add3(v,cross3(ax,d).map(x=>x*w)),cross3(h,d).map(x=>x*roll));rg.Q[i]=sub3(p,u.map(x=>x*dt))});rg.t=0;rg.calm=0}
// A jolt (the stomp): particles near the point c are pushed by v, and the body wakes for a moment.
function ragJolt(rg,c,v,dt=STEP){let S=settings.duelRagSettle;rg.P.forEach((p,i)=>{let k=Math.max(0,1-Math.hypot(...sub3(p,c))/(rg.R*1.4));if(k>0)rg.Q[i]=sub3(rg.Q[i],v.map(x=>x*k*dt))});
 rg.calm=Math.min(rg.calm,S*.4)}
function ragSettled(rg){let S=settings.duelRagSettle;return rg.calm>=S*2||rg.calm>=S&&rg.P.every((p,i)=>Math.hypot(...sub3(p,rg.Q[i]))<rg.R*2*STEP)}
// One step: g (world units/s²), the box b {x0, x1, z0, z1} the particles stay inside (null: none). Returns the
// hardest floor or fence impact this step (world units/s), for the thud. rg.pin {i, at} holds particle i at the point
// at (S4: the caught fist or foot in the counterer's hand) through every constraint pass, and keeps the neck (a hand) or
// the pelvis (a foot) within the limb's reach of it (or rg.pin.L, if longer), so the body hangs from the pin and swings.
// S5: rg.wallHit {v, k, s} keeps the hardest fence impact this step (any particle, as limbs often reach it first; the torso centre's peak speed into the
// fence over the last 0.15 s, axis 0 x or 2 z, side −1 the low fence or 1 the high), for the wall-splat.
function ragStep(rg,dt,g,b){let S=settings,R=rg.R,sp=rg.sp,P=rg.P,Q=rg.Q,ramp=clamp((rg.calm-S.duelRagSettle*.6)/(S.duelRagSettle*.4),0,1),
  air=1-dt*.4,limb=1-dt*3,drag=Math.max(0,1-dt*14*ramp),fr=.25,bo=S.duelRagBounce,hit=0,lk=(1-clamp(S.duelRagLoose,0,1))*14;
 rg.t+=dt;rg.calm+=dt;rg.wallHit=null;
 for(let i=0;i<RAG_N;i++){let p=P[i],q=Q[i],low=p[1]<(ragRad(sp,i)+.3)*R,v=sub3(p,q).map((x,k)=>x*(i>3&&i<8?limb:air)*(low||k!==1||x>0?drag:1));Q[i]=p.slice();P[i]=[p[0]+v[0],p[1]+v[1]-g*dt*dt,p[2]+v[2]]}
 // The torso's centre speed, before the fences stop it, kept for the last 0.15 s: a splat reads its peak into the
 // fence (a flying body slows as its limbs drag and reach the fence first).
 let vc=RAG_TORSO.reduce((s,i)=>add3(s,sub3(P[i],Q[i])),[0,0,0]).map(x=>x/RAG_TORSO.length/dt),ring=rg.vring??=[];ring.push(vc);if(ring.length>Math.round(.15/dt))ring.shift();
 // Limb springs toward their rest places on the torso: the looser, the weaker.
 let fr0=ragFrame(rg);for(let i=4;i<8;i++){let tgt=ragAt(fr0,ragRest(sp,i),R),k=Math.min(1,lk*dt);P[i]=add3(P[i],sub3(tgt,P[i]).map(x=>x*k))}
 let link=(i,j,L,lo=1,hi=1,wi=.5)=>{let d=sub3(P[j],P[i]),l=Math.hypot(...d)||1e-6,t=clamp(l,L*lo,L*hi);if(t===l)return;let c=d.map(x=>x*(l-t)/l);
   P[i]=add3(P[i],c.map(x=>x*wi));P[j]=sub3(P[j],c.map(x=>x*(1-wi)))},
  rest=(i,j)=>Math.hypot(...sub3(ragRest(sp,i),ragRest(sp,j)))*R,anchor=(i,q,lo,hi)=>{let d=sub3(P[i],q),l=Math.hypot(...d)||1e-6,t=clamp(l,lo*R,hi*R);if(t!==l)P[i]=add3(q,d.map(x=>x*t/l))};
 for(let it=0;it<RAG_ITER;it++){for(let x=0;x<6;x++)for(let y=x+1;y<6;y++){let i=RAG_TORSO[x],j=RAG_TORSO[y];link(i,j,rest(i,j))}link(1,3,rest(1,3));link(0,3,rest(0,3),.82,1);
  let fr=ragFrame(rg),T=ANIM_TUNE;for(let s of [0,1]){let sg=s?1:-1;anchor(4+s,ragAt(fr,crShoulder(sp,sg),R),.15,T.arm);anchor(6+s,ragAt(fr,[CR_HIP[0],CR_HIP[1],sg*CR_HIP[2]],R),.1,Math.max(T.leg,.3))}
  if(rg.pin){let i=rg.pin.i,j=i<6?1:0,at=rg.pin.at,L=Math.max(ragPinReach(rg,i),rg.pin.L||0),d=sub3(P[j],at),l=Math.hypot(...d);
   if(l>L)P[j]=add3(at,d.map(x=>x*L/l));P[i]=at.slice()}
  for(let i=0;i<RAG_N;i++){let p=P[i],r=ragRad(sp,i)*R;if(p[1]<r)p[1]=r;if(b){p[0]=clamp(p[0],b.x0+r,b.x1-r);p[2]=clamp(p[2],b.z0+r,b.z1-r)}}
  if(rg.pin)P[rg.pin.i]=rg.pin.at.slice()}
 // Contacts: floor drag and bounce; the fences bounce the body back at half its speed.
 for(let i=0;i<RAG_N;i++){let p=P[i],q=Q[i],r=ragRad(sp,i)*R,d=sub3(p,q);
  if(p[1]<=r+1e-3){if(d[1]<0){hit=Math.max(hit,-d[1]/dt);q[1]=p[1]+d[1]*bo}q[0]=p[0]-d[0]*(1-fr);q[2]=p[2]-d[2]*(1-fr)}
  if(b)for(let [k,lo,hi] of [[0,b.x0,b.x1],[2,b.z0,b.z1]])if(p[k]<=lo+r+1e-3&&d[k]<0||p[k]>=hi-r-1e-3&&d[k]>0){let v=Math.abs(d[k])/dt;hit=Math.max(hit,v);q[k]=p[k]+d[k]*.5;
   let s=d[k]>0?1:-1,vn=Math.max(...ring.map(u=>u[k]*s));if(vn>(rg.wallHit?.v||0))rg.wallHit={v:vn,k,s}}}
 return hit}
// The wall-splat's motion (the duel's and the Anim Lab's): stuck still against the fence for Splat stick s, slid down it
// (every particle sinking until the pelvis sits) over Splat slide s, then dropped off it: pushed 1.5 R/s away and spun
// so the belly faces up by about 0.35 s. ragSplatStep returns true once dropped.
function ragSplatStart(rg,w){rg.Q=rg.P.map(p=>p.slice());return{t:0,k:w.k,s:w.s,drop:Math.max(0,rg.P[0][1]-rg.R*.45)}}
function ragSplatStep(rg,s,dt){let S=settings,st=S.duelSplatStick,sl=Math.max(.05,S.duelSplatSlide);s.t+=dt;
 if(s.t<st+sl){if(s.t>=st){let dy=s.drop*dt/sl;rg.P.forEach((p,i)=>{p[1]=Math.max(ragRad(rg.sp,i)*rg.R,p[1]-dy)})}rg.Q=rg.P.map(p=>p.slice());return false}
 let fw=ragFrame(rg).fwd,ax=cross3(fw,[0,1,0]),al=Math.hypot(...ax),turn=Math.acos(clamp(fw[1],-1,1)),v=[0,0,0];v[s.k]=-s.s*rg.R*1.5;
 ragLaunch(rg,v,al>.05?turn/.35:0,STEP,al>.05?ax.map(x=>x/al):null);return true}
// How far the neck (a hand pinned) or the pelvis (a foot) may be from the pinned particle: the limb's reach from its
// shoulder or hip, plus that joint's offset.
function ragPinReach(rg,i){return(i<6?ANIM_TUNE.arm+Math.abs(crShoulder(rg.sp,1)[2]):Math.max(ANIM_TUNE.leg,.3)+CR_HIP[2])*rg.R}
// Back or front: where the belly faces.
function ragLanded(rg){return ragFrame(rg).fwd[1]>=0?'back':'front'}
// The ragdoll as a critter3D pose (o.anim) in the figure frame of the root at (x, z) facing yaw, R world units per
// figure unit: the torso's matrix, elbows and knees by IK toward the hands and feet, the head's nod and tilt from
// where the head particle hangs.
function ragPose(rg,x,z,yaw,R){let fr=ragFrame(rg),sp=rg.sp,Fi=M4.ch(M4.s(1/R),M4.ry(-yaw),M4.t(-x,0,-z)),B=M4.basis(fr.O,fr.fwd.map(v=>v*R),fr.up.map(v=>v*R),fr.right.map(v=>v*R)),
  M=M4.mul(Fi,B),Mi=m4RigidInv(M),T=ANIM_TUNE,la=T.arm/2,ll=T.leg/2,frog=sp==='frog',hb=sub3(ap3(Mi,ap3(Fi,rg.P[RAG_HEAD])),[0,frog?.95:1.25,0]),
  a={M,Mr:m4Rot(M),dx:0,lift:0,dz:0,lean:0,roll:0,tw:0,fy:0,straight:T.straight,arm:{},leg:{},hand:{},foot:{},hy:0,
   nod:clamp(Math.atan2(hb[0],hb[1]),-1,1),tilt:clamp(Math.atan2(hb[2],hb[1]),-.8,.8)};
 for(let [s,k] of [[-1,'L'],[1,'R']]){let sh=crShoulder(sp,s),h=ap3(Mi,ap3(Fi,rg.P[s<0?4:5])),e=animIK(sh,h,la,la,add3(sh,[-.2,-.6,s*.3]),[-.3,-1,0]),
   hip=ap3(M,[CR_HIP[0],CR_HIP[1],s*CR_HIP[2]]),f=ap3(Fi,rg.P[s<0?6:7]),kn=animIK(hip,f,ll,ll,ap3(M,[.6,CR_HIP[1],s*CR_HIP[2]]),[1,0,0]);
  a.arm[k]={e,h};a.hand[k]=ap3(M,h);a.leg[k]={hip,k:kn,f};a.foot[k]=f}
 return a}
// Where the downed body can be struck, in the sim's terms ([x, y, height]), shaped as duelShape's.
function ragShape(rg){let w=p=>[p[0],p[2],p[1]],fr=ragFrame(rg),R=rg.R,P=rg.P,hip=s=>w(ragAt(fr,[CR_HIP[0],CR_HIP[1],s*CR_HIP[2]],R));
 return{R,head:w(P[RAG_HEAD]),hip:w(P[0]),neck:w(P[1]),legs:[[hip(-1),w(P[6]),w(P[6])],[hip(1),w(P[7]),w(P[7])]],limb:{haL:w(P[4]),haR:w(P[5]),ftL:w(P[6]),ftR:w(P[7])}}}
