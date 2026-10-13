// ---------- Vehicles ----------
// X39.10 pass 12: storybook die-cast toys, from three reference vehicles, front +x: the lemon taxi as a Checker Marathon,
// the ice-cream truck as a Mister Froggee step-van (cream over an orange band) and the sports car as a toy GT40 (mint,
// coral stripe, white roundels). Lengths and hitboxes are X39.03's; bodies stay inside them, and only wheels, mirrors,
// bumper guards and the van's loudspeaker stand up to about 3 u proud. The van stays under the bores' clearance bars.
// Each body panel is a loft (VEH_LOOK): rounded sections swept along x with real wheel arches, its livery painted in
// four views (each side, top, front and back) and baked into a texture over the loft's own UVs (loftBake); bumpers,
// lamps, grilles and roof props are the shared shapes. Every vehicle sits on a soft contact shadow, its hubs turn with
// the distance travelled and its body bobs a little. The van's lettering and mascot, mirrors, grille bars and hub
// detail are extras, dropped on Low. Hidden vehicles on the arena show as silhouettes in their telegraph colour.
const CAR_SIL={car:rgb('#ffd23f'),truck:rgb('#ff8a1e'),sport:rgb('#ffffff')};
const VC={taxi:'#ffcd3c',taxiLo:'#e6a72c',taxiLip:'#d3942a',seam:'#c9921f',chrome:'#e4e6ee',glass:'#46516f',glassHi:'#8597bd',well:'#2e2738',tyre:'#3a3045',grille:'#3b3446',
 van:'#fbf2e2',band:'#f6893a',bandLo:'#dd6e2c',trim:'#d3c8b6',vanSeam:'#cdbfa6',teal:'#1f8a83',brand:'#e0353d',menu:'#4f74c9',
 gt:'#7fdcb5',gtLo:'#5fbd97',gtSeam:'#55ae8a',coral:'#ff7b64',white:'#fbf7ee',ink:'#2a1e33',lamp:'#fff6cf',tail:'#e8424f',amber:'#ffb63c',cone:'#e3b06a',swirl:'#fff1d8',pink:'#ff9ec2',rate:'#f4ecd6'};
// A monotone cubic through [x, y] points (no overshoot), flat beyond the ends.
function monoCurve(pts){let n=pts.length,X=pts.map(p=>p[0]),Y=pts.map(p=>p[1]),d=[],m=[];for(let i=0;i<n-1;i++)d.push((Y[i+1]-Y[i])/(X[i+1]-X[i]));m[0]=d[0];m[n-1]=d[n-2];for(let i=1;i<n-1;i++)m[i]=d[i-1]*d[i]<=0?0:(d[i-1]+d[i])/2;
 for(let i=0;i<n-1;i++){if(!d[i]){m[i]=m[i+1]=0;continue}let a=m[i]/d[i],b=m[i+1]/d[i],s=a*a+b*b;if(s>9){let t=3/Math.sqrt(s);m[i]=t*a*d[i];m[i+1]=t*b*d[i]}}
 return x=>{if(x<=X[0])return Y[0];if(x>=X[n-1])return Y[n-1];let i=0;while(x>X[i+1])i++;let h=X[i+1]-X[i],t=(x-X[i])/h,t2=t*t,t3=t2*t;return(2*t3-3*t2+1)*Y[i]+(t3-2*t2+t)*h*m[i]+(3*t2-2*t3)*Y[i+1]+(t3-t2)*h*m[i+1]}}
// A sill at height sill, cut by a round arch of radius R over each wheel [x, r, R].
function archY(x,sill,arches){let y=sill;for(let [xw,r,R] of arches){let d=x-xw;if(Math.abs(d)<R)y=Math.max(y,r+Math.sqrt(R*R-d*d))}return y}
// A loft: sections swept along x from x0 to x1, each a rounded rectangle (corner radius r[0] of the half-size below,
// r[1] above) of half-width w(x) between heights y0(x) and y1(x), centred on z = zc and narrowed toward its top by
// taper, closed at each end by a cap cap[0] (behind) or cap[1] (in front) long, shaped by ce (1 a dome, toward 0 a flat
// end with rounded edges). g grows every dimension by g, for the outline hull. u runs along x over the caps, v once
// round each section from its underside by arc length, so a livery keeps its proportions all round. The hull rounds
// each corner more coarsely.
function loftRing(sp){if(sp.ring)return sp.ring;let [rb,rt]=sp.r,h=Math.PI/2,S=[['L',[0,-1],[1-rb,-1]],['A',[1-rb,-1+rb],rb,-h,0],['L',[1,-1+rb],[1,1-rt]],['A',[1-rt,1-rt],rt,0,h],['L',[1-rt,1],[rt-1,1]],
  ['A',[rt-1,1-rt],rt,h,2*h],['L',[-1,1-rt],[-1,rb-1]],['A',[rb-1,rb-1],rb,2*h,3*h],['L',[rb-1,-1],[0,-1]]].map(g=>({g,l:g[0]==='L'?Math.hypot(g[2][0]-g[1][0],g[2][1]-g[1][1]):g[2]*h})),tot=S.reduce((a,q)=>a+q.l,0),acc=0;
 for(let q of S){q.a=acc/tot;acc+=q.l;q.b=acc/tot}let ts=n=>{let o=[];for(let q of S){if(q.l<=0)continue;let k=q.g[0]==='A'?n:1;for(let i=0;i<k;i++)o.push(q.a+(q.b-q.a)*i/k)}o.push(1);return o};return sp.ring={S,ts:ts(3),tsO:ts(2)}}
// A section's point at t (0..1 round from its underside) as [cy, cz], each from -1 to 1.
function seCS(sp,t){let {S}=loftRing(sp);t=((t%1)+1)%1;for(let q of S){if(t>q.b&&q!==S[S.length-1]||q.l<=0)continue;let f=(t-q.a)/((q.b-q.a)||1),g=q.g;
  if(g[0]==='L')return[g[1][1]+(g[2][1]-g[1][1])*f,g[1][0]+(g[2][0]-g[1][0])*f];let an=g[3]+(g[4]-g[3])*f;return[g[1][1]+g[2]*Math.sin(an),g[1][0]+g[2]*Math.cos(an)]}return[-1,0]}
function loftAt(sp,x,g=0){let X=Math.min(sp.x1,Math.max(sp.x0,x)),y0=sp.y0(X),y1=sp.y1(X),s=1,px=x;
 for(let [k,end,dir] of [[0,sp.x0,-1],[1,sp.x1,1]])if((x-end)*dir>0){let d=Math.min(1,(x-end)*dir/sp.cap[k]),sn=d**(1/sp.ce[k]);s=Math.max(0,1-sn*sn)**(sp.ce[k]/2);px=end+dir*(sp.cap[k]+g)*d}
 return{x:px,yc:(y0+y1)/2,hh:(y1-y0)/2+g,w:sp.w(X)+g,s}}
function loftPt(sp,L,cy,cz){return[L.x,L.yc+cy*L.hh*L.s,(sp.zc||0)+cz*L.w*L.s*(1-(sp.taper||0)*(cy+1)/2)]}
function loftPrep(sp){if(sp.us)return;let xs=[];for(let x=sp.x0;x<sp.x1;x+=sp.step||4)xs.push(x);for(let [a,,R] of sp.ar||[])for(let x=a-R;x<=a+R+.01;x+=R/5)xs.push(x);xs.push(sp.x1,...(sp.xs||[]).filter(x=>x>sp.x0&&x<sp.x1));xs=[...new Set(xs.map(v=>+v.toFixed(3)))].sort((a,b)=>a-b);
 let D=[.45,.75,.92,1];sp.us=[...D.slice().reverse().map(d=>sp.x0-sp.cap[0]*d),...xs,...D.map(d=>sp.x1+sp.cap[1]*d)];sp.ua=sp.x0-sp.cap[0];sp.ul=sp.x1+sp.cap[1]-sp.ua}
function loftGeo(sp,g){loftPrep(sp);let ts=g>0?loftRing(sp).tsO:loftRing(sp).ts,N=ts.length-1,G=geo(),cs=ts.map(t=>seCS(sp,t)),R=sp.us.length,S=N+1,tips=[];
 for(let i=0;i<R;i++){let L=loftAt(sp,sp.us[i],g);if(L.s===0)tips.push(i);for(let j=0;j<=N;j++){G.p.push(...loftPt(sp,L,cs[j][0],cs[j][1]));G.n.push(0,0,0);G.c.push(1,1,1);G.uv.push((sp.us[i]-sp.ua)/sp.ul,ts[j])}}
 for(let i=0;i<R-1;i++)for(let j=0;j<N;j++){let a=i*S+j,b=a+S,c=b+1,d=a+1;G.i.push(a,b,c,a,c,d)}
 let P=G.p,Nn=G.n,v=k=>[P[k*3],P[k*3+1],P[k*3+2]];for(let k=0;k<G.i.length;k+=3){let [a,b,c]=[G.i[k],G.i[k+1],G.i[k+2]],n=cross3(sub3(v(b),v(a)),sub3(v(c),v(a)));for(let q of [a,b,c])for(let t=0;t<3;t++)Nn[q*3+t]+=n[t]}
 let addTo=(ks)=>{let s=[0,0,0];for(let q of ks)for(let t=0;t<3;t++)s[t]+=Nn[q*3+t];for(let q of ks)for(let t=0;t<3;t++)Nn[q*3+t]=s[t]};
 for(let i=0;i<R;i++)addTo(tips.includes(i)?Array.from({length:S},(_,j)=>i*S+j):[i*S,i*S+N]);
 for(let k=0;k<Nn.length;k+=3){let l=Math.hypot(Nn[k],Nn[k+1],Nn[k+2])||1;Nn[k]/=l;Nn[k+1]/=l;Nn[k+2]/=l}return G}
// Bakes a loft's livery: sp.paint draws each view in world units on a canvas (R and L: the sides, x along and y up, as
// seen from that side; T: the top, x along and z down; F and B: the front and back, z across and y up, as seen from in
// front and behind), and each texel takes the colour of the view its surface faces most; the underside is the wheel
// wells' dark. low leaves out what sp.paint marks as an extra.
function loftBake(sp,low){loftPrep(sp);let lk=sp.look,k=lk.k,X0=lk.X0,X1=lk.X1,Z0=-26,Z1=26,Yt=lk.Yt,V={},
  mk=(v,w,h,tf)=>{let c=document.createElement('canvas');c.width=Math.ceil(w*k);c.height=Math.ceil(h*k);let x=c.getContext('2d');x.setTransform(...tf);x.lineJoin=x.lineCap='round';sp.paint(x,v,low);V[v]={d:x.getImageData(0,0,c.width,c.height).data,w:c.width,h:c.height}};
 mk('R',X1-X0,Yt,[k,0,0,-k,-X0*k,Yt*k]);mk('L',X1-X0,Yt,[-k,0,0,-k,X1*k,Yt*k]);mk('T',X1-X0,Z1-Z0,[k,0,0,k,-X0*k,-Z0*k]);mk('F',Z1-Z0,Yt,[-k,0,0,-k,Z1*k,Yt*k]);mk('B',Z1-Z0,Yt,[k,0,0,-k,-Z0*k,Yt*k]);
 let W=Math.min(1024,Math.ceil(sp.ul*(sp.ku||6))),H=sp.kv||256,cv=document.createElement('canvas');cv.width=W;cv.height=H;let cx=cv.getContext('2d'),img=cx.createImageData(W,H),o=img.data,well=colA(VC.well).map(c=>Math.round(c*255)),
  rows=Array.from({length:H},(_,j)=>{let t=(j+.5)/H;return[seCS(sp,t),seCS(sp,t+.002)]}),xm=(sp.x0+sp.x1)/2;
 for(let i=0;i<W;i++){let u=sp.ua+(i+.5)/W*sp.ul,du=u+.08>sp.ua+sp.ul?-.08:.08,A=loftAt(sp,u),Bx=loftAt(sp,u+du);
  for(let j=0;j<H;j++){let [c0,c1]=rows[j],p=loftPt(sp,A,c0[0],c0[1]),n=cross3(sub3(loftPt(sp,Bx,c0[0],c0[1]),p),sub3(loftPt(sp,A,c1[0],c1[1]),p)).map(v=>v*Math.sign(du)),l=Math.hypot(...n),
    ax=l>1e-6?Math.abs(n[0])/l:1,ny=l>1e-6?n[1]/l:0,az=l>1e-6?Math.abs(n[2])/l:0,col=well,view=null,px=0,py=0,[x,y,z]=p;
   if(ax>=Math.abs(ny)&&ax>=az){let f=l>1e-6?n[0]>0:x>xm;view=f?'F':'B';px=f?(Z1-z)*k:(z-Z0)*k;py=(Yt-y)*k}
   else if(ny>=az){view='T';px=(x-X0)*k;py=(z-Z0)*k}
   else if(-ny<az){let r=n[2]>=0;view=r?'R':'L';px=r?(x-X0)*k:(X1-x)*k;py=(Yt-y)*k}
   if(view){let s=V[view],q=(Math.min(s.h-1,Math.max(0,py|0))*s.w+Math.min(s.w-1,Math.max(0,px|0)))*4;col=[s.d[q],s.d[q+1],s.d[q+2]]}
   let q=(j*W+i)*4;o[q]=col[0];o[q+1]=col[1];o[q+2]=col[2];o[q+3]=255}}
 cx.putImageData(img,0,0);return makeTex(cv,true)}
// Livery helpers, in a view's world units. up() draws f in a frame at (a, b) that reads upright from the viewer, y down.
const VP={
 rect(x,a,b,c,d,col){x.fillStyle=col;x.fillRect(Math.min(a,c),Math.min(b,d),Math.abs(c-a),Math.abs(d-b))},
 fill(x,col){x.fillStyle=col;x.fillRect(-300,-300,600,600)},
 poly(x,pts,col,stroke,lw){x.beginPath();pts.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.closePath();if(col){x.fillStyle=col;x.fill()}if(stroke){x.strokeStyle=stroke;x.lineWidth=lw;x.stroke()}},
 box(x,a,b,c,d,col,stroke,lw){VP.poly(x,[[a,b],[c,b],[c,d],[a,d]],col,stroke,lw)},
 line(x,a,b,c,d,col,lw){x.strokeStyle=col;x.lineWidth=lw;x.beginPath();x.moveTo(a,b);x.lineTo(c,d);x.stroke()},
 circ(x,a,b,r,col,stroke,lw){x.beginPath();x.arc(a,b,r,0,TAU);if(col){x.fillStyle=col;x.fill()}if(stroke){x.strokeStyle=stroke;x.lineWidth=lw;x.stroke()}},
 // A pane of glass with one pale reflection streak across it and a frame.
 glass(x,pts,frame,lw=.6){VP.poly(x,pts,VC.glass);let xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),a=Math.min(...xs),b=Math.max(...xs),c=Math.min(...ys),d=Math.max(...ys),w=b-a;
  x.save();VP.poly(x,pts,null);x.clip();x.globalAlpha=.55;VP.poly(x,[[a+w*.22,c],[a+w*.42,c],[a+w*.62,d],[a+w*.42,d]],VC.glassHi);x.globalAlpha=.3;VP.poly(x,[[a+w*.5,c],[a+w*.56,c],[a+w*.76,d],[a+w*.7,d]],VC.glassHi);x.restore();if(frame)VP.poly(x,pts,null,frame,lw)},
 checker(x,a,b,c,d,sq,rows){for(let r=0;r<rows;r++)for(let i=0,s=a;s<b-.01;i++,s+=sq)VP.rect(x,s,c+(d-c)*r/rows,Math.min(b,s+sq),c+(d-c)*(r+1)/rows,(i+r)%2?VC.white:VC.ink)},
 up(x,v,a,b,f){let s={R:[1,-1],L:[-1,-1],T:[1,1],F:[-1,-1],B:[1,-1]}[v];x.save();x.translate(a,b);x.scale(s[0],s[1]);f(x);x.restore()},
 text(x,v,a,b,str,font,col,sp=0){VP.up(x,v,a,b,c=>{c.font=font;c.fillStyle=col;c.textAlign='center';c.textBaseline='middle';if(sp)c.letterSpacing=sp+'px';c.fillText(str,0,0)})}};
const SIDE=v=>v==='R'||v==='L';
// Mister Froggee's mascot: a soft-serve cone with a frog's face on its swirl and a red bow tie, centred on the origin,
// y down, about 21 u tall.
function froggeeMascot(c){let P=VP.poly;P(c,[[-4.6,1],[4.6,1],[0,11]],VC.cone,'#b98a4c',.5);for(let i=-2;i<=2;i++)VP.line(c,i*1.8-1.4,2,i*1.8+1.6,7.5,'#c99a5c',.35);
 for(let [y,rx,ry] of [[-.4,5.8,2.6],[-3.8,4.6,2.4],[-6.8,3.3,2.1]]){c.beginPath();c.ellipse(0,y,rx,ry,0,0,TAU);c.fillStyle=VC.swirl;c.fill();c.strokeStyle='#dcc6a0';c.lineWidth=.45;c.stroke()}
 c.beginPath();c.moveTo(.6,-8.6);c.quadraticCurveTo(2.6,-10.4,.9,-11.2);c.strokeStyle='#dcc6a0';c.lineWidth=1;c.stroke();
 for(let s of [-1,1]){VP.circ(c,s*2.1,-8.4,1.7,'#7ccf6a','#4e9a45',.4);VP.circ(c,s*2.1,-8.5,1.05,'#fff');VP.circ(c,s*2.2,-8.4,.5,VC.ink)}
 c.beginPath();c.arc(0,-3.2,2.2,.2,Math.PI-.2);c.strokeStyle=VC.ink;c.lineWidth=.45;c.stroke();VP.circ(c,0,-1.6,.5,'#ff8fae');
 P(c,[[0,1.3],[-2.6,-.1],[-2.6,2.7]],'#e0353d');P(c,[[0,1.3],[2.6,-.1],[2.6,2.7]],'#e0353d');VP.circ(c,0,1.3,.7,'#b8242c')}
// Each vehicle's view box (k pixels per u while painting) and its lofts.
const VEH_LOOK=(()=>{
 const TX={k:8,X0:-50,X1:50,Yt:52},GT={k:10,X0:-50,X1:50,Yt:34},VN={k:6,X0:-94,X1:94,Yt:72};
 const tW=[[27,8.4,11.6],[-27,8.4,11.6]],gW=[[27,8.2,10.6],[-26,8.8,11.2]],vW=[[56,11,14.4],[-56,11,14.4]];
 const taxiBody={look:TX,x0:-40.5,x1:40.5,cap:[3.5,3.5],ce:[.5,.45],r:[.4,.5],ar:tW,y0:x=>archY(x,6.6,tW),y1:monoCurve([[-40.5,23.4],[-28,24.6],[-20,25.2],[14,25.2],[24,24.4],[40.5,23]]),w:x=>21-.8*(Math.abs(x)/40.5)**4,base:VC.taxi,
  paint(x,v){VP.fill(x,VC.taxi);
   if(SIDE(v)){VP.rect(x,-60,0,60,9.8,VC.taxiLo);VP.rect(x,-60,9.8,60,10.4,'#f0bc3a');VP.checker(x,-39,39,19.4,23,1.8,2);
    for(let a of [13.2,-3.6,-19.4])VP.line(x,a,9,a,25.5,VC.seam,.4);for(let a of [9.6,-7.4])VP.rect(x,a,17.4,a+2.4,18.3,VC.chrome);
    for(let [a,r,R] of tW){x.beginPath();x.arc(a,r,R+.5,0,Math.PI);x.strokeStyle=VC.taxiLip;x.lineWidth=1.1;x.stroke()}
    VP.box(x,-16.6,11.6,-11.2,16.4,VC.rate,VC.seam,.25);for(let i=0;i<3;i++)VP.rect(x,-15.8,13+i*1.2,-12,13.4+i*1.2,'#8a7a63')}
   if(v==='T'){for(let s of [-1,1]){VP.line(x,15,s*13.6,40,s*12.8,VC.seam,.35);VP.line(x,-26,s*13.6,-40,s*13,VC.seam,.35)}VP.line(x,15,-13.6,15,13.6,VC.seam,.35);VP.line(x,-26,-13.6,-26,13.6,VC.seam,.35)}
   if(v==='F'||v==='B')VP.rect(x,-60,0,60,9.8,VC.taxiLo)}};
 const taxiCab={look:TX,x0:-22,x1:11,cap:[3.5,3.5],ce:[.6,.6],r:[.3,.38],taper:.18,y0:()=>23,y1:monoCurve([[-22,27],[-17.5,39.4],[-15,40.2],[2,40.2],[4.2,39.2],[11,28]]),w:()=>18.6,base:VC.taxi,
  paint(x,v){VP.fill(x,VC.taxi);
   if(SIDE(v)){VP.glass(x,[[-3,26.6],[7.6,26.6],[2.4,38.4],[-3,38.4]],VC.chrome);VP.glass(x,[[-17,26.6],[-5,26.6],[-5,38.4],[-15.6,38.4]],VC.chrome);VP.checker(x,-15.4,2.6,38.9,40.4,1.5,1)}
   if(v==='T'){VP.glass(x,[[3.6,-13],[16,-14.2],[16,14.2],[3.6,13]],VC.chrome);VP.glass(x,[[-15.8,-12.4],[-28,-13.4],[-28,13.4],[-15.8,12.4]],VC.chrome);for(let s of [-1,1])VP.checker(x,-15,2.6,s*12.1-.8,s*12.1+.8,1.5,1)}
   if(v==='F')VP.glass(x,[[-14.2,26.4],[14.2,26.4],[12.6,39.6],[-12.6,39.6]],VC.chrome);
   if(v==='B')VP.glass(x,[[-13.4,27],[13.4,27],[12,38.8],[-12,38.8]],VC.chrome)}};
 const gtW=x=>19.4+1.6*Math.exp(-(((x-27)/9)**2))+1.6*Math.exp(-(((x+26)/10)**2))-(x>33?(x-33)*.2:0);
 const gtBody={look:GT,x0:-42.6,x1:40.4,cap:[1.4,3.6],ce:[.3,.8],r:[.45,.8],taper:.1,ku:9,ar:gW,y0:x=>archY(x,5.2,gW),y1:monoCurve([[-42.6,18.4],[-36,19.4],[-26,19.6],[-13,18.6],[-9,17.6],[12,17.4],[20,16],[32,13.6],[40.4,11]]),w:gtW,base:VC.gt,
  paint(x,v){VP.fill(x,VC.gt);
   if(SIDE(v)){VP.rect(x,-60,0,60,8,VC.gtLo);for(let a of [8.2,-9.4])VP.line(x,a,6,a,18,VC.gtSeam,.4);VP.circ(x,-.6,11.8,5,VC.white,VC.gtSeam,.3);VP.text(x,v,-.6,12.1,'7','900 7.4px "Arial Black",Arial,sans-serif',VC.ink);
    x.beginPath();x.ellipse(-12.6,13.4,3.2,1.9,0,0,TAU);x.fillStyle=VC.well;x.fill();
    for(let [a,r,R] of gW){x.beginPath();x.arc(a,r,R+.5,0,Math.PI);x.strokeStyle=VC.gtSeam;x.lineWidth=1;x.stroke()}}
   if(v==='T'){VP.rect(x,-60,-5,60,5,VC.coral);VP.circ(x,30.6,0,5,VC.white,VC.gtSeam,.3);VP.text(x,v,30.6,.3,'7','900 7.4px "Arial Black",Arial,sans-serif',VC.ink);
    for(let s of [-1,1])for(let i=0;i<5;i++)VP.rect(x,-34+i*3.6,s*6.4,-32.6+i*3.6,s*10.8,'#3d3550')}
   if(v==='F'){VP.rect(x,-5,0,5,40,VC.coral);x.beginPath();x.ellipse(0,7.4,10,2.6,0,0,TAU);x.fillStyle=VC.well;x.fill()}
   if(v==='B'){VP.rect(x,-60,0,60,8,VC.gtLo);VP.rect(x,-5,8,5,40,VC.coral)}}};
 const gtWing=(zc,x0,x1,cap,y0,y1,w)=>({look:GT,x0,x1,cap,ce:[.8,.8],r:[.7,.85],taper:.15,zc,y0:()=>y0,y1:monoCurve(y1),w:()=>w,base:VC.gt,
  paint(x,v){VP.fill(x,VC.gt);if(SIDE(v))VP.rect(x,-60,0,60,8,VC.gtLo);
   if(v==='T')for(let s of [-1,1]){x.beginPath();x.ellipse(35,s*14.2,4.6,3.1,0,0,TAU);x.fillStyle=VC.glass;x.fill();x.beginPath();x.ellipse(34,s*14.2-1,2,.8,0,0,TAU);x.fillStyle=VC.glassHi;x.fill()}}});
 const gtCab={look:GT,x0:-11,x1:4,cap:[4,7],ce:[.7,.6],r:[.5,.6],taper:.32,y0:()=>15.5,y1:monoCurve([[-11,24.2],[-7,26.2],[-1,26.2],[4,23.4]]),w:()=>15.8,base:VC.gt,
  paint(x,v){VP.fill(x,VC.gt);
   if(SIDE(v)){VP.glass(x,[[-7.6,18.8],[4.4,18.8],[1.2,25],[-6.2,25.2]],VC.gtSeam,.5);VP.line(x,8.2,15,4.6,25,VC.gtSeam,.4);VP.line(x,-9.4,15,-8,25.4,VC.gtSeam,.4)}
   if(v==='T'){VP.rect(x,-60,-5,60,5,VC.coral);VP.glass(x,[[3,-11.4],[12,-12.6],[12,12.6],[3,11.4]],VC.gtSeam,.5);for(let s of [-1,1])VP.line(x,-7,s*7.8,3,s*8.4,VC.gtSeam,.4);VP.glass(x,[[-11.6,-6.4],[-16,-7],[-16,7],[-11.6,6.4]],VC.gtSeam,.4)}
   if(v==='F')VP.glass(x,[[-12.4,16.6],[12.4,16.6],[10.6,25.6],[-10.6,25.6]],VC.gtSeam,.5);
   if(v==='B')VP.glass(x,[[-6.6,19],[6.6,19],[6,24],[-6,24]],VC.gtSeam,.4)}};
 const vanY1=monoCurve([[-85,60],[60,60],[61.4,58.6],[62.4,55],[67.6,38.6],[76,35.2],[84,31.4]]);
 const van={look:VN,x0:-85,x1:84,cap:[3,4],ce:[.35,.5],r:[.2,.32],taper:.03,step:4,ku:6,kv:512,ar:vW,xs:[59,60,61.4,62.4,64,66,67.6],y0:x=>archY(x,9,vW),y1:vanY1,w:x=>x>68?21-(x-68)*.05:21,base:VC.van,
  paint(x,v,low){VP.fill(x,VC.van);
   if(SIDE(v)){VP.rect(x,-100,0,100,31,VC.band);VP.rect(x,-100,0,100,12.4,VC.bandLo);VP.rect(x,-100,31,100,31.9,VC.trim);
    for(let [a,r,R] of vW){x.beginPath();x.arc(a,r,R+.6,0,Math.PI);x.strokeStyle=VC.bandLo;x.lineWidth=1.2;x.stroke()}
    // The serving window: the menu board and the sliding glass under an awning rail.
    VP.box(x,-46,38,-8,56.6,'#e2d6c0',VC.vanSeam,.4);VP.rect(x,-47,57.2,-7,58.2,'#cfc4b0');VP.rect(x,-44.6,39.4,-26.8,55.2,VC.menu);VP.glass(x,[[-25.4,39.4],[-9.4,39.4],[-9.4,55.2],[-25.4,55.2]]);VP.line(x,-17.4,39.4,-17.4,55.2,VC.trim,.7);
    if(!low)for(let r=0;r<2;r++)for(let i=0;i<3;i++){let a=-41.6+i*5.9,b=43.4+r*7.4;VP.poly(x,[[a-1.4,b+2.4],[a+1.4,b+2.4],[a,b-1.8]],VC.cone);VP.circ(x,a,b+3.4,1.6,[VC.swirl,VC.pink,'#a8e0c4'][(i+r)%3])}
    // The cab door with its window, handle and step, and the quarter window behind the windscreen.
    VP.box(x,29,12.6,45.4,57.6,null,VC.vanSeam,.45);VP.glass(x,[[31.4,40],[43.4,40],[43.4,55.2],[31.4,55.2]],VC.chrome);VP.rect(x,31.6,34.6,33.8,35.5,VC.chrome);VP.rect(x,30,9,44.6,12.2,VC.well);
    VP.glass(x,[[47.6,41],[59.6,41],[59.6,55.6],[47.6,55.6]],VC.chrome);
    if(!low){VP.text(x,v,-24,34.7,'SUNDAES · SHAKES · CONES','900 3.9px "Arial Black",Arial,sans-serif',VC.teal,.3);VP.text(x,v,9.6,52.6,'Mister Froggee','italic 700 7.6px "Brush Script MT","Segoe Script",cursive',VC.brand);VP.up(x,v,-63,45.6,froggeeMascot)}}
   if(v==='F'){VP.rect(x,-30,0,30,31,VC.band);VP.rect(x,-30,0,30,12.4,VC.bandLo);VP.rect(x,-30,31,30,31.9,VC.trim);for(let s of [-1,1])VP.glass(x,[[s*.9,38.8],[s*19,38.8],[s*18.6,55],[s*.9,55]],VC.chrome)}
   if(v==='T'){for(let s of [-1,1])VP.glass(x,[[62.6,s*.9],[67.4,s*.9],[67.4,s*19],[62.6,s*18.6]],VC.chrome);for(let a=-70;a<56;a+=28)VP.line(x,a,-20,a,20,'#ece0c8',.5)}
   if(v==='B'){VP.rect(x,-30,0,30,31,VC.band);VP.rect(x,-30,0,30,12.4,VC.bandLo);VP.rect(x,-30,31,30,31.9,VC.trim);VP.box(x,-15,12.6,15,57,null,VC.vanSeam,.45);VP.line(x,0,12.6,0,57,VC.vanSeam,.45);for(let s of [-1,1])VP.glass(x,[[s*2.4,44],[s*12.4,44],[s*12.4,54.4],[s*2.4,54.4]],VC.chrome)}}};
 return{car:[taxiBody,taxiCab],sport:[gtBody,gtCab,gtWing(14.2,14,36,[3,5],9,[[14,17.4],[22,19.6],[28,20],[36,16.5]],5.8),gtWing(-14.2,14,36,[3,5],9,[[14,17.4],[22,19.6],[28,20],[36,16.5]],5.8),
  gtWing(14.2,-38,-14,[3,5],11,[[-38,20.4],[-28,22.2],[-20,21.4],[-14,19]],6.6),gtWing(-14.2,-38,-14,[3,5],11,[[-38,20.4],[-28,22.2],[-20,21.4],[-14,19]],6.6)],truck:[van],vanVisor:vanY1}})();
// Each vehicle's fixed parts in its body frame, through addM(shape, matrix, size, colour, e) (add places a part at x,
// y, z): e.rot turns the part, e.flat leaves it unlit (lamps), e.ow is its outline as a share of the ink's and e.x
// marks an extra, left out on Low.
function vehParts(type,addM){let add=(sh,x,y,z,d,c,e={})=>addM(sh,e.rot?M4.ch(M4.t(x,y,z),e.rot):M4.t(x,y,z),d,c,e),RZ=M4.rz(Math.PI/2);
 if(type==='truck'){add(SHAPE.rbox,88.2,10.2,0,[4.8,6.4,44.6],VC.band);add(SHAPE.rbox,-88,10.2,0,[4.4,6,44],VC.band);for(let s of [-1,1])add(SHAPE.rboxS,-87.8,19,s*17.4,[1.4,7,3.6],VC.tail,{ow:.5});
  add(SHAPE.rboxS,87.4,21.6,0,[1.4,13.4,26.4],VC.chrome);for(let y of [18.6,24.6])add(SHAPE.rboxS,87.9,y,0,[1.2,4.4,23.4],VC.grille,{ow:0});
  for(let s of [-1,1]){add(SHAPE.cyl,87.4,21.6,s*16.8,[3.2,1.4,3.2],VC.chrome,{rot:RZ,ow:.5});add(SHAPE.ball,88.2,21.6,s*16.8,[1,2.5,2.5],VC.lamp,{flat:true,ow:.4})}
  // The roof: the air-conditioning unit, the loudspeaker on its post and the soft-serve cone leaning back over the rear.
  add(SHAPE.rbox,12,64.2,0,[24,8.6,27],'#f4efe6');for(let i=0;i<5;i++)add(SHAPE.box,3.6+i*4.2,68.6,0,[1.8,.5,21],'#c9bfae',{ow:0,x:1});
  add(SHAPE.cyl,47,62.6,-10,[.9,5.2,.9],VC.chrome,{ow:.5});add(SHAPE.frustum,50.2,66,-10,[3.6,9,3.6],'#ebe8f0',{rot:RZ});add(SHAPE.cyl,54.6,66,-10,[3.4,.6,3.4],'#9d97a9',{rot:RZ,ow:0});
  for(let z of [-3.4,0,3.4])add(SHAPE.ball,60.4,60.6,z,[1,1,1],VC.amber,{flat:true,ow:.4,x:1});for(let s of [-1,1]){add(SHAPE.box,64.6,50,s*22,[.8,.8,2.6],VC.chrome,{ow:.4,x:1});add(SHAPE.rboxS,65,46.4,s*22.8,[1.6,8,2.4],VC.chrome,{ow:.5,x:1})}
  let C=M4.ch(M4.t(-48,63.6,0),M4.rz(1.22));add(SHAPE.cyl,-48,62,0,[1.3,4,1.3],VC.chrome,{ow:.5});addM(SHAPE.cone,M4.ch(C,M4.t(0,8,0),M4.rx(Math.PI)),[6.4,16,6.4],VC.cone);
  for(let [y,r,h,c] of [[16.6,7,3.4,VC.swirl],[19.8,5.6,3,VC.pink],[22.6,4.2,2.8,VC.swirl]])addM(SHAPE.ball,M4.mul(C,M4.t(0,y,0)),[r,h,r],c);addM(SHAPE.ball,M4.ch(C,M4.t(.6,25,0),M4.rz(-.6)),[1.8,2.6,1.8],VC.pink)}
 else if(type==='sport'){add(SHAPE.ball,43.2,7.6,0,[2.4,3.2,11],VC.well,{ow:.5});for(let s of [-1,1]){add(SHAPE.ball,39.6,15.4,s*14.2,[1.8,2.2,2.8],VC.lamp,{flat:true,ow:.4});for(let z of [15.4,11])add(SHAPE.ball,-43.6,15,s*z,[1,1.9,1.9],VC.tail,{flat:true,ow:.4})}
  for(let s of [-1,1]){add(SHAPE.cyl,-44,8.6,s*4.4,[1.3,2.6,1.3],VC.chrome,{rot:RZ,ow:.4,x:1});add(SHAPE.ball,6.4,19.4,s*18.4,[2,1.2,1.1],VC.gt,{ow:.5,x:1})}}
 else{add(SHAPE.rboxS,-5,41.8,0,[13,3.4,7],'#f7f0dc');add(SHAPE.rboxS,-5,44.4,0,[10.4,3,5.6],VC.amber);
  add(SHAPE.rbox,43.6,9.6,0,[4.6,4.8,43],VC.chrome);add(SHAPE.rbox,-43.6,9.6,0,[4.2,4.4,42],VC.chrome);for(let s of [-1,1]){add(SHAPE.rboxS,45.2,12.6,s*9,[2.8,8.4,2.8],VC.chrome);add(SHAPE.rboxS,-43.4,18.2,s*16.8,[1.4,5.2,3.4],VC.tail,{ow:.5})}
  add(SHAPE.rboxS,43.3,16.8,0,[1.4,8.6,16.6],VC.chrome);add(SHAPE.rboxS,43.8,16.8,0,[1.2,6.6,14.4],VC.grille,{ow:0});
  for(let z of [-5.4,-1.8,1.8,5.4])add(SHAPE.box,44.4,16.8,z,[.6,6.6,.5],VC.chrome,{ow:0,x:1});for(let y of [15.1,18.5])add(SHAPE.box,44.4,y,0,[.6,.5,14.4],VC.chrome,{ow:0,x:1});
  for(let s of [-1,1]){add(SHAPE.rboxS,44,12.6,s*14,[.8,1.6,3],VC.amber,{ow:0,x:1});add(SHAPE.box,9,26.2,s*21.2,[1,.8,1.6],VC.chrome,{ow:.4,x:1});add(SHAPE.rboxS,9,27,s*22,[1.8,1.6,2],VC.chrome,{ow:.5,x:1})}
  for(let s of [-1,1])for(let z of [11.7,16.4]){add(SHAPE.cyl,43.3,17.4,s*z,[2.6,1.4,2.6],VC.chrome,{rot:RZ,ow:.5});add(SHAPE.ball,44.1,17.4,s*z,[.9,2,2],VC.lamp,{flat:true,ow:.4})}}}
// The wheels: [x, radius] of each axle, the track (z), the tyre's width and the hub's colour, with n holes or ribs.
const VEH_WHEELS={truck:{at:[[56,11],[-56,11]],z:16.4,wd:7.4,hub:VC.band,n:6,hole:VC.well},sport:{at:[[27,8.2],[-26,8.8]],z:16.4,wd:7,hub:VC.coral,n:5,hole:VC.well},car:{at:[[27,8.4],[-27,8.4]],z:16.6,wd:6.4,hub:VC.chrome,n:3,hole:'#9b98ad',ribs:true}};
// A hub on side s, in its wheel's frame: the disc in the hub's colour, the holes or ribs (an extra) and a chrome cap.
function vehHub(type,r,s,addM){let h=VEH_WHEELS[type],RX=M4.rx(Math.PI/2),f=s*(h.wd/2);addM(SHAPE.cyl,M4.mul(M4.t(0,0,f+s*.2),RX),[r*.62,1,r*.62],h.hub,{ow:.5});
 for(let i=0;i<h.n;i++){let a=i/h.n*TAU;if(h.ribs)addM(SHAPE.box,M4.ch(M4.t(Math.cos(a)*r*.36,Math.sin(a)*r*.36,f+s*.75),M4.rz(a)),[r*.4,r*.07,.4],h.hole,{ow:0,x:1});else addM(SHAPE.dot,M4.mul(M4.t(Math.cos(a)*r*.37,Math.sin(a)*r*.37,f+s*.75),RX),[r*.11,.5,r*.11],h.hole,{ow:0,x:1})}
 addM(SHAPE.dot,M4.mul(M4.t(0,0,f+s*.8),RX),[r*.16,.7,r*.16],VC.chrome,{ow:.4})}
// Bakes parts into one lit mesh and one unlit, each with its outline hull in each part's darker shade, at outline
// width ow; kept on the current context by key and rebuilt when the width changes.
function vehBaked(key,ow,lo,emit){let K=R3.vk.baked,k=key+'|'+(lo?1:0),o=K[k];if(o&&o.ow===ow)return o;if(o)for(let q of [o.lit,o.flat])if(q){freeMesh(q.mesh);freeMesh(q.hull)}
 let G=[[geo(),geo()],[geo(),geo()]];emit((sh,m,d,c,e={})=>{if(e.x&&lo)return;let w=e.ow==null?ow:ow*e.ow,g=G[e.flat?1:0];bake(g[0],w>0?g[1]:null,sh,m,d,typeof c==='string'?rgb(c):c,w)});
 let up=g=>g[0].i.length?{mesh:upload(g[0]),hull:g[1].i.length?upload(g[1]):null}:null;return K[k]={ow,lit:up(G[0]),flat:up(G[1])}}
// The current context's lofts per vehicle type (mesh, livery textures full and Low, and the outline hull at the
// current width) and its baked parts, built once; prepVehicles warms the liveries with the town.
function vehicleKit(){return R3.vk??={baked:{},...Object.fromEntries(['car','truck','sport'].map(t=>[t,VEH_LOOK[t].map(sp=>({sp,mesh:upload(loftGeo(sp,0)),ink:olOf(rgb(sp.base)),hull:null,ow:-1,tex:null,low:null}))]))}}
function prepVehicles(){if(R3.vkWarm)return;R3.vkWarm=true;let k=vehicleKit();for(let t of ['car','truck','sport'])for(let e of k[t])e.tex??=loftBake(e.sp,false)}
// The van's brand across the visor over its windscreen, on a clear canvas.
function vanBrandTex(){if(R3.vanBrand)return R3.vanBrand;let c=document.createElement('canvas');c.width=640;c.height=96;let x=c.getContext('2d');x.font='italic 700 78px "Brush Script MT","Segoe Script",cursive';x.textAlign='center';x.textBaseline='middle';
 x.lineWidth=6;x.strokeStyle=VC.van;x.strokeText('Mister Froggee',320,52);x.fillStyle=VC.brand;x.fillText('Mister Froggee',320,52);return R3.vanBrand=makeTex(c,true)}
function car3D(list,car){let type=car.type||'car',L=VEHICLES[type].length,w=CAR_WIDTH,lo=lowQuality(),kit=vehicleKit()[type],dist=car.progress??car.x??0,ow=INKW(),
  M=M4.ch(M4.t(car.x,rampY(car.x),car.y),M4.ry(-car.angle),M4.rz(Math.atan(rampSlope(car.x)*Math.cos(car.angle||0)))),B=M4.mul(M,M4.t(0,.3*Math.sin(dist*.13)+.15*Math.sin(dist*.31+1.7),0)),
  sil=!car.menu&&carOnArena(car)&&car.x>-TUNNEL_EXT-10&&car.x<W+TUNNEL_EXT+10?CAR_SIL[type]:null,
  ent=(q,m,o)=>{if(q)PM(list,q.mesh,q.hull,m,q.hull?m:null,WHITE4,{pass:'r',sil,olv:true,...o})},baked=(b,m)=>{ent(b.lit,m);ent(b.flat,m,{mode:1,cast:false})};
 // The contact shadow: two soft footprints under the body, darkest in the middle.
 for(let [a,b,al] of [[L+6,w+6,.13],[L-4,w-2,.15]])P(list,SHAPE.rboxS,M4.mul(M,M4.t(0,.7,0)),[a,1,b],[45/255,25/255,75/255,al],{pass:'t',ow:0,cast:false,mode:1});
 for(let e of kit){if(e.ow!==ow){freeMesh(e.hull);e.hull=ow>0?upload(loftGeo(e.sp,ow)):null;e.ow=ow}let tex=lo?e.low??=loftBake(e.sp,true):e.tex??=loftBake(e.sp,false);
  PM(list,e.mesh,e.hull,B,e.hull?B:null,WHITE4,{pass:'r',sil,tex,ink:e.ink})}
 baked(vehBaked(type,ow,lo,a=>vehParts(type,a)),B);
 // The wheels turn with the distance travelled; only those whose outer face is toward the camera show a hub.
 let h=VEH_WHEELS[type],RX=M4.rx(Math.PI/2),tyre=rgb(VC.tyre);for(let [x,r] of h.at)for(let s of [-1,1]){let F=M4.ch(M,M4.t(x,r,s*h.z),M4.rz(-dist/r));P(list,SHAPE.cyl,M4.mul(F,RX),[r,h.wd,r],tyre,{pass:'r',sil});
  if(s*Math.cos(car.angle||0)>=-.2)baked(vehBaked(type+'hub'+r+s,ow,lo,a=>vehHub(type,r,s,a)),F)}
 // The brand across the visor over the van's windscreen (an extra), clear around its letters.
 if(type==='truck'&&!lo){let ya=VEH_LOOK.vanVisor(61),yb=VEH_LOOK.vanVisor(62.3),dx=1.3,dy=yb-ya,l=Math.hypot(dx,dy),dn=[dx/l,dy/l,0],nn=[-dn[1],dn[0],0],o=[61+nn[0]*.5,ya+nn[1]*.5,15];
  PM(list,civicQuad(),null,M4.mul(B,M4.basis(o,[0,0,-30],nn,dn.map(v=>v*l))),null,WHITE4,{tex:vanBrandTex(),alpha:true,pass:'t',cast:false})}}

