// ---------- Bootcamp floor ----------
// The floor texture in world units over floorSpan (buildFloor3D's frame, taller): the meadow with flowers, the sand camp
// with worn patches, pebbles and grass tufts at its edge, the road and its apron, the worn course path and every
// station's painted ground.
function buildBootFloor3D(){if(EXP.hqRoom)return hqFloor3D();let E=TUNNEL_EXT,[y0,y1]=floorSpan(),c=document.createElement('canvas');c.width=Math.round((W+2*E)*FLOOR_S);c.height=Math.round((y1-y0)*FLOOR_S);let x=c.getContext('2d');x.scale(FLOOR_S,FLOOR_S);x.translate(E,-y0);drawBootFloor(x,-E,W+E,y0,y1);return c}
function bootText(x,t,cx,cy,size,col,o={}){x.save();x.font=`900 ${size}px "Arial Black","Segoe UI Black",system-ui,sans-serif`;x.textAlign=o.align||'center';x.textBaseline='middle';if(o.alpha!=null)x.globalAlpha=o.alpha;x.fillStyle=col;x.fillText(t,cx,cy);x.restore()}
function bootPoly(x,pts){x.beginPath();pts.forEach(([u,v],i)=>{let p=bootP(u,v);i?x.lineTo(p.x,p.y):x.moveTo(p.x,p.y)})}
const BOOT_SAND={a:[30,-70],b:[1600,1120],r:200};
function drawBootFloor(x,X0,X1,Y0,Y1){let C=BOOT_COL;
 drawGround(x,{x0:X0,y0:Y0,x1:X1,y1:Y1});
 // Meadow flowers: small clusters scattered on the grass outside the sand.
 {let a=bootP(...BOOT_SAND.a),b=bootP(...BOOT_SAND.b),inSand=(px,py)=>px>a.x-10&&px<b.x+10&&py>a.y-10&&py<b.y+10;
  for(let i=0;i<520;i++){let px=X0+previewRand(i*3.1)*(X1-X0),py=Y0+previewRand(i*7.7+1)*(Y1-Y0);if(inSand(px,py))continue;let col=['#fff3c4','#ff9cc8','#ffffff','#c9a6ec','#ffd76a'][i%5];
   for(let k=0;k<4;k++){x.fillStyle=col;x.beginPath();x.arc(px+(previewRand(i+k*11)-.5)*14,py+(previewRand(i+k*13)-.5)*10,1.8+previewRand(i+k)*1.2,0,TAU);x.fill()}}}
 // The sand camp: a soft border into the meadow, then the sand with worn patches, pebbles and grass tufts.
 {let a=bootP(...BOOT_SAND.a),b=bootP(...BOOT_SAND.b),R=bootU(BOOT_SAND.r),shape=(g)=>{x.beginPath();x.roundRect(a.x-g,a.y-g,b.x-a.x+2*g,b.y-a.y+2*g,R+g)};
  x.fillStyle='rgba(214,196,150,.45)';shape(12);x.fill();x.fillStyle=C.sand;shape(0);x.fill();
  x.save();shape(0);x.clip();x.fillStyle='rgba(180,150,100,.14)';for(let [u,v,ra,rb] of [[1032,571,163,92],[489,560,120,70],[1385,679,108,70],[330,330,141,82],[900,60,160,70],[1180,1000,150,70]]){let p=bootP(u,v);x.beginPath();x.ellipse(p.x,p.y,bootU(ra),bootU(rb),0,0,TAU);x.fill()}
   x.translate(W/2,H/2);blotches(x,a.x-W/2,a.y-H/2,b.x-W/2,b.y-H/2,120,40,110,'rgba(255,250,235,.09)','rgba(120,90,50,.07)',.5,77);x.translate(-W/2,-H/2);
   for(let i=0;i<900;i++){let px=a.x+previewRand(i*5.3+2)*(b.x-a.x),py=a.y+previewRand(i*2.9+7)*(b.y-a.y);x.fillStyle=i%3?'rgba(140,110,70,.22)':'rgba(255,250,235,.5)';x.beginPath();x.ellipse(px,py,1.6+previewRand(i)*1.8,1.2+previewRand(i+1),0,0,TAU);x.fill()}
   x.lineCap='round';for(let i=0;i<260;i++){let t=previewRand(i*1.3),side=i%4,px,py;if(side===0){px=a.x+t*(b.x-a.x);py=a.y+6+previewRand(i+3)*24}
    else if(side===1){px=a.x+t*(b.x-a.x);py=b.y-6-previewRand(i+3)*24}else if(side===2){px=a.x+6+previewRand(i+3)*24;py=a.y+t*(b.y-a.y)}else{
    px=b.x-6-previewRand(i+3)*24;py=a.y+t*(b.y-a.y)}
    x.strokeStyle='rgba(110,170,90,.55)';x.lineWidth=1.6;for(let k=-1;k<=1;k++){x.beginPath();x.moveTo(px+k*2,py);x.lineTo(px+k*3.5,py-5-previewRand(i+k)*3);x.stroke()}}
  x.restore()}
 // The road from the west through the gate, a smooth feathered spline with ruts, easing into a soft apron.
 {let pts=BOOT.road.map(q=>bootP(...q)),spline=()=>{x.beginPath();x.moveTo(pts[0].x,pts[0].y);for(let i=1;i<pts.length-1;i++){let m={x:(pts[i].x+pts[i+1].x)/2,y:(pts[i].y+pts[i+1].y)/2};x.quadraticCurveTo(pts[i].x,pts[i].y,m.x,m.y)}let e=pts.at(-1);x.lineTo(e.x,e.y)};
  x.save();x.lineCap='round';x.lineJoin='round';for(let [w,col] of [[96,'rgba(214,190,140,.18)'],[78,'rgba(214,190,140,.3)'],[62,'rgba(214,190,140,.5)'],[48,'rgba(220,198,154,.85)']]){x.strokeStyle=col;x.lineWidth=w;spline();x.stroke()}
  x.setLineDash([26,10]);x.strokeStyle='rgba(150,118,80,.22)';x.lineWidth=5;for(let off of [-12,12]){x.save();x.translate(off*.4,off*.6);spline();x.stroke();x.restore()}x.restore();
  for(let [u,v,r,al] of [[230,250,190,.55],[330,300,170,.45],[150,170,130,.4]]){let p=bootP(u,v),R=bootU(r),g=x.createRadialGradient(p.x,p.y,0,p.x,p.y,R);
   g.addColorStop(0,`rgba(214,190,140,${al})`);g.addColorStop(.6,`rgba(214,190,140,${al*.6})`);g.addColorStop(1,'rgba(214,190,140,0)');x.fillStyle=g;
   x.fillRect(p.x-R,p.y-R,2*R,2*R)}}
 // The worn course path: a trodden band with a dotted centre and footprints.
 x.save();x.lineCap='round';x.lineJoin='round';x.strokeStyle='rgba(196,170,120,.4)';x.lineWidth=46;bootPoly(x,BOOT.path);x.stroke();x.strokeStyle='rgba(196,170,120,.5)';x.lineWidth=34;x.stroke();x.strokeStyle='rgba(150,118,80,.32)';x.lineWidth=3;x.setLineDash([4,12]);x.stroke();x.restore();
 // Door spots: a cream disc with a gold rim where a player stands to use a building (Y).
 let spot=(u,v)=>{let p=bootP(u,v);x.fillStyle='rgba(60,45,80,.18)';x.beginPath();x.arc(p.x+2,p.y+3,30,0,TAU);x.fill();x.fillStyle='#e0a92e';x.beginPath();x.arc(p.x,p.y,30,0,TAU);x.fill();x.fillStyle='#fff6e2';x.beginPath();x.arc(p.x,p.y,24,0,TAU);x.fill();
  x.fillStyle='#e0a92e';x.beginPath();for(let k=0;k<10;k++){let rr=k%2?4:9,aa=-Math.PI/2+k*Math.PI/5;x.lineTo(p.x+Math.cos(aa)*rr,p.y+Math.sin(aa)*rr)}x.closePath();x.fill()};
 spot(...BOOT.room.door);spot(...BOOT.armory.door);spot(...BOOT.command.door);for(let [u,v] of BOOT.parade.levers)spot(u+46,v);
 for(let q of BOOT.pads){let p=bootP(q[0],q[1]);x.fillStyle='rgba(120,95,60,.22)';x.beginPath();x.arc(p.x,p.y,BOOT_PAD_R+8,0,TAU);x.fill();x.strokeStyle='rgba(255,250,235,.7)';x.lineWidth=3;x.setLineDash([8,6]);x.beginPath();x.arc(p.x,p.y,BOOT_PAD_R+3,0,TAU);x.stroke();x.setLineDash([])}
 // 1 Tackle bags: three rubber lanes running south to the bags, with FULL, MID and TAP marks.
 {let b=BOOT.bags,a=bootP(b.u0,b.v0),c=bootP(b.u1,b.v1);x.fillStyle='#d98c74';x.fillRect(a.x-4,a.y-4,c.x-a.x+8,c.y-a.y+8);x.fillStyle='#e9a38f';x.fillRect(a.x,a.y,c.x-a.x,c.y-a.y);
  x.fillStyle='rgba(255,255,255,.08)';for(let y=a.y;y<c.y;y+=12)x.fillRect(a.x,y,c.x-a.x,5);x.fillStyle='rgba(255,250,240,.9)';for(let i=1;i<3;i++)x.fillRect(a.x+(c.x-a.x)*i/3-2,a.y,4,c.y-a.y);
  for(let [v,t] of b.marks){let q=bootP(b.u1,v);x.fillStyle='rgba(255,250,240,.9)';for(let u of b.bags){let m=bootP(u,v);x.fillRect(m.x-24,m.y-3,48,6)}bootText(x,t,q.x+30,q.y,14,'rgba(150,110,80,.8)')}}
 // 2 Sand ring: raked sand.
 {let g=BOOT.ring,a=bootP(g.u0,g.v0),c=bootP(g.u1,g.v1);x.fillStyle='#d9bf86';x.fillRect(a.x-6,a.y-6,c.x-a.x+12,c.y-a.y+12);x.fillStyle=C.ringFloor;
  x.fillRect(a.x,a.y,c.x-a.x,c.y-a.y);x.strokeStyle='rgba(160,120,70,.2)';x.lineWidth=2;for(let r=14;r<(c.x-a.x)/2;r+=14){x.beginPath();x.arc((a.x+c.x)/2,
  (a.y+c.y)/2,r,0,TAU);x.stroke()}}
 // 3 Grenade range: a white throw line behind the sandbag wall, distance dashes east, scorch marks by the cutouts.
 {let R0=BOOT,a=bootP(R0.line,R0.lineV[0]),b=bootP(R0.line,R0.lineV[1]);x.save();x.strokeStyle='rgba(255,250,240,.9)';x.lineWidth=6;x.beginPath();x.moveTo(a.x,
  a.y);x.lineTo(b.x,b.y);x.stroke();x.strokeStyle='rgba(255,250,240,.45)';x.lineWidth=3;x.setLineDash([14,12]);for(let v of R0.dashes){let p=bootP(R0.line+20,
  v),q=bootP(1540,v);x.beginPath();x.moveTo(p.x,p.y);x.lineTo(q.x,q.y);x.stroke()}x.restore();
  for(let t of R0.targets){let p=bootP(t[0]+40,t[1]+10);x.fillStyle='rgba(90,70,60,.12)';x.beginPath();x.ellipse(p.x,p.y,30,18,0,0,TAU);x.fill()}}
 // 4 The Hill: grass round the mound (the mound and the Seal are geometry).
 {let h=BOOT.hill,c=bootP(h.u,h.v);x.fillStyle='rgba(120,170,100,.35)';x.beginPath();x.arc(c.x,c.y,bootU(h.R)+12,0,TAU);x.fill()}
 // 5 Railcart: a ballast bed with wooden sleepers (the rails stand up).
 {let r=BOOT.rail,a=bootP(r.u0,r.v-34),c=bootP(r.u1,r.v+34);x.fillStyle='#c9bca6';x.fillRect(a.x,a.y,c.x-a.x,c.y-a.y);x.save();x.translate(W/2,H/2);blotches(x,a.x-W/2,a.y-H/2,c.x-W/2,c.y-H/2,14,3,6,'rgba(255,255,255,.3)','rgba(80,70,60,.15)',.5,33);x.restore();
  for(let X=a.x+8;X<c.x;X+=22){x.fillStyle='#8a6a4a';x.fillRect(X,a.y+5,10,c.y-a.y-10);x.fillStyle='rgba(255,255,255,.15)';x.fillRect(X,a.y+5,2,c.y-a.y-10)}}
 // The parade ground: a gravel circle in a white border with four painted footprints facing the stand.
 {let c=bootParade();x.fillStyle='#ffffff';x.beginPath();x.arc(c.x,c.y,c.r+6,0,TAU);x.fill();x.fillStyle=C.gravel;x.beginPath();x.arc(c.x,c.y,c.r,0,TAU);x.fill();
  x.save();x.beginPath();x.arc(c.x,c.y,c.r,0,TAU);x.clip();x.translate(W/2,H/2);blotches(x,c.x-W/2-c.r,c.y-H/2-c.r,c.x-W/2+c.r,c.y-H/2+c.r,18,3,8,'rgba(255,255,255,.3)','rgba(110,100,90,.14)',.5,61);x.restore();
  x.strokeStyle='rgba(47,61,107,.3)';x.lineWidth=3;x.beginPath();x.arc(c.x,c.y,c.r-12,0,TAU);x.stroke();
  for(let [u,v] of BOOT.parade.feet){let p=bootP(u,v);x.fillStyle='rgba(255,255,255,.95)';for(let s of [-1,1]){x.beginPath();x.ellipse(p.x+s*7,p.y,5,9,0,0,TAU);x.fill()}}}
 // The campfire's trampled, ashy ring.
 {let p=bootP(...BOOT.campfire),g=x.createRadialGradient(p.x,p.y,0,p.x,p.y,50);g.addColorStop(0,'rgba(90,70,60,.4)');g.addColorStop(1,'rgba(90,70,60,0)');x.fillStyle=g;x.fillRect(p.x-50,p.y-50,100,100)}
 // Instructor spots: a gold ring round a star.
 for(let s of BOOT.posts){let p=bootP(s.u,s.v);x.lineWidth=5;x.strokeStyle='rgba(214,170,40,.7)';x.beginPath();x.arc(p.x,p.y,30,0,TAU);x.stroke();
  x.fillStyle='rgba(214,170,40,.5)';x.beginPath();for(let k=0;k<10;k++){let rr=k%2?6:15,aa=-Math.PI/2+k*Math.PI/5;x.lineTo(p.x+Math.cos(aa)*rr,
  p.y+Math.sin(aa)*rr)}x.closePath();x.fill()}}

// ---------- Bootcamp 3D ----------
// The camp's static art, baked with the statics (buildWorld3D), in the map's storybook palette: sage canvas tents with
// awnings and guy ropes, the olive army truck, a lilac changing cabin, a Quonset armory, the stations' apparatus, a
// wooden reviewing stand with bunting, and the forest of the map's lollipop trees and pines round the meadow. Lettering,
// the cutouts' faces, the Seal and the campfire's flames are drawn each frame (boot3D). Returns the smoking points.
// Lettered boards: one frame per board (its centre, leaned back toward the camera), shared by the board and its text.
function bootBoardF(k){let T=M4.t;if(k==='welcome'){let p=bootP(150,-15);return M4.ch(T(p.x,70,p.y),M4.rx(-.25))}if(k==='notice'){let p=bootP(...BOOT.parade.notices);return M4.ch(T(p.x,72,p.y),M4.rx(-.22))}let c=bootP(...BOOT.command.board);return M4.ch(T(c.x,46,c.y),M4.rx(-.25))}
const BA={canvas:'#a9bf86',canvasD:'#8fa86c',canvasL:'#c6d6a6',trim:'#f3e6c8',rope:'#b59a72',peg:'#8a6a4a',wood:'#c49a6c',woodD:'#9a7250',olive:'#93ad6e',oliveD:'#6f8a52',metal:'#9aa2b4',metalD:'#6b7385',red:'#e0606e',navy:PODIUM.navy,gold:'#e0a92e',cream:'#f3e6c8',
 lilac:'#d9b8ea',lilacD:'#b993d1',pink:'#ee8fb2',slate:'#a9c0c4',slateD:'#86a0a5',sandbag:'#d9c79a',tyre:'#3d3150',glass:PAL.glass,straw:'#d8c08f',stone:'#cfc6b6',leaf:['#ff7fb0','#c58cf0','#ffa1c9','#a07ff0','#ffc93a'],pine:['#5fa79c','#6fb8a8','#4f978c'],bush:['#62b45d','#7ccf6e','#8fd18a']};
function bootWorld3D(B,box){if(EXP.hqRoom)return hqWorld3D(B,box);let T=M4.t,P0=(u,v)=>bootP(u,v),smoke=[],md=(i,n)=>((i%n)+n)%n,
  fr=(x,z,yaw)=>M4.ch(T(x,0,z),M4.ry(yaw)),Bf=(F,sh,x,y,z,d,col,k=1,...rot)=>B(sh,M4.ch(F,T(x,y,z),...rot),d,col,k),
  rod=(p,q,r,col,k=.4)=>{let s=seg(p,q);B(SHAPE.cyl,s.m,[r,s.l,r],col,k)},
  rodF=(F,p,q,r,col,k=.4)=>{let s=seg(p,q);B(SHAPE.cyl,M4.mul(F,s.m),[r,s.l,r],col,k)},
  sandbag=(x,y,z,yaw=0)=>B(SHAPE.rbox,M4.ch(T(x,y+4.5,z),M4.ry(yaw)),[22,9,13],BA.sandbag,.5),
  bunting=(p,q,sag,n,cols=[BA.red,BA.cream,BA.navy])=>{for(let i=0;i<=n;i++){let t=i/n,x=p[0]+(q[0]-p[0])*t,z=p[2]+(q[2]-p[2])*t,y=p[1]+(q[1]-p[1])*t-sag*4*t*(1-t);if(i<n){let t2=(i+1)/n;rod([x,y,z],[p[0]+(q[0]-p[0])*t2,p[1]+(q[1]-p[1])*t2-sag*4*t2*(1-t2),p[2]+(q[2]-p[2])*t2],.5,BA.rope,0)}
   if(i>0&&i<n){let ang=Math.atan2(q[2]-p[2],q[0]-p[0]);B(SHAPE.gable,M4.ch(T(x,y-5,z),M4.ry(-ang),M4.rz(Math.PI)),[7,9,1],cols[i%cols.length],.3)}}},
  // A canvas tent on rect R: long axis local z, door on local +x (yaw turns +x to the yard side); walls, a gable roof,
  // ridge-pole ends, an awning on two poles over the door, guy ropes to pegs.
  tent=(R,h,yaw,o={})=>{let a=P0(R.u0,R.v0),b=P0(R.u1,R.v1),cx=(a.x+b.x)/2,cz=(a.y+b.y)/2,along=Math.abs(Math.cos(yaw))>.5,w=along?b.x-a.x:b.y-a.y,L=along?b.y-a.y:b.x-a.x,F=fr(cx,cz,yaw),hw=h*.38;
   Bf(F,SHAPE.box,0,hw/2,0,[w,hw,L],BA.canvasD,.8);Bf(F,SHAPE.gable,0,hw+(h-hw)/2,0,[w+10,h-hw,L+6],o.col||BA.canvas);Bf(F,SHAPE.box,0,h-.5,0,[3,3,L+8],BA.canvasL,.4);
   for(let s of [-1,1]){Bf(F,SHAPE.cyl,0,h+1,s*(L/2+6),[2.4,8,2.4],BA.peg,.4,M4.rx(Math.PI/2));Bf(F,SHAPE.box,0,hw/2+2,s*(L/2+.6),[w-8,hw-4,1.2],BA.trim,.2)}
   let dw=Math.min(46,L*.5);Bf(F,SHAPE.box,w/2+.7,hw*.48,0,[1.4,hw*.95,dw-8],'#5a4a3a',0);Bf(F,SHAPE.cyl,w/2+3,hw+2,0,[4,dw-6,4],BA.trim,.5,M4.rx(Math.PI/2));
   if(!o.noAwning){let ex=w/2+2,ey=hw+(h-hw)*.18,px=w/2+34;for(let s of [-1,1])rodF(F,[px,0,s*(dw/2+4)],[px,ey-8,s*(dw/2+4)],1.6,BA.peg);let q=seg([ex,ey,0],[px+4,ey-9,0]);B(SHAPE.box,M4.mul(F,q.m),[dw+14,q.l,2],BA.canvasL,.5)}
   for(let s of [-1,1])for(let k of [-1,0,1]){if(s>0&&k===0)continue;let z=k*L*.36,p=[s*(w/2+2),hw,z],q=[s*(w/2+24),0,z];rodF(F,p,q,.6,BA.rope,0);Bf(F,SHAPE.box,s*(w/2+24),2,z,[3,4,3],BA.peg,.3)}
   return{F,w,L,h,hw}},
  tree=(x,z,s,i)=>{let h=(130+previewRand(i*1.7)*70)*s;if(previewRand(i*2.3)<.32){let c=BA.pine[md(i,3)];B(SHAPE.cyl,T(x,h*.1,z),[5*s,h*.2,5*s],'#8c6a9e',.6);for(let k=0;k<3;k++)B(SHAPE.cone,T(x,h*(.32+k*.2),z),[(34-k*8)*s,h*.36,(34-k*8)*s],k%2?mixc(rgb(c),[1,1,1],.12):c,.6)}
   else{let c=BA.leaf[md(i,5)],lo=mixc(rgb(c),rgb('#5b4d73'),.14),hi=mixc(rgb(c),[1,1,1],.35);B(SHAPE.frustum,T(x,h*.38,z),[6*s,h*.76,6*s],'#8c6a9e',.7);
    B(SHAPE.sphere,T(x,h*.86,z),[34*s,28*s,34*s],c,.7);B(SHAPE.sphere,T(x+20*s,h*.74,z+8*s),[19*s,15*s,19*s],lo,.6);B(SHAPE.sphere,T(x-19*s,h*.76,z-8*s),[20*s,
    15*s,20*s],lo,.6);B(SHAPE.sphere,T(x-5*s,h*1.02,z),[19*s,15*s,19*s],c,.6);B(SHAPE.sphere,T(x-9*s,h*.94,z+20*s),[9*s,7*s,6*s],hi,0)}},
  bush=(x,z,s,i)=>{let c=BA.bush[md(i,3)];B(SHAPE.sphere,T(x,10*s,z),[(22+previewRand(i)*8)*s,15*s,(18+previewRand(i+2)*6)*s],c,.5);B(SHAPE.sphere,T(x+12*s,8*s,
   z+4*s),[13*s,11*s,12*s],mixc(rgb(c),[1,1,1],.12),.4);if(previewRand(i+5)<.6)for(let k=0;k<3;k++)B(SHAPE.ball,T(x+(previewRand(i+k)-.5)*30*s,
   (17+previewRand(i+k*3)*5)*s,z+(previewRand(i+k*7)-.5)*14*s),[2.6,2.6,2.6],PAL.flowers[md(i+k,4)],.3)};
 // ---- Arrival: the gate, the welcome board, the truck. ----
 {let g=BOOT.gate,a=P0(g.u,g.v0),b=P0(g.u,g.v1);for(let p of [a,b]){B(SHAPE.cyl,T(p.x,66,p.y),[7,132,7],BA.wood,.7);B(SHAPE.cone,T(p.x,138,p.y),[9,12,9],BA.red,.5);for(let k=0;k<5;k++)sandbag(p.x+(k%2?10:-10),k<3?0:9,p.y+(k%3-1)*12,k*.4)}
  box(a.x-6,118,a.y-8,a.x+6,128,b.y+8,BA.woodD,.6);bunting([a.x,116,a.y],[b.x,116,b.y],10,7)}
 {let p=P0(150,-15);for(let s of [-1,1])B(SHAPE.cyl,T(p.x+s*52,40,p.y-9),[4,80,4],BA.woodD,.6);B(SHAPE.box,M4.mul(bootBoardF('welcome'),T(0,0,-2)),[124,48,4],BA.woodD,.6)}
 {let t=BOOT.truck,a=P0(...t.a),b=P0(...t.b),L=len(b.x-a.x,b.y-a.y)+2*t.r,F=M4.ch(T((a.x+b.x)/2,0,(a.y+b.y)/2),M4.ry(-Math.atan2(b.y-a.y,b.x-a.x))),r=t.r,f=-L/2;
  Bf(F,SHAPE.box,0,18,0,[L-10,8,2*r-14],BA.oliveD,.6);
  Bf(F,SHAPE.rbox,f+26,48,0,[46,52,2*r-6],BA.olive);Bf(F,SHAPE.rbox,f+12,34,0,[30,26,2*r-10],BA.olive);Bf(F,SHAPE.box,f+2,24,0,[6,10,2*r-8],BA.metalD,.5);
  Bf(F,SHAPE.box,f+6,58,0,[2,20,2*r-16],BA.glass,.3,M4.rz(-.25));for(let s of [-1,1]){Bf(F,SHAPE.sphere,f+1,34,s*(r-11),[3,5,5],PAL.headlight,.4);Bf(F,SHAPE.box,f+28,56,s*(r-2.6),[24,16,1.2],BA.glass,.2)}
  Bf(F,SHAPE.box,f+50+(L-50)/2,30,0,[L-58,14,2*r-4],BA.olive,.7);Bf(F,SHAPE.rbox,f+52+(L-56)/2,62,0,[L-60,62,2*r-8],'#e6d9b0');for(let k=1;k<4;k++)Bf(F,SHAPE.rbox,f+52+(L-56)*k/4,63,0,[2.4,63,2*r-7],'#cdbf98',.2);
  Bf(F,SHAPE.box,L/2-1,30,0,[3,18,2*r-4],BA.oliveD,.5);Bf(F,SHAPE.cyl,L/2+2,44,0,[13,6,13],BA.tyre,.5,M4.rz(Math.PI/2));
  for(let x of [f+28,L/2-30,L/2-58])for(let s of [-1,1]){Bf(F,SHAPE.cyl,x,15,s*(r-6),[15,11,15],BA.tyre,.6,M4.rx(Math.PI/2));Bf(F,SHAPE.cyl,x,15,s*(r-.3),[7,1.5,7],BA.cream,.3,M4.rx(Math.PI/2))}}
 // ---- Check-in: the changing cabin, the Armory, the Command tent. ----
 {let r=BOOT.room,a=P0(r.u0,r.v0),b=P0(r.u1,r.v1),d=P0(...r.door),hw=74,cx=(a.x+b.x)/2,cz=(a.y+b.y)/2;box(a.x,0,a.y,b.x,hw,b.y,BA.lilac);
  for(let [x,z] of [[a.x,a.y],[b.x,a.y],[a.x,b.y],[b.x,b.y]])B(SHAPE.box,T(x,hw/2,z),[6,hw,6],BA.cream,.5);box(a.x-3,hw-6,a.y-3,b.x+3,hw,b.y+3,BA.cream,.5);box(a.x-2,0,a.y-2,b.x+2,6,b.y+2,BA.lilacD,.5);
  B(SHAPE.gable,T(cx,hw+18,cz),[b.x-a.x+14,36,b.y-a.y+12],BA.pink);B(SHAPE.box,T(cx,hw+36,cz),[3,3,b.y-a.y+14],BA.cream,.4);
  box(b.x,0,d.y-24,b.x+3,64,d.y+24,BA.gold,.5);B(SHAPE.rbox,T(b.x+3,32,d.y-11),[3,58,20],BA.red,.5);B(SHAPE.rbox,T(b.x+3,32,d.y+11),[3,58,20],BA.red,.5);B(SHAPE.star,M4.ch(T(b.x+4,68,d.y),M4.rz(Math.PI/2)),[7,1,7],BA.gold,0);
  box(cx-16,30,b.y,cx+16,52,b.y+2,BA.glass,.3);box(cx-18,28,b.y,cx+18,30,b.y+3,BA.cream,.3);for(let z of [a.y+18,b.y-18])B(SHAPE.star,M4.ch(T(b.x+1.5,46,z),M4.rz(Math.PI/2)),[5,1,5],BA.gold,0);
  let m=P0(...r.mannequin);B(SHAPE.cyl,T(m.x,2,m.y),[16,4,16],BA.gold,.5)}
 {let A=BOOT.armory,a=P0(A.u0,A.v0),b=P0(A.u1,A.v1),cx=(a.x+b.x)/2,R=(b.x-a.x)/2,L=b.y-a.y,d=P0(...A.door);B(SHAPE.cyl,M4.ch(T(cx,0,(a.y+b.y)/2),M4.rx(Math.PI/2)),[R,L,74],BA.slate);
  for(let k=0;k<=6;k++){let z=a.y+L*k/6;B(SHAPE.cyl,M4.ch(T(cx,0,z),M4.rx(Math.PI/2)),[R+1.2,2.4,75.2],BA.slateD,.2)}for(let z of [a.y,b.y])B(SHAPE.cyl,M4.ch(T(cx,0,z),M4.rx(Math.PI/2)),[R-2,3,72],BA.slateD,.4);
  box(b.x-14,0,d.y-22,b.x+10,58,d.y+22,BA.slate,.6);B(SHAPE.gable,T(b.x-2,64,d.y),[28,12,48],BA.slateD,.4);box(b.x+10,0,d.y-15,b.x+11.5,48,d.y+15,BA.olive,.4);box(b.x+10,24,d.y-15,b.x+12,26,d.y+15,BA.oliveD,0);
  for(let k=0;k<6;k++)sandbag(b.x+18,(k>3)*9,a.y+14+(k%4)*13,.2);for(let k=0;k<4;k++)sandbag(b.x+18,(k>2)*9,b.y-14-(k%3)*13,-.2)}
 {let t=tent(BOOT.command,92,0),c=P0(...BOOT.command.board),a=P0(BOOT.command.u0,BOOT.command.v0);rod([a.x+10,0,a.y+10],[a.x+10,170,a.y+10],1.4,BA.metal,.3);B(SHAPE.sphere,T(a.x+10,172,a.y+10),[3,3,3],BA.red,.3);B(SHAPE.box,T(a.x+24,158,a.y+10),[24,14,1.2],BA.navy,.3);
  for(let s of [-1,1])rod([c.x+s*18,0,c.y+9],[c.x+s*17,30,c.y+5],1.6,BA.woodD);rod([c.x,0,c.y-16],[c.x,60,c.y-6.5],1.4,BA.woodD);B(SHAPE.box,M4.mul(bootBoardF('chalk'),T(0,0,-1.5)),[48,34,3],BA.woodD,.5);B(SHAPE.box,T(c.x,33,c.y+5),[44,2,5],BA.woodD,.4)}
 // ---- Camp life. ----
 {let t=tent(BOOT.mess,98,-Math.PI/2),m=BOOT.mess,a=P0(m.u0,m.v0),b=P0(m.u1,m.v1),cx=(a.x+b.x)/2;rod([b.x-34,60,a.y+20],[b.x-34,128,a.y+20],4,BA.metalD,.4);B(SHAPE.cone,T(b.x-34,132,a.y+20),[7,8,7],BA.metalD,.4);smoke.push([b.x-34,134,a.y+20,24]);}
 {let p=P0(...BOOT.campfire);for(let k=0;k<9;k++){let a=k*TAU/9;B(SHAPE.ball,T(p.x+Math.cos(a)*15,3,p.y+Math.sin(a)*15),[5.5,4,5.5],BA.stone,.4)}
  for(let a of [.3,1.9,3.6]){let q=M4.ch(T(p.x+Math.cos(a)*4,5,p.y+Math.sin(a)*4),M4.ry(-a));B(SHAPE.cyl,M4.mul(q,M4.rz(Math.PI/2)),[3.4,26,3.4],BA.woodD,.4)}
  for(let a of [.5,2.6,4.6]){let q=M4.ch(T(p.x+Math.cos(a)*42,6,p.y+Math.sin(a)*42),M4.ry(-a+Math.PI/2));B(SHAPE.cyl,M4.mul(q,M4.rz(Math.PI/2)),[6,40,6],BA.woodD,.5);B(SHAPE.cyl,M4.ch(q,T(20,0,0),M4.rz(Math.PI/2)),[5,1,5],BA.straw,0)}smoke.push([p.x,30,p.y,30])}
 {let p=P0(...BOOT.water);for(let k=0;k<4;k++){let a=k*TAU/4+Math.PI/4;rod([p.x+Math.cos(a)*24,0,p.y+Math.sin(a)*24],[p.x+Math.cos(a)*16,46,p.y+Math.sin(a)*16],2.6,BA.woodD)}box(p.x-22,44,p.y-22,p.x+22,48,p.y+22,BA.wood,.5);
  B(SHAPE.cyl,T(p.x,72,p.y),[24,46,24],'#9fc6d6');for(let y of [56,74,92])B(SHAPE.cyl,T(p.x,y,p.y),[24.8,2.4,24.8],'#6f9fb4',.2);B(SHAPE.cone,T(p.x,102,p.y),[27,14,27],'#7fa9bd',.5);B(SHAPE.ball,T(p.x,110,p.y),[3,3,3],BA.red,.3);
  for(let y=6;y<96;y+=10)box(p.x+20,y,p.y+20,p.x+30,y+1.6,p.y+21.6,BA.metalD,0);for(let s of [-1,1])rod([p.x+20+(s>0?10:0),0,p.y+21],[p.x+20+(s>0?10:0),96,p.y+21],1,BA.metalD,0)}
 {let p=P0(...BOOT.goat);B(SHAPE.rbox,T(p.x,22,p.y),[30,16,16],'#f7f3ec',.6);B(SHAPE.sphere,T(p.x+18,32,p.y),[8,7,6],'#f7f3ec',.6);for(let s of [-1,1]){
  B(SHAPE.cone,M4.ch(T(p.x+16,40,p.y+s*4),M4.rz(.5)),[2,9,2],'#a89a8a',.3);for(let x of [-10,10])B(SHAPE.cyl,T(p.x+x,8,p.y+s*5),[2,16,2],'#e8e2d8',.3)}
  B(SHAPE.cone,M4.ch(T(p.x+22,24,p.y),M4.rz(Math.PI)),[2.4,8,2.4],'#d8d0c4',0);B(SHAPE.ball,T(p.x+23,34,p.y+4),[1.5,1.5,1.5],PAL.ink,0)}
 for(let t of BOOT.tents)tent(t,74,Math.PI,{noAwning:true,col:BA.canvasL});
 {let [u,a,b]=BOOT.laundry,p=P0(u,a),q=P0(u,b);for(let r of [p,q])rod([r.x,0,r.y],[r.x,82,r.y],2.2,BA.woodD);rod([p.x,78,p.y],[q.x,78,q.y],.6,BA.rope,0);
  for(let k=1;k<8;k++){let z=p.y+(q.y-p.y)*k/8,sag=6*Math.sin(Math.PI*k/8),col=['#f2a6c4','#9fc6d6','#fff6e2','#ffd76a'][k%4];B(SHAPE.box,T(p.x,66-sag,z),[1.2,
  22,k%2?14:18],col,.3)}}
 {let L=BOOT.latrine,a=P0(L.u0,L.v0),b=P0(L.u1,L.v1),cx=(a.x+b.x)/2;box(a.x,0,a.y,b.x,76,b.y,BA.wood);for(let k=1;k<4;k++)box(a.x+(b.x-a.x)*k/4-.6,0,b.y,
  a.x+(b.x-a.x)*k/4+.6,76,b.y+.8,BA.woodD,0);B(SHAPE.ramp,M4.ch(T(cx,84,(a.y+b.y)/2),M4.ry(Math.PI/2)),[b.y-a.y+8,16,b.x-a.x+8],BA.woodD,.6);box(cx-11,4,b.y,
  cx+11,64,b.y+1.6,BA.woodD,.4);B(SHAPE.sphere,T(cx,54,b.y+1.8),[4,4,1],'#ffd76a',0)}
 {let J=BOOT.jeep,a=P0(J.u0,J.v0),b=P0(J.u1,J.v1),cx=(a.x+b.x)/2,cz=(a.y+b.y)/2,L=b.x-a.x,Wd=b.y-a.y;B(SHAPE.rbox,T(cx,22,cz),[L,18,Wd],BA.olive);B(SHAPE.rbox,
  T(cx+L*.3,30,cz),[L*.32,8,Wd-6],BA.olive,.6);box(cx+6,30,cz-Wd/2+3,cx+8,48,cz+Wd/2-3,BA.metalD,.3);box(cx+4.5,34,cz-Wd/2+5,cx+5.5,46,cz+Wd/2-5,BA.glass,0);
  for(let s of [-1,1])rod([cx-L*.25,30,cz+s*(Wd/2-3)],[cx-L*.25,50,cz+s*(Wd/2-3)],1.4,BA.metalD,.3);rod([cx-L*.25,50,cz-Wd/2+3],[cx-L*.25,50,cz+Wd/2-3],1.4,BA.metalD,.3);B(SHAPE.star,T(cx+L*.3,34.6,cz),[8,1,8],BA.cream,0);
  for(let x of [cx-L*.3,cx+L*.3])for(let s of [-1,1])B(SHAPE.cyl,M4.ch(T(x,12,cz+s*Wd/2),M4.rx(Math.PI/2)),[12,8,12],BA.tyre,.6);B(SHAPE.cyl,M4.ch(T(a.x-3,26,cz),M4.rz(Math.PI/2)),[11,6,11],BA.tyre,.5)}
 // ---- 1 Tackle bags: A-frames at both ends of a beam along the lanes' south end, three canvas bags on ropes. ----
 {let b=BOOT.bags,p0=P0(b.u0+8,b.beam),p1=P0(b.u1-8,b.beam);for(let p of [p0,p1])for(let s of [-1,1])rod([p.x,0,p.y+s*24],[p.x,98,p.y],3.2,BA.woodD,.5);rod([p0.x-6,98,p0.y],[p1.x+6,98,p1.y],4.2,BA.wood,.5);
}
 // ---- 2 Sand ring: padded corner posts and three ropes (red, cream, navy) on the east, south and west, open north. ----
 {let g=BOOT.ring,c=[[g.u0,g.v0],[g.u1,g.v0],[g.u1,g.v1],[g.u0,g.v1]].map(q=>P0(...q));c.forEach((p,i)=>{B(SHAPE.cyl,T(p.x,28,p.y),[5,56,5],BA.wood,.6);B(SHAPE.rbox,T(p.x,54,p.y),[12,12,12],i%2?BA.navy:BA.red,.5)});
  for(let [i,j] of [[1,2],[2,3],[3,0]])[[22,BA.navy],[34,BA.cream],[46,BA.red]].forEach(([y,col])=>rod([c[i].x,y,c[i].y],[c[j].x,y,c[j].y],1.6,col,.3));
  for(let [u,v] of [...g.dummies,...BOOT.ammo]){let p=P0(u,v);B(SHAPE.cyl,T(p.x,2,p.y),[18,4,18],BA.woodD,.5)}}
 // ---- 3 Grenade range: a two-row sandbag wall at the throw line, cutout feet and props, crates of ballots. ----
 {let p=BOOT.pit,A=P0(...p.a),Bq=P0(...p.b),n=Math.round((Bq.y-A.y)/14);for(let row=0;row<2;row++)for(let i=0;i<=n-row;i++)sandbag(A.x,row*9,A.y+(i+row*.5)*(Bq.y-A.y)/n,Math.PI/2+(i%2?.08:-.08));
  for(let t of BOOT.targets){let g=P0(...t),F=M4.ch(T(g.x,0,g.y),M4.ry(-Math.PI/4));Bf(F,SHAPE.box,0,2,0,[48,4,12],BA.woodD,.4);let q=seg([0,4,-4],[0,60,-24]);B(SHAPE.box,M4.mul(F,q.m),[6,q.l,3],BA.wood,.4)}
  for(let c of BOOT.crates){let g=P0(...c);box(g.x-14,0,g.y-12,g.x+14,24,g.y+12,BA.wood,.6);for(let y of [4,20])box(g.x-14.6,y,g.y-12.6,g.x+14.6,y+2,g.y+12.6,BA.woodD,0)}}
 // ---- 4 The Hill: a grassy flat-topped mound with flowers round its foot and the Puddleton flag. ----
 {let h=BOOT.hill,c=P0(h.u,h.v),R=bootU(h.R);B(SHAPE.frustum,T(c.x,BOOT_HILL_H/2,c.y),[R,BOOT_HILL_H,R],'#a9d18a',.5);for(let k=0;k<18;k++){let a=k*TAU/18+.2;B(SHAPE.ball,T(c.x+Math.cos(a)*(R+4),3,c.y+Math.sin(a)*(R+4)),[3.4,3.4,3.4],PAL.flowers[k%4],.3)}
  let f=P0(...h.flag);B(SHAPE.cyl,T(f.x,80,f.y),[2.6,160,2.6],'#f3efe8',.4);B(SHAPE.ball,T(f.x,162,f.y),[4.4,4.4,4.4],BA.gold,.3);B(SHAPE.box,T(f.x+22,142,f.y),[42,28,1.6],BA.navy,.3);B(SHAPE.star,M4.ch(T(f.x+22,142,f.y+1.2),M4.rx(Math.PI/2)),[8,1,8],BA.gold,0)}
 // ---- 5 Railcart: two steel rails on the sleepers, striped buffer stops; the cart moves, so boot3D draws it. ----
 {let r=BOOT.rail,a=P0(r.u0,r.v),b=P0(r.u1,r.v);for(let d of [-18,18])box(a.x,1,a.y+d-2,b.x,6,a.y+d+2,BA.metal,.3);
  for(let [p,s] of [[a,1],[b,-1]]){for(let k=0;k<4;k++)box(p.x-s*12,0,p.y-30+k*15,p.x+s*4,30,p.y-15+k*15,k%2?BA.cream:BA.red,.5);for(let d of [-18,18])B(SHAPE.cyl,M4.ch(T(p.x+s*8,20,p.y+d),M4.rz(Math.PI/2)),[7,8,7],'#3a3a4a',.4)}
}
 // ---- The parade ground: the reviewing stand with steps, rails, bunting and two flags; the flagpole; the noticeboard;
 // the two lever posts. ----
 {let q=BOOT.parade,s=q.stand,a=P0(s.u0,s.v0),b=P0(s.u1,s.v1),cx=(a.x+b.x)/2,hh=26;box(a.x,0,a.y,b.x,hh,b.y,BA.wood);box(a.x-3,hh,a.y-3,b.x+3,hh+3,b.y+3,BA.woodD,.5);
  for(let k=0;k<2;k++)box(cx-30,0,b.y+k*9,cx+30,hh-9-k*9,b.y+9+k*9,BA.woodD,.5);let n=12;for(let i=0;i<n;i++){let x0=a.x+(b.x-a.x)*i/n;B(SHAPE.gable,M4.ch(T(x0+(b.x-a.x)/n/2,hh-7,b.y+.8),M4.rz(Math.PI)),[(b.x-a.x)/n-1,12,1],[BA.red,BA.cream,BA.navy][i%3],.2)}
  for(let x of [a.x+4,(a.x+b.x)/2,b.x-4])rod([x,hh,a.y+3],[x,hh+24,a.y+3],1.4,BA.woodD);rod([a.x+4,hh+24,a.y+3],[b.x-4,hh+24,a.y+3],1.4,BA.woodD);B(SHAPE.rbox,T(cx,hh+18,a.y+16),[22,36,14],BA.navy,.5);B(SHAPE.star,M4.ch(T(cx,hh+22,a.y+23.2),M4.rx(Math.PI/2)),[5,1,5],BA.gold,0);
  for(let x of [a.x+6,b.x-6]){B(SHAPE.cyl,T(x,hh+40,a.y+6),[1.6,80,1.6],'#f3efe8',.3);B(SHAPE.box,T(x+(x<cx?11:-11),hh+70,a.y+6),[22,15,1],x<cx?BA.red:BA.navy,.3)}bunting([a.x+6,hh+76,a.y+6],[b.x-6,hh+76,a.y+6],8,10)}
 {let p=P0(...BOOT.parade.flag);B(SHAPE.cyl,T(p.x,2,p.y),[12,4,12],BA.stone,.5);B(SHAPE.cyl,T(p.x,95,p.y),[2.8,190,2.8],'#f3efe8',.4);B(SHAPE.ball,T(p.x,192,
  p.y),[5,5,5],BA.gold,.3);B(SHAPE.box,T(p.x+26,170,p.y),[50,32,1.6],BA.navy,.3);B(SHAPE.star,M4.ch(T(p.x+26,170,p.y+1.2),M4.rx(Math.PI/2)),[9,1,9],BA.gold,0)}
 {let p=P0(...BOOT.parade.notices);for(let s of [-1,1])B(SHAPE.cyl,T(p.x+s*30,50,p.y-8),[3,100,3],BA.woodD,.5);B(SHAPE.box,M4.mul(bootBoardF('notice'),T(0,0,-2)),[66,50,4],BA.woodD,.6);B(SHAPE.gable,M4.ch(T(p.x,104,p.y),M4.ry(Math.PI/2)),[10,12,76],BA.woodD,.5)}
 for(let [u,v] of BOOT.parade.levers){let p=P0(u,v);box(p.x-13,0,p.y-11,p.x+13,24,p.y+11,'#5b6878',.7);for(let k=0;k<4;k++)box(p.x-13.6+k*6.8,18,p.y+11,
  p.x-10+k*6.8,22,p.y+11.8,'#f2cf4a',0);rod([p.x-22,0,p.y+10],[p.x-22,64,p.y+10],1.8,BA.woodD);B(SHAPE.box,M4.ch(T(p.x-22,64,p.y+11.5),M4.rx(-.3)),[66,32,2],
  BA.woodD,.4)}
 // Course signposts.
 for(let [n,u,v] of BOOT.steps){let p=P0(u,v);rod([p.x,0,p.y-4],[p.x,50,p.y-4],2,BA.woodD);B(SHAPE.box,M4.ch(T(p.x,50,p.y),M4.rx(-.28)),[48,25,2],BA.woodD,.4)}
 // ---- Trees and bushes: lone ones and stumps on the meadow, the forest's thin line set back past the walls (north,
 // east and west) and low bushes and logs south (the camera's side). ----
 for(let ob of obstacles){if(ob.kind==='btree')tree(ob.ax,ob.ay,ob.r/20,Math.round(ob.ax));if(ob.kind==='bush')bush(ob.ax,ob.ay,ob.r/18,Math.round(ob.ax));if(ob.kind==='stump'){B(SHAPE.cyl,T(ob.ax,5,ob.ay),[ob.r,10,ob.r],'#8c6a9e',.5);B(SHAPE.cyl,T(ob.ax,10.3,ob.ay),[ob.r-2,.6,ob.r-2],'#e8d4a8',0)}}
 let [y0,y1]=bootSpan(),E=TUNNEL_EXT+520,side=bootU(BOOT_SIDE),road=bootV(BOOT.road[0][1]);
 for(let row=0;row<3;row++)for(let i=0,x=-E+previewRand(row*31)*60;x<W+E;i++,x+=90+previewRand(i*3+row*101)*70){let z=y0-40-row*95-previewRand(i+row*57)*40;tree(x,z,1+row*.1+previewRand(i+row*13)*.25,i+row*400)}
 for(let s of [-1,1])for(let row=0;row<3;row++)for(let i=0,z=y0+30;z<y1-60;i++,z+=90+previewRand(i*5+row*7+s)*70){
  let x=s<0?-side-40-row*95-previewRand(i+row*3)*40:W+side+40+row*95+previewRand(i+row*3)*40;if(s<0&&Math.abs(z-road)<70)continue;tree(x,z,
  .95+previewRand(i+row*9+s)*.3,i+row*300+(s>0?2000:0))}
 for(let i=0,x=-E;x<W+E;i++,x+=46+previewRand(i+900)*46){bush(x,y1+24+previewRand(i+901)*50,1,i+900);if(previewRand(i+902)<.16){let z=y1+40+previewRand(i+903)*40;B(SHAPE.cyl,M4.ch(T(x+20,7,z),M4.rz(Math.PI/2)),[7,56,7],'#8c6a9e',.5)}}
 return smoke}

// ---------- Bootcamp signs and moving details ----------
// Lettered boards and painted faces drawn each frame on the civic quad: one canvas texture per sign and content,
// cached on the context.
const bootTexCache=new Map();
function bootSignTex(key,w,h,paint){let e=bootTexCache.get(key);if(e&&e.gl===R3)return e.tex;let c=document.createElement('canvas');c.width=w;c.height=h;paint(c.getContext('2d'),w,h);let tex=makeTex(c,true);bootTexCache.set(key,{tex,gl:R3});return tex}
function bootQuad(list,tex,F,w,h,alpha){PM(list,civicQuad(),null,M4.ch(F,M4.t(-w/2,h,.6),M4.rx(Math.PI/2),M4.s(w,1,h)),null,WHITE4,{tex,cast:false,...(alpha?{alpha:true,pass:'t'}:{})})}
// A board's canvas: a fill, a border, then lines of text (size, text, colour, font), each squeezed to fit.
function paintBoard(x,w,h,lines,o={}){x.fillStyle=o.bg||'#fff6e2';x.fillRect(0,0,w,h);if(o.grain){x.fillStyle='rgba(90,60,30,.08)';for(let y=6;y<h;
 y+=14)x.fillRect(0,y,w,3)}x.lineWidth=o.border??Math.max(6,h*.06);x.strokeStyle=o.edge||PODIUM.navy;x.strokeRect(x.lineWidth/2,x.lineWidth/2,w-x.lineWidth,
 h-x.lineWidth);
 let total=lines.reduce((s,l)=>s+l[0]*1.18,0),y=(h-total)/2;x.textAlign='center';x.textBaseline='middle';for(let [size,t,col,font] of lines){
  x.font=font||`900 ${size}px "Arial Black","Segoe UI Black",system-ui,sans-serif`;let s=Math.min(1,(w-2*x.lineWidth-20)/Math.max(1,x.measureText(t).width));
  x.save();x.translate(w/2,y+size*.59);x.scale(s,1);x.fillStyle=col||PODIUM.navy;x.fillText(t,0,0);x.restore();y+=size*1.18}}
const BOOT_STEP_NAMES=['TACKLE BAGS','SAND RING','GRENADE RANGE','TAKE THE HILL','RAILCART'];
function boot3D(list){if(EXP.hqRoom)return hq3D(list);let T=M4.t,P0=(u,v)=>bootP(u,v),t=performance.now()*.001,wood={bg:'#c49a6c',edge:'#8a6a4a',grain:true};
 // The welcome board by the gate.
 {let p=P0(150,-15);bootQuad(list,bootSignTex('welcome',620,240,(x,w,h)=>{paintBoard(x,w,h,[[30,'★ PUDDLETON ★','#fff6e2'],[66,'CANDIDATE','#fff6e2'],[66,'BOOTCAMP','#ffd76a']],{bg:PODIUM.navy,edge:'#e0a92e',border:14})}),M4.mul(bootBoardF('welcome'),T(0,-23,.4)),118,46)}
 // The truck's banner on its canvas side facing the camera.
 {let tr=BOOT.truck,a=P0(...tr.a),b=P0(...tr.b),L=len(b.x-a.x,b.y-a.y)+2*tr.r,F=M4.ch(T((a.x+b.x)/2,0,(a.y+b.y)/2),M4.ry(-Math.atan2(b.y-a.y,b.x-a.x)));
  bootQuad(list,bootSignTex('truck',640,140,(x,w,h)=>paintBoard(x,w,h,[[70,'CANDIDATES','#fff6e2']],{bg:BOOT_COL.navy,edge:'#e0a92e',border:10})),M4.ch(F,T(-L/2+52+(L-56)/2,46,tr.r-3.4)),L-80,(L-80)*140/640)}
 // Rooftop and door signs, leaned toward the camera.
 for(let [key,txt,u,v,y,w,yaw,col] of [['room','CHANGING ROOM',86,560,120,96,0,'#b05a8a'],['armory','ARMORY',82,790,86,74,0,BOOT_COL.navy],['hq','COMMAND HQ',92,930,104,72,0,BOOT_COL.navy],['mess','MESS',555,74,104,90,0,BOOT_COL.navy],['vip','VIP',220,1015,94,34,0,'#b05a8a']]){let p=P0(u,v);
  bootQuad(list,bootSignTex('s'+key,w*5,Math.round(w*5*.32),(x,W2,H2)=>paintBoard(x,W2,H2,[[H2*.6,txt,col]],{bg:'#fff6e2',edge:'#e0a92e'})),M4.ch(T(p.x,y,p.y),M4.ry(yaw),M4.rx(-.3)),w,w*.32)}
 {let p=P0(...BOOT.room.sign);bootQuad(list,bootSignTex('species',300,90,(x,w,h)=>paintBoard(x,w,h,[[44,'◀ SPECIES ▶']],{bg:'#fff6e2',edge:'#b05a8a'})),M4.ch(T(p.x,8,p.y),M4.rx(-.45)),62,19)}
 // The Command chalkboard: CONTROLS in chalk.
 {let c=P0(...BOOT.command.board);bootQuad(list,bootSignTex('chalk',360,250,(x,w,h)=>{x.fillStyle='#3f5a4c';x.fillRect(0,0,w,h);x.strokeStyle='#8a6a4a';
  x.lineWidth=16;x.strokeRect(8,8,w-16,h-16);x.fillStyle='rgba(255,255,255,.85)';x.font='700 40px "Comic Sans MS","Segoe Print",cursive';x.textAlign='center';
  x.fillText('CONTROLS',w/2,74);x.font='600 24px "Comic Sans MS","Segoe Print",cursive';x.textAlign='left';for(let [i,l] of ['Move · Push/Dash','Attack · Grab',
  'Block / Phase · Taunt'].entries())x.fillText('• '+l,40,124+i*36)}),M4.mul(bootBoardF('chalk'),T(0,-16,.4)),46,32)}
 // The noticeboard: ORDERS OF THE DAY and the election, the intro card's own words.
 {let p=P0(...BOOT.parade.notices),pod=podiumOn();bootQuad(list,bootSignTex('notice'+pod,600,460,(x,w,h)=>{x.fillStyle='#d9b27a';x.fillRect(0,0,w,h);x.fillStyle='rgba(120,80,40,.12)';for(let i=0;i<300;i++)x.fillRect(previewRand(i)*w,previewRand(i+3)*h,3,3);
   x.save();x.translate(w/2,h/2+10);x.rotate(-.02);x.fillStyle='#fff6e2';x.fillRect(-250,-180,500,370);x.fillStyle='#e0606e';x.beginPath();x.arc(0,-178,10,0,
    TAU);x.fill();x.fillStyle=PODIUM.navy;x.textAlign='center';x.font='900 36px "Arial Black","Segoe UI Black",system-ui,sans-serif';
    x.fillText('ORDERS OF THE DAY',0,-128);x.font='900 52px "Arial Black","Segoe UI Black",system-ui,sans-serif';x.fillStyle='#b05a8a';
    x.fillText('ELECTION DAY!',0,-72);
   x.font='600 22px Georgia,serif';x.fillStyle='#3a2f45';
    let lead=pod?"Puddleton picks its mayor the old-fashioned way: whoever stands alone on the Mayor's Seal, up on the podium, the longest takes office, and the crown.":"Puddleton picks its mayor the old-fashioned way: whoever stands alone on the painted Mayor's Seal the longest takes office, and the crown.",
    y=-30;
   for(let tx of [lead,'EVERYONE ON THE PARADE GROUND TO START.']){let words=tx.split(' '),line='';for(let wd of words){if(x.measureText(line+wd).width>440){
    x.fillText(line.trim(),0,y);y+=30;line=''}line+=wd+' '}if(line.trim())x.fillText(line.trim(),0,y);y+=40}x.restore()}),M4.mul(bootBoardF('notice'),T(0,-24,
    .4)),62,48)}
 // Lever placards: the mode and its line.
 for(let [u,v,id] of BOOT.parade.levers){let p=P0(u,v),traffic=id==='traffic',name=traffic?trafficLabel():grabLabel(),desc=traffic?TRAFFIC_INFO[settings.trafficMode].desc:GRAB_INFO[settings.grabMode].desc;
  bootQuad(list,bootSignTex(`lv${id}${name}`,420,200,(x,w,h)=>{paintBoard(x,w,h,[[30,traffic?'TRAFFIC':'GRAB','#8b7f88'],[58,name.toUpperCase()]],{});
   x.font='700 22px system-ui,sans-serif';x.fillStyle='#3a2f45';x.textAlign='center';x.fillText(desc.length>34?desc.slice(0,33)+'…':desc,w/2,h-30)}),
   M4.ch(T(p.x-22,64,p.y+13),M4.rx(-.3),T(0,-15,0)),64,30)}
 // Course step boards.
 for(let [n,u,v] of BOOT.steps){let p=P0(u,v);bootQuad(list,bootSignTex('step'+n,300,150,(x,w,h)=>{paintBoard(x,w,h,[],{bg:BOOT_COL.navy,edge:'#e0a92e',
  border:8});x.fillStyle='#ffd76a';x.font='900 80px "Arial Black","Segoe UI Black",system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';
  x.fillText(String(n),60,h/2+4);x.fillStyle='#fff6e2';x.font='900 30px "Arial Black","Segoe UI Black",system-ui,sans-serif';x.textAlign='left';
  let words=BOOT_STEP_NAMES[n-1].split(' ');words.forEach((wd,i)=>x.fillText(wd,112,h/2+(i-(words.length-1)/2)*34))}),M4.ch(T(p.x,50,p.y+1.6),M4.rx(-.28),T(0,
  -11.5,0)),46,23)}
 // Rival-candidate cutouts at the grenade range, facing south-west.
 {let tex=bootSignTex('rival',256,384,(x,W2,H2)=>{x.clearRect(0,0,W2,H2);x.lineJoin='round';let ink='#5a4a3a',card='#d9c49a',body='#a9a3b8';x.translate(W2/2,0);
   x.fillStyle=card;x.strokeStyle=ink;x.lineWidth=8;x.beginPath();x.ellipse(0,250,98,120,0,0,TAU);x.fill();x.stroke();x.beginPath();x.arc(0,150,92,0,TAU);x.fill();x.stroke();
   x.fillStyle=body;x.beginPath();x.ellipse(0,258,84,106,0,0,TAU);x.fill();x.beginPath();x.arc(0,152,78,0,TAU);x.fill();
   x.fillStyle='#2b2733';x.fillRect(-52,36,104,62);x.fillRect(-78,92,156,16);x.fillStyle='#e0606e';x.fillRect(-52,80,104,12);
   for(let s of [-1,1]){x.fillStyle='#fff';x.beginPath();x.arc(s*30,146,20,0,TAU);x.fill();x.fillStyle='#2b2733';x.beginPath();x.arc(s*26,150,9,0,TAU);x.fill();x.lineWidth=7;x.beginPath();x.moveTo(s*12,122);x.lineTo(s*50,112);x.stroke()}
   x.fillStyle='#2b2733';x.beginPath();x.moveTo(0,182);x.quadraticCurveTo(-46,170,-58,198);x.quadraticCurveTo(-30,190,0,196);x.quadraticCurveTo(30,190,58,198);x.quadraticCurveTo(46,170,0,182);x.fill();
   x.save();x.rotate(-.42);x.fillStyle='#e0a92e';x.fillRect(-150,240,300,40);x.fillStyle='#2f3d6b';x.font='900 30px "Arial Black","Segoe UI Black",system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('VOTE ME!',0,261);x.restore()});
  BOOT.targets.forEach((tg,i)=>{let g=P0(...tg),d=bootCuts[i]?.down||0,f=d>2.7?(3-d)/.3:d>.4?1:d/.4;bootQuad(list,tex,M4.ch(T(g.x,4,g.y),M4.ry(-Math.PI/4),M4.rx(-.32-f*1.15)),56,84,true)})}
 // The Mini Seal on top of the Hill.
 {let h=BOOT.hill,c=P0(h.u,h.v),r=bootU(h.top),tex=bootSignTex('seal',512,512,(x)=>x.drawImage(sealSprite(),0,0,512,512));PM(list,civicQuad(),null,M4.ch(T(c.x-r,BOOT_HILL_H+.4,c.y-r),M4.s(2*r,1,2*r)),null,WHITE4,{tex,alpha:true,pass:'t',cast:false})}
 // The campfire's flames, flickering.
 {let p=P0(...BOOT.campfire);for(let k=0;k<3;k++){let a=k*TAU/3+t*.7,f=.8+.25*Math.sin(t*9+k*2.1)+.12*Math.sin(t*23+k),x=p.x+Math.cos(a)*4,z=p.y+Math.sin(a)*4;
  P(list,SHAPE.cone,T(x,10+9*f,z),[7,18*f,7],k?[1,.55,.2]:[1,.82,.3],{mode:1,cast:false,ow:0});P(list,SHAPE.cone,T(x,9+6*f,z),[3.6,11*f,3.6],[1,.95,.6],{mode:1,
  cast:false,ow:0})}}}

// ---------- Bootcamp: what the camp does ----------
// Use = the Heavy input (pad Y, keyboard T or ;), free because Heavy is a hold on the attack button. In range of
// something usable a device-specific prompt shows over it: the Armory door swaps Block and Phase, the Command door
// opens your controls on a chalkboard over the tent, each lever flips its rule, and an instructor gives the next tip.
// The changing room is walked into: Use cycles species, Push/Dash accepts, the Ability backs out.
// Instructors and Straw Candidates are scripted props (npc players): no AI, they never move on their own, and physics,
// hits, grabs, throws and deaths treat them as players. The railcart is one vehicle swinging along its rails. Nothing
// here is recorded in match stats; the lobby's own record (bootLast) goes in the results JSON.
let bootRoom=null,bootCart=null,bootBags=[],bootCuts=[],bootHill={fill:0,owner:null,contested:false,fx:0},bootLast=null,bootRec=null,bootForceT=0,bootSuspended=false,bootDropSel=0;
const BOOT_INST_COL='#e8bd4a',BOOT_DUMMY_COL='#d9c08f',BOOT_HILL_FILL=6,BOOT_POST_R=60;
const NPC_IN=Object.freeze({x:0,y:0,push:false,pushHeld:false,light:false,lightHeld:false,heavy:false,grab:false,abilityEdge:false,mash:false,block:false,phase:false,taunt:-1});
// The instructors' lines: {push}, {attack}, {heavy}, {grab}, {ability}, {taunt} and {use} become the listener's keys.
const BOOT_LINES=[
 ()=>['HOLD {push} TO CHARGE, CANDIDATE! RELEASE TO LUNGE INTO THE ISSUES!','TAP {push} FOR A QUICK HOP. CHARGE TO MID OR FULL TO REACH THE FAR BAGS!',
  'A PUSH NEVER HURTS. IT JUST MOVES VOTERS... INTO TRAFFIC.',
  settings.attackMode==='split'?'{attack} SLAPS, {heavy} BONKS! THE DUMMIES CAN TAKE IT!':settings.attackMode==='heavy'?'{attack} BONKS! THE DUMMIES CAN TAKE IT!':'TAP {attack} TO SLAP! HOLD IT TO BONK! THE DUMMIES CAN TAKE IT!'],
 ()=>['{grab} NEAR A DUMMY TO GRAB IT. AIM WHERE YOU MOVE. LET THE PRESS SEE IT FLY!',
  grabNone()?'NO GRABBING CANDIDATES THIS ELECTION. THROW THE PARTS!':grabSnapOn()?'A SNAP GRAB THROWS ITSELF. AIM WHILE IT WINDS UP!':'GRAB, DRAG, {grab} AGAIN TO THROW.',
  'HIT A CUTOUT FOR A HEADLINE! SLAM THEM INTO WALLS FOR BONUS DAMAGE.','PICK UP A LOOSE BODY PART AND THROW IT. OPPOSITION RESEARCH!'],
 p=>['THAT CART NEVER STOPS. IN TOWN, NEITHER DOES THE TRAFFIC!',
  p?.ability==='phase'?'HOLD {ability} TO PHASE RIGHT THROUGH IT. LIKE A CAMPAIGN PROMISE.':'HOLD {ability} TO BLOCK. TAP IT JUST AS IT HITS TO PARRY! A BLOCK STOPS THE CART COLD.',
  'YOUR GUARD RUNS OUT. WATCH THE ICON OVER YOUR HEAD!','BLOCK OR PHASE? {use} AT THE ARMORY DOOR TO SWAP.'],
 ()=>['STAND ALONE ON THE SEAL TO FILL YOUR VOTES. TWO ON IT? NOBODY COUNTS!','{taunt} TO TAUNT! FINISH ONE AND YOU\'RE PUMPED!',
  '{use} AT A LEVER TO CHANGE THE RULES OF THE STREET.','NEW FACE? THE CHANGING ROOM. YOUR CONTROLS? {use} AT THE COMMAND TENT.',
  'EVERYONE ON THE PARADE GROUND TO START THE ELECTION!']];
const BOOT_GAGS=['PUT ME DOWN, MAGGOT!',"THAT'S ASSAULT ON AN OFFICER!",'NOTED FOR YOUR FILE!',"I'VE SURVIVED WORSE PRIMARIES!"];
function bootHumans(){return players.filter(p=>!p.npc)}
function bootNpc(kind,k,sp,name,u,v,color){let s=bootP(u,v),p=makePlayer({type:'npc',slot:20+k,sp,ability:'block',tut:false},100+k);Object.assign(p,{npc:kind,
 name,tag:name,color,baseSlot:0,spawn:s,post:s,lineI:0,met:new Set(),offT:0});bootReset(p);Object.assign(p,{x:s.x,y:s.y,protected:false,fx:0,fy:1,baseSlot:-1});
 return p}
function bootSpawnNpcs(){if(EXP.hqRoom)return hqSpawnNpcs();BOOT.posts.forEach((s,k)=>players.push(bootNpc('instructor',k,s.sp,s.name,s.u,s.v,BOOT_INST_COL)));
 [...BOOT.ring.dummies,...BOOT.ammo].forEach(([u,v],k)=>{let d=bootNpc('dummy',10+k,'frog','Straw Candidate',u,v,BOOT_DUMMY_COL);d.noTag=true;players.push(d)})}
