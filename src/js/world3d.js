// ---------- Static world ----------
// Rebuilt whenever the arena, the avenue, the furniture, the side edges or the outline width change. The floor reuses
// X39.03's street drawing; everything that stands up is geometry, with the same footprints as the 2D drawing.
// X39.10 pass 5: the deck stands 116u (was 84) so the bores clear the ice-cream truck's cone (81u) under a 96u roof.
const DECAL_S=.75,FLOOR_S=1.25,DECK_H=116,DECK_SLAB=20,DECK_LEN=1900;
function rows3D(){let u=buildingUnit(),v=fenceV();return{u,v,yT:H/2-v,yB:H/2+v,F:FACADE_U*u,D:2.4*u}}
function staticKey3D(){return JSON.stringify([bootOn,floorSpan(),W,H,MAIN_ROAD_HALF,MEDIAN_HALF,MEDIAN_HALF?daisR():0,PLAYER_R,settings.sideEdges,settings.oobDepth,INKW(),Math.round(hallPlan().cy),obstacles.map(o=>[o.kind,o.ax|0,o.ay|0,o.bx|0,o.by|0,o.role||''])])}
function outRect3D(){return{x0:-DECK_LEN-300,z0:-1700,x1:W+DECK_LEN+300,z1:H+1300,s:.2}}
// X39.10 pass 7: the world mesh is also keyed by the south camps' roof spots (southFlatSpots), so a window resize that
// moves a south board rebuilds the roofs under it; the ground textures are kept unless the layout changes.
function ensureStatics(){prepVehicles();let key=staticKey3D(),spots=bootOn?[]:southFlatSpots(),gk=key+'|'+spots.join();if(gk===R3.geoKey&&R3.statics)return;
 if(key===R3.staticKey&&R3.statics){for(let m of [...R3.statics,...R3.extras||[]])freeMesh(m);R3.geoKey=gk;worldMeshes(spots);return}R3.staticKey=key;R3.geoKey=gk;
 for(let m of [...R3.statics||[],...R3.extras||[]])freeMesh(m);for(let k of ['ground','outer','apron'])freeMesh(R3[k]);for(let gr of R3.grounds||[])freeMesh(gr.mesh);for(let k of ['floorTex','outerTex','decalTex','apronTex'])if(R3[k])gl.deleteTexture(R3[k]);for(let gr of R3.grounds||[])gl.deleteTexture(gr.tex);
 let o=outRect3D(),r=rows3D(),E=TUNNEL_EXT;
 R3.floorTex=makeTex(bootOn?buildBootFloor3D():buildFloor3D(),true);R3.outerTex=makeTex(buildOuter3D(o),true);
 R3.decalCanvas??=document.createElement('canvas');R3.decalCanvas.width=Math.round((W+2*E)*DECAL_S);R3.decalCanvas.height=Math.round((floorSpan()[1]-floorSpan()[0])*DECAL_S);R3.dctx=R3.decalCanvas.getContext('2d');R3.decalTex=makeTex(R3.decalCanvas,false);
 R3.ground=quadMesh(-E,floorSpan()[0],W+E,floorSpan()[1]);
 // X39.10 pass 11: the street-level town past the floor (groundsMeshes) and the far lawn under it, both with the
 // cuttings left open.
 let o4=[o.x0,o.z0,o.x1,o.z1],og=geo();for(let q of rectsMinus(o4,bootOn?[]:cuttingHoles()))groundQuad(og,q[0],q[1],q[2],q[3],-.6,-.6,o4);R3.outer=upload(og);R3.grounds=bootOn?[]:groundsMeshes(r);
 let ar={x0:-GROUNDS_EXT,y0:r.yB+LOW_D*r.u-4,x1:W+GROUNDS_EXT,y1:H+1300};R3.apronTex=makeTex(buildApronCanvas(ar),true);R3.apron=bootOn?null:quadMesh(ar.x0,ar.y0,ar.x1,ar.y1,.3);
 worldMeshes(spots);R3.lightVP=lightFor(-760,W+760,-520,H+300,340,SUN,-DECK_H)}
// X39.10 pass 11: the street-level grounds past the floor, each a texture (buildGrounds3D) on its own geometry: the
// town hall's grounds behind the north building line, across the whole width, laid just over the floor; and on each
// side, from the north building line to the floor's south edge, the pavements, the lawn over the tunnel and the
// cutting, whose floor eases down the ramp (rampY) and runs on level into the bores.
// X39.10 pass 13: at the play floor's density, so nothing steps at the mouth lines.
const GROUNDS_S=FLOOR_S;
function groundsMeshes(r){let G=GROUNDS_EXT,E=TUNNEL_EXT,out=[],far=DECK_LEN-E,
  mk=(R,fill)=>{let T=[R.x0,R.y0,R.x1,R.y1],g=geo();fill(g,T);out.push({mesh:upload(g),tex:makeTex(buildGrounds3D(R),true)})};
 mk({x0:-G,y0:GROUNDS_BACK,x1:W+G,y1:r.yT},(g,T)=>groundQuad(g,T[0],T[1],T[2],T[3],.3,.3,T));
 for(let s of bootOn?[]:[-1,1]){let X=d=>s<0?-E-d:W+E+d,R=s<0?{x0:-G,y0:r.yT,x1:-E,y1:H}:{x0:W+E,y0:r.yT,x1:W+G,y1:H};
  mk(R,(g,T)=>{for(let q of rectsMinus(T,cuttingHoles()))groundQuad(g,q[0],q[1],q[2],q[3],0,0,T);let [c0,c1]=cutSpan(),n=16;
   for(let i=0;i<n;i++){let a=X(RAMP_LEN*i/n),b=X(RAMP_LEN*(i+1)/n),xa=Math.min(a,b),xb=Math.max(a,b);groundQuad(g,xa,c0,xb,c1,rampY(xa),rampY(xb),T)}
   let a=X(RAMP_LEN),b=X(far);groundQuad(g,Math.min(a,b),c0,Math.max(a,b),c1,-DECK_H,-DECK_H,T)})}
 return out}
// The road's span across the avenue, and each cutting as a hole in the street-level ground: the road and both walls.
function cutSpan(){return[H/2-MAIN_ROAD_HALF,H/2+MAIN_ROAD_HALF]}
function cuttingHoles(){let [c0,c1]=cutSpan(),E=TUNNEL_EXT;return[[-E-RAMP_LEN,c0-RAMP_WALL,-E,c1+RAMP_WALL],[W+E,c0-RAMP_WALL,W+E+RAMP_LEN,c1+RAMP_WALL]]}
// The rectangle T ([x0, z0, x1, z1]) less the holes, as non-overlapping rectangles in x strips.
function rectsMinus(T,holes){let xs=[T[0],T[2]];for(let h of holes)for(let v of [h[0],h[2]])if(v>T[0]&&v<T[2])xs.push(v);xs.sort((a,b)=>a-b);let out=[];
 for(let i=0;i+1<xs.length;i++){let a=xs[i],b=xs[i+1];if(b-a<1e-6)continue;let z=T[1],cuts=holes.filter(h=>h[0]<=a&&h[2]>=b).map(h=>[Math.max(T[1],h[1]),Math.min(T[3],h[3])]).filter(c=>c[1]>c[0]).sort((p,q)=>p[0]-q[0]);
  for(let [c0,c1] of cuts){if(c0>z)out.push([a,z,b,c0]);z=Math.max(z,c1)}if(z<T[3])out.push([a,z,b,T[3]])}return out}
// A ground quad from x0 to x1 and z0 to z1, its height running from y0 at x0 to y1 at x1, its texture spanning T.
const GROUND_QUAD={p:[0,0,0,1,0,0,1,0,1,0,0,1],n:[0,1,0,0,1,0,0,1,0,0,1,0],i:[0,2,1,0,3,2]};
function groundQuad(g,x0,z0,x1,z1,y0,y1,T){let m=M4.id();m[0]=x1-x0;m[1]=y1-y0;m[10]=z1-z0;m[12]=x0;m[13]=y0;m[14]=z0;geoAdd(g,GROUND_QUAD,m,[1,1,1],(x,z)=>[(x-T[0])/(T[2]-T[0]),(z-T[1])/(T[3]-T[1])])}
function worldMeshes(spots){let w=buildWorld3D(spots);R3.statics=[upload(w.g),upload(w.h)];R3.extras=w.xg.i.length?[upload(w.xg),upload(w.xh)]:null;R3.smoke=w.smoke}
// ---------- Floor textures ----------
// The arena floor is X39.03's street drawing without anything that stands up: lawn, sidewalks, the avenue and its
// markings, the zebras, the ground decor and the side aprons (their dashed line when soft). X39.10 pass 4: it runs
// TUNNEL_EXT past each end, to the tunnel mouths, with flat beds on the strips' plazas.
function buildFloor3D(){let E=TUNNEL_EXT,c=document.createElement('canvas');c.width=Math.round((W+2*E)*FLOOR_S);c.height=Math.round(H*FLOOR_S);let x=c.getContext('2d'),roads=roadStrips();x.scale(FLOOR_S,FLOOR_S);x.translate(E,0);
 drawGround(x,{x0:-E,y0:0,x1:W+E,y1:H});for(let r of roads)drawPlazas(x,r,ROAD_REACH,H);for(let r of roads)drawSidewalks(x,r);for(let r of roads)drawRoad(x,r);for(let r of roads)drawPedestrianCrossings(x,r);drawSportMarkings(x);drawGroundDecor(x);drawStripDecor(x);
 drawRampLips(x);if(settings.sideEdges>0)drawSideEdges(x);else{let v=fenceV(),d=settings.oobDepth;x.fillStyle=OUTSIDE_DIM;x.fillRect(-E-10,H/2-v,d+E+10,2*v);x.fillRect(W-d,H/2-v,d+E+10,2*v)}return c}
// X39.10 pass 11: a hatched yellow band across each carriageway at the top of the ramp, where a critter stops.
function drawRampLips(x){let E=TUNNEL_EXT,w=22;for(let a of [-E,W+E-w])for(let [za,zb] of boreSpans()){x.save();x.beginPath();x.rect(a,za+2,w,zb-za-4);x.clip();x.fillStyle='rgba(30,26,40,.25)';x.fillRect(a,za,w,zb-za);
 x.strokeStyle='#f2cf4a';x.lineWidth=5;x.beginPath();for(let z=za-w;z<zb+w;z+=13){x.moveTo(a,z);x.lineTo(a+w,z+w)}x.stroke();x.restore();
 x.strokeStyle='#f6ecd4';x.lineWidth=2.5;x.beginPath();for(let v of [a+1.25,a+w-1.25]){x.moveTo(v,za+2);x.lineTo(v,zb-2)}x.stroke()}}
// X39.10 pass 4: flat beds and leaves on the plazas between the arena's ends and the tunnel mouths. Drawing only, so
// nothing there can stop a thrown player. X39.10 pass 13: the beds are flush, on the paving grid: a flower bed of one
// flagstone in the first course and a grass plot of half a stone in the second, wherever one fits inside the strip.
function drawStripDecor(x){let c=plazaCourse(),L=Math.round(c*1.5),k=MAIN_ROAD_HALF+SIDEWALK+PLAZA_HEADER,lo=W/2+6,hi=W/2+TUNNEL_EXT-6;x.save();x.translate(W/2,H/2);
 for(let side of [-1,1])for(let ns of [-1,1]){let seed=(side>0?2:0)+(ns>0?1:0);for(let r=0;r<2&&(r+1)*c<=FENCE_D-SIDEWALK-PLAZA_HEADER+1;r++){let off=r?L/2:0,len=r?L/2:L;
   for(let s=Math.ceil((lo-off)/L);s*L+off+len<=hi;s++){let a=s*L+off;drawBed(x,side<0?-(a+len):a,ns<0?-(k+(r+1)*c):k+r*c,len,c,r?'grass':'flowers',seed*7+r);break}}
  drawLeaves(x,side*(W/2+TUNNEL_EXT*.55),ns*(k+c*.55),26,40+seed)}x.restore()}
// Past the grounds: plain lawn at low resolution (X39.10 pass 11: the avenue runs underground out here).
// X39.10 pass 13: under the same dim as everything past the mouth lines, with coarser clumps for its low resolution.
function buildOuter3D(o){let c=document.createElement('canvas');c.width=Math.round((o.x1-o.x0)*o.s);c.height=Math.round((o.z1-o.z0)*o.s);let x=c.getContext('2d'),R={x0:o.x0,y0:o.z0,x1:o.x1,y1:o.z1};x.scale(o.s,o.s);x.translate(-o.x0,-o.z0);
 drawGround(x,R,110);x.fillStyle=GROUNDS_DIM;x.fillRect(R.x0,R.y0,R.x1-R.x0,R.y1-R.y0);return c}
// X39.10 pass 11: one grounds texture over R at GROUNDS_S: the lawn, the pavements and the avenue running on down each
// ramp to its portal, a paved walk over each portal, the town hall's grounds (drawGroundsPlan), all under GROUNDS_DIM.
const GROUNDS_DIM='rgba(91,77,115,.2)';
function gDim(c){return mixc(typeof c==='string'?rgb(c):c,rgb('#5b4d73'),.2)}
// X39.10 pass 13: the plazas' paving, the sport lanes and every pattern run on from the floor without a seam; the walk
// over each portal is pavement slabs.
function buildGrounds3D(R){let s=GROUNDS_S,E=TUNNEL_EXT,c=document.createElement('canvas');c.width=Math.round((R.x1-R.x0)*s);c.height=Math.round((R.y1-R.y0)*s);let x=c.getContext('2d'),reach=Math.max(W/2-R.x0,R.x1-W/2)+60,far=Math.max(H/2-R.y0,R.y1-H/2)+10,[c0,c1]=cutSpan();x.scale(s,s);x.translate(-R.x0,-R.y0);
 drawGround(x,R);x.save();x.beginPath();x.rect(-E-RAMP_LEN,R.y0,W+2*(E+RAMP_LEN),R.y1-R.y0);x.clip();for(let road of roadStrips())drawPlazas(x,road,reach,far);for(let road of roadStrips())drawSidewalks(x,road,reach);for(let road of roadStrips())drawRoad(x,road,reach);drawSportMarkings(x,reach);x.restore();
 x.save();x.translate(W/2,H/2);for(let a of [-E-RAMP_LEN-50,W+E+RAMP_LEN])paveStones(x,a-W/2,a-W/2+50,c0-SIDEWALK-H/2,c1+SIDEWALK-H/2,{course:SIDEWALK,len:SIDEWALK,tone:GROUND.pave,bond:0,a0:c0-SIDEWALK-H/2,seed:3});x.restore();
 drawGroundsPlan(x);x.fillStyle=GROUNDS_DIM;x.fillRect(R.x0,R.y0,R.x1-R.x0,R.y1-R.y0);return c}
// X39.10 pass 11: the town hall's west grounds in world units, shared by the texture (drawGroundsPlan) and the planting
// (hallGrounds3D); the east side mirrors them about W/2. Along the fence a flower border and a gravel walk. Beside the
// pavilion a parterre: two box-hedged beds either side of a round fountain in a gravel circle. Past it a lawn with a
// winding gravel path, benches facing the arena and round flower beds, and a walk along the hall's back. Everything
// stays under about one door, in front of the tree belt (backdrop3D).
function gardenPlan(){let P=hallPlan(),{u,yT}=P,e=P.e,G=GROUNDS_EXT,back=yT-HALL.D*u,walk=[yT-1.02*u,yT-.42*u],PX1=e-.7*u,PX0=PX1-8*u,PZ1=walk[0],PZ0=PZ1-2.1*u,fx=(PX0+PX1)/2,fz=(PZ0+PZ1)/2,
  wave=x=>fz-.15*u-.35*u*Math.cos((PX0-x-4*u)/(2.2*u)),pw=.46*u,path=[[PX0-.5*u,PZ1],[PX0-1.3*u,wave(PX0-1.5*u)]];
 for(let x=PX0-1.5*u;x>-G-40;x-=.4*u)path.push([x,wave(x)]);
 let rounds=[4,9.5].map(k=>{let x=PX0-k*u,top=wave(x)+pw/2;return[x,(top+PZ1)/2,Math.min(.34*u,(PZ1-top)/2-4)]});
 return{u,yT,e,G,back,walk,border:[yT-.42*u,yT-.12*u],PX0,PX1,PZ0,PZ1,fx,fz,fr:.82*u,pw,path,rounds,
  beds:[[PX0+.15*u,fx-1.45*u],[fx+1.45*u,PX1-.15*u]].map(([a,b])=>[a,b,PZ0+.15*u,PZ1-.12*u]),
  benches:[2.2,7.5,12].map(k=>{let x=PX0-k*u;return[x,wave(x)-.62*u]}),backWalk:[back-.62*u,back-.1*u],sideWalk:[PX1,e-.08*u]}}
const GARDEN={gravel:GROUND.gravel,edge:'#cdb894',lawn:GROUND.lawn,bed:GROUND.bed,water:'#8fd0e6'};
function drawGroundsPlan(x){let gp=gardenPlan(),{u,yT,G}=gp,y0=GROUNDS_BACK;x.save();x.beginPath();x.rect(-G,y0,W+2*G,yT-y0);x.clip();
 drawGround(x,{x0:-G,y0,x1:W+G,y1:yT});
 for(let s of [-1,1]){x.save();if(s>0){x.translate(W,0);x.scale(-1,1)}drawGardenSide(x,gp);x.restore()}x.restore()}
function drawGardenSide(x,gp){let {u,e,G,walk,border,PX0,PX1,PZ0,PZ1,fx,fz,fr,beds,path,pw,rounds,benches,backWalk,sideWalk}=gp,
  gravel=(a,b,z0,z1)=>{x.fillStyle=GARDEN.edge;x.fillRect(a-1.5,z0-1.5,b-a+3,z1-z0+3);x.fillStyle=GARDEN.gravel;x.fillRect(a,z0,b-a,z1-z0)};
 x.fillStyle=HCOL.soil;x.fillRect(-G,border[0],e+G,border[1]-border[0]);
 gravel(-G,e,walk[0],walk[1]);gravel(sideWalk[0],sideWalk[1],backWalk[0],walk[1]);gravel(sideWalk[0],W/2+1,backWalk[0],backWalk[1]);gravel(PX0,PX1,PZ0,PZ1);
 x.lineJoin=x.lineCap='round';for(let [w,c] of [[pw+3,GARDEN.edge],[pw,GARDEN.gravel]]){x.strokeStyle=c;x.lineWidth=w;x.beginPath();path.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.stroke()}
 for(let [r,c] of [[1.25*u+1.5,GARDEN.edge],[1.25*u,GARDEN.gravel]]){x.fillStyle=c;x.beginPath();x.arc(fx,fz,r,0,TAU);x.fill()}
 x.fillStyle='rgba(60,45,80,.18)';x.beginPath();x.arc(fx+3,fz+4,fr+2,0,TAU);x.fill();
 for(let [a,b,z0,z1] of beds){let cx=(a+b)/2,cz=(z0+z1)/2,i=.28*u;x.fillStyle=GARDEN.bed;x.fillRect(a,z0,b-a,z1-z0);x.fillStyle=HCOL.soil;x.beginPath();x.moveTo(cx,z0+i);x.lineTo(b-i,cz);x.lineTo(cx,z1-i);x.lineTo(a+i,cz);x.closePath();x.fill()}
 for(let [bx,bz] of benches){x.fillStyle=GARDEN.edge;x.fillRect(bx-.5*u,bz-.3*u,u,.62*u)}
 for(let [rx,rz,r] of rounds){x.fillStyle=GARDEN.bed;x.beginPath();x.arc(rx,rz,r+4,0,TAU);x.fill();x.fillStyle=HCOL.soil;x.beginPath();x.arc(rx,rz,r-3,0,TAU);x.fill()}}
// Pass 5 fixes: X39.03's paving behind the south row, so a low or wide camera never shows bare lawn past its roofs.
// X39.10 pass 13: at this low resolution only broad colour (the flagstone tone with soft blotches, no joints that
// would blur), under the one dim past the mouth lines.
function buildApronCanvas(R){let s=.32,c=document.createElement('canvas');c.width=Math.round((R.x1-R.x0)*s);c.height=Math.round((R.y1-R.y0)*s);let x=c.getContext('2d');x.scale(s,s);x.translate(-R.x0,-R.y0);
 x.fillStyle=GROUND.flag;x.fillRect(R.x0,R.y0,R.x1-R.x0,R.y1-R.y0);x.save();x.translate(W/2,H/2);blotches(x,R.x0-W/2,R.y0-H/2,R.x1-W/2,R.y1-H/2,140,60,130,'rgba(255,252,240,.07)','rgba(110,88,60,.07)',.5,70);x.restore();
 x.fillStyle=GROUNDS_DIM;x.fillRect(R.x0,R.y0,R.x1-R.x0,R.y1-R.y0);return c}
// ---------- Static geometry ----------
function buildWorld3D(spots=[]){let g=geo(),h=geo(),xg=geo(),xh=geo(),ow=INKW(),baker=(g,h)=>{let B=(sh,m,d,col,k=1,hd)=>bake(g,h,sh,m,d,typeof col==='string'?rgb(col):col,ow*k,hd);return{B,g,box:(x0,y0,z0,x1,y1,z1,col,k=1,sh=SHAPE.box)=>B(sh,M4.t((x0+x1)/2,(y0+y1)/2,(z0+z1)/2),[Math.abs(x1-x0),Math.abs(y1-y0),Math.abs(z1-z0)],col,k)}},
  {B,box}=baker(g,h),X=baker(xg,xh),S=baker(g,h);
 // X39.04 pass 5: the arena is a closed box, as in 2D. Both rows stop at its ends (a building cut by an end keeps the
 // part inside, as the 2D canvas clipped it) and the raised decks fill everything beyond. X39.10 pass 4: the south row
 // runs on to the tunnel mouths; the town hall keeps its place and its gardens run on. X39.10 pass 7: the south row
 // is one roofscape (southRow3D) over southBuildings, a flat terrace and a ridge-mounted pole by each south camp
 // (spots). X39.10 pass 11: no decks; the street-level town runs on past the mouths, the avenue down into the
 // underpass (underpass3D), the south row with it and the town hall's grounds behind the fence (hallGrounds3D).
 let r=rows3D(),E=TUNNEL_EXT,clip=b=>{let x0=Math.max(-E,b.x),x1=Math.min(W+E,b.x+b.w);return x1-x0>.4*r.u?{...b,x:x0,w:x1-x0}:null};
 // X39.17: in the lobby the forest clearing (bootWorld3D) replaces the town rows, the underpass and the grounds.
 if(bootOn){let smoke=bootWorld3D(B,box);return{g,h,xg,xh,smoke}}
 roofLog=[];for(let b0 of buildingRow(r.u,0,W,0)){let b=clip(b0);if(b)b.hall?hall3D(B,box,b,r,X):shop3D(B,box,b,r)}roofParapets(B,roofLog);roofLog=null;
 let smoke=southRow3D(S,X,r,southBuildings(r),spots);
 underpass3D(B,box,X,r);if(MEDIAN_HALF>0)podium3D(B,box);if(settings.sideEdges<=0)kerbWalls3D(box,r);for(let ob of obstacles)furniture3D(B,ob);
 backdrop3D(B,box,r);return{g,h,xg,xh,smoke}}
// North row: full-height shopfronts facing the arena, as X38.11 drew them: wall, cornice, plinth, a door at one end, a
// shop window across the rest under a striped scalloped awning, and a gabled roof (dimmed, like the 2D roofs).
function shop3D(B,box,b,r){let {u,yT,F,D}=r,h=previewRand(b.i*3.1+.5),wall=BLD.walls[Math.floor(h*BLD.walls.length)],door=BLD.doors[Math.floor(previewRand(b.i*1.7+9)*BLD.doors.length)],awn=PAL.awnings[Math.floor(previewRand(b.i*4.3+1)*PAL.awnings.length)],X=b.x,Wd=b.w,dh=DOOR_H_U*u,left=h<.5;
 box(X,0,yT-D,X+Wd,F,yT,wall);box(X,F-.14*u,yT-.06*u,X+Wd,F+.04*u,yT+.1*u,BLD.trim,.7);box(X,0,yT-.02*u,X+Wd,.12*u,yT+.03*u,BLD.plinth,.6);
 roof3D(B,X+Wd/2,F+.05*u,yT-D/2,Wd,D+.3*u,(.68+.16*previewRand(b.i*6.1+3))*u,PAL.roofs[Math.floor(previewRand(b.i*5.3+2)*PAL.roofs.length)]);
 if(h>.45){let cx=X+Wd*(.2+.6*previewRand(b.i*2.9));box(cx-.15*u,F,yT-D*.6,cx+.15*u,F+.95*u,yT-D*.6+.3*u,hexMix(BLD.chimney,BLD.roofShade,.3))}
 if(Wd<1.7*u)return;let dx=left?X+.3*u:X+Wd-1.3*u,wx0=left?dx+u+.25*u:X+.25*u,wx1=left?X+Wd-.25*u:dx-.25*u;
 if(wx1-wx0>.4*u){box(wx0-.06*u,.34*u,yT,wx1+.06*u,dh-.06*u,yT+.05*u,BLD.trim,.6);box(wx0,.4*u,yT+.03*u,wx1,dh-.12*u,yT+.07*u,PAL.glass,0);let n=Math.max(1,Math.round((wx1-wx0)/u));for(let k=1;k<n;k++){let mx=wx0+(wx1-wx0)*k/n;box(mx-.03*u,.4*u,yT+.05*u,mx+.03*u,dh-.12*u,yT+.09*u,BLD.trim,0)}
  B(SHAPE.box,M4.ch(M4.t(wx0+.35*u,(.4*u+dh-.12*u)/2,yT+.08*u),M4.rz(-.45)),[.12*u,dh*.62,.02*u],'#c9d6f2',0)}
 door3D(B,box,dx,yT,u,dh,door);
 let sx0=Math.min(dx,wx0)-.12*u,sx1=Math.max(dx+u,wx1)+.12*u;awning3D(B,sx0,sx1,dh+.46*u,yT,u,awn)}
function door3D(B,box,dx,yT,u,dh,color){box(dx-.07*u,0,yT,dx+1.07*u,dh+.07*u,yT+.05*u,BLD.trim,.6);box(dx,0,yT+.04*u,dx+u,dh,yT+.09*u,color,.6);box(dx+.2*u,dh-.6*u,yT+.08*u,dx+.8*u,dh-.15*u,yT+.11*u,PAL.glass,0);B(SHAPE.ball,M4.t(dx+.8*u,dh*.48,yT+.12*u),[.06*u,.06*u,.04*u],PAL.lampHead,0)}
// A striped awning tilting out and down from the façade, with a scalloped front edge.
function awning3D(B,x0,x1,top,yT,u,col){let n=Math.max(3,Math.round((x1-x0)/(.3*u))),w=(x1-x0)/n,dep=.55*u,tilt=.55,cy=top-Math.sin(tilt)*dep/2,cz=yT+Math.cos(tilt)*dep/2,fy=top-Math.sin(tilt)*dep,fz=yT+Math.cos(tilt)*dep;
 for(let k=0;k<n;k++){let a=x0+w*(k+.5),c=k%2?'#fff3e0':col;B(SHAPE.box,M4.ch(M4.t(a,cy,cz),M4.rx(tilt)),[w,.05*u,dep],c,.5);B(SHAPE.ball,M4.t(a,fy-.02*u,fz),[w/2,.11*u,.03*u],c,0)}}
// A gabled roof: the ridge runs along the building, centred on (cx, y0, cz), d deep, rising rh. Pass 5 fixes: two (the
// south row) splits it into a near slope a shade lighter than the far one under a ridge cap, and every roof is logged
// so roofParapets can cap the joins between neighbours.
let roofLog=null;
function roof3D(B,cx,y0,cz,w,d,rh,col,two){let c=mixc(rgb(col),rgb('#5b4d73'),.12),R=M4.ch(M4.t(cx,y0+rh/2,cz),M4.ry(Math.PI/2));roofLog?.push({x0:cx-w/2,x1:cx+w/2,y0,cz,d,rh,c});
 if(!two){B(SHAPE.gable,R,[d,rh,w],c,.8);return}
 for(let [s,k] of [[-1,mixc(c,[1,1,1],.14)],[1,mixc(c,rgb('#5b4d73'),.1)]])B(SHAPE.ramp,M4.mul(R,M4.t(s*d/4,0,0)),[-s*d/2,rh,w],k,.8,o=>[-s*(d/2+2*o),rh+2*o,w+2*o]);
 B(SHAPE.rbox,M4.t(cx,y0+rh,cz),[w,rh*.32,Math.max(9,d*.035)],mixc(c,rgb('#2a1e33'),.28),.6)}
// Where two roofs of a row meet edge to edge, their end walls share a plane and flicker as a dashed seam; a thin gabled
// parapet a little above both, in the taller one's darker shade, caps every join (pass 5 fixes).
function roofParapets(B,log){log.sort((a,b)=>a.x0-b.x0);for(let i=1;i<log.length;i++){let a=log[i-1],b=log[i];if(Math.abs(a.x1-b.x0)>1)continue;let t=a.rh>=b.rh?a:b,y0=Math.min(a.y0,b.y0),rh=Math.max(a.y0+a.rh,b.y0+b.rh)-y0+4,d=Math.max(a.d,b.d)+3;
 B(SHAPE.gable,M4.ch(M4.t(a.x1,y0+rh/2-2,t.cz),M4.ry(Math.PI/2)),[d,rh,5],mixc(t.c,rgb('#2a1e33'),.3),.6)}}
// X39.10 pass 3: the town hall in five parts, storybook civic. Two storeys (HALL.F doors) of cream plaster on a terracotta
// brick plinth (the flag columns' brick) under slate-teal hipped roofs. The centre block carries a shallow four-column
// portico (double door under a segmental fanlight, three steps) and the clock tower, which rises from the portico's
// entablature through the eave to a pyramid roof and a gold finial. Its top stays inside the frame (hallPlan lowers the
// clock up to half a door when the camera leaves less room). Link wings run in bays of about HALL.bay doors, arched windows
// below and square windows above. An end pavilion stands just inside each side line, stepped forward, quoined, under a
// front gable with a round window and its own hipped roof. Beyond each pavilion a garden fence (a low brick wall,
// slate-teal railings with gold tips, capped brick piers) runs to the arena's end in front of a dimmed garden (X39.10
// pass 11: on past the mouth line, in front of the town hall's grounds, hallGrounds3D). Window
// boxes, flowers and the topiary are extras, dropped on Low. Collision is unchanged: nothing stands proud of the old
// plinth (.3 door past the building line).
const HALL={F:2.8,G:1.9,D:1.6,bay:2,pavW:2.7,pav:.15,cen:.1,tow:.2,porW:2.6,ent:2.12,CR:.72,cap:.12,roof:.78,fin:.22,tdep:.6,tilt:.2,plinth:.22},
 HCOL={wall:'#fff3e0',pil:'#f1e1c3',quoin:'#efd9b6',roof:'#6aa3a6',stone:'#eadfcb',door:'#6b528c',gold:'#e0a92e',rail:'#3f7f86',lawn:'#8fc98a',hedge:'#4f9c55',soil:'#9a7660'};
// Convex hipped roof (and, k 0, a pyramid) spanning ±.5: the ridge runs ±k along x at the top. Flat-shaded, cached.
const hipShapes=new Map();
function hipShape(k){k=Math.round(clamp(k,0,.5)*200)/200;let s=hipShapes.get(k);if(s)return s;s={p:[],n:[],i:[],grow:[2,2,2]};
 let b=[[-.5,-.5,-.5],[.5,-.5,-.5],[.5,-.5,.5],[-.5,-.5,.5]],r0=[-k,.5,0],r1=[k,.5,0],C=[0,-.1,0],
  add=(a,bb,c)=>{let n=nrm3(cross3(sub3(bb,a),sub3(c,a)));if(!isFinite(n[0]))return;if(dot3(n,sub3(a,C))<0){[bb,c]=[c,bb];n=n.map(v=>-v)}let q=s.p.length/3;s.p.push(...a,...bb,...c);s.n.push(...n,...n,...n);s.i.push(q,q+1,q+2)};
 add(b[3],b[2],r1);add(b[3],r1,r0);add(b[0],b[1],r1);add(b[0],r1,r0);add(b[0],b[3],r0);add(b[1],b[2],r1);add(b[0],b[1],b[2]);add(b[0],b[2],b[3]);
 hipShapes.set(k,s);return s}
// A hipped roof w wide and d deep on (cx, y0, cz), rising rh, its hips at 45° in plan (or ridge k: 0 is a pyramid).
function hipRoof3D(B,cx,y0,cz,w,d,rh,col,k=Math.max(0,(w-d)/2/w)){B(hipShape(k),M4.t(cx,y0+rh/2,cz),[w,rh,d],mixc(rgb(col),rgb('#5b4d73'),.12),.8)}
// How high a point above the hall's centre at depth z (the tower's finial, over the middle of the tower) can
// stand and stay 4 px inside the top of the frame.
function hallHeadroom(z){if(!cam)return 1e9;let lo=0,hi=4000;for(let i=0;i<30;i++){let m=(lo+hi)/2;if(project(W/2,m,z,true).y>=4)lo=m;else hi=m}return lo}
function hallPlan(r=rows3D()){let {u,yT}=r,tz=yT+HALL.tow*u,CR=HALL.CR*u,cy=(HALL.ent+.08)*u+CR,over=cy+CR+(HALL.cap+HALL.roof+HALL.fin)*u-hallHeadroom(yT+(HALL.tow-HALL.tdep/2)*u);if(over>0)cy-=Math.min(over,.5*u);
 let hw=HALL_U*u/2,e=clamp(settings.oobDepth,0,W/2-hw),pw=W/2-hw-e-HALL.pavW*u>=1.2*u?HALL.pavW*u:0;
 return{u,yT,F:HALL.F*u,G:HALL.G*u,D:HALL.D*u,tz,CR,cy,tb:cy+CR+HALL.cap*u,hw,e,pw}}
// The clock's frame on the tower (x right, y out of the face, z down it), tilted HALL.tilt back so it reads from the
// steep camera; the crest (statics) and the clock (civic) share it.
function hallClockFrame(P){let t=HALL.tilt,nv=[0,Math.sin(t),Math.cos(t)],rt=[1,0,0];return M4.basis([W/2,P.cy,P.tz+.46*P.u],rt,nv,cross3(rt,nv))}
function hall3D(B,box,b,r,X){let P=hallPlan(r),{u,yT,F,G,D,tz,CR,tb,hw,e,pw}=P,cx=W/2,pl=HALL.plinth*u,back=yT-D,pa=HALL.porW*u/2,ent=HALL.ent*u,secs=[];
 // Sections along the front: [x0, x1, front, kind]. Links reach the pavilions (or the side lines without them).
 for(let s of [-1,1]){let a=cx+s*hw,z=s<0?e+pw:W-e-pw;if(Math.abs(z-a)>.5*u)secs.push([Math.min(a,z),Math.max(a,z),yT,'link']);if(pw)secs.push(s<0?[e,e+pw,yT+HALL.pav*u,'pav']:[W-e-pw,W-e,yT+HALL.pav*u,'pav'])}
 secs.push([cx-hw,cx-pa,yT+HALL.cen*u,'cen'],[cx+pa,cx+hw,yT+HALL.cen*u,'cen']);
 let rz=yT-.05*u;box(e,0,back,W-e,F,rz,HCOL.wall);box(cx-pa,ent,rz,cx+pa,F,yT+HALL.cen*u,HCOL.wall);
 for(let [x0,x1,fz,k] of secs){if(k==='pav')box(x0,0,back-.1*u,x1,F,fz,HCOL.wall);else box(x0,0,rz,x1,F,fz,HCOL.wall);
  box(x0,0,fz-.02*u,x1,pl,fz+.08*u,FLAG_BRICK,.6);box(x0-.01*u,pl-.04*u,fz,x1+.01*u,pl+.02*u,fz+.1*u,HCOL.stone,.5);
  box(x0,G,fz,x1,G+.1*u,fz+.06*u,BLD.trim,.5);box(x0-.03*u,F-.14*u,fz-.06*u,x1+.03*u,F+.04*u,fz+.12*u,BLD.trim,.7)}
 // Link wings: pilastered bays, an arched window below and a square one (with a window box) above.
 for(let [x0,x1,fz,k] of secs){if(k!=='link')continue;let n=Math.max(1,Math.round((x1-x0)/(HALL.bay*u))),bw=(x1-x0)/n;
  for(let i=0;i<=n;i++){let px=x0+bw*i;box(Math.max(x0,px-.08*u),pl,fz,Math.min(x1,px+.08*u),F-.14*u,fz+.06*u,HCOL.pil,.5)}
  for(let i=0;i<n;i++){let mx=x0+bw*(i+.5);archWindow3D(B,box,mx,fz,u,.5*u,G-.48*u,.33*u);squareWindow3D(B,box,X,mx,fz,u,G+.16*u,F-.24*u,.27*u)}}
 // Centre block sides: a window pair each, pilasters at their ends.
 for(let [x0,x1,fz,k] of secs){if(k!=='cen')continue;let mx=(x0+x1)/2;for(let px of [x0,x1])box(px-.09*u,pl,fz,px+.09*u,F-.14*u,fz+.06*u,HCOL.pil,.5);
  archWindow3D(B,box,mx,fz,u,.5*u,G-.48*u,.33*u);squareWindow3D(B,box,X,mx,fz,u,G+.16*u,F-.24*u,.27*u)}
 // Pavilions: quoins, a door under a fanlight, two windows above, a front gable with a round window, a hipped roof.
 for(let [x0,x1,fz,k] of secs){if(k!=='pav')continue;let mx=(x0+x1)/2,qh=(F-.14*u-pl)/8;
  for(let [cxr,s] of [[x0,1],[x1,-1]])for(let i=0;i<8;i++){let w=(i%2?.22:.34)*u,y0=pl+i*qh+.02*u;box(s>0?cxr-.03*u:cxr-w,y0,fz-w,s>0?cxr+w:cxr+.03*u,y0+qh-.05*u,fz+.03*u,HCOL.quoin,.4)}
  hallDoor3D(B,box,mx,fz,pl,u,1,1.3*u);for(let s of [-1,1])squareWindow3D(B,box,X,mx+s*.62*u,fz,u,G+.16*u,F-.24*u,.25*u);
  B(SHAPE.gable,M4.t(mx,F+.31*u,fz-.06*u),[x1-x0+.08*u,.62*u,.24*u],BLD.trim,.7);B(SHAPE.gable,M4.t(mx,F+.29*u,fz-.02*u),[x1-x0-.3*u,.44*u,.24*u],HCOL.wall,0);
  let oc=M4.rx(Math.PI/2);B(SHAPE.cyl,M4.ch(M4.t(mx,F+.24*u,fz+.1*u),oc),[.19*u,.04*u,.19*u],BLD.trim,.5);B(SHAPE.cyl,M4.ch(M4.t(mx,F+.24*u,fz+.12*u),oc),[.13*u,.04*u,.13*u],PAL.glass,0);
  hipRoof3D(B,mx,F+.02*u,(back-.2*u+fz+.16*u)/2,x1-x0+.24*u,fz+.16*u-(back-.2*u),.98*u,HCOL.roof)}
 // One hipped roof over the links and the centre block (its ends under the pavilions' roofs).
 let rx0=pw?e+pw*.5:e,rx1=pw?W-e-pw*.5:W-e;hipRoof3D(B,(rx0+rx1)/2,F+.02*u,(back-.1*u+yT+.16*u)/2,rx1-rx0,yT+.16*u-(back-.1*u),.6*u,HCOL.roof);
 // Portico: three steps, four columns on bases under capitals, the entablature, and a double door under a fanlight.
 box(cx-pa,0,rz,cx+pa,pl,yT+.06*u,HCOL.stone,.5);box(cx-pa-.05*u,0,yT+.06*u,cx+pa+.05*u,.14*u,yT+.17*u,HCOL.stone,.5);box(cx-pa-.1*u,0,yT+.17*u,cx+pa+.1*u,.07*u,yT+.28*u,HCOL.stone,.5);
 hallDoor3D(B,box,cx,rz,pl,u,1.3,1.32*u);
 for(let k of [-.42,-.14,.14,.42]){let px=cx+k*2*pa,cz=yT+.13*u;box(px-.16*u,pl,cz-.16*u,px+.16*u,pl+.09*u,cz+.16*u,BLD.trim,.5);B(SHAPE.cyl,M4.t(px,(pl+.09*u+G-.04*u)/2,cz),[.13*u,G-.04*u-pl-.09*u,.13*u],BLD.trim,.6);box(px-.18*u,G-.06*u,cz-.18*u,px+.18*u,G+.04*u,cz+.18*u,BLD.trim,.5)}
 box(cx-pa-.06*u,G+.04*u,rz,cx+pa+.06*u,ent,yT+.25*u,BLD.trim,.7);box(cx-pa-.06*u,ent-.08*u,yT+.22*u,cx+pa+.06*u,ent,yT+.3*u,HCOL.pil,.5);
 // Tower: a body with corner pilasters from the entablature up, a cornice, a pyramid roof, a gold finial; a drum and
 // the frog crest where the clock stands (the clock covers the crest under the On-critter HUD).
 let tbz=tz-HALL.tdep*u;box(cx-1.1*u,ent,tbz,cx+1.1*u,tb,tz,HCOL.wall,.7);for(let s of [-1,1])box(cx+s*1.1*u-.1*u,ent,tz-.05*u,cx+s*1.1*u+.1*u,tb,tz+.04*u,HCOL.pil,.5);
 box(cx-1.24*u,tb-.08*u,tbz-.1*u,cx+1.24*u,tb+.06*u,tz+.12*u,BLD.trim,.7);hipRoof3D(B,cx,tb+.04*u,(tbz+tz)/2,2.5*u,tz-tbz+.24*u,HALL.roof*u,HCOL.roof,0);
 B(SHAPE.cyl,M4.t(cx,tb+(HALL.roof+.08)*u,(tbz+tz)/2),[.025*u,.18*u,.025*u],HCOL.gold,.4);B(SHAPE.ball,M4.t(cx,tb+(HALL.roof+HALL.fin-.08)*u,(tbz+tz)/2),[.08*u,.08*u,.08*u],HCOL.gold,.5);
 let Fc=hallClockFrame(P),at=(x,y,z)=>M4.mul(Fc,M4.t(x,y,z));B(SHAPE.cyl,at(0,-11-.18*u,0),[CR+10,.36*u,CR+10],BLD.trim,.6);
 B(SHAPE.cyl,at(0,-10,0),[CR+6,3,CR+6],HCOL.gold,.6);B(SHAPE.cyl,at(0,-9.5,0),[CR-1,3,CR-1],'#fffaf0',0);
 B(SHAPE.ball,at(0,-8.4,CR*.12),[CR*.55,2,CR*.42],'#6cc46a',.5);for(let s of [-1,1]){B(SHAPE.ball,at(s*CR*.3,-8,-CR*.3),[CR*.24,2.2,CR*.24],'#6cc46a',.5);B(SHAPE.ball,at(s*CR*.3,-7.4,-CR*.32),[CR*.15,1.6,CR*.15],'#ffffff',0);B(SHAPE.ball,at(s*CR*.28,-7,-CR*.33),[CR*.07,1.2,CR*.07],PAL.ink,0)}
 B(SHAPE.box,at(0,-7.6,CR*.26),[CR*.42,1.2,CR*.05],'#2f6d3a',0);for(let s of [-1,1])B(SHAPE.star,at(s*CR*.62,-8.2,CR*.3),[CR*.13,1.5,CR*.13],HCOL.gold,.3);
 // The grounds either side, behind the garden fence (hallGrounds3D).
 for(let s of [-1,1])hallGrounds3D(B,box,X,s)}
// A door (wd doors wide, double when wider than one) of height dh on a sill at y0, under a fanlight, at front z.
function hallDoor3D(B,box,mx,z,y0,u,wd,dh){let hw=wd*u/2,oc=M4.rx(Math.PI/2);box(mx-hw-.07*u,y0,z,mx+hw+.07*u,y0+dh+.07*u,z+.05*u,BLD.trim,.6);
 let n=wd>1.1?2:1,lw=2*hw/n;for(let i=0;i<n;i++){let x0=mx-hw+lw*i;box(x0+.01*u,y0,z+.04*u,x0+lw-.01*u,y0+dh,z+.09*u,HCOL.door,.6);box(x0+.18*u,y0+dh-.6*u,z+.08*u,x0+lw-.18*u,y0+dh-.15*u,z+.11*u,PAL.glass,0);B(SHAPE.ball,M4.t(n>1?(i?x0+.12*u:x0+lw-.12*u):x0+lw*.8,y0+dh*.48,z+.12*u),[.06*u,.06*u,.04*u],PAL.lampHead,0)}
 let fr=Math.min(hw+.07*u,.62*u),fy=Math.min(fr,.36*u);B(SHAPE.cyl,M4.ch(M4.t(mx,y0+dh,z+.02*u),oc),[hw+.07*u,.04*u,fy+.07*u],BLD.trim,.5);B(SHAPE.cyl,M4.ch(M4.t(mx,y0+dh,z+.05*u),oc),[hw-.06*u,.04*u,fy-.06*u],PAL.glass,0);
 box(mx-hw-.12*u,0,z,mx+hw+.12*u,y0,z+.3*u,HCOL.stone,.5)}
// An arched window: frame and sill, glass under a round arch, a cross of glazing bars.
function archWindow3D(B,box,mx,z,u,y0,y1,w){let oc=M4.rx(Math.PI/2);
 box(mx-w-.06*u,y0-.06*u,z,mx+w+.06*u,y1,z+.05*u,BLD.trim,.6);box(mx-w,y0,z+.03*u,mx+w,y1,z+.07*u,PAL.glass,0);
 B(SHAPE.cyl,M4.ch(M4.t(mx,y1,z+.02*u),oc),[w+.06*u,.04*u,w+.06*u],BLD.trim,.5);B(SHAPE.cyl,M4.ch(M4.t(mx,y1,z+.05*u),oc),[w,.04*u,w],PAL.glass,0);
 box(mx-.025*u,y0,z+.06*u,mx+.025*u,y1+w*.9,z+.09*u,BLD.trim,0);box(mx-w,(y0+y1)/2-.025*u,z+.06*u,mx+w,(y0+y1)/2+.025*u,z+.09*u,BLD.trim,0);
 box(mx-w-.12*u,y0-.12*u,z,mx+w+.12*u,y0-.04*u,z+.12*u,BLD.trim,.5)}
// A square upper window: frame, glass, glazing bars, a sill and a lintel; its window box of flowers is an extra (X).
function squareWindow3D(B,box,X,mx,z,u,y0,y1,w){box(mx-w-.06*u,y0-.06*u,z,mx+w+.06*u,y1+.06*u,z+.05*u,BLD.trim,.6);box(mx-w,y0,z+.03*u,mx+w,y1,z+.07*u,PAL.glass,0);
 box(mx-.025*u,y0,z+.06*u,mx+.025*u,y1,z+.09*u,BLD.trim,0);box(mx-w,(y0+y1)/2-.022*u,z+.06*u,mx+w,(y0+y1)/2+.022*u,z+.09*u,BLD.trim,0);
 box(mx-w-.1*u,y1+.06*u,z,mx+w+.1*u,y1+.12*u,z+.1*u,BLD.trim,.5);box(mx-w-.1*u,y0-.12*u,z,mx+w+.1*u,y0-.06*u,z+.12*u,BLD.trim,.5);
 if(!X)return;X.box(mx-w,y0-.24*u,z+.02*u,mx+w,y0-.12*u,z+.18*u,FLAG_BRICK,.5);
 for(let i=0;i<5;i++){let fx=mx-w+(i+.5)*2*w/5;X.B(SHAPE.ball,M4.t(fx,y0-.1*u,z+.11*u),[.07*u,.06*u,.06*u],'#5aa05a',0);X.B(SHAPE.ball,M4.t(fx,y0-.06*u,z+.14*u),[.045*u,.045*u,.045*u],PAL.canopies[(i+Math.round(mx))%PAL.canopies.length],.3)}}
// X39.10 pass 11: the town hall's grounds on side s (gardenPlan, mirrored for the east). The pass 3 fence (a low brick
// wall, slate-teal railings with gold tips, capped brick piers) runs along the building line from the pavilion to the
// gate at the mouth line (underpass3D), then on, dimmed, past the window's edge. Behind it, dimmed: the flower border,
// the parterre's box hedges, diamond flower beds and clipped cones round a stone fountain, the park's benches (pass
// 10's), round flower beds and a row of low shrubs between the tree belt's trunks.
function hallGrounds3D(B,box,X,s){let gp=gardenPlan(),{u,yT,e,G,border,PX0,PX1,PZ0,PZ1,fx,fz,fr,beds,benches,rounds}=gp,gate=-TUNNEL_EXT-9,
  mx=v=>s<0?v:W-v,mb=(x0,y0,z0,x1,y1,z1,col,k)=>box(Math.min(mx(x0),mx(x1)),y0,z0,Math.max(mx(x0),mx(x1)),y1,z1,col,k),T=(x,y,z)=>M4.t(mx(x),y,z),
  dB=(sh,m,d,col,k=1)=>B(sh,m,d,gDim(col),k),dX=(sh,m,d,col,k=1)=>X&&X.B(sh,m,d,gDim(col),k);
 // The fence: pass 3's from the pavilion to the gate pier, then the same dimmed to the grounds' end.
 for(let [xa,xb,dim] of [[gate+9,e,false],[-G,gate-9,true]]){let c=v=>dim?gDim(v):v,L=xb-xa,nb=Math.max(1,Math.round((L-.42*u)/(2*u))),piers=[];
  for(let i=0;i<=nb;i++)if(dim||i<nb)piers.push(xb-.18*u-(L-.42*u)*i/nb);
  mb(xa,0,yT-.12*u,xb,.3*u,yT+.1*u,c(FLAG_BRICK),.6);mb(xa,.28*u,yT-.14*u,xb,.34*u,yT+.12*u,c(HCOL.stone),.5);
  mb(xa,.86*u,yT-.04*u,xb,.92*u,yT+.02*u,c(HCOL.rail),.4);mb(xa,.42*u,yT-.04*u,xb,.47*u,yT+.02*u,c(HCOL.rail),.4);
  for(let x=xa+.1*u;x<xb-.05*u;x+=.17*u){if(piers.some(p=>Math.abs(p-x)<.24*u))continue;mb(x-.022*u,.34*u,yT-.03*u,x+.022*u,.98*u,yT+.01*u,c(HCOL.rail),.4);B(SHAPE.cone,T(x,1.03*u,yT-.01*u),[.045*u,.1*u,.045*u],c(HCOL.gold),0)}
  for(let p of piers){mb(p-.18*u,0,yT-.18*u,p+.18*u,1.2*u,yT+.16*u,c(FLAG_BRICK),.6);mb(p-.23*u,1.2*u,yT-.23*u,p+.23*u,1.3*u,yT+.21*u,c(HCOL.stone),.6);B(SHAPE.ball,T(p,1.42*u,yT-.01*u),[.13*u,.13*u,.13*u],c(HCOL.stone),.6)}}
 // The parterre: box hedges round each bed, a clipped cone at each outer corner, flowers along each bed's diamond.
 for(let [a,b,z0,z1] of beds){let cx=(a+b)/2,cz=(z0+z1)/2,h=.26*u,t=.2*u;
  for(let z of [z0,z1])dB(SHAPE.rbox,T(cx,h/2,z),[b-a+t,h,t],HCOL.hedge,.6);for(let x of [a,b])dB(SHAPE.rbox,T(x,h/2,cz),[t,h,z1-z0+t],HCOL.hedge,.6);
  let i=.28*u,dia=[[cx,z0+i],[b-i,cz],[cx,z1-i],[a+i,cz]];
  for(let k=0;k<4;k++){let [p,q]=dia[k],[p2,q2]=dia[(k+1)%4],n=Math.max(2,Math.round(Math.hypot(p2-p,q2-q)/(.2*u)));for(let j=0;j<n;j++){let t2=j/n;dX(SHAPE.ball,T(p+(p2-p)*t2,.1*u,q+(q2-q)*t2),[.075*u,.07*u,.075*u],PAL.flowers[(j+k)%PAL.flowers.length],.3)}}
  dB(SHAPE.sphere,T(cx,.2*u,cz),[.2*u,.2*u,.2*u],HCOL.hedge,.6)}
 for(let x of [PX0+.15*u,PX1-.15*u])for(let z of [PZ0+.15*u,PZ1-.12*u]){dB(SHAPE.cyl,T(x,.08*u,z),[.15*u,.16*u,.15*u],'#c9805f',.5);dB(SHAPE.cone,T(x,.5*u,z),[.17*u,.7*u,.17*u],HCOL.hedge,.6)}
 // The fountain: a stone basin with a coping rim and water, a pedestal, an upturned bowl and a little jet.
 dB(SHAPE.cyl,T(fx,.15*u,fz),[fr,.3*u,fr],HCOL.stone,.7);dB(SHAPE.cyl,T(fx,.31*u,fz),[fr+.04*u,.06*u,fr+.04*u],HCOL.pil,.6);dB(SHAPE.cyl,T(fx,.3*u,fz),[fr-.09*u,.03*u,fr-.09*u],GARDEN.water,0);
 dB(SHAPE.cyl,T(fx,.52*u,fz),[.11*u,.44*u,.11*u],HCOL.stone,.6);dB(SHAPE.frustum,M4.ch(T(fx,.76*u,fz),M4.rx(Math.PI)),[.36*u,.1*u,.36*u],HCOL.stone,.6);
 dB(SHAPE.cyl,T(fx,.815*u,fz),[.3*u,.02*u,.3*u],GARDEN.water,0);dB(SHAPE.cyl,T(fx,.88*u,fz),[.045*u,.14*u,.045*u],HCOL.stone,.5);dB(SHAPE.cone,T(fx,1.01*u,fz),[.07*u,.13*u,.07*u],'#d8f1f7',.4);
 for(let i=0;i<6;i++){let a=i/6*TAU;dX(SHAPE.ball,T(fx+Math.cos(a)*.5*u,.32*u,fz+Math.sin(a)*.5*u),[.05*u,.015*u,.05*u],'#ffffff',0)}
 // The park: benches facing the arena, round beds in a hedge ring, the flower border along the fence and the shrubs.
 for(let [bx,bz] of benches){let a=mx(bx-16),b=mx(bx+16);furniture3D(dB,{kind:'bench',ax:Math.min(a,b),ay:bz,bx:Math.max(a,b),by:bz,r:11})}
 for(let [rx,rz,r] of rounds){dB(SHAPE.cyl,T(rx,.05*u,rz),[r,.1*u,r],HCOL.soil,.4);let n=Math.max(8,Math.round(r*TAU/(.2*u)));
  for(let i=0;i<n;i++){let a=i/n*TAU;dB(SHAPE.sphere,T(rx+Math.cos(a)*r,.1*u,rz+Math.sin(a)*r),[.12*u,.12*u,.12*u],HCOL.hedge,.4)}
  for(let i=0;i<9;i++){let a=i/9*TAU,rr=i%3?.62:.2;dX(SHAPE.ball,T(rx+Math.cos(a)*rr*r,.16*u,rz+Math.sin(a)*rr*r),[.08*u,.07*u,.08*u],PAL.canopies[(i+(s>0?2:0))%PAL.canopies.length],.3)}}
 let bz=(border[0]+border[1])/2;for(let x=-G+.3*u,i=0;x<e-.3*u;x+=.45*u,i++)dX(SHAPE.ball,T(x,.12*u,bz+(i%2?.06:-.06)*u),[.09*u,.08*u,.09*u],i%3?PAL.canopies[i%PAL.canopies.length]:HCOL.hedge,.3);
 for(let x=-G+.6*u,i=0;x<PX1;x+=1.25*u,i++){let h=previewRand(i*4.7+(s>0?30:0)),r=(.26+h*.16)*u;dB(SHAPE.sphere,T(x+h*.4*u,r*.9,PZ0-.32*u-h*.22*u),[r,r*.9,r],i%4===1?'#79b86e':HCOL.hedge,.6)}}
