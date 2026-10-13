// ---------- Campaign HQ: floor and static art ----------
// Painted wood and paper in flat colours, lit by the scene. Value hierarchy: a clean mid-toned plank floor; dark,
// desaturated décor at the edges (the walls, the outside); anything usable lit and saturated; the lit front door the
// brightest thing in the frame, centre-back. Outside the shopfront the avenue's pavement and road show through the
// windows and over the back wall.
const HQC={plank:'#c99d6e',plankD:'#b88c5f',seam:'rgba(92,58,34,.22)',rug:'#c97b7f',rugD:'#a85f66',rugL:'#e6b3a8',out:'#3f3340',wall:'#6c5f72',wallD:'#55465b',
 wainscot:'#4f3d55',trim:'#e9dcc4',trimD:'#b9a88e',frame:'#f3e6c8',door:'#ffcf5a',doorGlow:'#ffe58f',doorCore:'#fff8dc',wood:'#a8774f',woodD:'#7d5638',rail:'#c9ced8',cream:'#fff6e2',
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
 // The toy car's track: a painted play-road with a dashed centre line.
 {let t=q.track;x.fillStyle='#9d9fb5';x.beginPath();x.roundRect(t.x-27,t.y0-6,54,t.y1-t.y0+12,10);x.fill();x.fillStyle='#b4b6ca';x.beginPath();x.roundRect(t.x-22,t.y0-1,44,t.y1-t.y0+2,7);x.fill();
  x.fillStyle='rgba(255,250,235,.85)';for(let y=t.y0+10;y<t.y1-10;y+=26)x.fillRect(t.x-2,y,4,13)}
 // Use spots: a cream disc with a gold rim and star where a candidate stands to use something.
 for(let p of [q.boothSpot,q.loadSpot,...q.switches.map(s=>({x:s.x,y:s.y+HQ_SPOT_Y}))]){x.fillStyle='rgba(60,45,80,.18)';x.beginPath();x.arc(p.x+2,p.y+3,24,0,TAU);x.fill();
  x.fillStyle=HQC.gold;x.beginPath();x.arc(p.x,p.y,24,0,TAU);x.fill();x.fillStyle=HQC.cream;x.beginPath();x.arc(p.x,p.y,19,0,TAU);x.fill();x.fillStyle=HQC.gold;x.beginPath();
  for(let k=0;k<10;k++){let rr=k%2?3.5:8,aa=-Math.PI/2+k*Math.PI/5;x.lineTo(p.x+Math.cos(aa)*rr,p.y+Math.sin(aa)*rr)}x.closePath();x.fill()}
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
 for(let s of [-1,1])box(q.cx+s*(dw+5)-4,0,y0-2,q.cx+s*(dw+5)+4,dh+8,y0+4,HQC.red,.5);box(q.cx-dw-9,dh,y0-2,q.cx+dw+9,dh+9,y0+4,HQC.red,.5);
 B(SHAPE.cyl,M4.ch(Tm(q.cx,dh+9,y0-1),M4.rx(Math.PI/2)),[dw-2,4,dw-2],HQC.red,.4);box(q.cx-dw-4,0,y0,q.cx+dw+4,3,y0+12,HQC.trimD,.4);
 box(q.x0-T,h,y0-T-2,q.x1+T,h+5,y0+3,HQC.trimD,.5);
 // The low front sill (the dollhouse cut), dark wood.
 box(q.x0-T,0,q.y1,q.x1+T,9,q.y1+8,HQC.woodD,.5);
 // The wardrobe rack down the west wall: two posts and a rail; on the species half (north) the mannequin's plinth
 // and the changing booth's folding screen, on the loadout half (south) shields and ghost sheets turned to the camera.
 {let r=q.rack,rx=r.x,RH=92;for(let z of [r.y0,r.y1]){B(SHAPE.cyl,Tm(rx,RH/2,z),[3.2,RH,3.2],HQC.woodD,.5);box(rx-16,0,z-4,rx+16,4,z+4,HQC.woodD,.4)}
  {let s=seg([rx,RH,r.y0],[rx,RH,r.y1]);B(SHAPE.cyl,s.m,[2.4,s.l,2.4],HQC.rail,.4)}
  let b=q.booth,sw=30;for(let k=-1;k<=1;k++){let F=M4.ch(Tm(b.x+20+Math.abs(k)*-6,0,b.y+k*sw),M4.ry(k*.5));B(SHAPE.box,M4.mul(F,Tm(0,38,0)),[2.4,72,sw-2],k?'#d9b8ea':'#ee8fb2',.5);
   B(SHAPE.box,M4.mul(F,Tm(0,75,0)),[4,3,sw],HQC.woodD,.3)}
  let m=q.mannequin;B(SHAPE.cyl,Tm(m.x,2,m.y),[16,4,16],HQC.gold,.5);
  let lo=r.mid+16,hi=r.y1-10;for(let k=0,z=lo;z<hi;k++,z+=24){if(k%2===0){B(SHAPE.cyl,M4.ch(Tm(rx+8,RH-30,z),M4.rx(Math.PI/2)),[15,4,15],k%4?HQC.red:'#7fbbe8',.6);
    B(SHAPE.star,M4.ch(Tm(rx+8,RH-30,z+2.4),M4.rx(Math.PI/2)),[6,1,6],HQC.gold,0)}else{B(SHAPE.sphere,Tm(rx+6,RH-16,z),[11,11,10],'#f4f1ff',.5);B(SHAPE.cone,Tm(rx+6,RH-40,z),[14,34,12],'#f4f1ff',.5);
    for(let s of [-1,1])B(SHAPE.ball,Tm(rx+6+s*4,RH-15,z+9.6),[1.8,2.6,1.2],PAL.ink,0)}}}
 // The wall switches: a brass plate on the back wall with a lamp over it (the lever and the lamp's state are live).
 for(let s of q.switches){box(s.x-15,34,y0-1,s.x+15,80,y0+3,'#d9b45a',.5);box(s.x-11,38,y0+2,s.x+11,76,y0+4,'#f2dfa6',.2)}
 // The toy car's buffer stops: striped posts at both ends of its track.
 {let t=q.track;for(let z of [t.y0,t.y1]){for(let k=0;k<3;k++)B(SHAPE.cyl,Tm(t.x,4+k*8,z),[11,8,11],k%2?HQC.cream:HQC.red,.5)}}
 // The ballot box: a navy box with a gold star and a white slot (the lid's pop is live).
 {let p=q.ballot;box(p.x-22,0,p.y-18,p.x+22,40,p.y+18,HQC.navy,.7);box(p.x-23,0,p.y-19,p.x+23,4,p.y+19,'#22305a',.4);B(SHAPE.star,M4.ch(Tm(p.x,22,p.y+18.6),M4.rx(Math.PI/2)),[9,1,9],HQC.gold,0)}
 // Bunting along the fascia.
 {let n=Math.round(q.w/22);for(let i=0;i<n;i++){let x0=q.x0+q.w*(i+.5)/n,sag=4*Math.sin(Math.PI*((i%8)+.5)/8);B(SHAPE.gable,M4.ch(Tm(x0,h-6-sag,y0+4),M4.rz(Math.PI)),[12,13,1],[HQC.red,HQC.cream,HQC.navy][i%3],.2)}}
 // Outside: lamp posts along the pavement either side of the door.
 for(let s of [-1,1]){let lx=q.cx+s*(q.w*.36),lz=y0-T-48;B(SHAPE.cyl,Tm(lx,70,lz),[3,140,3],'#5b4d73',.5);B(SHAPE.sphere,Tm(lx,144,lz),[9,11,9],'#fff1b8',.3)}
 return[]}
// Lettering and live glass (hq3D): drawn each frame. The window glass is a faint tint over the street; the door's
// glass glows.
function hq3D(list){let q=hqPlan(),T=M4.t,y0=q.y0,dw=42;
 for(let [xa,xb] of [[q.x0,q.cx-dw-10],[q.cx+dw+10,q.x1]])P(list,SHAPE.box,T((xa+xb)/2,65,y0-HQ_WALL_T*.4),[xb-xa,62,1],[.75,.85,1,.22],{pass:'t',ow:0,cast:false});
 P(list,SHAPE.box,T(q.cx,52,y0-HQ_WALL_T*.5),[2*dw,104,2],rgb(HQC.doorGlow),{mode:1,ow:0,cast:false});P(list,SHAPE.box,T(q.cx,56,y0-HQ_WALL_T*.5+1.2),[2*dw-26,80,1],rgb(HQC.doorCore),{mode:1,ow:0,cast:false});
 P(list,SHAPE.cyl,M4.ch(T(q.cx,113,y0-HQ_WALL_T*.5),M4.rx(Math.PI/2)),[dw-6,2,dw-6],rgb(HQC.doorGlow),{mode:1,ow:0,cast:false});hqDecor(list);hqLabels(list)}
// Décor drawn on quads: campaign posters taped inside the shop windows and two cardboard candidate standees in the
// back corners, all in muted paper colours so the usable things stay the brightest.
function hqPosterTex(k){return bootSignTex('hqposter'+k,200,260,(x,w,h)=>{let bg=['#efe2c8','#dfe6e8','#efd9d6'][k],ink=['#6b5a7a','#5a6b7a','#7a5a62'][k];x.fillStyle=bg;x.fillRect(0,0,w,h);
  x.strokeStyle=ink;x.lineWidth=8;x.strokeRect(10,10,w-20,h-20);x.fillStyle=ink;x.textAlign='center';x.textBaseline='middle';x.font='900 44px "Arial Black","Segoe UI Black",system-ui,sans-serif';
  x.fillText(['VOTE!','PUDDLE','YOU!'][k],w/2,52);x.beginPath();x.arc(w/2,150,52,0,TAU);x.fillStyle=['#b9cfa0','#a9c0d8','#e0b2b9'][k];x.fill();x.lineWidth=6;x.stroke();
  x.fillStyle=ink;for(let s of [-1,1]){x.beginPath();x.arc(w/2+s*18,140,7,0,TAU);x.fill()}x.beginPath();x.arc(w/2,160,20,.15*Math.PI,.85*Math.PI);x.stroke();
  x.font='900 26px "Arial Black","Segoe UI Black",system-ui,sans-serif';x.fillText(['FOR MAYOR','FIRST','DECIDE'][k],w/2,228)})}
function hqStandeeTex(k){return bootSignTex('hqstandee'+k,256,384,(x,w,h)=>{x.clearRect(0,0,w,h);x.lineJoin='round';let card='#cdb48a',body=['#9fb0a0','#b0a0b8'][k],ink='#5a4a3a';
  x.translate(w/2,0);x.fillStyle=card;x.strokeStyle=ink;x.lineWidth=8;x.beginPath();x.ellipse(0,258,98,118,0,0,TAU);x.fill();x.stroke();x.beginPath();x.arc(0,150,90,0,TAU);x.fill();x.stroke();
  x.fillStyle=body;x.beginPath();x.ellipse(0,262,84,104,0,0,TAU);x.fill();x.beginPath();x.arc(0,152,76,0,TAU);x.fill();
  for(let s of [-1,1]){x.fillStyle='#fff';x.beginPath();x.arc(s*28,140,17,0,TAU);x.fill();x.fillStyle='#2b2733';x.beginPath();x.arc(s*26,144,8,0,TAU);x.fill()}
  x.strokeStyle='#2b2733';x.lineWidth=6;x.beginPath();x.arc(0,168,24,.15*Math.PI,.85*Math.PI);x.stroke();
  x.save();x.rotate(-.42);x.fillStyle='#c9a24a';x.fillRect(-150,240,300,38);x.fillStyle='#3a3f5c';x.font='900 28px "Arial Black","Segoe UI Black",system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(k?'RE-ELECT ME':'VOTE ME!',0,260);x.restore()})}
function hqDecor(list){let q=hqPlan(),T=M4.t,z=q.y0-HQ_WALL_T*.4+.8,dw=42;
 [[q.x0+(q.cx-dw-q.x0)*.33,0],[q.x0+(q.cx-dw-q.x0)*.78,1],[q.cx+dw+(q.x1-q.cx-dw)*.45,2]].forEach(([x,k])=>bootQuad(list,hqPosterTex(k),T(x,40,z),36,47));
 [[q.x0+24,q.y0+18,.35,0],[q.x1-24,q.y0+18,-.35,1]].forEach(([x,zz,yaw,k])=>bootQuad(list,hqStandeeTex(k),M4.ch(T(x,0,zz),M4.ry(yaw),M4.rx(-.08)),46,69,true))}
// The six labels: painted plates with an outline, sized so their lettering stays at least 4% of the screen's height at
// the room camera. POLLS over the door and TRAFFIC and GRAB over their switches lean out from the back wall's face,
// tilted back toward the camera (HQ_LABEL_TILT); WARDROBE and TOY CORNER stand on the side walls' caps; BALLOT BOX lies
// on the floor in front of the box, where it hides nothing.
const HQ_LABEL_TILT=.75,HQ_LABEL_H=34;
function hqLabelList(){let q=hqPlan(),h=HQ_WALL_H,L=HQ_LABEL_H,k=Math.sin(HQ_LABEL_TILT),gold={bg:'#ffcf3a',fg:HQC.navy,edge:HQC.navy},cream={bg:HQC.cream,fg:HQC.navy,edge:HQC.navy};
 return[['POLLS',q.cx,104,q.y0+3+L*1.15*k,118,L*1.15,gold],...q.switches.map(s=>[s.which==='traffic'?'TRAFFIC':'GRAB',s.x,98,q.y0+3+L*1.12*k,s.which==='traffic'?150:110,L*1.12,cream]),
  ['WARDROBE',q.x0+30,h+4,q.rack.mid-30,150,L,cream],['TOY CORNER',q.x1-40,h+4,q.track.y0+40,170,L,cream],['BALLOT BOX',q.ballot.x-52,1.2,q.ballot.y+66,196,L*1.2,cream,Math.PI/2]]}
function hqLabels(list){let T=M4.t;for(let [txt,x,y,z,w,h,c,tilt] of hqLabelList()){let tw=Math.round(w*5),th=Math.round(h*5);
 bootQuad(list,bootSignTex('hql'+txt,tw,th,(g,W2,H2)=>paintBoard(g,W2,H2,[[H2*.62,txt,c.fg]],{bg:c.bg,edge:c.edge,border:Math.round(H2*.09)})),M4.ch(T(x,y,z),M4.rx(-(tilt??HQ_LABEL_TILT))),w,h)}}
