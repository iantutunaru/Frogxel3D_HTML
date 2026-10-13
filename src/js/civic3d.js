// ---------- X39.10 (C8) civic props ----------
// With the On-critter HUD the town carries what the cards and the clock block showed. Presentation only.
// - Campaign camps (X39.10 pass 6): each joined player's billboard stands in the screen corner where X39.09's card sat
//   (campRect, following the spawn corner). A wide face (CAMP_ASPECT) on a monopole that stands under its inner third,
//   turned CAMP_YAW in toward the arena's centre line and leaning back so the face sits nearly square to the camera
//   (campLean). Under the face: a terracotta slatted skirt, a catwalk whose railing carries bunting in the slot colour,
//   and (pass 9) a win lamp per round needed; ladder rungs run up the slate-teal pole. The face is a texture (campFaceCanvas) in a thin slate frame.
//   North camps rise on a thick metal pole from a concrete footing at the north plaza's outer flag spots (streetProps, role
//   'camp'; the pole as thick as the spot's collision), reaching outward, their
//   catwalk over the tallest critter's head and their top inside the window. South camps stand (pass 7) on a flat roof of
//   the south row in a steel base frame (X39.10 pass 11: the row runs on past the mouths; the side decks are gone).
//   A dead player's board greys, with WE ARE N% THERE! taped across it (BACK SOON! at 0%; X39.12 fix: the board stays
//   put and the vote % moves from the top row onto the tape); its lit lamps stay in colour.
// - The score (pass 9, replacing pass 6's score flags): each board shows its player's vote % in the face's top row,
//   beside the P tag (campPct3D), and its catwalk carries roundWins lamps, lit in the slot colour for each round won.
// - The hall clock faces the camera: the long hand turns once a minute and the short hand once in 12 minutes of round
//   time; with roundTimeLimit a wedge shows the time left, red for the last URGENT_TIME seconds and in overtime.
// - Rush lights (X39.10 pass 2): the crossings' traffic lights (street3D, under either HUD) show the wave phase. X39.10
//   pass 8: two pedestrian heads at the central crossing, green figure at rest; the tunnels' lane lamps are gone.
// The fixed parts are baked into one mesh per layout and roster (civicKey); boards, lamps, the vote % and hands move each frame.
const CAMP_SLOGANS=['VOTE {N}!','FOR MAYOR!','TRUST {N}','MOSTLY HONEST'],CAMP_FONT='"Arial Black","Segoe UI Black",system-ui,sans-serif',CAMP_PULSE=.45,
 CAMP_ASPECT=2.2,CAMP_PX=300,CAMP_YAW=.21,CAMP_SLATE='#5b6878',CAMP_FOOT='#cfc6b6',CAMP_FOOT_H=8,CAMP_SLAT='#9c4f35',CAMP_PAD=24,CAMP_LAMP=.052,LAMP_POP=.6,CAMP_DARK='#2f2a36';
let civic=null;const campFaces=new Map();
function campName(p){return(p.name.split(' ')[1]||p.name).toUpperCase()}
function campSlogan(p){return CAMP_SLOGANS[p.slogan??0].replace('{N}',campName(p))}
// The face leans back 15° short of the camera's pitch, so it reads nearly square to the view.
function campLean(){return clamp(settings.cameraPitch*Math.PI/180-.26,.2,1.1)}
// X39.09's card box in window pixels for a spawn corner (a stand-in gutter on windows too narrow for gutters).
function campRect(p){let west=p.baseSlot===0||p.baseSlot===3,north=p.baseSlot<2,w=tallW||clamp(innerWidth*.16,140,240),h=Math.min(w*1.36,innerHeight*.42),side=Math.max(0,(arenaLeft-w)/2);return{x0:west?side:innerWidth-side-w,y0:north?TALL_PAD:innerHeight-TALL_PAD-h,w,h,west}}
// The world point at height h under a window point (CSS pixels): Newton steps on the steady view.
function unprojectTo(sx,sy,h){let x=W/2,z=H/2;for(let i=0;i<24;i++){let p=project(x,h,z,true),px=project(x+1,h,z,true),pz=project(x,h,z+1,true),a=px.x-p.x,b=pz.x-p.x,c=px.y-p.y,d=pz.y-p.y,det=a*d-b*c;if(Math.abs(det)<1e-9)break;let ex=sx-p.x,ey=sy-p.y;x+=(d*ex-b*ey)/det;z+=(-c*ex+a*ey)/det}return[x,z]}
// A camp's parts in its frame (origin at the pole's foot, x along the face, outward s; z toward the camera), from the
// face's width bw and the catwalk's underside hb: the catwalk (cw thick, cd deep), the skirt (sk) and the face (fh tall,
// its foot fb at zf, leaning back by campLean), the pole (radius pr) under the face's inner third (the face's centre at c).
// South camps are real monopoles: the pole ends under the catwalk on a head plate and the face stands straight over it,
// so from the high camera the column shows below the board. North camps hang the face forward of the pole (hang), which
// rises behind it to the face's middle: hidden by the board, but the face sits lower on screen and so fits bigger.
function campDims(bw,hb,s,base,minPr=0,hang=false,off=1/6){let fh=bw/CAMP_ASPECT,lean=campLean(),pr=Math.max(minPr,clamp(bw*.022,5,12)),cw=clamp(fh*.05,3,8),cd=clamp(fh*.16,12,30),sk=fh*.16,rh=clamp(fh*.1,8,16),
  zf=hang?fh/2*Math.sin(lean)+pr+6:6,fb=hb+cw+sk;return{bw,fh,lean,pr,cw,cd,sk,rh,zf,fb,hb,base,hang,c:s*bw*off,top:fb+fh*Math.cos(lean),ztop:zf-fh*Math.sin(lean)}}
// The camp's window-pixel box: the face's corners, the catwalk's front and the pole's foot.
function campBox(fx,fy,fz,yaw,d){let yc=Math.cos(yaw),ys=Math.sin(yaw),a=1e9,b=-1e9,t=1e9,e=-1e9,hw=d.bw/2*1.04;
 for(let [x,y,z] of [[d.c-hw,d.fb,d.zf],[d.c+hw,d.fb,d.zf],[d.c-hw,d.top,d.ztop],[d.c+hw,d.top,d.ztop],[d.c-hw,d.hb,d.zf+d.cd],[d.c+hw,d.hb,d.zf+d.cd],[0,d.base,0]]){let q=project(fx+x*yc+z*ys,fy+y,fz-x*ys+z*yc,true);a=Math.min(a,q.x);b=Math.max(b,q.x);t=Math.min(t,q.y);e=Math.max(e,q.y)}return{a,b,t,d:e}}
// Plans a camp: its face is CAMP_PX wide at 1280×720 (scaling with the window), shrunk in steps until it fits.
// - North: the pole rises from the corner's camp column; the catwalk clears the tallest critter's head (flagLow) and the
//   pole is as tall as keeps the face's top 4 px inside the window. A face that can't fit even at that height shrinks.
// - South: the face is centred on the card box, its pole's visible length about half the face's height on screen,
//   standing on a flat roof of the south row (pass 7; X39.10 pass 11: the row runs on past the mouths, so never on a deck); it slides
//   inward to stay in the window and shrinks (to 55%) while it would still leave it.
// Bf is the camp's frame at the pole's foot.
function campPlan(p){let R=campRect(p),s=R.west?-1:1,yaw=-s*CAMP_YAW,yc=Math.cos(yaw),north=p.baseSlot<2,rr=rows3D(),tw=CAMP_PX*Math.min(innerWidth/1280,innerHeight/720),best=null,
  done=(fx,fy,fz,d,k)=>{best={p,west:R.west,s,k,...d,Bf:M4.ch(M4.t(fx,fy,fz),M4.ry(yaw))};let q=campBox(fx,fy,fz,yaw,d);return q.a>=6&&q.b<=innerWidth-6&&q.t>=4&&q.d<=innerHeight-2},
  widthAt=(fx,fy,fz,px,h)=>{let bw=px/(pxPerUnit(fx,fy+h,fz)||.5);for(let i=0;i<2;i++)bw=px/(pxPerUnit(fx+s*bw/6*yc,fy+h+bw/CAMP_ASPECT*.6,fz)||.5);return bw};
 if(north){let ob=obstacles.find(o=>o.kind==='flagpole'&&o.role==='camp'&&o.corner===p.baseSlot),fx=ob?ob.ax:(R.west?60:W-60),fz=ob?ob.ay:rr.yT+40,base=CAMP_FOOT_H,clear=flagLow(),mr=ob?ob.r:12;
  // At each size the board first reaches outward; where that would leave the window (narrow windows), it hangs inward
  // over the hall's end instead, the pole near its outer end, before shrinking further.
  for(let k=1,ok=false;k>=.299&&!ok;k-=.05)for(let h of [s,-s]){let bw=widthAt(fx,0,fz,tw*k,clear),D=hb=>campDims(bw,hb,h,base,mr,true,h===s?1/6:.4),top=hb=>campBox(fx,0,fz,yaw,D(hb)).t;
   if(top(clear)<4){done(fx,0,fz,D(clear),k);continue}
   let lo=clear,hi=clear+1200;for(let i=0;i<28;i++){let m=(lo+hi)/2;if(top(m)>=4)lo=m;else hi=m}
   if(done(fx,0,fz,D(Math.min(lo,flagPoleTop()+200)),k)){ok=true;break}}
  return best}
 let cxPx=R.x0+R.w/2,cyPx=R.y0+R.h/2;
 for(let k=1;k>=.549;k-=.05){let wPx=tw*k,fPx=wPx/CAMP_ASPECT,polePx=fPx*.5,feetY=cyPx+(fPx*1.25+polePx)/2,poleX=cxPx-s*wPx/6,
   plan=(fx,fy,fz)=>{let f0=project(fx,fy,fz,true).y,lo=0,hi=2000;for(let i=0;i<28;i++){let m=(lo+hi)/2;if(f0-project(fx,fy+m,fz,true).y<polePx)lo=m;else hi=m}return campDims(widthAt(fx,fy,fz,wPx,lo),lo,s,0)},
   [fx,fz]=unprojectTo(poleX,feetY,0),fy=0;fz=Math.max(fz,rr.yB+LOW_D*rr.u*.45);let d=plan(fx,fy,fz);d.base=SOUTH.flat*rr.u;d.roof=true;
  let ppu=pxPerUnit(fx,fy+d.fb,fz)||.5,q=campBox(fx,fy,fz,yaw,d);fx+=(cxPx-(q.a+q.b)/2)/ppu;q=campBox(fx,fy,fz,yaw,d);
  if(q.b>innerWidth-6)fx-=(q.b-innerWidth+6)/ppu;else if(q.a<6)fx+=(6-q.a)/ppu;
  if(done(fx,fy,fz,d,k))break}
 if(best?.roof)ridgeMount(best,yaw,rr);return best}
// X39.10 pass 7 fix: a south camp planned onto the south row moves its pole (only) one building sideways, to the ridge of
// the neighbour whose middle stays under the face (the one nearest the face's centre, within .4 of its width), and the
// board stays where it was; the planned building keeps its flat roof terrace (southRow3D). The pole keeps its depth and
// stands on a saddle over the ridge (campBake). With no such neighbour, or no room under the catwalk, it stays on the
// flat roof. c.flatX and c.poleX record both for the roofs.
function ridgeMount(c,yaw,r){let fx=c.Bf[12],fy=c.Bf[13],fz=c.Bf[14],cy=Math.cos(yaw),sy=Math.sin(yaw),mid=fx+c.c*cy+c.zf*sy,bs=southBuildings(r),i=bs.findIndex(b=>fx>=b.x&&fx<b.x+b.w),base=(SOUTH.eave+SOUTH.rise)*r.u+5;
 c.flatX=c.poleX=fx;if(i<0||base>c.hb-20)return;
 let h=[bs[i-1],bs[i+1]].filter(b=>b&&Math.abs(b.x+b.w/2-mid)<=.4*c.bw).sort((a,b)=>Math.abs(a.x+a.w/2-mid)-Math.abs(b.x+b.w/2-mid))[0];if(!h)return;
 let dx=h.x+h.w/2-fx;c.Bf=M4.ch(M4.t(fx+dx,fy,fz),M4.ry(yaw));c.c-=dx*cy;c.zf-=dx*sy;c.ztop-=dx*sy;c.poleX=fx+dx;c.roof=false;c.ridge=true;c.base=base}
// X39.10 pass 7: [planned x, pole x] for each south camp standing on the south row (not on a deck), for its flat roof
// terrace and its pole's house (southRow3D). Every corner is planned alike, whoever holds it, on the steady view so screen shake never moves them;
// kept until the window or the layout changes.
let spotMemo={k:'',v:[]};
function southFlatSpots(){if(!cam)return[];let k=JSON.stringify([cam.cw,cam.ch,cam.eye.map(Math.round),arenaLeft,tallW,W,H,MAIN_ROAD_HALF,PLAYER_R]);if(k===spotMemo.k)return spotMemo.v;
 let v=cam.vpLive;cam.vpLive=null;try{spotMemo={k,v:[2,3].map(i=>campPlan({baseSlot:i,empty:true,alive:true})).filter(c=>c?.flatX!=null).map(c=>[Math.round(c.flatX),Math.round(c.poleX)])}}finally{cam.vpLive=v}return spotMemo.v}
function civicKey(){return JSON.stringify([cam.cw,cam.ch,cam.eye.map(Math.round),arenaLeft,tallW,W,H,MAIN_ROAD_HALF,MEDIAN_HALF,INKW(),wavesOn(),settings.roundWins,players.map(p=>[p.slot,p.baseSlot,p.color]),obstacles.filter(o=>o.kind==='flagpole').map(o=>o.ax|0)])}
// The camp's fixed parts, baked in its frame: the pole (on a concrete footing),
// ladder rungs down to the footing, the catwalk on its beams, the slatted skirt, the railing with its bunting and three
// lamp housings. A north camp's footing is baked with the town (furniture3D). X39.10 pass 7: a south camp on the south
// row stands on its flat roof (c.roof, from c.base) in a slate steel base frame with a diagonal brace from each corner;
// pass 7 fix: moved onto a house's ridge (c.ridge), on an A-frame saddle: a platform over the ridge carrying the pole's
// foot, two legs down each slope to foot plates on the tiles, and a brace from each foot up to the pole.
function campBake(B,c){let at=(x,y,z,rot)=>rot?M4.ch(c.Bf,M4.t(x,y,z),rot):M4.mul(c.Bf,M4.t(x,y,z)),col=c.p.color,y0=c.base||10,ptop=c.hang?c.fb+c.fh*.5*Math.cos(c.lean):c.hb-9,cy=c.hb+c.cw,lamps=[];
 if(!c.base)B(SHAPE.cyl,at(0,5,0),[c.pr*2.3,10,c.pr*2.3],CAMP_FOOT,.6);
 if(c.ridge){let r=rows3D(),u=r.u,R=(SOUTH.eave+SOUTH.rise)*u,zr=r.yB+SOUTH.ridgeD*u,px=c.Bf[12],pz=c.Bf[14],w=.32*u,z0=Math.min(pz,zr)-.3*u,z1=Math.max(pz,zr)+.3*u,
   slopeY=z=>R-SOUTH.rise*u*Math.abs(z-zr)/(SOUTH.ridgeD*u),bar=(a,b,t)=>{let q=seg(a,b);B(SHAPE.box,q.m,[t,q.l,t],CAMP_SLATE,.3)};
  B(SHAPE.box,M4.t(px,R+3.5,(z0+z1)/2),[2*w+6,3,z1-z0],CAMP_SLATE,.4);
  for(let side of [-1,1]){let zf=zr+side*1.05*u,yF=slopeY(zf),ze=side<0?z0:z1;B(SHAPE.box,M4.t(px,yF+2.5,zf),[2*w+3,2,2],CAMP_SLATE,.3);
   for(let sx of [-1,1]){bar([px+sx*w,R+2,ze],[px+sx*w,yF+2,zf],2.2);B(SHAPE.box,M4.t(px+sx*w,yF+1,zf),[7,2,7],CAMP_SLATE,.3);bar([px+sx*w,yF+2,zf],[px+sx*c.pr*.7,R+.8*u,pz+side*c.pr*.7],1.6)}}}
 if(c.roof){let a=Math.max(c.pr*2.6,16),t=2.6;B(SHAPE.box,at(0,y0+1,0),[2*c.pr+5,2,2*c.pr+5],CAMP_SLATE,.4);
  for(let s of [-1,1]){B(SHAPE.box,at(0,y0+t/2,s*a),[2*a+t,t,t],CAMP_SLATE,.4);B(SHAPE.box,at(s*a,y0+t/2,0),[t,t,2*a],CAMP_SLATE,.4)}
  for(let [sx,sz] of [[-1,-1],[1,-1],[1,1],[-1,1]]){let q=seg([sx*a,y0+t,sz*a],[sx*c.pr*.7,y0+a*1.6,sz*c.pr*.7]);B(SHAPE.box,M4.mul(c.Bf,q.m),[1.8,q.l,1.8],CAMP_SLATE,.3)}}
 B(SHAPE.cyl,at(0,(y0+ptop)/2,0),[c.pr,ptop-y0,c.pr],HCOL.roof,.8);
 let lz=c.pr+2;for(let x of [-4,4])B(SHAPE.box,at(x,(y0+4+c.hb)/2,lz),[1.4,c.hb-y0-4,1.4],CAMP_SLATE,0);for(let y=y0+8;y<c.hb-4;y+=10)B(SHAPE.box,at(0,y,lz),[8,1.2,1.2],CAMP_SLATE,0);
 if(c.hang)B(SHAPE.box,at(0,c.hb-3,c.zf/2),[c.pr*1.4,6,c.zf+4],CAMP_SLATE,.5);else B(SHAPE.box,at(0,c.hb-7,c.zf/2),[c.pr*2.4,4,c.pr*2.4+c.zf],CAMP_SLATE,.5);B(SHAPE.box,at(c.c,c.hb-4,c.zf),[c.bw*.96,5,5],CAMP_SLATE,.4);
 B(SHAPE.box,at(c.c,c.hb+c.cw/2,c.zf+(c.cd-4)/2),[c.bw*1.04,c.cw,c.cd+4],CAMP_SLATE,.5);
 B(SHAPE.box,at(c.c,cy+c.sk/2,c.zf-3),[c.bw,c.sk,6],FLAG_BRICK,.6);let n=Math.max(8,Math.round(c.bw/22));for(let i=1;i<n;i++)B(SHAPE.box,at(c.c-c.bw/2+c.bw*i/n,cy+c.sk/2,c.zf+.3),[1.4,c.sk*.86,.6],CAMP_SLAT,0);
 let fz=c.zf+c.cd-1,np=8,L=c.bw*1.04;for(let i=0;i<=np;i++)B(SHAPE.box,at(c.c-L/2+L*i/np,cy+c.rh/2,fz),[1.4,c.rh,1.4],CAMP_SLATE,0);B(SHAPE.box,at(c.c,cy+c.rh,fz),[L,1.8,1.8],CAMP_SLATE,0);
 if(!c.p.empty)for(let i=0,m=np*3;i<m;i++){let x=c.c-L/2+L*(i+.5)/m,sag=Math.sin(((i%3)+.5)/3*Math.PI);B(SHAPE.box,at(x,cy+c.rh-3.5-sag*2.2,fz+1.2,M4.rz(Math.PI/4)),[4.2,4.2,.8],i%2?'#fff6e0':col,.3)}
 // X39.10 pass 9: a win lamp per round needed (roundWins), spread evenly along the rail: a stem, a slate housing and a
 // round lens leaned back toward the camera like the face, about CAMP_LAMP of the face's width across.
 let N=Math.max(1,settings.roundWins),lr=clamp(c.bw*CAMP_LAMP/2,3,14),yc=cy+c.rh+lr*1.25+2;c.lampR=lr;
 for(let i=0;i<N;i++){let x=c.c+L*.8*((i+.5)/N-.5),m=at(x,yc,fz,M4.rx(-c.lean));B(SHAPE.box,at(x,(cy+c.rh+yc)/2,fz),[1.8,yc-cy-c.rh,1.8],CAMP_SLATE,0);
  B(SHAPE.rbox,m,[2.5*lr,2.5*lr,lr*1.1],CAMP_SLATE,.4);lamps.push(m)}
 c.lamps=lamps}
function civicBuild(){let g=geo(),h=geo(),ow=INKW(),B=(sh,m,d,col,k=1)=>bake(g,h,sh,m,d,typeof col==='string'?rgb(col):col,ow*k),r=rows3D(),camps=[];
 // Every spawn corner gets a board: its player's, or (pass 6 fix) an empty one with the rent placeholder.
 for(let i=0;i<4;i++){let c=campPlan(players.find(q=>q.baseSlot===i)||{baseSlot:i,empty:true,alive:true});if(!c)continue;campBake(B,c);camps.push(c)}
 let hp=hallPlan(r),CR=hp.CR,Fc=hallClockFrame(hp);
 B(SHAPE.cyl,M4.mul(Fc,M4.t(0,-3,0)),[CR+7,6,CR+7],'#d99a2b',.8);B(SHAPE.cyl,Fc,[CR,4,CR],'#fffaf0',.6);
 for(let k=0;k<12;k++){let a=k/12*TAU,q=k%3?.84:.8;B(SHAPE.box,M4.ch(Fc,M4.t(Math.sin(a)*q*CR,2.6,-Math.cos(a)*q*CR),M4.ry(Math.PI-a)),[k%3?2.5:4,1.5,k%3?6:11],PAL.ink,0)}
 return{g,h,parts:{camps,clock:{Fc,CR}}}}
function ensureCivic(){let key=civicKey();if(civic&&civic.key===key&&civic.gl===R3)return civic;if(civic&&civic.gl===R3){freeMesh(civic.g);freeMesh(civic.h)}let b=civicBuild();civic={key,gl:R3,g:upload(b.g),h:b.h.i.length?upload(b.h):null,...b.parts};return civic}
function civicQuad(){return R3.civicQuad??=quadMesh(0,0,1,1,0,[0,0,1,1])}
function civic3D(list,t,dt){if(!cam)return;let C=ensureCivic();PM(list,C.g,C.h,IDENT,C.h?IDENT:null,WHITE4,{olv:true});
 for(let c of C.camps)campBoard3D(list,c,dt);clock3D(list,C.clock)}
// The board (its slate frame and face). X39.10 pass 15: the frame is a square-cornered box, bd wider than the face all
// round (pass 6's rounded frame cut its corners back past the face's). While its player is dead the frame greys over a
// third of a second; X39.12 fix: the board no longer tips (its far end sagged through the catwalk and pole).
function campBoard3D(list,c,dt){let p=c.p,dead=!p.alive,k=p.campDroop=clamp((p.campDroop||0)+(dead?dt:-dt)*3,0,1),e=k*k*(3-2*k),
  F=c.Bf,fr=mixc(rgb(CAMP_SLATE),[.62,.6,.64],.6*e),bd=clamp(c.fh*.035,3,7);
 let L=M4.ch(F,M4.t(c.c,c.fb,c.zf),M4.rx(-c.lean));P(list,SHAPE.box,M4.mul(L,M4.t(0,c.fh/2,-2.5)),[c.bw+2*bd,c.fh+2*bd,5],fr);
 let face=p.empty?null:campFace(p,dead,c.west);PM(list,civicQuad(),null,M4.ch(L,M4.t(-c.bw/2,c.fh,.6),M4.rx(Math.PI/2),M4.s(c.bw,1,c.fh)),null,WHITE4,{tex:p.empty?campEmptyFace(c.west):face.tex,cast:false});
 if(face&&!dead)campPct3D(list,c,L,p,face.pct,dead);campLamps3D(list,c,p)}
// X39.10 pass 9: the vote % in the face's top row (pct, in face texture pixels, measured by campFaceCanvas): a whole
// number rounded down (100 only for the round's winner), in the slot colour outlined in ink. It bumps (grows and
// whitens) at each FILL_MILESTONE and stays in colour, on its own cream patch, while the rest of a dead player's face
// greys. Drawn on its own texture, redrawn only when what it shows changes.
function campVote(p){return roundWinner===p?100:Math.floor(clamp(p.fill/Math.max(.01,settings.zoneFillTime),0,1)*100+1e-6)}
function campPct3D(list,c,L,p,r,dead){let Hc=Math.round(1024/CAMP_ASPECT),v=campVote(p),pulse=Math.round(clamp((p.campPulse||0)/CAMP_PULSE,0,1)*6)/6,
  key=[p.color,v,pulse,dead?1:0,r.al,r.w|0,r.h|0].join(),T=p.pctTex;
 if(!T||T.gl!==R3){T=p.pctTex={gl:R3,key:'',cv:document.createElement('canvas'),tex:null}}
 if(T.key!==key){let cv=T.cv;cv.width=Math.max(8,Math.round(r.w));cv.height=Math.max(8,Math.round(r.h));drawCampPct(cv.getContext('2d'),cv.width,cv.height,p.color,v,pulse,dead,r.al);
  if(T.tex)uploadTex(T.tex,cv,true);else T.tex=makeTex(cv,true);T.key=key}
 PM(list,civicQuad(),null,M4.ch(L,M4.t(-c.bw/2+c.bw*r.x/1024,c.fh-c.fh*r.y/Hc,.9),M4.rx(Math.PI/2),M4.s(c.bw*r.w/1024,1,c.fh*r.h/Hc)),null,WHITE4,{tex:T.tex,cast:false})}
// The % readout into a w×h box: its text fits 84% of the box at rest and grows to fill it with the milestone bump.
function drawCampPct(x,w,h,col,v,pulse,dead,al){x.fillStyle=dead?'#e5e5e5':'#fffaf0';x.fillRect(0,0,w,h);
 let s=`${v}%`,k=.84+.16*pulse;x.font=`900 100px ${CAMP_FONT}`;let fs=Math.min(h*k/.74,100*w*k/x.measureText(s).width);x.font=`900 ${fs}px ${CAMP_FONT}`;
 x.textAlign=al;x.textBaseline='alphabetic';x.lineJoin='round';let tx=al==='left'?w*(1-k)/2:w-w*(1-k)/2,ty=h/2+fs*.36;
 x.lineWidth=fs*.14;x.strokeStyle=PAL.ink;x.strokeText(s,tx,ty);x.fillStyle=hexMix(col,'#ffffff',.55*pulse);x.fillText(s,tx,ty)}
// X39.10 pass 9: the catwalk's win lamps: a dark lens until that round is won, then the slot colour with a soft halo,
// dead or alive; an empty corner's stay dark. The round's winner lights its new lamp with a white flash and sparks.
function campLamps3D(list,c,p){let col=rgb(p.empty?CAMP_DARK:p.color),dark=rgb(CAMP_DARK),lr=c.lampR||4,won=p.empty?0:p.roundWins,since=roundWinner===p?(performance.now()-roundEndAt)/1000:-1;
 c.lamps.forEach((m,i)=>{let on=i<won,fresh=on&&since>=0&&i===won-1,f=fresh?clamp(since/LAMP_POP,0,1):1,lens=M4.mul(m,M4.t(0,0,lr*.55+.4));
  P(list,SHAPE.sphere,lens,[lr,lr,lr*.45],on?mixc(col,[1,1,1],fresh?.8*(1-f):0):dark,{mode:on?1:0,cast:false,ow:0});
  if(on){let hr=lr*(1.6+(fresh?1.4*(1-f):0));P(list,SHAPE.sphere,M4.mul(m,M4.t(0,0,lr*.55+1)),[hr,hr,lr*.3],[...mixc(col,[1,1,1],.35),.35+(fresh?.4*(1-f):0)],{pass:'t',mode:1,cast:false,ow:0})}
  if(fresh&&since<1)for(let j=0;j<10;j++){let a=j/10*TAU,d=lr*(1.2+5*since),r=1.4*(1-since)+.4;P(list,SHAPE.ball,M4.mul(m,M4.t(Math.cos(a)*d,Math.sin(a)*d,lr)),[r,r,r],[...mixc(col,[1,1,1],.4),1-since],{pass:'t',mode:1,cast:false,ow:0})}})}
// Pass 6 fix: an empty corner's face (no player there this round): YOUR FACE HERE in ink beside a dashed critter head on
// a pale tint, and SPACE FOR RENT in slate; no slot colour, no bunting, its lamps off. One face per side.
function campEmptyFace(west){let key='empty:'+(west?1:0),f=campFaces.get(key);if(f&&f.gl===R3)return f.tex;let c=campEmptyCanvas(west);useGL(WG);f={gl:R3,tex:makeTex(c,true)};campFaces.set(key,f);return f.tex}
function campEmptyCanvas(west){let Wc=1024,Hc=Math.round(Wc/CAMP_ASPECT),c=document.createElement('canvas');c.width=Wc;c.height=Hc;let x=c.getContext('2d'),ink=PAL.ink,S=Hc/320,A=Math.round(Hc*.92),pad=24*S,F=s=>x.font=`900 ${s}px ${CAMP_FONT}`;
 x.fillStyle='#fffaf0';x.fillRect(0,0,Wc,Hc);let cx=(west?0:Wc-A)+A/2,hy=Hc*.5,hr=Hc*.27,er=Hc*.13,
  shapes=()=>[[cx,hy,hr],[cx-hr*.78,hy-hr*.82,er],[cx+hr*.78,hy-hr*.82,er]];
 x.save();x.beginPath();x.rect(west?0:Wc-A,0,A,Hc);x.clip();x.setLineDash([16*S,11*S]);x.lineWidth=10*S;x.strokeStyle=CAMP_SLATE;
 for(let [a,b,r] of shapes()){x.beginPath();x.arc(a,b,r,0,TAU);x.stroke()}x.beginPath();x.roundRect(cx-hr*1.25,hy+hr*.88,hr*2.5,Hc,hr*.6);x.stroke();
 x.setLineDash([]);x.fillStyle='#ece7dc';for(let [a,b,r] of shapes()){x.beginPath();x.arc(a,b,r,0,TAU);x.fill()}x.beginPath();x.roundRect(cx-hr*1.25,hy+hr*.88,hr*2.5,Hc,hr*.6);x.fill();
 x.fillStyle=CAMP_SLATE;F(hr*1.1);x.textAlign='center';x.textBaseline='middle';x.fillText('?',cx,hy+hr*.06);x.restore();
 let tx0=west?A+pad:pad,tx1=west?Wc-pad:Wc-A-pad,tw=tx1-tx0,ax=west?tx0:tx1;x.textAlign=west?'left':'right';x.textBaseline='alphabetic';
 F(100);let fs=Math.min(.24*Hc/.72,100*tw/x.measureText('YOUR FACE').width),fs2=Math.min(fs*.5,100*tw/x.measureText('SPACE FOR RENT').width),cap=fs*.72,cap2=fs2*.72,stack=cap*2+cap*.22+cap*.42+cap2,y0=(Hc-stack)/2;
 x.fillStyle=ink;F(fs);x.fillText('YOUR FACE',ax,y0+cap);x.fillText('HERE',ax,y0+2*cap+cap*.22);F(fs2);x.fillStyle=CAMP_SLATE;x.fillText('SPACE FOR RENT',ax,y0+stack);
 x.lineWidth=6*S;x.strokeStyle=CAMP_SLATE;x.strokeRect(3*S,3*S,Wc-6*S,Hc-6*S);return c}
// A species' bust frame in figure units, measured from its idle parts as crTopReal is: the top (ear tips, crest), the
// head's height from the neck joint and its half-width (everything above the neck).
const CAMP_HEAD=[.74,.42],campBustCache=new Map();
function campBustFrame(sp){let key=sp+':'+INKW(),v=campBustCache.get(key);if(v)return v;let top=crTopReal(sp),neck=CR_JOINT.head[1],hh=top-neck,half=0,R=SMALL_R;
 useGL(UG);let list=[],shapeOf=new Map(Object.keys(SHAPE).map(k=>[R3.meshes[k],SHAPE[k]]));critter3D(list,{sp,color:'#888888',x:0,z:0,yaw:0,R,t:Math.PI/2/2.6,pose:'idle',seed:0});
 for(let e of list){let sh=shapeOf.get(e.mesh);if(sh)for(let m of [e.m,e.mo])if(m)for(let i=0;i<sh.p.length;i+=3){let y=m[1]*sh.p[i]+m[5]*sh.p[i+1]+m[9]*sh.p[i+2]+m[13],z=m[2]*sh.p[i]+m[6]*sh.p[i+1]+m[10]*sh.p[i+2]+m[14];if(y>neck*R)half=Math.max(half,Math.abs(z)/R)}}
 R3.dynI=0;useGL(WG);v={top,neck,hh,half:half||1};campBustCache.set(key,v);return v}
function campFace(p,dead,west){let line=campSlogan(p),v=dead?campVote(p):0,key=[p.slot,p.sp,p.color,line,dead?'d'+v:0,west?1:0].join(),f=campFaces.get(key);if(f&&f.gl===R3)return f;
 let c=campFaceCanvas(p,line,dead,west,v);useGL(WG);f={gl:R3,tex:makeTex(c,true),pct:c.pct};campFaces.set(key,f);return f}
// The board's face (X39.10 pass 6): cream, with the critter's bust big at the outer end, cropped by the frame; the name
// huge in ink with the P tag pill (slot colour, white text) in the top corner away from the bust; one slogan line in the
// slot colour outlined in ink. Greyed with a tape across it while the player is dead (campTape). Pass 9: the top row is
// 1.5 pills tall and leaves the box beside the pill (c.pct, toward the bust) for the vote %, drawn over it each frame
// (campPct3D); the name and slogan are about 15% smaller.
function campFaceCanvas(p,line,dead,west,v=0){let Wc=1024,Hc=Math.round(Wc/CAMP_ASPECT),c=document.createElement('canvas');c.width=Wc;c.height=Hc;let x=c.getContext('2d'),col=p.color,ink=PAL.ink,S=Hc/320,
  A=Math.round(Hc*.92),pad=24*S,F=s=>x.font=`900 ${s}px ${CAMP_FONT}`;
 x.fillStyle='#fffaf0';x.fillRect(0,0,Wc,Hc);
 // Pass 6 fix: every species framed alike: its whole head (neck joint to ear tips or crest, campBustFrame) is fitted
 // into the same box (CAMP_HEAD: 74% of the face's height, 84% of the bust panel's width) under the same top margin,
 // centred in the panel, and the face's bottom edge cuts the body below.
 let X0=west?0:Wc-A;x.save();x.beginPath();x.rect(X0,0,A,Hc);x.clip();
 if(UG){let bf=campBustFrame(p.sp),r=Math.min(Hc*CAMP_HEAD[0]/bf.hh,A*CAMP_HEAD[1]/bf.half);drawCritter3D(x,X0,0,A,Hc,X0+A/2,Hc*.07+bf.top*r,r,{sp:p.sp,color:col,pose:'idle',t:0,seed:3,dmg:0,look:null,face:null,solid:null,solidInk:[.024,.031,.043]},.1)}
 else{let bc=document.createElement('canvas');bc.width=A;bc.height=Hc;drawBust(bc.getContext('2d'),A,Hc,{sp:p.sp,color:col,mode:'idle',dmg:0,t:0,look:null,breath:0});x.drawImage(bc,X0,0)}
 x.restore();
 // Three rows beside the bust: the P tag pill (as tall as the name's capitals) in the far top corner, the name across
 // the text column and the slogan; sized to the column and centred in the face's height.
 let tx0=west?A+pad:pad,tx1=west?Wc-pad:Wc-A-pad,tw=tx1-tx0,tag=p.name.split(' ')[0],name=campName(p),al=west?'left':'right',ax=west?tx0:tx1;
 x.lineJoin='round';x.textBaseline='alphabetic';F(100);let fs=Math.min(.25*Hc/.72,100*tw/x.measureText(name).width)*.85;F(100);let fs2=Math.min(fs*.6,100*tw/x.measureText(line).width),
  stack=()=>fs*.72*(2.98)+fs2*.72,room=Hc-2*pad;if(stack()>room){let q=room/stack();fs*=q;fs2*=q}
 let cap=fs*.72,cap2=fs2*.72,y0=pad+(room-stack())/2,pillH=cap,top=pillH*1.5,pf=pillH*.66;F(pf);let pillW=x.measureText(tag).width+pillH*.75,px0=west?tx1-pillW:tx0,py=y0+(top-pillH)/2,gap=pillH*.35;
 x.fillStyle=col;x.strokeStyle=ink;x.lineWidth=5*S;x.beginPath();x.roundRect(px0,py,pillW,pillH,pillH/2);x.fill();x.stroke();
 x.textAlign='center';x.textBaseline='middle';x.lineWidth=pf*.2;x.strokeText(tag,px0+pillW/2,py+pillH/2+pf*.04);x.fillStyle='#fff';x.fillText(tag,px0+pillW/2,py+pillH/2+pf*.04);
 c.pct=west?{x:tx0,y:y0,w:px0-gap-tx0,h:top,al:'left'}:{x:px0+pillW+gap,y:y0,w:tx1-px0-pillW-gap,h:top,al:'right'};
 x.textBaseline='alphabetic';x.textAlign=al;let nb=y0+top+cap*.18+cap;F(fs);x.fillStyle=ink;x.fillText(name,ax,nb);
 let sb=nb+cap*.3+cap2;F(fs2);x.lineWidth=fs2*.2;x.strokeStyle=ink;x.strokeText(line,ax,sb);x.fillStyle=col;x.fillText(line,ax,sb);
 x.lineWidth=6*S;x.strokeStyle=CAMP_SLATE;x.strokeRect(3*S,3*S,Wc-6*S,Hc-6*S);
 if(!dead)return c;let d=document.createElement('canvas');d.width=Wc;d.height=Hc;d.pct=c.pct;let y=d.getContext('2d');y.filter='grayscale(1) brightness(.92)';y.drawImage(c,0,0);y.filter='none';
 campTape(y,Wc,Hc,S,col,v);return d}
// X39.12 fix: the dead board's yellow tape. It reads WE ARE N% THERE! in ink with N% in the slot colour outlined in ink
// (BACK SOON! at 0%), sized to fit 80% of the face's width so it never runs off the tilted tape.
function campTape(y,Wc,Hc,S,col,v){let ink=PAL.ink,parts=v>0?[['WE ARE ',null],[v+'%',col],[' THERE!',null]]:[['BACK SOON!',null]];
 y.translate(Wc/2,Hc/2);y.rotate(-.12);y.fillStyle='#ffd23f';y.strokeStyle=ink;y.lineWidth=7*S;y.fillRect(-Wc*.62,-50*S,Wc*1.24,100*S);y.strokeRect(-Wc*.62,-50*S,Wc*1.24,100*S);
 y.font=`900 100px ${CAMP_FONT}`;let w100=parts.reduce((a,[t])=>a+y.measureText(t).width,0),fs=Math.min(66*S,100*Wc*.8/w100);y.font=`900 ${fs}px ${CAMP_FONT}`;
 let x0=-parts.reduce((a,[t])=>a+y.measureText(t).width,0)/2,ty=4*S;y.textAlign='left';y.textBaseline='middle';y.lineJoin='round';
 for(let [t,c] of parts){if(c){y.lineWidth=fs*.16;y.strokeStyle=ink;y.strokeText(t,x0,ty);y.fillStyle=c}else y.fillStyle=ink;y.fillText(t,x0,ty);x0+=y.measureText(t).width}}
// X39.10 pass 6, under either HUD and behind the menus: where no board stands, the camps' columns as bare flagpoles drawn
// each frame (pass 9: the score flagpoles are gone).
function poles3D(list,boards){if(boards)return list;for(let ob of obstacles){if(ob.kind!=='flagpole')continue;
 let ch=CAMP_FOOT_H,top=flagPoleTop();P(list,SHAPE.cyl,M4.t(ob.ax,(ch+top)/2,ob.ay),[2.6,top-ch,2.6],rgb('#e9e2d4'),{ow:INKW()*.5});P(list,SHAPE.ball,M4.t(ob.ax,top+3,ob.ay),[4.5,4.5,4.5],rgb('#ffcf3f'),{ow:INKW()*.4})}
 return list}
// The clock's hands and time-left wedge, in its frame (x right, y out of the face toward the camera, z down the face).
function clock3D(list,c){let el=phase==='countdown'?0:phaseTime,limit=settings.roundTimeLimit,F=c.Fc,R=c.CR,
  hand=(a,L,w,y)=>P(list,SHAPE.box,M4.ch(F,M4.t(Math.sin(a)*L*.42,y,-Math.cos(a)*L*.42),M4.ry(Math.PI-a)),[w,1.5,L],rgb(PAL.ink),{cast:false,ow:0});
 if(limit){let left=limit-el,f=overtime?1:clamp(left/limit,0,1),hot=overtime||phase==='play'&&left<=URGENT_TIME,col=hot?mixc(rgb('#ff4f5e'),[1,1,1],.25+.25*Math.sin(performance.now()*.012)):rgb('#ffcf73');
  if(f>.002){let g=geo(),N=Math.max(3,Math.ceil(48*f)),pt=a=>M4.ap(F,Math.sin(a)*R*.94,2.2,-Math.cos(a)*R*.94);g.p.push(...M4.ap(F,0,2.2,0).slice(0,3));for(let i=0;i<=N;i++)g.p.push(...pt(f*TAU*i/N).slice(0,3));let nv=[F[4],F[5],F[6]];
   for(let i=0;i<=N+1;i++){g.n.push(...nv);g.c.push(1,1,1);g.uv.push(0,0)}for(let i=1;i<=N;i++)g.i.push(0,i+1,i);PM(list,dynMesh(g),null,IDENT,null,col,{mode:1,cast:false})}}
 hand(el/720*TAU,R*.56,5.5,3.8);hand(el/60*TAU,R*.84,3.2,4.6);P(list,SHAPE.cyl,M4.mul(F,M4.t(0,5.2,0)),[4.5,1.5,4.5],rgb('#d99a2b'),{cast:false,ow:0})}
// X39.10 pass 8, under either HUD: each pedestrian head lit from the wave phase: the green walking figure outside waves,
// outside play and through the lull; the red standing figure blinking through the rush warning and steady through the
// rush. A lit figure glows on its dark lens with a soft halo round the lens.
function street3D(list,t){let wp=phase==='play'?wavePhase():'',blink=Math.floor(t*4)%2===0,on=[wp==='rush'||wp==='warn'&&blink,wp!=='rush'&&wp!=='warn'],
  z0=PED_HEAD[2]/2,R=PED_LENS_R,dt=clamp(t-(street3D.t??t),0,.1),sh=1/Math.tan(clamp(settings.cameraPitch,20,89)*Math.PI/180);street3D.t=t;
 for(let ob of obstacles){if(ob.kind!=='signal'&&ob.kind!=='xsign')continue;let a=1;
  // A south piece fades while anything stands in the strip of ground its upper part covers on screen (each frame).
  if(ob.v>0){let cx=ob.kind==='signal'?ob.ax+(ob.cs||1)*12:ob.ax,hw=ob.kind==='signal'?44:26,y0=ob.ay-sh*(ob.kind==='signal'?CROSS_TOP:XSIGN_Y+XSIGN_W/2)-20,y1=ob.ay-sh*FADE_H+10,
    hit=(x,y,rx,ry)=>Math.abs(x-cx)<hw+rx&&y+ry>y0&&y-ry<y1,behind=players.some(p=>p.alive&&hit(p.x,p.y,p.r,p.r))||cars.some(c=>hit(c.x,c.y,c.length/2,CAR_WIDTH/2+sh*40));
   ob.fade=clamp((ob.fade||0)+(behind?1:-1)*dt/FADE_T,0,1);a=1-(1-FADE_MIN)*ob.fade;
   for(let [s0,m,d,col,k,up] of crossParts(ob))if(up){let c=typeof col==='string'?rgb(col):col;P(list,s0,M4.mul(M4.t(ob.ax,0,ob.ay),m),d,a<.999?[...c,a]:c,a<.999?{pass:'t',ow:0}:{ow:INKW()*k})}}
  if(ob.kind!=='signal')continue;let O=M4.t(ob.ax+(ob.cs||1)*PED_X,PED_Y,ob.ay);
  for(let i=0;i<2;i++){let dy=(i?-1:1)*PED_GAP/2,c=on[i]?rgb(PED_LAMPS[i]):mixc(rgb(PED_LAMPS[i]),rgb(SIGNAL.lens),.72),o={mode:on[i]?1:0,cast:false,ow:0,...(a<.999?{pass:'t'}:{})},cc=a<.999?[...c,a]:c;
   for(let [s1,x,y,w,h,ang] of PED_FIGURES[i])P(list,SHAPE[s1],M4.ch(O,pedHead(x*PED_FIG,dy+y*PED_FIG,z0+3.2),M4.rz(ang)),[w*PED_FIG,h*PED_FIG,1.2],cc,o);
   if(on[i])P(list,SHAPE.sphere,M4.mul(O,pedHead(0,dy,z0+.4)),[R*1.5,R*1.5,1.5],[...c,.35*a],{pass:'t',mode:1,cast:false,ow:0})}}
 // X39.10 pass 10: each tree's canopy, fading to FADE_MIN while a critter or vehicle stands behind it on screen.
 for(let ob of obstacles){if(ob.kind!=='tree')continue;let yA=ob.ay-36-sh*158,yB=ob.ay+36-sh*92,
   hit=(x,y,rx,ry,tall)=>y<ob.ay+8&&Math.abs(x-ob.ax)<38+rx&&y+ry>yA&&y-sh*tall-ry<yB,
   behind=players.some(p=>p.alive&&hit(p.x,p.y,p.r,p.r,p.r*PLAYER_VISUAL_SCALE*settings.critterScale*3.3))||cars.some(c=>hit(c.x,c.y,c.length/2,CAR_WIDTH/2,60));
  ob.fade=clamp((ob.fade||0)+(behind?1:-1)*dt/FADE_T,0,1);let a=1-(1-FADE_MIN)*ob.fade;
  for(let [s0,m,d,col,k] of treeCanopy(ob))P(list,s0,M4.mul(M4.t(ob.ax,0,ob.ay),m),d,a<.999?[...col,a]:col,a<.999?{pass:'t',ow:0}:{ow:INKW()*k})}
 poles3D(list,critterHud()&&players.length>0)}

