// Character avatars (X38.07 chibi critters): each player's picked animal (rat, cat, frog or penguin; the slot's own
// animal by default: Azure a rat, Ember a cat, Moss a frog, Violet a penguin) stands upright in the arena as a chibi:
// a head about the size of the body, big white eyes, a button nose and a belly patch, flat fills outlined in a darker
// shade of the player's own colour (pl.ol). Shapes are in units of the body radius r with the feet at the origin, y up
// negative and the side view facing right. The feet stand AV_FOOT·r below the hitbox centre so the torso sits inside
// the hitbox ring. Presentation only: the hitbox is still the same circle.
// The avatar is a rig: every shape carries its part g (head, torso, tail, legL, legR; arms are built per pose as armL
// and armR), so remains can draw any part on its own. Face shapes are tagged sc (eye white), eye 1 (pupil), eye 2
// (shine) and m (mouth); ear marks the shapes a torn ear sits on.
const AV_SPECIES=['rat','cat','frog','penguin'],AV_FOOT=.4,AV_TOP=-2.55,AV_OW=.075,AV_SWITCH=Math.PI/4,AV_HYST=.2;
const avE=(x,y,rx,ry,c,o=1,a=0)=>({k:'e',x,y,rx,ry,c,o,a}),avP=(pts,c,o=1)=>({k:'p',pts,c,o}),avL=(pts,w,c,o=1)=>({k:'l',pts,w,c,o});
const avFoot=(f,e)=>(e.ft=f,e);
// Arms per species: mitten paws for the mammals and the frog, dark flippers for the penguin (rotated to hang from the shoulder).
const AV_ARM={rat:{rx:.19,ry:.17,c:'b'},cat:{rx:.19,ry:.17,c:'b'},frog:{rx:.21,ry:.16,c:'b'},penguin:{rx:.15,ry:.38,c:'d',flipper:true}};
// Arm positions per view and pose: [x, y, in front of the body]. Walk swings the idle arms.
const AV_ARMS=(()=>{let f={idle:[[-.66,-.72,1],[.66,-.72,1]],charge:[[-.5,-.48,1],[.5,-.48,1]],push:[[-.32,-.62,1],[.32,-.62,1]],block:[[-.34,-1.2,1],[.34,-1.2,1]],knock:[[-.78,-1.4,1],[.78,-1.4,1]],stun:[[-.68,-.58,1],[.68,-.58,1]]};
 return{front:f,back:{...f,push:[[-.55,-1.05,0],[.55,-1.05,0]],block:[[-.5,-1.3,0],[.5,-1.3,0]]},
  side:{idle:[[-.12,-.7,0],[.24,-.66,1]],charge:[[-.66,-.86,0],[-.52,-.76,1]],push:[[.7,-1,0],[.88,-.84,1]],block:[[.4,-1.35,0],[.58,-1.22,1]],knock:[[.15,-1.5,0],[-.45,-1.4,1]],stun:[[-.1,-.6,0],[.15,-.55,1]]}}})();
// X38.06 combat poses: jab (light), windup and swing (heavy), reach (grab start-up), hold, held (lifted and flailing),
// throw and flinch.
Object.assign(AV_ARMS.front,{jab:[[-.62,-.8,1],[.22,-.95,1]],windup:[[-.8,-1.45,0],[.8,-1.45,0]],swing:[[-.28,-.62,1],[.28,-.62,1]],reach:[[-.42,-1,1],[.42,-1,1]],hold:[[-.36,-1.15,1],[.36,-1.15,1]],held:[[-.85,-1.55,1],[.85,-1.55,1]],throw:[[-.32,-.62,1],[.32,-.62,1]],flinch:[[-.75,-1,1],[.7,-1.15,1]]});
Object.assign(AV_ARMS.back,{jab:[[-.62,-.8,1],[.3,-1.1,0]],windup:[[-.8,-1.45,1],[.8,-1.45,1]],swing:[[-.5,-1.05,0],[.5,-1.05,0]],reach:[[-.5,-1.1,0],[.5,-1.1,0]],hold:[[-.5,-1.2,0],[.5,-1.2,0]],held:[[-.85,-1.55,1],[.85,-1.55,1]],throw:[[-.55,-1.05,0],[.55,-1.05,0]],flinch:[[-.75,-1,1],[.7,-1.15,1]]});
Object.assign(AV_ARMS.side,{jab:[[-.15,-.7,0],[.95,-1,1]],windup:[[-.6,-1.35,0],[-.42,-1.2,1]],swing:[[.82,-.82,0],[1,-.95,1]],reach:[[.72,-1.05,0],[.88,-1,1]],hold:[[.62,-1.2,0],[.78,-1.12,1]],held:[[.1,-1.6,0],[-.35,-1.5,1]],throw:[[.9,-1.2,0],[1,-1,1]],flinch:[[-.45,-1.15,0],[-.25,-1,1]]});
const avBuildCache={},avPalCache={};
// Colour roles: b body, d dark, l light (belly, muzzle), f feet, k ink, w white, p pink, o orange, n button nose, ol outline.
function avPal(c){return avPalCache[c]??={b:c,d:mixHex(c,PAL.ink,.4),l:mixHex(c,'#ffffff',.7),f:mixHex(c,PAL.ink,.16),k:'#1a1418',w:'#ffffff',p:'#ff9cba',o:'#ffa53a',n:'#b8325a',ol:mixHex(c,'#1e0f1c',.62)}}
// Face anchors per species for injuries, reactions and remains: eye whites (front x, y, rx, ry), the side-view eye,
// the nose, mouth and torn-ear spot in the front and side views.
const AV_FACE={
 rat:{ex:.25,ey:-1.76,erx:.2,ery:.25,side:[.44,-1.76],nose:[0,-1.48],sideNose:[1.02,-1.5],mouth:[0,-1.24],sideMouth:[.74,-1.28],ear:[.64,-2.16],sideEar:[-.12,-2.2],head:[0,-1.62,.82,.72],band:-2.02},
 cat:{ex:.27,ey:-1.74,erx:.21,ery:.26,side:[.42,-1.74],nose:[0,-1.44],sideNose:[.92,-1.5],mouth:[0,-1.3],sideMouth:[.74,-1.3],ear:[.58,-2.3],sideEar:[0,-2.3],head:[0,-1.62,.84,.7],band:-2},
 frog:{ex:.42,ey:-2.02,erx:.21,ery:.22,side:[.33,-2.02],nose:[0,-1.55],sideNose:[.85,-1.55],mouth:[0,-1.2],sideMouth:[.6,-1.24],ear:[.42,-2.22],sideEar:[.3,-2.22],head:[0,-1.5,.9,.6],band:-1.7},
 penguin:{ex:.25,ey:-1.7,erx:.19,ery:.24,side:[.4,-1.7],nose:[0,-1.34],sideNose:[.95,-1.42],mouth:[0,-1.14],sideMouth:[.8,-1.3],ear:[.04,-2.3],sideEar:[0,-2.3],head:[0,-1.62,.8,.7],band:-2.02}};
// Body, head and species features for one view, back to front. Feet carry ft (-1/1) for the walk.
function avBuild(sp,v){let key=sp+v;if(avBuildCache[key])return avBuildCache[key];const F=v==='front',B=v==='back',S=v==='side',fc=AV_FACE[sp];let a=[],g='torso',
 put=(...s)=>{for(let e of s)a.push(Object.assign(e,{g}))},part=n=>g=n,two=f=>{f(1);f(-1)},
 eye=(ex,ey,rx,ry,look)=>put({...avE(ex,ey,rx,ry,'w',2),sc:1},{...avE(ex+look,ey+ry*.12,rx*.42,ry*.42,'k',0),eye:1},{...avE(ex+look+rx*.16,ey-ry*.06,rx*.15,rx*.15,'w',0),eye:2}),
 eyes=()=>{if(S)eye(fc.side[0],fc.side[1],fc.erx*.9,fc.ery*.95,.06);else two(m=>eye(m*fc.ex,fc.ey,fc.erx,fc.ery,-m*.05))},
 legs=(c='f',w=.24,dx=.3)=>{if(S){part('legL');put(avFoot(-1,avE(-.1,-.09,w*1.05,.13,c)));part('legR');put(avFoot(1,avE(.16,-.07,w*1.2,.14,c)))}else two(m=>{part(m<0?'legL':'legR');put(avFoot(m,avE(m*dx,-.08,w,.14,c)))});part('torso')},
 torso=(rx=.56,ry=.52,y=-.55,belly='l')=>{part('torso');put(avE(0,y,S?rx*.9:rx,ry,'b'));if(F)put(avE(0,y+.05,rx*.64,ry*.72,belly,0));if(S)put(avE(rx*.36,y+.05,rx*.46,ry*.7,belly,0))},
 head=(rx=.82,ry=.72,y=-1.62)=>{part('head');put(avE(S?.1:0,y,S?rx*.93:rx,ry,'b'))},
 mouth=(pts,w=.035)=>put({...avL(pts,w,'k',0),m:1});
 if(sp==='rat'){
  let tail=[[.3,-.25],[.8,-.28],[1.05,-.6],[.92,-.98]];
  if(F){part('tail');put(avL(tail,.08,'p'))}if(S){part('tail');put(avL(tail.map(([x,y])=>[-x-.1,y]),.08,'p'))}
  legs();torso();part('head');
  if(S)put({...avE(-.12,-2.2,.32,.32,'b'),ear:1},{...avE(-.1,-2.18,.19,.19,'p',0),ear:1});else two(m=>put({...avE(m*.64,-2.16,.36,.34,'b'),ear:m},...(B?[]:[{...avE(m*.64,-2.14,.21,.2,'p',0),ear:m}])));
  head();
  if(F){put(avE(0,-1.36,.34,.22,'l',0));eyes();put(avE(0,-1.48,.085,.07,'n',2));mouth([[-.13,-1.3],[0,-1.25],[.13,-1.3]]);put({...avP([[-.1,-1.27],[.1,-1.27],[.1,-1.12],[-.1,-1.12]],'w',3),m:1},{...avL([[0,-1.27],[0,-1.12]],.025,'k',0),m:1})}
  if(S){put(avE(.7,-1.45,.34,.24,'b'),avE(.74,-1.4,.24,.15,'l',0));eyes();put(avE(1.02,-1.5,.08,.07,'n',2));mouth([[.62,-1.3],[.84,-1.28]]);put({...avP([[.72,-1.29],[.84,-1.29],[.84,-1.17],[.72,-1.17]],'w',3),m:1})}
  if(B){part('tail');put(avL([[0,-.3],[.4,-.2],[.8,-.45],[.85,-.85]],.08,'p'))}
 }else if(sp==='cat'){
  let tail=[[.35,-.3],[.85,-.45],[.9,-.95],[1.05,-1.15]],stripes=pts=>[[.62,-.38],[.88,-.62],[.92,-.9]].map(([x,y])=>avE(pts?x:-x,y,.07,.045,'d',0));
  if(F){part('tail');put(avL(tail,.15,'b'),...stripes(1))}if(S){part('tail');put(avL(tail.map(([x,y])=>[-x,y]),.15,'b'),...stripes(0))}
  legs();torso();part('head');
  if(S)put({...avP([[-.28,-2.04],[-.05,-2.56],[.26,-2.14]],'b'),ear:1},{...avP([[-.16,-2.08],[-.04,-2.4],[.14,-2.14]],'p',0),ear:1});
  // X38.09: both base corners sit well inside the head, as the rat's ears do, so the head's outline crosses the ear
  // at a clear angle; the old outer corner poked out beside the head and its edge ran tangent to it (a seam).
  else two(m=>put({...avP([[m*.22,-2.0],[m*.6,-2.6],[m*.76,-1.7]],'b'),ear:m},...(B?[]:[{...avP([[m*.34,-2.02],[m*.58,-2.44],[m*.67,-1.98]],'p',0),ear:m}])));
  head(.84,.7);
  let fore=dx=>[avL([[dx,-2.22],[dx,-2.06]],.06,'d',0),avL([[dx-.15,-2.2],[dx-.12,-2.08]],.05,'d',0),avL([[dx+.15,-2.2],[dx+.12,-2.08]],.05,'d',0)];
  if(F){two(m=>put(avE(m*.13,-1.36,.17,.13,'l',0)));eyes();put(avP([[-.08,-1.48],[.08,-1.48],[0,-1.4]],'n',2));mouth([[-.15,-1.32],[-.07,-1.29],[0,-1.34],[.07,-1.29],[.15,-1.32]],.03);put({...avP([[.04,-1.3],[.1,-1.3],[.07,-1.22]],'w',3),m:1});
   two(m=>{for(let [dx,dy] of [[.38,-1.42],[.46,-1.36],[.38,-1.3]])put(avE(m*dx,dy,.024,.024,'d',0))});put(...fore(0))}
  if(S){put(avE(.7,-1.42,.24,.18,'b'),avE(.74,-1.38,.2,.13,'l',0));eyes();put(avE(.93,-1.5,.06,.05,'n',2));mouth([[.66,-1.3],[.82,-1.29]],.03);put(...fore(-.1).slice(0,1))}
  if(B){put(...fore(0),avL([[-.42,-1.65],[-.2,-1.62]],.07,'d',0),avL([[.42,-1.65],[.2,-1.62]],.07,'d',0));part('tail');put(avL([[0,-.3],[.45,-.55],[.45,-1.1],[.62,-1.28]],.15,'b'),avE(.32,-.42,.07,.045,'d',0),avE(.46,-.8,.07,.045,'d',0))}
 }else if(sp==='frog'){
  legs('f',.3,.36);torso(.62,.5,-.55,'l');part('head');
  if(S){put(avE(.12,-1.5,.82,.58,'b'),{...avE(.3,-2,.3,.3,'b'),ear:1});eyes();mouth([[.2,-1.28],[.55,-1.2],[.9,-1.35]],.045);put(avE(.85,-1.55,.03,.022,'d',0),avE(.55,-1.38,.1,.06,'p',0))}
  else{put(avE(0,-1.5,.9,.6,'b'));two(m=>put({...avE(m*.42,-2,.3,.3,'b'),ear:m}));
   if(F){eyes();mouth([[-.5,-1.38],[-.25,-1.2],[0,-1.16],[.25,-1.2],[.5,-1.38]],.045);two(m=>put(avE(m*.1,-1.55,.03,.022,'d',0),avE(m*.6,-1.36,.11,.07,'p',0)))}
   else put(avE(-.25,-1.5,.12,.1,'d',0),avE(.3,-1.35,.1,.08,'d',0),avE(.05,-1.75,.1,.08,'d',0),avE(-.2,-.6,.1,.08,'d',0),avE(.25,-.45,.08,.06,'d',0))}
 }else{
  if(S){part('tail');put(avP([[-.42,-.4],[-.78,-.16],[-.38,-.12]],'d'))}
  legs('o',.22,.26);torso(.62,.58,-.6,'w');part('head');
  put({...avP(S?[[-.1,-2.18],[0,-2.5],[.14,-2.2]]:[[-.08,-2.2],[.04,-2.52],[.14,-2.22]],'b'),ear:1});head(.8,.7);
  if(F){two(m=>put(avE(m*.25,-1.62,.3,.36,'w',0),avE(m*.5,-1.36,.1,.06,'p',0)));eyes();put(avP([[-.16,-1.42],[.16,-1.42],[0,-1.22]],'o',2))}
  if(S){put(avE(.35,-1.64,.3,.36,'w',0));eyes();put(avP([[.72,-1.52],[1.08,-1.42],[.72,-1.32]],'o',2))}
  if(B){part('tail');put(avP([[-.18,-.2],[.18,-.2],[0,.02]],'d'))}
 }
 return avBuildCache[key]=a}
function avPath(x,p,r){x.beginPath();if(p.k==='e')x.ellipse(p.x*r,p.y*r,p.rx*r,p.ry*r,p.a,0,TAU);else{p.pts.forEach(([px,py],i)=>i?x.lineTo(px*r,py*r):x.moveTo(px*r,py*r));if(p.k==='p')x.closePath()}}
// One layer: every outlined shape's stroke first, then all fills, so the outline only shows on the silhouette.
// st (optional): {dizzy, face, view}. A stunned avatar's pupils become spinning spirals; faces swap pupils and mouth
// (avEyeState, avFaceMouth): horror (pinprick pupils), annoyed (a scowl), dead (× eyes).
function avLayer(x,list,pl,r,st,t){x.lineJoin='round';x.lineCap='round';x.strokeStyle=pl.ol;let face=st?.face,eyeMode=st?.dizzy?'dizzy':face;
 for(let p of list)if(p.o===1){avPath(x,p,r);x.lineWidth=p.k==='l'?(p.w+2*AV_OW)*r:2*AV_OW*r;x.stroke()}
 for(let p0 of list){let p=st?.look&&p0.eye?{...p0,x:p0.x+st.look[0]*.09,y:p0.y+st.look[1]*.08}:p0;if(p.eye&&eyeMode){if(p.eye===1)avEyeState(x,p,r,eyeMode,t,pl,st.view);if(p.eye===1||eyeMode!=='annoyed')continue}
  if(p.m&&face)continue;avPath(x,p,r);
  if(p.k==='l'){x.strokeStyle=pl[p.c];x.lineWidth=p.w*r;x.stroke()}else{x.fillStyle=pl[p.c];x.fill();if(p.o>=2){x.strokeStyle=pl.ol;x.lineWidth=(p.o===3?.035:AV_OW*.8)*r;x.stroke()}}}}
function avEyeState(x,p,r,mode,t,pl,view){let ex=p.x*r,ey=p.y*r;x.save();x.lineCap='round';x.fillStyle=x.strokeStyle=pl.k;
 if(mode==='dizzy'){x.lineWidth=.035*r;x.beginPath();for(let i=0;i<=24;i++){let a=t*9+i*.55,d=(.015+.1*i/24)*r;x.lineTo(ex+Math.cos(a)*d,ey+Math.sin(a)*d)}x.stroke()}
 else if(mode==='horror'){x.beginPath();x.arc(ex,ey-.02*r,.035*r,0,TAU);x.fill()}
 else if(mode==='strain'){let s=view==='side'?1:Math.sign(p.x)||1;x.fillStyle=pl.b;x.beginPath();x.ellipse(ex,ey,.24*r,.28*r,0,0,TAU);x.fill();x.lineWidth=.055*r;x.lineJoin='round';x.beginPath();x.moveTo(ex-s*.1*r,ey-.09*r);x.lineTo(ex+s*.08*r,ey);x.lineTo(ex-s*.1*r,ey+.09*r);x.stroke()}
 else if(mode==='dead'){let d=.09*r;x.lineWidth=.05*r;x.beginPath();x.moveTo(ex-d,ey-d);x.lineTo(ex+d,ey+d);x.moveTo(ex+d,ey-d);x.lineTo(ex-d,ey+d);x.stroke()}
 else{x.beginPath();x.ellipse(ex,ey,p.rx*r,p.ry*r,0,0,TAU);x.fill();let s=view==='side'?-1:Math.sign(p.x)||1;x.lineWidth=.06*r;x.beginPath();x.moveTo(ex-s*.16*r,ey-.24*r);x.lineTo(ex+s*.12*r,ey-.14*r);x.stroke()}
 x.restore()}
// The mouth for a face (drawn after the body): horror an "O", annoyed a flat scowl, dead a tongue sticking out.
function avFaceMouth(x,sp,view,face,r){if(!face||view==='back')return;let fc=AV_FACE[sp],[mx,my]=view==='side'?fc.sideMouth:fc.mouth;mx*=r;my*=r;x.save();x.lineCap='round';x.strokeStyle='#1a1418';
 if(face==='horror'){x.fillStyle='#5a1020';x.lineWidth=.035*r;x.beginPath();x.ellipse(mx,my+.02*r,.09*r,.13*r,0,0,TAU);x.fill();x.stroke()}
 else if(face==='strain'){x.fillStyle='rgba(255,140,170,.75)';for(let m of view==='side'?[-1]:[-1,1]){x.beginPath();x.ellipse(mx+m*.34*r,my-.1*r,.15*r,.12*r,0,0,TAU);x.fill()}x.lineWidth=.04*r;x.beginPath();x.moveTo(mx-.1*r,my);x.quadraticCurveTo(mx-.05*r,my-.04*r,mx,my);x.quadraticCurveTo(mx+.05*r,my+.04*r,mx+.1*r,my);x.stroke()}
 else if(face==='annoyed'){x.lineWidth=.045*r;x.beginPath();x.moveTo(mx-.13*r,my+.02*r);x.lineTo(mx+.13*r,my-.01*r);x.stroke()}
 else if(face==='dead'){x.lineWidth=.04*r;x.beginPath();x.moveTo(mx-.14*r,my);x.lineTo(mx+.14*r,my);x.stroke();x.fillStyle='#ff6f8e';x.beginPath();x.ellipse(mx+.04*r,my+.12*r,.08*r,.12*r,-.2,0,TAU);x.fill();x.lineWidth=.025*r;x.stroke()}
 x.restore()}
// Draws one avatar with its feet at the origin. o: {sp, color, view, flip, pose, t, r, walk (0–1), phase, full, tilt, seed,
// dmg (injury tier), hurt (share of health lost: the droop), face (horror, annoyed, dead), hide (a Set of rig parts left out)}.
// Poses: idle, walk, charge (trembles when full), push, block, knock (leans by o.tilt) and stun (wobbles, dizzy eyes).
function avDraw(x,o){if(sprite3D(x))return avDraw3D(x,o);let r=o.r,t=o.t,pl=avPal(o.color),flip=o.flip||1,pose=o.pose,ph=o.phase||0,w=pose==='walk'?o.walk??1:0,arm=AV_ARM[o.sp],pos=AV_ARMS[o.view][pose==='walk'?'idle':pose],
 sx=1,sy=1,lean=0,dx=0,dy=0,swing=Math.sin(ph)*w,hide=o.hide;
 if(pose==='idle'){sy=1+Math.sin(t*2.6+(o.seed||0))*.03;sx=2-sy}
 else if(pose==='walk')dy=-Math.abs(Math.sin(ph))*.1*w;
 else if(pose==='charge'){let k=o.charge??1;if(o.view==='side'){lean=-(.1+.22*k);dx=-.1*k*flip}else dy=.04*k;if(o.full)dx+=Math.sin(t*70)*.03}
 else if(pose==='push'){if(o.view==='side'){lean=.22;dx=.12*flip;sx=1.1;sy=.94}else{sy=1.05;sx=.97;dy=o.view==='front'?.08:-.08}}
 else if(pose==='block'){sx=1.05;sy=.93}
 else if(pose==='knock')sy=.96;
 else if(pose==='stun')lean=Math.sin(t*7)*.12;
 else if(pose==='jab'){if(o.view==='side'){lean=.12;dx=.1*flip}else sy=1.03}
 else if(pose==='windup'){sx=.93;sy=1.07;if(o.view==='side'){lean=-.2;dx=-.08*flip}dx+=Math.sin(t*60)*.02}
 else if(pose==='swing'){if(o.view==='side'){lean=.3;dx=.18*flip}else{sx=1.08;sy=.94}}
 else if(pose==='reach'){if(o.view==='side'){lean=.16;dx=.08*flip}}
 else if(pose==='hold'){sx=1.03;sy=.97}
 else if(pose==='held'){dy=-.35;lean=Math.sin(t*22)*.14}
 else if(pose==='throw'){if(o.view==='side')lean=.3}
 else if(pose==='flinch'){sx=1.05;sy=.92;lean=o.view==='side'?-.25:Math.sin(t*40)*.05}
 // Below 25% health (injury tier 3) the idle bob slows into a weary sway.
 if(o.dmg>=3&&(pose==='idle'||pose==='walk')){lean+=Math.sin(t*2.2)*.07;if(pose==='idle'){sy=1+Math.sin(t*1.3)*.035;sx=2-sy}}
 // X39.13: the droop by health lost, squashed down in 2D.
 if(o.hurt&&(pose==='idle'||pose==='walk')){let h=o.hurt*settings.hurtDroop;sy*=1-.07*h;sx*=1+.035*h}
 let body=avBuild(o.sp,o.view).filter(p=>!hide?.has(p.g)).map(p=>p.ft==null||!w?p:o.view==='side'?{...p,x:p.x+p.ft*swing*.14}:{...p,y:p.y-Math.max(0,p.ft*swing)*.12}),behind=[],front=[];
 pos.forEach(([px,py,f],i)=>{let g=i?'armR':'armL';if(hide?.has(g))return;if(w){if(o.view==='side')px+=(i?1:-1)*swing*.12;else py+=(i?1:-1)*swing*.06}
  let e=avE(px,py,arm.rx,arm.ry,arm.c);e.g=g;if(arm.flipper){let shx=o.view==='side'?0:Math.sign(px)*.35;e.a=Math.atan2(-(px-shx),py+1.25)}(f?front:behind).push(e)});
 x.save();x.translate(dx*r,dy*r);if(o.spin){x.translate(0,-1.1*r);x.rotate(o.spin);x.translate(0,1.1*r)}x.rotate(lean*flip+(o.tilt||0));x.scale(sx*flip,sy);
 let st={dizzy:pose==='stun',face:o.face,view:o.view,look:o.look},headOn=!hide?.has('head');avLayer(x,behind,pl,r,st,t);avLayer(x,body,pl,r,st,t);
 if(headOn){if(o.dmg)drawInjuries(x,o.sp,o.view,o.dmg,r,t);avFaceMouth(x,o.sp,o.view,o.face,r);if(o.crown)drawWornCrown(x,o.sp,o.view,r)}if(front.length)avLayer(x,front,pl,r,st,t);x.restore()}
// X38.09 crown: the previous round's winner wears it on the top of the head, between the ears, tilted a little.
const CROWN_SEAT={rat:-2.16,cat:-2.14,frog:-2.0,penguin:-2.16};
function drawWornCrown(x,sp,view,r){let hx=view==='side'?.06:0;x.save();x.translate(hx*r,CROWN_SEAT[sp]*r);x.rotate(view==='side'?.18:-.1);drawCrown(x,r*.72);x.restore()}
// A gold crown with its base centred on the origin, w wide: a band, three points with pearls and a ruby, ink outline.
function drawCrown(x,w){let h=w*.62,b=w/2;x.save();x.lineJoin='round';x.strokeStyle=PAL.ink;x.lineWidth=Math.max(1.5,w*.07);
 x.beginPath();x.moveTo(-b,0);x.lineTo(-b*1.08,-h);x.lineTo(-b*.45,-h*.52);x.lineTo(0,-h*1.12);x.lineTo(b*.45,-h*.52);x.lineTo(b*1.08,-h);x.lineTo(b,0);x.closePath();x.fillStyle='#ffcf3f';x.fill();x.stroke();
 x.fillStyle='#fff3b0';x.globalAlpha=.7;x.beginPath();x.moveTo(-b*.8,-h*.12);x.lineTo(-b*.86,-h*.7);x.lineTo(-b*.6,-h*.45);x.closePath();x.fill();x.globalAlpha=1;
 x.beginPath();x.rect(-b,-h*.24,2*b,h*.3);x.fillStyle='#e8a417';x.fill();x.stroke();
 for(let [px,py] of [[-b*1.08,-h],[0,-h*1.12],[b*1.08,-h]]){x.beginPath();x.arc(px,py,w*.09,0,TAU);x.fillStyle='#fff3b0';x.fill();x.lineWidth=Math.max(1,w*.045);x.stroke()}
 x.beginPath();x.arc(0,-h*.45,w*.11,0,TAU);x.fillStyle='#ff5c7c';x.fill();x.lineWidth=Math.max(1,w*.045);x.stroke();x.restore()}
// Injuries (fxDamageLook), drawn on the body in the avatar's own units (feet at 0, up negative). At the Full gore level:
// tier 1 (below hpTier1, 90%) a nosebleed and scratches; tier 2 (below hpTier2, 60%) a torn, bleeding ear and a bruised
// eye (X39.13: the body darkens with every lost point instead, avatarColor); tier 3 (below hpTier3, 30%) a bandage round the head with a red seep and one eye swollen shut. At the Cartoon and Off
// gore levels the marks stay bloodless: scuffs and a plaster, a black eye and a torn ear, heavy-lidded eyes and sweat.
// Portraits use the same marks.
const GORE_RED='#c8102e',GORE_DARK='#7a0a1e',GORE_PINK='#ff8fa8';
function goreFull(){return settings.goreLevel>=2}
function drawInjuries(x,sp,view,tier,r,t){if(!tier)return;let fc=AV_FACE[sp]||AV_FACE.rat,S=view==='side',B=view==='back',ink='#1a1418',full=goreFull(),U=v=>v*r;
 let eyes=S?[fc.side]:[[-fc.ex,fc.ey],[fc.ex,fc.ey]],[nx,ny]=S?fc.sideNose:fc.nose,[ex,ey]=S?fc.sideEar:fc.ear;if(B)ex=-ex;
 x.save();x.lineCap='round';x.lineJoin='round';
 let drip=(sx,sy,l,ph)=>{x.strokeStyle=GORE_RED;x.lineWidth=U(.05);x.beginPath();x.moveTo(U(sx),U(sy));x.lineTo(U(sx),U(sy+l));x.stroke();let u=(t*1.2+ph)%1;x.globalAlpha=1-u*.6;x.fillStyle=GORE_RED;x.beginPath();x.arc(U(sx),U(sy+l+u*.35),U(.045),0,TAU);x.fill();x.globalAlpha=1};
 if(full){
  x.strokeStyle=GORE_RED;x.lineWidth=U(.035);for(let [sx,sy,a] of S?[[.05,-.85,.5],[.25,-.5,-.4]]:[[.3,-.85,.5],[-.32,-.55,-.4],[.1,-1.0,.2]]){x.save();x.translate(U(sx),U(sy));x.rotate(a);x.beginPath();x.moveTo(U(-.09),0);x.lineTo(U(.09),0);x.moveTo(U(-.06),U(.05));x.lineTo(U(.07),U(.05));x.stroke();x.restore()}
  if(!B){x.fillStyle=GORE_RED;x.beginPath();x.ellipse(U(nx),U(ny+.05),U(.05),U(.04),0,0,TAU);x.fill();drip(nx-.02,ny+.05,.22,0);if(!S)drip(nx+.04,ny+.05,.14,.5)}
  if(tier>=2){
   if(!B){let [bx,by]=eyes[0];x.strokeStyle='rgba(110,40,120,.8)';x.lineWidth=U(.06);x.beginPath();x.ellipse(U(bx),U(by),U(fc.erx+.04),U(fc.ery+.04),0,0,TAU);x.stroke()}
   x.fillStyle=GORE_RED;x.strokeStyle=GORE_DARK;x.lineWidth=U(.025);x.beginPath();let n=7;for(let i=0;i<=n;i++){let a=Math.PI*(1.05+i/n*.9),rr=i%2?.1:.2;x.lineTo(U(ex+Math.cos(a)*rr),U(ey+.04+Math.sin(a)*rr*.8))}x.closePath();x.fill();x.stroke();
   drip(ex+(ex>0?-.12:.12),ey+.08,.42,.3)}
  if(tier>=3){let [hcx,hcy,hrx,hry]=fc.head,by=fc.band,cx=S?hcx+.1:hcx,rx=S?hrx*.93:hrx,w=rx*Math.sqrt(Math.max(.05,1-((by-hcy)/hry)**2)),kx=B?cx:S?cx-w:cx+w;
   x.save();x.fillStyle='#fbf6ea';x.strokeStyle='#b9ab93';x.lineWidth=U(.025);x.beginPath();x.roundRect(U(cx-w-.03),U(by-.11),U(2*w+.06),U(.22),U(.08));x.fill();x.stroke();
   x.beginPath();x.moveTo(U(cx-w*.6),U(by-.11));x.lineTo(U(cx-w*.45),U(by+.11));x.moveTo(U(cx+w*.15),U(by-.11));x.lineTo(U(cx+w*.3),U(by+.11));x.stroke();
   x.fillStyle='rgba(200,16,46,.7)';x.beginPath();x.ellipse(U(cx+(B?-.2:w*.4)),U(by),U(.12),U(.07),.3,0,TAU);x.fill();
   x.fillStyle='#fbf6ea';for(let a of [-.7,.7]){x.beginPath();x.ellipse(U(kx+(S?-.09:B?0:.09)),U(by+.06),U(.13),U(.06),a+(B?Math.PI/2:0),0,TAU);x.fill();x.stroke()}x.restore();
   if(!B){let [sx,sy]=eyes[eyes.length-1];x.fillStyle='#9b6bb5';x.strokeStyle='#5e3a75';x.lineWidth=U(.03);x.beginPath();x.ellipse(U(sx),U(sy),U(fc.erx*1.06),U(fc.ery*1.02),0,0,TAU);x.fill();x.stroke();
    x.strokeStyle='#3e2450';x.lineWidth=U(.04);x.beginPath();x.moveTo(U(sx-fc.erx*.75),U(sy+.02));x.quadraticCurveTo(U(sx),U(sy+.1),U(sx+fc.erx*.75),U(sy+.02));x.stroke();
    x.fillStyle='rgba(255,255,255,.35)';x.beginPath();x.ellipse(U(sx-fc.erx*.3),U(sy-fc.ery*.45),U(fc.erx*.35),U(fc.ery*.15),-.3,0,TAU);x.fill()}}}
 else{
  x.strokeStyle='rgba(15,19,24,.55)';x.lineWidth=U(.045);for(let [sx,sy,a] of S?[[.05,-.85,.5],[.25,-.5,-.4]]:[[.3,-.85,.5],[-.32,-.55,-.4],[.1,-1.0,.2]]){x.save();x.translate(U(sx),U(sy));x.rotate(a);x.beginPath();x.moveTo(U(-.09),0);x.lineTo(U(.09),0);x.moveTo(U(-.06),U(.05));x.lineTo(U(.07),U(.05));x.stroke();x.restore()}
  let px=S?.1:ex*.5,py=ey+.2;x.save();x.translate(U(px),U(py));x.rotate(.6);for(let a of [0,Math.PI/2]){x.save();x.rotate(a);x.fillStyle='#f3d9b1';x.strokeStyle=ink;x.lineWidth=U(.03);x.beginPath();x.roundRect(U(-.15),U(-.05),U(.3),U(.1),U(.03));x.fill();x.stroke();x.restore()}x.restore();
  if(tier>=2){if(!B){let [bx,by]=eyes[0];x.strokeStyle='rgba(88,52,120,.85)';x.lineWidth=U(.07);x.beginPath();x.ellipse(U(bx),U(by),U(fc.erx+.03),U(fc.ery+.03),0,0,TAU);x.stroke()}
   x.strokeStyle=ink;x.lineWidth=U(.04);x.beginPath();x.moveTo(U(ex-.1),U(ey-.04));x.lineTo(U(ex-.04),U(ey+.06));x.lineTo(U(ex),U(ey-.05));x.lineTo(U(ex+.05),U(ey+.05));x.lineTo(U(ex+.1),U(ey-.03));x.stroke()}
  if(tier>=3){if(!B)for(let [bx,by] of eyes){x.fillStyle='rgba(15,19,24,.85)';x.beginPath();x.ellipse(U(bx),U(by),U(fc.erx),U(fc.ery*.6),0,Math.PI,TAU);x.fill()}
   for(let i=0;i<2;i++){let u=(t*.9+i*.5)%1,sx=(i?-.7:.72)*r,sy=(-2+u*.5)*r;x.globalAlpha=1-u;x.fillStyle='#8fd3ff';x.strokeStyle=ink;x.lineWidth=U(.025);x.beginPath();x.moveTo(sx,sy-U(.1));x.quadraticCurveTo(sx+U(.07),sy,sx,sy+U(.05));x.quadraticCurveTo(sx-U(.07),sy,sx,sy-U(.1));x.fill();x.stroke()}}}
 x.restore()}
function hexMix(a,b,k){let p=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),A=p(a),B=p(b);return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*k).toString(16).padStart(2,'0')).join('')}
// X39.13: the injury tiers start below hpTier1, hpTier2 and hpTier3 (% of maxHealth); below hpTier3 is the danger zone
// (lowHp). hurtK is the share of health lost, which darkens the body (hurtColor) and drives its droop (critter3D).
function dmgTier(p){if(!settings.fxDamageLook||!p.alive||p.hp==null)return 0;return tierAt(hpFrac(p))}
function tierAt(k){let [a,b,c]=[settings.hpTier1,settings.hpTier2,settings.hpTier3].map(v=>v/100).sort((m,n)=>n-m);return k<c?3:k<b?2:k<a?1:0}
function hpFrac(p){return p.hp==null?1:clamp(p.hp/settings.maxHealth,0,1)}
function hurtK(p){return settings.fxDamageLook&&p.alive?1-hpFrac(p):0}
// X39.14 Exhausted: washed out, lighter and greyer, where injury darkens.
function paleColor(c){return hexMix(hexMix(c,'#c9cdd2',.55),'#ffffff',.3)}
function hurtColor(col,h){return hexMix(col,'#0f1318',Math.round(h*settings.hurtDarken/2)/50)}
// The body colour: darkened toward ink by the share of health lost, up to hurtDarken at 0 HP (X39.13; quantised to 2%
// steps), and during a damage flash mixed toward white, then red, by the hit's
// weight (quantised so each player only ever uses a few palettes).
function avatarColor(p){let base=hurtColor(p.color,hurtK(p));if(exhaustedLook(p))base=paleColor(base);let cf=chargeFlashK(p);if(cf>0)base=hexMix(base,'#ffffff',Math.round(cf*.8*10)/10);if(oobBlinkOn(p))return hexMix(base,'#ffffff',.7);if(!settings.fxDamageFlash||!(p.dmgFlashT>0))return base;let u=1-p.dmgFlashT/(p.dmgFlashDur||.2),k=.45+.55*(p.dmgFlashK||0),white=u<.4,amt=Math.round(k*(white?1:1-(u-.4)/.6)*10)/10;return hexMix(base,white?'#ffffff':'#ff3344',amt)}
// The player's picked character; preview frogs without one use their colour's slot animal.
function avSpecies(p){return p.sp||AV_SPECIES[Math.max(0,colors.indexOf(p.color))]}
// Character portraits (menus and HUD cards): vector busts built from the arena avatar's own front-view shapes
// (avBuild), framed from the ears to the paws, so any character takes any player colour. The Detailed finish adds a
// shade crescent and highlight on big shapes and a second eye shine. Every colour is a role derived from the player colour.
// Every portrait (lobby, HUD and win card) sits in the street-sign frame; empty lobby slots show it in grey.
// Head top per species in body-radius units (feet at 0, up negative); a bust shows PORTRAIT_SPAN units below it.
const PORTRAIT_TOP={rat:-2.5,cat:-2.6,frog:-2.3,penguin:-2.52},PORTRAIT_SPAN=2.2;
const PORTRAIT_ROLES=['b','d','l','w','p','o','k','f','n','ol','q','bs','ds','ls','ws','ps','os','bh','dh','lh','wh','ph','oh'];
const PORTRAIT_SIL=Object.fromEntries(PORTRAIT_ROLES.map(k=>[k,k==='k'||k==='ol'?'#06080b':'#18202a'])),PORTRAIT_SIL_FRAME='#2a333e';
const PORTRAIT_SHADE={b:'bs',d:'ds',l:'ls',w:'ws',p:'ps',o:'os'},PORTRAIT_HI={b:'bh',d:'dh',l:'lh',w:'wh',p:'ph',o:'oh'};
const portraitPalCache={},portraitExtras={};
function portraitPal(color,sil){if(sil)return PORTRAIT_SIL;return portraitPalCache[color]??={...avPal(color),q:'rgba(255,120,160,.55)',
 bs:mixHex(color,PAL.ink,.22),ds:mixHex(color,PAL.ink,.55),ls:mixHex(color,'#ffffff',.5),ws:'#d6dee8',ps:'#e2698f',os:'#d9822a',
 bh:mixHex(color,'#ffffff',.42),dh:mixHex(color,'#ffffff',.1),lh:'#ffffff',wh:'#ffffff',ph:'#ffc2d4',oh:'#ffd08a'}}
function polySize(p){let xs=p.pts.map(q=>q[0]),ys=p.pts.map(q=>q[1]);return Math.max(Math.max(...xs)-Math.min(...xs),Math.max(...ys)-Math.min(...ys))}
// Extras per species: under merges into the silhouette behind the head; over sits on the body, before the front arms.
// The frog's eyeballs are tagged lid so they close in the body colour.
function portraitDetail(sp){if(portraitExtras[sp])return portraitExtras[sp];let under=[],over=[];
 for(const p of avBuild(sp,'front'))if(p.eye===1)over.push({...avE(p.x-p.rx*.45,p.y+p.ry*.4,.02,.02,'w',0),eye:2});
 return portraitExtras[sp]={under,over}}
// Eye states drawn in place of the avatar's eye: closed (blink), happy (^, win) and × (ko).
function portraitEye(x,ex,ey,r,mode,pl){x.save();x.strokeStyle=pl.k;x.lineCap='round';x.lineWidth=(mode==='ko'?.07:.085)*r;x.beginPath();
 if(mode==='closed'){x.moveTo(ex-.17*r,ey-.02*r);x.quadraticCurveTo(ex,ey+.1*r,ex+.17*r,ey-.02*r)}
 else if(mode==='happy'){x.moveTo(ex-.17*r,ey+.05*r);x.quadraticCurveTo(ex,ey-.2*r,ex+.17*r,ey+.05*r)}
 else{let d=.09*r;x.moveTo(ex-d,ey-d);x.lineTo(ex+d,ey+d);x.moveTo(ex+d,ey-d);x.lineTo(ex-d,ey+d)}
 x.stroke();x.restore()}
// Like avLayer (outlines first, then fills), plus eye states and the shade crescent and highlight, clipped to each shape.
function portraitLayer(x,list,pl,r,eyes,look){x.lineJoin='round';x.lineCap='round';x.strokeStyle=pl.ol;
 for(let p of list)if(p.o===1){avPath(x,p,r);x.lineWidth=p.k==='l'?(p.w+2*AV_OW)*r:2*AV_OW*r;x.stroke()}
 for(let p0 of list){let p=look&&p0.eye?{...p0,x:p0.x+look[0]*.09,y:p0.y+look[1]*.08}:p0;if(p.eye&&eyes!=='open'){if(p.eye===1)portraitEye(x,p.x*r,p.y*r,r,eyes,pl);continue}
  if(p.sc&&(eyes==='closed'||eyes==='happy'))continue;let c=p.c;avPath(x,p,r);
  if(p.k==='l'){x.strokeStyle=pl[c];x.lineWidth=p.w*r;x.stroke();continue}
  x.fillStyle=pl[c];x.fill();
  if(PORTRAIT_SHADE[c]&&!p.eye&&(p.k==='p'?p.o===1&&polySize(p)>.3:Math.min(p.rx,p.ry)>.12)){x.save();x.clip();x.fillStyle=pl[PORTRAIT_SHADE[c]];x.fill();x.translate(-.07*r,-.09*r);avPath(x,p,r);x.fillStyle=pl[c];x.fill();
   if(p.k==='e'&&p.rx>.4){x.translate(.07*r,.09*r);x.fillStyle=pl[PORTRAIT_HI[c]];x.beginPath();x.ellipse((p.x-.42*p.rx)*r,(p.y-.55*p.ry)*r,.2*p.rx*r,.1*p.ry*r,-.55,0,TAU);x.fill()}x.restore()}
  if(p.o>=2){avPath(x,p,r);x.strokeStyle=pl.ol;x.lineWidth=p.o===3?.035*r:AV_OW*r*.8;x.stroke()}}}
