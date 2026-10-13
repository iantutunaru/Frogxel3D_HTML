// South row (X39.10 pass 7, replacing pass 5's low closed boxes): a storybook roofscape of the same shops and houses,
// seen from above. The camera looks north, so only the roofs and the south (camera-facing) faces show.
// - Height: the eave on the building line stays under .7 u (cornice, gutter and flat-roof parapets at .64 u at most), so
//   nothing covers a critter pushed against the south fence. A part set back d u behind the line may rise about
//   .7 + 2.15·d u before it reaches the plaza on screen (measured at the default pitch from 1280×720 to 2560×1080); the
//   ridges (SOUTH.ridgeD back), chimneys and smoke stay well under that.
// - Forms: mostly side-gabled, the ridge along the street; every few buildings a front gable (the ridge across the
//   street behind a single-storey shop front, its back gable end facing the camera with a round window) or a step up in
//   ridge height; the row's two end buildings hipped; by each south billboard a flat roof terrace (concrete inside a
//   cream parapet) and, next to it, the plain side gable whose ridge carries the board's pole (spots, ridgeMount).
// - Materials (SOUTH_ROOFS): half terracotta, three in ten warm grey slate, two in ten the hall's slate-teal, in a fixed
//   order (SOUTH_SEQ) along the row so neighbours never share one, each roof's tone nudged a little. Tiles are courses laid over each roof face (tileFace): straight on terracotta and grey, fish-scale
//   on slate-teal. Gabled roof solids take the building's pastel wall colour, so their gable ends read as walls.
// - Details: one cream cornice with a gutter along the whole street; ridge caps; chimney stacks; dormers with pastel
//   frames on the camera-facing slopes; on the flat roofs a hatch. Chimney pots, window boxes, skylights, planters, the
//   parasol (each flat roof's terrace, away from the billboard pole) and smoke are extras (X), dropped on Low.
//   Everything is dimmed a little toward the roof shade (sDim), as outside play.
// Collision is unchanged: the row stands behind the old building line, as before.
const LOW_D=4.6,SOUTH={eave:.44,cor:.56,gut:.6,ridgeD:2.3,rise:1.45,step:.4,course:.24,flat:.5,par:.64,front:.85,back:3},
 SOUTH_ROOFS=[{c:'#d9876a'},{c:'#9d938f'},{c:HCOL.roof,fish:true}],SOUTH_SEQ=[0,1,0,2,0,1,0,1,0,2],
 SCOL={concrete:'#d6cdc0',lead:'#b8aeb3',gutter:'#efe4cf',pot:'#b5654a',hatch:'#a99f9a',pole:'#7a6a60',cap:'#b9a99a'};
function sDim(c){return mixc(rgb(c),rgb('#5b4d73'),.16)}
// One triangle straight into a geometry, facing n, its vertex colours col scaled by ka, kb, kc.
function triN(g,a,b,c,n,col,ka=1,kb=1,kc=1){if(dot3(cross3(sub3(b,a),sub3(c,a)),n)<0){[b,c]=[c,b];[kb,kc]=[kc,kb]}let i=g.p.length/3;
 for(let [v,k] of [[a,ka],[b,kb],[c,kc]]){g.p.push(v[0],v[1],v[2]);g.n.push(n[0],n[1],n[2]);g.c.push(col[0]*k,col[1]*k,col[2]*k);g.uv.push(0,0)}g.i.push(i,i+1,i+2)}
// Tile courses over one planar roof face, from its eave edge BL–BR up to its top edge TL–TR (one point for a
// triangle): strips SOUTH.course u apart, each lying a little proud of the one below and over its top, darker at its
// foot. Fish-scale strips are rows of round-bottomed scales, every other row offset by half a scale.
function tileFace(g,BL,BR,TL,TR,col,fish,u){let mid=(a,b)=>a.map((v,i)=>(v+b[i])/2),n=nrm3(cross3(sub3(BR,BL),sub3(mid(TL,TR),BL)));if(n[1]<0)n=n.map(v=>-v);
 let m=Math.max(2,Math.round(Math.hypot(...sub3(mid(TL,TR),mid(BL,BR)))/(SOUTH.course*u))),nc=Math.max(2,Math.round(Math.hypot(...sub3(mid(BL,TL),mid(BR,TR)))/(SOUTH.course*u*1.1))),
  P=(s,t,l)=>{let a=BL.map((v,i)=>v+(BR[i]-v)*s),b=TL.map((v,i)=>v+(TR[i]-v)*s);return a.map((v,i)=>v+(b[i]-v)*t+n[i]*l)},S=v=>clamp(v,0,1);
 for(let k=0;k<m;k++){let t0=k/m,t1=(k+1)/m,dt=t1-t0,l=.4+k*.12;
  if(!fish){let tb=Math.max(0,t0-.2*dt);triN(g,P(0,tb,l),P(1,tb,l),P(1,t1,l),n,col,.78,.78,1);triN(g,P(0,tb,l),P(1,t1,l),P(0,t1,l),n,col,.78,1,1);continue}
  let off=k%2?.5:0,hw=.5/nc,tm=t0+.35*dt,rt=.8*dt;
  for(let j=0;j<=nc;j++){let c=(j+off)/nc;if(c-hw>=1||c+hw<=0)continue;let pts=[[S(c-hw),t1,1],[S(c+hw),t1,1]];
   for(let q=0;q<=6;q++){let a=q/6*Math.PI;pts.push([S(c+hw*Math.cos(a)),tm-rt*Math.sin(a),.96-.24*Math.sin(a)])}
   let C=P(S(c),(t1+tm)/2,l);for(let q=0;q<pts.length;q++){let A=pts[q],Z=pts[(q+1)%pts.length];triN(g,C,P(A[0],A[1],l),P(Z[0],Z[1],l),n,col,1,A[2],Z[2])}}}}
// The south row's buildings from west to east, any over 4 u wide (the middle one) split in two. Shared by southRow3D and
// the south camps' ridge mounts (ridgeMount), so both see the same houses. X39.10 pass 11: the row runs on past the
// mouth lines to the grounds' ends (GROUNDS_EXT).
function southBuildings(r=rows3D()){let E=GROUNDS_EXT,u=r.u,out=[];for(let b of buildingRow(u,-E,W+E,1).sort((a,c)=>a.x-c.x)){let x0=Math.max(-E,b.x),w=Math.min(W+E,b.x+b.w)-x0;if(w<=.4*u)continue;
  if(w>4*u)out.push({...b,x:x0,w:w/2,i:b.i+500},{...b,x:x0+w/2,w:w/2,i:b.i+700});else out.push({...b,x:x0,w})}return out}
// The south row from list (southBuildings); spots are [planned x, pole x] for each south camp standing on the row: the
// building holding the planned x is a flat roof terrace, the one holding the pole (when it moved) a plain side gable.
// Returns the chimney tops that smoke (smoke3D).
function southRow3D(S,X,r,list,spots){let {u,yB}=r,{B,box,g}=S,D=LOW_D*u,e=SOUTH.eave*u,zr=yB+SOUTH.ridgeD*u,z1=yB+D,chims=[],q=0,
  trim=sDim(BLD.trim),glass=sDim(PAL.glass),dark=c=>mixc(c,rgb('#2a1e33'),.28),inset=.6;
 // X39.10 pass 11: the forms and the roof materials count from the first house past the west mouth line, as pass 7 laid
 // them out, eastward and then westward over the row's new west end, so the houses between the mouths keep theirs.
 let n=list.length,inB=(b,x)=>x>=b.x&&x<b.x+b.w,k0=Math.max(0,list.findIndex(b=>b.x+b.w/2>=-TUNNEL_EXT)),mod=(a,m)=>(a%m+m)%m,
  order=[...list.keys()].slice(k0).concat([...list.keys()].slice(0,k0).reverse());
 for(let k of order){if(k===k0)q=0;else if(k===k0-1)q=SOUTH_SEQ.length*50-1;let b=list[k],kk=k-k0,sp=spots.find(([f])=>inB(b,f));b.pole=sp?sp[1]:null;b.house=!sp&&spots.some(([f,p])=>p!==f&&inB(b,p));
  b.kind=sp?'flat':b.house?'side':k===0||k===n-1?'hip':mod(kk,7)===2?'front':mod(kk,7)===5?'step':'side';
  b.wall=sDim(BLD.walls[Math.floor(previewRand(b.i*3.1+.5)*BLD.walls.length)]);b.h=previewRand(b.i*9.1+4);b.x1=b.x+b.w;b.cx=b.x+b.w/2;
  if(b.kind==='flat')continue;b.mat=SOUTH_ROOFS[SOUTH_SEQ[mod(k<k0?q--:q++,SOUTH_SEQ.length)]];let t=previewRand(b.i*6.7+11);b.col=mixc(sDim(b.mat.c),t<.5?[1,1,1]:rgb('#2a1e33'),Math.abs(t-.5)*.14)}
 for(let b of list){let {x:x0,x1,cx,col,wall}=b,fish=!!b.mat?.fish,xi0=x0+inset,xi1=x1-inset;
  if(b.kind==='side'||b.kind==='step'){let rise=(SOUTH.rise+(b.kind==='step'?SOUTH.step:0))*u;b.rise=rise;
   box(x0,0,yB,x1,e,z1,wall,.5);B(SHAPE.gable,M4.ch(M4.t(cx,e+rise/2,yB+D/2),M4.ry(Math.PI/2)),[D,rise,b.w],wall,.8);
   for(let z of [yB,z1])tileFace(g,[x0,e,z],[x1,e,z],[x0,e+rise,zr],[x1,e+rise,zr],col,fish,u);
   B(SHAPE.rbox,M4.t(cx,e+rise,zr),[b.w,.1*u,.18*u],dark(col),.6);
   // Dormers on the camera-facing slope, their gable just under the ridge, or else a skylight there.
   let ys=rise-.51*u,zf=yB+D-(D-SOUTH.ridgeD*u)*ys/rise,nd=b.w>2.8*u?2:1,ang=Math.atan2(rise,D-SOUTH.ridgeD*u);
   if(b.h<.5&&b.w>=1.8*u&&!b.house)for(let q=0;q<nd;q++){let xs=x0+b.w*(q+.5)/nd,fr=sDim(hexMix(BLD.doors[Math.floor(previewRand(b.i*4.1+q)*BLD.doors.length)],'#ffffff',.3)),y=e+ys;
    box(xs-.3*u,y-.1*u,zf-.55*u,xs+.3*u,y+.3*u,zf,wall,.6);B(SHAPE.gable,M4.t(xs,y+.39*u,zf-.3*u),[.76*u,.18*u,.75*u],col,.6);
    box(xs-.19*u,y,zf-.02*u,xs+.19*u,y+.26*u,zf+.03*u,fr,.4);box(xs-.13*u,y+.05*u,zf,xs+.13*u,y+.22*u,zf+.04*u,glass,0);box(xs-.015*u,y+.05*u,zf,xs+.015*u,y+.22*u,zf+.05*u,fr,0);
    X.box(xs-.21*u,y-.07*u,zf,xs+.21*u,y+.01*u,zf+.1*u,trim,.4);for(let f=0;f<3;f++)X.B(SHAPE.ball,M4.t(xs+(f-1)*.13*u,y+.04*u,zf+.06*u),[.06*u,.05*u,.05*u],sDim(PAL.flowers[(b.i+f)%PAL.flowers.length]),.3)}
   else if(b.h>=.5&&!b.house){let zs=yB+(SOUTH.ridgeD+.55)*u,ys2=e+rise*(D-(zs-yB))/(D-SOUTH.ridgeD*u),xs=x0+b.w*(.3+.4*previewRand(b.i*5.9)),R=M4.ch(M4.t(xs,ys2+.03*u,zs),M4.rx(ang));
    X.B(SHAPE.box,R,[.42*u,.05*u,.5*u],trim,.4);X.B(SHAPE.box,M4.mul(R,M4.t(0,.02*u,0)),[.32*u,.05*u,.4*u],glass,0)}
   // A chimney stack on the ridge, its pots an extra.
   if(!b.house&&(b.h>.38||b.kind==='step')){let xc=x0+b.w*(.22+.56*previewRand(b.i*2.9)),top=e+rise+.55*u;box(xc-.16*u,e+rise*.5,zr-.16*u,xc+.16*u,top,zr+.16*u,sDim(BLD.chimney),.6);box(xc-.19*u,top-.07*u,zr-.19*u,xc+.19*u,top,zr+.19*u,sDim(SCOL.cap),.5);
    let np=1+(b.h>.7?1:0);for(let q=0;q<np;q++)X.B(SHAPE.cyl,M4.t(xc+(np>1?(q-.5)*.15*u:0),top+.08*u,zr),[.06*u,.16*u,.06*u],sDim(SCOL.pot),.4);chims.push([xc,top+.2*u,zr,u,b.h])}}
  else if(b.kind==='front'){let zA=yB+SOUTH.front*u,zB=yB+SOUTH.back*u,rise=Math.min(.6*(xi1-xi0),1.6*u),ov=.06*u;
   box(x0,0,yB,x1,e,zA,wall,.5);box(x0,e-.01*u,yB,x1,e+.04*u,zA,sDim(SCOL.lead),.4);box(xi0,0,zA,xi1,e,zB,wall,.5);box(xi0,0,zB,xi1,e*.9,z1,sDim(SCOL.lead),.5);
   B(SHAPE.gable,M4.t(cx,e+rise/2,(zA+zB)/2),[xi1-xi0,rise,zB-zA],wall,.8);
   for(let x of [xi0,xi1])tileFace(g,[x,e,zA-ov],[x,e,zB+ov],[cx,e+rise,zA-ov],[cx,e+rise,zB+ov],col,fish,u);
   B(SHAPE.rbox,M4.t(cx,e+rise,(zA+zB)/2),[.18*u,.1*u,zB-zA+2*ov],dark(col),.6);
   let oc=M4.rx(Math.PI/2);B(SHAPE.cyl,M4.ch(M4.t(cx,e+rise*.42,zB+.01*u),oc),[.2*u,.05*u,.2*u],trim,.5);B(SHAPE.cyl,M4.ch(M4.t(cx,e+rise*.42,zB+.03*u),oc),[.14*u,.05*u,.14*u],glass,0);
   for(let x of [xi0+.08*u,xi1-.08*u])B(SHAPE.cyl,M4.t(x,e/2,zB+.05*u),[.035*u,e,.035*u],sDim(SCOL.gutter),.4)}
  else if(b.kind==='hip'){let wi=xi1-xi0,rise=Math.min(SOUTH.rise*u,.7*wi/2),k=Math.max(0,(D-wi)/2/D),zR0=yB+Math.min(wi/2,D/2),zR1=z1-Math.min(wi/2,D/2);
   box(xi0,0,yB,xi1,e,z1,wall,.5);B(hipShape(k),M4.ch(M4.t(cx,e+rise/2,yB+D/2),M4.ry(Math.PI/2)),[D,rise,wi],col,.8);
   let R0=[cx,e+rise,zR0],R1=[cx,e+rise,zR1];tileFace(g,[xi0,e,yB],[xi1,e,yB],R0,R0,col,fish,u);tileFace(g,[xi0,e,z1],[xi1,e,z1],R1,R1,col,fish,u);
   for(let x of [xi0,xi1])tileFace(g,[x,e,yB],[x,e,z1],R0,R1,col,fish,u);
   if(zR1-zR0>.1*u)B(SHAPE.rbox,M4.t(cx,e+rise,(zR0+zR1)/2),[.18*u,.1*u,zR1-zR0],dark(col),.6)}
  else{let top=SOUTH.flat*u,par=SOUTH.par*u,t=.1*u,away=b.pole<cx?1:-1,tx=away>0?xi1-.75*u:xi0+.75*u;
   box(xi0,0,yB,xi1,top,z1,sDim(SCOL.concrete),.5);box(xi0,top,yB,xi1,par,yB+t,trim,.5);for(let x of [xi0,xi1-t])box(x,top,yB,x+t,par,z1,trim,.5);
   box(tx-.22*u,top,yB+2.7*u,tx+.22*u,top+.14*u,yB+3.06*u,sDim(SCOL.hatch),.5);
   // The terrace: planters along the front parapet and a parasol over a little table, away from the pole.
   X.B(SHAPE.cyl,M4.t(tx,top+.35*u,yB+1.35*u),[.03*u,.7*u,.03*u],sDim(SCOL.pole),.4);X.B(SHAPE.cone,M4.t(tx,top+.78*u,yB+1.35*u),[.42*u,.2*u,.42*u],sDim(PAL.canopies[b.i%PAL.canopies.length]),.6);
   X.B(SHAPE.cyl,M4.t(tx,top+.16*u,yB+1.35*u),[.2*u,.03*u,.2*u],trim,.4);
   let np=Math.max(1,Math.floor((xi1-xi0-.4*u)/(.9*u)));for(let q=0;q<np;q++){let px=xi0+.2*u+(xi1-xi0-.4*u)*(q+.5)/np,pz=yB+.3*u;
    X.B(SHAPE.rbox,M4.t(px,top+.08*u,pz),[.6*u,.16*u,.22*u],sDim(HCOL.soil),.4);X.B(SHAPE.rbox,M4.t(px,top+.2*u,pz),[.56*u,.12*u,.18*u],sDim(HCOL.hedge),.4);
    for(let f=0;f<3;f++)X.B(SHAPE.ball,M4.t(px+(f-1)*.17*u,top+.28*u,pz),[.06*u,.05*u,.06*u],sDim(PAL.flowers[(q+f+b.i)%PAL.flowers.length]),.3)}}}
 // Where two gabled roofs meet: a thin party parapet in the darker roof shade, or, where one ridge stands taller, its
 // gable wall rising over the lower roof (pass 5's join fix, so the meeting end walls never flicker).
 for(let k=1;k<n;k++){let a=list[k-1],b=list[k];if(!a.rise||!b.rise||Math.abs(a.x1-b.x)>1)continue;let t=a.rise>=b.rise?a:b,same=Math.abs(a.rise-b.rise)<1;
  B(SHAPE.gable,M4.ch(M4.t(a.x1,e+(t.rise+4)/2-2,yB+D/2),M4.ry(Math.PI/2)),[D+3,t.rise+4,5],same?dark(t.col):t.wall,.6)}
 // One cream cornice and gutter along the whole street, on the building line.
 let xa=list[0]?.x??0,xb=list[n-1]?.x1??W;box(xa,e-.03*u,yB-.05*u,xb,SOUTH.cor*u,yB+.2*u,trim,.6);
 B(SHAPE.cyl,M4.ch(M4.t((xa+xb)/2,SOUTH.gut*u,yB+.12*u),M4.rz(Math.PI/2)),[.05*u,xb-xa,.05*u],sDim(SCOL.gutter),.4);
 // Smoke from up to two chimneys well clear of the billboards.
 let smoke=[];for(let c of chims.filter(c=>!spots.some(s=>s.some(x=>Math.abs(x-c[0])<3*u))).sort((a,c)=>c[4]-a[4]))if(smoke.length<2&&smoke.every(s=>Math.abs(s[0]-c[0])>5*u))smoke.push(c);
 return smoke}
// X38.10's side decks (2D only since X39.10 pass 11): a paved block either side of the avenue past each arena end, laid
// out by drawDecks with these beds. TUN's tile colours line the 3D bores (underpass3D) for their first TUN_DEPTH; past
// that the tunnel's fade has them dark.
const DECK_Z0=-1100,DECK_Z1=2600,TUN_HW=12,TUN_DEPTH=260;
const TUN={concrete:'#ddd0ba',band:'#b9a688',tile:'#efe7d8',joint:'#d3c6af',teal:'#6aa3a6',rail:'#5aa66b',silver:'#b9cdb4',soil:'#9a7660'};
// Each bore's span across the avenue (two with a median, one without), and the roof bed bands (distances behind the
// face).
function boreSpans(){let road=MAIN_ROAD_HALF,mh=MEDIAN_HALF;return mh>0?[[H/2-road,H/2-mh],[H/2+mh,H/2+road]]:[[H/2-road,H/2+road]]}
const TUN_BEDS=[[16,56],[170,210]];
// X39.10 pass 5 fix: every soil bed on the decks' lawn, as [d0, d1, z0, z1] with d the distance past the arena's end:
// the two across the road, then one along the coping on each side of the road and along the step behind the north
// building line (drawDecks lays the soil).
function deckBeds(){let r=rows3D(),road=MAIN_ROAD_HALF,a0=H/2-road-TUN_HW,a1=H/2+road+TUN_HW,E=TUNNEL_EXT,G=GARDEN_EXT,C=DECK_COPING,yT=r.yT+C;
 return[...TUN_BEDS.map(([d0,d1])=>[E+d0,E+d1,a0+8,a1-8]),[E+C+6,E+C+46,yT+6,a0-8],[E+C+6,E+C+46,a1+8,r.yB+700],[E+C+46,G+C+46,yT+6,yT+46],[G+C+6,G+C+46,r.yT-600,yT+6]].filter(b=>b[1]-b[0]>20&&b[3]-b[2]>20)}
// X39.10 pass 11: the underpass, in the hall's cream stone and dimmed with the rest of the town past the mouth lines.
// - The cutting: from each mouth line to the portal (RAMP_LEN) a retaining wall RAMP_WALL thick along each edge of the
//   road, its top level with the pavement under a coping and a stone balustrade, pilasters and a string course on its
//   face, a darker plinth following the ramp at its foot. With a median, a kerbed grass island runs down the middle.
// - The portal: a headwall with a cornice at ground level, a balustraded parapet over it carrying pass 5's bunting, and
//   over each bore a raised stone panel with the town crest (a gold star on slate-teal in a cream border), facing the
//   arena. Pass 5's navy and cream clearance bars, tiled bores and centre pier stay, the pier in plain stone with a
//   projecting nose, banded at its foot and head. The road's slab and walls run on DECK_LEN into the dark.
// - The gates: at the mouth line, a balustrade across each pavement between a pier at the cutting's corner (carrying a
//   no-pedestrians sign to the arena), a middle pier and the fence's gate pier or a pier against the south row, so
//   the stop there shows.
const UP={wall:'#eadcc2',band:'#d8c8ab',cope:'#f3e7cf',bal:'#efe3ca',grass:GROUND.lawn,sign:'#d8433f',signInk:'#2a2433'};
// A stone balustrade from (xa, za) to (xb, zb), along x or z, standing on y0: a plinth, a moulded handrail, posts
// about every 70u and vase balusters (extras, X).
function balustrade3D(B,X,xa,za,xb,zb,y0){let ax=Math.abs(xb-xa)>=Math.abs(zb-za),L=ax?Math.abs(xb-xa):Math.abs(zb-za),cx=(xa+xb)/2,cz=(za+zb)/2,
  dims=(l,h,w)=>ax?[l,h,w]:[w,h,l],pt=t=>ax?[Math.min(xa,xb)+t,cz]:[cx,Math.min(za,zb)+t];
 B(SHAPE.box,M4.t(cx,y0+3,cz),dims(L,6,10),UP.cope,.6);B(SHAPE.rbox,M4.t(cx,y0+30.5,cz),dims(L+4,5,10),UP.cope,.6);
 let np=Math.max(1,Math.round(L/70));for(let i=0;i<=np;i++){let [px,pz]=pt(L*i/np);B(SHAPE.box,M4.t(px,y0+16,pz),[9,26,9],UP.wall,.6)}
 if(X)for(let t=6;t<L-3;t+=8){let [px,pz]=pt(t);X(SHAPE.frustum,M4.t(px,y0+11,pz),[2.6,10,2.6],UP.bal,.4);X(SHAPE.frustum,M4.ch(M4.t(px,y0+22,pz),M4.rx(Math.PI)),[2.6,12,2.6],UP.bal,.4)}}
function underpass3D(B0,box0,X0,r){let E=TUNNEL_EXT,L=RAMP_LEN,far=DECK_LEN-E,RW=RAMP_WALL,[c0,c1]=cutSpan(),mh=MEDIAN_HALF,K=PODIUM_KERB_W,roof=-DECK_SLAB,bot=-DECK_H-2,
  B=(sh,m,d,col,k=1)=>B0(sh,m,d,gDim(col),k),X=X0&&((sh,m,d,col,k=1)=>X0.B(sh,m,d,gDim(col),k)),box=(x0,y0,z0,x1,y1,z1,col,k=1)=>box0(x0,y0,z0,x1,y1,z1,gDim(col),k);
 for(let s of [-1,1]){let F=d=>s<0?-E-d:W+E+d,f=-s,
   at=(d0,d1,y0,y1,z0,z1,col,k=.6)=>box(Math.min(F(d0),F(d1)),y0,z0,Math.max(F(d0),F(d1)),y1,z1,col,k),
   // A box from d0 to d1 whose foot follows the ramp, h tall, in n sheared pieces.
   slope=(d0,d1,z0,z1,h,col,k=.5,n=8)=>{for(let i=0;i<n;i++){let a=F(d0+(d1-d0)*i/n),b=F(d0+(d1-d0)*(i+1)/n),ya=rampY(a),yb=rampY(b),m=M4.t((a+b)/2,(ya+yb)/2+h/2,(z0+z1)/2);m[1]=(yb-ya)/(b-a);B(SHAPE.box,m,[Math.abs(b-a),h,z1-z0],col,k)}};
  // The cutting's walls (running on as the bores' outer walls under the slab), copings and balustrades, the pilasters,
  // string course and ramp-following plinth on each wall's face.
  at(0,far,bot,-1,c0-RW,c0,UP.wall,.8);at(0,far,bot,-1,c1,c1+RW,UP.wall,.8);at(18,L,0,5,c0-RW-2,c0+2,UP.cope);at(18,L,0,5,c1-2,c1+RW+2,UP.cope);
  for(let z of [c0-RW/2,c1+RW/2])balustrade3D(B,X,F(18),z,F(L),z,5);
  for(let [z0,z1] of [[c0,c0+3],[c1-3,c1]]){for(let d=40;d<L-12;d+=56)at(d-4,d+4,bot,-3,z0,z1,UP.band,.5);at(18,L,-13,-8,z0,z1,UP.band,.4);slope(0,L,z0,z1,9,UP.band,.4)}
  if(mh>0){slope(0,L-9,H/2-mh,H/2-mh+K,PODIUM_KERB_H,PODIUM.kerb);slope(0,L-9,H/2+mh-K,H/2+mh,PODIUM_KERB_H,PODIUM.kerb);slope(0,L-9,H/2-mh+K,H/2+mh-K,PODIUM_KERB_H-1.5,UP.grass,0)}
  // The portal: the slab over the road with its headwall face, the cornice, the parapet and the crest panels.
  at(L,far,roof,-1,c0-RW,c1+RW,UP.wall,.8);at(L-4,L+14,-6,0,c0-RW-4,c1+RW+4,UP.cope,.6);at(L-1,L+1,roof+2,roof+6,c0,c1,UP.band,.3);
  balustrade3D(B,X,F(L+6),c0-RW-2,F(L+6),c1+RW+2,0);
  for(let [za,zb] of boreSpans()){let zc=(za+zb)/2,pw=Math.min(26,(zb-za)/2-6);at(L+1,L+12,0,48,zc-pw,zc+pw,UP.wall,.7);at(L-1,L+14,48,53,zc-pw-3,zc+pw+3,UP.cope,.6);
   at(L,L+1,8,42,zc-14,zc+14,UP.cope,.4);B(SHAPE.rbox,M4.t(F(L-.6),25,zc),[1.6,30,22],HCOL.roof,.4);B(SHAPE.star,M4.ch(M4.t(F(L-1.6),27,zc),M4.rz(Math.PI/2)),[7,1,7],HCOL.gold,0);B(SHAPE.ball,M4.t(F(L),45,zc),[3.4,3.4,3.4],HCOL.gold,.4);
   // Pass 5's clearance bars, striped navy and cream under the headwall's front edge, and the bore's tiled walls.
   let k=Math.max(2,Math.round((zb-za)/26));for(let i=0;i<k;i++)at(L-6,L+3,roof-10,roof,za+(zb-za)*i/k,za+(zb-za)*(i+1)/k,i%2?PODIUM.cream:PODIUM.navy,.4);
   for(let [w0,w1] of [[za,za+2],[zb-2,zb]]){let o0=w0===za?w0:w0-.4,o1=w0===za?w1+.4:w1;at(L,L+TUN_DEPTH,bot+2,roof,w0,w1,TUN.tile,0);at(L,L+TUN_DEPTH,bot+24,bot+33,o0,o1,TUN.teal,0);
    for(let d=24;d<TUN_DEPTH;d+=24)at(L+d-.6,L+d+.6,bot+2,roof,o0,o1,TUN.joint,0);for(let y of [.55,.8])at(L,L+TUN_DEPTH,bot+2+(roof-bot)*y-.5,bot+2+(roof-bot)*y+.5,o0,o1,TUN.joint,0)}}
  // The bunting swagged along the parapet's handrail on the arena side.
  let rx=F(L+6)-f*5.5,hooks=Math.max(2,Math.round((c1-c0+2*RW)/70));for(let i=0;i<hooks;i++){let za=c0-RW+(c1-c0+2*RW)*i/hooks,zb=c0-RW+(c1-c0+2*RW)*(i+1)/hooks;
   for(let j=0;j<5;j++){let t=(j+.5)/5,yy=32-9*4*t*(1-t);B(SHAPE.box,M4.ch(M4.t(rx,yy-4,za+(zb-za)*t),M4.rx(Math.PI/4)),[1,6,6],[PODIUM.navy,PODIUM.cream,PODIUM.carpet][(i*5+j)%3],.3)}}
  // The centre pier between the bores: plain stone, a projecting nose, banded at its foot and under the headwall.
  if(mh>0){at(L,far,bot,roof,H/2-mh,H/2+mh,UP.wall,.8);at(L-6,L,bot,roof,H/2-mh+8,H/2+mh-8,UP.wall,.6);for(let [y0,y1] of [[bot+2,bot+12],[roof-10,roof]])at(L-9,L+1.5,y0,y1,H/2-mh-3,H/2+mh+3,UP.band,.6)}
  // The gates at the mouth line: the corner pier's sign is a red ring on white, a walking figure and a red bar.
  let pier=(d,z,sign)=>{let x=F(d);box(x-9,0,z-9,x+9,46,z+9,UP.wall,.6);box(x-11,46,z-11,x+11,51,z+11,UP.cope,.6);B(SHAPE.sphere,M4.t(x,57,z),[6,6,6],UP.cope,.6);
    if(!sign)return;let px=x+f*9,disc=(dx,rad,col)=>B(SHAPE.cyl,M4.ch(M4.t(px+f*dx,31,z),M4.rz(Math.PI/2)),[rad,1,rad],col,.4),bar=(dx,y,dz,dims,col,rot)=>B(SHAPE.box,M4.ch(M4.t(px+f*dx,y,z+dz),rot),dims,col,0);
    disc(.5,9,UP.sign);disc(1.2,7.2,'#ffffff');B(SHAPE.ball,M4.t(px+f*1.9,36,z),[.5,1.5,1.5],UP.signInk,0);bar(1.9,32,0,[.6,4.6,1.6],UP.signInk,M4.id());
    for(let q of [-1,1])bar(1.9,28.2,q*.9,[.6,4,1.3],UP.signInk,M4.rx(q*.35));bar(2.4,31,0,[.6,15,1.8],UP.sign,M4.rx(Math.PI/4))};
  let u=r.u,yT=r.yT,nz=c0-RW/2-3,sz=c1+RW/2+3,nm=(yT+nz)/2,sm=(sz+r.yB-9)/2;
  pier(9,nz,true);pier(9,nm);balustrade3D(B,X,F(9),nm+9,F(9),nz-9,0);balustrade3D(B,X,F(9),yT+.24*u,F(9),nm-9,0);
  pier(9,sz,true);pier(9,sm);pier(9,r.yB-9);balustrade3D(B,X,F(9),sz+9,F(9),sm-9,0);balustrade3D(B,X,F(9),sm+9,F(9),r.yB-18,0);
  // The fence's gate pier on the building line, taller, with a gold ball (pass 3's end pier), not dimmed.
  let x=F(9);box0(x-.24*u,0,yT-.24*u,x+.24*u,1.62*u,yT+.2*u,FLAG_BRICK,.6);box0(x-.3*u,1.62*u,yT-.3*u,x+.3*u,1.74*u,yT+.26*u,HCOL.stone,.6);box0(x-.2*u,1.74*u,yT-.2*u,x+.2*u,1.8*u,yT+.16*u,HCOL.stone,.5);B0(SHAPE.ball,M4.t(x,1.98*u,yT-.02*u),[.18*u,.18*u,.18*u],HCOL.gold,.6)}}
// X39.09 (C4) the Mayor's podium: an 8u kerb along both edges, mouth to mouth (X39.10 pass 4: between the arena's ends,
// with a striped kerb across each end, then round the grass island on to the mouth). X39.10 pass 11: the centre pier
// between the bores is underpass3D's (pass 5's VOTE! poster is removed). X39.10 pass 14: the side kerbs are plain stone
// in 60u blocks, jointed like the floor's kerbs; the navy and cream stripes stay on the end caps only. (Pass 14 fix 2:
// the dais is flat, drawn by drawMedian alone.)
function podium3D(B,box){let mh=MEDIAN_HALF,K=PODIUM_KERB_W,seg=60,E=TUNNEL_EXT;
 for(let s of [-1,1]){let z0=s<0?H/2-mh:H/2+mh-K,z1=z0+K;for(let x=W/2-Math.ceil((W/2+E)/seg)*seg;x<W+E;x+=seg){let a=Math.max(-E,x),b=Math.min(W+E,x+seg);if(b>a)box(a,0,z0,b,PODIUM_KERB_H,z1,PODIUM.kerb,.4)}}
 for(let ex of [0,W-K]){let n=Math.max(2,Math.round((2*mh-2*K)/20));for(let k=0;k<n;k++){let a=H/2-mh+K+(2*mh-2*K)*k/n;box(ex,0,a,ex+K,PODIUM_KERB_H+.4,a+(2*mh-2*K)/n,k%2?PODIUM.cream:PODIUM.navy,.4)}}
}
// Wall-mode side edges (sideEdges 0): X38.11's raised kerb wall on the out-of-bounds line, and the low striped road
// barrier across the avenue that the traffic runs over.
function kerbWalls3D(box,r){let d=settings.oobDepth,road=MAIN_ROAD_HALF;for(let side of [-1,1]){let wx0=side<0?d-SIDE_WALL:W-d,wx1=wx0+SIDE_WALL;
 box(wx0,0,r.yT,wx1,26,H/2-road,'#e2c493',.8);box(wx0,0,H/2+road,wx1,26,r.yB,'#e2c493',.8);
 for(let y=H/2-road,k=0;y<H/2+road;y+=20,k++)box(wx0+3,0,y,wx1-3,9,Math.min(y+20,H/2+road),k%2?'#fff3e0':'#e9ad2c',0)}}
// Street furniture at its class's height (solid tall, low waist-high, hurdle ankle-high), chunky and rounded, on the
// 2D capsules' own footprints. Colours are X39.03's.
// X39.10 pass 10: the furniture palette and heights. Hurdle: an ankle-high box-hedge bed in terracotta brick edging (the
// roofscape's brick), under bedH + about 8. Low wall: a waist-high park bench, cream slats on the town hall's
// slate-teal cast iron, on a paved pad. Solid: a lollipop tree, pink on the west half and yellow on the east, on a
// knee-high cream-stone planter with the hall's coping, its canopy clear of the tallest critter's head.
const FURN={stone:HCOL.stone,stoneDark:'#d9ccb4',coping:HCOL.pil,soil:HCOL.soil,box:HCOL.hedge,trunk:'#8c6a9e',brick:FLAG_BRICK,pad:'#d8ccb6',iron:HCOL.rail,slat:'#f3e6c8',
 planterH:22,trunkTop:104,bedH:6,seatH:16,backH:31,canopy:['#ff7fb0','#ffc93a']};
// The tree's canopy in its foot's frame, as [shape, matrix, size, colour, outline]: a main crown, two lower side
// clusters, a top cluster and two highlights on the camera's side. Bottom at about 94u, above every critter's head.
function treeCanopy(ob){let c=rgb(FURN.canopy[ob.ax<W/2?0:1]),lo=mixc(c,rgb('#5b4d73'),.14),hi=mixc(c,[1,1,1],.4),T=M4.t;
 return[[SHAPE.sphere,T(0,124,0),[33,27,33],c,1],[SHAPE.sphere,T(21,110,8),[19,16,19],lo,.8],[SHAPE.sphere,T(-20,112,-8),[20,16,20],lo,.8],[SHAPE.sphere,T(-5,144,-3),[19,15,19],c,.8],
  [SHAPE.sphere,T(-9,134,19),[10,8,7],hi,0],[SHAPE.sphere,T(11,142,13),[7,5.5,5],hi,0]]}
function furniture3D(B,ob){let L=len(ob.bx-ob.ax,ob.by-ob.ay),ang=L>.01?Math.atan2(ob.by-ob.ay,ob.bx-ob.ax):ROAD_ANGLE,r=ob.r,M=M4.ch(M4.t((ob.ax+ob.bx)/2,0,(ob.ay+ob.by)/2),M4.ry(-ang)),seed=previewRand(Math.abs(ob.ax*.37+ob.ay*.71)),
  Q=(sh,x,y,z,d,col,k=1,rot)=>B(sh,rot?M4.ch(M,M4.t(x,y,z),rot):M4.mul(M,M4.t(x,y,z)),d,col,k),Lr=L+2*r,back=Math.sign(ob.ay-H/2)*(Math.sign(Math.cos(ang))||1);
 switch(ob.kind){
  case'lamp':Q(SHAPE.cyl,0,4,0,[r+3,8,r+3],PAL.lamp);Q(SHAPE.cyl,0,62,0,[r*.55,116,r*.55],PAL.lamp,.8);Q(SHAPE.sphere,0,124,0,[r*2,r*2,r*2],PAL.lampHead,.8);Q(SHAPE.cone,0,135,0,[r*1.7,9,r*1.7],PAL.lamp,.8);break;
  // X39.10 pass 8: a pedestrian signal or crossing sign (see SIGNAL, crossParts). A south piece's upper part is drawn
  // each frame instead, so it can fade (street3D).
  case'signal':case'xsign':for(let [sh,m,d,col,k,up] of crossParts(ob))if(!(up&&ob.v>0))B(sh,M4.mul(M,m),d,col,k);break;
  // X39.10 pass 6: a north camp column is a low concrete footing (CAMP_FOOT_H) under the billboard's metal pole, or a
  // bare flagpole where no board stands (drawn each frame, poles3D). Pass 9: the score flagpoles are gone.
  case'flagpole':Q(SHAPE.cyl,0,CAMP_FOOT_H/2,0,[r+7,CAMP_FOOT_H,r+7],CAMP_FOOT,.6);break;
  // X39.10 pass 10: each class has one height band and a base drawn exactly on its collision capsule (FURN). The tree's
  // canopy is drawn each frame so it can fade (treeCanopy, street3D).
  case'tree':{let ph=FURN.planterH;Q(SHAPE.cyl,0,2.5,0,[r,5,r],FURN.stoneDark,.8);Q(SHAPE.cyl,0,(ph-4)/2+2,0,[r-1.6,ph-4,r-1.6],FURN.stone,.8);Q(SHAPE.cyl,0,ph-2,0,[r,4,r],FURN.coping,.8);
   Q(SHAPE.cyl,0,ph+.3,0,[r-3,1,r-3],FURN.soil,0);for(let i=0;i<5;i++){let a=i*TAU/5+seed*3;Q(SHAPE.ball,Math.cos(a)*(r-6),ph+2,Math.sin(a)*(r-6),[3.2,2.6,3.2],i%2?PAL.flowers[i%PAL.flowers.length]:FURN.box,.4)}
   Q(SHAPE.frustum,0,(ph+FURN.trunkTop)/2,0,[4,FURN.trunkTop-ph,4],FURN.trunk,.8);for(let s of [-1,1])Q(SHAPE.frustum,s*6,FURN.trunkTop-14,0,[1.8,22,1.8],FURN.trunk,.5,M4.rz(-s*.6));break}
  case'bed':{let h=FURN.bedH;Q(SHAPE.box,0,h/2,0,[L,h,2*r],FURN.brick,.8);for(let s of [-1,1])Q(SHAPE.cyl,s*L/2,h/2,0,[r,h,r],FURN.brick,.8);
   Q(SHAPE.box,0,h+.3,0,[L,1,2*r-4],FURN.soil,0);for(let s of [-1,1])Q(SHAPE.cyl,s*L/2,h+.3,0,[r-2,1,r-2],FURN.soil,0);
   let n=Math.max(2,Math.round(Lr/13));for(let i=0;i<n;i++){let a=-Lr/2+5+(i+.5)*(Lr-10)/n;Q(SHAPE.sphere,a,h+3.5,0,[(Lr-10)/n*.62,4.5,r-3],FURN.box,.7);Q(SHAPE.ball,a+(previewRand(i*3+seed*9)-.5)*4,h+8,(previewRand(i*2+seed)-.5)*6,[2.4,2.4,2.4],PAL.flowers[i%PAL.flowers.length],.4)}break}
  case'hedge':{let n=Math.max(2,Math.round(Lr/(r*2.3)));for(let i=0;i<n;i++){let a=-Lr/2+(i+.5)*Lr/n;Q(SHAPE.sphere,a,r*1.1,0,[Lr/n*.64,r*1.45,r*1.25],PAL.hedge,.8);if(previewRand(i*3+seed*9)<.6)Q(SHAPE.ball,a+(previewRand(i+seed)-.5)*r,r*2.4,(previewRand(i*2+seed)-.5)*r,[2.6,2.6,2.6],PAL.flowers[i%PAL.flowers.length],.4)}break}
  case'bench':{Q(SHAPE.box,0,1.25,0,[L,2.5,2*r],FURN.pad,.6);for(let s of [-1,1])Q(SHAPE.cyl,s*L/2,1.25,0,[r,2.5,r],FURN.pad,.6);
   let sw=Lr-14,fz=-back*(r-4),bz=back*(r-3.5),seatY=FURN.seatH;
   for(let s of [-1,1]){let fx=s*(sw/2-1);Q(SHAPE.box,fx,(2.5+seatY)/2,fz,[3,seatY-2.5,3],FURN.iron,.6);Q(SHAPE.box,fx,(2.5+FURN.backH)/2,bz,[3,FURN.backH-2.5,3],FURN.iron,.6);
    Q(SHAPE.box,fx,seatY-1,(fz+bz)/2,[3,2.5,Math.abs(bz-fz)+3],FURN.iron,.6);Q(SHAPE.rbox,fx,seatY+7,fz*.4,[3.6,2.6,2*r-9],FURN.iron,.6);Q(SHAPE.box,fx,seatY+3.5,fz*.85,[2.4,7,2.4],FURN.iron,.5)}
   for(let i=0;i<3;i++)Q(SHAPE.box,0,seatY+.8,fz+(bz-fz)*(i+.4)/3.2,[sw,2.2,4.2],FURN.slat,.6);
   for(let y of [seatY+7,seatY+13])Q(SHAPE.box,0,y,bz,[sw,4.2,1.8],FURN.slat,.6,M4.rx(back*.18));break}
  case'cafe':Q(SHAPE.cyl,0,10,0,[2,20,2],PAL.cafeTable,.6);Q(SHAPE.cyl,0,21,0,[r*.62,2.5,r*.62],PAL.cafeTable,.8);Q(SHAPE.cyl,0,40,0,[1.4,40,1.4],'#fff3e0',.5);Q(SHAPE.cone,0,62,0,[r*1.35,13,r*1.35],PAL.parasol[0]);
   for(let k=0;k<4;k++){let a=k*Math.PI/2+Math.PI/4;Q(SHAPE.rbox,Math.cos(a)*r*.82,6,Math.sin(a)*r*.82,[8,12,8],PAL.chair,.6)}break;
  case'bin':Q(SHAPE.cyl,0,14,0,[r,28,r],PAL.bin);Q(SHAPE.cyl,0,29,0,[r*1.1,3,r*1.1],PAL.binLid,.6);break;
  case'bollard':Q(SHAPE.cyl,0,12,0,[r,24,r],PAL.bollard);Q(SHAPE.sphere,0,24,0,[r,r*.6,r],PAL.bollardTop,.6);break;
  case'planter':Q(SHAPE.rbox,0,9,0,[Lr,18,2*r],PAL.planterBox);for(let i=0;i<Math.max(2,Math.round(Lr/16));i++)Q(SHAPE.sphere,-Lr/2+8+i*16,20,0,[8,7,8],PAL.shrub,.7);break;
  case'kiosk':Q(SHAPE.rbox,0,25,0,[r*1.5,50,r*1.5],PAL.kiosk);Q(SHAPE.rbox,0,52,0,[r*1.75,6,r*1.75],PAL.kioskTop,.6);break;
  case'bikerack':{let n=Math.max(2,Math.round(L/22)+1);for(let i=0;i<n;i++){let a=-L/2+L*i/(n-1);Q(SHAPE.cyl,a,9,0,[1.6,18,r],PAL.rack,.4)}break}
  default:Q(SHAPE.rbox,0,10,0,[Lr,20,2*r],PAL.kiosk)}}
// The town past the play area: lollipop trees and soft lilac hills behind the north row, trees beyond the portals and
// low bushes past the south row (nothing tall near the camera). X39.10 pass 11: behind the town hall's grounds a belt
// of trees across their whole width: a front row of smaller trees between the shrubs (hallGrounds3D), their crowns
// along the window's top edge, and two rows of full-size trees behind; the old deck trees stand at street level past
// the portals, clear of the cuttings; the bushes run the south row's length.
function backdrop3D(B,box,r){let tree=(x,z,s,i,y=0)=>{let hh=(110+previewRand(i)*70)*s,c=['#ff7fb0','#c58cf0','#ffa1c9','#a07ff0','#ff9fb8'][i%5];B(SHAPE.frustum,M4.t(x,y+hh*.45,z),[6*s,hh*.9,6*s],'#8c6a9e',.8);B(SHAPE.sphere,M4.t(x,y+hh,z),[(38+previewRand(i+3)*16)*s,(32+previewRand(i+4)*12)*s,(38+previewRand(i+3)*16)*s],c,.8)},HX=2400,G=GROUNDS_EXT,gp=gardenPlan();
 for(let i=0,u=r.u,x=-G+1.225*u;x<W+G-10;i++,x+=1.25*u){let z=gp.PZ0-.8*u-previewRand(i+3)*.3*u,h=previewRand(i+7),c=['#ff7fb0','#c58cf0','#ffa1c9','#a07ff0','#ff9fb8'][i%5],cy=(1.2+h*.2)*u,cr=(.5+h*.1)*u;
  B(SHAPE.frustum,M4.t(x,cy*.4,z),[.1*u,cy*.8,.1*u],'#8c6a9e',.8);B(SHAPE.sphere,M4.t(x,cy,z),[cr,cr*.85,cr],c,.8)}
 for(let [k,z0,zr,s0,sr,step] of [[1,-170,90,.95,.25,88],[2,-300,150,1.1,.3,104]])
  for(let i=0,x=-G+10+previewRand(k*7+1)*30;x<W+G-10;i++,x+=step*(.8+previewRand(i*3+k*101)*.5))tree(x,z0-previewRand(i+k*57)*zr,s0+previewRand(i+k*31)*sr,i+k*40);
 for(let i=0;i<26;i++){let x=-HX+i*(W+2*HX)/25+(previewRand(i+70)-.5)*200,rr=320+previewRand(i+71)*320;B(SHAPE.sphere,M4.t(x,-40,DECK_Z0-200-previewRand(i+72)*500),[rr,140+previewRand(i+73)*160,rr*.7],['#c7b5ef','#b9a2e8','#d6c3f2','#f0bcd8'][i%4],0)}
 for(let side of [-1,1])for(let i=0;i<9;i++){let z=r.yT+70+previewRand(i*3+side)*(r.yB-r.yT-140),d=TUNNEL_EXT+RAMP_LEN+80+i*110+previewRand(i)*60,x=side<0?-d:W+d;if(Math.abs(z-H/2)<MAIN_ROAD_HALF+SIDEWALK+50)continue;tree(x,z,.85,i+40+(side>0?20:0))}
 for(let i=0,x=30-G;x<W+G-30;i++,x+=60+previewRand(i+200)*70)B(SHAPE.ball,M4.t(x,6,r.yB+LOW_D*r.u+60+previewRand(i+201)*120),[22+previewRand(i+202)*16,16+previewRand(i+203)*8,20],['#62b45d','#7ccf6e','#ff9cc8'][i%3],.6)}

