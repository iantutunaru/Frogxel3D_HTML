function remainColor(c){return hexMix(c,REMAIN_TINT,.42)}
function makeFlop(){let f={};for(let g of RM_FLOPS)f[g]={a:rand(-.4,.4),w:rand(-6,6)};return f}
// Shapes for one rig part in the front view. Arms (built per pose for the living) are splayed out from the shoulders.
const rmCache={};
function rmShapes(sp,g){let k=sp+g;if(rmCache[k])return rmCache[k];let arm=AV_ARM[sp],out;
 if(g==='armL'||g==='armR'){let m=g==='armL'?-1:1,e=avE(m*.8,-.95,arm.rx,arm.ry,arm.c);if(arm.flipper)e.a=-m*.9;e.g=g;out=[e]}
 else out=avBuild(sp,'front').filter(s=>s.g===g);
 return rmCache[k]=out}
// A severed part on its own: shapes centred on the origin, plus the stump where it came off (avatar units).
// stumps: the first is where it bled from; a torso keeps a stump at the neck and at every limb it lost.
function rmPart(sp,g){let k='part'+sp+g;if(rmCache[k])return rmCache[k];let arm=AV_ARM[sp],shapes,stumps,c=[0,0];
 if(g==='armL'||g==='armR')arm.flipper?(shapes=[avE(0,0,.15,.38,'d')],stumps=[[0,-.36,.1,.05]]):(shapes=[avE(0,-.12,.12,.22,'b'),avE(0,.1,arm.rx,arm.ry,'b')],stumps=[[0,-.32,.1,.05]]);
 else if(g==='legL'||g==='legR')shapes=[avE(0,-.16,.13,.22,'b'),avE(0,.04,.24,.13,sp==='penguin'?'o':'f')],stumps=[[0,-.36,.11,.05]];
 else if(g==='head'){shapes=rmShapes(sp,'head');c=[0,sp==='frog'?-1.55:-1.62];stumps=[[0,c[1]+.66,.3,.09]]}
 else{shapes=[...rmShapes(sp,'tail'),...rmShapes(sp,'torso')];c=[0,-.58];stumps=[[0,-1.06,.26,.08],[-.5,-.82,.09,.07],[.5,-.82,.09,.07],[-.26,-.12,.1,.06],[.26,-.12,.1,.06]]}
 return rmCache[k]={shapes,stumps,c}}
function drawStump(x,s,r,full){let [sx,sy,rx,ry]=s;x.save();x.fillStyle=full?GORE_RED:'#ffc9d3';x.strokeStyle=full?GORE_DARK:'#d98c9c';x.lineWidth=.03*r;x.beginPath();x.ellipse(sx*r,sy*r,rx*r,ry*r,0,0,TAU);x.fill();x.stroke();
 x.fillStyle='#fffaf0';x.strokeStyle='#8a7f72';x.lineWidth=.02*r;x.beginPath();x.arc(sx*r,sy*r,Math.min(rx,.06)*r*.7,0,TAU);x.fill();x.stroke();if(!full){x.beginPath();x.arc((sx-.035)*r,(sy-.03)*r,.03*r,0,TAU);x.arc((sx+.035)*r,(sy-.03)*r,.03*r,0,TAU);x.fill()}x.restore()}
// A ragdoll or headless body, drawn with its centre at the origin: each part rotated about its joint by its flop.
function drawRemainBody(x,pc,r){let pl=avPal(pc.color),st={face:'dead',view:'front'},full=pc.full,hide=pc.hide;x.save();x.translate(0,-RM_CENTER*r);
 for(let g of ['tail','legL','legR','armL','torso','head','armR']){if(hide?.has(g))continue;let shapes=rmShapes(pc.sp,g);if(!shapes.length)continue;x.save();
  if(pc.flop?.[g]){let [jx,jy]=RM_JOINT[g];x.translate(jx*r,jy*r);x.rotate(pc.flop[g].a*(g==='head'?.5:1));x.translate(-jx*r,-jy*r)}
  avLayer(x,shapes,pl,r,g==='head'?st:null,pc.t);if(g==='head')avFaceMouth(x,pc.sp,'front','dead',r);
  if(g==='torso'&&hide){if(hide.has('head'))drawStump(x,[0,-1.08,.24,.08],r,full);for(let a of ['armL','armR','legL','legR'])if(hide.has(a)){let [jx,jy]=RM_JOINT[a];drawStump(x,[jx*1.1,jy,.09,.06],r,full)}}
  x.restore()}
 x.restore()}
// Plays each kind of piece at its spot. The caller has translated to (x, y − z) and rotated by a.
function drawPiece(x,pc){if(sprite3D(x)&&(pc.kind==='part'||pc.kind==='body'&&!(pc.stand>0)))return drawPiece3D(x,pc);let r=pc.r,full=pc.full;
 if(pc.kind==='crown'){x.save();x.translate(0,r*.25);drawCrown(x,r*.72);if(pc.cracks){x.save();x.strokeStyle='#5a3a10';x.lineWidth=Math.max(1,r*.035);x.lineCap='round';for(let i=0;i<pc.cracks;i++){let cx=(i-1)*r*.14;x.beginPath();x.moveTo(cx,-r*.32);x.lineTo(cx+r*.05,-r*.2);x.lineTo(cx-r*.03,-r*.1);x.lineTo(cx+r*.04,0);x.stroke()}x.restore()}if(pc.z<=0){let tw=(Math.sin(pc.t*5+pc.x)+1)/2;x.rotate(-pc.a);x.globalAlpha=.5+.5*tw;x.fillStyle='#fffbe0';x.beginPath();for(let j=0;j<8;j++){let rr=j%2?r*.05:r*.2*(.6+.4*tw),aa=j*Math.PI/4;x.lineTo(r*.42+Math.cos(aa)*rr,-r*.55+Math.sin(aa)*rr)}x.closePath();x.fill()}x.restore();return}
 if(pc.kind==='body'){if(pc.stand>0){x.rotate(-pc.a);x.translate(0,AV_FOOT*r);avDraw(x,{sp:pc.sp,color:pc.color,view:'front',pose:'knock',t:pc.t,r,hide:pc.hide,walk:1,phase:pc.t*14});drawStump(x,[0,-1.08,.24,.08],r,full);return}drawRemainBody(x,pc,r);return}
 if(pc.kind==='eye'){let sp=len(pc.vx,pc.vy),ta=sp>20?Math.atan2(pc.vy,pc.vx)-pc.a:Math.PI/2;x.save();x.lineCap='round';x.strokeStyle=full?GORE_DARK:'#d98c9c';x.lineWidth=.08*r;x.beginPath();x.moveTo(0,0);x.lineTo(-Math.cos(ta)*.38*r,-Math.sin(ta)*.38*r);x.stroke();x.strokeStyle=full?GORE_PINK:'#ffc9d3';x.lineWidth=.045*r;x.stroke();
  x.fillStyle='#fff';x.strokeStyle='#1a1418';x.lineWidth=.03*r;x.beginPath();x.arc(0,0,.17*r,0,TAU);x.fill();x.stroke();x.fillStyle='#1a1418';x.beginPath();x.arc(.05*r,.02*r,.07*r,0,TAU);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(.07*r,-.01*r,.025*r,0,TAU);x.fill();x.restore();return}
 if(pc.kind==='gut'){drawGut(x,pc.seed,r);return}
 let d=rmPart(pc.sp,pc.g);x.save();x.translate(-d.c[0]*r,-d.c[1]*r);avLayer(x,d.shapes,avPal(pc.color),r,pc.g==='head'?{face:'horror',view:'front'}:null,pc.t);if(pc.g==='head')avFaceMouth(x,pc.sp,'front','horror',r);for(let st of d.stumps)drawStump(x,st,r,full);x.restore()}
function drawGut(x,seed,r){x.save();x.lineCap='round';x.lineJoin='round';let pts=[];for(let i=0;i<5;i++){let a=seed+i*1.3;pts.push([Math.cos(a)*.18*r*i*.5,Math.sin(a*1.4)*.2*r])}
 for(let [w,c] of [[.2,GORE_DARK],[.14,GORE_PINK]]){x.strokeStyle=c;x.lineWidth=w*r;x.beginPath();pts.forEach(([px,py],i)=>i?x.lineTo(px,py):x.moveTo(px,py));x.stroke()}x.restore()}
// Adds a piece with the shared fields; past maxParts the oldest poofs early.
function addPiece(scene,pc){let list=scene.remains;Object.assign(pc,{t:0,life:pc.kind==='crown'?Infinity:settings.partLife,z:pc.z??(pc.kind==='body'?pc.r*.65:pc.kind==='eye'?pc.r*1.3:0),vz:pc.vz??0,va:pc.va??0,a:pc.a??0,full:goreFull()});
 while(list.length>=partCap()){let i=list.findIndex(q=>q.kind!=='crown');if(i<0)break;let old=list.splice(i,1)[0];poofPiece(scene,old)}list.push(pc);return pc}
function poofPiece(scene,pc){scene.fx.push({kind:'poof',x:pc.x,y:pc.y-pc.z,r:pc.r*(pc.kind==='body'?1.2:.6),t:0,life:.45})}
// Past DECAL_CAP the oldest small decal goes first (splat, then footprint, smear, guts), and a pool only when nothing else is left.
const DECAL_EVICT=['splat','print','smear','gut','pool'];
function addDecal(scene,d){d.t=0;d.life??=settings.poolFade;let L=scene.decals;L.push(d);while(L.length>decalCap()){let i=-1;for(let k of DECAL_EVICT)if((i=L.findIndex(q=>q.kind===k))>=0)break;L.splice(Math.max(0,i),1)}return d}
function blob(n=12,lo=.75,hi=1.2){return Array.from({length:n},()=>rand(lo,hi))}
function addPool(scene,x,y,size,grow=.7){if(!goreFull())return;addDecal(scene,{kind:'pool',x,y,r:size,blob:blob(14),grow,a:rand(0,TAU)})}
function spray(scene,x,y,z,n,dir,speed,up=[120,320],spread=1.2){if(!goreFull())return;n=Math.round(n*particleAmt());for(let i=0;i<n&&scene.drops.length<dropCap();i++){let a=(dir??rand(0,TAU))+rand(-spread,spread),s=rand(.3,1)*speed;scene.drops.push({x,y,z,vx:Math.cos(a)*s,vy:Math.sin(a)*s,vz:rand(...up),r:rand(2.2,5.5)})}}
// The world position of a point given in a piece's own avatar units (body pieces centre on RM_CENTER).
function pieceWorld(pc,ax,ay){let r=pc.r,lx=ax*r,ly=(pc.kind==='part'?ay:ay-RM_CENTER)*r,c=Math.cos(pc.a),s=Math.sin(pc.a);return{x:pc.x+lx*c-ly*s,y:pc.y-pc.z+lx*s+ly*c}}
// A death becomes remains by style. dir is the direction it was flung (radians). Cartoon swaps blood for stars and
// dust; Off is a flash and a smoke poof with no remains.
function spawnRemains(scene,p,style,dir){let apart=!['light','throw','heavy','oob','part'].includes(style),sp=avSpecies(p),color=remainColor(p.color),r=p.r*PLAYER_VISUAL_SCALE,x=p.x,y=p.y,lvl=settings.goreLevel,full=lvl>=2,cx=Math.cos(dir),cy=Math.sin(dir),
  base={sp,color,r,x,y,owner:p.id},flop=()=>makeFlop(),side=Math.random()<.5?-1:1,
  part=(g,v,vz,extra={})=>addPiece(scene,{...base,kind:'part',g,pick:true,z:r*({head:1.2,torso:.65,armL:.55,armR:.55,tail:.3}[g]??.1),vx:v[0],vy:v[1],vz,va:rand(-14,14),bleed:full?1.1:0,...extra}),
  eye=(v,vz)=>addPiece(scene,{...base,kind:'eye',r:r*.9,pick:true,vx:v[0],vy:v[1],vz,va:rand(-10,10)}),
  gut=(v,vz)=>{if(full)addPiece(scene,{...base,kind:'gut',seed:rand(0,TAU),vx:v[0],vy:v[1],vz,va:rand(-6,6)})},
  fling=(s,a=dir,k=1)=>[Math.cos(a)*s*k,Math.sin(a)*s*k];
 if(isCrowned(p)&&scene===gameScene)addPiece(scene,{...base,kind:'crown',pick:true,z:r*2.2,vx:Math.cos(dir+rand(-.9,.9))*rand(120,260),vy:Math.sin(dir+rand(-.9,.9))*rand(120,260),vz:rand(540,680),va:rand(-12,12)});
 if(lvl<=0){scene.fx.push({kind:'flash',x,y,r:r*1.4,t:0,life:.16},{kind:'poof',x,y:y-r,r:r*1.5,t:0,life:.6});return null}
 if(!full){for(let i=0;i<5;i++)scene.fx.push({kind:'star',x,y:y-r,vx:rand(-160,160),vy:rand(-220,-60),r:rand(5,8),t:0,life:rand(.5,.8)});scene.fx.push({kind:'poof',x,y,r:r*.9,t:0,life:.4})}
 if(style==='oob'){scene.fx.push({kind:'poof',x,y:y-r,r:r*1.8,t:0,life:.7});addPiece(scene,{...base,kind:'body',flop:flop(),vx:cx*90,vy:cy*90,vz:420,va:side*rand(5,8),smear:false,bleed:0})}
 else if(style==='light'||style==='throw'||style==='part'){let s=style==='throw'?460:280;addPiece(scene,{...base,kind:'body',flop:flop(),vx:cx*s,vy:cy*s,vz:style==='throw'?200:300,va:side*rand(7,11),smear:true,bleed:full?.5:0});spray(scene,x,y,r,6,dir,180)}
 else if(style==='heavy'){
  p.deathVariant=Math.random()<.65?'head':'eye';if(p.deathVariant==='head'){apart=true;part('head',fling(rand(160,260),dir+rand(-.6,.6)),rand(480,600),{bleed:full?1.4:0});addPiece(scene,{...base,kind:'body',hide:new Set(['head']),flop:flop(),stand:.75,vx:cx*45,vy:cy*45,bleed:full?2:0,bleedAt:[0,-1.08],fountain:true,smear:true});addPool(scene,x+cx*30,y+cy*30,r*1.1,1.6)}
  else{eye(fling(rand(260,380),dir+rand(-.5,.5)),rand(380,480));addPiece(scene,{...base,kind:'body',flop:flop(),vx:cx*340,vy:cy*340,vz:280,va:side*rand(8,12),smear:true,bleed:full?.6:0})}
  spray(scene,x,y,r*1.6,14,dir,260,[200,420])}
 else if(style==='car'||style==='sport'){let s=style==='sport'?720:520;
  part('torso',fling(s*.5),260,{bleed:full?1.6:0,va:side*rand(6,10)});part('head',fling(s*rand(.75,1),dir+rand(-.4,.4)),rand(460,560),{bleed:full?1.3:0});
  for(let g of ['armL','armR','legL','legR'])part(g,fling(s*rand(g[0]==='a'?.65:.45,g[0]==='a'?.95:.7),dir+(g.endsWith('L')?-1:1)*rand(.25,.85)),rand(300,500));
  eye(fling(s*rand(.7,.95),dir+rand(-.6,.6)),rand(380,480));
  for(let i=0;i<3;i++)gut(fling(s*rand(.3,.7),dir+rand(-.9,.9)),rand(220,420));
  addPool(scene,x,y,r*1.25);spray(scene,x,y,r*1.2,26,dir,s*.6,[160,420],.9)}
 else if(style==='truck'){scene.fx.push({kind:'boom',x,y:y-r*.8,r:r*3.2,full,t:0,life:.55});
  for(let g of ['head','torso','armL','armR','legL','legR'])part(g,fling(rand(560,900),dir+rand(-.9,.9)),rand(520,780),{va:rand(-20,20),bleed:full?1.3:0});
  for(let i=0;i<2;i++)eye(fling(rand(600,900),dir+rand(-1,1)),rand(560,760));for(let i=0;i<6;i++)gut(fling(rand(380,760),dir+rand(-1.1,1.1)),rand(360,620));
  addPool(scene,x,y,r*2.3,.3);if(full)for(let i=0;i<10;i++){let a=dir+rand(-1,1),d=rand(r*1.2,r*4);addDecal(scene,{kind:'splat',x:x+Math.cos(a)*d,y:y+Math.sin(a)*d,r:rand(r*.25,r*.55),blob:blob(9),a:rand(0,TAU)})}
  spray(scene,x,y,r,70,dir,820,[260,640],1.1)}
 else{let gs=['head','torso','armL','armR','legL','legR'];
  for(let g of gs)part(g,fling(rand(260,560),rand(0,TAU)),rand(320,620));for(let i=0;i<2;i++)eye(fling(rand(300,500),rand(0,TAU)),rand(400,600));for(let i=0;i<4;i++)gut(fling(rand(200,480),rand(0,TAU)),rand(300,520));
  addPool(scene,x,y,r*1.2);spray(scene,x,y,r,40,null,480,[200,520])}
 return apart?'apart':'ragdoll'}
// Deaths that came apart count as dismemberments, the rest as ragdolls (none at the Off gore level).
function countRemains(scene,p,res){if(scene===gameScene&&res)p.stats[res==='apart'?'dismemberments':'ragdolls']++}
// Steps remains, drops and decals by presentation time, and loads footprints on players walking through pools.
function stepRemains(scene,dt,list){let bx=boundsOf(list[0]||{}),fr=settings.groundFriction,bo=settings.ragdollBounce;
 for(let pc of scene.remains){if(pc.held)continue;pc.t+=dt;
  if(pc.stand>0){pc.stand-=dt;pc.x+=pc.vx*dt;pc.y+=pc.vy*dt;if(pc.bleed>0&&pc.fountain)emitBleed(scene,pc,dt,true);if(pc.stand<=0){pc.vz=160;pc.va=(Math.random()<.5?-1:1)*7;pc.vx*=2;pc.vy*=2}continue}
  let grounded=pc.z<=0&&pc.vz<=0;
  if(!grounded){pc.vz-=GORE_GRAV*dt;pc.z+=pc.vz*dt;if(pc.z<=0){pc.z=0;pc.armed=false;if(pc.vz<-90){pc.vz=-pc.vz*bo;pc.va*=.6;if(pc.flop)for(let g of RM_FLOPS)pc.flop[g].w+=rand(-9,9);if(pc.kind==='gut'){gutLand(scene,pc);continue}if(pc.full&&pc.bleed>0)addDecal(scene,{kind:'splat',x:pc.x,y:pc.y,r:pc.r*.35,blob:blob(9),a:rand(0,TAU)})}else pc.vz=0}}
  let d=Math.exp(-(pc.z>0?.4:fr)*dt);pc.vx*=d;pc.vy*=d;pc.x+=pc.vx*dt;pc.y+=pc.vy*dt;pc.va*=Math.exp(-(pc.z>0?.3:fr*1.5)*dt);pc.a+=pc.va*dt;
  if(pc.x<0||pc.x>bx.w){pc.x=clamp(pc.x,0,bx.w);pc.vx*=-.5}if(pc.y<0||pc.y>bx.h){pc.y=clamp(pc.y,0,bx.h);pc.vy*=-.5}
  // X39.04: in 3D the building fronts are walls too, so remains bounce off them and settle on the play side.
  if(scene===gameScene&&is3D()){let fv=fenceV()-pc.r*.35;if(Math.abs(pc.y-H/2)>fv){pc.y=H/2+Math.sign(pc.y-H/2)*fv;pc.vy*=-.5}}
  if(pc.z<=0&&pc.kind==='body'){let tgt=Math.round((pc.a-Math.PI/2)/Math.PI)*Math.PI+Math.PI/2;pc.a+=(tgt-pc.a)*Math.min(1,dt*6)}
  if(pc.flop)for(let g of RM_FLOPS){let f=pc.flop[g];f.w+=(-70*f.a-5*f.w)*dt;f.a+=f.w*dt}
  let speed=len(pc.vx,pc.vy);
  if(pc.full&&pc.smear&&pc.z<pc.r*.3&&speed>70&&(pc.smearT=(pc.smearT||0)-dt)<=0){pc.smearT=.035;addDecal(scene,{kind:'smear',x:pc.x,y:pc.y,r:pc.r*.32,a:Math.atan2(pc.vy,pc.vx),stretch:clamp(speed/120,1,3)})}
  if(pc.bleed>0){pc.bleed-=dt;emitBleed(scene,pc,dt,false);if(pc.z<=0&&speed<20&&!pc.pooled&&pc.full&&pc.kind!=='eye'){pc.pooled=true;let w=pc.bleedAt?pieceWorld(pc,...pc.bleedAt):pc;addPool(scene,w.x,w.y+pc.z,pc.r*(pc.kind==='part'?.55:.85),1.4)}}}
 scene.remains=scene.remains.filter(pc=>{if(pc.gone)return false;if(pc.t<pc.life)return true;poofPiece(scene,pc);return false});
 for(let d of scene.drops){d.vz-=GORE_GRAV*dt;d.z+=d.vz*dt;d.x+=d.vx*dt;d.y+=d.vy*dt;if(d.z<=0){d.dead=true;addDecal(scene,{kind:'splat',x:d.x,y:d.y,r:d.r*1.3,blob:blob(7,.7,1.25),a:rand(0,TAU)})}}
 scene.drops=scene.drops.filter(d=>!d.dead);
 for(let d of scene.decals)d.t+=dt;scene.decals=scene.decals.filter(d=>d.t<d.life);
 if(!(settings.footprints&&goreFull()))return;
 for(let p of list){if(!p.alive){p.bloodSteps=0;continue}let moved=p.lastPX==null?0:len(p.x-p.lastPX,p.y-p.lastPY),mx=p.x-(p.lastPX??p.x),my=p.y-(p.lastPY??p.y);p.lastPX=p.x;p.lastPY=p.y;if(isPhasing(p)||moved>60)continue;
  for(let d of scene.decals)if(d.kind==='pool'&&decalAlpha(d)>.35&&len(p.x-d.x,p.y-d.y)<d.r*.85){p.bloodSteps=PRINT_COUNT;break}
  if(p.bloodSteps>0&&moved>0){p.stepDist=(p.stepDist||0)+moved;if(p.stepDist>=PRINT_STEP){p.stepDist=0;p.stepSide=-(p.stepSide||1);let a=Math.atan2(my,mx),o=p.r*.28*p.stepSide;
   addDecal(scene,{kind:'print',x:p.x-Math.sin(a)*o,y:p.y+Math.cos(a)*o+p.r*.3,r:p.r*.2,a,ink:p.bloodSteps/PRINT_COUNT,life:settings.footprintFade});p.bloodSteps--}}}}
function emitBleed(scene,pc,dt,fountain){if(!pc.full)return;pc.bleedAcc=(pc.bleedAcc||0)+dt*(fountain?45:22);while(pc.bleedAcc>=1){pc.bleedAcc--;let d=pc.kind==='part'&&rmPart(pc.sp,pc.g),w=pc.bleedAt?pieceWorld(pc,...pc.bleedAt):d?pieceWorld(pc,d.stumps[0][0]-d.c[0],d.stumps[0][1]-d.c[1]):{x:pc.x,y:pc.y-pc.z};
  if(scene.drops.length<dropCap()){let a=rand(0,TAU),s=rand(20,fountain?90:60);scene.drops.push({x:w.x,y:w.y+pc.z,z:pc.z+(fountain?pc.r*.75:pc.r*.3),vx:Math.cos(a)*s+pc.vx*.5,vy:Math.sin(a)*s+pc.vy*.5,vz:fountain?rand(280,460):rand(40,160),r:rand(2,4.5)})}}}
function gutLand(scene,pc){pc.t=pc.life;pc.gone=true;addDecal(scene,{kind:'gut',x:pc.x,y:pc.y,r:pc.r,seed:pc.seed,a:pc.a,life:settings.partLife});addDecal(scene,{kind:'splat',x:pc.x,y:pc.y,r:pc.r*.3,blob:blob(9),a:rand(0,TAU)})}
// Decals hold full strength for their first 35%, then fade; a pool grows in over grow seconds; footprints fade linearly.
function decalAlpha(d){return d.kind==='print'?(1-d.t/d.life)*(.35+.5*d.ink):d.t<d.life*.35?1:1-(d.t-d.life*.35)/(d.life*.65)}
function drawDecals(x,scene){for(let d of scene.decals){let a=decalAlpha(d);if(a<=0)continue;x.save();x.globalAlpha=a;x.translate(d.x,d.y);x.rotate(d.a||0);
  if(d.kind==='pool'||d.kind==='splat'){let k=d.grow?clamp(d.t/d.grow,0,1):1,s=d.r*(.35+.65*Math.sqrt(k)),n=d.blob.length;x.fillStyle=GORE_RED;x.beginPath();for(let i=0;i<n;i++){let an=i/n*TAU,rr=s*d.blob[i];x.lineTo(Math.cos(an)*rr,Math.sin(an)*rr*.8)}x.closePath();x.fill();if(d.kind==='pool'){x.fillStyle='rgba(255,255,255,.18)';x.beginPath();x.ellipse(-s*.25,-s*.22,s*.3,s*.1,-.3,0,TAU);x.fill()}}
  else if(d.kind==='smear'){x.fillStyle=GORE_RED;x.globalAlpha=a*.85;x.beginPath();x.ellipse(0,0,d.r*d.stretch,d.r*.55,0,0,TAU);x.fill()}
  else if(d.kind==='print'){x.fillStyle=GORE_RED;x.beginPath();x.ellipse(0,0,d.r,d.r*.7,0,0,TAU);x.fill();for(let i=-1;i<=1;i++){x.beginPath();x.arc(d.r*1.05,i*d.r*.55,d.r*.28,0,TAU);x.fill()}}
  else if(d.kind==='gut')drawGut(x,d.seed,d.r);
  x.restore()}}
// Ground pieces draw under the traffic and players; pieces in the air (and their ground shadows' owners) draw over them.
function drawRemains(x,scene,air){for(let pc of scene.remains){let up=pc.z>2||pc.stand>0||!!pc.held;if(up!==air)continue;let left=pc.life-pc.t;if(left<1&&Math.floor(pc.t*14)%2)continue;
  if(air&&!pc.held){x.save();x.fillStyle='rgba(20,24,28,.18)';x.beginPath();x.ellipse(pc.x,pc.y,pc.r*.7/(1+pc.z/220),pc.r*.28/(1+pc.z/220),0,0,TAU);x.fill();x.restore()}
 x.save();x.translate(pc.x,pc.y-pc.z);x.rotate(pc.a);drawPiece(x,pc);x.restore()}
 if(air)for(let d of scene.drops){x.fillStyle=GORE_RED;x.beginPath();x.arc(d.x,d.y-d.z,d.r,0,TAU);x.fill()}}
// X38.07 part interaction (cosmetic only). Walking into remains kicks them, an active strike punts them once, and a
// vehicle flings them along its lane. Grab picks up the nearest head, torso, limb or eyeball in reach when no
// player is grabbable (a player always wins); it shows in the paw and never slows the carrier. Grab again or either
// strike throws it along the facing; any damage or being grabbed drops it. A thrown part that reaches another player
// is a bonk: a thunk, the part bounces off and the victim scowls for ANNOY_TIME. No damage, flinch, knockback or
// interruption. Held parts don't age. X39.04 (partPickRefresh, on by default): picking one up restarts its lifetime.
const PICK_KINDS=new Set(['part','eye','crown']),BONK_TIME=.9,KICK_GAP=.15;
function kickable(pc){return!pc.held&&!(pc.stand>0)&&pc.kind!=='gut'}
function tryPickPart(p){let best=null,bd=Infinity,reach=p.r+settings.grabReach;for(let pc of gameScene.remains){if(!PICK_KINDS.has(pc.kind)||!pc.pick||pc.held||pc.z>p.r*1.5)continue;let dx=pc.x-p.x,dy=pc.y-p.y,d=len(dx,dy);if(d-pc.r*.5>reach+p.r)continue;if(d>p.r&&(dx*p.fx+dy*p.fy)/d<.2)continue;if(d<bd){bd=d;best=pc}}
 if(!best)return false;if(settings.partPickRefresh&&best.kind!=='crown')best.t=0;best.held=p;best.vx=best.vy=best.vz=0;best.thrownBy=null;p.carry=best;p.atk=null;logEv('pickPart',p,{part:best.kind});pickFeedback(p);return true}
function throwPart(p){let pc=p.carry;if(!pc)return;p.carry=null;pc.held=null;let v=settings.throwSpeed;pc.vx=p.fx*v;pc.vy=p.fy*v;pc.vz=200;pc.va=(Math.random()<.5?-1:1)*rand(12,18);pc.thrownBy=p;pc.flyT=BONK_TIME;pc.armed=true;logEv('partThrow',p,{part:pc.kind});p.stats.partsThrown++;p.throwFxT=THROW_FX;partThrowFeedback(p)}
function dropCarry(p){let pc=p.carry;if(!pc)return;p.carry=null;pc.held=null;pc.vx=rand(-60,60);pc.vy=rand(-60,60);pc.vz=80}
// The paw: in front of the body at shoulder height, a little to the facing side.
function carrySpot(p){let r=p.r*PLAYER_VISUAL_SCALE;return{x:p.x+p.fx*r*.75,y:p.y+p.fy*r*.35,z:r*.95}}
function stepInteraction(scene,dt){if(scene!==gameScene)return;let R=PLAYER_VISUAL_SCALE;
 for(let pc of scene.remains){if(pc.held){let h=pc.held;if(!h.alive||h.carry!==pc){pc.held=null;continue}let c=carrySpot(h);pc.x=c.x;pc.y=c.y;pc.z=c.z;pc.t=Math.min(pc.t,pc.life-1.5);pc.a=Math.atan2(h.fy,h.fx)*.3;continue}
  if(!kickable(pc))continue;pc.kickT=Math.max(0,(pc.kickT||0)-dt);
  for(let p of players){if(!p.alive||isPhasing(p))continue;let dx=pc.x-p.x,dy=pc.y-p.y,d=len(dx,dy)||1;
   if(pc.thrownBy&&pc.flyT>0&&p!==pc.thrownBy&&pc.z<p.r*R*2.6&&d<p.r+pc.r*.45){if(pc.armed&&PICK_KINDS.has(pc.kind)&&!snapLocked(p))partHit(scene,pc,p,dx/d,dy/d);else if(!p.protected)bonk(pc,p,dx/d,dy/d);if(pc.gone)break;continue}
   if(pc.kickT<=0&&pc.thrownBy!==p&&pc.z<p.r*R&&d<p.r+pc.r*.45){let sp=len(p.vx||0,p.vy||0)+len(p.kx||0,p.ky||0)*.5,k=settings.kickStrength+sp*.6;pc.vx=dx/d*k;pc.vy=dy/d*k;pc.vz=Math.max(pc.vz,110+sp*.25);pc.va+=rand(-10,10);pc.kickT=KICK_GAP;if(pc.flop)for(let g of RM_FLOPS)pc.flop[g].w+=rand(-8,8);kickFeedback(pc)}}
  if(pc.gone)continue;if(pc.flyT>0)pc.flyT-=dt;else{pc.thrownBy=null;pc.armed=false}
  for(let a of players){let k=a.atk;if(!a.alive||!k||k.kind==='grab'||attackStage(k)!=='active')continue;let c=strikeCfg(k.kind);if((k.punted??=new Set()).has(pc))continue;
   if(inArc(a,{x:pc.x,y:pc.y,r:pc.r*.5},c.arc,c.reach)){k.punted.add(pc);let s=settings.puntStrength*(k.kind==='heavy'?1.6:1);pc.vx=a.fx*s;pc.vy=a.fy*s;pc.vz=s*.45;if(PICK_KINDS.has(pc.kind)){pc.thrownBy=a;pc.flyT=BONK_TIME;pc.armed=true}pc.va=(Math.random()<.5?-1:1)*rand(10,16);if(pc.flop)for(let g of RM_FLOPS)pc.flop[g].w+=rand(-12,12);kickFeedback(pc,true)}}
  if(pc.z<pc.r*1.2)for(let car of cars)if(carOverlaps({x:pc.x,y:pc.y,r:pc.r*.5},car)&&!(pc.carHit?.has(car))){(pc.carHit??=new Set()).add(car);let sp=car.speed*rand(1.1,1.5),side=rand(-.5,.5);pc.vx=Math.cos(car.angle+side)*sp;pc.vy=Math.sin(car.angle+side)*sp;pc.vz=rand(260,420);pc.va=rand(-18,18);if(pc.flop)for(let g of RM_FLOPS)pc.flop[g].w+=rand(-14,14);if(pc.full)spray(scene,pc.x,pc.y,pc.r*.5,6,car.angle,sp*.5);kickFeedback(pc,true)}}}
function bonk(pc,q,nx,ny){let a=pc.thrownBy;pc.thrownBy=null;pc.flyT=0;pc.armed=false;pc.vx=nx*Math.abs(pc.vx)*.35+rand(-40,40);pc.vy=ny*Math.abs(pc.vy)*.35+rand(-40,40);pc.vz=220;pc.va*=-1;
 q.annoyT=ANNOY_TIME;if(a){a.stats.bonksLanded++}q.stats.bonksTaken++;bonkFeedback(q)}
// X39.05 damaging parts. A part, eyeball or crown that was thrown or punted hurts until its first bounce (armed),
// never its own launcher. Open: partDamage (the crown crownDamage), partHitFlinch and partHitKnockback along its flight,
// kill credit to the launcher. Block absorbs it for blockLightCost stamina. An open parry window reflects it, intact, back
// at the launcher, re-credited to the parrier, with no stun. Spawn protection only bonks. Phasers are skipped by the
// caller. A part or eyeball shatters on any player hit; the crown cracks, and breaks on its crownDurability-th hit.
function partHit(scene,pc,q,nx,ny){let a=pc.thrownBy,crown=pc.kind==='crown',sp=len(pc.vx,pc.vy)||1,dir={x:pc.vx/sp,y:pc.vy/sp};
 if(q.protected){bonk(pc,q,nx,ny);partWear(scene,pc,nx,ny);return}
 if(q.block.blocking&&inParryWindow(q.block)){let t=a&&a.alive?norm(a.x-pc.x,a.y-pc.y):{x:-dir.x,y:-dir.y},v=Math.max(sp,settings.throwSpeed);pc.vx=t.x*v;pc.vy=t.y*v;pc.vz=220;pc.va*=-1;pc.thrownBy=q;pc.flyT=BONK_TIME;pc.armed=true;q.block.parryHit=true;q.parryFx=PARRY_FX;q.stats.partsReflected++;
  beep(1320,.06,'square',.04);beep(1760,.1,'square',.03,.05);scene.fx.push({kind:'stamp',x:q.x,y:q.y,text:'RETURN!',color:PARRY_GOLD,t:0,life:.8});return}
 pc.thrownBy=null;pc.flyT=0;pc.armed=false;
 if(q.block.blocking){q.stats.partsBlocked++;q.blockHitFx=BLOCK_HIT_FX;strikeBlockedFeedback(q,'light');if(drainBlock(q.block,settings.blockLightCost))blockBroken(q);partWear(scene,pc,nx,ny);return}
 let dmg=crown?settings.crownDamage:settings.partDamage,before=q.hp;rescueFrom(q,a?[a]:[],dir);interruptAction(q);
 q.flinchT=Math.max(q.flinchT,settings.partHitFlinch);q.stats.flinches++;q.annoyT=ANNOY_TIME;
 let kb=settings.partHitKnockback;q.vx=q.vy=0;q.kx=dir.x*kb;q.ky=dir.y*kb;q.knockActive=kb>settings.knockbackStopSpeed;q.pushedBy=q.knockActive&&a?[a]:null;q.knockKind='part';q.thrown=false;q.slamCounted=false;
 if(a){markHit(q,[a],'part');a.stats.partHits++;if(crown)a.stats.crownHits++}q.stats.partHitsTaken++;
 partHitFeedback(scene,q,crown);applyDamage(q,dmg,'part',a);if(a)a.stats.partDamage+=Math.min(dmg,before);partWear(scene,pc,nx,ny)}
// A player hit wears the part out: anything but the crown shatters; the crown cracks and breaks on its last hit.
function partWear(scene,pc,nx,ny){if(pc.kind==='crown'){pc.cracks=(pc.cracks||0)+1;if(pc.cracks<settings.crownDurability){pc.vx=nx*Math.abs(pc.vx)*.35+rand(-40,40);pc.vy=ny*Math.abs(pc.vy)*.35+rand(-40,40);pc.vz=240;pc.va*=-1;beep(1480,.05,'square',.03);noise(.06,.04,4200,0,'highpass');return}
  crownShatter(scene,pc);return}
 pc.gone=true;pc.t=pc.life;poofPiece(scene,pc);if(settings.fxParticles){let n=Math.round(8*particleAmt());for(let i=0;i<n;i++){let an=rand(0,TAU),s=rand(120,320);scene.fx.push({kind:'bit',x:pc.x,y:pc.y,vx:Math.cos(an)*s/ZOOM,vy:Math.sin(an)*s/ZOOM,r:rand(2,4)/ZOOM,color:i%2?'#fff':pc.color||'#ffd6e0',t:0,life:rand(.25,.45)})}}
 noise(.08,.05,1400,0,'bandpass')}
function crownShatter(scene,pc){pc.gone=true;pc.t=pc.life;scene.fx.push({kind:'stamp',x:pc.x,y:pc.y,text:'CROWN BUSTED!',color:'#ffd23f',t:0,life:1});
 for(let i=0;i<14;i++){let an=i/14*TAU+rand(-.2,.2),s=rand(160,380);scene.fx.push({kind:'bit',x:pc.x,y:pc.y,vx:Math.cos(an)*s/ZOOM,vy:Math.sin(an)*s/ZOOM,r:rand(3,6)/ZOOM,color:i%3?'#ffcf3f':'#fff3b0',t:0,life:rand(.4,.7)})}
 beep(1760,.06,'square',.035);beep(1320,.08,'square',.03,.05);beep(880,.18,'triangle',.035,.1);noise(.18,.05,5000,0,'highpass')}
function partHitFeedback(scene,q,crown){voiceBlip(q,'ow');if(crown){beep(1175,.06,'square',.04);beep(587,.12,'triangle',.04,.03)}else{beep(170,.07,'square',.045);noise(.08,.07,900)}
 scene.fx.push({kind:'stamp',x:q.x,y:q.y,text:crown?'CLONK!':'THWACK!',color:'#ffd23f',t:0,life:.75},{kind:'flash',x:q.x,y:q.y,r:q.r*PLAYER_VISUAL_SCALE,t:0,life:.09});padRumble(q,90,.4,.4)}
// X38.07 comedy, with X38.08's comic bursts in place of the HUD caption (see drawComic). At round end the view
// irises in on the winner over the last IRIS_TIME of the beat before the results (irisOut). The results carry a moral
// picked from a small hand-written pool keyed to the round's most common death style (moralCard). Every completed round
// records its moral in the results JSON.
const IRIS_TIME=.9,ROUND_END_BEAT=1.8;
// X38.08 death bursts: a short word and a small cause tag in a comic burst at the death spot (X38.09: neutral cream).
const DEATH_COMIC={part:['LITTERED!','HIT BY A PART'],car:['SPLAT!','TAXI'],sport:['VROOM-SPLAT!','SPORTS CAR'],truck:['DING-DONG!','ICE-CREAM TRUCK'],phase:['WHOOPS!','PHASED INTO TRAFFIC'],light:['SLAP!','SLAPPED SILLY'],heavy:['BONK!','HEAD OFF'],throw:['YEET!','THROWN'],oob:['KA-POOF!','OUT OF BOUNDS']};
// X39.05: Election Day morals, still keyed by the round's most common death.
const MORALS={
 car:['Look both ways before crossing the campaign trail!','A taxi always wins the popular vote!','You cannot run for office if you cannot run from taxis!'],
 sport:['Fast cars make short campaigns!','The race for mayor is not a drag race!','If you can hear it coming, the polls have already closed!'],
 truck:['Ice-cream trucks never stop for elections!','That is what we call a landslide!','Everyone gets a scoop on election day!'],
 phase:['Transparency in government has its limits!','A ghost vote still counts. A ghost frog does not!','Being see-through is great for politics, terrible for traffic!'],
 light:['Politics is a contact sport!','A thousand little slaps make one big campaign!','Shake hands, kiss babies, slap rivals!'],
 heavy:['Heads will roll on election day!','Every vote counts. Every head, apparently not!','A swing voter swung a little too hard!'],
 throw:['Throw your hat in the ring, not your friends!','The opposition has been removed. Physically!','Nothing says democracy like a good toss!'],
 oob:['Never leave the campaign trail!','Out of bounds means out of office!','The edge of town is no place for a candidate!'],
 part:["One critter's trash is another critter's campaign!",'Do not litter. Throw it at someone instead!','Reduce, reuse, re-fling!'],
 none:['A clean election! How boring!','Nobody got hurt! Suspiciously peaceful polls!','Everyone made it home! Somebody demand a recount!']};
let roundDeaths={},roundEndAt=0;
function pickMoral(){let best='none',n=0;for(let [k,v] of Object.entries(roundDeaths))if(v>n){n=v;best=k}let pool=MORALS[best]||MORALS.none;return pool[Math.floor(Math.random()*pool.length)]}
function deathComic(scene,p,style){let [word,tag]=DEATH_COMIC[style]||['OOPS!',''];if(style==='heavy'&&p.deathVariant==='eye')tag='LOST AN EYE';scene.fx.push({kind:'comic',tier:'death',x:p.x,y:p.y-p.r*2.4,word,tag,fill:COMIC_FILL,ink:COMIC_WORD,seed:Math.random()*99,tilt:rand(-.16,.08),bounds:p.bounds,t:0,life:1.2})}
// Comic burst (X38.08): a spiky star with an offset shadow, halftone dots and speed ticks, a tilted chunky word with a
// drop shadow and, for deaths, a cause tag underneath. Drawn at the origin of x in its own pixel units; R is the burst's
// half-height and k (0–1) its age, driving the pop-in, the wobble, the drift up and the fade. o: {word, tag, fill, ink
// (the word's colour), seed, tilt}. The menus reuse it.
// X39.03: the burst's art never changes over its life, so comicArt draws it once into a sprite at the current pixel
// scale (with headroom for the pop's overshoot) and drawComic stamps it with the pop, wobble, drift and fade.
function drawComic(x,o,R,k){let pop=k<.1?.25+k/.1*.95:k<.2?1.2-(k-.1)/.1*.2:1,wob=Math.sin(k*26)*(1-k)*.06,fade=k>.75?1-(k-.75)/.25:1,s=comicSprite(x,o,R);
 x.save();x.globalAlpha*=fade;x.translate(0,-k*R*.3);x.rotate((o.tilt||0)*.4+wob);x.scale(pop,pop);x.drawImage(s.c,-s.hw,-s.top,s.w,s.h);x.restore()}
const comicSprites=new Map();
function comicSprite(x,o,R){let m=x.getTransform(),ps=Math.max(.05,Math.round(Math.hypot(m.a,m.b)*120)/100),key=[is3D()?'htf':'',o.word,o.tag||'',o.fill,o.ink,o.seed||0,o.tilt||0,R,ps].join('|'),s=comicSprites.get(key);if(s)return s;
 if(comicSprites.size>=48)comicSprites.clear();let hw=R*1.9,top=R*1.6,bot=R*1.6;
 if(o.tag){let ts=Math.max(R*.24,15);x.save();x.font=`900 ${ts}px system-ui,sans-serif`;hw=Math.max(hw,(x.measureText(o.tag).width+ts*1.2)/2+4);x.restore();bot=Math.max(bot,R*1.12+ts*1.55+4)}
 let c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(2*hw*ps));c.height=Math.max(1,Math.ceil((top+bot)*ps));let y=c.getContext('2d');y.setTransform(ps,0,0,ps,hw*ps,top*ps);(is3D()?comicArtHTF:comicArt)(y,o,R);
 s={c,hw,top,w:c.width/ps,h:c.height/ps};comicSprites.set(key,s);return s}
// X39.04: in 3D the burst is a chunky Happy Tree Friends cartoon cloud instead of the halftone comic star: puffy lobes
// with a thick ink outline and a drop shadow, a soft highlight, a few speed ticks and a fat outlined word.
function comicArtHTF(x,o,R){let rnd=i=>{let v=Math.sin((o.seed||0)*12.9898+i*78.233)*43758.5453;return v-Math.floor(v)},ink=PAL.ink,lobes=[];
 for(let i=0;i<9;i++){let a=i/9*TAU+rnd(i)*.3;lobes.push([Math.cos(a)*R*1.18,Math.sin(a)*R*.8,R*(.36+rnd(i+9)*.12)])}
 let cloud=()=>{x.beginPath();x.ellipse(0,0,R*1.25,R*.88,0,0,TAU);for(let [lx,ly,lr] of lobes){x.moveTo(lx+lr,ly);x.arc(lx,ly,lr,0,TAU)}};
 x.save();x.lineCap='round';x.lineJoin='round';x.strokeStyle=ink;x.lineWidth=R*.11;
 for(let i=0;i<5;i++){let a=-Math.PI*.92+i*Math.PI*.46+rnd(i+30)*.2,d0=R*1.5,d1=R*1.78;x.beginPath();x.moveTo(Math.cos(a)*d0,Math.sin(a)*d0*.78);x.lineTo(Math.cos(a)*d1,Math.sin(a)*d1*.78);x.stroke()}
 x.save();x.translate(R*.08,R*.12);cloud();x.fillStyle=ink;x.fill();x.restore();
 cloud();x.lineWidth=R*.17;x.stroke();cloud();x.fillStyle=o.fill;x.fill();
 x.save();cloud();x.clip();x.fillStyle='rgba(255,255,255,.6)';x.beginPath();x.ellipse(-R*.5,-R*.48,R*.5,R*.2,-.3,0,TAU);x.fill();x.restore();
 let fs=R*.7;x.font=`900 ${fs}px "Arial Black","Segoe UI Black",system-ui,sans-serif`;let w=x.measureText(o.word).width,max=R*2.05;if(w>max)fs*=max/w;x.font=`900 ${fs}px "Arial Black","Segoe UI Black",system-ui,sans-serif`;
 x.save();x.rotate((o.tilt||0)-.06);x.textAlign='center';x.textBaseline='middle';x.fillStyle=ink;x.fillText(o.word,fs*.08,fs*.12);x.lineWidth=fs*.24;x.strokeText(o.word,0,0);x.fillStyle=o.ink;x.fillText(o.word,0,0);x.restore();
 if(o.tag){let ts=Math.max(R*.24,15);x.font=`900 ${ts}px system-ui,sans-serif`;let tw=x.measureText(o.tag).width+ts*1.2,ty=R*1.12;x.fillStyle=ink;x.beginPath();x.roundRect(-tw/2,ty,tw,ts*1.55,ts*.5);x.fill();x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';x.fillText(o.tag,0,ty+ts*.82)}
 x.restore()}
function comicArt(x,o,R){let rnd=i=>{let v=Math.sin((o.seed||0)*12.9898+i*78.233)*43758.5453;return v-Math.floor(v)},n=12,pts=[];x.save();
 for(let i=0;i<n*2;i++){let a=i/(n*2)*TAU-Math.PI/2,rr=i%2?.6+rnd(i)*.12:1+rnd(i)*.18;pts.push([Math.cos(a)*rr*R*1.3,Math.sin(a)*rr*R*.95])}
 let star=()=>{x.beginPath();pts.forEach(([px,py],i)=>i?x.lineTo(px,py):x.moveTo(px,py));x.closePath()},ink=PAL.ink;
 x.lineCap='round';x.strokeStyle=ink;x.lineWidth=R*.06;for(let i=0;i<6;i++){let a=-Math.PI*.95+i*Math.PI*.38+rnd(i+40)*.3,d0=R*1.42,d1=R*(1.62+rnd(i+50)*.2);x.beginPath();x.moveTo(Math.cos(a)*d0,Math.sin(a)*d0*.8);x.lineTo(Math.cos(a)*d1,Math.sin(a)*d1*.8);x.stroke()}
 x.save();x.translate(R*.07,R*.09);star();x.fillStyle=ink;x.fill();x.restore();
 star();x.fillStyle=o.fill;x.fill();x.save();x.clip();x.fillStyle='rgba(255,255,255,.28)';let g=R*.17;for(let yy=-R;yy<R;yy+=g)for(let xx=-R*1.4;xx<R*1.4;xx+=g){let off=(Math.round(yy/g)%2)*g/2,d=(xx+yy+R*2)/(R*4);x.beginPath();x.arc(xx+off,yy,g*.12+g*.22*d,0,TAU);x.fill()}x.restore();
 star();x.lineJoin='round';x.lineWidth=R*.08;x.stroke();
 let fs=R*.62;x.font=`900 ${fs}px "Arial Black","Segoe UI Black",system-ui,sans-serif`;let w=x.measureText(o.word).width,max=R*2.1;if(w>max){fs*=max/w}x.font=`900 ${fs}px "Arial Black","Segoe UI Black",system-ui,sans-serif`;
 x.save();x.rotate((o.tilt||0)-.06);x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.fillStyle=ink;x.fillText(o.word,fs*.07,fs*.1);x.lineWidth=fs*.2;x.strokeStyle=ink;x.strokeText(o.word,0,0);x.fillStyle=o.ink;x.fillText(o.word,0,0);x.restore();
 if(o.tag){let ts=Math.max(R*.24,15);x.font=`900 ${ts}px system-ui,sans-serif`;let tw=x.measureText(o.tag).width+ts*1.2,ty=R*1.12;x.fillStyle=ink;x.beginPath();x.roundRect(-tw/2,ty,tw,ts*1.55,ts*.5);x.fill();x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';x.fillText(o.tag,0,ty+ts*.82)}
 x.restore()}
// The iris: everything outside a circle on the winner goes dark, closing to nothing as the results open.
function drawIris(x=ctx,R={x0:0,y0:0,x1:W,y1:H}){if(phase!=='roundEnd'||!settings.irisOut||!roundWinner||flow)return;let el=(performance.now()-roundEndAt)/1000,k=clamp((el-(ROUND_END_BEAT-IRIS_TIME))/IRIS_TIME,0,1);if(k<=0)return;
 let w=roundWinner,c=w.alive?w:spawns[w.baseSlot],E=extRegion(),rad=Math.max(Math.hypot(W,H),Math.hypot(E.x1-E.x0,E.y1-E.y0))*(1-k)**2;x.save();x.beginPath();x.rect(R.x0,R.y0,R.x1-R.x0,R.y1-R.y0);x.arc(c.x,c.y,Math.max(0,rad),0,TAU,true);x.fillStyle='#140c1c';x.fill();if(rad>4){x.beginPath();x.arc(c.x,c.y,rad,0,TAU);x.lineWidth=6;x.strokeStyle=w.color;x.stroke()}x.restore()}
// X38.07 audio. Squeaky gibberish voice blips pitched per species (voiceBlips), squelches and crunches on every death,
// and a soft happy guitar loop (music, musicVolume): a plucked nylon-string strum (Karplus–Strong buffers) in a
// down-down-up-up-down-up pattern over C–F–G–C–Am–F–G–C, a thumb bass on beats 1 and 3, a faint shaker for drive and a
// little run into the top, at MUSIC_BPM. It plays in matches and, at half volume, on the main menu and character
// select. Every death dips it (musicDuck: 0 none, 1 a full cut) and muffles it through a low-pass filter: down over
// DIP_DOWN, held for DIP_HOLD, back over DIP_BACK; deaths close together extend the hold. Everything is synthesised.
const VOICE_PITCH={rat:980,cat:780,frog:430,penguin:640},DIP_DOWN=.15,DIP_HOLD=.35,DIP_BACK=.8,MUSIC_BPM=116;
