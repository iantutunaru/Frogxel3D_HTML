// ================================================================================================================
// X39.04 3D view (renderMode '3d'). The simulation is untouched and stays on its 2D plane: game x is world x, game y is
// world z (south, toward the camera) and world y is height. Everything here only reads game state; renderMode '2d', or
// a WebGL2 failure, puts X39.03's drawing back. The core (matrices, unit shapes, mesh baking with inverted-hull
// outlines, the shadow map and the camera fit) is X38.05's, from X38.04 and X36.I10. The look follows Happy Tree
// Friends, read like Boomerang Fu: hard two-band cel shading, outlines in a darker shade of each part's own colour, soft
// lilac shadows, no fog, and critters whose whole body is their slot colour. Floor cues and gore decals are X39.03's own
// 2D drawing, redrawn each frame into a decal texture laid on the floor; upright cues are X39.03's 2D drawing pinned
// over the view on #ov3d.
const world=$('#world'),ov3d=$('#ov3d');let gl=null,R3=null,WG=null;
function useGL(G){gl=G.gl;R3=G}
function is3D(){return !!WG}
const sub3=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add3=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],cross3=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot3=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],nrm3=a=>{let l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]};
// Column-major 4×4 matrices. ry(a) turns +x toward -z, so a game facing (fx,fy) is ry(atan2(-fy,fx)).
const M4={
 id(){let m=new Float32Array(16);m[0]=m[5]=m[10]=m[15]=1;return m},
 mul(a,b){let o=new Float32Array(16);for(let c=0;c<4;c++){let b0=b[c*4],b1=b[c*4+1],b2=b[c*4+2],b3=b[c*4+3];for(let r=0;r<4;r++)o[c*4+r]=a[r]*b0+a[4+r]*b1+a[8+r]*b2+a[12+r]*b3}return o},
 ch(...ms){return ms.reduce((a,b)=>M4.mul(a,b))},
 t(x,y,z){let m=M4.id();m[12]=x;m[13]=y;m[14]=z;return m},
 s(x,y=x,z=x){let m=M4.id();m[0]=x;m[5]=y;m[10]=z;return m},
 rx(a){let c=Math.cos(a),s=Math.sin(a),m=M4.id();m[5]=c;m[6]=s;m[9]=-s;m[10]=c;return m},
 ry(a){let c=Math.cos(a),s=Math.sin(a),m=M4.id();m[0]=c;m[2]=-s;m[8]=s;m[10]=c;return m},
 rz(a){let c=Math.cos(a),s=Math.sin(a),m=M4.id();m[0]=c;m[1]=s;m[4]=-s;m[5]=c;return m},
 axis(x,y,z,a){let l=Math.hypot(x,y,z)||1;x/=l;y/=l;z/=l;let c=Math.cos(a),s=Math.sin(a),t=1-c,m=M4.id();m[0]=t*x*x+c;m[1]=t*x*y+s*z;m[2]=t*x*z-s*y;m[4]=t*x*y-s*z;m[5]=t*y*y+c;m[6]=t*y*z+s*x;m[8]=t*x*z+s*y;m[9]=t*y*z-s*x;m[10]=t*z*z+c;return m},
 persp(f,asp,n,fa){let t=1/Math.tan(f/2),m=new Float32Array(16);m[0]=t/asp;m[5]=t;m[10]=(fa+n)/(n-fa);m[11]=-1;m[14]=2*fa*n/(n-fa);return m},
 ortho(l,r,b,t,n,f){let m=M4.id();m[0]=2/(r-l);m[5]=2/(t-b);m[10]=-2/(f-n);m[12]=-(r+l)/(r-l);m[13]=-(t+b)/(t-b);m[14]=-(f+n)/(f-n);return m},
 look(e,c,u){let z=nrm3(sub3(e,c)),x=nrm3(cross3(u,z)),y=cross3(z,x),m=M4.id();m[0]=x[0];m[4]=x[1];m[8]=x[2];m[1]=y[0];m[5]=y[1];m[9]=y[2];m[2]=z[0];m[6]=z[1];m[10]=z[2];m[12]=-dot3(x,e);m[13]=-dot3(y,e);m[14]=-dot3(z,e);return m},
 basis(o,x,y,z){let m=M4.id();m.set([x[0],x[1],x[2],0,y[0],y[1],y[2],0,z[0],z[1],z[2],0,o[0],o[1],o[2],1]);return m},
 ap(m,x,y,z){return[m[0]*x+m[4]*y+m[8]*z+m[12],m[1]*x+m[5]*y+m[9]*z+m[13],m[2]*x+m[6]*y+m[10]*z+m[14],m[3]*x+m[7]*y+m[11]*z+m[15]]}
};
// A segment frame: the part's +y runs from a to b, so a unit shape scaled to the segment's length spans it.
function seg(a,b){let d=sub3(b,a),l=Math.hypot(d[0],d[1],d[2])||1,y=d.map(v=>v/l),x=nrm3(cross3(y,Math.abs(y[1])>.9?[1,0,0]:[0,1,0])),z=cross3(x,y);return{m:M4.basis([(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2],x,y,z),l}}
// Colours: '#rgb', '#rrggbb', '#rrggbbaa' or 'rgb(a)(r,g,b,a)' to 0..1 channels.
function colA(s){if(s[0]==='#'){let h=s.slice(1);if(h.length<6)h=[...h].map(c=>c+c).join('');let n=parseInt(h.slice(0,6),16);return[(n>>16&255)/255,(n>>8&255)/255,(n&255)/255,h.length>=8?parseInt(h.slice(6,8),16)/255:1]}let m=s.match(/[\d.]+/g).map(Number);return[m[0]/255,m[1]/255,m[2]/255,m[3]??1]}
const rgbCache=new Map();
function rgb(s){let c=rgbCache.get(s);if(!c){if(rgbCache.size>3000)rgbCache.clear();c=colA(s).slice(0,3);rgbCache.set(s,c)}return c}
function mixc(a,b,t){return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]}
function wrapAngle(a){return Math.atan2(Math.sin(a),Math.cos(a))}
// Happy Tree Friends outlines: every part's outline is a darker shade of its own colour, as the 2D avatars' are.
const OL_INK=rgb('#1e0f1c'),WHITE4=[1,1,1,1],IDENT=M4.id();
function olOf(c){return mixc(c,OL_INK,.55)}
// Unit shapes, counter-clockwise outward. box and rbox span ±.5; sphere and ball have radius 1; cylinders and cones have
// radius 1 and height 1 centred on the origin (cone apex up); frustum narrows to .55 radius at the top; gable is a
// triangle in x–y (apex up) extruded across z, spanning ±.5. rbox is a superellipsoid: a box with soft, rounded edges,
// the chunky cartoon shape most props use. grow is how much each axis of an outline hull grows per unit of width.
const SHAPE=(()=>{
 const box={p:[],n:[],i:[],grow:[2,2,2]};
 for(let [n,u,v] of [[[1,0,0],[0,1,0],[0,0,1]],[[-1,0,0],[0,0,1],[0,1,0]],[[0,1,0],[0,0,1],[1,0,0]],[[0,-1,0],[1,0,0],[0,0,1]],[[0,0,1],[1,0,0],[0,1,0]],[[0,0,-1],[0,1,0],[1,0,0]]]){let b=box.p.length/3;for(let [su,sv] of [[-1,-1],[1,-1],[1,1],[-1,1]]){for(let k=0;k<3;k++)box.p.push((n[k]+u[k]*su+v[k]*sv)*.5);box.n.push(...n)}box.i.push(b,b+1,b+2,b,b+2,b+3)}
 function sphere(S,R){let g={p:[],n:[],i:[],grow:[1,1,1]};for(let i=0;i<=R;i++){let th=i/R*Math.PI;for(let j=0;j<=S;j++){let ph=j/S*TAU,x=Math.sin(th)*Math.cos(ph),y=Math.cos(th),z=Math.sin(th)*Math.sin(ph);g.p.push(x,y,z);g.n.push(x,y,z)}}for(let i=0;i<R;i++)for(let j=0;j<S;j++){let a=i*(S+1)+j,b=a+S+1,c=b+1,d=a+1;g.i.push(a,d,c,a,c,b)}return g}
 function rbox(S,R,e){let g={p:[],n:[],i:[],grow:[2,2,2]},sp=(v,m)=>Math.sign(v)*Math.abs(v)**m;for(let i=0;i<=R;i++){let v=-Math.PI/2+i/R*Math.PI,cv=Math.cos(v),sv=Math.sin(v);for(let j=0;j<=S;j++){let u=-Math.PI+j/S*TAU,cu=Math.cos(u),su=Math.sin(u);g.p.push(sp(cv,e)*sp(cu,e)*.5,sp(sv,e)*.5,sp(cv,e)*sp(su,e)*.5);g.n.push(...nrm3([sp(cv,2-e)*sp(cu,2-e),sp(sv,2-e),sp(cv,2-e)*sp(su,2-e)]))}}
  for(let i=0;i<R;i++)for(let j=0;j<S;j++){let a=i*(S+1)+j,b=a+S+1,c=b+1,d=a+1;g.i.push(a,c,d,a,b,c)}return g}
 function cyl(S,caps,top=1){let g={p:[],n:[],i:[],grow:[1,2,1]},ny=(1-top)/Math.hypot(1-top,1),k=1/Math.hypot(1-top,1);for(let j=0;j<=S;j++){let ph=j/S*TAU,c=Math.cos(ph),s=Math.sin(ph);g.p.push(c*top,.5,s*top,c,-.5,s);g.n.push(c*k,ny,s*k,c*k,ny,s*k)}for(let j=0;j<S;j++){let a=j*2,b=a+1,c=a+3,d=a+2;g.i.push(a,d,c,a,c,b)}
  if(caps)for(let [y,n,r] of top>0?[[.5,1,top],[-.5,-1,1]]:[[-.5,-1,1]]){let b=g.p.length/3;g.p.push(0,y,0);g.n.push(0,n,0);for(let j=0;j<=S;j++){let ph=j/S*TAU;g.p.push(Math.cos(ph)*r,y,Math.sin(ph)*r);g.n.push(0,n,0)}for(let j=0;j<S;j++)n>0?g.i.push(b,b+j+2,b+j+1):g.i.push(b,b+j+1,b+j+2)}return g}
 // A convex side profile (x, y) extruded across z, its half-width hw(y); faces flat-shaded and wound outward.
 function prism(profile,hw,d){let g={p:[],n:[],i:[],grow:d.map(v=>2/v)},C=[0,0,0];for(let [x,y] of profile){C[0]+=x/profile.length;C[1]+=y/profile.length}
  let add=(a,b,c)=>{let n=nrm3(cross3(sub3(b,a),sub3(c,a))),m=[(a[0]+b[0]+c[0])/3,(a[1]+b[1]+c[1])/3,(a[2]+b[2]+c[2])/3];if(dot3(n,sub3(m,C))<0){[b,c]=[c,b];n=n.map(v=>-v)}let k=g.p.length/3;g.p.push(...a,...b,...c);g.n.push(...n,...n,...n);g.i.push(k,k+1,k+2)},
   L=profile.map(([x,y])=>[x,y,-hw(y)]),R=profile.map(([x,y])=>[x,y,hw(y)]),n=profile.length;
  for(let i=1;i<n-1;i++){add(R[0],R[i],R[i+1]);add(L[0],L[i],L[i+1])}for(let i=0;i<n;i++){let j=(i+1)%n;add(L[i],R[i],R[j]);add(L[i],R[j],L[j])}return g}
 // A flat star in x–z (points at radius 1, notches at ri) with thickness along y (±.5), wound outward from its centre.
 function star(n,ri){let g={p:[],n:[],i:[],grow:[1,2,1]},pts=[];for(let i=0;i<2*n;i++){let a=i/(2*n)*TAU-Math.PI/2,r=i%2?ri:1;pts.push([Math.cos(a)*r,Math.sin(a)*r])}
  let add=(a,b,c)=>{let nn=nrm3(cross3(sub3(b,a),sub3(c,a))),m=[(a[0]+b[0]+c[0])/3,(a[1]+b[1]+c[1])/3,(a[2]+b[2]+c[2])/3];if(dot3(nn,m)<0){[b,c]=[c,b];nn=nn.map(v=>-v)}let k=g.p.length/3;g.p.push(...a,...b,...c);g.n.push(...nn,...nn,...nn);g.i.push(k,k+1,k+2)};
  for(let i=0;i<pts.length;i++){let [ax,az]=pts[i],[bx,bz]=pts[(i+1)%pts.length];add([0,.5,0],[ax,.5,az],[bx,.5,bz]);add([0,-.5,0],[ax,-.5,az],[bx,-.5,bz]);add([ax,.5,az],[bx,.5,bz],[bx,-.5,bz]);add([ax,.5,az],[bx,-.5,bz],[ax,-.5,az])}return g}
 // Skin shapes (pass 5 fixes) carry texture coordinates: u runs round from the back (the seam) through the front (+x,
 // u = .5), v from the top down (the cone: from its base up).
 function skinSphere(S,R){let g={p:[],n:[],i:[],uv:[],grow:[1,1,1]};for(let i=0;i<=R;i++){let th=i/R*Math.PI;for(let j=0;j<=S;j++){let ph=(j/S-.5)*TAU,x=Math.sin(th)*Math.cos(ph),y=Math.cos(th),z=Math.sin(th)*Math.sin(ph);g.p.push(x,y,z);g.n.push(x,y,z);g.uv.push(j/S,i/R)}}for(let i=0;i<R;i++)for(let j=0;j<S;j++){let a=i*(S+1)+j,b=a+S+1,c=b+1,d=a+1;g.i.push(a,d,c,a,c,b)}return g}
 function skinCone(S,R){let g={p:[],n:[],i:[],uv:[],grow:[1,2,1]},k=1/Math.hypot(1,1);for(let i=0;i<=R;i++){let v=i/R,r=1-v;for(let j=0;j<=S;j++){let ph=(j/S-.5)*TAU,c=Math.cos(ph),s=Math.sin(ph);g.p.push(c*r,v-.5,s*r);g.n.push(c*k,k,s*k);g.uv.push(j/S,v)}}
  for(let i=0;i<R;i++)for(let j=0;j<S;j++){let a=i*(S+1)+j,b=a+S+1,c=b+1,d=a+1;g.i.push(a,c,d,a,b,c)}let b0=g.p.length/3;g.p.push(0,-.5,0);g.n.push(0,-1,0);g.uv.push(0,0);for(let j=0;j<=S;j++){let ph=(j/S-.5)*TAU;g.p.push(Math.cos(ph),-.5,Math.sin(ph));g.n.push(0,-1,0);g.uv.push(0,0)}for(let j=0;j<S;j++)g.i.push(b0,b0+j+1,b0+j+2);return g}
 return{box,rbox:rbox(20,12,.3),rboxS:rbox(12,6,.3),dot:cyl(8,true),star:star(5,.45),skin:skinSphere(40,26),skinCone:skinCone(24,8),ramp:prism([[-.5,-.5],[.5,-.5],[.5,.5]],()=>.5,[1,1,1]),sphere:sphere(18,12),ball:sphere(9,6),cyl:cyl(16,true),tube:cyl(40,false),cone:cyl(14,true,0),frustum:cyl(14,true,.55),gable:prism([[-.5,-.5],[.5,-.5],[0,.5]],()=>.5,[1,1,1])}})();
const SHAPE_KEY=new Map(Object.entries(SHAPE).map(([k,v])=>[v,k]));
// CPU geometry: positions, normals, colours and ground UVs. geoAdd bakes a shape through a matrix; normals use the
// cofactor of the matrix so non-uniform scales keep them perpendicular.
function geo(){return{p:[],n:[],c:[],uv:[],i:[]}}
function geoAdd(g,sh,m,col,uvf){let b=g.p.length/3,c0=[m[0],m[1],m[2]],c1=[m[4],m[5],m[6]],c2=[m[8],m[9],m[10]],n0=cross3(c1,c2),n1=cross3(c2,c0),n2=cross3(c0,c1),sg=Math.sign(dot3(c0,n0))||1;
 for(let k=0;k<sh.p.length;k+=3){let x=sh.p[k],y=sh.p[k+1],z=sh.p[k+2],wx=m[0]*x+m[4]*y+m[8]*z+m[12],wy=m[1]*x+m[5]*y+m[9]*z+m[13],wz=m[2]*x+m[6]*y+m[10]*z+m[14],a=sh.n[k],bb=sh.n[k+1],c=sh.n[k+2],nx=(n0[0]*a+n1[0]*bb+n2[0]*c)*sg,ny=(n0[1]*a+n1[1]*bb+n2[1]*c)*sg,nz=(n0[2]*a+n1[2]*bb+n2[2]*c)*sg,l=Math.hypot(nx,ny,nz)||1;
  g.p.push(wx,wy,wz);g.n.push(nx/l,ny/l,nz/l);g.c.push(col[0],col[1],col[2]);if(uvf){let uv=uvf(wx,wz);g.uv.push(uv[0],uv[1])}else if(sh.uv)g.uv.push(sh.uv[k/3*2],sh.uv[k/3*2+1]);else g.uv.push(0,0)}
 if(sg<0)for(let k=0;k<sh.i.length;k+=3)g.i.push(b+sh.i[k],b+sh.i[k+2],b+sh.i[k+1]);else for(let k of sh.i)g.i.push(b+k)}
// Bakes one part and, when ow>0, its outline hull in the part's darker shade into a second geometry.
// hd (optional) gives the hull's own size from the outline width.
function bake(g,hull,sh,m,d,col,ow=1,hd){geoAdd(g,sh,M4.mul(m,M4.s(d[0],d[1],d[2])),col);if(ow>0&&hull){let q=hd?hd(ow):[d[0]+sh.grow[0]*ow,d[1]+sh.grow[1]*ow,d[2]+sh.grow[2]*ow];geoAdd(hull,sh,M4.mul(m,M4.s(q[0],q[1],q[2])),olOf(col))}}
function upload(g){let vao=gl.createVertexArray(),bufs=[];gl.bindVertexArray(vao);for(let [data,loc,size] of [[g.p,0,3],[g.n,1,3],[g.c,2,3],[g.uv,3,2]]){let b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,size,gl.FLOAT,false,0,0);bufs.push(b)}let ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(g.i),gl.STATIC_DRAW);bufs.push(ib);gl.bindVertexArray(null);return{vao,count:g.i.length,bufs}}
function freeMesh(m){if(!m)return;gl.deleteVertexArray(m.vao);for(let b of m.bufs)gl.deleteBuffer(b)}
function shapeMesh(sh){let g=geo();geoAdd(g,sh,M4.id(),[1,1,1]);return upload(g)}
// A flat quad from (x0,z0) to (x1,z1) at height y; uv is the world rectangle its texture spans (the quad by default).
function quadMesh(x0,z0,x1,z1,y=0,uv=[x0,z0,x1,z1]){let g=geo();geoAdd(g,{p:[0,0,0,1,0,0,1,0,1,0,0,1],n:[0,1,0,0,1,0,0,1,0,0,1,0],i:[0,2,1,0,3,2]},M4.ch(M4.t(x0,y,z0),M4.s(x1-x0,1,z1-z0)),[1,1,1],(x,z)=>[(x-uv[0])/(uv[2]-uv[0]),(z-uv[1])/(uv[3]-uv[1])]);return upload(g)}

// uWob shimmers a phasing ghost: its vertices sway sideways with height and time. The shadow lookup is pushed out along
// the normal by uNOff (about two shadow texels, more as the surface turns from the sun), so lit faces never shadow
// themselves (pass 5 fixes: the acne striping on roofs and walls). uPull moves a part toward the camera: a bruised eye's
// outline hull, so its ring shows round the bulging eye instead of hiding inside the head.
const MAIN_VS=`#version 300 es
layout(location=0)in vec3 aPos;layout(location=1)in vec3 aNor;layout(location=2)in vec3 aCol;layout(location=3)in vec2 aUV;
uniform mat4 uVP,uModel,uLightVP;uniform float uWob,uTime,uNOff,uPull;uniform vec3 uSun,uCam;out vec3 vNor,vWorld,vCol;out vec2 vUV;out vec4 vLight;
void main(){vec4 w=uModel*vec4(aPos,1.);if(uWob>0.){w.x+=sin(w.y*.23+uTime*11.)*uWob;w.z+=cos(w.y*.19+uTime*8.)*uWob*.6;}if(uPull>0.)w.xyz+=normalize(uCam-w.xyz)*uPull;vNor=transpose(inverse(mat3(uModel)))*aNor;vWorld=w.xyz;vCol=aCol;vUV=aUV;
 vec3 n=normalize(vNor);float k=1.-clamp(dot(n,uSun),0.,1.);vLight=uLightVP*vec4(w.xyz+n*uNOff*(1.+2.*k),1.);gl_Position=uVP*w;}`;
// Modes: 0 lit, 1 flat (outlines, eyes, teeth, silhouettes), 2 textured ground (lit, then the decal layer laid on top),
// 3 fresnel glass, 4 skin (a critter part's painted markings, pass 5 fixes: two textures of signed distances, one role
// per channel, A light, dark, pink, white and B ink, red, purple, fill, laid over the part's colour in a fixed order
// with edges kept crisp at any size; uRole holds the eight role colours), 6 (pass 12) a lit texture with its own
// alpha, for lettering laid over a surface, 7 (X39.10 pass 14 fix) the same unlit, like the floor decals, for the zone
// ring draped over the kerbs. Lighting is hard two-band cel
// shading: the sunny side takes uLit, the rest uShade (a cool lilac), and shadows blend softly between them. Inside the
// bores past the portals (uTun: x0, x1, centre z, half-width; uTunH: roof height, darkest) everything fades
// toward dark with depth, so the traffic comes out of the dark as it did in 2D.
const MAIN_FS=`#version 300 es
precision highp float;precision highp sampler2DShadow;
in vec3 vNor,vWorld,vCol;in vec2 vUV;in vec4 vLight;
uniform vec4 uColor,uTun;uniform int uMode;uniform float uVcol,uShadowOn,uTexel,uDecalOn;uniform sampler2D uTex,uDecal,uSkinA,uSkinB;uniform sampler2DShadow uShadow;
uniform vec3 uSun,uLit,uShade,uCam,uRole[8];uniform vec2 uTunH;uniform float uTime;
out vec4 o;
float shade(){if(uShadowOn<.5)return 1.;vec3 p=vLight.xyz/vLight.w*.5+.5;if(p.x<0.||p.y<0.||p.x>1.||p.y>1.||p.z>1.)return 1.;float s=0.;for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)s+=texture(uShadow,vec3(p.xy+vec2(x,y)*uTexel*1.8,p.z-.0004));return s/9.;}
float tunnel(){float dx=max(uTun.x-vWorld.x,vWorld.x-uTun.y);if(dx<=0.||abs(vWorld.z-uTun.z)>uTun.w||vWorld.y>uTunH.x)return 1.;return mix(1.,uTunH.y,smoothstep(6.,200.,dx));}
vec4 cover(vec4 d){vec4 w=max(fwidth(d),vec4(.002))*.75;return smoothstep(.5-w,.5+w,d);}
void main(){
 vec3 base=mix(vec3(1),vCol,uVcol)*uColor.rgb;float a=uColor.a;
 if(uMode==2||uMode==6||uMode==7){vec4 tx=texture(uTex,vUV);base=tx.rgb;if(uMode!=2)a*=tx.a;}
 if(uMode==4){vec4 A=cover(texture(uSkinA,vUV)),B=cover(texture(uSkinB,vUV));base=mix(base,uRole[0],A.r);base=mix(base,uRole[2],A.b);base=mix(base,uRole[3],A.a);base=mix(base,uRole[1],A.g);
  base=mix(base,uRole[7],B.a);base=mix(base,uRole[6],B.b);base=mix(base,uRole[5],B.g);base=mix(base,uRole[4],B.r);}
 vec3 c=base;
 if(uMode==0||uMode==2||uMode==3||uMode==4||uMode==6){vec3 n=normalize(vNor);if(!gl_FrontFacing)n=-n;float lit=smoothstep(.03,.1,dot(n,uSun))*shade();c=base*mix(uShade,uLit,lit);
  if(uMode==3){vec3 v=normalize(uCam-vWorld);float f=pow(1.-abs(dot(n,v)),2.);a*=mix(.2,1.,f);c=mix(c,vec3(1),.5);}}
 if(uMode==5){vec3 n=normalize(vNor);if(!gl_FrontFacing)n=-n;vec3 v=normalize(uCam-vWorld);float f=1.-abs(dot(n,v)),rim=pow(f,1.7),core=pow(1.-f,5.),sw=.5+.5*sin(vWorld.y*.11+vWorld.x*.06-uTime*7.);c=mix(min(base*1.3,vec3(1)),vec3(1),clamp(pow(rim,2.5)*.95+core*.55+sw*.1,0.,1.));a*=clamp(.32+rim*.75+core*.4+sw*.1,0.,1.);}
 if(uMode==2&&uDecalOn>.5){vec4 d=texture(uDecal,vUV);c=mix(c,d.rgb,d.a);}
 c*=tunnel();
 o=vec4(c,a);}`;
// A screen-filling triangle showing a texture (the comic layer), straight alpha, canvas rows top first.
const QUAD_VS=`#version 300 es
out vec2 vUV;void main(){vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2))*2.-1.;vUV=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}`;
const QUAD_FS=`#version 300 es
precision mediump float;in vec2 vUV;uniform sampler2D uTex;out vec4 o;void main(){o=texture(uTex,vUV);}`;
const SHADOW_VS=`#version 300 es
layout(location=0)in vec3 aPos;uniform mat4 uLightVP,uModel;void main(){gl_Position=uLightVP*uModel*vec4(aPos,1.);}`;
const SHADOW_FS=`#version 300 es
precision mediump float;void main(){}`;
function program(vs,fs){let p=gl.createProgram();for(let [type,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){let s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));gl.attachShader(p,s)}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));let u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){let info=gl.getActiveUniform(p,i);u[info.name]=gl.getUniformLocation(p,info.name)}return{p,u}}
function makeTex(src,mip){let t=gl.createTexture();uploadTex(t,src,mip);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 if(mip){gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);if(R3.aniso)gl.texParameterf(gl.TEXTURE_2D,R3.aniso.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(8,gl.getParameter(R3.aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)))}else gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);return t}
// Re-uploads a canvas into a texture, reallocating only when its size changed.
function uploadTex(t,src,mip){gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);if(t.w===src.width&&t.h===src.height)gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,src);else{gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);t.w=src.width;t.h=src.height}if(mip)gl.generateMipmap(gl.TEXTURE_2D)}
// A size×size depth texture (compared on lookup) and its framebuffer: one shadow map.
function depthTarget(size){let tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,size,size);for(let [k,v] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL]])gl.texParameteri(gl.TEXTURE_2D,k,v);
 let fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,tex,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);gl.bindFramebuffer(gl.FRAMEBUFFER,null);return{tex,fb}}
// The current context's shadow maps of one size (pass 6): the frame's (dyn) and, once statics are drawn, the statics' own
// (st), with the statics mesh and light it was drawn for.
function shadowMaps(size){return R3.sms[size]??={dyn:depthTarget(size),st:null,stMesh:null,stLight:null}}
// A context with its programs, unit shapes, a shadow map shadowSize square and a 1×1 white texture.
function createGL(canvas,opts,shadowSize){let g=canvas.getContext('webgl2',opts);if(!g)return null;let G={gl:g,canvas,shadowSize};useGL(G);
 try{G.aniso=gl.getExtension('EXT_texture_filter_anisotropic');G.main=program(MAIN_VS,MAIN_FS);G.shadow=program(SHADOW_VS,SHADOW_FS);G.quad=program(QUAD_VS,QUAD_FS);G.meshes={};for(let k in SHAPE)G.meshes[k]=shapeMesh(SHAPE[k]);
  G.sms={};G.uc={};shadowMaps(shadowSize);
  let w=document.createElement('canvas');w.width=w.height=1;let wx=w.getContext('2d');wx.fillStyle='#fff';wx.fillRect(0,0,1,1);G.white=makeTex(w,false);wx.clearRect(0,0,1,1);G.blank=makeTex(w,false);G.skin=new Map();G.dyn=[];G.dynI=0}
 catch(e){console.error('WebGL2 setup failed',e);return null}return G}
// Light: a high, clear-day sun from the west-north-west, tipped a little toward the camera so the north façades stay in
// the lit band; shadows fall east, as the 2D shadows fell right. The shade band is a cool lilac, never grey.
const SUN=nrm3([-.55,1,.2]),LIT=[1.03,1.01,.98],SHADE=[.73,.67,.9],SHADOW_SIZE=2048;
// The sun's orthographic view over a box, for the shadow map.
function lightFor(x0,x1,z0,z1,h,sun=SUN,y0=0){let C=[(x0+x1)/2,0,(z0+z1)/2],lv=M4.look(add3(C,sun.map(v=>v*3000)),C,[0,1,0]),lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(let x of [x0,x1])for(let y of [y0,h])for(let z of [z0,z1]){let q=M4.ap(lv,x,y,z);for(let k=0;k<3;k++){lo[k]=Math.min(lo[k],q[k]);hi[k]=Math.max(hi[k],q[k])}}return M4.mul(M4.ortho(lo[0],hi[0],lo[1],hi[1],-hi[2]-50,-lo[2]+50),lv)}

// ---------- Draw lists ----------
// Entries: mesh, model matrix, colour, outline matrix (mo, in the part's darker shade unless ink overrides it), pass ('o'
// opaque, 'r' critters and vehicles, drawn after their silhouettes, 'g' phase ghosts, 't' transparent), whether it casts a shadow, and its
// silhouette colour when hidden behind scenery (sil) and its phase shimmer (wob). ow is the outline width in the part's
// own units.
function P(list,sh,m,d,col,o={}){let ow=o.ow??INKW();PM(list,R3.meshes[SHAPE_KEY.get(sh)],null,M4.mul(m,M4.s(d[0],d[1],d[2])),ow>0?M4.mul(m,M4.s(d[0]+sh.grow[0]*ow,d[1]+sh.grow[1]*ow,d[2]+sh.grow[2]*ow)):null,col,o)}
// An entry for any mesh (pass 5 fixes): its model matrix and, for an outline, its hull (meshO, or the mesh itself) drawn
// through mo. o.skin ({a, b, roles}) paints the part's markings (mode 4). X39.10: o.tex lays a texture over the mesh's own
// UVs (mode 2, no decal; with o.alpha, mode 6, see-through where the texture is); o.olv draws a baked hull in its own vertex colours (each part's darker shade).
function PM(list,mesh,meshO,m,mo,col,o={}){let c4=col.length===4?col:[col[0],col[1],col[2],1],skin=o.skin&&!o.mode?skinOf(o.skin):null;
 list.push({mesh,meshO,m,mo,col:c4,pass:o.pass||'o',cast:o.cast??true,sil:o.sil||null,mode:skin?4:o.tex?(o.alpha?6:2):o.mode??0,skin,tex:o.tex||null,olv:!!o.olv,ink:o.ink?[...o.ink,1]:[...olOf(c4),1],wob:o.wob||0,pull:o.pull||0})}

// ---------- Per-frame meshes ----------
// Tails, nerves and bandages change shape every frame, so their geometry streams through a small pool of buffers on the
// current context, reused from the start once a scene has been drawn.
function dynMesh(g){let i=R3.dynI++%512,m=R3.dyn[i];
 if(!m){m=R3.dyn[i]={vao:gl.createVertexArray(),bufs:[]};gl.bindVertexArray(m.vao);for(let [loc,size] of [[0,3],[1,3],[2,3],[3,2]]){let b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,size,gl.FLOAT,false,0,0);m.bufs.push(b)}m.bufs.push(gl.createBuffer())}
 gl.bindVertexArray(m.vao);[g.p,g.n,g.c,g.uv].forEach((d,k)=>{gl.bindBuffer(gl.ARRAY_BUFFER,m.bufs[k]);gl.bufferData(gl.ARRAY_BUFFER,d instanceof Float32Array?d:new Float32Array(d),gl.DYNAMIC_DRAW)});
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,m.bufs[4]);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,g.i instanceof Uint32Array?g.i:new Uint32Array(g.i),gl.DYNAMIC_DRAW);gl.bindVertexArray(null);m.count=g.i.length;return m}
// A smooth tapered tube along a Catmull–Rom curve through pts with radius rs[i] at each, rounded at both ends; u runs
// along it (0 at the base) and v round it. grow widens it for its outline hull.
// Pass 6: the centreline is built once and shared by the tube and its outline hull: N+1 rings at even steps along the
// curve, each with its radius, tangent and a parallel-transported frame.
function tubeRings(pts,rs,N){let n=pts.length,P=i=>i<0?pts[0].map((v,k)=>2*v-pts[1][k]):i>=n?pts[n-1].map((v,k)=>2*v-pts[n-2][k]):pts[i],Rr=i=>rs[clamp(i,0,n-1)],
  cr=(a,b,c,d,t)=>.5*(2*b+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t*t*t),rings=[];
 for(let k=0;k<=N;k++){let s=k/N*(n-1),i=Math.min(n-2,Math.floor(s)),t=s-i,a=P(i-1),b=P(i),c=P(i+1),d=P(i+2);rings.push({p:[cr(a[0],b[0],c[0],d[0],t),cr(a[1],b[1],c[1],d[1],t),cr(a[2],b[2],c[2],d[2],t)],r:Math.max(.001,cr(Rr(i-1),Rr(i),Rr(i+1),Rr(i+2),t))})}
 for(let k=0;k<=N;k++){let a=rings[Math.max(0,k-1)].p,b=rings[Math.min(N,k+1)].p;rings[k].T=nrm3(sub3(b,a))}
 let N0=nrm3(cross3(rings[0].T,Math.abs(rings[0].T[2])>.9?[0,1,0]:[0,0,1]));
 for(let r of rings){let T=r.T,d=dot3(N0,T);N0=nrm3([N0[0]-T[0]*d,N0[1]-T[1]*d,N0[2]-T[2]*d]);r.N=N0;r.B=cross3(T,N0)}return rings}
// The tube (radius grown by grow, for a hull) round its rings, rounded at both ends by three cap rows and a tip; u runs
// along it by length, v round it. Written straight into typed arrays; the index list is shared by every tube of a size.
const TUBE_IDX=new Map();
function tubeFromRings(rings,grow,S){let N=rings.length-1,s0=rings[0],s1=rings[N],r0=s0.r+grow,r1=s1.r+grow,rows=[],row=(q,p,r,k)=>rows.push({p,r,k,T:q.T,N:q.N,B:q.B}),off=(q,d)=>[q.p[0]+q.T[0]*d,q.p[1]+q.T[1]*d,q.p[2]+q.T[2]*d];
 row(s0,off(s0,-r0),0,-1);for(let q=3;q>=1;q--){let a=q/4*Math.PI/2,sn=Math.sin(a);row(s0,off(s0,-r0*sn),r0*Math.cos(a),-sn)}
 for(let q of rings)row(q,q.p,q.r+grow,0);
 for(let q=1;q<=3;q++){let a=q/4*Math.PI/2,sn=Math.sin(a);row(s1,off(s1,r1*sn),r1*Math.cos(a),sn)}row(s1,off(s1,r1),0,1);
 let R=rows.length,V=R*(S+1),p=new Float32Array(V*3),n=new Float32Array(V*3),uv=new Float32Array(V*2),L=0,ls=[0];
 for(let k=1;k<R;k++){let a=rows[k].p,b=rows[k-1].p;L+=Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);ls.push(L)}
 let v=0;for(let k=0;k<R;k++){let q=rows[k],c=Math.sqrt(1-q.k*q.k),T=q.T,Nn=q.N,B=q.B,u=ls[k]/(L||1);
  for(let j=0;j<=S;j++){let a=j/S*TAU,ca=Math.cos(a),sa=Math.sin(a),x=Nn[0]*ca+B[0]*sa,y=Nn[1]*ca+B[1]*sa,z=Nn[2]*ca+B[2]*sa,nx=x*c+T[0]*q.k,ny=y*c+T[1]*q.k,nz=z*c+T[2]*q.k,l=Math.hypot(nx,ny,nz)||1,v3=v*3;
   p[v3]=q.p[0]+x*q.r;p[v3+1]=q.p[1]+y*q.r;p[v3+2]=q.p[2]+z*q.r;n[v3]=nx/l;n[v3+1]=ny/l;n[v3+2]=nz/l;uv[v*2]=u;uv[v*2+1]=j/S;v++}}
 let ik=R+':'+S,idx=TUBE_IDX.get(ik);if(!idx){let a=[];for(let k=0;k<R-1;k++)for(let j=0;j<S;j++){let i=k*(S+1)+j,b=i+S+1;a.push(i,i+1,b+1,i,b+1,b)}idx=new Uint32Array(a);TUBE_IDX.set(ik,idx)}
 return{p,n,c:new Float32Array(V*3).fill(1),uv,i:idx}}
// A smooth tapered tube along a Catmull–Rom curve through pts with radius rs[i] at each, rounded at both ends; u runs
// along it (0 at the base) and v round it. grow widens it for its outline hull.
function tubeGeo(pts,rs,grow=0,N=24,S=12){return tubeFromRings(tubeRings(pts,rs,N),grow,S)}
// The tube and its hull (null for no outline) from one centreline.
function tubePair(pts,rs,grow,N=24,S=12){let r=tubeRings(pts,rs,N);return[tubeFromRings(r,0,S),grow>0?tubeFromRings(r,grow,S):null]}
// Shapes that keep their form from frame to frame (an eyeball's nerve, the bandage, the menu's debris) are kept as meshes
// on their context by key, the newest MESH_KEEP, instead of streaming each frame.
const MESH_KEEP=64;
function meshCached(key,build){let C=R3.kept??=new Map(),m=C.get(key);if(m){C.delete(key);C.set(key,m);return m}let [g,h]=build();m=[upload(g),h?upload(h):null];C.set(key,m);
 if(C.size>MESH_KEEP){let [k0,m0]=C.entries().next().value;C.delete(k0);freeMesh(m0[0]);freeMesh(m0[1])}return m}
function tubeCached(pts,rs,grow){return meshCached('t'+pts.flat().concat(rs,grow).map(v=>v.toFixed(3)).join(),()=>tubePair(pts,rs,grow))}
// A band hugging an ellipsoid of radii HR (centred on the origin) between unit heights b0 and b1, standing add off it; u
// runs round from the back (the front at .5), v up.
function bandGeo(HR,b0,b1,add,S=40,K=5){let g=geo();for(let k=0;k<=K;k++){let b=b0+(b1-b0)*k/K,c=Math.sqrt(Math.max(0,1-b*b));for(let j=0;j<=S;j++){let ph=(j/S-.5)*TAU,d=[c*Math.cos(ph),b,c*Math.sin(ph)],n=nrm3([d[0]/HR[0],d[1]/HR[1],d[2]/HR[2]]);
  g.p.push(d[0]*HR[0]+n[0]*add,d[1]*HR[1]+n[1]*add,d[2]*HR[2]+n[2]*add);g.n.push(...n);g.c.push(1,1,1);g.uv.push(j/S,k/K)}}
 for(let k=0;k<K;k++)for(let j=0;j<S;j++){let a=k*(S+1)+j,b=a+S+1,c=b+1,d=a+1;g.i.push(a,c,d,a,b,c)}return g}

