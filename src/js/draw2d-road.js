// X38.11 side edges, between the building rows. The apron past each out-of-bounds line (oobDepth in from each end) is
// dimmed. Soft: a dashed white-over-plum line on the ground marks it. Wall: a raised kerb wall stands on the line,
// its face toward the arena, casting a shadow to the right; across the avenue it is a low striped road barrier the
// traffic runs over, so vehicles still come out of the tunnels.
function drawSideEdges(x){let v=fenceV(),y0=H/2-v,y1=H/2+v,d=settings.oobDepth,soft=settings.sideEdges>0,road=MAIN_ROAD_HALF,e=TUNNEL_EXT+10;x.save();
 x.fillStyle=soft?APRON_DIM:OUTSIDE_DIM;x.fillRect(-e,y0,d+e,y1-y0);x.fillRect(W-d,y0,d+e,y1-y0);
 if(soft){x.lineCap='round';x.setLineDash([18,14]);for(let gx of [d,W-d])for(let [lw,c] of [[9,'rgba(42,30,51,.45)'],[4.5,'rgba(255,255,255,.95)']]){x.lineWidth=lw;x.strokeStyle=c;x.beginPath();x.moveTo(gx,y0+10);x.lineTo(gx,y1-6);x.stroke()}x.setLineDash([])}
 else for(let side of [-1,1]){let face=side<0?d:W-d,wx=side<0?face-SIDE_WALL:face,sh=x.createLinearGradient(face,0,face+(side<0?14:-14),0);
  sh.addColorStop(0,'rgba(45,25,75,.3)');sh.addColorStop(1,'rgba(45,25,75,0)');x.fillStyle=sh;if(side<0)x.fillRect(face,y0,14,y1-y0);
  for(let [a,b] of [[y0,H/2-road],[H/2+road,y1]]){x.fillStyle='#e2c493';x.fillRect(wx,a,SIDE_WALL,b-a);x.fillStyle='rgba(255,255,255,.5)';x.fillRect(wx,a,SIDE_WALL,3);x.fillRect(side<0?wx:wx+SIDE_WALL-3,a,3,b-a);x.fillStyle='#b38a55';x.fillRect(side<0?face-5:face,a,5,b-a);x.fillStyle='rgba(60,40,30,.35)';for(let y=a+26;y<b;y+=26)x.fillRect(wx,y,SIDE_WALL,2)}
  for(let y=H/2-road,k=0;y<H/2+road;y+=20,k++){x.fillStyle=k%2?'#fff3e0':'#e9ad2c';x.fillRect(wx+3,y,SIDE_WALL-6,Math.min(20,H/2+road-y))}}
 x.restore()}
// X39.10 pass 13: world-anchored noise. Every pattern keys on its cell's coordinates in the road's frame (origin at the
// arena centre), never on draw order or a layer's extent, so each layer that paints the same ground paints the same
// marks at the same density and the layers meet without a seam.
function cellRand(i,j,k){let h=(i*374761393+j*668265263+k*1013904223)|0;h=Math.imul(h^h>>>13,1274126177);h^=h>>>16;return(h>>>0)/4294967296}
function shadeCol(hex,k){let c=rgb(hex).map(v=>v*255),f=v=>Math.round(Math.max(0,Math.min(255,k>0?v+(255-v)*k:v*(1+k))));return`rgb(${f(c[0])},${f(c[1])},${f(c[2])})`}
// Soft round blotches, one per C-unit cell, light or dark.
function blotches(x,u0,v0,u1,v1,C,r0,r1,light,dark,pLight,seed){for(let i=Math.floor(u0/C)-1;i<=Math.ceil(u1/C);i++)for(let j=Math.floor(v0/C)-1;j<=Math.ceil(v1/C);j++){let cx=(i+cellRand(i,j,seed))*C,cy=(j+cellRand(i,j,seed+1))*C,r=r0+cellRand(i,j,seed+2)*(r1-r0);
 if(cx+r<u0||cx-r>u1||cy+r<v0||cy-r>v1)continue;let c=cellRand(i,j,seed+3)<pLight?light:dark,g=x.createRadialGradient(cx,cy,0,cx,cy,r);g.addColorStop(0,c);g.addColorStop(1,c.replace(/[\d.]+\)$/,'0)'));x.fillStyle=g;x.fillRect(cx-r,cy-r,2*r,2*r)}}
// Paving: courses `course` deep across v from a0 (par flips which course is the first), stones `len` long along u from
// u=0, every other course offset by bond of a stone. Each stone has its own shade (±3%), about one in twelve a warmer
// stone, and soft edges: lit on the west and south, the sun's side, faintly shaded on the east.
function paveStones(x,u0,u1,v0,v1,{course,len,tone,a0=0,bond=.5,par=0,seed=0}){x.save();x.beginPath();x.rect(u0,v0,u1-u0,v1-v0);x.clip();x.fillStyle=GROUND.joint;x.fillRect(u0,v0,u1-u0,v1-v0);let J=1.6,e=1.4;
 for(let r=Math.floor((v0-a0)/course);a0+r*course<v1;r++){let y=a0+r*course+J/2,h=course-J,off=(r+par)&1?len*bond:0;for(let k=Math.floor((u0-off)/len);k*len+off<u1;k++){let a=k*len+off+J/2,w=len-J;
  x.fillStyle=shadeCol(cellRand(k,r,seed+7)<.08?GROUND.warm:tone,(cellRand(k,r,seed)-.5)*.06);x.fillRect(a,y,w,h);x.fillStyle=GROUND.litEdge;x.fillRect(a,y,e,h);x.fillRect(a,y+h-e,w,e);x.fillStyle=GROUND.shadeEdge;x.fillRect(a+w-e,y,e,h)}}x.restore()}
// A flat kerb: a stone top with a lit edge and a darker face on the side toward the lower surface (face +1: toward +v).
function drawKerbStrip(x,u0,u1,v,w,face){x.fillStyle=GROUND.kerb;x.fillRect(u0,v,u1-u0,w);x.fillStyle=GROUND.kerbLit;x.fillRect(u0,face>0?v:v+w-1.6,u1-u0,1.6);x.fillStyle=GROUND.kerbFace;x.fillRect(u0,face>0?v+w-2.5:v,u1-u0,2.5);
 x.fillStyle=GROUND.seam;for(let a=Math.ceil(u0/60)*60;a<u1;a+=60)x.fillRect(a,v,1.2,w)}
// One lawn for every grass surface: 36u mow stripes along the avenue, anchored on its centre line, under soft clumps
// (C sets the clump cell, coarser on the far low-resolution lawn).
function drawLawn(x,u0,v0,u1,v1,C=46){x.save();x.beginPath();x.rect(u0,v0,u1-u0,v1-v0);x.clip();x.fillStyle=GROUND.lawn;x.fillRect(u0,v0,u1-u0,v1-v0);x.fillStyle='rgba(255,255,240,.07)';for(let b=Math.floor(v0/72)*72;b<v1;b+=72)x.fillRect(u0,b,u1-u0,36);
 blotches(x,u0,v0,u1,v1,C,C*.4,C*.87,'rgba(255,255,230,.07)','rgba(60,110,50,.07)',.45,40);x.restore()}
// Grass: the lawn, in world units (X39.10 pass 13: the plazas are paved now; this shows on the far lawn, the town hall's
// grounds, over the tunnels and on the 2D decks).
function drawGround(x,R={x0:0,y0:0,x1:W,y1:H},C){x.save();x.translate(W/2,H/2);drawLawn(x,R.x0-W/2,R.y0-H/2,R.x1-W/2,R.y1-H/2,C);x.restore()}
// A pavement of 42u square slabs runs along both edges of every road, joints anchored on the arena centre, with a
// kerb stone at the road edge.
const SIDEWALK=42;
function drawSidewalks(x,road,R=ROAD_REACH){x.save();x.translate(road.x,road.y);x.rotate(ROAD_ANGLE);for(let side of [-1,1]){let a=side*road.half,b=side*(road.half+SIDEWALK);
 paveStones(x,-R,R,Math.min(a,b),Math.max(a,b),{course:SIDEWALK,len:SIDEWALK,tone:GROUND.pave,bond:0,a0:Math.min(a,b),seed:3});drawKerbStrip(x,-R,R,side<0?a-7:a,7,side<0?1:-1)}x.restore()}
// X39.10 pass 13: past each pavement the plaza is paved: a darker header course, then flagstones in running bond, two
// courses to the building line (each about two critters deep, so no joint lands at critter scale), running on out to
// far. The first course on each side starts unshifted, so beds on the grid mirror across the avenue.
const PLAZA_HEADER=10;
function plazaCourse(){return Math.max(40,(FENCE_D-SIDEWALK-PLAZA_HEADER)/2)}
function drawPlazas(x,road,R=ROAD_REACH,far=H){let c=plazaCourse(),L=Math.round(c*1.5),k=road.half+SIDEWALK;x.save();x.translate(road.x,road.y);x.rotate(ROAD_ANGLE);for(let side of [-1,1]){let h0=side<0?-k-PLAZA_HEADER:k;
 x.fillStyle=GROUND.header;x.fillRect(-R,h0,2*R,PLAZA_HEADER);x.fillStyle=GROUND.seam;for(let a=Math.ceil(-R/52)*52;a<=R;a+=52)x.fillRect(a,h0,1.2,PLAZA_HEADER);
 if(side<0)paveStones(x,-R,R,-far,-k-PLAZA_HEADER,{course:c,len:L,tone:GROUND.flag,a0:-k-PLAZA_HEADER,par:1,seed:5});else paveStones(x,-R,R,k+PLAZA_HEADER,far,{course:c,len:L,tone:GROUND.flag,a0:k+PLAZA_HEADER,seed:6})}x.restore()}
// The avenue runs west–east across the arena centre. dividers are the dashed lines' offsets across the road; its two
// carriageways meet at a solid double centre line, or either side of the median island when there is one.
const ROAD_ANGLE=0,ROAD_REACH=1400;
function roadStrips(){let mainDividers=[];for(let i=1;i<MAIN_LANES.length;i++){let d=(MAIN_LANES[i-1]+MAIN_LANES[i])/2;mainDividers.push(-d,d)}return[{x:W/2,y:H/2,half:MAIN_ROAD_HALF,dividers:mainDividers,crossings:CROSSWALKS,main:true}]}
function roadPath(x,road){x.save();x.translate(road.x,road.y);x.rotate(ROAD_ANGLE);x.rect(-ROAD_REACH,-road.half,2*ROAD_REACH,2*road.half);x.restore()}
// Minimap for settings previews: roads, the building rows, the side aprons and their line (dashed when soft), the
// spawn points and the zone. X39.10 pass 4: out to the tunnel mouths (dark bars), the median grass past the podium.
function drawMiniMap(x){let E=TUNNEL_EXT,X0=-E,WW=W+2*E;x.beginPath();x.rect(X0,0,WW,H);x.clip();x.fillStyle=PAL.land;x.fillRect(X0,0,WW,H);x.fillStyle=PAL.road;for(let road of roadStrips()){x.beginPath();roadPath(x,road);x.fill()}if(MEDIAN_HALF){x.fillStyle=PODIUM.grass;x.fillRect(X0,H/2-MEDIAN_HALF,WW,2*MEDIAN_HALF);x.fillStyle=GROUND.flag;x.fillRect(0,H/2-MEDIAN_HALF,W,2*MEDIAN_HALF)}let fv=fenceV(),d=settings.oobDepth;x.fillStyle='#8a7aa6';x.fillRect(X0,0,WW,H/2-fv);x.fillRect(X0,H/2+fv,WW,H/2-fv);x.fillStyle='rgba(60,45,80,.35)';x.fillRect(X0,H/2-fv,d+E,2*fv);x.fillRect(W-d,H/2-fv,d+E,2*fv);x.fillStyle='#2a2030';for(let gx of [X0,W+E-30*W/BASE_W])x.fillRect(gx,H/2-MAIN_ROAD_HALF,30*W/BASE_W,2*MAIN_ROAD_HALF);x.strokeStyle=settings.sideEdges?'#fff':'#e2c493';x.lineWidth=(settings.sideEdges?10:22)*W/BASE_W;x.setLineDash(settings.sideEdges?[40,30]:[]);x.beginPath();for(let gx of [d,W-d]){x.moveTo(gx,H/2-fv);x.lineTo(gx,H/2+fv)}x.stroke();x.setLineDash([]);let mw=W/BASE_W;x.strokeStyle='#8f8a7e';x.lineWidth=24*mw;for(let s of spawns){x.beginPath();x.arc(s.x,s.y,SPAWN_R,0,TAU);x.stroke()}x.strokeStyle='#fff';x.lineWidth=20*mw;x.beginPath();x.arc(W/2,H/2,settings.zoneRadius,0,TAU);x.stroke()}
// Obstacles on a minimap, coloured by class and drawn thick enough to read at preview scale.
function drawMiniObstacles(x){x.lineCap='round';for(let ob of obstacles){x.strokeStyle=OBSTACLE_MAP_COLOR[ob.cls];x.lineWidth=Math.max(26*W/BASE_W,ob.r*2+14*W/BASE_W);x.beginPath();x.moveTo(ob.ax,ob.ay);x.lineTo(ob.bx+.01,ob.by);x.stroke()}}
// A dash is centred on each road's centre point, so both halves of a road match. Asphalt
// grain, worn paint, manholes and kerb drains are laid out symmetrically in the road's own frame.
// X39.10 pass 13: the asphalt is soft slate with broad blotches and a quiet grain, both on world cells (120u and 24u),
// so the grounds layer's stretch down each ramp matches the floor's. The markings are cream-white.
function drawRoad(x,road,R=ROAD_REACH){x.save();x.translate(road.x,road.y);x.rotate(ROAD_ANGLE);let hf=road.half;x.fillStyle=PAL.road;x.fillRect(-R,-hf,2*R,2*hf);
 x.save();x.beginPath();x.rect(-R,-hf,2*R,2*hf);x.clip();blotches(x,-R,-hf,R,hf,120,70,150,GROUND.roadLight,GROUND.roadDark,.5,10);
 for(let S=24,i=Math.floor(-R/S);i<=Math.ceil(R/S);i++)for(let j=Math.floor(-hf/S);j<=Math.ceil(hf/S);j++)for(let k=0;k<2;k++){x.fillStyle=cellRand(i,j,20+k)<.5?GROUND.grainLight:GROUND.grainDark;x.fillRect((i+cellRand(i,j,22+k))*S,(j+cellRand(i,j,24+k))*S,3,3)}x.restore();
 x.fillStyle=PAL.roadEdge;for(let side of [-1,1])x.fillRect(-R,side*(hf-6)-2,2*R,4);let mh=road.main?MEDIAN_HALF:0;
 let k0=Math.ceil(-R/62);for(let d of road.dividers)for(let k=k0;k*62-17<R;k++){x.fillStyle=`rgba(${GROUND.markRGB},${.6+previewRand(k*7+d)*.35})`;x.fillRect(k*62-17,d-2,34,4)}
 if(road.main&&!mh){x.fillStyle=`rgba(${GROUND.markRGB},.8)`;x.fillRect(-R,-6,2*R,3);x.fillRect(-R,3,2*R,3)}
 for(let [a,c] of road.main?[[250,120+mh],[700,120+mh],[480,200+mh]]:[[300,40]])for(let sa of [-1,1])for(let sc of [-1,1]){x.fillStyle=PAL.manhole;x.beginPath();x.arc(a*sa,c*sc,15,0,TAU);x.fill();x.strokeStyle='rgba(255,250,240,.12)';x.lineWidth=2;x.beginPath();x.arc(a*sa,c*sc,10,0,TAU);x.stroke()}
 for(let a of [200,650,1050])for(let sa of [-1,1])for(let sc of [-1,1]){x.fillStyle=PAL.manhole;x.fillRect(a*sa-14,sc*(hf-17)-5,28,10);x.fillStyle='rgba(255,250,240,.1)';for(let s=-10;s<=10;s+=5)x.fillRect(a*sa+s-1,sc*(hf-17)-4,2,8)}
 if(mh)drawMedian(x,mh,R);
 x.restore()}
// X39.09 (C4) the Mayor's podium, in the road's frame, between the arena's ends (±W/2). X39.10 pass 14: a civic stone
// island instead of pass 4's stage boards and carpet. A border course and flagstones lie between plain stone kerb
// footprints (the 3D kerbs stand on them), with the navy and cream stripes only on the two end caps. Round the Seal is
// the dais (pass 14 fix 2: flat, painted in the island's own stone): a circle of curved stones in the border course's
// tone, jointed like it (daisR), set DAIS_GAP inside the zone's edge so the zone ring always shows, with the Seal inlaid
// inside it (sealR). A short navy runner leads in on the axis from each side, laid across the border to the Seal's rim. Past the caps (X39.10 pass 4) the median is a lawn island in a plain kerb on to the tunnel
// mouth. Everything stays drawing only; physics is flat.
const PODIUM={carpet:'#8e2c43',cream:'#f3e6c8',navy:'#2f3d6b',grass:GROUND.lawn,kerb:GROUND.kerb};
const PODIUM_KERB_W=10,PODIUM_KERB_H=8,PODIUM_BORDER=12,DAIS_W=12,DAIS_GAP=8;
// The dais border's outer radius follows the zone, capped at the island's inner edge; the Seal fills the ring's inside. With no
// median the Seal lies on the road at the zone's size, as before.
function daisR(){return Math.max(DAIS_W+14,Math.min(settings.zoneRadius,MEDIAN_HALF-PODIUM_KERB_W)-DAIS_GAP)}
function sealR(){return MEDIAN_HALF?daisR()-DAIS_W:settings.zoneRadius}
function drawMedian(x,mh,R){let L=Math.min(R,W/2),G=Math.min(R,W/2+TUNNEL_EXT),K=PODIUM_KERB_W,inner=mh-K,bd=PODIUM_BORDER;x.fillStyle=`rgba(${GROUND.markRGB},.8)`;for(let side of [-1,1])x.fillRect(-G,side*(mh+7)-1.5,2*G,3);
 // X39.10 pass 13: the grass ends are the shared lawn with two flush flower beds each.
 if(G>L)for(let s of [-1,1]){let a0=s<0?-G:L,gl=G-L;drawLawn(x,a0,-mh,a0+gl,mh);
  if(gl>=150&&inner>=70)for(let i=0;i<2;i++)drawBed(x,(s<0?-G:L)+30+i*80,-inner+22+i*(inner*2-88),60,44,'flowers',i+(s>0?5:0));
  drawKerbStrip(x,a0,a0+gl,-mh,K,1);drawKerbStrip(x,a0,a0+gl,mh-K,K,-1)}
 // The island: border course, two courses of flagstones along it, side kerbs and striped end caps.
 x.fillStyle=GROUND.header;x.fillRect(-L,-inner,2*L,2*inner);x.fillStyle=GROUND.seam;for(let a=Math.ceil(-L/39)*39;a<L;a+=39){x.fillRect(a,-inner,1.2,bd);x.fillRect(a,inner-bd,1.2,bd)}
 if(inner>bd+20)paveStones(x,-L,L,-inner+bd,inner-bd,{course:inner-bd,len:Math.round((inner-bd)*1.5),tone:GROUND.flag,a0:-inner+bd,seed:9});
 drawKerbStrip(x,-L,L,-mh,K,1);drawKerbStrip(x,-L,L,mh-K,K,-1);
 if(L>=W/2)for(let ex of [-L,L-K])for(let y=-mh,k=0;y<mh;y+=20,k++){x.fillStyle=k%2?PODIUM.cream:PODIUM.navy;x.fillRect(ex,y,K,Math.min(20,mh-y))}
 // The dais border: curved stones in the border course's tone with joints all round, a pale disc under the Seal, then
 // the runners across the border to the Seal's rim (their outer ends at twice the border's radius).
 let Rd=daisR(),ri=Rd-DAIS_W,rw=Math.min(34,inner*.45),n=daisBlocks(Rd);x.fillStyle=GROUND.header;x.beginPath();x.arc(0,0,Rd,0,TAU);x.arc(0,0,ri,0,TAU,true);x.fill('evenodd');
 x.strokeStyle=GROUND.seam;x.lineWidth=1.2;x.beginPath();for(let i=0;i<n;i++){let a=i/n*TAU;x.moveTo(Math.cos(a)*ri,Math.sin(a)*ri);x.lineTo(Math.cos(a)*Rd,Math.sin(a)*Rd)}x.moveTo(Rd,0);x.arc(0,0,Rd,0,TAU);x.stroke();
 x.fillStyle=GROUND.pave;x.beginPath();x.arc(0,0,ri,0,TAU);x.fill();
 for(let s of [-1,1]){let a=Math.max(-L,s<0?-2*Rd:ri-2),b=Math.min(L,s<0?-ri+2:2*Rd);if(b<=a)continue;
  x.fillStyle=PODIUM.cream;x.fillRect(a,-rw/2-3,b-a,rw+6);x.fillStyle=PODIUM.navy;x.fillRect(a,-rw/2,b-a,rw);x.fillStyle='rgba(243,230,200,.4)';x.fillRect(a,-rw/2+4,b-a,1.5);x.fillRect(a,rw/2-5.5,b-a,1.5)}}
// About 22u of border per stone.
function daisBlocks(Rd){return Math.max(12,Math.round(TAU*(Rd-DAIS_W/2)/22))}
// The visual hop over the podium kerb: a critter within KERB_HOP of the kerb strip rises to its height. Drawing only.
const KERB_HOP=12;
function kerbHop(d,h){if(d>=KERB_HOP)return 0;let k=d<=0?1:1-d/KERB_HOP;return h*(.5-.5*Math.cos(k*Math.PI))}
function kerbLift(x,y){if(bootOn)return bootLift(x,y);if(!MEDIAN_HALF||x<-TUNNEL_EXT||x>W+TUNNEL_EXT)return 0;let K=PODIUM_KERB_W,dy=Math.abs(y-H/2),d=Math.abs(dy-(MEDIAN_HALF-K/2))-K/2;
  // X39.10 pass 4: the grass island's kerbs run on to the mouths, and a kerb caps each end of the podium.
  if(dy<MEDIAN_HALF)d=Math.min(d,Math.min(Math.abs(x-K/2),Math.abs(x-W+K/2))-K/2);
  return kerbHop(d,PODIUM_KERB_H)}
// Sport lanes carry a warm tint and chevrons pointing the way the traffic runs.
// X39.10 pass 13: the tint and chevrons run the whole reach, so they carry on past the mouth lines down the ramps.
function drawSportMarkings(x,R=ROAD_REACH){x.save();x.translate(W/2,H/2);x.rotate(ROAD_ANGLE);let c=MAIN_LANES[0],A=Math.floor(R/160)*160;for(let side of [-1,1]){let dir=side;x.fillStyle=PAL.sportTint;x.fillRect(-R,side*c-LANE_WIDTH/2,2*R,LANE_WIDTH);x.strokeStyle=GROUND.chevron;x.lineWidth=5;x.lineJoin='round';x.lineCap='round';for(let a=-A;a<=A;a+=160)for(let o of [0,22]){let tip=a+dir*(o+12);x.beginPath();x.moveTo(tip-dir*16,side*c-16);x.lineTo(tip,side*c);x.lineTo(tip-dir*16,side*c+16);x.stroke()}}x.restore()}
// Furniture in top-down silhouette. Capsules are drawn in their own frame: a runs along the piece, c across it.
function drawObstacle(x,ob){let [sx,sy]=OBSTACLE_SHADOW[ob.cls],L=len(ob.bx-ob.ax,ob.by-ob.ay),angle=L>.01?Math.atan2(ob.by-ob.ay,ob.bx-ob.ax):ROAD_ANGLE,r=ob.r;x.save();x.translate((ob.ax+ob.bx)/2,(ob.ay+ob.by)/2);
 x.fillStyle=PAL.shadow;x.lineCap='round';if(ob.kind==='tree'){x.beginPath();x.arc(sx,sy,r+10,0,TAU);x.fill()}else{x.strokeStyle=PAL.shadow;x.lineWidth=2*r;x.save();x.translate(sx,sy);x.rotate(angle);x.beginPath();x.moveTo(-L/2,0);x.lineTo(L/2+.01,0);x.stroke();x.restore()}
 x.rotate(angle);x.strokeStyle=PAL.ink;x.lineWidth=2.5;
 if(ob.kind==='lamp'){x.fillStyle=PAL.lamp;x.beginPath();x.arc(0,0,r,0,TAU);x.fill();x.stroke();x.fillStyle=PAL.lampHead;x.beginPath();x.arc(0,0,r*.5,0,TAU);x.fill()}
 else if(ob.kind==='kiosk'){let h=r*.76;x.fillStyle=PAL.kiosk;x.beginPath();x.roundRect(-h,-h,2*h,2*h,4);x.fill();x.stroke();x.fillStyle=PAL.kioskTop;x.fillRect(-h+4,-h+4,2*h-8,5)}
 else if(ob.kind==='tree'){let k=Math.floor(previewRand(Math.round(ob.ax*3+ob.ay))*PAL.canopies.length),c=PAL.canopies[k];x.fillStyle=PAL.planter;x.beginPath();x.arc(0,0,r,0,TAU);x.fill();x.stroke();x.fillStyle=c;x.strokeStyle=PAL.ink;x.lineWidth=2.5;x.beginPath();x.arc(0,0,r+7,0,TAU);x.fill();x.stroke();x.strokeStyle='rgba(255,255,255,.85)';x.lineWidth=3.5;x.lineCap='round';x.beginPath();for(let i=0;i<=40;i++){let a=i*.42,d=(r+4)*i/40;i?x.lineTo(Math.cos(a)*d,Math.sin(a)*d):x.moveTo(0,0)}x.stroke()}
 else if(ob.kind==='bench'){x.fillStyle=PAL.benchFrame;x.beginPath();x.roundRect(-L/2-r,-r,L+2*r,2*r,4);x.fill();x.stroke();x.fillStyle=PAL.benchSlat;for(let c of [-r+3,-2,r-7])x.fillRect(-L/2-r+4,c,L+2*r-8,4)}
 else if(ob.kind==='hedge'||ob.kind==='bed'){if(ob.kind==='bed'){x.fillStyle=FLAG_BRICK;x.beginPath();x.roundRect(-L/2-r,-r,L+2*r,2*r,r);x.fill();x.stroke();r-=3}x.fillStyle=PAL.hedge;x.strokeStyle=PAL.hedgeEdge;x.lineWidth=2;x.beginPath();x.roundRect(-L/2-r,-r,L+2*r,2*r,r);x.fill();x.stroke();for(let a=-L/2,i=0;a<=L/2;a+=12,i++){x.fillStyle=PAL.flowers[i%PAL.flowers.length];x.beginPath();x.arc(a,(i%2?3:-3),3.6,0,TAU);x.fill();x.fillStyle='#ffd23f';x.beginPath();x.arc(a,(i%2?3:-3),1.3,0,TAU);x.fill()}}
 else if(ob.kind==='bin'){x.fillStyle=PAL.bin;x.beginPath();x.arc(0,0,r,0,TAU);x.fill();x.stroke();x.fillStyle=PAL.binLid;x.beginPath();x.arc(0,0,r*.62,0,TAU);x.fill()}
 else if(ob.kind==='bollard'){x.fillStyle=PAL.bollard;x.beginPath();x.arc(0,0,r,0,TAU);x.fill();x.stroke();x.fillStyle=PAL.bollardTop;x.beginPath();x.arc(0,0,r*.45,0,TAU);x.fill()}
 else if(ob.kind==='planter'){x.fillStyle=PAL.planterBox;x.beginPath();x.roundRect(-L/2-r,-r,L+2*r,2*r,5);x.fill();x.stroke();x.fillStyle=PAL.soil;x.fillRect(-L/2-r+4,-r+4,L+2*r-8,2*r-8);x.fillStyle=PAL.shrub;x.strokeStyle=PAL.shrubEdge;x.lineWidth=1.5;for(let a=-L/2-r+11;a<=L/2+r-10;a+=17){x.beginPath();x.arc(a,0,7,0,TAU);x.fill();x.stroke()}}
 else if(ob.kind==='cafe'){x.fillStyle=PAL.chair;x.strokeStyle=PAL.ink;x.lineWidth=1.5;for(let k=0;k<4;k++){let a=k*Math.PI/2+Math.PI/4;x.beginPath();x.roundRect(Math.cos(a)*(r-2)-5,Math.sin(a)*(r-2)-5,10,10,3);x.fill();x.stroke()}x.lineWidth=2.5;for(let k=0;k<8;k++){x.fillStyle=PAL.parasol[k%2];x.beginPath();x.moveTo(0,0);x.arc(0,0,r-4,k*TAU/8,(k+1)*TAU/8);x.closePath();x.fill()}x.beginPath();x.arc(0,0,r-4,0,TAU);x.stroke();x.fillStyle=PAL.cafeTable;x.beginPath();x.arc(0,0,3,0,TAU);x.fill()}
 else if(ob.kind==='signal'){x.fillStyle=SIGNAL.head;x.beginPath();x.arc(0,0,r+2,0,TAU);x.fill();x.stroke();x.fillStyle=SIGNAL.visor;x.beginPath();x.arc(0,0,r*.6,0,TAU);x.fill()}
 else if(ob.kind==='xsign'){x.fillStyle=PODIUM.navy;x.beginPath();x.arc(0,0,r+2,0,TAU);x.fill();x.stroke();x.fillStyle=PODIUM.cream;x.beginPath();x.moveTo(0,-r*.7);x.lineTo(r*.7,r*.5);x.lineTo(-r*.7,r*.5);x.closePath();x.fill()}
 else if(ob.kind==='flagpole'){x.fillStyle=FLAG_BRICK;x.fillRect(-r,-r,2*r,2*r);x.strokeRect(-r,-r,2*r,2*r);x.fillStyle=FLAG_CAP;x.fillRect(-r+3,-r+3,2*r-6,2*r-6);x.fillStyle='#ffcf3f';x.beginPath();x.arc(0,0,3.5,0,TAU);x.fill()}
 else if(ob.kind==='bikerack'){x.strokeStyle=PAL.rack;x.lineWidth=3;x.beginPath();x.moveTo(-L/2,0);x.lineTo(L/2,0);x.stroke();let n=Math.max(2,Math.round(L/22)+1);for(let i=0;i<n;i++){let a=-L/2+L*i/(n-1);x.strokeStyle=PAL.rack;x.lineWidth=2.5;x.beginPath();x.moveTo(a,-r);x.lineTo(a,r);x.stroke();if(i%2===0){x.strokeStyle=PAL.bike;x.lineWidth=2;x.beginPath();x.arc(a+4,-r+2,4.5,0,TAU);x.moveTo(a+8.5,r-2);x.arc(a+4,r-2,4.5,0,TAU);x.moveTo(a+4,-r+2);x.lineTo(a+4,r-2);x.stroke()}}}
 x.restore()}
// Crosswalks are faint zebra marks laid out symmetrically either side of each road's centre line, broken by the median
// island like a pedestrian refuge. Visual only; cars never stop for them.
const ZEBRA_PITCH=27,ZEBRA_STRIPE=13,ZEBRA_LENGTH=122,ZEBRA_EDGE=14;
function zebraStripeCentres(road){let out=[];let start=road.main&&MEDIAN_HALF?MEDIAN_HALF+ZEBRA_EDGE:0;for(let a=start+ZEBRA_PITCH/2;a+ZEBRA_STRIPE/2<=road.half-ZEBRA_EDGE;a+=ZEBRA_PITCH)out.push(-a,a);return out}
function drawPedestrianCrossings(x,road){x.save();x.translate(road.x,road.y);x.rotate(ROAD_ANGLE);x.fillStyle=PAL.zebra;let stripes=zebraStripeCentres(road);for(let along of road.crossings)for(let a of stripes)x.fillRect(along-ZEBRA_LENGTH/2,a-ZEBRA_STRIPE/2,ZEBRA_LENGTH,ZEBRA_STRIPE);x.restore()}
// Route distance where a lane comes out of its tunnel mouth (X39.10 pass 4: TUNNEL_EXT past the arena's end).
function tunnelExit(route){for(let s=0;s<route.total;s+=4){let q=pointOnRoute(route,s);if(q.x>=-TUNNEL_EXT&&q.y>=0&&q.x<=W+TUNNEL_EXT&&q.y<=H)return s}return 0}
// Seconds until the next vehicle in a lane shows its nose at the tunnel mouth, counting the one still to be released,
// and that vehicle's type.
function nextEmergence(lane){return nextEmerging(lane).t}
function nextEmerging(lane){lane.exitS??=tunnelExit(lane.route);let q=lane.queue[0],best=q?{t:q.at-trafficClock+(lane.exitS-VEHICLES[q.type].length/2)/speedIn(lane,q.type),type:q.type}:{t:Infinity,type:'car'};for(let car of cars)if(car.route===lane.route&&car.progress+car.length/2<lane.exitS){let t=(lane.exitS-car.progress-car.length/2)/car.speed;if(t<best.t)best={t,type:car.type}}return best}
// The lane at each arena edge brightens carTelegraphLead seconds before a vehicle crosses it, in that vehicle's
// colour, over the tunnel's darkness.
const TELEGRAPH_RGB={car:'255,210,63',truck:'255,138,30',sport:'255,255,255',rush:'255,79,94'};
function drawLaneTelegraph(x,pose,k,scale=1,type='car'){let rgb=TELEGRAPH_RGB[type]||TELEGRAPH_RGB.car;x.save();x.translate(pose.x,pose.y);x.rotate(pose.angle);x.scale(scale,scale);let g=x.createLinearGradient(0,0,190,0);g.addColorStop(0,`rgba(${rgb},${.6*k})`);g.addColorStop(1,`rgba(${rgb},0)`);x.fillStyle=g;x.fillRect(-160,-CAR_WIDTH/2-8,350,CAR_WIDTH+16);x.strokeStyle=`rgba(${rgb},${.9*k})`;x.lineWidth=5;x.lineCap='round';x.lineJoin='round';for(let a of [26,58]){x.beginPath();x.moveTo(a,-11);x.lineTo(a+12,0);x.lineTo(a,11);x.stroke()}x.restore()}
// X39.01: during a rush warning every tunnel mouth pulses red under the per-vehicle glows.
function drawCarTelegraphs(x=ctx){if(wavePhase()==='warn'){let k=.55+.45*Math.sin(performance.now()*.001*TAU*3);for(let lane of trafficLanes)drawLaneTelegraph(x,telegraphPose(lane),k,1,'rush')}for(let lane of trafficLanes){let {t,type}=nextEmerging(lane);if(t<0||t>settings.carTelegraphLead)continue;drawLaneTelegraph(x,telegraphPose(lane),1-t/settings.carTelegraphLead,1,type)}}
// X39.10 pass 4: a lane's glow starts at its tunnel mouth, or, when a tuned camera leaves the mouth off screen, at the
// window's edge, so the warning always shows. Its timing stays the mouth's (nextEmerging). Cached per camera.
function telegraphPose(lane){lane.exitS??=tunnelExit(lane.route);let q=pointOnRoute(lane.route,lane.exitS);if(!cam||!is3D())return q;
 let west=q.x<W/2;if(lane.glowCam!==cam){lane.glowCam=cam;lane.glowX=screenEdgeX(q.y,west)}if(west?lane.glowX>q.x:lane.glowX<q.x)q.x=lane.glowX;return q}
// The ground x on depth z that the steady camera shows 2 px inside the window's west or east edge.
function screenEdgeX(z,west){let lo=west?-GARDEN_EXT-2000:W/2,hi=west?W/2:W+GARDEN_EXT+2000,sx=west?2:cam.cw-2;for(let i=0;i<40;i++){let m=(lo+hi)/2;if(project(m,0,z,true).x<sx)lo=m;else hi=m}return(lo+hi)/2}
// X38.07: the ice-cream truck's roof sign, a cone lying along the trailer with two scoops and a cherry.
function drawConeSign(x,cx,cy){x.save();x.translate(cx,cy);x.lineWidth=2;x.strokeStyle=PAL.ink;x.fillStyle='#e8b979';x.beginPath();x.moveTo(-26,0);x.lineTo(4,-9);x.lineTo(4,9);x.closePath();x.fill();x.stroke();
 x.strokeStyle='rgba(120,70,30,.5)';x.lineWidth=1.2;x.beginPath();for(let a=-18;a<4;a+=7){x.moveTo(a,-6);x.lineTo(a+5,6)}x.stroke();x.lineWidth=2;x.strokeStyle=PAL.ink;
 for(let [sx,c] of [[9,'#a3efd0'],[19,'#ff9fc4']]){x.fillStyle=c;x.beginPath();x.arc(sx,0,9,0,TAU);x.fill();x.stroke()}x.fillStyle='#e8344e';x.beginPath();x.arc(28,-1,3.5,0,TAU);x.fill();x.stroke();
 for(let [a,b,c] of [[8,-4,'#ffd23f'],[12,3,'#8fd3ff'],[18,-5,'#ffffff'],[21,4,'#ffd23f']]){x.fillStyle=c;x.fillRect(a,b,3,1.6)}x.restore()}
// Bright, simplified vehicles stand out against the dark road; the front is +x. Colour codes the danger: lemon taxis
// with a roof sign and checker strips; peach ice-cream semi-trucks (a cone on the trailer roof) (a cab with mirrors and a roof fairing, a hitch, and a ribbed
// trailer on visible wheels); mint 1960s GT sports cars with bulging fenders, a set-back cabin, round headlights, and
// pink stripes from nose to tail. Every drawing stays inside the vehicle's hitbox except wheels and mirrors.
function drawVehicle(x,car,scale=1){if(sprite3D(x))return drawVehicle3D(x,car,scale);let type=car.type||'car',L=VEHICLES[type].length,w=CAR_WIDTH,h=w/2;x.save();x.translate(car.x,car.y);x.rotate(car.angle);x.scale(scale,scale);x.fillStyle=PAL.shadow;x.beginPath();x.roundRect(-L/2+4,-h+6,L,w,10);x.fill();x.strokeStyle=PAL.ink;x.lineWidth=3;x.lineJoin='round';
 if(type==='truck'){let cab=40,gap=6,tl=L-cab-gap;x.fillStyle=PAL.tyre;for(let a of [L/2-13,-L/2+tl-12,-L/2+14,-L/2+32])for(let s of [-1,1])x.fillRect(a-8,s*(h+1)-3,16,6);
  x.fillStyle=PAL.truckBox;x.beginPath();x.roundRect(-L/2,-h,tl,w,3);x.fill();x.stroke();x.fillStyle='rgba(255,255,255,.18)';x.fillRect(-L/2+3,-h+3,tl-6,5);x.strokeStyle='rgba(21,23,26,.28)';x.lineWidth=2;x.beginPath();for(let a=-L/2+13;a<-L/2+tl-6;a+=13){x.moveTo(a,-h+3);x.lineTo(a,h-3)}x.stroke();x.fillStyle='rgba(21,23,26,.35)';x.fillRect(-L/2+2,-h+3,5,w-6);x.fillStyle=PAL.ink;x.fillRect(-L/2+2,-1,5,2);drawConeSign(x,-L/2+tl/2,0);
  x.fillRect(-L/2+tl,-5,gap,10);x.strokeStyle=PAL.ink;x.lineWidth=3;x.fillStyle=PAL.truckCab;x.beginPath();x.roundRect(L/2-cab,-h+1,cab,w-2,7);x.fill();x.stroke();x.fillStyle=PAL.truckFairing;x.beginPath();x.roundRect(L/2-cab+3,-h+5,15,w-10,5);x.fill();x.fillStyle=PAL.carGlass;x.fillRect(L/2-15,-h+5,7,w-10);x.fillStyle=PAL.bumper;x.fillRect(L/2-5,-h+3,5,w-6);x.fillStyle=PAL.ink;for(let s of [-1,1])x.fillRect(L/2-17,s>0?h-1:-h-4,5,5)}
 else if(type==='sport'){let body=()=>{x.beginPath();x.moveTo(-L/2,0);x.quadraticCurveTo(-L/2,-h+3,-L/2+8,-h+1);x.quadraticCurveTo(-L/2+17,-h-1,-L/2+27,-h+2);x.quadraticCurveTo(0,-h+7,L/2-30,-h+2);x.quadraticCurveTo(L/2-19,-h-1,L/2-9,-h+2);x.quadraticCurveTo(L/2+1,-h+7,L/2,0);x.quadraticCurveTo(L/2+1,h-7,L/2-9,h-2);x.quadraticCurveTo(L/2-19,h+1,L/2-30,h-2);x.quadraticCurveTo(0,h-7,-L/2+27,h-2);x.quadraticCurveTo(-L/2+17,h+1,-L/2+8,h-1);x.quadraticCurveTo(-L/2,h-3,-L/2,0);x.closePath()};
  body();x.fillStyle=PAL.sport;x.fill();x.save();x.clip();x.fillStyle=PAL.sportStripe;x.fillRect(-L/2,-7.5,L,5);x.fillRect(-L/2,2.5,L,5);x.restore();body();x.stroke();
  x.fillStyle=PAL.carGlass;x.beginPath();x.moveTo(-2,-h+9);x.lineTo(7,-h+11);x.lineTo(7,h-11);x.lineTo(-2,h-9);x.closePath();x.fill();x.beginPath();x.roundRect(-L/2+20,-h+11,6,w-22,2);x.fill();x.strokeStyle=PAL.ink;x.lineWidth=1.5;x.beginPath();x.roundRect(-L/2+18,-h+8,L/2-9,w-16,7);x.stroke();
  x.fillStyle=PAL.headlight;x.lineWidth=1.5;for(let s of [-1,1]){x.beginPath();x.arc(L/2-7,s*(h-9),3.5,0,TAU);x.fill();x.stroke()}}
 else{x.fillStyle=PAL.car;x.beginPath();x.roundRect(-L/2,-h,L,w,10);x.fill();x.stroke();x.fillStyle=PAL.carGlass;x.fillRect(L/2-30,-h+5,15,w-10);x.fillRect(-L/2+9,-h+7,8,w-14);
  for(let s of [-1,1])for(let i=0,a=-L/2+12;a<L/2-14;i++,a+=4)for(let row=0;row<2;row++){x.fillStyle=(i+row)%2?'#fff':PAL.ink;x.fillRect(a,s>0?h-7+row*2.5:-h+2+row*2.5,4,2.5)}
  x.fillStyle=PAL.taxiSign;x.lineWidth=2;x.beginPath();x.roundRect(-11,-12,9,24,2);x.fill();x.stroke();x.save();x.translate(-6.5,0);x.rotate(-Math.PI/2);x.fillStyle=PAL.ink;x.font='900 7px system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('TAXI',0,.5);x.restore()}
 x.restore()}
