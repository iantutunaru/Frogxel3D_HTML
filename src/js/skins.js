// ---------- Skins ----------
// Each critter part's markings are designed in its own texture space and placed where the retired 2D avatar drew them: belly,
// muzzle, cheeks, stripes, whisker dots, spots, the penguin's mask, the mouths and the injuries. A texture holds one
// role per channel as a signed distance (.5 on the edge), so the shader keeps edges crisp at any size. A mark is centred
// on the part's surface and drawn in avatar units (y down) through a projection about its own centre (gnomonic on
// curved parts, orthographic on flat ears), so it keeps its shape on the curve. Built on first use as pixels shared by
// both contexts, and uploaded once per context.
const SDF={
 ell:(cx,cy,rx,ry,a=0)=>{let c=Math.cos(a),s=Math.sin(a),m=Math.min(rx,ry);return(x,y)=>{let dx=x-cx,dy=y-cy;return(Math.hypot((dx*c+dy*s)/rx,(-dx*s+dy*c)/ry)-1)*m}},
 ring:(cx,cy,rx,ry,w)=>{let e=SDF.ell(cx,cy,rx,ry);return(x,y)=>Math.abs(e(x,y))-w/2},
 line:(pts,w)=>(x,y)=>{let d=1e9;for(let i=1;i<pts.length;i++)d=Math.min(d,segmentDistance(x,y,pts[i-1][0],pts[i-1][1],pts[i][0],pts[i][1]));return d-w/2},
 poly:pts=>(x,y)=>{let d=1e9,inside=false;for(let i=0,j=pts.length-1;i<pts.length;j=i++){let [ax,ay]=pts[j],[bx,by]=pts[i];d=Math.min(d,segmentDistance(x,y,ax,ay,bx,by));if((ay>y)!==(by>y)&&x<(bx-ax)*(y-ay)/(by-ay)+ax)inside=!inside}return inside?-d:d},
 union:(...f)=>(x,y)=>Math.min(...f.map(g=>g(x,y)))};
function qcurve(a,c,b,n=8){let o=[];for(let i=0;i<=n;i++){let t=i/n,u=1-t;o.push([u*u*a[0]+2*u*t*c[0]+t*t*b[0],u*u*a[1]+2*u*t*c[1]+t*t*b[1]])}return o}
const SKIN_SPREAD=3,skinData=new Map();
// A point of the 2D front (or back) view of a part drawn as the ellipse H = [cx, cy, rx, ry] to its unit-sphere direction:
// +x forward; the 2D view's right is the figure's -z from the front and +z from behind.
function skinFront(x,y,H,back){let a=(x-H[0])/H[2],b=-(y-H[1])/H[3],l=a*a+b*b;if(l>.95){let s=Math.sqrt(.95/l);a*=s;b*=s;l=.95}let f=Math.sqrt(1-l);return back?[-f,b,a]:[f,b,-a]}
function sphDir(u,v){let ph=(u-.5)*TAU,th=v*Math.PI,s=Math.sin(th);return[s*Math.cos(ph),Math.cos(th),s*Math.sin(ph)]}
// A mark on a sphere part: channel, centre direction, the avatar coordinates of its centre, avatar units per unit radius
// (sx, sy), its reach r in avatar units and its signed distance f in avatar units.
function sphMark(ch,c,ox,oy,sx,sy,r,f,ortho){c=nrm3(c);let e1=Math.abs(c[1])>.98?[0,0,-1]:nrm3(cross3([0,1,0],c)),e2=cross3(c,e1);return{ch,c,ox,oy,sx,sy,r,f,ortho,e1,e2}}
function rasterSphere(w,h,marks){let d=new Uint8Array(w*h*4);
 for(let m of marks){let sp=Math.PI/h*(m.sx+m.sy)/2*SKIN_SPREAD,al=Math.min(Math.PI,Math.atan((m.r+sp*2)/Math.min(m.sx,m.sy))*(m.ortho?1.8:1.15)+3/h*Math.PI),th0=Math.acos(clamp(m.c[1],-1,1)),ph0=Math.atan2(m.c[2],m.c[0]),
   j0=Math.max(0,Math.floor((th0-al)/Math.PI*h)),j1=Math.min(h-1,Math.ceil((th0+al)/Math.PI*h)),polar=th0-al<.1||th0+al>Math.PI-.1,dph=polar?Math.PI:Math.min(Math.PI,al/Math.max(.1,Math.min(Math.sin(th0-al),Math.sin(th0+al)))),
   i0=Math.floor(((ph0-dph)/TAU+.5)*w),i1=Math.ceil(((ph0+dph)/TAU+.5)*w);if(i1-i0>=w){i0=0;i1=w-1}
  for(let j=j0;j<=j1;j++)for(let ii=i0;ii<=i1;ii++){let i=(ii%w+w)%w,q=sphDir((i+.5)/w,(j+.5)/h),k=dot3(q,m.c);if(k<(m.ortho?0:.12))continue;let a=dot3(q,m.e1),b=dot3(q,m.e2);if(!m.ortho){a/=k;b/=k}
   let v=.5-m.f(m.ox+a*m.sx,m.oy-b*m.sy)/sp;if(v<=0)continue;let o=(j*w+i)*4+m.ch,val=Math.min(255,Math.round(v*255));if(val>d[o])d[o]=val}}
 return{w,h,d}}
// Marks on a part given by its own map from a texel to avatar coordinates (null off the painted side); upt is avatar
// units per texel.
function rasterUV(w,h,map,upt,marks){let d=new Uint8Array(w*h*4),sp=upt*SKIN_SPREAD;for(let j=0;j<h;j++)for(let i=0;i<w;i++){let q=map((i+.5)/w,(j+.5)/h);
 if(!q)continue;for(let m of marks){let v=.5-m.f(q[0],q[1])/sp;if(v<=0)continue;let o=(j*w+i)*4+m.ch,val=Math.min(255,Math.round(v*255));if(val>d[o])d[o]=val}}
 return{w,h,d}}
function skinMerge(a,b){let d=a.d.slice();for(let i=0;i<d.length;i++)if(b.d[i]>d[i])d[i]=b.d[i];return{w:a.w,h:a.h,d}}
// The 2D torso ellipses ([cx, cy, rx, ry]) and belly channel, as the retired 2D avatar drew them.
const TORSO2={rat:[0,-.55,.56,.52,0],cat:[0,-.55,.56,.52,0],frog:[0,-.55,.62,.5,0],penguin:[0,-.6,.62,.58,3]};
// A jagged bite (the torn ear) centred on (x, y): radius alternating r and r/2 over the upper half.
function biteShape(x,y,r){let p=[];for(let i=0;i<=7;i++){let a=Math.PI*(1.05+i/7*.9),rr=i%2?r/2:r;p.push([x+Math.cos(a)*rr,y+Math.sin(a)*rr*.8])}return p}
function zigzag(x,y,s){return[[-.1,-.04],[-.04,.06],[0,-.05],[.05,.05],[.1,-.03]].map(([a,b])=>[x+a*s,y+b*s])}
// Keys: hA:sp (head markings), hB:sp:face:tier:gore (mouth and injuries, merged from hM and hI), tA:sp and tB:sp:gore
// (torso), eA:sp and eB:sp:gore (ears, the torn one), bB:gore (the frog's torn eye bump), tail (the cat's rings), lid (a
// swollen eye) and band (the bandage).
function skinBuild(key){let [k,sp,a3,a4,a5]=key.split(':');
 if(k==='hB')return skinMerge(skinGet(`hM:${sp}:${a3}`),skinGet(`hI:${sp}:${a4}:${a5}`));
 if(k==='hA'||k==='hM'||k==='hI'){let H=AV_FACE[sp].head,fc=AV_FACE[sp],M=[],mk=(ch,x,y,r,f,back)=>M.push(sphMark(ch,skinFront(x,y,H,back),x,y,H[2],H[3],r,f));
  if(k==='hA'){
   if(sp==='rat')mk(0,0,-1.36,.4,SDF.ell(0,-1.36,.34,.22));
   else if(sp==='cat'){mk(3,0,-1.24,.22,SDF.ell(0,-1.24,.17,.13));for(let m of [-1,1]){mk(3,m*.13,-1.36,.26,SDF.ell(m*.13,-1.36,.21,.15));for(let [dx,dy] of [[.38,-1.42],[.46,-1.36],[.38,-1.3]])mk(1,m*dx,dy,.04,SDF.ell(m*dx,dy,.024,.024))}
    for(let back of [false,true])for(let [p,w] of [[[[0,-2.22],[0,-2.06]],.06],[[[-.15,-2.2],[-.12,-2.08]],.05],[[[.15,-2.2],[.12,-2.08]],.05]])mk(1,(p[0][0]+p[1][0])/2,-2.14,.14,SDF.line(p,w),back);
    for(let m of [-1,1])mk(1,m*.31,-1.635,.16,SDF.line([[m*.42,-1.65],[m*.2,-1.62]],.07),true)}
   else if(sp==='frog'){mk(0,0,-1.04,.48,SDF.ell(0,-1.04,.44,.16));for(let m of [-1,1]){mk(1,m*.1,-1.55,.05,SDF.ell(m*.1,-1.55,.03,.022));mk(2,m*.6,-1.36,.14,
    SDF.ell(m*.6,-1.36,.11,.07))}for(let [x,y,rx,ry] of [[-.25,-1.5,.12,.1],[.3,-1.35,.1,.08],[.05,-1.75,.1,.08]])mk(1,x,y,rx+.03,SDF.ell(x,y,rx,ry),true)}
   else{let f=SDF.union(SDF.ell(-.24,-1.34,.3,.15),SDF.ell(.24,-1.34,.3,.15),SDF.ell(0,-1.24,.34,.2));mk(3,0,-1.3,.6,f);for(let m of [-1,1])mk(2,m*.5,-1.36,.12,SDF.ell(m*.5,-1.36,.1,.06))}}
  else if(k==='hM'){let face=a3,[mx,my]=fc.mouth;
   if(face==='n'){let L={rat:[[[-.13,-1.3],[0,-1.25],[.13,-1.3]],.035],cat:[[[-.15,-1.32],[-.07,-1.29],[0,-1.34],[.07,-1.29],[.15,-1.32]],.03],frog:[[[-.5,-1.38],[-.25,-1.2],[0,-1.16],[.25,-1.2],[.5,-1.38]],.045]}[sp];if(L)mk(0,0,-1.27,sp==='frog'?.56:.2,SDF.line(...L))}
   else if(face==='tongue'){let ox=sp==='frog'?.2:.11;mk(3,mx,my,ox+.04,SDF.ell(mx,my,ox,.08));mk(0,mx,my,ox+.06,SDF.ring(mx,my,ox,.08,.03))}
   else if(face==='horror'){mk(3,mx,my+.02,.15,SDF.ell(mx,my+.02,.09,.13));mk(0,mx,my+.02,.17,SDF.ring(mx,my+.02,.09,.13,.035))}
   else if(face==='strain'){for(let m of [-1,1])mk(3,mx+m*.34,my-.1,.17,SDF.ell(mx+m*.34,my-.1,.15,.12));mk(0,mx,my,.14,SDF.line([...qcurve([mx-.1,my],[mx-.05,my-.04],[mx,my]),...qcurve([mx,my],[mx+.05,my+.04],[mx+.1,my]).slice(1)],.04))}
   else if(face==='annoyed')mk(0,mx,my,.16,SDF.line([[mx-.13,my+.02],[mx+.13,my-.01]],.045));
   else if(face==='dead')mk(0,mx,my,.17,SDF.line([[mx-.14,my],[mx+.14,my]],.04));
   // Smug: a one-sided grin, its right corner hitched up, with a tooth (the fill, white for this face) under it; the
   // mouse and cat show their own teeth instead, and the toad's grin is as wide as its mouth.
   else if(face==='smug'){let w=sp==='frog'?.38:.14,c=qcurve([mx-w,my-.01],[mx+w*.1,my+.07],[mx+w,my-.1]);if(sp==='frog')mk(3,mx+w*.62,my+.04,.08,
    SDF.ell(mx+w*.62,my+.035,.045,.05));mk(0,mx,my-.02,w+.08,SDF.line(c,sp==='frog'?.045:.035));mk(0,mx+w,my-.1,.06,SDF.line([[mx+w-.02,my-.13],[mx+w+.03,
    my-.08]],.03))}}
  else{let tier=+a3,full=a4==='1',[nx,ny]=fc.nose,[ex,ey]=fc.ear,pen=sp==='penguin';if(pen)ny=-1.22;
   if(tier&&full){mk(1,nx,ny+.05,.07,SDF.ell(nx,ny+.05,.05,.04));for(let [dx,l] of [[-.02,.22],[.04,.14]])mk(1,nx+dx,ny+.05+l/2,l/2+.05,SDF.line([[nx+dx,ny+.05],[nx+dx,ny+.05+l]],.05))}
   if(tier>=2){
    if(full&&!pen)mk(1,ex-.12,ey+.29,.27,SDF.line([[ex-.12,ey+.08],[ex-.12,ey+.5]],.05));
    if(pen){if(full){let b=biteShape(ex,ey+.04,.2),f=SDF.poly(b);mk(1,ex,ey-.04,.24,f);mk(0,ex,ey-.04,.24,(x,y)=>Math.abs(f(x,y))-.0125);mk(1,ex-.12,ey+.29,.27,SDF.line([[ex-.12,ey+.08],[ex-.12,ey+.5]],.05))}else mk(0,ex,ey,.14,SDF.line(zigzag(ex,ey,1),.04))}}}
  return rasterSphere(512,256,M)}
 if(k==='pA'){let c=sp==='cat',M=[];if(c)M.push(sphMark(2,[1,0,0],0,0,1,1,.5,SDF.ell(0,.18,.36,.28)));for(let [x,y] of c?[[-.34,-.3],[0,-.44],[.34,-.3]]:[[-.36,-.36],[0,-.5],[.36,-.36]])M.push(sphMark(c?2:0,[1,0,0],0,0,1,1,.22,SDF.ell(x,y,c?.12:.14,c?.11:.14)));return rasterSphere(128,64,M)}
 if(k==='tA'||k==='tB'){let T=TORSO2[sp],M=[],mk=(ch,x,y,r,f,back)=>M.push(sphMark(ch,skinFront(x,y,T,back),x,y,T[2],T[3],r,f));
  if(k==='tA'){mk(sp==='cat'?3:T[4],0,T[1]+.05,.45,SDF.ell(0,T[1]+.05,T[2]*.64,T[3]*.72));if(sp==='cat')for(let y of [-.9,-.68,-.46])mk(1,0,y,.34,
   SDF.line([[-.3,y+.03],[0,y-.02],[.3,y+.03]],.07),true);if(sp==='frog')for(let [x,y,r] of [[-.3,-.85,.09],[.05,-.7,.07],[.28,-.9,.06],[-.1,-.4,.08],[.3,-.5,
   .07]])mk(1,x,y,r+.03,SDF.ell(x,y,r,r*.8),true);if(sp==='frog')for(let [x,y,rx,ry] of [[-.2,-.6,.1,.08],[.25,-.45,.08,.06]])mk(1,x,y,rx+.03,SDF.ell(x,y,rx,
   ry),true)}
  else{let full=a3==='1',w=full?.035:.045;for(let [sx,sy,a] of [[.3,-.85,.5],[-.32,-.55,-.4],[.1,-1.0,.2]]){let c=Math.cos(a),s=Math.sin(a),R=(x,y)=>[sx+x*c-y*s,sy+x*s+y*c];mk(full?1:0,sx,sy,.14,SDF.union(SDF.line([R(-.09,0),R(.09,0)],w),SDF.line([R(-.06,.05),R(.07,.05)],w)))}}
  return rasterSphere(256,128,M)}
 // Ears in their own units (the ear's radius is 1): the rat's a flat disc, the cat's a cone seen from the front.
 if(k==='eA'||k==='eB'){let cat=sp==='cat',full=a3==='1',marks=[];
  if(k==='eA')marks.push({ch:2,f:cat?SDF.poly([[-.56,.44],[.56,.44],[0,-.3]]):SDF.ell(0,0,.58,.6)});
  else{let y=cat?.02:-.12,r=cat?.4:.56,b=biteShape(0,y,r),f=SDF.poly(b);if(full)marks.push({ch:1,f},{ch:0,f:(x,yy)=>Math.abs(f(x,yy))-.035});else marks.push({ch:0,f:SDF.line(zigzag(0,y-.1,2.6),.11)})}
  if(cat)return rasterUV(256,64,(u,v)=>{let ph=(u-.5)*TAU;return Math.cos(ph)<0?null:[-Math.sin(ph)*(1-v),.5-v]},1/64,marks);
  return rasterSphere(128,64,marks.map(m=>sphMark(m.ch,[1,0,0],0,0,1,1,1.1,m.f,true)))}
 if(k==='bB'){let full=sp==='1',b=biteShape(0,0,.2),f=SDF.poly(b),c=[.4,.92,0];return rasterSphere(128,64,full?[sphMark(1,c,0,0,.3,.3,.24,f),sphMark(0,c,0,0,.3,.3,.24,(x,y)=>Math.abs(f(x,y))-.0125)]:[sphMark(0,c,0,0,.3,.3,.14,SDF.line(zigzag(0,0,1),.04))])}
 if(k==='tail')return rasterUV(128,32,u=>[u,0],1/128,[.5,.66,.82].map(c=>({ch:1,f:x=>Math.abs(x-c)-.035})));
 if(k==='lid')return rasterSphere(128,64,[sphMark(1,[1,0,0],0,0,.2,.2,.2,SDF.line(qcurve([-.15,.02],[0,.12],[.15,.02]),.04)),sphMark(0,[1,0,0],-.06,-.11,.2,.2,.08,SDF.ell(-.06,-.11,.07,.036,-.3))]);
 if(k==='band'){let rb=.75;return rasterUV(256,32,(u,v)=>[-(u-.5)*TAU*rb,(.5-v)*.22],TAU*rb/256,[{ch:1,f:SDF.ell(.28,0,.12,.07,.3)},{ch:0,f:SDF.line([[-.42,-.11],[-.32,.11]],.025)},{ch:0,f:SDF.line([[.1,-.11],[.2,.11]],.025)}])}
 return{w:1,h:1,d:new Uint8Array(4)}}
// Builds are timed; a top-level build during match play (not the prewarm) counts in the results JSON.
let skinDepth=0,skinWarming=false;
function skinGet(key){let s=skinData.get(key);if(!s){let t0=performance.now();skinDepth++;try{s=skinBuild(key)}finally{skinDepth--}skinData.set(key,s);if(!skinDepth&&!skinWarming&&perf3dLive()){let m=perfMatch.v3;m.skinN++;m.skinMs+=performance.now()-t0}}return s}
// Every skin a match can show for the species in play (each face at every injury tier, at the current gore level, and
// the ears, torso, tail, lid and bandage) is built in idle slices from the match start, so none is built in the middle
// of play.
function skinPrewarm(){let g=goreFull()?1:0,keys=['tail','lid','band',`bB:${g}`];for(let sp of new Set(players.map(p=>p.sp))){keys.push('hA:'+sp,'tA:'+sp,
 `tB:${sp}:${g}`);if(sp==='rat'||sp==='cat')keys.push('eA:'+sp,`eB:${sp}:${g}`);for(let f of ['n','horror','annoyed','strain','dead','smug'])for(let tier=0;
 tier<4;tier++)keys.push(`hB:${sp}:${f}:${tier}:${g}`)}
 keys=keys.filter(k=>!skinData.has(k));let step=()=>{let t0=performance.now();skinWarming=true;try{while(keys.length&&performance.now()-t0<6)skinGet(keys.shift())}finally{skinWarming=false}if(keys.length)setTimeout(step,20)};if(keys.length)setTimeout(step,0)}
// Builds the always-seen skins' pixels in idle time after load, so a match's first frames don't pay for them.
function skinWarm(){let keys=['tail','eA:rat','eA:cat'];for(let sp of AV_SPECIES)keys.push('hA:'+sp,'tA:'+sp,`hB:${sp}:n:0:0`,`hB:${sp}:n:0:1`);let step=()=>{
 let t0=performance.now();while(keys.length&&performance.now()-t0<8)skinGet(keys.shift());if(keys.length)setTimeout(step,30)};setTimeout(step,300)}
// The texture for a key on the current context (none: the blank one), the least recently used dropped past 128.
function skinTex(key){if(!key)return R3.blank;let t=R3.skin.get(key);if(t){R3.skin.delete(key);R3.skin.set(key,t);return t}let s=skinGet(key);
 t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,s.w,s.h,0,gl.RGBA,
 gl.UNSIGNED_BYTE,s.d);gl.generateMipmap(gl.TEXTURE_2D);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
 R3.skin.set(key,t);if(R3.skin.size>128){let [k0,t0]=R3.skin.entries().next().value;R3.skin.delete(k0);gl.deleteTexture(t0)}return t}
function skinOf(s){return{a:skinTex(s.a),b:skinTex(s.b),roles:s.roles}}
// Role colours (light, dark, pink, white, ink, red, purple, fill) for a part of a critter in body colour c: the torso's
// ink is a scuff and a torn ear's its edge; purple is the bruise (Full) or the black eye; fill is the horror mouth or
// the strain blush.
const crRoleCache=new Map();
function crRoles(color,kind,face,full){let key=color+kind+face+full,r=crRoleCache.get(key);if(r)return r;if(crRoleCache.size>600)crRoleCache.clear();let pl=crPal(color),b=pl.b;
 if(kind==='lid')r=[...mixc(rgb('#9b6bb5'),[1,1,1],.35),...rgb('#3e2450'),...new Array(18).fill(0)];
 else if(kind==='band')r=[...new Array(12).fill(0),...rgb('#b9ab93'),...mixc([1,.98,.94],rgb(GORE_RED),.7),0,0,0,0,0,0];
 else r=[...pl.l,...pl.d,...pl.p,...pl.w,...(kind==='torso'?mixc(b,pl.k,.55):kind==='ear'&&full?rgb(GORE_DARK):pl.k),...rgb(GORE_RED),...(full?mixc(b,[110/255,
  40/255,120/255],.8):mixc(b,[88/255,52/255,120/255],.85)),...(face==='strain'?mixc(b,rgb('#ff8caa'),.75):face==='smug'?[1,1,1]:rgb('#5a1020'))];
 r=new Float32Array(r);crRoleCache.set(key,r);return r}
// World outline width in world units (outlineWidth); 0 when outlines are off.
function INKW(){return settings.outlines?settings.outlineWidth:0}

