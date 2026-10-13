function placeSpawns(){let across=MAIN_ROAD_HALF+SPAWN_KERB;BASE_TRANSFORMS.forEach((f,i)=>{spawns[i]=f(W/2-SPAWN_ALONG,H/2-across)})}
// Sets the frog's body, the visible arena and the arena canvas from worldZoom. The world is drawn through a ZOOM
// transform; X39.03 sizes the canvas to its on-screen box (sizeArena). Returns whether the zoom changed, so the page
// relays out.
// Player size then scales the body radius alone, with the camera fixed: the hitbox, car hits, wall and furniture
// contact, the drawn frog and its bubbles and the spawn pads all follow it, while speeds, push and lunge stay in world units.
function applyZoom(){let z=settings.worldZoom;W=Math.round(BASE_W/z);H=Math.round(BASE_H/z);PLAYER_R=BASE_PLAYER_R/z*settings.playerSize;SPAWN_R=2*PLAYER_R*PLAYER_VISUAL_SCALE;
 let changed=z!==ZOOM;ZOOM=z;sizeArena();streetGen++;return changed}
// X39.03: the arena canvas renders at its on-screen size × renderDpr() instead of a fixed 2200×1800, so a 1080p screen
// draws about a third of the pixels. RK is canvas pixels per world unit, the transform every arena drawing starts from.
let RK=1;
function sizeArena(){let k=Math.max(.05,arenaW*renderDpr()/W),cw=Math.max(1,Math.round(W*k)),ch=Math.max(1,Math.round(H*k));if(canvas.width!==cw||canvas.height!==ch){canvas.width=cw;canvas.height=ch}RK=cw/W}
// One metre is a car's width over 1.8 m; the frog's drawn diameter reads as a person that wide.
function unitsPerMetre(){return CAR_WIDTH/1.8}
function frogMetres(){return 2*PLAYER_R*PLAYER_VISUAL_SCALE/unitsPerMetre()}
// Walking gaps between the placed furniture pieces, and between each piece and its plaza fence. A gap counts when a
// 1.0× frog fits through it but a 3.0× frog would not, so tight joins such as a lamp at a hedge's end and open space
// are left out; it stays open while the current frog's body (twice the wall radius) fits too.
function furnitureFit(){let width=2*PLAYER_R*PLAYER_VISUAL_SCALE,base=width/settings.playerSize,gaps=[];
 for(let i=0;i<obstacles.length;i++){let a=obstacles[i];gaps.push(fenceV()-Math.abs(a.ay-H/2)-a.r);
  for(let j=i+1;j<obstacles.length;j++){let b=obstacles[j];gaps.push(Math.min(segmentDistance(a.ax,a.ay,b.ax,b.ay,b.bx,b.by),segmentDistance(a.bx,a.by,b.ax,b.ay,b.bx,b.by),segmentDistance(b.ax,b.ay,a.ax,a.ay,a.bx,a.by),segmentDistance(b.bx,b.by,a.ax,a.ay,a.bx,a.by))-a.r-b.r)}}
 gaps=gaps.filter(g=>g>=base&&g<3*base);return{width,total:gaps.length,open:gaps.filter(g=>g>=width).length}}
// World-scale preview: a frog standing in a lane beside a taxi and a truck, at the in-game proportion, with the cropped
// arena on a minimap and the walk from spawn to zone.
function drawScalePreview(){
 let x=$('#scalePreview').getContext('2d'),g=roadClearances(),run=Math.max(0,g.spawnToZone);
 x.clearRect(0,0,500,200);x.fillStyle='#171a1f';x.fillRect(0,0,500,200);
 x.save();miniMapFrame(x);drawMiniMap(x);x.restore();
 // Side panel: two lanes drawn at a scale where the frog keeps one look, so the vehicles grow as the zoom rises.
 let s=.55*ZOOM/1.75,top=14,lane=LANE_WIDTH*s,m=unitsPerMetre();x.save();x.beginPath();x.rect(186,top,306,2*lane);x.clip();x.fillStyle=PAL.road;x.fillRect(186,top,306,2*lane);x.fillStyle=PAL.laneMark;for(let k=186;k<492;k+=62*s)x.fillRect(k,top+lane-1,34*s,2);
 x.translate(186,top);x.scale(s,s);drawVehicle(x,{x:70,y:LANE_WIDTH*.5,angle:0,type:'car'});drawVehicle(x,{x:280,y:LANE_WIDTH*.5,angle:0,type:'truck'});
 drawPlayer(pvFrog(1,90,LANE_WIDTH*1.5),x);x.restore();
 let ty=Math.max(top+2*lane,106)+18;x.font='bold 13px system-ui';x.fillStyle='#eee';x.fillText(`Zoom ${ZOOM.toFixed(2)}× · size ${settings.playerSize.toFixed(2)}× · frog ≈ ${frogMetres().toFixed(1)} m`,186,ty);
 let fit=furnitureFit(),median=2*MEDIAN_HALF,tight=fit.open<fit.total||median&&median<fit.width;x.font='12px system-ui';x.fillStyle=tight?'#ffb36b':'#8d99a7';
 x.fillText(`Frog ${Math.round(fit.width)}u wide · furniture gaps open ${fit.open}/${fit.total}${median?` · median ${median<fit.width?'too narrow':'fits'}`:''}`,186,ty+54);x.fillStyle='#8d99a7';
 [`Lane ${(LANE_WIDTH/m).toFixed(1)} m · taxi ${(CAR_LENGTH/m).toFixed(1)} m · arena ${W}×${H}u`,`Plaza ${Math.round(g.plazaDepth)}u deep · spawn to zone ${Math.round(run)}u ≈ ${(run/settings.moveSpeed).toFixed(1)}s`].forEach((t,i)=>x.fillText(t,186,ty+20+i*17))
}
function segmentDistance(x,y,ax,ay,bx,by){let dx=bx-ax,dy=by-ay,l2=dx*dx+dy*dy,t=l2?clamp(((x-ax)*dx+(y-ay)*dy)/l2,0,1):0;return len(x-ax-dx*t,y-ay-dy*t)}
// Ice stays in the build and activates only when its list has entries. There is no water in this layout. walls holds
// the two building rows (placeFences).
const walls=[],iceZones=[];
function terrainActive(kind){return kind==='ice'&&iceZones.length>0}
const CAR_LENGTH=88,TRUCK_LENGTH=CAR_LENGTH*2,CAR_WIDTH=42,CAR_GAP=28;
// Every lane is 80u wide with an 8u shoulder at each road edge. The avenue has three lanes per carriageway, split by a
// raised median island medianWidth wide on its centre line (none at 0). It is the only road: it runs west–east through
// the arena centre. Lane offsets and the road's half-width follow the setting and are rebuilt with the layout.
const LANE_WIDTH=80,ROAD_SHOULDER=8,BASE_LANES=[40,120,200];
let MEDIAN_HALF=0,MAIN_LANES=BASE_LANES,MAIN_ROAD_HALF=0;
function placeRoad(){MEDIAN_HALF=settings.medianWidth/2;MAIN_LANES=BASE_LANES.map(o=>o+MEDIAN_HALF);MAIN_ROAD_HALF=MAIN_LANES.at(-1)+LANE_WIDTH/2+ROAD_SHOULDER}
// The median island is safe ground: no traffic runs on it, and its kerbs never block movement.
function onMedian(p){return MEDIAN_HALF>0&&Math.abs(p.y-H/2)<=MEDIAN_HALF}
const MAIN_TRAFFIC={speedKey:'taxiSpeed',intervalKey:'carSpawnInterval'};
// Zebra centres along the avenue axis. X39.10 pass 8: one per carriageway, on the centre line (the town hall's portico
// to the Mayor's Seal), in the kerb hedges' centre gap. Drawing only.
const CROSSWALKS=[0];
// Traffic keeps right: eastbound lanes lie below the centre line, westbound above.
const approachDirections=[{x:1,y:0},{x:-1,y:0}];
// Gaps the top-left spawn leaves: the plaza between kerb and fence, and the spawn circle's distance to the kerb and zone.
function roadClearances(){let s=spawns[0],kerb=H/2-MAIN_ROAD_HALF;return{plazaDepth:FENCE_D,spawnToRoad:kerb-s.y-SPAWN_R,spawnToZone:len(W/2-s.x,H/2-s.y)-settings.zoneRadius}}
// Street furniture. Each class is a bit, and each kind of motion lists the classes that stop it. Walking, knockback and
// knockback stop at every class; push lunges pass over Hurdles.
const SOLID=1,LOW=2,HURDLE=4,BLOCK_WALK=SOLID|LOW|HURDLE,BLOCK_LUNGE=SOLID|LOW;
const OBSTACLE_CLASSES={solid:{bit:SOLID,setting:'solidObstacles',label:'Solid'},low:{bit:LOW,setting:'lowWallObstacles',label:'Low wall'},hurdle:{bit:HURDLE,setting:'hurdleObstacles',label:'Hurdle'}};
// One quarter of the layout in road coordinates: u runs along the avenue toward the east from the arena centre, and d
// outward from the avenue's kerb (anchor 'avenue'). Each piece is a capsule from (u0,d) to (u1,d1) of radius r,
// reflected into all four quarters. Furniture is sized against the cars (1 m ≈ 23u) and stands between the kerb and the
// plaza fence (FENCE_D).
// X39.10 pass 10: one authored layout (no density setting), one kind per class, every piece clear of the spawn rings at
// the default zoom and inside |u| 445, where no billboard covers the plaza from the camera. Two pockets per quarter:
// - Inner, between the centre crossing and the spawn: one tree, a slam anchor beside the zone's approach, with walking
//   room to the crossing piece and to the building row. The zebra and the centre line stay open.
// - Outer, between the spawn and the open end: a kerb flower bed (the map's only kerb guard) and a bench backed against
//   the building row, with a channel about two critters wide between them leading out to the open end.
// Past |u| 445 the plazas are open ground with flat detail only (GROUND_DECOR). Pieces that do not fit another zoom are
// hidden.
const OBSTACLE_LAYOUT=[
 {kind:'tree',cls:'solid',anchor:'avenue',d:115,u0:100,r:14},
 {kind:'bed',cls:'hurdle',anchor:'avenue',d:28,u0:370,u1:438,r:9},
 {kind:'bench',cls:'low',anchor:'avenue',d:145,u0:390,u1:430,r:11}
];
// Flat ground detail: drain covers and fallen leaves, placed like the furniture (d from the kerb). Drawing only; nothing
// collides with it. Each entry is reflected into all four quarters. (X39.10 pass 13: pass 10's flagstone band is gone;
// the plazas are flagstones now.)
const GROUND_DECOR=[{kind:'drain',u:250,d:40},{kind:'leaves',u:100,d:115,spread:36},{kind:'drain',u:585,d:70},{kind:'leaves',u:540,d:104,spread:40}];
let obstacles=[],hiddenObstacles=0;
function roadPoint(u,v){return{x:W/2+u,y:H/2+v}}
function obstacleV(piece,d=piece.d){return piece.anchor==='avenue'?-(MAIN_ROAD_HALF+d):-d}
// A piece is hidden when the current layout would put it on a road, within a body's width of a spawn point, or past a
// wall. Back-wall clutter may stand close to the wall, too close for a frog to slip behind it. The zone lies on the
// avenue, so the road test covers it.
// X38.11: nothing stands in the apron past the out-of-bounds line either.
function obstacleWallClearance(){return Math.max(GROUND_EDGE,settings.oobDepth)+2}
function padClearance(){return 2*PLAYER_R*PLAYER_VISUAL_SCALE+4}
function capsuleSamples(ob){let n=Math.max(1,Math.ceil(len(ob.bx-ob.ax,ob.by-ob.ay)/8)),out=[];for(let i=0;i<=n;i++)out.push({x:ob.ax+(ob.bx-ob.ax)*i/n,y:ob.ay+(ob.by-ob.ay)*i/n});return out}
function obstacleFits(ob){let v=Math.abs(ob.v),m=obstacleWallClearance()+ob.r;if(v<MAIN_ROAD_HALF+ob.r+4)return false;for(let d of [ob.ay,ob.by])if(Math.abs(d-H/2)+ob.r>fenceV()-2)return false;
 for(let p of capsuleSamples(ob)){if(p.x<m||p.x>W-m)return false}
 return spawns.every(s=>segmentDistance(s.x,s.y,ob.ax,ob.ay,ob.bx,ob.by)>=ob.r+SPAWN_R+padClearance())}
// X39.10 pass 2 street props, always present and solid whatever the furniture settings (pass 4: the podium's lecterns
// and flags are gone):
// - X39.10 pass 8: at the crossing on each outer kerb, SIGNAL_KERB out from the road's edge and SIGNAL_OFF along from the
//   zebra's centre, a pedestrian signal (signal) on the side its carriageway's traffic comes from (westbound above the
//   centre line, so east of the crossing; eastbound below, west of it) and a crossing sign (xsign) on the other, so each
//   spawn quarter gets one. Both are SIGNAL_R solid; cs points from the piece toward the zebra.
// - The north camps' columns (flagpole, role 'camp'), pulled in from the ends when the layout is too narrow for them: the
//   north plaza's outer pair, each serving one spawn corner (corner, as baseSlot: 0 NW, 1 NE), carry the billboard poles
//   on concrete footings (a bare flagpole on the footing when no board stands there). X39.10 pass 9: the score flagpoles
//   are gone; their spots have trees again (OBSTACLE_LAYOUT).
// X39.10 pass 8: a Hong Kong-style kerbside pole in the billboards' slate, about four critters tall (CROSS_TOP). At its
// top, side by side: on a bracket toward the zebra, a pedestrian head faces the camera behind a cream backplate, two
// lenses (a red standing figure over a green walking one, PED_GAP apart) under shallow visors; on the far side
// (CAR_X out), a vehicle head faces its traffic along the road, never lit. The crossing sign's plate is lower, its top
// about three critters up. A mustard push-button box at hand height on the zebra side. The pedestrian head and the crossing sign's plate lean back SIGNAL_LEAN about their bottom
// edges so they read from the high camera. Everything above FADE_H is a piece's upper part: on the south kerb it is
// drawn each frame and fades to FADE_MIN while a car or critter is behind it on screen (street3D).
const SIGNAL={pole:'#5b6878',head:'#5b6878',plate:'#f3e6c8',visor:'#3e4757',foot:'#cfc6b6',lens:'#2b2733',button:'#e3b23c'},
 SIGNAL_LAMPS=['#ff3344','#ffb020','#5fe08a'],PED_LAMPS=['#ff3344','#5fe08a'],SIGNAL_OFF=70,SIGNAL_KERB=14,SIGNAL_R=7,SIGNAL_LEAN=.6,CROSS_TOP=235,
 PED_HEAD=[47,75,26],PED_X=30,PED_Y=203,PED_GAP=32.5,PED_LENS_R=14.3,PED_FIG=1.3,CAR_HEAD=[23,86,34],CAR_X=18,CAR_Y=192,XSIGN_W=39,XSIGN_Y=154,
 FADE_H=56,FADE_MIN=.35,FADE_T=.15;
// A point (dx, dy, dz from a part's centre) on a part leaned back about its bottom edge, b below its centre.
function leanAt(b,dx,dy,dz){return M4.ch(M4.t(0,-b,0),M4.rx(-SIGNAL_LEAN),M4.t(dx,dy+b,dz))}
function pedHead(dx,dy,dz){return leanAt(PED_HEAD[1]/2,dx,dy,dz)}
// The pedestrian lenses' figures as [shape, x, y, w, h, tilt] in a lens's frame (scaled by PED_FIG): standing (red)
// and walking (green).
const PED_FIGURES=[[['ball',0,6.2,2.3,2.3,0],['box',0,1,4.6,7,0],['box',-3.2,.8,1.4,6.5,0],['box',3.2,.8,1.4,6.5,0],['box',-1.2,-5.8,1.6,7,0],['box',1.2,-5.8,1.6,7,0]],
 [['ball',.8,6.4,2.3,2.3,0],['box',.3,1,4,7,-.15],['box',-2.6,1,1.4,6,-.6],['box',2.6,1.2,1.4,6,.6],['box',-1.5,-5.6,1.6,7.5,-.45],['box',1.9,-5.6,1.6,7.5,.45]]];
// A crossing piece's parts from its foot, as [shape, matrix, size, colour, outline, upper].
function crossParts(ob){let r=ob.r,cs=ob.cs||1,out=[],A=(sh,m,d,col,k,up)=>out.push([sh,m,d,col,k,up]),T=M4.t,lowPole=(rr)=>{A(SHAPE.cyl,T(0,(8+FADE_H)/2,0),[rr,FADE_H-8,rr],SIGNAL.pole,.8,false)};
 if(ob.kind==='signal'){let [hw,hh,hd]=PED_HEAD,R=PED_LENS_R,[cd,ch,cw]=CAR_HEAD,top=CROSS_TOP-6,fx=-cs*(CAR_X+cd/2),H0=(sh,dx,dy,dz,d,col,k)=>A(sh,M4.mul(T(cs*PED_X,PED_Y,0),pedHead(dx,dy,dz)),d,col,k,true);
  A(SHAPE.cyl,T(0,4,0),[r+2,8,r+2],SIGNAL.foot,.8,false);lowPole(r*.6);A(SHAPE.cyl,T(0,(FADE_H+top)/2,0),[r*.6,top-FADE_H,r*.6],SIGNAL.pole,.8,true);
  A(SHAPE.box,T(cs*20,PED_Y-hh/2-2,0),[40,4,7],SIGNAL.pole,.4,true);
  H0(SHAPE.rbox,0,0,-hd/2+1,[hw+11,hh+11,3.5],SIGNAL.plate,.6);H0(SHAPE.rbox,0,0,0,[hw,hh,hd],SIGNAL.head,.8);
  for(let i=0;i<2;i++){let dy=(i?-1:1)*PED_GAP/2;H0(SHAPE.sphere,0,dy,hd/2,[R,R,3],SIGNAL.lens,.4);H0(SHAPE.box,0,dy+R+1.5,hd/2+2,[2*R+4,2.6,4.6],SIGNAL.visor,.5)}
  A(SHAPE.sphere,T(0,top+1,0),[r*.75,3.5,r*.75],SIGNAL.pole,.5,true);A(SHAPE.rbox,T(-cs*CAR_X,CAR_Y,0),[cd,ch,cw],SIGNAL.head,.8,true);
  for(let y of [CAR_Y-28,CAR_Y+28])A(SHAPE.box,T(-cs*5.5,y,0),[5,4,6],SIGNAL.pole,.4,true);
  for(let i=0;i<3;i++){let y=CAR_Y+26*(1-i);A(SHAPE.sphere,T(fx,y,0),[3.2,9.75,9.75],mixc(rgb(SIGNAL_LAMPS[i]),rgb(SIGNAL.lens),.72),.4,true);A(SHAPE.box,T(fx-cs*2,y+11.3,0),[4.7,2.6,22],SIGNAL.visor,.5,true)}
  A(SHAPE.rbox,T(cs*7.5,28,0),[7,11,6],SIGNAL.button,.5,false);A(SHAPE.box,T(cs*7.5,30,3.3),[3,3,1],SIGNAL.visor,0,false)}
 else{let b=XSIGN_W/2,top=XSIGN_Y-b+6,S0=(sh,dx,dy,dz,d,col,k,rot)=>A(sh,M4.ch(T(0,XSIGN_Y,0),leanAt(b,dx,dy,dz),rot||M4.id()),d,col,k,true),nv=PODIUM.navy,cr=PODIUM.cream,f=1.3;
  A(SHAPE.cyl,T(0,3,0),[r+1,6,r+1],SIGNAL.foot,.8,false);lowPole(r*.5);A(SHAPE.cyl,T(0,(FADE_H+top)/2,0),[r*.5,top-FADE_H,r*.5],SIGNAL.pole,.8,true);
  S0(SHAPE.rbox,0,0,-1.4,[XSIGN_W+5,XSIGN_W+5,2.4],cr,.5);S0(SHAPE.rbox,0,0,0,[XSIGN_W,XSIGN_W,3.6],nv,.6);S0(SHAPE.gable,0,-2,2.4,[30,25,1.3],cr,0);
  for(let [sh,x,y,w,h,a] of [['ball',.5,1.6,1.6,1.6,0],['box',.2,-2,2.6,4.6,-.15],['box',-1.1,-6,1.1,4.6,-.45],['box',1.4,-6,1.1,4.6,.45]])S0(SHAPE[sh],x*f,y*f,3.4,[w*f,h*f,1],nv,0,a?M4.rz(a):null)}
 return out}
const CAMP_SPOTS=[{u:-650,d:115,role:'camp',corner:0},{u:650,d:115,role:'camp',corner:1}],
 FLAG_BRICK='#c9704f',FLAG_CAP='#f3e6c8';
function streetProps(){let out=[],m=obstacleWallClearance(),fit=(x,r)=>clamp(x,m+r,W-m-r);
 for(let c of CROSSWALKS)for(let s of [-1,1])for(let [kind,k] of [['signal',-s],['xsign',s]]){let x=fit(W/2+c+k*SIGNAL_OFF,SIGNAL_R),v=MAIN_ROAD_HALF+SIGNAL_KERB;
  out.push({kind,cls:'solid',bit:SOLID,r:SIGNAL_R,v:s*v,ax:x,ay:H/2+s*v,bx:x,by:H/2+s*v,fixed:true,cs:Math.sign(W/2+c-x)||-k})}
 for(let f of CAMP_SPOTS){let x=fit(W/2+f.u,12),y=H/2-(MAIN_ROAD_HALF+f.d);out.push({kind:'flagpole',cls:'solid',bit:SOLID,r:12,v:y-H/2,ax:x,ay:y,bx:x,by:y,fixed:true,role:f.role,corner:f.corner})}return out}
// Heights kept from the old score flagpoles (X39.10 pass 2), which still place the north camps (campPlan): flagLow keeps
// a catwalk over the tallest critter's head, and flagPoleTop is the bare pole's two storeys under the X39.09 cards.
function flagColH(){return Math.round(2.75*PLAYER_R*PLAYER_VISUAL_SCALE)}
function flagLow(){return Math.max(flagColH()+8,3.2*PLAYER_R*PLAYER_VISUAL_SCALE*settings.critterScale+10)}
function flagPoleTop(){return Math.max(2*FACADE_U*buildingUnit(),flagColH()+170)}
function placeObstacles(){obstacles=streetProps();hiddenObstacles=0;for(let piece of OBSTACLE_LAYOUT){let cls=OBSTACLE_CLASSES[piece.cls];if(!settings[cls.setting])continue;let v0=obstacleV(piece),v1=obstacleV(piece,piece.d1??piece.d),u1=piece.u1??piece.u0,onAxis=piece.u0===0&&u1===0;
 for(let su of onAxis?[1]:[1,-1])for(let sv of piece.south?[-1]:[1,-1]){let a=roadPoint(piece.u0*su,v0*sv),b=roadPoint(u1*su,v1*sv),ob={kind:piece.kind,cls:piece.cls,bit:cls.bit,r:piece.r,v:Math.min(Math.abs(v0),Math.abs(v1))*sv,ax:a.x,ay:a.y,bx:b.x,by:b.y};if(obstacleFits(ob))obstacles.push(ob);else hiddenObstacles++}}}
// Each plaza ends at a building row FENCE_D out from the kerb (X38.11: the fence's line, drawBuildings): a permanent
// boundary for walking, knockback and lunges, whatever the furniture settings. The strip behind it is rooftops under the HUD.
const FENCE_D=190;
// X39.10 pass 4: the tunnel mouths stand TUNNEL_EXT past the old arena ends (x 0 and W), just inside the sides of a 16:9
// window at the default camera, and the avenue, its median and both plazas run on to them. The strip between is out
// of bounds (the dashed line stays oobDepth in from x 0 and W). Behind the north building line the town hall's
// gardens run on to GARDEN_EXT, past the window's top corners, where the side decks begin (2D since pass 11). Fixed world units.
const TUNNEL_EXT=180,GARDEN_EXT=560;
// X39.10 pass 11: the underpass. The raised side decks are gone and the town around the arena is at street level. Past
// each mouth line (the top of the ramp, where the traffic timing is still measured) the avenue eases down DECK_H over
// RAMP_LEN (about 1:3 on average) between cream-stone retaining walls RAMP_WALL thick, into a twin-bore portal. The
// town hall's grounds, the south row and the side pavements are laid out GROUNDS_EXT past each arena end, and the
// grounds run back to GROUNDS_BACK behind the north building line. Fixed world units.
const RAMP_LEN=380,RAMP_WALL=12,GROUNDS_EXT=1050,GROUNDS_BACK=-480;
// Distance past the nearer mouth line (0 inside them), the road's height there and its slope dy/dx.
function pastMouth(x){return x<-TUNNEL_EXT?-TUNNEL_EXT-x:x>W+TUNNEL_EXT?x-W-TUNNEL_EXT:0}
function rampY(x){if(bootOn)return 0;let t=Math.min(1,pastMouth(x)/RAMP_LEN);return-DECK_H*t*t*(3-2*t)}
function rampSlope(x){if(bootOn)return 0;let d=pastMouth(x),t=d/RAMP_LEN;if(d<=0||t>=1)return 0;return(x<W/2?1:-1)*DECK_H*6*t*(1-t)/RAMP_LEN}
function fenceV(){return MAIN_ROAD_HALF+FENCE_D}
function placeFences(){let v=fenceV(),x0=-GARDEN_EXT-50,w=W+2*GARDEN_EXT+100;walls.length=0;walls.push({x:x0,y:-50,w,h:H/2-v+50},{x:x0,y:H/2+v,w,h:H/2-v+50})}
function placeLayout(){if(bootOn){bootLayout();return}placeRoad();let changed=applyZoom();placeFences();placeSpawns();placeObstacles();streetGen++;if(changed)layout()}
// Penetration of a circle into one capsule, with the normal pointing out of the obstacle, or null when clear.
function obstacleContact(o,r,ob){let dx=ob.bx-ob.ax,dy=ob.by-ob.ay,l2=dx*dx+dy*dy,t=l2?clamp(((o.x-ob.ax)*dx+(o.y-ob.ay)*dy)/l2,0,1):0,ex=o.x-ob.ax-dx*t,ey=o.y-ob.ay-dy*t,d=len(ex,ey),min=r+ob.r;if(d>=min)return null;return d>.001?{over:min-d,nx:ex/d,ny:ey/d}:{over:min,nx:0,ny:-1}}
function overlapsObstacle(o,r,mask){return obstacles.some(ob=>ob.bit&mask&&obstacleContact(o,r,ob))}
// Push a circle out of every obstacle in mask. Returns the last contact (normal away from the obstacle), or null.
function pushOutOfObstacles(o,r,mask){let hit=null;for(let pass=0;pass<3;pass++){let moved=false;for(let ob of obstacles){if(!(ob.bit&mask))continue;let c=obstacleContact(o,r,ob);if(!c)continue;o.x+=c.nx*(c.over+COLLISION_EPS);o.y+=c.ny*(c.over+COLLISION_EPS);hit={nx:c.nx,ny:c.ny,ob};moved=true}if(!moved)break}return hit}
// A lunge that ends over a Hurdle lands at the nearest clear spot along the lunge line, trying ahead before behind.
function landClearOfHurdle(p){let r=playerWallRadius(p),m=playerWallMargin(p)+r;for(let s=2;s<=260;s+=2)for(let dir of [1,-1]){let q={x:p.x+p.fx*s*dir,y:p.y+p.fy*s*dir};if(q.x<m-sideReach()||q.y<m||q.x>W-m+sideReach()||q.y>H-m||walls.some(w=>pointRect(q.x,q.y,r,w)))continue;if(!overlapsObstacle(q,r,BLOCK_WALK)){p.x=q.x;p.y=q.y;return}}}
