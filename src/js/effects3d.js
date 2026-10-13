// ---------- Remains ----------
// X38.07's remains in 3D, presentation only as before. Positions, fake height z, spin a and the limb flops are X39.03's
// own (stepRemains); only the drawing is new. A ragdoll lies on its back, head along a, × eyes up, its limbs flopping
// about their joints; a headless body stands spurting first (stand), then falls. A severed part is its rig group alone
// with a stump: it tumbles about its own axis in the air and lies flat once grounded. Eyeballs trail their nerve, guts
// are a pink chain and the dropped crown is the worn one. At Low quality the flops stay rigid.
function lyingAt(pc,up){let hx=Math.sin(pc.a),hz=-Math.cos(pc.a);return M4.basis([pc.x,up,pc.y],[0,1,0],[hx,0,hz],[hz,0,-hx])}
function tumbleAt(pc,y){pc.tk??=Math.random()*TAU;return M4.ch(M4.t(pc.x,y,pc.y),M4.axis(Math.cos(pc.tk),.35,Math.sin(pc.tk),pc.a))}
const REST_UP={head:.8,torso:.5,body:.5,armL:.2,armR:.2,legL:.2,legR:.2,tail:.1};
// Pass 6 fixes: a carried remain in its carrier's hands (p.c3, the carrier's body frame and hands from critter3D). A
// head or torso sits upright on both hands overhead, facing the carrier's way; a limb or tail is gripped at its stump
// and points up and out like a club; an eyeball dangles from the raised hand by its nerve, swinging; the crown sits on
// the raised hand. Parts get a root for critter3D (figure units); eyes and crowns a world frame. On release the drawn
// part eases from the hand to its simulated place over CARRY_EASE (presentation only).
const CARRY_UP={head:.5,torso:.45},CARRY_DIR=nrm3([.3,1,.35]),CARRY_EASE=.12;
function carryFrame(pc,c3,R,t){let k=R/c3.R,hs=c3.hands;
 if(pc.kind==='part'){let g=pc.g,c=CR_CENTRE[g];
  if(CARRY_UP[g]!=null)return M4.ch(c3.Bm,M4.t((hs.L[0]+hs.R[0])/2,(hs.L[1]+hs.R[1])/2+CARRY_UP[g],(hs.L[2]+hs.R[2])/2),M4.s(k),M4.t(-c[0],-c[1],-c[2]));
  let j=CR_JOINT[g],d=nrm3(sub3(c,j)),ax=cross3(d,CARRY_DIR),an=Math.acos(clamp(dot3(d,CARRY_DIR),-1,1));
  return M4.ch(c3.Bm,M4.t(...hs.R),M4.s(k),Math.hypot(ax[0],ax[1],ax[2])>1e-4?M4.axis(ax[0],ax[1],ax[2],an):IDENT,M4.t(-j[0],-j[1],-j[2]))}
 let h=M4.ap(c3.Bm,...hs.R);
 if(pc.kind==='eye')return M4.ch(M4.t(h[0],h[1],h[2]),M4.ry(c3.yaw),M4.rx(Math.sin(t*5)*.25),M4.rz(-1.15),M4.t(.58*R,-.04*R,-.06*R));
 return M4.ch(M4.t(h[0],h[1]+.12*c3.R,h[2]),M4.ry(c3.yaw))}
// The world point standing for a remain's simulated place, airborne, and its drawn twin in a frame from carryFrame.
function carryAnchor(pc,R){return[pc.x,pc.z+R*(pc.kind==='part'?REST_UP[pc.g]??.3:.2),pc.y]}
function carryDrawn(pc,M){if(pc.kind!=='part')return[M[12],M[13],M[14]];let c=CR_CENTRE[pc.g];return M4.ap(M,c[0],c[1],c[2])}
// The release offset, a translation easing to nothing (null once done); while carried it records the offset.
function carryEase(pc,M,R,t){if(M){let a=carryAnchor(pc,R),d=carryDrawn(pc,M);pc.rel3={off:[d[0]-a[0],d[1]-a[1],d[2]-a[2]],t0:null};return null}
 let r=pc.rel3;if(!r)return null;r.t0??=t;let k=(t-r.t0)/CARRY_EASE;if(k>=1||k<0){pc.rel3=null;return null}let e=1-(1-(1-k)*(1-k));return M4.t(r.off[0]*e,r.off[1]*e,r.off[2]*e)}
// The height the carried thing reaches over the carrier, in world units (the tag and badges stand above it).
function carryTop(p){let c=p.c3,pc=p.carry;if(!c||!pc)return 0;return c.R*(pc.kind==='part'?(pc.g==='head'?4.45:pc.g==='torso'?4:3.1):pc.kind==='eye'?2.4:2.75)}
function remains3D(list,sc,t){let gore=goreFull(),rigid=lowQuality();
 for(let pc of sc.remains){let left=pc.life-pc.t;if(left<1&&Math.floor(pc.t*14)%2)continue;let R=pc.r*settings.critterScale,air=pc.z>1||!!pc.held,sil=null;
  let hc=pc.held?.c3&&pc.held.carry===pc?pc.held.c3:null,HM=hc?carryFrame(pc,hc,R,t):null,pre=carryEase(pc,HM,R,t);
  if(pc.kind==='body'||pc.kind==='part'){let g=pc.kind==='body'?'body':pc.g,c=CR_CENTRE[g]||CR_CENTRE.body,base,o={sp:pc.sp,color:pc.color,R,t:pc.t,gore,sil,seed:pc.owner};
   if(pc.kind==='body'&&pc.stand>0){pc.ys??=Math.random()*TAU;base=M4.ch(M4.t(pc.x,0,pc.y),M4.ry(pc.ys),M4.s(R));Object.assign(o,{root:base,pose:'knock',walk:1,phase:pc.t*14,hide:pc.hide})}
   else{base=air?tumbleAt(pc,pc.z+R*REST_UP[g]):lyingAt(pc,R*(REST_UP[g]??.3));if(pre)base=M4.mul(pre,base);o.root=HM||M4.ch(base,M4.s(R),M4.t(-c[0],-c[1],-c[2]));
    if(pc.kind==='body')Object.assign(o,{pose:'knock',face:'dead',hide:pc.hide,flop:rigid?null:pc.flop,sway:{ta:Math.PI/2}});else Object.assign(o,{only:g,face:g==='head'?'horror':null})}
   critter3D(list,o);continue}
  let M=HM||(air?tumbleAt(pc,pc.z+R*.2):lyingAt(pc,R*.18));if(pre)M=M4.mul(pre,M);let Q=(sh,x,y,z,d,c,e={})=>P(list,sh,M4.mul(M,M4.t(x*R,y*R,z*R)),d.map(v=>v*R),c,{pass:'r',ow:e.ow??INKW(),mode:e.flat?1:0,ink:e.ink});
  if(pc.kind==='eye'){Q(SHAPE.sphere,0,0,0,[.2,.2,.2],[1,1,1],{flat:true,ink:rgb('#2a1e33')});Q(SHAPE.ball,.17,.02,0,[.06,.09,.09],rgb('#1a1418'),{flat:true,ow:0});let pts=[[-.15,0,0],[-.34,.07,.02],[-.58,.04,.06]].map(q=>q.map(v=>v*R)),rs=[.05*R,.045*R,.04*R],k=INKW()*.6,tm=tubeCached(pts,rs,k);PM(list,tm[0],tm[1],M,tm[1]?M:null,rgb(gore?GORE_PINK:'#ffc9d3'),{pass:'r',ink:rgb(gore?GORE_DARK:'#d98c9c')})}
  else if(pc.kind==='gut'){let s=pc.seed||0;for(let i=0;i<5;i++)Q(SHAPE.ball,(i-2)*.16,Math.sin(s+i*1.3)*.04,Math.sin(s*1.4+i)*.1,[.11,.1,.1],rgb(GORE_PINK),{ink:rgb(GORE_DARK)})}
  else if(pc.kind==='crown'){let Mc=M4.ch(M,M4.s(R),M4.rz(air||HM?0:Math.PI/2*.8));crown3D((sh,m,d,c,e={})=>P(list,sh,m,d,c,{pass:'r',ow:e.ow===0?0:INKW()/R,ink:e.ink}),Mc);
   // X39.05: a dark crack across the band for every hit the crown has taken.
   for(let i=0;i<(pc.cracks||0);i++){let a=i*2.1+.4;P(list,SHAPE.box,M4.ch(Mc,M4.t(Math.cos(a)*.335,.1,Math.sin(a)*.335),M4.ry(-a),M4.rx(.5+i*.3)),[.025,.2,.04],rgb('#5a3a10'),{pass:'r',ow:0,mode:1})}}}
 for(let d of sc.drops)P(list,SHAPE.ball,M4.t(d.x,Math.max(1,d.z),d.y),[d.r,d.r,d.r],rgb(GORE_RED),{pass:'o',ow:0,cast:false,mode:1})}

// ---------- Effects ----------
// X39.03's effects in 3D (scene.fx; positions and timing are the 2D code's): sparks and bits arc up and fall, flashes
// swell, the truck's boom balloons, smoke poofs puff upward, car-wreck panels tumble, speed streaks stretch, and the
// protection bubble's pop throws a ring and spikes. Ground rings stay floor decals; stars, numbers and comic bursts
// stay upright overlays.
function fx3D(list,fxs){const T={pass:'t',ow:0,cast:false,mode:1};
 for(let f of fxs){let k=f.t/f.life;switch(f.kind){
  case'bit':{f.vh??=rand(90,220);let y=Math.max(1.5,10+f.vh*f.t-520*f.t*f.t),r=Math.max(1,f.r*(1-k*.6)*1.4);P(list,SHAPE.ball,M4.t(f.x,y,f.y),[r,r,r],[...rgb(f.color),1],{pass:'o',ow:0,cast:false,mode:1});break}
  case'flash':{let r=f.r*(.6+.4*k);P(list,SHAPE.sphere,M4.t(f.x,r*.35,f.y),[r,r*.7,r],[1,1,1,.45*(1-k)],T);break}
  case'boom':{let e=1-(1-k)**3,gy=f.y+f.r*.25,r=f.r*(.3+.9*e),c=f.full?[.86,.12,.22]:[1,.95,.8];P(list,SHAPE.sphere,M4.t(f.x,r*.3,gy),[r*.8,r*.55,r*.8],[...c,.5*(1-k)],T);P(list,SHAPE.tube,M4.t(f.x,3,gy),[r,5,r],[1,1,1,1-k],T);
   for(let i=0;i<8;i++){let a=i/8*TAU+.3,d=r*.95;P(list,SHAPE.cone,M4.ch(M4.t(f.x+Math.cos(a)*d,r*.25,gy+Math.sin(a)*d),M4.ry(-a),M4.rz(-Math.PI/2)),[f.r*.06,f.r*.3*(1-k*.5),f.r*.06],[...c,.8*(1-k)],T)}break}
  case'poof':{for(let i=0;i<7;i++){let a=i/7*TAU+.4,d=f.r*(.3+.9*k),r=f.r*(.42-.22*k);P(list,SHAPE.ball,M4.t(f.x+Math.cos(a)*d,f.r*(.45+.7*k)+Math.sin(a*3)*3,f.y+Math.sin(a)*d*.7),[r,r,r],[...(i%2?[1,1,1]:[.9,.88,.93]),.95*(1-k)],{pass:'t',ow:0,cast:false,mode:0})}break}
  case'panel':{f.vh??=rand(180,320);let y=Math.max(2,18+f.vh*f.t-800*f.t*f.t);P(list,SHAPE.box,M4.ch(M4.t(f.x,y,f.y),M4.ry(-f.rot),M4.rx(f.rot*1.3)),[f.w,2.5,f.h],[...rgb(f.color),1],{pass:'o',ow:INKW()*.6,cast:false});break}
  case'streak':{let ca=Math.cos(f.angle),sa=Math.sin(f.angle),a0=-f.len*(1+k),a1=-f.len*k*.3,mid=(a0+a1)/2;P(list,SHAPE.box,M4.ch(M4.t(f.x+ca*mid-sa*f.off,24+f.off*.3,f.y+sa*mid+ca*f.off),M4.ry(-f.angle)),[a1-a0,2.4,2.4],[1,1,1,.45*(1-k)],T);break}
  case'pop':{let p=f.p,R=crR(p)*1.35+10,y=CR.mid*crR(p),c=rgb(f.color),rr=R*(1+k*.8);P(list,SHAPE.tube,M4.t(p.x,y,p.y),[rr,3,rr],[1,1,1,1-k],T);for(let i=0;i<10;i++){let a=i/10*TAU+.2,d=R*(1+k*1.4)+5;P(list,SHAPE.box,M4.ch(M4.t(p.x+Math.cos(a)*d,y,p.y+Math.sin(a)*d),M4.ry(-a)),[10,3,3],[...c,1-k],T)}break}}}}

// X39.05 taunt art, shared by both renderers and the Controls icon. A comic speech bubble whose grawlix (#@%$!…) is
// coloured, popping in over the first 0.12 s, its tail at the origin; and a censor mosaic of shifting squares (a few
// tones of the slot colour, skin and ink) centred on the origin, size px across.
function drawSpeech(x,tt,color,scale=1){let pop=Math.min(1,(tt.t||0)/.12),s=(pop<1?.5+.6*pop:1)*scale,fs=20,txt=tt.text||'';
 x.save();x.scale(s,s);x.rotate(-.05);x.font=`900 ${fs}px "Arial Black","Segoe UI Black",system-ui,sans-serif`;let w=x.measureText(txt).width+24,h=fs+16,by=-14-h;
 x.lineJoin='round';x.fillStyle='rgba(26,20,30,.35)';x.beginPath();x.roundRect(-w/2+3,by+4,w,h,14);x.fill();
 x.fillStyle='#fffdf7';x.strokeStyle=PAL.ink;x.lineWidth=3.5;x.beginPath();x.moveTo(-9,by+h-2);x.lineTo(-3,0);x.lineTo(9,by+h-2);x.closePath();x.fill();x.stroke();
 x.beginPath();x.roundRect(-w/2,by,w,h,14);x.fill();x.stroke();x.fillRect(-7,by+h-5,15,7);x.lineWidth=3;x.strokeStyle=color;x.beginPath();x.roundRect(-w/2+4,by+4,w-8,h-8,10);x.globalAlpha=.35;x.stroke();x.globalAlpha=1;
 x.textBaseline='middle';let cx=-w/2+12;for(let ch of txt){x.fillStyle=TAUNT_GRAWLIX.test(ch)?'#e0306a':PAL.ink;x.fillText(ch,cx,by+h/2+1);cx+=x.measureText(ch).width}x.restore()}
function drawMosaic(x,size,t,color,seed){let n=4,c=size/n,f=Math.floor(t*9),tones=[color,hexMix(color,'#ffffff',.45),hexMix(color,'#2a1e33',.45),'#ffb3c7','#e8c9a8'];
 x.save();x.translate(-size/2,-size/2);for(let i=0;i<n;i++)for(let j=0;j<n;j++){let v=Math.sin((i*7.13+j*3.71+f*1.37+seed*5.1)*12.9898)*43758.5453;v-=Math.floor(v);x.fillStyle=tones[Math.floor(v*tones.length)];x.fillRect(i*c,j*c,c+.6,c+.6)}x.restore()}
// 3D: the mosaic over the projected hand or rump (Rude finger and bum), and the bubble over the head, above the name tag.
function drawTaunt3D(o,p,top){let tt=p.taunt,w=p.tauntW;
 if(tt.rude&&w&&(tt.kind==='finger'||tt.kind==='butt')){let q=tt.kind==='finger'?w.hand:w.rump,sz=pxPerUnit(q[0],q[1],q[2])*crR(p)*(tt.kind==='finger'?.62:.95);o.save();pxAt(o,q[0],q[1],q[2]);drawMosaic(o,sz,tt.t,p.color,p.id);o.restore()}
 o.save();pxAt(o,p.x,top,p.y);o.translate(0,-30);drawSpeech(o,tt,p.color);o.restore()}
// X39.10 (C8) taunt refreshed: a cream megaphone in the slot colour pops in over the head (above the name tag) with gold
// sparks circling out, holds, then fades over its last third. Overlay pixels, so it reads at any camera distance.
const REFRESH_FX=1.1;
function drawMegaphone(x,col){x.save();x.rotate(-.18);x.lineJoin='round';x.lineWidth=2.5;x.strokeStyle=PAL.ink;
 x.fillStyle='#fff6d8';x.beginPath();x.moveTo(-10,-5);x.lineTo(9,-13);x.lineTo(9,13);x.lineTo(-10,5);x.closePath();x.fill();x.stroke();
 x.fillStyle=col;x.beginPath();x.roundRect(-17,-6,8,12,2);x.fill();x.stroke();x.fillStyle='#ffd23f';x.beginPath();x.ellipse(9,0,3.5,13,0,0,TAU);x.fill();x.stroke();
 x.strokeStyle='#ffb020';x.lineWidth=3;x.lineCap='round';for(let k=-1;k<=1;k++){let a=k*.55;x.beginPath();x.moveTo(16+Math.cos(a)*3,Math.sin(a)*10);x.lineTo(16+Math.cos(a)*11,Math.sin(a)*19);x.stroke()}x.restore()}
// The pop at e seconds in, centred on the context's origin.
function drawRefreshPop(o,e,col){let pop=e<.16?e/.16*1.3:1.3-Math.min(.3,(e-.16)*1.5),a=clamp((REFRESH_FX-e)/(REFRESH_FX/3),0,1);
 o.save();o.globalAlpha*=a;o.fillStyle='#ffd23f';o.strokeStyle=PAL.ink;o.lineWidth=1.5;
 for(let k=0;k<6;k++){let ang=k/6*TAU+e*2.4,rr=18+e*18;o.beginPath();o.arc(Math.cos(ang)*rr,Math.sin(ang)*rr*.8,3,0,TAU);o.fill();o.stroke()}
 o.scale(pop,pop);drawMegaphone(o,col);o.restore()}
function drawRefresh3D(o,p,top,lift=0){o.save();pxAt(o,p.x,top,p.y);o.translate(0,-52-lift);drawRefreshPop(o,REFRESH_FX-p.refreshFx,p.color);o.restore()}
// X39.05 swipe arcs: the strike's true reach and arc on the floor in the slot colour, a white edge sweeping across it
// through the active frames, then fading. Floor decals, so they show in both renderers.
function drawSwipes(x){for(let f of gameScene.fx){if(f.kind!=='swipe')continue;let p=f.p;if(!p.alive)continue;let u=clamp(f.t/Math.max(.01,f.act),0,1),fade=f.t<f.act?1:clamp(1-(f.t-f.act)/Math.max(.01,f.life-f.act),0,1),a0=Math.atan2(p.fy,p.fx),h=f.arc/2,r0=p.r,r1=p.r+f.reach;
 x.save();x.translate(p.x,p.y);x.globalAlpha=(f.heavy?.42:.32)*fade;x.fillStyle=p.color;x.beginPath();x.arc(0,0,r1,a0-h,a0+h);x.arc(0,0,r0,a0+h,a0-h,true);x.closePath();x.fill();
 x.globalAlpha=.9*fade;x.strokeStyle='#fff';x.lineWidth=f.heavy?7:4;x.lineCap='round';x.beginPath();x.arc(0,0,r1,a0-h,a0-h+f.arc*u);x.stroke();x.restore()}}
// X39.05 the Mayor's Seal, painted on the road under the zone: a ring of bunting pennants, a cream band lettered round,
// and a gold star and crown in the middle. Drawn once into a sprite, stamped each frame under the zone tint. X39.10
// pass 14: inlaid inside the dais (sealR), more opaque, like a mosaic.
let sealCv=null;
function sealSprite(){if(sealCv)return sealCv;let c=document.createElement('canvas');c.width=c.height=512;let x=c.getContext('2d'),S=250,ink='#4b3a63';x.translate(256,256);x.lineJoin='round';
 let cols=['#ff7fb0','#ffd23f','#7fbbe8','#8fd1a8','#b57bff'],N=30,d=TAU/N*.36;
 for(let i=0;i<N;i++){let a=i/N*TAU;x.fillStyle=cols[i%cols.length];x.strokeStyle=ink;x.lineWidth=2;x.beginPath();x.moveTo(Math.cos(a-d)*S*.985,Math.sin(a-d)*S*.985);x.lineTo(Math.cos(a)*S*.87,Math.sin(a)*S*.87);x.lineTo(Math.cos(a+d)*S*.985,Math.sin(a+d)*S*.985);x.closePath();x.fill();x.stroke()}
 x.strokeStyle=ink;x.lineWidth=3;x.beginPath();x.arc(0,0,S*.985,0,TAU);x.stroke();
 x.fillStyle='rgba(255,241,201,.92)';x.beginPath();x.arc(0,0,S*.8,0,TAU);x.fill();x.lineWidth=6;x.stroke();x.fillStyle='rgba(255,226,150,.9)';x.beginPath();x.arc(0,0,S*.58,0,TAU);x.fill();x.lineWidth=4;x.stroke();
 let txt="★ MAYOR'S SEAL ★ TOWN OF PUDDLETON ",r=S*.69;x.font='900 30px "Arial Black","Segoe UI Black",system-ui,sans-serif';x.fillStyle=ink;x.textAlign='center';x.textBaseline='middle';
 let tw=x.measureText(txt).width,k=TAU*r/tw,a=-Math.PI/2;for(let ch of txt){let cw=x.measureText(ch).width*k;a+=cw/r/2;x.save();x.rotate(a);x.translate(0,-r);x.scale(k,1);x.fillText(ch,0,0);x.restore();a+=cw/r/2}
 x.fillStyle='#ffcf3f';x.strokeStyle=ink;x.lineWidth=5;x.beginPath();for(let i=0;i<10;i++){let rr=i%2?S*.25:S*.52,aa=-Math.PI/2+i*Math.PI/5;x.lineTo(Math.cos(aa)*rr,Math.sin(aa)*rr)}x.closePath();x.fill();x.stroke();
 x.save();x.translate(0,S*.14);drawCrown(x,S*.42);x.restore();return sealCv=c}
function drawSeal(x,R){let s=sealSprite();x.save();x.globalAlpha=MEDIAN_HALF?.92:.8;x.drawImage(s,W/2-R,H/2-R,2*R,2*R);x.restore()}
// ---------- Cues ----------
// A live player's state in 3D around the critter: Block's glassy dome (shrinking with stamina, flashing white on a
// blocked hit and gold in the parry window) and its shards when it breaks; the protection bubble in the slot colour
// with a turning highlight (flickering through a car hit's grace); three gold stars circling a stunned head; charge
// dust kicked up behind the feet and steam off a full charge. The phase ghost shimmers in critter3D (wob).
const STAR_GOLD=rgb(PARRY_GOLD),PALE_STAR=rgb('#dbe8ff'),SWEAT_BLUE=rgb('#8fd3ff');
// The shield's centre height and full radius: half the critter's height (ears included), and enough to hold all of it.
function shieldGeom(p,R){let top=crTop(p);return{cy:top*.5,full:Math.max(top*.62,R*1.55)*settings.blockBubbleRadius/1.8}}
function cues3D(list,p,t){if(!p.alive)return;let R=crR(p),mid=CR.mid*R,top=crTop(p),T={pass:'t',ow:0,cast:false,mode:3},C=M4.t(p.x,mid,p.y);
 // X39.05 Smash-style shield: a glowing sphere centred on the critter's body (half its height), enclosing it whole at
 // full stamina and shrinking to blockBubbleMinScale at empty, so limbs poke out. Slot colour with a white-hot rim and
 // core (shader mode 5), reddening as stamina runs low; a ripple and flash on each absorbed hit; gold in the parry window.
 let sh=shieldGeom(p,R);
 if(p.block.blocking){let st=clamp(p.block.stamina,0,1),br=sh.full*(settings.blockBubbleMinScale+(1-settings.blockBubbleMinScale)*st),SC=M4.t(p.x,sh.cy,p.y),hit=Math.max(p.blockHitFx/BLOCK_HIT_FX,(p.parryFx||0)/PARRY_FX),parry=inParryWindow(p.block)||p.parryFx>0,crk=guardCue14()&&st<crackLine()&&Math.floor(t*16)%2===0,
   c=mixc(mixc(rgb(p.color),[1,.22,.28],(1-st)**1.5*.75),parry?STAR_GOLD:[1,1,1],parry?.55:Math.max(hit*.6,crk?.55:0)),S5={...T,mode:5},pul=1+Math.sin(t*9)*.015;
  P(list,SHAPE.sphere,SC,[br*pul,br*pul,br*pul],[...c,.85],S5);P(list,SHAPE.sphere,SC,[br*.55,br*.55,br*.55],[1,1,1,.35+.3*hit],S5);
  if(hit>0){let rr=br*(1+(1-hit)*.45);P(list,SHAPE.tube,M4.ch(SC,M4.rx(Math.PI/2)),[rr,4,rr],[1,1,1,hit],{...T,mode:1})}
  // X39.14: below the crack line (blockHitCost: one more push breaks it) white cracks flicker over the shield.
  if(guardCue14()&&st<crackLine()){let seed=Math.floor(t*14);for(let i=0;i<5;i++){let h=Math.sin(seed*91.7+i*13.3)*43758.5;h-=Math.floor(h);let a=h*TAU,e=(i-2)*.38,ce=Math.cos(e),bo=br*1.06,cp=M4.t(p.x+Math.cos(a)*bo*ce,sh.cy+Math.sin(e)*bo,p.y+Math.sin(a)*bo*ce);
   P(list,SHAPE.box,M4.ch(cp,M4.ry(-a),M4.rx(h*5-2.5)),[4,br*(.4+.2*h),4],[1,1,1,1],{...T,mode:1});P(list,SHAPE.box,M4.ch(cp,M4.ry(-a),M4.rx(h*5-1),M4.t(0,br*.25,0)),[3,br*.25,3],[1,1,1,.9],{...T,mode:1})}}
  if(parry)P(list,SHAPE.tube,M4.t(p.x,sh.cy-br*.35,p.y),[br*.94,4,br*.94],[...STAR_GOLD,.85],{...T,mode:1})}
 if(p.blockBreakFx>0){let k=p.blockBreakFx/BLOCK_BREAK_FX,br=sh.full*settings.blockBubbleMinScale*(1+(1-k)*1.6),c=rgb(p.color);for(let i=0;i<14;i++){let a=i/14*TAU+i,e=(i%3-1)*.7;P(list,SHAPE.box,M4.ch(M4.t(p.x+Math.cos(a)*br,sh.cy+Math.sin(e)*br,p.y+Math.sin(a)*br),M4.ry(-a+t*6),M4.rz(i)),[12,8,2],[...(i%2?c:[1,1,1]),k],{...T,mode:1})}
  if(k>.6){let rr=br*1.1;P(list,SHAPE.sphere,M4.t(p.x,sh.cy,p.y),[rr,rr,rr],[1,1,1,(k-.6)*1.5],{...T,mode:5})}}
 let prot=p.protected&&settings.fxProtectBubble,grace=p.carGraceT>0&&Math.floor(t*12)%2===0;
 if(prot||grace){let pr=R*1.45+Math.sin(t*5)*1.5,c=rgb(p.color);P(list,SHAPE.sphere,C,[pr,pr*.95,pr],[...c,.55],T);P(list,SHAPE.tube,M4.ch(C,M4.ry(t*2.4),M4.rx(.5)),[pr*1.01,3,pr*1.01],[1,1,1,.7],{...T,mode:1})}
 if(p.stunT>0)for(let i=0;i<3;i++){let a=t*5+i*TAU/3,sm=M4.ch(M4.t(p.x+Math.cos(a)*R*.85,top+R*.2+Math.sin(a*2)*R*.06,p.y+Math.sin(a)*R*.85),M4.ry(t*4+i),M4.rx(Math.PI/2));P(list,SHAPE.star,sm,[R*.2,R*.06,R*.2],STAR_GOLD,{pass:'r',ow:INKW()*.6,cast:false,ink:rgb(PAL.ink)})}
 // X39.14 Broken (fxBrokenDazed): pale, smaller, slower stars on a wider, lower orbit than the gold parry-stun stars;
 // both show when both apply.
 if(brokenLook(p))for(let i=0;i<3;i++){let a=-t*2.6+i*TAU/3,sm=M4.ch(M4.t(p.x+Math.cos(a)*R*.95,top+R*.32+Math.sin(a*2)*R*.05,p.y+Math.sin(a)*R*.95),M4.ry(t*2+i),M4.rx(Math.PI/2));P(list,SHAPE.star,sm,[R*.22,R*.07,R*.22],PALE_STAR,{pass:'r',ow:INKW()*.8,cast:false,ink:rgb(PAL.ink)})}
 // X39.14 Exhausted (fxExhaustedLook): sweat drops flicked off the head, and the ghost's last wisps leaking up off the body.
 if(exhaustedLook(p)){for(let i=0;i<4;i++){let u=(t*1.3+i/4)%1,a=p.id*1.3+i*2.1+Math.floor(t*1.3+i/4)*1.7,d=R*(.55+.8*u),k=R*.11*(1-u*.4);P(list,SHAPE.ball,M4.t(p.x+Math.cos(a)*d,top*.8+R*.45*Math.sin(u*Math.PI)-u*R*.5,p.y+Math.sin(a)*d),[k,k*1.3,k],SWEAT_BLUE,{pass:'r',ow:INKW()*.5,cast:false,ink:rgb(PAL.ink)})}
  for(let i=0;i<4;i++){let u=(t*.7+i/4)%1,a=i*TAU/4+t*.6,rr=R*.45*(1+u*.6),k=R*(.14+.14*u);P(list,SHAPE.ball,M4.t(p.x+Math.cos(a)*rr,mid+u*top*.9,p.y+Math.sin(a)*rr),[k,k*1.2,k],[.86,.89,.97,(1-u)*.8],{...T,mode:1})}}
 // X39.14 phase deny: a grey puff bursting off the body (the X39.13 floor flash under guardCue X39.13).
 if(guardCue14()&&p.phaseDenyFx>0){let k=p.phaseDenyFx/DENY_FX;for(let i=0;i<7;i++){let a=i/7*TAU+p.id,d=R*(.7+(1-k)*.9),r=R*(.16+.14*(1-k));P(list,SHAPE.ball,M4.t(p.x+Math.cos(a)*d,mid+Math.sin(i*1.7)*R*.35,p.y+Math.sin(a)*d),[r,r,r],[.62,.66,.71,k*.85],{...T,mode:1})}}
 if(p.chargeT!=null&&settings.pushChargeEnabled&&p.alive){let full=chargeStrength(p.chargeT)>=.999;for(let i=0;i<3;i++){let u=(t*2.2+i/3)%1,d=R*(.55+u*.9),r=R*(.1+.14*u);P(list,SHAPE.ball,M4.t(p.x-p.fx*d+(i-1)*p.fy*R*.25,R*(.12+u*.35),p.y-p.fy*d-(i-1)*p.fx*R*.25),[r,r,r],[.94,.89,.77,(1-u)*.8],{pass:'t',ow:0,cast:false,mode:0})}
  if(full)for(let i=0;i<2;i++){let u=(t*1.6+i/2)%1,r=R*(.12+.14*u);P(list,SHAPE.ball,M4.t(p.x+(i?.3:-.3)*R,top+u*R*.8,p.y),[r,r,r],[1,1,1,(1-u)*.85],{pass:'t',ow:0,cast:false,mode:1})}}}

