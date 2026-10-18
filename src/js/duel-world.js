// ---------- Duel arena and camera (kungfu-combat, S1) ----------
// The arena (duelArena) is a dojo yard on the avenue's centre: packed sand inside a plank border, drawn into the floor
// texture (drawDuelYard, from buildFloor3D), and a low wooden fence about 1 R tall on its edge (duelFences, each frame).
// The avenue's furniture, signals, flagpoles and podium are left out (placeObstacles, worldMeshes), and no traffic runs.
// The fences are the walls: duelCollide keeps every body inside them, with no bounce; ragdolls and remains bounce off.
const DUEL_WOOD='#a8754b',DUEL_WOOD_DARK='#7c5233',DUEL_SAND='#ead3a2';
function drawDuelYard(x){let A=duelArena(),U=duelU(),b=U*.75,w=2*A.h;x.save();
 x.fillStyle=DUEL_SAND;x.fillRect(A.x0,A.y0,w,w);
 // Sand grain: seeded flecks, lighter and darker, so the yard reads as ground without a pattern that moves the eye.
 let s=7;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;
 for(let i=0;i<w*w/(U*U)*14;i++){let px=A.x0+b+rnd()*(w-2*b),py=A.y0+b+rnd()*(w-2*b),r=U*(.03+.05*rnd());x.fillStyle=rnd()<.5?'rgba(150,110,60,.16)':'rgba(255,248,225,.35)';
  x.beginPath();x.arc(px,py,r,0,TAU);x.fill()}
 // The plank border: boards along each side, seams across them, a shade line where the sand meets them.
 x.fillStyle=DUEL_WOOD;for(let [rx,ry,rw,rh] of [[A.x0,A.y0,w,b],[A.x0,A.y1-b,w,b],[A.x0,A.y0,b,w],[A.x1-b,A.y0,b,w]])x.fillRect(rx,ry,rw,rh);
 x.strokeStyle=DUEL_WOOD_DARK;x.lineWidth=U*.05;x.beginPath();
 for(let a=A.x0+b;a<A.x1-b;a+=U*1.6){x.moveTo(a,A.y0);x.lineTo(a,A.y0+b);x.moveTo(a,A.y1-b);x.lineTo(a,A.y1)}
 for(let a=A.y0+b;a<A.y1-b;a+=U*1.6){x.moveTo(A.x0,a);x.lineTo(A.x0+b,a);x.moveTo(A.x1-b,a);x.lineTo(A.x1,a)}
 x.moveTo(A.x0+b/2,A.y0+b/2);x.lineTo(A.x1-b/2,A.y0+b/2);x.lineTo(A.x1-b/2,A.y1-b/2);x.lineTo(A.x0+b/2,A.y1-b/2);x.closePath();x.stroke();
 x.strokeStyle='rgba(90,60,30,.28)';x.lineWidth=U*.12;x.strokeRect(A.x0+b+U*.06,A.y0+b+U*.06,w-2*b-U*.12,w-2*b-U*.12);x.restore()}
// The contact disc under each fighter, on the floor: the player's colour disc (as drawPlayerGround's), shrinking and
// fading as the fighter rises, so ground position, height and who is who read at a glance (the sun's shadow falls to
// the east). Down, it is the ragdoll's cue (duelDownCue). While the reversal window is open (S4) a thick white ring
// sits well outside the disc, where the body does not hide it.
function duelGround(x,p){if(p.mv?.down)return duelDownCue(x,p);let R=crR(p),k=1/(1+(p.z||0)/(R*1.5)),r=p.r*PLAYER_VISUAL_SCALE*(.5+.5*k);x.save();x.translate(p.x,p.y);
 x.globalAlpha=.2+.3*k;x.fillStyle=p.color;x.beginPath();x.arc(0,0,r,0,TAU);x.fill();x.globalAlpha=.5+.5*k;x.lineWidth=5;x.strokeStyle='rgba(15,19,24,.35)';x.stroke();
 x.lineWidth=2.5;x.strokeStyle=p.color;x.stroke();
 if(p.mv?.def?.win>0){let u=p.mv.def.win/Math.max(.01,settings.duelRevWindow);x.globalAlpha=1;x.lineWidth=8;x.strokeStyle='rgba(15,19,24,.4)';x.beginPath();x.arc(0,0,r*1.75,0,TAU);x.stroke();
  x.lineWidth=5;x.strokeStyle='#fff';x.globalAlpha=.6+.4*u;x.beginPath();x.arc(0,0,r*(1.75-.15*u),0,TAU);x.stroke()}
 // S5: the grab's wind-up, a pale dashed ring closing in until its contact frame.
 let a=p.mv?.atk;if(a?.i===9&&!a.over){let md=duelMoveCfg(9).md,f=duelAtkFrame(p),u=clamp((f-DUEL_CTX[9].t0)/(md.s-DUEL_CTX[9].t0),0,1);if(f<md.s+md.a){x.globalAlpha=.85;x.setLineDash([r*.32,r*.22]);
  x.lineWidth=7;x.strokeStyle='rgba(15,19,24,.35)';x.beginPath();x.arc(0,0,r*(1.9-.3*u),0,TAU);x.stroke();x.lineWidth=4;x.strokeStyle='#fff3c4';x.stroke();x.setLineDash([])}}
 x.restore()}
// Posts about every 2 R round the edge, two rails between them; they cast shadows and take outlines like the town.
function duelFences(list){let A=duelArena(),U=duelU(),H=U*1.05,post=U*.22,rail=U*.12,wood=rgb(DUEL_WOOD),dark=rgb(DUEL_WOOD_DARK),w=2*A.h,n=Math.max(2,Math.round(w/(2*U)));
 for(let i=0;i<=n;i++){let a=A.x0+w*i/n,c=A.y0+w*i/n;for(let [px,pz] of [[a,A.y0],[a,A.y1],[A.x0,c],[A.x1,c]])P(list,SHAPE.box,M4.t(px,H/2,pz),[post,H,post],dark)}
 for(let y of [H*.45,H*.85])for(let [cx,cz,sx,sz] of [[A.cx,A.y0,w,rail],[A.cx,A.y1,w,rail],[A.x0,A.cy,rail,w],[A.x1,A.cy,rail,w]])P(list,SHAPE.box,M4.t(cx,y,cz),[sx,rail*1.6,sz],wood)}

// Duel camera (K08): Fixed (the default) holds one shot of the whole arena, the fences and Fixed camera margin R round
// them (the north side also a critter's or a fence's height, so a fighter at the north fence keeps its head), at Camera
// pitch, for the whole duel; Framing is K07's below.
// The framing camera: shared, never rotating, looking north at duelCamPitch. It frames both fighters with
// duelCamMargin R round each (their heights included: a point h up shows like ground h ÷ tan(pitch) further north),
// eased over duelCamEase s; never closer than a critter duelCamClose of the view's height, never wider than the
// arena, and never panning past the fences.
let duelCamBox=null;
function duelCamReset(){duelCamBox=null}
function duelCamFit(r,pitch){return fitCamera(cam.cw,cam.ch,cam.cw*.94,cam.ch*.84,{rect:r,pitch,margin:0})}
function duelCamFixed(){let S=settings,U=duelU(),A=duelArena(),m=S.duelCamFixMargin*U,tn=Math.tan(S.duelCamPitch*Math.PI/180),top=Math.max(U*1.05,...players.map(p=>crTop(p)));
 return duelCamFit([A.x0-m,A.y0-m-top/tn,A.x1+m,A.y1+m],S.duelCamPitch)}
function duelCam(dt){let S=settings,U=duelU(),A=duelArena(),m=S.duelCamMargin*U,pitch=S.duelCamPitch,tn=Math.tan(pitch*Math.PI/180),r=[1e9,1e9,-1e9,-1e9];
 if(S.duelCamMode==='fixed'){duelCamBox=null;let q=duelCamFixed();return{eye:q.eye,T:q.T,proj:q.proj,cw:cam.cw,ch:cam.ch}}
 for(let p of players){let top=(p.z||0)+crTop(p);r=[Math.min(r[0],p.x-m),Math.min(r[1],p.y-m-top/tn),Math.max(r[2],p.x+m),Math.max(r[3],p.y+m)]}
 let k=duelCamBox?1-Math.exp(-dt*3/Math.max(.01,S.duelCamEase)):1;duelCamBox=duelCamBox?duelCamBox.map((v,i)=>v+(r[i]-v)*k):r;r=[...duelCamBox];
 // Closest: grow the box about its centre until a critter stands duelCamClose of the view tall.
 for(let it=0;it<2;it++){let q=duelCamFit(r,pitch),c=[(r[0]+r[2])/2,(r[1]+r[3])/2],h=crR(players[0]||{r:PLAYER_R})*2.75,
   a=M4.ap(q.vp,c[0],0,c[1]),b=M4.ap(q.vp,c[0],h,c[1]),frac=Math.abs(b[1]/b[3]-a[1]/a[3])/2;if(frac<=S.duelCamClose*1.01)break;
  let g=frac/S.duelCamClose;r=[c[0]-(c[0]-r[0])*g,c[1]-(c[1]-r[1])*g,c[0]+(r[2]-c[0])*g,c[1]+(r[3]-c[1])*g]}
 // Widest and furthest: inside the fences plus a post's margin (the north side also the fence's height).
 let lim=[A.x0-U,A.y0-U-U*1.05/tn,A.x1+U,A.y1+U];for(let [a,b] of [[0,2],[1,3]]){let span=r[b]-r[a],room=lim[b]-lim[a];
  if(span>=room){r[a]=lim[a];r[b]=lim[b]}else{let sh=Math.max(0,lim[a]-r[a])-Math.max(0,r[b]-lim[b]);r[a]+=sh;r[b]+=sh}}
 let q=duelCamFit(r,pitch);return{eye:q.eye,T:q.T,proj:q.proj,cw:cam.cw,ch:cam.ch}}
