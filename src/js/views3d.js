// ---------- Small views ----------
// Portraits, the lobby's critter cards and the Key Bindings mascot are 3D critters rendered on one shared offscreen
// WebGL context (UG) and copied into their own 2D canvases, so every frame, plate and overlay around them stays X39.03's
// 2D drawing. smallRender draws a list into the top-left w×h of the offscreen canvas and returns that canvas.
let UG=null;const SMALL_SUN=nrm3([.85,1,.5]);
function smallRender(w,h,list,view){useGL(UG);let c=UG.canvas;if(c.width<w||c.height<h){c.width=Math.max(c.width,w);c.height=Math.max(c.height,h)}
 // Pass 5 fixes: clear a two-pixel border too, so a scaled copy never samples an older render beside this one.
 gl.enable(gl.SCISSOR_TEST);gl.scissor(0,Math.max(0,c.height-h-2),w+2,h+2);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
 renderScene({vp:view.vp,eye:view.eye,x:0,y:c.height-h,w,h,clear:[0,0,0,0]},{list,shadowOn:false,outlines:settings.outlines,sun:SMALL_SUN});useGL(WG);return c}
// Draws one critter into the rectangle (X0, Y0, Wd, Ht) of a 2D context, its feet at (feetX, feetY) and k pixels per
// figure unit, seen from the front and a little above (pitch, radians), at the context's own pixel density. The list is
// built on the offscreen context, whose meshes it draws.
const SMALL_R=48;
function drawCritter3D(x,X0,Y0,Wd,Ht,feetX,feetY,k,o,pitch=.12){let m=x.getTransform(),s=Math.hypot(m.a,m.b)||1,pw=Math.max(1,Math.round(Wd*s)),ph=Math.max(1,Math.round(Ht*s));if(pw>2048||ph>2048)return;
 let list=[],q=SMALL_R/k,cx=(X0+Wd/2-feetX)*q,cy=(feetY-(Y0+Ht/2))*q,eye=[1000*Math.cos(pitch),1000*Math.sin(pitch),0],v=M4.look(eye,[0,0,0],[0,1,0]),vp=M4.mul(M4.ortho(cx-Wd/2*q,cx+Wd/2*q,cy-Ht/2*q,cy+Ht/2*q,10,2600),v);
 useGL(UG);critter3D(list,{x:0,z:0,yaw:0,R:SMALL_R,...o});
 x.drawImage(smallRender(pw,ph,list,{vp,eye}),0,0,pw,ph,X0,Y0,Wd,Ht)}
// Pass 5 fixes: a species' real top in figure units (ear tips, tuft) at the peak of the idle breath, outline included,
// measured from its parts' vertices once per species and outline width; portraits frame on it.
const crTopCache=new Map();
function crTopReal(sp){let key=sp+':'+INKW(),v=crTopCache.get(key);if(v!=null)return v;if(!UG)return CR_TOP[sp]||CR.top;useGL(UG);let list=[],R=SMALL_R,top=0,shapeOf=new Map(Object.keys(SHAPE).map(k=>[R3.meshes[k],SHAPE[k]]));
 critter3D(list,{sp,color:'#888888',x:0,z:0,yaw:0,R,t:Math.PI/2/2.6,pose:'idle',seed:0});
 for(let e of list){let sh=shapeOf.get(e.mesh);if(sh)for(let m of [e.m,e.mo])if(m)for(let i=0;i<sh.p.length;i+=3){let y=m[1]*sh.p[i]+m[5]*sh.p[i+1]+m[9]*sh.p[i+2]+m[13];if(y>top)top=y}}
 R3.dynI=0;useGL(WG);v=top/R;crTopCache.set(key,v);return v}
// A portrait bust in X39.03's frame, a little wider so the ears (and a crown) fit: the ears' tips .1 units under the
// canvas top. Modes:
// idle (breathing), blink, win (arms up, happy eyes), ko (× eyes, faded) and sil (a dark silhouette).
function drawBust3D(x,W,H,o){let r=H/(PORTRAIT_SPAN+.35),top=crTopReal(o.sp),mode=o.mode,sil=mode==='sil',
  c={sp:o.sp,color:mode==='ko'?hexMix(o.color,'#8c8784',.5):o.color,pose:mode==='win'?'knock':'idle',t:o.t||0,seed:3,dmg:o.dmg,look:o.look,face:mode==='blink'?'blink':mode==='win'?'happy':mode==='ko'?'dead':null,solid:sil?[.094,.125,.165]:null,solidInk:[.024,.031,.043]};
 drawCritter3D(x,0,0,W,H,W/2,(.1+top)*r,r,c,.1)}

// ---------- Settings previews ----------
// X39.04: in 3D, every actor a settings preview draws is a 3D render on the offscreen context, in its place and at its
// size: critters (avDraw, so every pose, view, face and flop carries over), vehicles (drawVehicle, seen from the arena
// camera's angle) and fallen bodies and severed parts (drawPiece). The previews' own ground, telegraphs, rings, bubbles
// and diagrams stay X39.03's 2D drawing, and the chart previews (charge timeline, force, phase meter, damage and the
// minimaps) are untouched. sprite3D tells a 2D context that takes these 3D renders: a settings preview, or the main
// menu's paper (pass 5).
function sprite3D(x){return!!UG&&is3D()&&(!!x.canvas?.classList?.contains('preview')||x.canvas?.id==='mmCanvas')}
// A critter as avDraw draws it: feet at the origin, r pixels per avatar unit, front, back or side view (flip turns the
// side view), spin and tilt as a roll in the screen's plane. X39.12 fix: a rolled critter renders into a square round
// its roll pivot (1.2 figure units up) that holds the upright box at any angle, so tumbling ears and feet aren't clipped.
function avDraw3D(x,o){let r=o.r,yaw=o.view==='side'?(o.flip||1)*Math.PI/2:o.view==='back'?Math.PI:0,roll=(o.spin||0)+(o.tilt||0),R=SMALL_R,k=r*.98,
  [X0,Y0,Wd,Ht]=roll?[-3.25*r,-1.2*k-3.25*r,6.5*r,6.5*r]:[-1.9*r,-3.7*r,3.8*r,4.1*r];
 drawCritter3D(x,X0,Y0,Wd,Ht,0,0,k,{sp:o.sp,color:o.color,pose:o.pose,t:o.t,walk:o.walk,phase:o.phase,charge:o.charge,full:o.full,face:o.face,crown:o.crown,dmg:o.dmg,slump:o.slump,hurt:o.hurt,look:o.look,hide:o.hide,seed:o.seed,dazed:o.dazed,
  root:M4.ch(M4.t(0,1.2*R,0),M4.rx(-roll),M4.t(0,-1.2*R,0),M4.ry(yaw),M4.s(R))},.25)}
// A list rendered from the south at pitch p, orthographic, into the rectangle (X0, Y0, Wd, Ht) of a 2D context whose
// ground plane is the world's x–z plane (2D y is world z), at the context's pixel density.
function groundSprite(x,X0,Y0,Wd,Ht,list,p=.95){let m=x.getTransform(),s=Math.hypot(m.a,m.b)||1,pw=Math.max(1,Math.round(Wd*s)),ph=Math.max(1,Math.round(Ht*s));if(pw>2048||ph>2048)return;let sp=Math.sin(p),eye=[0,1200*sp,1200*Math.cos(p)];
 x.drawImage(smallRender(pw,ph,list,{vp:M4.mul(M4.ortho(X0,X0+Wd,-(Y0+Ht)*sp,-Y0*sp,10,3000),M4.look(eye,[0,0,0],[0,1,0])),eye}),0,0,pw,ph,X0,Y0,Wd,Ht)}
function drawVehicle3D(x,car,scale){let type=car.type||'car',L=VEHICLES[type].length,list=[];x.save();x.translate(car.x,car.y);x.rotate(car.angle||0);x.scale(scale,scale);
 useGL(UG);car3D(list,{x:0,y:0,angle:0,type,length:L});groundSprite(x,-L/2-16,-CAR_WIDTH/2-72,L+32,CAR_WIDTH+90,list);x.restore()}
// A ragdoll (centred as drawRemainBody centres it: feet at 1.05 r below the origin) or a severed part (centred on its
// rig group), front view, so the 2D rotation by the piece's angle lays it down.
function drawPiece3D(x,pc){let r=pc.r,R=SMALL_R,o={sp:pc.sp,color:pc.color,t:pc.t,gore:pc.full};
 if(pc.kind==='body'){Object.assign(o,{pose:'knock',face:'dead',hide:pc.hide,flop:lowQuality()?null:pc.flop,sway:{ta:Math.PI/2}});drawCritter3D(x,-2*r,-2.6*r,4*r,4.2*r,0,-RM_CENTER*r,r*.98,o,.25);return}
 let c=CR_CENTRE[pc.g]||CR_CENTRE.torso;Object.assign(o,{only:pc.g,face:pc.g==='head'?'horror':null,root:M4.ch(M4.s(R),M4.t(-c[0],-c[1],-c[2]))});drawCritter3D(x,-1.5*r,-1.5*r,3*r,3*r,0,0,r*.98,o,.25)}
// The Camera tab's preview: the arena from the current camera settings as a 1920×1080 window would show it, with the
// side gutters and their player cards, the arena box and a critter on each spawn. Redrawn only when the camera, the
// layout or the look changes.
let camPvKey='';
function drawCameraPreview(){let c=$('#cameraPreview');if(!c||!WG||!UG)return;let x=c.getContext('2d'),w=1920,h=1080,key=[is3D(),settings.cameraPitch,settings.cameraFov,settings.cameraMargin,settings.cameraZoom,settings.critterScale,settings.outlines,settings.outlineWidth,staticKey3D(),c.width].join();if(key===camPvKey)return;camPvKey=key;
 x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,c.width,c.height);if(!is3D()){x.fillStyle='#2a2f36';x.fillRect(0,0,c.width,c.height);x.fillStyle='#cfd6dd';x.font='600 14px system-ui';x.textAlign='center';x.fillText('Switch the renderer to 3D to preview the camera',c.width/2,c.height/2);return}
 let gut=w/h>=GUTTER_ASPECT,side=gut?clamp(w*.17,GUTTER_MIN,GUTTER_MAX):SIDE_GAP,sc=Math.max(320/W,Math.min((h-24)/H,(w-2*side)/W)),aw=Math.floor(W*sc),ah=Math.floor(H*sc),al=(w-aw)/2,at=(h-ah)/2,
  cv=fitCamera(w,h,aw*settings.cameraZoom,ah*settings.cameraZoom,{rect:playRect3D()}),list=[];
 useGL(UG);ensureStatics();for(let i=0;i<4;i++){let s=spawns[i];if(s)critter3D(list,{sp:AV_SPECIES[i],color:colors[i],x:s.x,z:s.y,yaw:Math.atan2(-(H/2-s.y),W/2-s.x),R:PLAYER_R*PLAYER_VISUAL_SCALE*settings.critterScale,t:1,seed:i})}
 let gc=UG.canvas,pw=c.width,ph=c.height;if(gc.width<pw||gc.height<ph){gc.width=Math.max(gc.width,pw);gc.height=Math.max(gc.height,ph)}
 renderScene({vp:cv.vp,eye:cv.eye,x:0,y:gc.height-ph,w:pw,h:ph,clear:[...SKY3,1]},{grounds:groundsList(),statics:statics3D(),list,lightVP:R3.lightVP,shadowOn:settings.shadows,outlines:settings.outlines,tun:tunBox()});useGL(WG);
 x.drawImage(gc,0,0,pw,ph,0,0,pw,ph);let k=pw/w;x.save();x.scale(k,k);
 x.setLineDash([14,10]);x.lineWidth=3;x.strokeStyle='rgba(255,255,255,.85)';x.strokeRect(al,at,aw,ah);x.setLineDash([]);
 if(gut){let tw=Math.floor(Math.min(al-2*TALL_PAD,TALL_MAX)),th=h*.36;for(let i=0;i<4;i++){let west=i===0||i===3,north=i<2,cx=west?(al-tw)/2:w-(al+tw)/2,cy=north?TALL_PAD:h-TALL_PAD-th;x.fillStyle=colors[i]+'99';x.beginPath();x.roundRect(cx,cy,tw,th,tw*.08);x.fill();x.fillStyle='#fff';x.font='900 40px system-ui';x.textAlign='center';x.fillText('P'+(i+1),cx+tw/2,cy+th/2+14)}}
 x.fillStyle='rgba(20,16,30,.7)';x.fillRect(12,h-62,330,46);x.fillStyle='#fff';x.font='800 26px system-ui';x.textAlign='left';x.fillText('1920 × 1080 · arena box dashed',24,h-30);x.restore()}
// The outline preview: a critter and a taxi at their in-game size, seen from the arena camera's angle, with the current
// outline settings.
let olPvKey='';
function drawOutlinePreview(){let c=$('#outlinePreview');if(!c||!UG)return;let x=c.getContext('2d'),key=[is3D(),settings.outlines,settings.outlineWidth,settings.critterScale,c.width].join();if(key===olPvKey)return;olPvKey=key;
 x.setTransform(1,0,0,1,0,0);x.fillStyle=PAL.land;x.fillRect(0,0,c.width,c.height);if(!is3D())return;
 let k=c.height/240,list=[],R=PLAYER_R*PLAYER_VISUAL_SCALE*settings.critterScale;useGL(UG);critter3D(list,{sp:'rat',color:colors[0],x:-95,z:20,yaw:-Math.PI/2,R,t:1,seed:1});car3D(list,{x:95,y:20,angle:0,type:'car',length:CAR_LENGTH});
 x.save();x.translate(c.width/2,c.height*.7);x.scale(k,k);groundSprite(x,-c.width/2/k,-c.height*.7/k,c.width/k,c.height/k,list,.96);x.restore()}

// ---------- Main menu ----------
// X39.04 pass 5: the menu is X39.03's own composition (drawMainMenu): paper, the torn band, the FROGXEL logo with a
// "3D MADNESS" ribbon, sparkles and the same layout. Its critters and debris are 3D renders at X39.03's spots and sizes
// (sprite3D), each critter shown once: the hero in front, one standing mid-distance, one tumbling, and the fourth as
// the gag's victim. The band is a window onto the live 3D town on the world canvas behind: an orthographic camera,
// rolled with the band and tilted 10° down, looks across the avenue at the north shopfronts and town hall, drifting
// sideways, against X39.03's band sky. X39.03's gag state runs on: band position s maps to world x and the band's
// cross axis v to height, so the taxi and its victim play on the north middle lane, in 3D.
const MENU_SKY=rgb('#bfe6f3');
function menuBand3D(t,w,h,C,laneV,u,pedS,pr,ped,car,pedI,e){if(!WG)return;useGL(WG);resizeWorld();ensureStatics();worldDecals(false);
 let k=w/1650,p=.17,laneZ=H/2-MAIN_LANES[1],xc=W/2+Math.sin(t*.05)*50,T=[xc,0,laneZ],f=[0,-Math.sin(p),-Math.cos(p)],eye=[xc,3400*Math.sin(p),laneZ+3400*Math.cos(p)],u0=[0,Math.cos(p),-Math.sin(p)],
  a=-MM_ANGLE,side=cross3(f,u0),up=add3(u0.map(v=>v*Math.cos(a)),side.map(v=>v*Math.sin(a))),ca=Math.cos(MM_ANGLE),sa=Math.sin(MM_ANGLE),S={x:C.x-sa*laneV,y:C.y+ca*laneV},
  vp=M4.mul(M4.ortho(-S.x/k,(w-S.x)/k,-(h-S.y)/k,S.y/k,10,9000),M4.look(eye,T,up)),list=[],R=pr/k,face=-Math.PI/2;
 if(e>=1){let X=s=>xc+s/k,pi=AV_SPECIES[pedI],pc=colors[pedI];
  if(ped.state==='stand'||ped.state==='drop'){let kk=ped.state==='drop'?ped.t/.4:1;critter3D(list,{sp:pi,color:pc,x:X(pedS),y:(1-kk*kk)*laneV*2.6/k,z:laneZ,yaw:face,R,t:t*1.3,seed:5})}
  else if(ped.state==='fly')critter3D(list,{sp:pi,color:pc,root:M4.ch(M4.t(X(ped.s),(laneV-ped.v)/k+R*1.2,laneZ),M4.rz(-ped.spin),M4.s(R),M4.t(0,-1.2,0)),R,pose:'knock',t,face:'horror'});
  if(car)car3D(list,{x:X(car.s),y:laneZ,angle:0,type:'car',length:CAR_LENGTH,menu:true})}
 renderScene({vp,eye,x:0,y:0,w:world.width,h:world.height,clear:[...MENU_SKY,1]},{grounds:groundsList(),statics:statics3D(),list,lightVP:R3.lightVP,...shadowArgs(),outlines:settings.outlines,tun:tunBox()})}
// The menu's debris as 3D: a torn ear, an eyeball on its nerve and a tail, about 40 units across like X39.03's drawings.
function drawDebris3D(x,d){let list=[],c=d.c?rgb(d.c):[1,1,1],Q=(sh,m,dd,cc,ow)=>P(list,sh,m,dd,cc,{pass:'r',ow:ow??INKW()}),T=(pts,rs,cc)=>{let tm=tubeCached(pts,rs,INKW());PM(list,tm[0],tm[1],IDENT,tm[1]?IDENT:null,cc,{pass:'r'})};useGL(UG);
 if(d.k==='eye'){Q(SHAPE.sphere,IDENT,[13,13,13],[1,1,1]);Q(SHAPE.ball,M4.t(11,2,0),[4,6,6],rgb('#1a1418'),0);T([[-10,0,0],[-18,-6,2],[-27,-9,5]],[3.2,2.9,2.6],rgb(GORE_PINK))}
 else if(d.k==='ear'){Q(SHAPE.sphere,IDENT,[5,20,17],c);Q(SHAPE.sphere,M4.t(3,1,0),[3,13,11],rgb('#ff9cba'),0);Q(SHAPE.sphere,M4.t(0,-19,0),[7,3,13],rgb(GORE_RED),0)}
 else{T([[-22,-8,0],[-10,6,0],[4,-6,0],[18,8,0]],[5.2,4.8,4.3,3.6],c);Q(SHAPE.sphere,M4.t(-23,-9.5,0),[4.6,4.6,4.6],rgb(GORE_RED),0)}
 let m=x.getTransform(),sc=Math.hypot(m.a,m.b)||1,pw=Math.round(80*sc),ph=Math.round(80*sc),eye=[0,0,1000],vp=M4.mul(M4.ortho(-40,40,-40,40,10,2000),M4.look(eye,[0,0,0],[0,1,0]));
 if(pw>1&&pw<=2048)x.drawImage(smallRender(pw,ph,list,{vp,eye}),0,0,pw,ph,-40,-40,80,80)}

// ---------- Camera outside play ----------
// The camera may move once a round has ended (precedent X38.05); during play it is the fixed arena view. At a round's
// end it leans a little toward the winner; on the match's last round it closes in on the winner and drifts slowly.
// camK eases toward that blend and back to the arena view during the next countdown.
let camK=0;
function viewCam3D(dt){let w=roundWinner,won=!!w&&w.roundWins>=settings.roundWins,target=phase==='roundEnd'&&w?(won?1:.3):0;camK=phase==='play'||!w?0:camK+(target-camK)*Math.min(1,dt*(target>camK?1.4:2.4));if(camK<.002)return cam;
 let f=w.alive?w:spawnOf(w),hw=Math.max(150,crR(w)*3.8),close=fitCamera(cam.cw,cam.ch,cam.cw,cam.ch,{rect:[f.x-hw,f.y-hw*1.7,f.x+hw,f.y+hw*.45],pitch:30,margin:0}),e=camK*camK*(3-2*camK),mix=(a,b)=>a.map((v,i)=>v+(b[i]-v)*e),T=mix(cam.T,close.T);let eye=mix(cam.eye,close.eye);
 if(won){let yaw=Math.sin((performance.now()-roundEndAt)*.00035)*.22*e,d=sub3(eye,T),cy=Math.cos(yaw),sy=Math.sin(yaw);eye=add3(T,[d[0]*cy+d[2]*sy,d[1],-d[0]*sy+d[2]*cy])}
 return{eye,T,proj:Float32Array.from(mix([...cam.proj],[...close.proj])),cw:cam.cw,ch:cam.ch}}

// ---------- Upright overlay ----------
// The upright 2D cues pinned over the 3D view on #ov3d: health bars, the out-of-bounds countdown, tutorial bubbles, the
// car-threat "!", name tags, cartoon stars and damage numbers, debug labels and the round-end iris (comic bursts and
// stamps moved into the scene in the pass 6 fixes: drawComics3D). X39.03's drawing runs unchanged in a frame whose origin is a projected world point and whose scale is that
// point's pixels per world unit; the tags and badges keep a fixed pixel size.
let ovD=1;
function ovBegin(){let d=renderDpr(),w=Math.max(1,Math.round(innerWidth*d)),h=Math.max(1,Math.round(innerHeight*d));if(ov3d.width!==w||ov3d.height!==h){ov3d.width=w;ov3d.height=h}ovD=w/Math.max(1,innerWidth);let o=ov3d.getContext('2d');o.setTransform(1,0,0,1,0,0);o.clearRect(0,0,w,h);return o}
// Pass 6 fixes: death bursts and stamps draw on their own canvas (same size as the overlay), laid into the 3D scene over
// the floor and the town but under everything that moves (renderScene's comic pass), so critters, vehicles, remains,
// effects and cues pass in front of them. Damage numbers and stars stay on the overlay.
const comicCv=document.createElement('canvas');
function drawComics3D(){let fx=gameScene.fx.filter(f=>f.kind==='stamp'||f.kind==='comic');if(!fx.length)return null;let d=renderDpr(),w=Math.max(1,Math.round(innerWidth*d)),h=Math.max(1,Math.round(innerHeight*d));
 if(comicCv.width!==w||comicCv.height!==h){comicCv.width=w;comicCv.height=h}ovD=w/Math.max(1,innerWidth);let o=comicCv.getContext('2d'),saved=ctx;ctx=o;o.setTransform(1,0,0,1,0,0);o.clearRect(0,0,w,h);
 try{for(let f of fx){o.save();bbAt(o,f.x,0,f.y,f.x,f.y);drawBursts(o,{fx:[f]});o.restore()}}finally{ctx=saved}
 if(!R3.comicTex)R3.comicTex=makeTex(comicCv,false);else uploadTex(R3.comicTex,comicCv);return R3.comicTex}
// Maps the 2D point (ax, ay) onto the world point (wx, wy, wz), upright and facing the camera.
function bbAt(o,wx,wy,wz,ax,ay){let s=project(wx,wy,wz),k=pxPerUnit(wx,wy,wz)*ovD;o.setTransform(k,0,0,k,s.x*ovD-k*ax,s.y*ovD-k*ay);return k}
// A frame in CSS pixels whose origin is the projected world point.
function pxAt(o,wx,wy,wz){let s=project(wx,wy,wz);o.setTransform(ovD,0,0,ovD,s.x*ovD,s.y*ovD)}
// X39.14: moves whatever is drawn next up the screen by px CSS pixels (overhead cues stacking above the guard icon).
function liftOv(o,px){if(!px)return;let m=o.getTransform();m.f-=px*ovD;o.setTransform(m)}
// The guard icon's half-width and its gap above the head top, in CSS px at guardIconScale 1.
const GUARD_ICON=10,GUARD_ICON_GAP=12;
function crTop(p){return(CR_TOP[avSpecies(p)]||CR.top)*crR(p)}
function drawOverlay3D(t){let o=ovBegin(),saved=ctx,sc=gameScene;ctx=o;
 try{for(let p of players)overlayPlayer(o,p,t);bootOverlay(o,t);
  for(let f of sc.fx){o.save();
   if(f.kind==='star'||f.kind==='num'){bbAt(o,f.x,f.kind==='num'?0:18,f.y,f.x,f.y);drawFxOver(o,{fx:[f],remains:[],drops:[]},[])}
   o.restore()}
  if(settings.debugOverlay)for(let p of players){if(!p.alive)continue;o.save();bbAt(o,p.x,0,p.y,p.x,p.y);let ph=p.phaseState,s=`C${p.charges} ${p.ability==='phase'?`P${Math.round(ph.meter*100)}${ph.on?' ON':''}${ph.lock>0?' X'+ph.lock.toFixed(1):''}`:`B${Math.round(p.block.stamina*100)}${p.block.lock>0?' L'+p.block.lock.toFixed(1):''}`}`;frogFrame(o,p);o.font='700 26px ui-monospace,Consolas,monospace';o.textAlign='center';o.textBaseline='top';o.lineWidth=5;o.strokeStyle=PAL.ink;o.fillStyle='#fff';o.strokeText(s,0,p.r*ZOOM*PLAYER_VISUAL_SCALE+16);o.fillText(s,0,p.r*ZOOM*PLAYER_VISUAL_SCALE+16);o.restore()}
  drawIris3D(o)}
 finally{ctx=saved}}
// One player's upright cues: the health bar at the feet (X39.03's, in the avatar's own frame), then over the head the
// out-of-bounds digit, the tutorial bubble, or else the name tag, with the grab ring and the car-threat badge beside it.
function overlayPlayer(o,p,t){if(!p.alive||p.room)return;let r=p.r*ZOOM,V=PLAYER_VISUAL_SCALE*settings.critterScale/ZOOM,top=Math.max(crTop(p),carryTop(p));
 o.save();bbAt(o,p.x,0,p.y,p.x,p.y);o.translate(p.x,p.y);o.scale(V,V);drawHealthBar(o,p,9,r*1.7);o.restore();
 // X39.14 guard icon over the head, above the stars; the digit, bubble, name tag and megaphone stack above it (lift).
 let gi=guardIconState(p),gs=GUARD_ICON*settings.guardIconScale,lift=gi?gs*2.5+4:0;
 if(gi){o.save();pxAt(o,p.x,top,p.y);o.translate(0,-GUARD_ICON_GAP-gs*1.35);drawGuardIcon(o,gi,gs);o.restore()}
 if(p.oobT>0){let left=Math.max(0,settings.oobKillTime-p.oobT),u=clamp(p.oobT/settings.oobKillTime,0,1),on=oobBlinkOn(p),n=String(Math.max(1,Math.ceil(left))),fs=Math.round(OOB_DIGIT*(1+.5*u));
  o.save();bbAt(o,p.x,top,p.y,p.x,p.y);liftOv(o,lift);frogFrame(o,p);let y=-fs*.5-8;o.font=`900 ${fs}px system-ui,sans-serif`;o.textAlign='center';o.textBaseline='middle';o.lineJoin='round';o.lineWidth=fs*.16;o.strokeStyle=PAL.ink;o.strokeText(n,0,y);o.fillStyle=on?'#fff':p.color;o.fillText(n,0,y);o.restore()}
 else if(p.tut){o.save();bbAt(o,p.x,top+6,p.y,p.x,p.y+(-2.45*r*PLAYER_VISUAL_SCALE-8)/ZOOM);liftOv(o,lift);drawTutorialBubble(p);o.restore()}
 else if(settings.nameTags&&!p.noTag){let tag=p.tag||p.name.split(' ')[0];o.save();pxAt(o,p.x,top,p.y);liftOv(o,lift);o.font='900 13px system-ui,sans-serif';let w=o.measureText(tag).width+12;o.translate(0,-13);o.fillStyle=PAL.ink;o.beginPath();o.roundRect(-w/2,-9,w,19,8);o.fill();o.fillStyle=p.color;o.beginPath();o.roundRect(-w/2+2,-7,w-4,15,6);o.fill();o.fillStyle='#fff';o.textAlign='center';o.textBaseline='middle';o.lineWidth=3;o.strokeStyle=PAL.ink;o.strokeText(tag,0,1);o.fillText(tag,0,1);o.restore()}
 // Grab rings (pass 5 fixes): X39.03's hitbox rings, upright beside the tag (the grabber's left, the victim's right). The grabber's white ring empties as its
 // hold runs out; the victim's ring in its colour fills with each mash press, rimmed gold while it can counter. X39.15
 // pass 1: none under Snap, which has no hold or mash (the throw arrow is its grab cue).
 if((p.holding||p.heldBy)&&!snapLocked(p)){let hold=!!p.holding,k=hold?clamp(p.holdT/settings.grabHoldTime,0,1):clamp((p.mash||0)/settings.grabBreakPresses,0,1),R=10;o.save();pxAt(o,p.x,top,p.y);o.translate(hold?-30:30,-26);o.lineCap='round';
  o.fillStyle=PAL.ink;o.beginPath();o.arc(0,0,R+6,0,TAU);o.fill();o.lineWidth=5;o.strokeStyle='rgba(255,255,255,.2)';o.beginPath();o.arc(0,0,R,0,TAU);o.stroke();
  o.strokeStyle=hold?'#fff':p.color;o.beginPath();o.arc(0,0,R,-Math.PI/2,-Math.PI/2+k*TAU);o.stroke();
  if(!hold&&p.mashFx>0){o.globalAlpha=p.mashFx/MASH_FX;o.lineWidth=2;o.strokeStyle='#fff';o.beginPath();o.arc(0,0,R+9,0,TAU);o.stroke();o.globalAlpha=1}
  if(!hold&&p.canCounter&&p.counterT>0){o.lineWidth=3;o.strokeStyle=PARRY_GOLD;o.beginPath();o.arc(0,0,R+6,0,TAU);o.stroke()}o.restore()}
 if(settings.fxCarThreat&&p.threat){let k=clamp(1-p.threat.t/settings.carThreatLead,0,1),c=TELEGRAPH_RGB[p.threat.type]||TELEGRAPH_RGB.car,R=11+3*k+Math.sin(t*20)*1.5;o.save();pxAt(o,p.x,top,p.y);o.translate(p.heldBy?58:24,-26);o.fillStyle=PAL.ink;o.beginPath();o.arc(0,0,R+3,0,TAU);o.fill();o.fillStyle=`rgb(${c})`;o.beginPath();o.arc(0,0,R,0,TAU);o.fill();o.font=`900 ${Math.round(R*1.5)}px system-ui,sans-serif`;o.textAlign='center';o.textBaseline='middle';o.fillStyle=PAL.ink;o.fillText('!',0,1);o.restore()}
 if(p.taunt)drawTaunt3D(o,p,top);
 if(p.refreshFx>0&&critterHud())drawRefresh3D(o,p,top,lift)}
// The round-end iris in screen space: the window closes to a circle on the winner.
function drawIris3D(o){if(phase!=='roundEnd'||!settings.irisOut||!roundWinner||flow)return;let el=(performance.now()-roundEndAt)/1000,k=clamp((el-(ROUND_END_BEAT-IRIS_TIME))/IRIS_TIME,0,1);if(k<=0)return;
 let w=roundWinner,c=w.alive?w:spawns[w.baseSlot],q=project(c.x,CR.mid*crR(w),c.y),rad=Math.hypot(innerWidth,innerHeight)*(1-k)**2*ovD;o.save();o.setTransform(1,0,0,1,0,0);o.beginPath();o.rect(0,0,ov3d.width,ov3d.height);o.arc(q.x*ovD,q.y*ovD,Math.max(0,rad),0,TAU,true);o.fillStyle='#140c1c';o.fill();if(rad>4){o.beginPath();o.arc(q.x*ovD,q.y*ovD,rad,0,TAU);o.lineWidth=6*ovD;o.strokeStyle=w.color;o.stroke()}o.restore()}
