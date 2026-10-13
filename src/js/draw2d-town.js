// Height reads from the shadow: Solids cast long shadows, Low walls short ones, Hurdles barely any.
const OBSTACLE_MAP_COLOR={solid:'#2a2e33',low:'#a4773f',hurdle:'#5f9a4a'};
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
// Ground outside play is dimmed (OUTSIDE_DIM, APRON_DIM).
const OUTSIDE_DIM='rgba(60,45,80,.3)',APRON_DIM='rgba(60,45,80,.2)';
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
// Ground detail sits flat on the paving: a square grate under each planter tree, drain grates, bike bays and small
// leaves in warm autumn tones.
function drawGroundDecor(x){for(let ob of obstacles)if(ob.kind==='tree')drawGrate(x,(ob.ax+ob.bx)/2,(ob.ay+ob.by)/2,2*ob.r+22);
 for(let item of GROUND_DECOR)for(let su of item.u?[1,-1]:[1])for(let sv of item.south?[-1]:[1,-1]){let p=roadPoint(item.u*su,-(MAIN_ROAD_HALF+item.d)*sv);if(p.y<GROUND_EDGE+16||p.y>H-GROUND_EDGE-16)continue;x.save();x.translate(p.x,p.y);
 if(item.kind==='drain'){x.fillStyle=PAL.manhole;x.fillRect(-13,-13,26,26);x.fillStyle='rgba(255,255,255,.12)';for(let s=-9;s<=9;s+=6)x.fillRect(s-1,-10,2,20)}
 else if(item.kind==='bikebay'){x.strokeStyle='rgba(236,230,214,.9)';x.lineWidth=3;x.strokeRect(-46,-26,92,52);x.lineWidth=3.5;x.beginPath();x.arc(-15,6,10,0,TAU);x.moveTo(25,6);x.arc(15,6,10,0,TAU);x.moveTo(-15,6);x.lineTo(-3,-9);x.lineTo(12,-9);x.lineTo(15,6);x.moveTo(-3,-9);x.lineTo(2,6);x.lineTo(12,-9);x.moveTo(-6,-13);x.lineTo(0,-13);x.stroke()}
 else drawLeaves(x,0,0,item.spread,item.u*7+item.d*3+su*11+sv*5);
 x.restore()}}
// Town buildings stand in a continuous row on each plaza's old fence line (the walls in placeFences). Everything is
// sized from the door, a frog's drawn width plus half (buildingUnit, u): doors are DOOR_H_U doors tall, the shop storey
// FACADE_U, shops 2.5–3.5 doors wide and the town hall HALL_U. With a big frog the unit shrinks so the storey always
// leaves ROOF_MIN of roof in the strip. The north row is one building, the town hall.
const SIDE_WALL=24,FACADE_U=1.9,DOOR_H_U=1.5,ROOF_MIN=30,HALL_U=6.4;
const BLD={walls:['#ffd9e6','#fff0c8','#dceeff','#ebe0ff','#ffe2cc','#d9f4e3'],doors:['#8f63b5','#4fa8e0','#e05f92','#3f9d92','#d9902a'],trim:'#fffaf0',plinth:'#cdb9a6',hall:'#fff3e0',hallTrim:'#ead8bb',roofShade:'#5b4d73',chimney:'#c98a6e'};
function buildingUnit(){let dw=1.5*2*PLAYER_R*PLAYER_VISUAL_SCALE,strip=H/2-fenceV();return Math.max(16,Math.min(dw,(strip-ROOF_MIN)/FACADE_U))}
// One row's buildings from the arena centre outward until past x0..x1: the hall-wide middle one first, then shops.
// X39.10 pass 2: the north row is one building, the town hall, from x0 to x1.
function buildingRow(u,x0,x1,row){if(row===0){let a=Math.min(x0,W/2-HALL_U*u/2),b=Math.max(x1,W/2+HALL_U*u/2);return[{x:a,w:b-a,i:0,hall:true}]}let out=[{x:W/2-HALL_U*u/2,w:HALL_U*u,i:0,hall:false}];
 for(let side of [-1,1]){let edge=W/2+side*HALL_U*u/2;for(let i=1;side<0?edge>x0:edge<x1;i++){let w=u*(2.5+Math.floor(previewRand(i*7.7+side*3.3+row*11)*3)*.5);out.push({x:side<0?edge-w:edge,w,i:i*side+row*50,hall:false});edge+=side*w}}
 return out}
