// Height reads from the shadow: Solids cast long shadows, Low walls short ones, Hurdles barely any.
const OBSTACLE_SHADOW={solid:[12,16],low:[5,7],hurdle:[2,3]},OBSTACLE_MAP_COLOR={solid:'#2a2e33',low:'#a4773f',hurdle:'#5f9a4a'};
// X38.10: vehicles come out of the tunnels under the side decks (drawTunnelMouths). The zone lies on the asphalt under
// traffic like road paint; ownership and progress live in the HUD. A vehicle kill shakes the view briefly.
const SHAKE_PX=4,ZONE_PULSE_TIME=.45;
// X39.03 interpolation. Above ~80 Hz the 120 Hz simulation can't land a step on every frame, so players and cars draw
// blended between their last two steps (renderAlpha, from the step accumulator). At 60 Hz and below renderAlpha stays
// 1 and they draw at the latest step, as in X39.02. A jump past LERP_SNAP (a respawn) draws without blending.
let renderAlpha=1;const LERP_SNAP=60,lerpP=[],lerpC=[];
function snapPrev(){for(let p of players){p.ix=p.x;p.iy=p.y}for(let c of cars){c.ix=c.x;c.iy=c.y;c.ia=c.angle}}
function lerpBegin(){lerpP.length=lerpC.length=0;let a=renderAlpha;if(!(a<1))return;
 for(let o of players)if(o.ix!=null&&Math.abs(o.x-o.ix)+Math.abs(o.y-o.iy)<LERP_SNAP){lerpP.push(o,o.x,o.y);o.x=o.ix+(o.x-o.ix)*a;o.y=o.iy+(o.y-o.iy)*a}
 for(let c of cars)if(c.ix!=null&&Math.abs(c.x-c.ix)+Math.abs(c.y-c.iy)<LERP_SNAP){let d=c.angle-c.ia;d-=Math.round(d/TAU)*TAU;lerpC.push(c,c.x,c.y,c.angle);c.x=c.ix+(c.x-c.ix)*a;c.y=c.iy+(c.y-c.iy)*a;c.angle=c.ia+d*a}}
function lerpEnd(){for(let i=0;i<lerpP.length;i+=3){lerpP[i].x=lerpP[i+1];lerpP[i].y=lerpP[i+2]}for(let i=0;i<lerpC.length;i+=4){let c=lerpC[i];c.x=lerpC[i+1];c.y=lerpC[i+2];c.angle=lerpC[i+3]}lerpP.length=lerpC.length=0}
// Vehicles still wholly inside the tunnels, past the mouths, are skipped.
function carOnArena(car){let r=car.length/2+CAR_WIDTH;return car.x>-TUNNEL_EXT-r&&car.x<W+TUNNEL_EXT+r&&car.y>-r&&car.y<H+r}
// Zone states: empty (neutral), one player inside (a soft tint of their colour), contested (slow faint stripes). Each
// fill cue (see updateZone) sends a short pulse of the filler's colour through the tint.
function zoneOwner(){return zoneScorerId>=0?players.find(p=>p.id===zoneScorerId):null}
function drawZoneFloor(){let R=settings.zoneRadius,owner=zoneOwner();drawSeal(ctx,sealR());ctx.save();ctx.beginPath();ctx.arc(W/2,H/2,R,0,TAU);ctx.fillStyle=owner?owner.color+'38':'rgba(255,255,255,.06)';ctx.fill();
 if(zonePulse){ctx.globalAlpha=.4*clamp(zonePulse.t/ZONE_PULSE_TIME,0,1);ctx.fillStyle=zonePulse.color;ctx.fill();ctx.globalAlpha=1}
 ctx.lineWidth=6;ctx.strokeStyle='rgba(236,230,214,.5)';ctx.setLineDash([34,14]);ctx.stroke();ctx.setLineDash([]);
 if(zoneCount>1){ctx.clip();let t=performance.now()*.001,a=.07+.04*Math.sin(t*4);ctx.translate(W/2,H/2);ctx.rotate(Math.PI/4);for(let s=-R-60+(t*20)%60;s<R;s+=60){ctx.fillStyle=`rgba(255,255,255,${a})`;ctx.fillRect(s,-R,30,2*R)}}ctx.restore()}
// X38.07: a crisp ring over the floor decals, so zone ownership reads from the ring and tint, never from blood: cream
// when neutral, the holder's colour when held.
// X39.10 (C8): with the On-critter HUD a contested Seal (RECOUNT!) turns its ring into dashes in the contesting players'
// colours, rotating, under a flickering white rim.
function drawZoneRing(){let R=settings.zoneRadius,owner=zoneOwner();ctx.save();ctx.beginPath();ctx.arc(W/2,H/2,R,0,TAU);ctx.lineWidth=7;ctx.strokeStyle='rgba(26,20,24,.55)';ctx.stroke();
 if(critterHud()&&zoneCount>1){let cs=players.filter(inZone).map(p=>p.color),n=Math.max(2,cs.length),seg=22,now=performance.now();ctx.lineWidth=5;ctx.setLineDash([seg,seg*(n-1)]);cs.forEach((c,i)=>{ctx.lineDashOffset=-now*.04+i*seg;ctx.strokeStyle=c;ctx.stroke()});ctx.setLineDash([]);
  ctx.globalAlpha=.3+.3*Math.sin(now*.03);ctx.lineWidth=2.5;ctx.strokeStyle='#fff';ctx.beginPath();ctx.arc(W/2,H/2,R+6,0,TAU);ctx.stroke()}
 else{ctx.lineWidth=3.5;ctx.strokeStyle=owner?owner.color:'#fffaf0';ctx.stroke()}ctx.restore()}
// Spawn points are small circles in the owner's colour with a P# tag (the respawn countdown while dead); empty slots
// show a faint dashed ring.
function drawSpawn(i){let p=players.find(q=>q.baseSlot===i);drawSpawnPad(ctx,spawns[i],p,p?(p.alive?p.name.split(' ')[0]:p.respawn.toFixed(1)):'')}
// Pads, rings and labels are drawn in a 1/ZOOM frame so they keep their on-screen size, like the frogs.
function frogFrame(x,at){x.translate(at.x,at.y);x.scale(1/ZOOM,1/ZOOM)}
function drawSpawnPad(x,s,p,label){x.save();frogFrame(x,s);x.beginPath();x.arc(0,0,SPAWN_R*ZOOM,0,TAU);if(p){x.fillStyle=p.color+'40';x.fill();x.strokeStyle=p.color;x.lineWidth=5;x.stroke()}else{x.strokeStyle='#a19c90';x.lineWidth=4;x.setLineDash([8,8]);x.stroke()}x.restore();if(!p)return;drawRespawnOverlay(x,p);
 x.save();frogFrame(x,s);x.textAlign='center';x.textBaseline='middle';x.font='900 26px system-ui,sans-serif';x.lineWidth=5;x.strokeStyle=PAL.ink;x.strokeText(label,0,0);x.fillStyle=p.alive?'#fff':p.color;x.fillText(label,0,0);x.restore()}
// X39.03: streetGen bumps whenever the layout or arena canvas may have changed, so street drawings keyed on it rebuild.
let streetGen=0;
// X38.09: the street draws into a region R in world units. The arena layer uses the arena itself (R omitted). The
// backdrop passes the window's region: X38.10's raised decks cover both sides over the tunnels and X38.11's building
// rows run on under them to the window's edge. The arena canvas covers its own part of the backdrop, so the two meet
// without a seam. X38.11 readability: the play floor is the only undimmed ground; the rooftops, the decks and the
// apron past each out-of-bounds line are dimmed (OUTSIDE_DIM, APRON_DIM), and every hard edge is raised and shaded.
const OUTSIDE_DIM='rgba(60,45,80,.3)',APRON_DIM='rgba(60,45,80,.2)';
function drawStreet(x,R){let ext=!!R;R??={x0:0,y0:0,x1:W,y1:H};let roads=roadStrips(),reach=ext?Math.max(ROAD_REACH,W/2-R.x0,R.x1-W/2)+60:ROAD_REACH,far=Math.max(H/2-R.y0,R.y1-H/2)+10;
 drawGround(x,R);for(let road of roads)drawPlazas(x,road,reach,far);for(let road of roads)drawSidewalks(x,road,reach);for(let road of roads)drawRoad(x,road,reach);for(let road of roads)drawPedestrianCrossings(x,road);drawSportMarkings(x,reach);
 if(!ext)drawGroundDecor(x);drawSideEdges(x);drawBuildings(x,R);if(ext)drawDecks(x,R);else{drawDeckShadows(x);for(let ob of obstacles)drawObstacle(x,ob)}}
// X39.10 pass 13: a flush planted bed on the paving grid (pass 4's oval stickers are gone): a stone edge in the header
// tone around soil with soft clumps and a few flowers, or a grass plot in the lawn. Flat, so it reads as ground.
function drawBed(x,u,v,w,h,kind,seed){x.fillStyle=GROUND.header;x.fillRect(u,v,w,h);x.fillStyle=GROUND.litEdge;x.fillRect(u,v+h-1.5,w,1.5);x.fillStyle=GROUND.seam;x.fillRect(u+w-1.2,v,1.2,h);
 if(kind==='grass'){drawLawn(x,u+5,v+5,u+w-5,v+h-5);return}x.fillStyle=GROUND.soil;x.fillRect(u+5,v+5,w-10,h-10);
 for(let i=0,n=Math.round(w*h/160);i<n;i++){let a=u+8+cellRand(i,seed,51)*(w-16),b=v+8+cellRand(i,seed,52)*(h-16),r=5+cellRand(i,seed,53)*4;x.fillStyle=cellRand(i,seed,54)<.5?GROUND.bed:shadeCol(GROUND.bed,-.12);x.beginPath();x.arc(a,b,r,0,TAU);x.fill()}
 for(let i=0,n=Math.round(w*h/500);i<n;i++){x.fillStyle=GROUND.flowers[i%GROUND.flowers.length];x.beginPath();x.arc(u+9+cellRand(i,seed,55)*(w-18),v+9+cellRand(i,seed,56)*(h-18),2.4,0,TAU);x.fill()}}
// A scatter of fallen leaves in muted autumn tones.
function drawLeaves(x,px,py,spread,seed){for(let i=0;i<7;i++){let a=cellRand(i,seed,61)*TAU,rr=Math.sqrt(cellRand(i,seed,62))*spread;x.save();x.translate(px+Math.cos(a)*rr,py+Math.sin(a)*rr);x.rotate(cellRand(i,seed,63)*TAU);x.fillStyle=PAL.leaves[i%PAL.leaves.length];x.beginPath();x.ellipse(0,0,5,2.6,0,0,TAU);x.fill();x.restore()}}
// A square tree grate set in the paving under a planter tree.
function drawGrate(x,px,py,size){let h=size/2;x.fillStyle=GROUND.header;x.fillRect(px-h,py-h,size,size);x.fillStyle=GROUND.grate;x.fillRect(px-h+4,py-h+4,size-8,size-8);x.strokeStyle='rgba(255,250,240,.18)';x.lineWidth=1.5;x.beginPath();for(let r=8;r<h-4;r+=6)x.rect(px-r,py-r,2*r,2*r);x.stroke()}
// X38.10 side decks: past each end of the arena a raised paved park covers the avenue, which runs on under it in a
// tunnel. Only flat things lie on it (grass and flower beds, leaves, a hopscotch; X39.10 pass 5: a lawn over the tunnel
// instead of vent grilles). Its edge facing the arena is a stone coping; the arena layer draws the shadow
// it casts (drawDeckShadows) and the dark tunnel mouths the traffic comes out of (drawTunnelMouths).
const DECK_COPING=16;
function drawDecks(x,R){let road=roadStrips()[0],E=TUNNEL_EXT;for(let side of [-1,1]){let x0=side<0?R.x0:W+E,x1=side<0?-E:R.x1;if(x1<=x0)continue;x.save();x.beginPath();x.rect(x0,R.y0,x1-x0,R.y1-R.y0);x.clip();
  // X39.10 pass 5: the whole deck top is one mown lawn, over the road and beside it, with soil beds (deckBeds) that
  // decks3D plants.
  drawGround(x,{x0,y0:R.y0,x1,y1:R.y1});
  x.fillStyle=TUN.soil;for(let [d0,d1,z0,z1] of deckBeds())x.fillRect(side<0?-d1:W+d0,z0,d1-d0,z1-z0);
  x.fillStyle=OUTSIDE_DIM;x.fillRect(x0,R.y0,x1-x0,R.y1-R.y0);
  // X38.11: the coping is a raised wall: a lit top, a darker face toward the arena and a dark lip at its foot.
  let ex=side<0?-E-DECK_COPING:W+E,face=side<0?ex+DECK_COPING-5:ex;x.fillStyle='#e6d3b2';x.fillRect(ex,R.y0,DECK_COPING,R.y1-R.y0);x.fillStyle='rgba(255,255,255,.55)';x.fillRect(side<0?ex:ex+DECK_COPING-3,R.y0,3,R.y1-R.y0);x.fillStyle='#b39a74';x.fillRect(face,R.y0,5,R.y1-R.y0);x.fillStyle='rgba(60,40,30,.45)';x.fillRect(side<0?ex+DECK_COPING-1.5:ex,R.y0,1.5,R.y1-R.y0);
  x.restore()}}
// The decks' shadow on the arena's own ends, under everything that moves.
function drawDeckShadows(x){for(let side of [-1,1]){let e=side<0?0:W,g=x.createLinearGradient(e,0,e-side*22,0);g.addColorStop(0,'rgba(40,24,50,.32)');g.addColorStop(1,'rgba(40,24,50,0)');x.fillStyle=g;x.fillRect(side<0?0:W-22,0,22,H)}}
// The tunnel mouths, drawn over the traffic each frame: the road darkens toward each arena end, so vehicles come out of
// the dark under the deck. The telegraph glow is drawn over it.
function drawTunnelMouths(x=ctx){let road=roadStrips()[0];x.save();x.beginPath();x.rect(-10,road.y-road.half,W+20,2*road.half);x.clip();for(let side of [-1,1]){let e=side<0?0:W,g=x.createLinearGradient(e,0,e-side*120,0);g.addColorStop(0,'rgba(14,8,22,.88)');g.addColorStop(.35,'rgba(14,8,22,.45)');g.addColorStop(1,'rgba(14,8,22,0)');x.fillStyle=g;x.fillRect(side<0?-10:W-120,road.y-road.half,130,2*road.half)}x.restore()}
// Ground detail sits flat on the paving: square drain grates and small leaves in warm autumn tones.
// X39.10 pass 13: each planter tree stands in a square grate in the paving.
function drawGroundDecor(x){for(let ob of obstacles)if(ob.kind==='tree')drawGrate(x,(ob.ax+ob.bx)/2,(ob.ay+ob.by)/2,2*ob.r+22);
 for(let item of GROUND_DECOR)for(let su of item.u?[1,-1]:[1])for(let sv of item.south?[-1]:[1,-1]){let p=roadPoint(item.u*su,-(MAIN_ROAD_HALF+item.d)*sv);if(p.y<GROUND_EDGE+16||p.y>H-GROUND_EDGE-16)continue;x.save();x.translate(p.x,p.y);
 if(item.kind==='drain'){x.fillStyle=PAL.manhole;x.fillRect(-13,-13,26,26);x.fillStyle='rgba(255,255,255,.12)';for(let s=-9;s<=9;s+=6)x.fillRect(s-1,-10,2,20)}
 else if(item.kind==='bikebay'){x.strokeStyle='rgba(236,230,214,.9)';x.lineWidth=3;x.strokeRect(-46,-26,92,52);x.lineWidth=3.5;x.beginPath();x.arc(-15,6,10,0,TAU);x.moveTo(25,6);x.arc(15,6,10,0,TAU);x.moveTo(-15,6);x.lineTo(-3,-9);x.lineTo(12,-9);x.lineTo(15,6);x.moveTo(-3,-9);x.lineTo(2,6);x.lineTo(12,-9);x.moveTo(-6,-13);x.lineTo(0,-13);x.stroke()}
 else drawLeaves(x,0,0,item.spread,item.u*7+item.d*3+su*11+sv*5);
 x.restore()}}
// X38.11 buildings: a continuous row of town buildings stands on each plaza's old fence line (the walls in placeFences).
// Everything is sized from the door, a frog's drawn width plus half (buildingUnit, u): doors are DOOR_H_U doors tall,
// the shop storey FACADE_U, shops 2.5–3.5 doors wide and the town hall HALL_U. With a big frog the unit shrinks so the
// storey always leaves ROOF_MIN of roof in the strip. The camera looks north, so the top row shows its shopfronts and
// the bottom row only its roofs and eaves. Roofs are outside play and drawn dimmed. The town hall stands top-centre
// (X39.10 pass 2: the whole top row, its centre block the old hall),
// its doors either side of a plain pediment bay the match clock sits on. Light comes from the top-left: the façades
// cast a short shadow onto the lawn, and the bottom eaves darken the ground just in front of them.
const PLAZA_TILE=34,SIDE_WALL=24,FACADE_U=1.9,DOOR_H_U=1.5,ROOF_MIN=30,HALL_U=6.4;
const BLD={walls:['#ffd9e6','#fff0c8','#dceeff','#ebe0ff','#ffe2cc','#d9f4e3'],doors:['#8f63b5','#4fa8e0','#e05f92','#3f9d92','#d9902a'],trim:'#fffaf0',plinth:'#cdb9a6',hall:'#fff3e0',hallTrim:'#ead8bb',roofShade:'#5b4d73',chimney:'#c98a6e'};
function buildingUnit(){let dw=1.5*2*PLAYER_R*PLAYER_VISUAL_SCALE,strip=H/2-fenceV();return Math.max(16,Math.min(dw,(strip-ROOF_MIN)/FACADE_U))}
// One row's buildings from the arena centre outward until past x0..x1: the hall-wide middle one first, then shops.
// X39.10 pass 2: the north row is one building, the town hall, from x0 to x1.
function buildingRow(u,x0,x1,row){if(row===0){let a=Math.min(x0,W/2-HALL_U*u/2),b=Math.max(x1,W/2+HALL_U*u/2);return[{x:a,w:b-a,i:0,hall:true}]}let out=[{x:W/2-HALL_U*u/2,w:HALL_U*u,i:0,hall:false}];
 for(let side of [-1,1]){let edge=W/2+side*HALL_U*u/2;for(let i=1;side<0?edge>x0:edge<x1;i++){let w=u*(2.5+Math.floor(previewRand(i*7.7+side*3.3+row*11)*3)*.5);out.push({x:side<0?edge-w:edge,w,i:i*side+row*50,hall:false});edge+=side*w}}
 return out}
function roofColor(b){return hexMix(PAL.roofs[Math.floor(previewRand(b.i*5.3+2)*PAL.roofs.length)],BLD.roofShade,.38)}
function drawBuildings(x,R){let u=buildingUnit(),v=fenceV(),yT=H/2-v,yB=H/2+v,F=FACADE_U*u,top=R.y0-10,bot=R.y1+10;x.save();
 // Top row: roofs, then façades, then their shadow on the lawn.
 for(let b of buildingRow(u,R.x0,R.x1,0)){drawRoof(x,b,u,top,yT-F,false);if(b.hall)drawTownHall(x,b,u,yT,F);else drawShopfront(x,b,u,yT,F)}
 let g=x.createLinearGradient(0,yT,0,yT+.3*u);g.addColorStop(0,'rgba(45,25,75,.3)');g.addColorStop(1,'rgba(45,25,75,0)');x.fillStyle=g;x.fillRect(R.x0,yT,R.x1-R.x0,.3*u);
 // Bottom row: roofs seen from above, a thick eave lip on the building line and a soft dark band in front of it.
 for(let b of buildingRow(u,R.x0,R.x1,1))drawRoof(x,b,u,yB,bot,true);
 g=x.createLinearGradient(0,yB,0,yB-.32*u);g.addColorStop(0,'rgba(45,25,75,.3)');g.addColorStop(1,'rgba(45,25,75,0)');x.fillStyle=g;x.fillRect(R.x0,yB-.32*u,R.x1-R.x0,.32*u);
 x.restore()}
// A roof from y0 to y1: tile courses, a lit eave on the building-line side, a party-wall line and the odd chimney.
function drawRoof(x,b,u,y0,y1,south){if(y1<=y0)return;let c=roofColor(b),h=previewRand(b.i*9.1+4),eave=south?y0:y1;
 x.fillStyle=c;x.fillRect(b.x,y0,b.w,y1-y0);x.fillStyle='rgba(30,20,45,.13)';for(let y=south?y0+.3*u:y1-.3*u;south?y<y1:y>y0;y+=(south?1:-1)*.2*u)x.fillRect(b.x,y,b.w,.035*u);
 x.fillStyle='rgba(30,20,45,.28)';x.fillRect(b.x+b.w-.05*u,y0,.05*u,y1-y0);
 if(south){let ry=y0+.9*u;if(ry<y1){x.fillStyle='rgba(30,20,45,.16)';x.fillRect(b.x,y0,b.w,ry-y0);x.fillStyle='rgba(255,255,255,.14)';x.fillRect(b.x,ry,b.w,y1-ry);x.fillStyle=hexMix(c,'#ffffff',.25);x.fillRect(b.x,ry-.05*u,b.w,.1*u)}x.fillStyle=hexMix(c,'#2a1e33',.4);x.fillRect(b.x,y0,b.w,.18*u);x.fillStyle='rgba(255,255,255,.35)';x.fillRect(b.x,y0+.18*u,b.w,.03*u)}
 else{x.fillStyle='rgba(255,255,255,.32)';x.fillRect(b.x,eave-.06*u,b.w,.06*u)}
 if(h>.45&&!b.hall){let cx=b.x+b.w*(.2+.6*previewRand(b.i*2.9)),cy=south?y0+.55*u:y1-.75*u;if(cy-.2*u>y0&&cy+.45*u<y1){x.fillStyle='rgba(30,20,45,.3)';x.fillRect(cx+.06*u,cy+.06*u,.3*u,.4*u);x.fillStyle=hexMix(BLD.chimney,BLD.roofShade,.3);x.fillRect(cx,cy,.3*u,.4*u);x.fillStyle='rgba(30,20,45,.45)';x.fillRect(cx+.05*u,cy+.04*u,.2*u,.12*u)}}}
// A shopfront from yL-F up to the building line yL: plinth, cornice, a door at one end, a shop window across the
// rest and a striped awning over both.
function drawShopfront(x,b,u,yL,F){let h=previewRand(b.i*3.1+.5),wall=BLD.walls[Math.floor(h*BLD.walls.length)],door=BLD.doors[Math.floor(previewRand(b.i*1.7+9)*BLD.doors.length)],awn=PAL.awnings[Math.floor(previewRand(b.i*4.3+1)*PAL.awnings.length)],X=b.x,Wd=b.w,dh=DOOR_H_U*u,left=h<.5;
 x.fillStyle=wall;x.fillRect(X,yL-F,Wd,F);x.fillStyle='rgba(255,255,255,.35)';x.fillRect(X,yL-F,.05*u,F);x.fillStyle='rgba(60,40,70,.22)';x.fillRect(X+Wd-.07*u,yL-F,.07*u,F);
 x.fillStyle=BLD.trim;x.fillRect(X,yL-F,Wd,.12*u);x.fillStyle='rgba(60,40,70,.2)';x.fillRect(X,yL-F+.12*u,Wd,.04*u);
 x.fillStyle=BLD.plinth;x.fillRect(X,yL-.12*u,Wd,.12*u);
 let dx=left?X+.3*u:X+Wd-1.3*u,wx0=left?dx+u+.25*u:X+.25*u,wx1=left?X+Wd-.25*u:dx-.25*u,wy0=yL-dh+.12*u,wy1=yL-.4*u;
 if(wx1-wx0>.4*u){x.fillStyle=BLD.trim;x.fillRect(wx0-.06*u,wy0-.06*u,wx1-wx0+.12*u,wy1-wy0+.18*u);x.fillStyle=PAL.glass;x.fillRect(wx0,wy0,wx1-wx0,wy1-wy0);x.fillStyle='rgba(255,255,255,.4)';x.beginPath();x.moveTo(wx0+.15*u,wy1);x.lineTo(wx0+.45*u,wy0);x.lineTo(wx0+.6*u,wy0);x.lineTo(wx0+.3*u,wy1);x.fill();x.fillStyle=BLD.trim;let n=Math.max(1,Math.round((wx1-wx0)/u));for(let k=1;k<n;k++)x.fillRect(wx0+(wx1-wx0)*k/n-.03*u,wy0,.06*u,wy1-wy0)}
 drawDoor(x,dx,yL,u,dh,door);
 let ay=yL-dh-.24*u,ah=.22*u,sx0=Math.min(dx,wx0)-.12*u,sx1=Math.max(dx+u,wx1)+.12*u,n=Math.max(3,Math.round((sx1-sx0)/(.3*u)));x.fillStyle='rgba(45,25,75,.25)';x.fillRect(sx0,ay+ah,sx1-sx0,.1*u);
 for(let k=0;k<n;k++){let a=sx0+(sx1-sx0)*k/n,w=(sx1-sx0)/n;x.fillStyle=k%2?'#fff3e0':awn;x.fillRect(a,ay,w,ah);x.beginPath();x.arc(a+w/2,ay+ah,w/2,0,Math.PI);x.fill()}}
function drawDoor(x,dx,yL,u,dh,color){x.fillStyle=BLD.trim;x.fillRect(dx-.07*u,yL-dh-.07*u,u+.14*u,dh+.07*u);x.fillStyle=color;x.fillRect(dx,yL-dh,u,dh);x.fillStyle='rgba(255,255,255,.18)';x.fillRect(dx,yL-dh,.08*u,dh);x.fillStyle=PAL.glass;x.fillRect(dx+.2*u,yL-dh+.15*u,.6*u,.45*u);x.fillStyle='rgba(30,20,45,.25)';x.fillRect(dx+.2*u,yL-dh*.45,.6*u,.04*u);x.fillStyle=PAL.lampHead;x.beginPath();x.arc(dx+.8*u,yL-dh*.48,.06*u,0,TAU);x.fill()}
// The town hall: cream plaster with pilasters, a door either side of a plain central bay framed as a sign board (the
// match clock covers it), a cornice and a step along its foot.
// X39.10 pass 2: the hall runs the whole north row. Its wings either side of the centre block (the old hall, drawn
// over them) are plaster in pilastered bays of about HALL_BAY doors, a tall arched window in each and a door under a
// fanlight in each wing's middle bay, under one cornice, on one step.
const HALL_BAY=1.45;
function hallBays(b,u){let cx=W/2,hw=HALL_U*u/2,out=[];for(let s of [-1,1]){let a=cx+s*hw,e=s<0?b.x:b.x+b.w,L=Math.abs(e-a);if(L<.8*u)continue;let n=Math.max(1,Math.floor(L/(HALL_BAY*u)));out.push({s,a,n,w:L/n,door:n>=3?Math.floor(n/2):-1})}return out}
function hallWings2D(x,b,u,yL,F){let dh=DOOR_H_U*u;x.fillStyle=BLD.hall;x.fillRect(b.x,yL-F,b.w,F);
 for(let g of hallBays(b,u)){x.fillStyle=BLD.hallTrim;for(let k=0;k<=g.n;k++)x.fillRect(g.a+g.s*g.w*k-.08*u,yL-F,.16*u,F);
  for(let k=0;k<g.n;k++){let mx=g.a+g.s*g.w*(k+.5);if(k===g.door){drawDoor(x,mx-u/2,yL,u,dh,'#6b528c');x.fillStyle=BLD.trim;x.beginPath();x.arc(mx,yL-dh-.07*u,u/2+.07*u,Math.PI,0);x.fill();x.fillStyle=PAL.glass;x.beginPath();x.arc(mx,yL-dh,u/2-.08*u,Math.PI,0);x.fill();continue}
   let w=.31*u,y0=yL-.42*u,y1=yL-dh+.2*u;x.fillStyle=BLD.trim;x.fillRect(mx-w-.06*u,y1,2*w+.12*u,y0-y1+.06*u);x.beginPath();x.arc(mx,y1,w+.06*u,Math.PI,0);x.fill();x.fillStyle=PAL.glass;x.fillRect(mx-w,y1,2*w,y0-y1);x.beginPath();x.arc(mx,y1,w,Math.PI,0);x.fill();
   x.fillStyle=BLD.trim;x.fillRect(mx-.025*u,y1-w,.05*u,y0-y1+w);x.fillRect(mx-w,(y0+y1)/2-.025*u,2*w,.05*u);x.fillRect(mx-w-.12*u,y0,2*w+.24*u,.08*u)}}
 x.fillStyle=BLD.trim;x.fillRect(b.x,yL-F,b.w,.16*u);x.fillStyle='rgba(60,40,70,.22)';x.fillRect(b.x,yL-F+.16*u,b.w,.05*u);x.fillStyle=BLD.plinth;x.fillRect(b.x,yL-.14*u,b.w,.14*u)}
function drawTownHall(x,b,u,yL,F){hallWings2D(x,b,u,yL,F);let X=W/2-HALL_U*u/2,Wd=HALL_U*u,dh=DOOR_H_U*u,cx=W/2;
 x.fillStyle=BLD.hall;x.fillRect(X,yL-F,Wd,F);x.fillStyle=BLD.hallTrim;for(let k=0;k<=6;k++){let px=X+Wd*k/6-.09*u;x.fillRect(Math.max(X,px),yL-F,.18*u,F)}
 x.fillStyle='rgba(60,40,70,.22)';x.fillRect(X+Wd-.08*u,yL-F,.08*u,F);
 x.fillStyle=BLD.trim;x.fillRect(X-.1*u,yL-F,Wd+.2*u,.16*u);x.fillStyle='rgba(60,40,70,.22)';x.fillRect(X-.1*u,yL-F+.16*u,Wd+.2*u,.05*u);
 let bw=2.3*u,by0=yL-F+.35*u,by1=yL-.3*u;x.fillStyle=BLD.trim;x.fillRect(cx-bw/2,by0,bw,by1-by0);x.strokeStyle=BLD.hallTrim;x.lineWidth=.08*u;x.strokeRect(cx-bw/2+.12*u,by0+.12*u,bw-.24*u,by1-by0-.24*u);
 for(let s of [-1,1]){let dx=cx+s*1.95*u-u/2;drawDoor(x,dx,yL,u,dh,'#6b528c');x.fillStyle=BLD.trim;x.beginPath();x.arc(dx+u/2,yL-dh-.07*u,u/2+.07*u,Math.PI,0);x.fill();x.fillStyle=PAL.glass;x.beginPath();x.arc(dx+u/2,yL-dh,u/2-.08*u,Math.PI,0);x.fill()}
 x.fillStyle=BLD.plinth;x.fillRect(X,yL-.14*u,Wd,.14*u);x.fillStyle='rgba(255,255,255,.4)';x.fillRect(X,yL-.14*u,Wd,.03*u)}
