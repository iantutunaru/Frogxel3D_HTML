// ---------- Campaign HQ: floor and static art ----------
// Painted wood and paper in flat colours, lit by the scene. Value hierarchy: a clean mid-toned plank floor; dark,
// desaturated décor at the edges (the walls, the outside); anything usable lit and saturated; the lit front door the
// brightest thing in the frame, centre-back. Outside the shopfront the avenue's pavement and road show through the
// windows and over the back wall.
const HQC={plank:'#c99d6e',plankD:'#b88c5f',seam:'rgba(92,58,34,.22)',rug:'#c97b7f',rugD:'#a85f66',rugL:'#e6b3a8',out:'#3f3340',wall:'#7d6b80',wallD:'#5e4c63',
 wainscot:'#4f3d55',trim:'#e9dcc4',trimD:'#b9a88e',frame:'#f3e6c8',door:'#ffcf5a',doorGlow:'#fff3c2',wood:'#a8774f',woodD:'#7d5638',rail:'#c9ced8',cream:'#fff6e2',
 navy:PODIUM.navy,red:'#e0606e',gold:'#e0a92e'};
// The floor texture over hqFloorSpan in world units (buildBootFloor3D's frame): the dark surround, the avenue outside
// the back wall, the plank floor, the rug at the drop spots and the door's warm light on the boards.
function hqFloor3D(){let E=TUNNEL_EXT,[y0,y1]=floorSpan(),c=document.createElement('canvas');c.width=Math.round((W+2*E)*FLOOR_S);c.height=Math.round((y1-y0)*FLOOR_S);
 let x=c.getContext('2d');x.scale(FLOOR_S,FLOOR_S);x.translate(E,-y0);hqDrawFloor(x,-E,W+E,y0,y1);return c}
function hqDrawFloor(x,X0,X1,Y0,Y1){let q=hqPlan(),T=HQ_WALL_T;
 x.fillStyle=HQC.out;x.fillRect(X0,Y0,X1-X0,Y1-Y0);
 // Outside the shopfront: the pavement with its joints, the kerb, the avenue's road with its edge line.
 {let pv=q.y0-T-70,kb=pv-8;x.fillStyle=GROUND.pave;x.fillRect(X0,pv,X1-X0,q.y0-T-pv);x.strokeStyle=PAL.sidewalkJoint;x.lineWidth=2;
  for(let X=q.cx-1000;X<X1;X+=46){x.beginPath();x.moveTo(X,pv);x.lineTo(X,q.y0-T);x.stroke()}x.fillStyle=GROUND.kerb;x.fillRect(X0,kb,X1-X0,8);
  x.fillStyle=GROUND.road;x.fillRect(X0,Y0,X1-X0,kb-Y0);x.fillStyle=GROUND.mark;x.fillRect(X0,kb-14,X1-X0,4)}
 // The planks: rows across the room, staggered joints, each row a shade off its neighbours; a faint seam between.
 x.save();x.beginPath();x.rect(q.x0,q.y0,q.w,q.d);x.clip();let ph=24;
 for(let r=0,y=q.y0;y<q.y1;r++,y+=ph){x.fillStyle=r%3===1?HQC.plankD:r%3===2?mixHex(HQC.plank,HQC.plankD,.5):HQC.plank;x.fillRect(q.x0,y,q.w,ph);
  x.fillStyle=HQC.seam;x.fillRect(q.x0,y,q.w,1.4);let off=previewRand(r*3.7)*140;for(let X=q.x0-off;X<q.x1;X+=140+previewRand(r+X)*60)x.fillRect(X,y,1.4,ph)}
 // The door's light on the boards: a warm fan from the doorway.
 {let g=x.createRadialGradient(q.cx,q.y0,6,q.cx,q.y0,190);g.addColorStop(0,'rgba(255,230,150,.55)');g.addColorStop(.5,'rgba(255,225,150,.2)');g.addColorStop(1,'rgba(255,225,150,0)');
  x.fillStyle=g;x.fillRect(q.cx-200,q.y0,400,200)}
 // The rug under the drop spots: a braided oval, darker edge, a light inner ring.
 {let r=q.rug;x.fillStyle='rgba(60,30,40,.18)';x.beginPath();x.ellipse(r.x+3,r.y+4,r.rx,r.ry,0,0,TAU);x.fill();for(let [k,col] of [[1,HQC.rugD],[.9,HQC.rug],[.72,HQC.rugL],[.66,HQC.rug]]){
  x.fillStyle=col;x.beginPath();x.ellipse(r.x,r.y,r.rx*k,r.ry*k,0,0,TAU);x.fill()}}
 // Soft dark at the walls' feet, so the floor's edge reads.
 for(let [a,b,c,d] of [[q.x0,q.y0,0,1],[q.x0,q.y0,1,0],[q.x1,q.y0,-1,0]]){let g=c?x.createLinearGradient(a,0,a+c*30,0):x.createLinearGradient(0,b,0,b+30);g.addColorStop(0,'rgba(50,30,40,.28)');g.addColorStop(1,'rgba(50,30,40,0)');
  x.fillStyle=g;c?x.fillRect(c>0?a:a-30,q.y0,30,q.d):x.fillRect(q.x0,b,q.w,30)}
 x.restore()}
// The static room, baked with the statics (buildWorld3D): the shopfront back wall (wainscot, window bays, the door's
// frame and fanlight, the fascia), the side walls, the low front sill, the avenue's lamp posts outside. Returns the
// smoking points (none).
function hqWorld3D(B,box){let q=hqPlan(),T=HQ_WALL_T,h=HQ_WALL_H,Tm=M4.t,y0=q.y0,dw=42,dh=104,win0=34,win1=96;
 // Side walls with a top cap and a dado rail, wainscot below it.
 for(let [a,b] of [[q.x0-T,q.x0],[q.x1,q.x1+T]]){box(a,0,y0-T,b,h,q.y1,HQC.wall,.7);box(a-2,h,y0-T-2,b+2,h+5,q.y1+2,HQC.trimD,.5);let s=a<q.cx?1:-1,f=s>0?b:a;
  box(f,0,y0,f+s*2.5,win0,q.y1,HQC.wainscot,.4);box(f,win0,y0,f+s*3.5,win0+4,q.y1,HQC.trim,.3)}
 // The back wall: wainscot, the window bays either side of the door (opening win0..win1, glass drawn live), mullions,
 // the fascia over them, and the door's opening.
 let seg2=(xa,xb)=>{box(xa,0,y0-T,xb,win0,y0,HQC.wainscot,.6);box(xa,win0,y0-T,xb,win0+4,y0+2.5,HQC.trim,.4);box(xa,win1,y0-T,xb,h,y0,HQC.wallD,.6);
  box(xa,win1-3,y0-T,xb,win1+2,y0+2,HQC.trim,.4);let n=Math.max(1,Math.round((xb-xa)/70));for(let k=0;k<=n;k++){let mx=xa+(xb-xa)*k/n;box(mx-3,win0,y0-T*.6,mx+3,win1,y0+1.5,HQC.trim,.4)}};
 seg2(q.x0-T,q.cx-dw-10);seg2(q.cx+dw+10,q.x1+T);
 // The doorway: posts and lintel round a lit opening, a fanlight over it, the fascia above, a step.
 box(q.cx-dw-10,0,y0-T,q.cx-dw,h,y0,HQC.wallD,.6);box(q.cx+dw,0,y0-T,q.cx+dw+10,h,y0,HQC.wallD,.6);box(q.cx-dw,dh,y0-T,q.cx+dw,h,y0,HQC.wallD,.6);
 for(let s of [-1,1])box(q.cx+s*(dw+5)-4,0,y0-2,q.cx+s*(dw+5)+4,dh+8,y0+4,HQC.frame,.5);box(q.cx-dw-9,dh,y0-2,q.cx+dw+9,dh+9,y0+4,HQC.frame,.5);
 B(SHAPE.cyl,M4.ch(Tm(q.cx,dh+9,y0-1),M4.rx(Math.PI/2)),[dw-2,4,dw-2],HQC.frame,.4);box(q.cx-dw-4,0,y0,q.cx+dw+4,3,y0+12,HQC.trimD,.4);
 box(q.x0-T,h,y0-T-2,q.x1+T,h+5,y0+3,HQC.trimD,.5);
 // The low front sill (the dollhouse cut), dark wood.
 box(q.x0-T,0,q.y1,q.x1+T,9,q.y1+8,HQC.woodD,.5);
 // Outside: lamp posts along the pavement either side of the door.
 for(let s of [-1,1]){let lx=q.cx+s*(q.w*.36),lz=y0-T-48;B(SHAPE.cyl,Tm(lx,70,lz),[3,140,3],'#5b4d73',.5);B(SHAPE.sphere,Tm(lx,144,lz),[9,11,9],'#fff1b8',.3)}
 return[]}
// Lettering and live glass (hq3D): drawn each frame. The window glass is a faint tint over the street; the door's
// glass glows.
function hq3D(list){let q=hqPlan(),T=M4.t,y0=q.y0,dw=42;
 for(let [xa,xb] of [[q.x0,q.cx-dw-10],[q.cx+dw+10,q.x1]])P(list,SHAPE.box,T((xa+xb)/2,65,y0-HQ_WALL_T*.4),[xb-xa,62,1],[.75,.85,1,.22],{pass:'t',ow:0,cast:false});
 P(list,SHAPE.box,T(q.cx,52,y0-HQ_WALL_T*.5),[2*dw,104,2],rgb(HQC.doorGlow),{mode:1,ow:0,cast:false})}
