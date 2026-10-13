// ---------- Floor decals ----------
// X39.10 pass 14 fix: in 3D the zone ring is a band of geometry lying on the ground, climbing the island's kerbs where it
// crosses them, so the kerbs never hide it and it stays on the zone's true edge. drawZoneRing paints it each frame into
// its own small texture (every state: neutral, held, the RECOUNT! dashes and rim) and the band shows it unlit, like the
// floor decals, in the transparent pass, so critters, cars and shadows still cover it. The tint and Seal stay on the floor.
const RING_S=1.5,RING_IN=4.5,RING_OUT=8.5,RING_LIFT=.35;
function ringSpan(){return settings.zoneRadius+RING_OUT+4}
function paintZoneRing3D(){let S=ringSpan(),n=Math.ceil(2*S*RING_S),c=R3.ringCanvas??=document.createElement('canvas');if(c.width!==n)c.width=c.height=n;let x=c.getContext('2d'),saved=ctx;ctx=x;
 try{x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,n,n);let k=n/(2*S);x.setTransform(k,0,0,k,-(W/2-S)*k,-(H/2-S)*k);drawZoneRing()}finally{ctx=saved}
 if(R3.ringTex)uploadTex(R3.ringTex,c,true);else R3.ringTex=makeTex(c,true)}
// The ground's height under the ring: the island's kerb tops, with a 1.2u lip so the band climbs their faces; else 0.
function groundY(x,z){if(bootOn||!MEDIAN_HALF||x<-TUNNEL_EXT||x>W+TUNNEL_EXT)return 0;let dz=Math.abs(z-H/2),d=Math.max(MEDIAN_HALF-PODIUM_KERB_W-dz,dz-MEDIAN_HALF);return d<=0?PODIUM_KERB_H:d<1.2?PODIUM_KERB_H*(1-d/1.2):0}
// The band, from RING_IN inside the zone's edge to RING_OUT outside it, sampled about every unit so it follows the kerbs.
function zoneRingGeo(){let R=settings.zoneRadius,S=ringSpan(),g=geo(),na=Math.max(96,Math.ceil(TAU*R)),nr=Math.ceil(RING_IN+RING_OUT),cx=W/2,cz=H/2;
 for(let i=0;i<=na;i++){let a=i/na*TAU,ca=Math.cos(a),sa=Math.sin(a);for(let j=0;j<=nr;j++){let r=R-RING_IN+(RING_IN+RING_OUT)*j/nr,x=cx+ca*r,z=cz+sa*r;g.p.push(x,groundY(x,z)+RING_LIFT,z);g.n.push(0,1,0);g.c.push(1,1,1);g.uv.push((x-cx+S)/(2*S),(z-cz+S)/(2*S))}}
 for(let i=0;i<na;i++)for(let j=0;j<nr;j++){let a=i*(nr+1)+j,b=a+nr+1;g.i.push(a,a+1,b+1,a,b+1,b)}return g}
function zoneRing3D(list){if(!R3.ringLive||!R3.ringTex)return;let key=[settings.zoneRadius,MEDIAN_HALF,W,H].join();if(R3.ringKey!==key){freeMesh(R3.ringMesh);R3.ringMesh=upload(zoneRingGeo());R3.ringKey=key}
 PM(list,R3.ringMesh,null,IDENT,null,[1,1,1,1],{pass:'t',tex:R3.ringTex,alpha:true,cast:false});list[list.length-1].mode=7}
// Drawn each frame with X39.03's own 2D code, in world units, into the decal texture: the zone, blood, ground rings, the
// lane telegraphs, spawn pads and each player's disc and rings, without the car-threat "!" (floor3D), which stands over
// the head instead. Critters, cars, remains and airborne pieces shadow from the shadow map, or (Low, or shadows off) as
// soft lilac blobs: critters and airborne or standing remains as ellipses, cars as their footprints.
let floor3D=false;
function worldDecals(live){R3.ringLive=live;if(!live&&R3.decalClear)return;R3.decalClear=!live;let c=R3.decalCanvas,x=R3.dctx,saved=ctx;ctx=x;floor3D=true;
 try{x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,c.width,c.height);if(!live)return;let k=c.width/(W+2*TUNNEL_EXT),[fy0,fy1]=floorSpan(),ky=c.height/(fy1-fy0);x.setTransform(k,0,0,ky,TUNNEL_EXT*k,-fy0*ky);let sc=gameScene;
  if(bootOn)R3.ringLive=false;else drawZoneFloor();drawDecals(x,sc);if(!bootOn)paintZoneRing3D();let noShadow=!settings.shadows||lowQuality();
  if(noShadow)for(let pc of sc.remains)if((pc.z>2||pc.stand>0)&&!pc.held){x.fillStyle='rgba(45,25,75,.2)';x.beginPath();x.ellipse(pc.x,pc.y,pc.r*.7/(1+pc.z/220),pc.r*.32/(1+pc.z/220),0,0,TAU);x.fill()}
  if(noShadow)for(let p of players)if(p.alive){let r=crR(p);x.fillStyle='rgba(45,25,75,.26)';x.beginPath();x.ellipse(p.x+r*.45,p.y-r*.12,r*.8,r*.55,0,0,TAU);x.fill()}
  drawFxOver(x,{fx:sc.fx.filter(f=>f.kind==='ring'),remains:[],drops:[]},[]);drawSwipes(x);
  if(noShadow)for(let car of cars)if(carOnArena(car)){let L=VEHICLES[car.type].length;x.save();x.translate(car.x,car.y);x.rotate(car.angle);x.fillStyle='rgba(45,25,75,.22)';x.beginPath();x.roundRect(-L/2,-CAR_WIDTH/2,L,CAR_WIDTH,CAR_WIDTH/2);x.fill();x.restore()}
  drawCarTelegraphs(x);for(let i=0;i<4;i++)drawSpawn(i);for(let p of players)drawChargeAim(p);for(let p of players)drawPlayerGround(x,p);drawThrowCues(x)}
 finally{ctx=saved;floor3D=false}uploadTex(R3.decalTex,c)}
// X39.15 throw cues on the floor, in world units. Trail (fxThrowTrail): a thrown critter's last TRAIL_LIFE s of flight
// as a streak in the thrower's colour, thinning and fading toward its tail. Arrow (fxThrowArrow): while a grabber winds
// up (Snap) or holds (Current), an arrow in their colour runs out along the throw from beyond the victim's rim (the body
// hides rim cues, so it starts 12 u past it). In Snap a white core fills toward the head over the wind-up, and the arrow
// flashes white just before the throw.
const THROW_ARROW_LEN=70,THROW_ARROW_HEAD=16;
function drawThrowCues(x){if(settings.fxThrowTrail)for(let p of players)if(p.alive)drawThrowTrail(x,p,p.trail,simTime);
 if(settings.fxThrowArrow)for(let g of players)if(g.alive&&g.holding)drawThrowArrow(x,g,g.holding,simTime)}
// trail: [{x,y,t}] oldest first; now is the clock its t values use.
function drawThrowTrail(x,p,trail,now){if(!trail||trail.length<2)return;let w=crR(p)*.9;x.save();x.lineCap='round';x.strokeStyle=p.trailColor||p.color;
 for(let i=1;i<trail.length;i++){let a=trail[i-1],b=trail[i],k=clamp(1-(now-b.t)/TRAIL_LIFE,0,1);if(k<=0)continue;x.globalAlpha=.55*k;x.lineWidth=w*(.35+.65*k);x.beginPath();x.moveTo(a.x,a.y);x.lineTo(b.x,b.y);x.stroke()}x.restore()}
function drawThrowArrow(x,g,v,now){let r0=crR(v)+12,L=THROW_ARROW_LEN,hw=THROW_ARROW_HEAD,e=r0+L-hw,snap=g.snapHold,u=snap?clamp(1-g.holdT/Math.max(.01,settings.snapWindup),0,1):1,flash=snap&&u>.8&&Math.sin(now*70)>0,col=flash?'#fff':g.color;
 x.save();x.lineCap='round';x.lineJoin='round';x.translate(v.x,v.y);x.rotate(Math.atan2(g.fy,g.fx));
 let shaft=()=>{x.beginPath();x.moveTo(r0,0);x.lineTo(e,0)},head=()=>{x.beginPath();x.moveTo(r0+L+4,0);x.lineTo(e,-hw);x.lineTo(e,hw);x.closePath()};
 x.strokeStyle=PAL.ink;x.lineWidth=15;shaft();x.stroke();head();x.lineWidth=7;x.stroke();
 x.strokeStyle=col;x.lineWidth=9;shaft();x.stroke();x.fillStyle=col;head();x.fill();
 if(snap&&!flash&&u>0){x.strokeStyle='#fff';x.lineWidth=3.5;x.beginPath();x.moveTo(r0,0);x.lineTo(r0+(e-r0)*u,0);x.stroke()}
 x.restore()}
// A player's floor cues, from X39.03's drawPlayerAvatar: a filled disc in the slot colour (Boomerang Fu's player glow),
// the hitbox ring (dashed while phasing), knockback and protection rings, the facing arrow with the charge arrow (X39.10 pass 2: under the X39.09 cards only), the
// phase arc, the defence and combat cues, the out-of-bounds ring and the immunity flash.
function drawPlayerGround(x,p){if(!p.alive||p.room)return;let r=p.r*ZOOM,face=Math.atan2(p.fy,p.fx),ph=p.phaseState,ghost=!!ph?.on,alpha=ghostAlpha(ph);
 x.save();x.translate(p.x,p.y);x.scale(1/ZOOM,1/ZOOM);x.scale(PLAYER_VISUAL_SCALE,PLAYER_VISUAL_SCALE);
 x.globalAlpha=ghost?.3:.5;x.fillStyle=p.color;x.beginPath();x.arc(0,0,r,0,TAU);x.fill();x.globalAlpha=1;
 if(ghost){x.setLineDash([6,5]);x.lineWidth=5.5;x.strokeStyle=PAL.ink;x.beginPath();x.arc(0,0,r,0,TAU);x.stroke();x.lineWidth=3;x.strokeStyle=p.color;x.stroke();x.setLineDash([])}else{x.lineWidth=5;x.strokeStyle='rgba(15,19,24,.35)';x.beginPath();x.arc(0,0,r,0,TAU);x.stroke();x.lineWidth=2.5;x.strokeStyle=p.color;x.stroke()}
 if(isKnockedBack(p)){x.strokeStyle='#ff9d7a';x.lineWidth=2.5;x.setLineDash([5,5]);x.beginPath();x.arc(0,0,r+12,0,TAU);x.stroke();x.setLineDash([])}
 if(p.protected&&!settings.fxProtectBubble){x.strokeStyle='rgba(255,255,255,.8)';x.lineWidth=2;x.setLineDash([5,4]);x.beginPath();x.arc(0,0,r+9,0,TAU);x.stroke();x.setLineDash([])}
 x.save();x.rotate(face);if(!critterHud()){x.globalAlpha=alpha;x.fillStyle='#fff';x.strokeStyle=PAL.ink;x.lineWidth=2;x.lineJoin='round';x.beginPath();x.moveTo(r+8,0);x.lineTo(r-4,-8);x.lineTo(r-4,8);x.closePath();x.fill();x.stroke();x.globalAlpha=1;if(p.chargeT!=null&&settings.pushChargeEnabled)drawChargeArrow(x,r,chargeStrength(p.chargeT))}if(p.pushFlash>0){x.strokeStyle='#fff5b8';x.lineWidth=7;x.beginPath();x.arc(26,0,19,-1.1,1.1);x.stroke()}x.restore();
 if(critterHud()){if(!guardCue14())drawGuardArc(x,r,p)}else drawPhaseArc(x,r,ph);drawDefenceCues(x,r,p);drawCombatCues(x,r,p);
 if(p.immuneFlash>0){x.strokeStyle=`rgba(255,255,255,${Math.min(1,p.immuneFlash/.15)})`;x.lineWidth=6;x.beginPath();x.arc(0,0,r*1.25+15,0,TAU);x.stroke()}
 x.restore();
 if(p.oobT>0){let R=p.r*ZOOM*PLAYER_VISUAL_SCALE,on=oobBlinkOn(p);x.save();frogFrame(x,p);x.lineWidth=14;x.strokeStyle='rgba(15,19,24,.45)';x.beginPath();x.arc(0,0,R*1.15+10,0,TAU);x.stroke();x.lineWidth=on?10:7;x.strokeStyle=on?'#fff':p.color;x.stroke();x.restore()}}

// ---------- Rendering ----------
function setCommon(u,view,shadowOn,sc){gl.uniformMatrix4fv(u.uVP,false,view.vp);gl.uniformMatrix4fv(u.uLightVP,false,sc.lightVP||IDENT);gl.uniform3fv(u.uSun,sc.sun||SUN);gl.uniform3fv(u.uLit,LIT);gl.uniform3fv(u.uShade,SHADE);gl.uniform3fv(u.uCam,view.eye);
 gl.uniform4fv(u.uTun,sc.tun||[-1e6,1e6,0,0]);gl.uniform2fv(u.uTunH,sc.tunH||[1-DECK_SLAB,.14]);gl.uniform1f(u.uTime,performance.now()*.001%1000);gl.uniform1f(u.uWob,0);gl.uniform1f(u.uShadowOn,shadowOn?1:0);gl.uniform1f(u.uTexel,1/(sc.shadowSize||R3.shadowSize));gl.uniform1i(u.uTex,0);gl.uniform1i(u.uDecal,1);gl.uniform1i(u.uShadow,2);gl.uniform1i(u.uSkinA,3);gl.uniform1i(u.uSkinB,4);
 let L=sc.lightVP;gl.uniform1f(u.uNOff,L?1.6*2/(Math.hypot(L[0],L[4],L[8])*(sc.shadowSize||R3.shadowSize)):0)}
// Binds a skin entry's two textures and role colours (mode 4).
function useSkin(u,s){gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,s.a);gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,s.b);gl.activeTexture(gl.TEXTURE0);gl.uniform3fv(u['uRole[0]'],s.roles)}
// Pass 6: uniforms and the vertex array are set only when they change from the previous draw (R3.uc, reset by
// renderScene), and the scene's draws and triangles are counted (R3.st).
function drawMesh(u,mesh,m,col,mode,vc=1,wob=0,pull=0){let c=R3.uc;gl.uniformMatrix4fv(u.uModel,false,m);
 if(c.r!==col[0]||c.g!==col[1]||c.b!==col[2]||c.a!==col[3]){gl.uniform4fv(u.uColor,col);c.r=col[0];c.g=col[1];c.b=col[2];c.a=col[3]}
 if(c.mode!==mode){gl.uniform1i(u.uMode,mode);c.mode=mode}if(c.vc!==vc){gl.uniform1f(u.uVcol,vc);c.vc=vc}if(c.wob!==wob){gl.uniform1f(u.uWob,wob);c.wob=wob}if(c.pull!==pull){gl.uniform1f(u.uPull,pull);c.pull=pull}
 if(c.vao!==mesh.vao){gl.bindVertexArray(mesh.vao);c.vao=mesh.vao}gl.drawElements(gl.TRIANGLES,mesh.count,gl.UNSIGNED_INT,0);let s=R3.st;if(s){s.draws++;s.tris+=mesh.count/3}}
// Renders a scene into a viewport of the world canvas. view: vp, eye, x, y, w, h, clear (rgba). sc: grounds ([{mesh,
// tex, decal}]), statics ([[mesh, hull]]), list, lightVP, shadowOn, outlines, tun (the tunnels' box) and sun. Floor decals are
// not shown through props: blood would stain hedges and lamp posts, and hidden critters already show as silhouettes.
function renderScene(view,sc){let list=sc.list||[],statics=sc.statics||[],shadowOn=!!sc.shadowOn&&!!sc.lightVP,outlines=sc.outlines!==false;
 gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);gl.cullFace(gl.BACK);gl.disable(gl.BLEND);gl.depthMask(true);gl.depthFunc(gl.LEQUAL);
 let size=sc.shadowSize||R3.shadowSize,S=shadowMaps(size),depthTex=S.dyn.tex,st=R3.st={draws:0,tris:0};sc.shadowSize=size;
 if(shadowOn){let {p,u}=R3.shadow,st0=statics[0]?.[0]||null;gl.viewport(0,0,size,size);gl.disable(gl.SCISSOR_TEST);gl.useProgram(p);gl.uniformMatrix4fv(u.uLightVP,false,sc.lightVP);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.5,3);
  let sd=(mesh,m)=>{gl.uniformMatrix4fv(u.uModel,false,m);gl.bindVertexArray(mesh.vao);gl.drawElements(gl.TRIANGLES,mesh.count,gl.UNSIGNED_INT,0);st.draws++;st.tris+=mesh.count/3};
  // Pass 6: the statics' depth is drawn once into their own map (again only when the statics or the light change), then
  // copied into the frame's map before the moving casters. Low (shadowStatic) samples the statics' map alone.
  if(st0&&(S.stMesh!==st0||S.stN!==statics.length||S.stLight!==sc.lightVP)){S.stN=statics.length;S.st??=depthTarget(size);gl.bindFramebuffer(gl.FRAMEBUFFER,S.st.fb);gl.clear(gl.DEPTH_BUFFER_BIT);for(let [m] of statics)sd(m,IDENT);S.stMesh=st0;S.stLight=sc.lightVP}
  if(st0&&sc.shadowStatic)depthTex=S.st.tex;
  else{gl.bindFramebuffer(gl.FRAMEBUFFER,S.dyn.fb);if(st0){gl.bindFramebuffer(gl.READ_FRAMEBUFFER,S.st.fb);gl.blitFramebuffer(0,0,size,size,0,0,size,size,gl.DEPTH_BUFFER_BIT,gl.NEAREST)}else gl.clear(gl.DEPTH_BUFFER_BIT);for(let e of list)if(e.cast&&e.pass!=='t')sd(e.mesh,e.m)}
  gl.disable(gl.POLYGON_OFFSET_FILL);gl.bindFramebuffer(gl.FRAMEBUFFER,null)}
 let {p,u}=R3.main,cc=view.clear;gl.viewport(view.x,view.y,view.w,view.h);gl.enable(gl.SCISSOR_TEST);gl.scissor(view.x,view.y,view.w,view.h);gl.clearColor(cc[0],cc[1],cc[2],cc[3]);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(p);setCommon(u,view,shadowOn,sc);R3.uc={wob:0};
 gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,depthTex);gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,R3.blank);gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,R3.blank);
 for(let gr of sc.grounds||[]){gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,gr.decal||R3.white);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,gr.tex);gl.uniform1f(u.uDecalOn,gr.decal?1:0);drawMesh(u,gr.mesh,IDENT,WHITE4,2)}
 gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,R3.white);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,R3.white);
 let outline=e=>{if(e.mo)drawMesh(u,e.meshO||e.mesh,e.mo,e.olv?WHITE4:e.ink,1,e.olv?1:0,e.wob,e.pull)},body=e=>{if(e.skin&&e.mode===4)useSkin(u,e.skin);if(e.tex){gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,e.tex);gl.uniform1f(u.uDecalOn,0)}drawMesh(u,e.mesh,e.m,e.col,e.mode,1,e.wob)};
 for(let [m,h] of statics){drawMesh(u,m,IDENT,WHITE4,0);if(outlines&&h){gl.cullFace(gl.FRONT);drawMesh(u,h,IDENT,WHITE4,1,1);gl.cullFace(gl.BACK)}}
 // Pass 6 fixes: the comic layer (sc.comicTex, a screen-sized canvas) over the floor and the town, writing no depth, so
 // everything drawn after it (all that moves) passes in front.
 if(sc.comicTex){let q=R3.quad;gl.useProgram(q.p);gl.activeTexture(gl.TEXTURE5);gl.bindTexture(gl.TEXTURE_2D,sc.comicTex);gl.uniform1i(q.u.uTex,5);gl.disable(gl.DEPTH_TEST);gl.depthMask(false);gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  gl.bindVertexArray(null);gl.drawArrays(gl.TRIANGLES,0,3);R3.st.draws++;gl.disable(gl.BLEND);gl.depthMask(true);gl.enable(gl.DEPTH_TEST);gl.activeTexture(gl.TEXTURE0);gl.useProgram(p);R3.uc.vao=null}
 let opaque=[],chars=[],trans=[],ghosts=[];for(let e of list)(e.pass==='r'?chars:e.pass==='t'?trans:e.pass==='g'?ghosts:opaque).push(e);
 for(let e of opaque)body(e);if(outlines){gl.cullFace(gl.FRONT);for(let e of opaque)outline(e);gl.cullFace(gl.BACK)}
 // Silhouettes: critters and vehicles hidden behind scenery or each other show through, critters in their slot colour
 // and vehicles in their telegraph colour. Drawn before the figures themselves, so a figure never silhouettes on its own
 // parts.
 gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.depthFunc(gl.GREATER);for(let e of chars)if(e.sil)drawMesh(u,e.mesh,e.m,[e.sil[0],e.sil[1],e.sil[2],.5],1,0,e.wob);gl.depthFunc(gl.LEQUAL);gl.depthMask(true);gl.disable(gl.BLEND);
 for(let e of chars)body(e);if(outlines){gl.cullFace(gl.FRONT);for(let e of chars)outline(e);gl.cullFace(gl.BACK)}
 // Phase ghosts: a depth-only pass first, so only each ghost's front surface draws, see-through as one shape.
 if(ghosts.length){gl.colorMask(false,false,false,false);for(let e of ghosts)drawMesh(u,e.mesh,e.m,e.col,e.mode,1,e.wob);gl.colorMask(true,true,true,true);gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);for(let e of ghosts)body(e);gl.depthMask(true);gl.disable(gl.BLEND)}
 gl.enable(gl.BLEND);gl.depthMask(false);gl.disable(gl.CULL_FACE);for(let e of trans){if(e.tex){gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,e.tex)}drawMesh(u,e.mesh,e.m,e.col,e.mode,1,e.wob)}gl.bindTexture(gl.TEXTURE_2D,R3.white);gl.depthMask(true);gl.enable(gl.CULL_FACE);gl.disable(gl.BLEND);gl.disable(gl.SCISSOR_TEST);gl.bindVertexArray(null);R3.dynI=0}
// The town's static meshes: X39.10 pass 3's hall extras (window boxes, flowers, topiary) only above Low.
function statics3D(){return R3.extras&&!lowQuality()?[R3.statics,R3.extras]:[R3.statics]}
function groundsList(){return[{mesh:R3.outer,tex:R3.outerTex},{mesh:R3.ground,tex:R3.floorTex,decal:R3.decalTex},{mesh:R3.apron,tex:R3.apronTex},...R3.grounds].filter(g=>g.mesh)}
// X39.10 pass 11: the tunnels' fade starts at the portals, below the bores' roof (uTunH).
function tunBox(){if(bootOn)return bootTunBox();return[-TUNNEL_EXT-RAMP_LEN,W+TUNNEL_EXT+RAMP_LEN,H/2,MAIN_ROAD_HALF+2]}
const SKY3=gDim(GROUND.lawn);
// The arena's 3D list: vehicles, each live critter with its cues (and any dropping in), the remains and the effects;
// X39.10: with the On-critter HUD, the civic props.
function collect3D(t,dt){let list=[],sc=gameScene;zoneRing3D(list);for(let car of cars)if(!car.cart)car3D(list,car);for(let p of players){if(p.room)continue;if(p.alive){playerCritter(list,p,t,dt);cues3D(list,p,t)}else dropIn3D(list,p,t)}remains3D(list,sc,t);fx3D(list,sc.fx);street3D(list,t);smoke3D(list,t);if(bootOn){boot3D(list);bootLive3D(list,t)}else if(critterHud()&&players.length)civic3D(list,t,dt);return list}
// X39.10 pass 7: soft puffs drifting up from one or two of the south row's chimneys (R3.smoke: x, y, z, u), an extra.
function smoke3D(list,t){if(lowQuality()||!R3.smoke)return;let T={pass:'t',ow:0,cast:false,mode:1};
 for(let [j,[x,y,z,u]] of R3.smoke.entries())for(let i=0;i<4;i++){let k=(t*.16+i/4+j*.37)%1,r=(.1+.2*k)*u;
  P(list,SHAPE.ball,M4.t(x+.5*u*k*k+Math.sin(t*1.3+i)*.04*u,y+1.2*u*k,z-.1*u*k),[r,r*.85,r],[.97,.95,.93,.26*Math.sin(Math.PI*k)],T)}}
// The game view, called each frame by the loop. Screen shake jitters the camera by the 2D shake's worth of ground.
let last3D=0;
function draw3D(){let now=performance.now(),dt=Math.min(.1,(now-(last3D||now))/1000),t=now*.001;last3D=now;lerpBegin();
 try{useGL(WG);resizeWorld();if(!cam)layout3D();ensureStatics();cam.vpLive=null;
  let k0=pxPerUnit(W/2,0,H/2)||1,sh=shakeOffset(gameScene,1/k0);extShake=sh;let c0=performance.now();worldDecals(true);
  let vc=viewCam3D(dt),eye=add3(vc.eye,[sh.x,0,sh.y]),T=add3(vc.T,[sh.x,0,sh.y]),vp=M4.mul(vc.proj,M4.look(eye,T,[0,1,0]));cam.vpLive=vp;
  let comicTex=drawComics3D(),c1=performance.now(),list=collect3D(t,dt),c2=performance.now();gpuBegin();
  renderScene({vp,eye,x:0,y:0,w:world.width,h:world.height,clear:[...SKY3,1]},{grounds:groundsList(),statics:statics3D(),list,lightVP:R3.lightVP,...shadowArgs(),outlines:settings.outlines,tun:tunBox(),tunH:bootOn?[96,.12]:null,comicTex});
  gpuEnd();let c3=performance.now();drawOverlay3D(t);placeClock3D();perf3dFrame(now,c0,c1,c2,c3,performance.now())}
 finally{lerpEnd()}}
// X39.04 pass 6: the game view's frame costs, for the F2 overlay and the results JSON (view3d). Main-thread time runs
// from draw3D's start to its end, split into the floor decals (drawn and uploaded), the draw list, submitting the scene
// and the pinned overlay. GPU time is the scene's, from EXT_disjoint_timer_query_webgl2 where Chrome exposes it (one
// query a frame, read a few frames later without waiting; null without the extension, never estimated). The match
// totals count match frames outside the pause, as perfFrame does.
const P3={ring:new Float32Array(PERF_RING),i:0,n:0,gpu:new Float32Array(PERF_RING),gi:0,gn:0,split:[0,0,0,0],draws:0,tris:0,q:[],cur:null,ext:undefined};
function perf3dFresh(){return{frames:0,ms:0,worst:0,hist:new Uint32Array(PERF_BINS),split:[0,0,0,0],draws:0,tris:0,gpuN:0,gpuMs:0,gpuHist:new Uint32Array(PERF_BINS),skinN:0,skinMs:0}}
function perf3dLive(){return!!perfMatch?.v3&&matchLive&&!paused&&inMatchPlay()&&!bootOn}
function gpuExt(){if(P3.ext===undefined)P3.ext=WG?WG.gl.getExtension('EXT_disjoint_timer_query_webgl2')||null:null;return P3.ext}
function gpuBegin(){let x=gpuExt();if(!x||P3.q.length>8)return;P3.cur=gl.createQuery();gl.beginQuery(x.TIME_ELAPSED_EXT,P3.cur)}
function gpuEnd(){let x=P3.ext;if(!x)return;if(P3.cur){gl.endQuery(x.TIME_ELAPSED_EXT);P3.q.push(P3.cur);P3.cur=null}let bad=gl.getParameter(x.GPU_DISJOINT_EXT);
 while(P3.q.length&&gl.getQueryParameter(P3.q[0],gl.QUERY_RESULT_AVAILABLE)){let q=P3.q.shift(),ms=gl.getQueryParameter(q,gl.QUERY_RESULT)/1e6;gl.deleteQuery(q);if(bad)continue;
  P3.gpu[P3.gi]=ms;P3.gi=(P3.gi+1)%PERF_RING;P3.gn=Math.min(PERF_RING,P3.gn+1);if(perf3dLive()){let m=perfMatch.v3;m.gpuN++;m.gpuMs+=ms;m.gpuHist[Math.min(PERF_BINS-1,Math.floor(ms*10))]++}}}
function perf3dFrame(t0,c0,c1,c2,c3,c4){let tot=c4-t0,sp=[c1-c0,c2-c1,c3-c2,c4-c3];P3.ring[P3.i]=tot;P3.i=(P3.i+1)%PERF_RING;P3.n=Math.min(PERF_RING,P3.n+1);for(let k=0;k<4;k++)P3.split[k]=P3.n>1?P3.split[k]*.95+sp[k]*.05:sp[k];P3.draws=WG.st?.draws||0;P3.tris=WG.st?.tris||0;
 if(!perf3dLive())return;let m=perfMatch.v3;m.frames++;m.ms+=tot;m.worst=Math.max(m.worst,tot);m.hist[Math.min(PERF_BINS-1,Math.floor(tot*10))]++;for(let k=0;k<4;k++)m.split[k]+=sp[k];m.draws+=P3.draws;m.tris+=P3.tris}
// The 99th-percentile time of a 0.1 ms histogram of n frames.
function histP99(h,n){let need=Math.max(1,Math.ceil(n*.01)),acc=0;for(let b=h.length-1;b>=0;b--){acc+=h[b];if(acc>=need)return(b+1)/10}return 0}
function view3dJSON(){if(!is3D())return null;let m=perfMatch?.v3,f=m?.frames||0,r=v=>+v.toFixed(2);
 return{cpuMs:f?{avg:r(m.ms/f),p99:r(histP99(m.hist,f)),worst:r(m.worst),decals:r(m.split[0]/f),list:r(m.split[1]/f),submit:r(m.split[2]/f),overlay:r(m.split[3]/f)}:null,
  gpuMs:m?.gpuN?{avg:r(m.gpuMs/m.gpuN),p99:r(histP99(m.gpuHist,m.gpuN))}:null,gpuTimer:!!gpuExt(),drawCalls:f?Math.round(m.draws/f):null,triangles:f?Math.round(m.tris/f):null,
  shadow:shadowInfo(),renderScale:+(world.width/Math.max(1,innerWidth)).toFixed(3),lowRenderScale:settings.lowRenderScale,overlayCanvas:[ov3d.width,ov3d.height],skinBuilds:{count:m?.skinN??0,ms:r(m?.skinMs??0)}}}
function perf3dHud(){let n=P3.n,s=0,w=0,g=0,f=v=>v.toFixed(2),sp=P3.split,sh=shadowInfo();for(let k=0;k<n;k++){s+=P3.ring[k];w=Math.max(w,P3.ring[k])}for(let k=0;k<P3.gn;k++)g+=P3.gpu[k];
 return`3d cpu ${n?f(s/n):'-'} ms (worst ${f(w)}) · decals ${f(sp[0])} · list ${f(sp[1])} · submit ${f(sp[2])} · overlay ${f(sp[3])}
3d gpu ${P3.gn?f(g/P3.gn)+' ms':gpuExt()?'-':'n/a (no timer)'} · draws ${P3.draws} · tris ${Math.round(P3.tris/1000)}k · shadow ${sh.mode}${sh.size?' '+sh.size:''}
world ${world.width}×${world.height} · overlay ${ov3d.width}×${ov3d.height} · skins built in match ${perfMatch?.v3?.skinN??0}`}
// Behind the menus: the empty town from the arena camera (pass 3 brings it to life).
function drawBackdrop3D(){if(!WG)return;useGL(WG);resizeWorld();if(!cam)layout3D();ensureStatics();cam.vpLive=null;worldDecals(false);
 renderScene({vp:cam.vp,eye:cam.eye,x:0,y:0,w:world.width,h:world.height,clear:[...SKY3,1]},{grounds:groundsList(),statics:statics3D(),list:poles3D([],false),lightVP:R3.lightVP,...shadowArgs(),outlines:settings.outlines,tun:tunBox()})}
// X39.08: 3D only. Without WebGL2 the arena says so instead of drawing.
function draw(){if(is3D()){draw3D();return}ctx.setTransform(RK,0,0,RK,0,0);ctx.fillStyle='#13161a';ctx.fillRect(0,0,W,H);ctx.fillStyle='#fff';ctx.font='900 48px system-ui';ctx.textAlign='center';ctx.fillText('This build needs WebGL2 (3D only)',W/2,H/2);ctx.textAlign='left'}

// ---------- Camera and layout ----------
// The camera looks at a rectangle's centre from the south at pitch below the horizon. Its distance is the largest that
// keeps the rectangle (plus margin) inside rw×rh of a cw×ch view; the projection is then shifted so that region is
// centred. bw/bh are the rectangle's projected bounding box in CSS pixels.
let cam=null;
function fitCamera(cw,ch,rw,rh,o={}){let pitch=(o.pitch??settings.cameraPitch)*Math.PI/180,fov=(o.fov??settings.cameraFov)*Math.PI/180,asp=cw/ch,m=o.margin??settings.cameraMargin,r=o.rect||[0,0,W,H],T=[(r[0]+r[2])/2,0,(r[1]+r[3])/2],corners=[[r[0]-m,0,r[1]-m],[r[2]+m,0,r[1]-m],[r[2]+m,0,r[3]+m],[r[0]-m,0,r[3]+m]];
 let at=D=>{let eye=[T[0],Math.sin(pitch)*D,T[2]+Math.cos(pitch)*D],proj=M4.persp(fov,asp,Math.max(5,D*.05),D+9000),vp=M4.mul(proj,M4.look(eye,T,[0,1,0])),b=[1e9,-1e9,1e9,-1e9];for(let c of corners){let q=M4.ap(vp,...c),x=q[0]/q[3],y=q[1]/q[3];b=[Math.min(b[0],x),Math.max(b[1],x),Math.min(b[2],y),Math.max(b[3],y)]}return{eye,proj,b}};
 let tw=rw/cw*2,th=rh/ch*2,lo=1,hi=80000;for(let i=0;i<48;i++){let mid=(lo+hi)/2,q=at(mid);if(q.b[1]-q.b[0]<=tw&&q.b[3]-q.b[2]<=th)hi=mid;else lo=mid}
 let q=at(hi),shift=M4.id();shift[12]=-(q.b[0]+q.b[1])/2;shift[13]=-(q.b[2]+q.b[3])/2;let proj=M4.mul(shift,q.proj);
 return{eye:q.eye,T,proj,vp:M4.mul(proj,M4.look(q.eye,T,[0,1,0])),bw:(q.b[1]-q.b[0])/2*cw,bh:(q.b[3]-q.b[2])/2*ch,cw,ch}}
// Window CSS pixels of a world point; the shaken view during a match unless steady.
function projectWith(c,x,y,z,steady){let q=M4.ap(!steady&&c.vpLive||c.vp,x,y,z);return{x:(q[0]/q[3]*.5+.5)*c.cw,y:(.5-q[1]/q[3]*.5)*c.ch}}
function project(x,y,z,steady){return projectWith(cam,x,y,z,steady)}
function pxPerUnit(x,y,z){let a=project(x,y,z),b=project(x+1,y,z);return Math.hypot(b.x-a.x,b.y-a.y)}
function resizeWorld(){let d=worldDpr(),w=Math.max(1,Math.round(innerWidth*d)),h=Math.max(1,Math.round(innerHeight*d));if(world.width!==w||world.height!==h){world.width=w;world.height=h}}
// In 3D the camera frames the play area (between the building rows, edge to edge) in the 2D layout's arena box scaled
// by cameraZoom, centred, so the gutter cards and the callouts keep their places; above 1 the camera comes closer and
// the play area's ends pass under the side gutters. The north row's façades stand in the top band.
function playRect3D(){let v=fenceV();return[0,H/2-v,W,H/2+v]}
function layout3D(){if(!WG)return;resizeWorld();cam=fitCamera(innerWidth,innerHeight,arenaW*settings.cameraZoom,arenaH*settings.cameraZoom,{rect:playRect3D()})}
// The match clock stands on the town hall, its foot on the hall's building line.
function clockTop3D(el){let q=project(W/2,0,H/2-fenceV(),true);return Math.max(4-arenaTop,q.y-arenaTop-el.offsetHeight-6)+'px'}
// Re-placed each frame once the clock has a size: a layout made while the game screen was hidden measures it as 0.
function placeClock3D(){let el=$('#clockBlock');if(!el.offsetHeight)return;let v=clockTop3D(el);if(el.style.top!==v)el.style.top=v}
// Switching renderer, or a camera change, refits the view.
let renderKey='';
function syncRenderMode(){let on=is3D();document.body.classList.toggle('r3d',on);let key=[on,settings.cameraPitch,settings.cameraFov,settings.cameraMargin,settings.cameraZoom].join();if(key===renderKey)return;renderKey=key;cam=null;layout()}
function initRenderer(){WG=createGL(world,{antialias:true,alpha:false,powerPreference:'high-performance'},SHADOW_SIZE);if(WG){UG=createGL(document.createElement('canvas'),{antialias:true,alpha:true,premultipliedAlpha:false},256);useGL(WG);skinWarm()}
 if(!WG){settings.renderMode='2d';document.body.insertAdjacentHTML('beforeend','<div class="glnote" id="glnote">WebGL2 could not start, so this build is showing the 2D view. Use current desktop Chrome with hardware acceleration for 3D.</div>');setTimeout(()=>$('#glnote')?.remove(),9000)}
 document.body.classList.toggle('r3d',is3D());document.body.classList.toggle('mmshow',$('#mainMenu').classList.contains('active'))}

