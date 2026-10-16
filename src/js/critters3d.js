// ---------- Critters ----------
// Happy Tree Friends critters: the picked species (rat, cat, frog, penguin) in the Happy Tree Friends look (a big round
// head, huge bulging eyes), the whole body in the slot colour. Each species' face and markings (the rat's buck teeth
// and heart nose, the cat's triangle ears, stripes and fang, the frog's wide smile, the penguin's mask) are painted on
// the parts as skins. A figure is built in its own frame (+x forward, +y up, +z to the side, feet at y=0) in units of
// R, the drawn body radius (hitbox radius × PLAYER_VISUAL_SCALE × critterScale), and stands about CR.top·R tall.
// Presentation only: the hitbox is still the same circle. Pose names are avPose's.
// The mouse's long, thin pink tail (control points and radii, as CR_TAIL).
const RAT_TAIL=[[-.4,.3],[-.8,.14],[-1.2,.14],[-1.55,.3],[-1.75,.56],[-1.78,.86]],RAT_TAIL_R=[.075,.06,.05,.04,.03,.022];
const CR={top:2.75,mid:1.3},CR_TOP={rat:3.2,cat:3.2,frog:2.3,penguin:2.85};
// The worn crown's seat in the head's own frame (the toad's head is sunk .3, so CR_TOP, a height on the body, would
// bury its crown). CR_TOP still sets the shield, cues and overlays.
const CROWN_SEAT3D={rat:2.9,cat:2.95,frog:2.72,penguin:2.73};
const crPalCache=new Map();
function crPal(color){let c=crPalCache.get(color);if(c)return c;if(crPalCache.size>400)crPalCache.clear();let b=rgb(color),ink=rgb(PAL.ink);
 c={b,d:mixc(b,ink,.4),l:mixc(b,[1,1,1],.68),f:mixc(b,ink,.16),w:[1,1,1],k:rgb('#1a1418'),m:rgb('#4a1028'),p:rgb('#ff9cba'),o:rgb('#ffa53a'),n:rgb('#e0305a'),eyeOl:rgb('#2a1e33')};crPalCache.set(color,c);return c}
// Poses whose legs keep walking while the critter moves: the upper body holds its pose.
const CR_LEG_WALK=new Set(['idle','charge','push','block','taunt','jab','windup','swing','reach','hold','throw','flinch']);
// Carrying a part: poses whose arms give way to the carry. Head and torso go up in both hands overhead; anything
// smaller is brandished in the right hand. Held, stunned, knocked back, flinching and throwing keep their arms. The
// carry arms bend at an elbow held out to the side, so they clear the head: hand (h) and elbow (e), +z to the side.
const CARRY_ARMS=new Set(['idle','walk','charge','push','block','jab','windup','swing','reach']),CARRY_ARM={big:{h:[.04,2.95,.9],e:[-.02,1.75,1.02]},small:{h:[.15,2.15,1.06],e:[.05,1.45,.95]}};
// Hands per pose: [forward, up, out to the side]. Walk swings the idle hands.
const ARM3={idle:[.1,.62,.66],charge:[-.34,.74,.6],push:[.8,1.02,.34],block:[.52,1.74,.3],knock:[-.05,1.62,.8],stun:[.04,.5,.68],windup:[-.38,1.64,.42],swing:[.84,.9,.3],reach:[.8,1.12,.36],hold:[.6,1.44,.34],held:[.1,1.66,.82],throw:[.64,1.74,.3],flinch:[.34,1.64,.48]};
// Rig groups and their joints in figure units: ragdoll flops turn about the joints, severed parts centre on CR_CENTRE,
// and stumps sit on the joints facing CR_STUMP_N (away from the torso).
// Tails: control points (forward, up) from the rump, and radii. The rat's leaves low, trails out and lifts its last
// third; the cat's sweeps out behind, rises to the shoulder and curls its tip away from the head.
const CR_TAIL={rat:[[-.4,.3],[-.75,.17],[-1.1,.2],[-1.33,.4],[-1.4,.7]],cat:[[-.38,.45],[-.78,.42],[-1.08,.62],[-1.14,.98],[-1.3,1.2]]},CR_TAIL_R={rat:[.06,.05,.04,.03,.022],cat:[.105,.1,.096,.092,.088]};
const CR_JOINT={head:[0,1.22,0],armL:[.02,1.02,-.42],armR:[.02,1.02,.42],legL:[.04,.3,-.27],legR:[.04,.3,.27],tail:[-.42,.38,0]},
 CR_CENTRE={head:[0,1.95,0],torso:[0,.7,0],armL:[.06,.82,-.55],armR:[.06,.82,.55],legL:[.06,.16,-.27],legR:[.06,.16,.27],tail:[-.9,.55,0],body:[0,1.1,0]},
 CR_STUMP_N={head:[0,1,0],armL:[0,0,-1],armR:[0,0,1],legL:[0,-1,0],legR:[0,-1,0],tail:[-1,0,0]};
// o: {sp, color, x, z, y (lift), yaw, R, pose, t, walk, phase, charge, full, face, crown, alpha, sil, tilt {x, z, a},
// squash, dmg, seed, wob, sway ({ta, tb, ea}: tail yaw and lift and ear tilt, from the springs), look ([x, y] toward a screen point, for a critter facing the camera), solid (a flat
// silhouette colour, with solidInk), carry ('big' or 'small': the arms of a carry) and out (receives the body frame Bm
// and the hands in it, for the carried part)}. Faces: horror, annoyed, strain, dead, blink, happy. Remains also pass root (a world matrix in place of x, z and yaw, already scaled by R), hide
// (rig groups left out, each capped with a stump), only (one group alone, with its own stump), flop ({group: {a}}) and
// gore (Full level: red stumps; otherwise bloodless pink). anim: a baked clip's pose (animRetarget, anim.js).
// Taunt hands in figure units [forward, up, out]; s is the side (+1 right). o: {kind, k (0-1), rude}. The raised hands
// sit out past the head's side (the frog's is the widest, .98), so no arm crosses it: Swear pumps a wide V,
// alternating; the Cheeky hands wave beside the head.
// The raised hands' reach out to the side (TAUNT_SPREAD) is per species, just clearing its head and ears; the penguin's
// flippers keep the widest.
const PUMP_PUFF=.7,TAUNT_WAVE=[.15,1.85,1.35],TAUNT_SPREAD={rat:1.2,cat:1.2,frog:1.3,penguin:1.55};
// Pumped (o.pumped {k: 1, easing to 0 over the last PUMP_EASE seconds; age: seconds since the taunt ended}): a pulsing
// warm-orange rim on every outline, rising embers and the smug face. The orange sits between Ember's red and the parry
// gold, apart from both.
const PUMP_RIM=rgb('#ff7a00'),PUMP_SPARK=[rgb('#ffb02e'),rgb('#ff7a00'),rgb('#fff0a0')],PUMP_EASE=.5;
// C8: with the On-critter HUD the embers (o.pumped.e) thin out over the buff's last PUMP_EMBER_EASE seconds.
const PUMP_EMBER_EASE=1;
function tauntHand(o,s,t,sp){let kd=o?.kind,k=o?.k||0,rude=!!o?.rude,hip=[-.05,.78,.64],sw=TAUNT_SPREAD[sp]??1.55,peng=sp==='penguin',wave=()=>[TAUNT_WAVE[0]+.1*Math.sin(t*26+s),TAUNT_WAVE[1],Math.min(TAUNT_WAVE[2],sw+.05)];
 if(kd==='swear')return rude?[(peng?.25:.42)+.08*Math.sin(t*30+s),2.05+.16*Math.sin(t*30+(s>0?0:Math.PI)),sw]:wave();
 if(kd==='finger')return s>0?(rude?[.95,1.6,.75]:[.95,1.25,.75]):hip;
 if(kd==='butt')return s>0&&rude?[-.6,.72+.12*Math.sin(t*18),.64]:[.5,.42,.56];
 if(k<.55)return s>0?[1.02+.13*Math.sin(t*16),1.25,.45]:hip;
 if(!rude)return wave();
 let u=clamp((k-.55)/.3,0,1);return s>0?[peng?1.12:1.02,1.34,.55-.65*u]:hip}
// The throat slash's elbow: out to the side and forward, so the arm wraps round the body, never through it.
function tauntElbow(o,s,sp){return o?.kind==='beckon'&&o.rude&&o.k>=.55&&s>0?[.62,1.15,sp==='penguin'?.98:.74]:null}
function critter3D(list,o){let R=o.R,pl=crPal(o.color),sp=o.sp,t=o.t,A3=o.anim,pose=o.pose||'idle',w=pose==='walk'?o.walk??1:0,wl=pose==='walk'?w:CR_LEG_WALK.has(pose)?o.walk||0:0,ph=o.phase||0,swing=Math.sin(ph)*w,alpha=o.alpha??1,ghost=alpha<1,
  pass=ghost?'g':'r',ow=ghost?0:INKW()/R,sq=o.squash||0,frog=sp==='frog',peng=sp==='penguin',rat=sp==='rat',isCat=sp==='cat',G='torso',show=g=>!(o.hide&&o.hide.has(g))&&(!o.only||o.only===g);
 let sx=1,sy=1,lean=0,roll=0,dx=0,lift=0;
 if(pose==='idle'){sy=1+Math.sin(t*2.6+(o.seed||0))*.03;sx=2-sy}
 else if(pose==='charge'){let k=o.charge??1;lean=-(.1+.22*k);dx=-.08*k;sy=1-.06*k;if(o.full)dx+=Math.sin(t*70)*.03}
 else if(pose==='push'){lean=.26;dx=.1;sx=1.08;sy=.94}
 else if(pose==='block'){sx=1.05;sy=.93}
 else if(pose==='knock')sy=.96;
 else if(pose==='stun')roll=Math.sin(t*7)*.14;
 else if(pose==='jab'){lean=.12;dx=.08}
 else if(pose==='windup'){sx=.94;sy=1.06;lean=-.2;dx=-.06+Math.sin(t*60)*.02}
 else if(pose==='swing'){lean=.3;dx=.15;sx=1.06;sy=.94}
 else if(pose==='reach'){lean=.16;dx=.06}
 else if(pose==='hold'){sx=1.03;sy=.97}
 else if(pose==='held'){lift=.4;roll=Math.sin(t*22)*.16}
 else if(pose==='throw')lean=.3;
 else if(pose==='flinch'){sx=1.05;sy=.92;lean=-.25}
 else if(pose==='taunt'){let kd=o.taunt?.kind;if(kd==='swear'){lean=.16+Math.sin(t*22)*.05;sy=1+Math.abs(Math.sin(t*22))*.04;sx=2-sy}else if(kd==='finger')lean=-.12;else if(kd==='butt'){lean=.5;roll=Math.sin(t*20)*.22;dx=-.12}else lean=.1}
 // Standing or walking, the critter droops forward in proportion to the health it has lost (o.hurt, 0–1, times
 // hurtDroop: at ×1 the full slump at 0 HP); in the danger zone (injury tier 3) it also sways and pants, under either
 // HUD.
 // Broken (o.dazed) sways, wider and slower standing still (the dazed idle) and lighter on the move; Exhausted (face
 // tired) hangs forward.
 if(o.dazed){let idle=pose==='idle';roll+=Math.sin(t*(idle?4:5.5))*(idle?.17:.07);if(idle){lean+=.05+.05*Math.sin(t*2.3);sy*=.97;sx*=1.02}}
 if(o.face==='tired'&&(pose==='idle'||pose==='walk')){lean+=.18;dx+=.04;sy*=.97}
 if(pose==='idle'||pose==='walk'){let h=(o.hurt||0)*settings.hurtDroop;lean+=.2*h;dx+=.05*h;if(o.dmg>=3){let k=.9+.05*Math.abs(Math.sin(t*7.5));roll+=Math.sin(t*2.2)*.07;sy*=k;sx*=1+(1-k)*.8}}
 // A baked clip (o.anim, from animRetarget) sets the body's offset, lift and turn, and every limb; its tuck (R) sinks the
 // head into the shoulders (the duel's crouch). A whole-body pose (A3.M: lying, a ragdoll) gives the body's matrix.
 if(A3){sx=sy=1;lean=A3.lean;roll=A3.roll;dx=A3.dx;lift=0;w=wl=swing=0}
 let bob=Math.abs(Math.sin(ph))*.07*wl,tilt=o.tilt?M4.axis(o.tilt.z,0,-o.tilt.x,o.tilt.a):IDENT,
  root=o.root||M4.ch(M4.t(o.x,(o.y||0)+lift*R,o.z),tilt,M4.ry(o.yaw),M4.s(R*(1+.35*sq),R*(1-.3*sq),R*(1+.35*sq))),
  Bm=A3&&A3.M?M4.mul(root,A3.M):M4.ch(root,M4.t(dx,bob+(A3?A3.lift:0),A3?A3.dz:0),M4.t(0,.5,0),M4.rx(roll),M4.rz(-lean),A3?M4.ry(A3.tw):IDENT,M4.t(0,-.5,0),M4.s(sx,sy,sx)),
  col=c=>o.solid?o.solid:ghost?[c[0],c[1],c[2],alpha]:c,
  tier=o.dmg||0,gf=o.gore??goreFull(),sk=e=>e&&!o.solid?{a:e.a||null,b:e.b||null,roles:crRoles(o.color,e.r||'body',o.face,gf)}:null,
  add=(sh,m,d,c,e={})=>{let rm=rim&&!e.flat&&!e.owAbs;if(show(G))P(list,sh,m,d,col(c),{pass,ow:e.owAbs??(e.ow===0?0:ow*(e.ow??1)*(rm?rimW:1)),pull:e.pull,sil:o.sil,cast:!ghost&&(e.cast??true),mode:o.solid||e.flat?1:0,ink:o.solid?o.solidInk:rm?rim:e.ink,wob:o.wob,skin:sk(e.skin)})},
  tube=(M,pts,rs,c,e={})=>{if(!show(G))return;let k=ow*(e.ow??1)*(rim?rimW:1),[g0,h0]=tubePair(pts,rs,k),g=dynMesh(g0),h=h0?dynMesh(h0):null;PM(list,g,h,M,h?M:null,col(c),{pass,sil:o.sil,cast:!ghost,mode:o.solid?1:0,ink:o.solid?o.solidInk:rim||e.ink,wob:o.wob,skin:sk(e.skin)})},
  at=(M,x,y,z,rot)=>rot?M4.ch(M,M4.t(x,y,z),rot):M4.mul(M,M4.t(x,y,z)),
  limb=(M,a,b,r,c,e)=>{let s=seg(a,b);add(SHAPE.sphere,M4.mul(M,s.m),[r,s.l/2+r*.7,r],c,e)},
  // A group's frame turned about its joint by its ragdoll flop, about the figure's forward axis (the 2D flop turned in
  // the front view's plane).
  J=(M,g)=>{let f=o.flop?.[g];if(!f)return M;let j=CR_JOINT[g];return M4.ch(M,M4.t(j[0],j[1],j[2]),M4.rx(f.a*(g==='head'?.5:1)),M4.t(-j[0],-j[1],-j[2]))},
  frames={},sw=o.sway||{},TJ=CR_JOINT.tail,pu=!o.solid&&!ghost?o.pumped:null,pk=pu?pu.k:0,rim=pu?PUMP_RIM:null,rimW=pu?1.5+.5*Math.sin(t*9):1,
  // Pumped species touches: the cat's ears flick back, the mouse's whiskers twitch in bursts.
  ET=M4.rz((sw.ea||0)-(isCat?.65*pk:0)),wt=rat&&pk?.18*Math.sin(t*44)*(Math.sin(t*3.3)>0?1:0):0;
 // Feet step with the walk, and in any grounded pose while moving, by speed; the penguin's are orange. Ragdolls and a
 // severed leg keep a short shin.
 // A clip's legs run hip, knee, foot (or hip to foot, straight); the feet turn with the hips.
 if(A3)for(let s of [-1,1]){G=s<0?'legL':'legR';let L=frames[G]=root,g=A3.leg[s<0?'L':'R'],F=M4.ch(L,M4.t(...g.f),A3.Mr||M4.ry(A3.fy));
  if(A3.straight)limb(L,g.hip,g.f,.11,pl.b,{ow:.7});else{limb(L,g.hip,g.k,.11,pl.b,{ow:.7});limb(L,g.k,g.f,.1,pl.b,{ow:.7})}
  if(frog){add(SHAPE.sphere,at(F,.14,-.03,0),[.38,.07,.3],pl.f);for(let k of [-1,0,1])add(SHAPE.ball,at(F,.48,-.03,k*.15),[.07,.05,.07],pl.f,{ow:.5})}
  else add(SHAPE.sphere,at(F,peng?.16:rat?.14:.06,0,0),peng?[.36,.11,.24]:rat?[.34,.1,.16]:[.27,.13,.19],peng?pl.o:rat?pl.p:isCat?pl.w:pl.f)}
 else for(let s of [-1,1]){G=s<0?'legL':'legR';let L=frames[G]=J(root,G),q=ph+(s>0?0:Math.PI),fwd=Math.sin(q)*.26*wl+(pose==='push'||pose==='swing'?s*.12:0),up=Math.max(0,Math.cos(q))*.12*wl;
  if(frog){let fz=s*.46;add(SHAPE.sphere,at(L,-.1,.34,fz*.92,M4.rz(.55)),[.42,.24,.26],pl.b,{ow:.7});add(SHAPE.sphere,at(L,fwd+.14,.07+up,fz),[.38,.07,.3],pl.f);for(let k of [-1,0,1])add(SHAPE.ball,at(L,fwd+.48,.07+up,fz+k*.15),[.07,.05,.07],pl.f,{ow:.5})}
  else add(SHAPE.sphere,at(L,fwd+(peng?.16:rat?.14:.06),peng||rat?.1+up:.12+up,s*.27),peng?[.36,.11,.24]:rat?[.34,.1,.16]:[.27,.13,.19],peng?pl.o:rat?pl.p:isCat?pl.w:pl.f);if(o.only===G||o.flop)limb(L,[.04,.3,s*.27],[fwd+.04,.14+up,s*.27],.11,pl.b,{ow:.7})}
 // Tails: one smooth tapered tube through a few control points, bent along its length by the springs (the yaw and lift
 // grow toward the tip) with a gentle wiggle; the cat's carries its stripe rings. The penguin's stays a dark cone.
 G='tail';let Bt=frames.tail=J(Bm,'tail');
 if(sp==='rat'||sp==='cat'){let cat=sp==='cat',T0=rat?RAT_TAIL:CR_TAIL[sp],n=T0.length,rs=rat?RAT_TAIL_R:CR_TAIL_R[sp],ta=sw.ta||0,tb=-(sw.tb||0),
   pts=T0.map((q,i)=>{let k=i/(n-1),x=q[0]-TJ[0],y=q[1]-TJ[1],z=Math.sin(t*(cat?2:2.4)+i*.8)*(cat?.07:.06)*k,cb=Math.cos(tb*k),sb=Math.sin(tb*k),x1=cb*x-sb*y,y1=sb*x+cb*y,ca=Math.cos(ta*k),sa=Math.sin(ta*k);
    return[TJ[0]+ca*x1+sa*z,Math.max(rs[i]+.03,TJ[1]+y1),TJ[2]-sa*x1+ca*z]});
  tube(Bt,pts,rs,cat?pl.b:pl.p,{ow:cat?.7:.6,skin:cat?{a:'tail'}:null})}
 else if(peng)add(SHAPE.cone,at(Bt,-.46,.3,0,M4.rz(Math.PI*.62)),[.2,.3,.16],pl.d,{ow:.4});
 // Body: the belly is painted (and, hurt, the scratches or scuffs).
 // Each species' silhouette: the penguin's egg, the mouse's round body, the tabby's slim one, the toad's wide squat one
 // (its head sinks into it).
 let TS=peng?[.88,.7,.86,.66]:rat?[.66,.6,.6,.58]:isCat?[.74,.46,.6,.44]:frog?[.58,.72,.56,.76]:[.7,.5,.56,.48];
 G='torso';frames.torso=Bm;let puff=peng?1+.09*pk:1;add(SHAPE.skin,at(Bm,0,TS[0],0),[TS[1]*puff,TS[2],TS[3]*puff],pl.b,{skin:{a:'tA:'+sp,b:tier?`tB:${sp}:${gf?1:0}`:null,r:'torso'}});
 // The penguin is an egg, its head blended into the body by a neck part carrying the same bib.
 if(peng)add(SHAPE.skin,at(Bm,.02+.04*pk,1.32,0),[.68*puff,.5,.64*puff],pl.b,{skin:{a:'tA:'+sp,r:'torso'}});
 // The cat's fluffy white ruff.
 else if(isCat)for(let i=0;i<9;i++){let a=i/9*TAU;add(SHAPE.ball,at(Bm,Math.cos(a)*.34,1.14+(i%2)*.05,Math.sin(a)*.34),[.19,.17,.19],pl.w,{ow:.5})}
 // Arms: a short limb from the shoulder to a mitten (the penguin's flippers are flat and dark).
 let hands={};for(let s of [-1,1]){G=s<0?'armL':'armR';let A=frames[G]=J(Bm,G),hd=pose==='jab'?(s>0?[.92,1.1,.22]:[.04,.7,.66]):pose==='taunt'?tauntHand(o.taunt,s,t,sp):(ARM3[pose]||ARM3.idle).slice();
  let ca=o.carry&&CARRY_ARMS.has(pose)&&(o.carry==='big'||s>0)?CARRY_ARM[o.carry]:null;if(ca)hd=ca.h.slice();else if(pose==='walk'||pose==='idle'){hd[0]+=-s*swing*.24;hd[1]+=Math.abs(swing)*.04}
  if(frog&&pose!=='taunt'&&!ca)hd[2]+=hd[1]>1.2?.42:.3;let te=pose==='taunt'&&!ca?tauntElbow(o.taunt,s,sp):null,sh=crShoulder(sp,s),hand=hands[s<0?'L':'R']=[hd[0],hd[1],s*hd[2]],path=ca?[sh,[ca.e[0],ca.e[1],s*ca.e[2]],hand]:te?[sh,[te[0],te[1],s*te[2]],hand]:[sh,hand];
  if(A3){let q=A3.arm[s<0?'L':'R'];hand=hands[s<0?'L':'R']=q.h;path=A3.straight?[sh,hand]:[sh,q.e,hand]}
  for(let i=1;i<path.length;i++){let g=seg(path[i-1],path[i]);if(peng){let a=path[i-1],b=path[i],f=Math.min(1,.95/Math.max(.01,g.l));g=seg(a,a.map((v,j)=>v+(b[j]-v)*f));add(SHAPE.sphere,M4.mul(A,g.m),[.08,g.l*.5+.1,.27],pl.d)}else add(SHAPE.sphere,M4.mul(A,g.m),[.12,g.l/2+.06,.12],pl.b,{ow:.7})}
  // The painted pad faces forward, but its beans (the frog's finger dots) turn about the facing axis to point along the
  // forearm, so they sit low on a hanging paw and high on a raised one; a forearm reaching forward leans them up, palm
  // out.
  let fa=path[path.length-2],pawUp=M4.rx(Math.atan2(hand[2]-fa[2],hand[1]-fa[1]+.6*Math.max(0,hand[0]-fa[0])));
  if(!peng)add(isCat||frog?SHAPE.skin:SHAPE.sphere,at(A,...hand,isCat||frog?pawUp:null),[.17,.16,.16],rat?pl.p:isCat?pl.w:pl.b,{ow:.7,skin:isCat||frog?{a:'pA:'+sp,r:'paw'}:null})}
 if(o.out)Object.assign(o.out,{Bm,hands});
 // The taunting hand's finger (up, censored, at Rude; a thumb down at Cheeky).
 if(pose==='taunt'&&o.taunt?.kind==='finger'&&!peng){G='armR';let h=hands.R,up=o.taunt.rude?1:-1;add(SHAPE.sphere,at(frames.armR,h[0]+.03,h[1]+up*.2,h[2]),[.06,.15,.06],rat?pl.p:isCat?pl.w:pl.b,{ow:.6})}
 // Head: everything above the neck nods with the walk. Its markings, mouth and injuries are painted (hA, hB); points of
 // a front view map onto the head's surface (onFace: a frame on the surface, +x out of it, +y up it).
 G='head';let Hm=frames.head=J(M4.ch(Bm,M4.t(0,(frog?-.3:0)-(A3?.tuck||0),0),M4.t(0,1.25,0),A3?M4.ch(M4.ry(A3.hy),M4.rz(-A3.nod),M4.rx(A3.tilt)):M4.rz(Math.sin(ph*2)*.03*w),M4.t(0,-1.25,0)),'head'),fc=AV_FACE[sp],H2=fc.head,HC=frog?[0,1.84,0]:[0,1.95,0],HR=frog?[.8,.62,.98]:[.84,.8,.84],
  surf=(x2,y2,push=0)=>{let d=skinFront(x2,y2,H2),n=nrm3([d[0]/HR[0],d[1]/HR[1],d[2]/HR[2]]);return{p:[0,1,2].map(k=>HC[k]+d[k]*HR[k]+n[k]*push),n}},
  onFace=(x2,y2,push,rot)=>{let s=surf(x2,y2,push),n=s.n,e1=nrm3(cross3([0,1,0],n)),e2=cross3(n,e1);return M4.ch(Hm,M4.basis(s.p,n,e2,[-e1[0],-e1[1],-e1[2]]),rot||IDENT)},
  face=o.face,smug=face==='smug',normal=!face||face==='blink'||face==='happy',rasp=pose==='taunt'&&!!o.taunt&&!o.taunt.rude&&(o.taunt.kind==='swear'||o.taunt.kind==='beckon'&&o.taunt.k>.5),tongue=!peng&&(rasp||face==='dead'||face==='tired'),mface=peng?'n':tongue?'tongue':normal?'n':face;
 add(SHAPE.skin,at(Hm,...HC),HR,pl.b,{skin:{a:'hA:'+sp,b:`hB:${sp}:${mface}:${tier}:${gf?1:0}`,r:'head'}});
 // Pumped: the toad puffs its throat sac once, in the first PUMP_PUFF seconds.
 if(frog&&pu&&pu.age<PUMP_PUFF){let u=Math.sin(Math.PI*pu.age/PUMP_PUFF);if(u>.05)add(SHAPE.sphere,at(Hm,.52+.06*u,1.62-.06*u,0),[.2*u+.06,.17*u+.05,.3*u+.08],pl.l,{ow:.6})}
 if(frog)for(let s of [-1,1]){let torn=s<0&&tier>=2;add(torn?SHAPE.skin:SHAPE.sphere,at(Hm,.24,2.3,s*.42),[.34,.34,.34],pl.b,{skin:torn?{b:`bB:${gf?1:0}`,r:'ear'}:null})}
 // Species: the rat's round ears and the cat's big triangles (pink inside, painted; the left one torn from tier 2),
 // the penguin's tuft.
 if(sp==='rat'||sp==='cat')for(let s of [-1,1]){let e=M4.ch(M4.rx(s*(sp==='cat'?.4:.42)),ET),skin={a:'eA:'+sp,b:s<0&&tier>=2?`eB:${sp}:${gf?1:0}`:null,r:'ear'};
  if(sp==='rat')add(SHAPE.skin,at(Hm,-.12,2.78,s*.62,e),[.07,.56,.54],pl.b,{skin});else add(SHAPE.skinCone,at(Hm,-.05,2.6,s*.48,e),[.17,1.02,.42],pl.b,{ow:.5,skin})}
 if(isCat)for(let s of [-1,1])for(let i=0;i<3;i++)add(SHAPE.cone,at(Hm,.12-i*.1,1.66-i*.1,s*.8,M4.rx(s*(1.75+i*.25))),[.08,.24,.08],pl.b,{ow:.5});
 else if(peng){let Y=rgb('#ffd23f');for(let s of [-1,1])for(let i=0;i<3;i++)add(SHAPE.cone,at(Hm,.5-i*.12,2.4+i*.03,s*(.48+i*.05),M4.ch(M4.rx(s*(1.25+i*.12)),M4.rz(.55+i*.3))),[.07,.46-i*.08,.07],Y,{ow:.45})}
 // Eyes: big white half-ellipsoids bulging past the head (on bumps for the frog), pupils, shines and lids. Faces:
 // horror pinprick pupils, annoyed half lids, strain closed lids, dizzy orbiting pupils, dead × eyes. Hurt: the swollen
 // lid (Full) or heavy lids.
 let ex=frog?.45:.64,ey=frog?2.36:2.06,ez=frog?.42:.26,er=frog?[.2,.24,.21]:[.24,.32,.25],dizzy=pose==='stun'||!!o.dazed;
 // The bruise (Full) or black eye (tier 2 up) is the right eye's own outline, thicker and coloured, pulled toward the
 // camera so it rings the bulging eye. Every critter's lids are its body colour, the penguin's too.
 let lidC=pl.b,bruiseC=gf?mixc(pl.b,[110/255,40/255,120/255],.8):mixc(pl.b,[88/255,52/255,120/255],.85);
 for(let s of [-1,1]){let E=at(Hm,ex,ey,s*ez,M4.ry(-s*.22)),bz=tier>=2&&s>0&&!o.solid;add(SHAPE.sphere,E,er,pl.w,bz?{flat:true,ink:bruiseC,owAbs:ow*.8+.075,pull:.3*R}:{flat:true,ink:pl.eyeOl,ow:.8});
  if(tier>=3&&gf&&s<0){add(SHAPE.skin,at(E,.01,0,0),[er[0]*1.12,er[1]*1.06,er[2]*1.12],rgb('#9b6bb5'),{ink:rgb('#5e3a75'),ow:.5,skin:{a:'lid',r:'lid'}});continue}
  let px=er[0]-.01,py=face==='tired'?-.06:0,pz=-s*.04,pr=face==='horror'?.4:1;if(dizzy){let a=t*9*s;py=Math.cos(a)*.08;pz+=Math.sin(a)*.08}if(o.look){pz-=o.look[0]*.08;py-=o.look[1]*.08}
  if(face==='blink'||face==='happy'){add(SHAPE.sphere,at(E,.01,0,0),[er[0]+.015,er[1]+.015,er[2]+.015],lidC,{ow:.5});if(face==='blink')add(SHAPE.box,at(E,
   er[0]+.02,-.03,0),[.02,.035,er[2]*1.3],pl.k,{flat:true,ow:0});else for(let k of [-1,1])add(SHAPE.box,at(E,er[0]+.02,.02,k*.07,M4.rx(k*.7)),[.02,.04,
   er[2]*.75],pl.k,{flat:true,ow:0})}
  else if(face==='dead')for(let k of [-1,1])add(SHAPE.box,at(E,er[0]+.01,0,0,M4.rx(k*.78)),[.03,.05,er[1]*1.15],pl.k,{flat:true,ow:0});
  else if(face==='strain'){add(SHAPE.sphere,at(E,.01,0,0),[er[0]+.015,er[1]+.015,er[2]+.015],lidC,{ow:.5});add(SHAPE.box,at(E,er[0]+.02,0,0,M4.rx(s*.35)),[.02,.04,er[2]*1.4],pl.k,{flat:true,ow:0})}
  else{add(SHAPE.sphere,at(E,px,py,pz),[.05,.12*pr,.09*pr],pl.k,{flat:true,ow:0});if(face!=='horror')add(SHAPE.ball,at(E,px+.02,py+.08,pz-s*.04),[.03,.03,.03],pl.w,{flat:true,ow:0});
   if(face==='annoyed')add(SHAPE.sphere,at(E,.01,.16,0,M4.rx(-s*.4)),[er[0]+.02,er[1]*.55,er[2]+.02],lidC,{ow:.5});
   // Smug: a half-lidded glare under a brow tilted down and in; both lift away over the last PUMP_EASE seconds.
   else if(smug){let up=1-pk;add(SHAPE.sphere,at(E,.01,er[1]*(.34+.7*up),0,M4.rx(-s*.12)),[er[0]+.02,er[1]*.6,er[2]+.02],lidC,{ow:.5});add(SHAPE.rbox,at(E,er[0]*.5,er[1]*(1.08+.5*up),0,M4.rx(-s*.42)),[.06,.045,er[2]*.95],pl.k,{flat:true,ow:0})}
   else if(face==='tired')add(SHAPE.sphere,at(E,.01,er[1]*.36,0),[er[0]+.02,er[1]*.66,er[2]+.02],lidC,{ow:.5});
   else if(tier>=3&&!gf)add(SHAPE.sphere,at(E,.015,er[1]*.42,0),[er[0]+.025,er[1]*.62,er[2]+.025],rgb('#2a2630'),{ow:.4})}}
 // Noses and teeth stand on the face (the mouths are painted): the rat's heart nose and buck teeth, the cat's triangle
 // nose and one fang, the penguin's beak. Dead: a tongue.
 if(peng){let tongue=face==='dead'||face==='tired'||rasp,open=tongue||face==='horror'||face==='strain',cross=face==='annoyed';
  add(SHAPE.sphere,at(Hm,.86,1.76,0,M4.rz(cross?-.32:smug?.02:-.12)),[.25,.085,.25],pl.o,{ow:.45});add(SHAPE.sphere,at(Hm,.82,open?1.6:cross?1.7:1.68,0,M4.rz(open?-.55:-.2)),[.19,.06,.19],mixc(pl.o,[.6,.2,.1],.25),{ow:.45});
  if(tongue)add(SHAPE.sphere,at(Hm,.98,1.64,0,M4.rz(-.4)),[.15,.05,.1],rgb('#ff6f8e'),{ow:.5})}
 else if(sp==='rat'){let tip=1.13,N=M4.ch(Hm,M4.t(tip-.03,1.78,0));add(SHAPE.sphere,at(Hm,.74,1.72,0,M4.rz(-.08)),[.38,.21,.25],pl.l,{ow:.8});for(let s of [-1,
  1])for(let i=0;i<3;i++)add(SHAPE.box,at(Hm,tip-.2,1.74+(i-1)*.06,s*.42,M4.rx(-s*((i-1)*.22+wt))),[.012,.012,.38],pl.k,{flat:true,ow:0});for(let s of [-1,
  1])add(SHAPE.ball,M4.mul(N,M4.t(0,.02,s*.045)),[.062,.062,.05],pl.n,{ow:0});add(SHAPE.cone,M4.ch(N,M4.t(0,-.05,0),M4.rx(Math.PI)),[.05,.11,.085],pl.n,{ow:0});
  if(normal||smug)for(let s of [-1,1])add(SHAPE.rbox,at(Hm,tip-.14,1.53,s*.05),[.05,.15,.095],pl.w,{flat:true,ow:.35,ink:pl.eyeOl})}
 else if(sp==='cat'){for(let s of [-1,1])for(let i=0;i<3;i++)add(SHAPE.box,at(Hm,.66,1.66+(i-1)*.06,s*.6,M4.rx(-s*(i-1)*.2)),[.012,.012,.42],pl.k,{flat:true,
  ow:0});add(SHAPE.cone,onFace(0,-1.45,.03,M4.rx(Math.PI)),[.05,.09,.09],pl.n,{ow:.3});if(normal||smug)add(SHAPE.cone,onFace(.07,-1.27,.012,M4.rx(Math.PI)),
  [.02,.08,.035],pl.w,{flat:true,ow:.3,ink:pl.eyeOl})}
 if(tongue){if(rat){add(SHAPE.sphere,at(Hm,1.05,1.4,0),[.07,.035,.09],rgb('#5a1020'),{ow:.4});add(SHAPE.sphere,at(Hm,1.12,1.33,0,M4.rz(-1.0)),[.11,.045,.085],rgb('#ff6f8e'),{ow:.5})}
  else add(SHAPE.sphere,M4.mul(onFace(fc.mouth[0],fc.mouth[1]+.02,.02),M4.ch(M4.t(.07,-.05,0),M4.rz(-.6))),[.11,.045,.085],rgb('#ff6f8e'),{ow:.5})}
 // The raspberry's tongue (the penguin's comes out of its beak).

 // Smug: a star glint flashes on the tooth (the toad's painted one, the penguin's beak tip).
 if(smug&&pk>.3){let g=Math.pow(Math.max(0,Math.sin(t*4.2)),10),G0=peng?at(Hm,1.06,1.8,.12):rat?at(Hm,1.08,1.5,.1):isCat?onFace(.13,-1.24,.06):onFace(fc.mouth[0]+.36,fc.mouth[1]-.04,.06);
  if(g>.05)for(let a of [0,Math.PI/2])add(SHAPE.box,M4.mul(G0,M4.rx(a+.4)),[.012,.13*g,.026*g+.006],[1,1,1],{flat:true,ow:0,cast:false})}
 // Pumped embers: sparks rising round the body, in the root frame so they never lean with it.
 if(pu){G='torso';let ek=pu.e!=null?pu.e:.4+.6*pk;for(let i=0;i<6;i++){let u=(t*1.15+i/6)%1,a=i*TAU/6+t*.9,rr=.9+.12*Math.sin(i*2.1),k=.12*(1-u)*Math.min(1,
  u*6)*ek;if(k>.01)add(SHAPE.ball,M4.mul(root,M4.t(Math.cos(a)*rr,.35+u*2.7,Math.sin(a)*rr)),[k,k*1.4,k],PUMP_SPARK[i%3],{ow:0,cast:false,flat:true})}}
 // Injuries by health tier and gore level: the scratches, nosebleed, bruise, torn ear and seep are painted; the
 // plaster, bandage and its knot, the lids above, the falling drips and the sweat are meshes.
 if(tier){let drop=(x2,y2,p0,c,r=.045)=>{let u=(t*1.2+p0)%1,s=surf(x2,y2,.04),k=r*(1-u*.5);add(SHAPE.ball,at(Hm,s.p[0]+.05*u,s.p[1]-u*.38,s.p[2]),[k*1.1,k*1.3,k*1.1],c,{ow:0,cast:false})};
  if(gf){let [nx,ny]=fc.nose;if(peng)ny=-1.22;drop(nx-.02,ny+.27,0,rgb(GORE_RED));drop(nx+.04,ny+.19,.5,rgb(GORE_RED));if(tier>=2&&!frog){let [ex2,ey2]=fc.ear;drop(ex2-.12,ey2+.5,.3,rgb(GORE_RED))}
   if(tier>=3){let bc=-(fc.band-H2[1])/H2[3]+(frog?0:.13),bh=(frog?.11:.09)/H2[3],B=M4.ch(Hm,M4.t(...HC),M4.rz(.12)),cream=[1,.98,.94],ink=rgb('#b9ab93'),
    hk=ow*.5,[g,h]=meshCached('b'+[...HR,bc,bh,hk].map(v=>v.toFixed(4)).join(),()=>[bandGeo(HR,bc-bh,bc+bh,.04),hk>0?bandGeo(HR,bc-bh-hk/HR[1],bc+bh+hk/HR[1],
    .04+hk):null]);
    if(show('head'))PM(list,g,h,B,h?B:null,col(cream),{pass,sil:o.sil,cast:!ghost,mode:o.solid?1:0,ink:o.solid?o.solidInk:ink,wob:o.wob,skin:o.solid?null:{a:'band',b:null,roles:crRoles(o.color,'band')}});
    let kz=-(HR[2]*Math.sqrt(Math.max(0,1-bc*bc))+.05);for(let k of [-1,1])add(SHAPE.sphere,M4.ch(B,M4.t(-.06,bc*HR[1]+k*.04,kz-.06),M4.rx(k*.7-.2)),[.05,.065,.14],cream,{ink,ow:.5})}}
  else{let [ex2,ey2]=fc.ear,P0=onFace(ex2*.5,ey2+.2,.02);for(let a of [0,Math.PI/2])add(SHAPE.rbox,M4.mul(P0,M4.rx(.6+a)),[.03,.11,.33],rgb('#f3d9b1'),{ink:pl.k,ow:.4});
   if(tier>=3)for(let i=0;i<2;i++){let u=(t*.9+i*.5)%1,s=surf(i?-.66:.68,-2+u*.5,.14),k=1.4*(1-u*.6),c=rgb('#8fd3ff');add(SHAPE.ball,at(Hm,...s.p),[.06*k,.07*k,.06*k],c,{ink:pl.k,ow:.4,cast:false});add(SHAPE.cone,at(Hm,s.p[0],s.p[1]+.08*k,s.p[2]),[.035*k,.08*k,.035*k],c,{ow:0,cast:false})}}}
 // The previous round's winner wears the crown between the ears (the toad's rests across its eye domes).
 if(o.crown)crown3D(add,at(Hm,-.04,CROWN_SEAT3D[sp]??CR.top-.12,0,M4.rz(-.12)));
 // Stumps where groups came off: on the body for every hidden group, and on a severed group at its own joint.
 let sc=o.gore?rgb(GORE_RED):rgb('#ffc9d3'),stump=(M,g,flip)=>{let j=CR_JOINT[g],n=CR_STUMP_N[g].map(v=>v*(flip?-1:1)),s=seg(j.map((v,i)=>v-n[i]*.03),j.map((v,i)=>v+n[i]*.03)),rr=g==='head'?.3:g==='tail'?.06:.12;
  P(list,SHAPE.sphere,M4.mul(M,s.m),[rr,.07,rr],col(sc),{pass,ow:0,cast:false,sil:o.sil});P(list,SHAPE.ball,M4.mul(M,M4.t(j[0]+n[0]*.06,j[1]+n[1]*.06,j[2]+n[2]*.06)),[rr*.38,rr*.38,rr*.38],col([1,.98,.94]),{pass,ow:0,cast:false})};
 if(o.hide&&show('torso'))for(let g of o.hide)if(CR_JOINT[g])stump(Bm,g,false);
 if(o.only&&CR_JOINT[o.only])stump(frames[o.only],o.only,true);
 if(o.only==='torso')for(let g of ['head','armL','armR','legL','legR'])stump(Bm,g,false)}
// A gold crown with three points, pearls and a ruby, its base on the frame C's origin (figure units).
function crown3D(add,C){let gold=rgb('#ffcf3f');add(SHAPE.frustum,C,[.32,.2,.32],gold);for(let k=0;k<3;k++){let a=k/3*TAU;add(SHAPE.cone,M4.mul(C,
 M4.t(Math.cos(a)*.22,.17,Math.sin(a)*.22)),[.08,.16,.08],gold);add(SHAPE.ball,M4.mul(C,M4.t(Math.cos(a)*.22,.27,Math.sin(a)*.22)),[.035,.035,.035],
 rgb('#fff3b0'),{ow:0})}add(SHAPE.ball,M4.mul(C,M4.t(.3,0,0)),[.05,.05,.05],rgb('#ff5c7c'),{ow:0})}
// A live player: pose, facing (turned smoothly toward the sim's facing), knockback tilt, spin, landing squash, the
// phase ghost and the damage tint all come from the player's sim state. The round's winner cheers through
// the round-end beat, turned to the camera, hopping with its arms up and happy eyes.
function crR(p){return p.r*PLAYER_VISUAL_SCALE*settings.critterScale}
// Ready (fxReadyShake): a quick squash-and-stretch shake-off over the first 0.4 s of the ready pop.
function readyShake(p){if(!settings.fxReadyShake||!(p.gcReadyFx>0)||!guardCue14())return 0;let c=GC_READY_FX-p.gcReadyFx;return Math.sin(c*28)*Math.max(0,1-c/.4)*.5}
function playerCritter(list,p,t,dt){let cheer=phase==='roundEnd'&&p===roundWinner,tt=p.taunt,pose=cheer?'knock':tt?'taunt':avPose(p),ph=p.phaseState,kn=norm(p.kx||0,p.ky||0),want=cheer?-Math.PI/2:Math.atan2(-p.fy,p.fx);
 p.yaw3=p.yaw3==null?want:p.yaw3+wrapAngle(want-p.yaw3)*Math.min(1,dt*20);
 // Secondary motion: the tail swings against turns and lifts with speed and knockback, the ears press back, each on a
 // damped spring, clamped so the tail never dips into the ground.
 let q=p.sec3??={ta:0,va:0,tb:0,vb:0,ea:0,ve:0,yaw:p.yaw3},yr=dt>0?wrapAngle(p.yaw3-q.yaw)/dt:0,walk=clamp(len(p.vx||0,p.vy||0)/settings.moveSpeed,0,1),kb=isKnockedBack(p)?1:0;q.yaw=p.yaw3;
 if(pose==='push'||pose==='swing'||pose==='throw')q.vb+=dt*40;
 for(let [k,v,T,lo,hi] of [['ta','va',clamp(-yr*.09,-1,1),-1.1,1.1],['tb','vb',.25*walk+.4*kb-.08,-.25,.7],['ea','ve',-.45*walk-.3*kb,-.8,.4]]){q[v]+=(60*(T-q[k])-9*q[v])*dt;q[k]=clamp(q[k]+q[v]*dt,lo,hi)}
 let tilt=pose==='knock'&&!cheer&&(p.kx||p.ky)?{x:kn.x,z:kn.y,a:.38}:p.carGraceT>0?{x:1,z:0,a:Math.sin(t*28)*.22*p.carGraceT/Math.max(.01,settings.carHitGrace)}:null;
 p.gait3=(p.gait3??p.id*1.7)+dt*14*(.45+.55*walk);
 let ck=p.carry?carryKind(p.carry):null,out=ck||tt?{}:null,yaw3=p.yaw3+(p.spinFx>0?(1-p.spinFx/SPIN_FX)*TAU*(p.avFlip||1):0);
 critter3D(list,{sp:avSpecies(p),color:avatarColor(p),x:p.x+mashWiggle(p),z:p.y,yaw:yaw3,R:crR(p),pose,t,walk,phase:p.gait3,
  charge:chargePoseK(p),full:p.chargeT!=null&&chargeStrength(p.chargeT)>=.999,
   face:p.faceFix?p.faceFix:cheer?'happy':tt?(tt.rude&&tt.kind!=='butt'?'annoyed':'happy'):p.horrorT>0?'horror':exhaustedLook(p)?'tired':p.pumpT>0?'smug':p.annoyT>0?'annoyed':pose==='charge'?'strain':null,
   pumped:p.pumpT>0?{k:clamp(p.pumpT/PUMP_EASE,0,1),age:settings.tauntBuffTime-p.pumpT,e:critterHud()?clamp(p.pumpT/PUMP_EMBER_EASE,0,1):null}:null,taunt:tt?{
   kind:tt.kind,k:tt.t/tt.dur,rude:tt.rude}:null,y:(cheer?Math.abs(Math.sin(t*6))*crR(p)*.35:0)+kerbLift(p.x,p.y),
  crown:isCrowned(p),hurt:hurtK(p),alpha:ghostAlpha(ph),wob:ph?.on?2.2:0,sway:{ta:q.ta,tb:q.tb,ea:q.ea},sil:rgb(p.color),tilt,squash:p.landT>0?landSquash(p.landT/LAND_TIME):readyShake(p),dmg:dmgTier(p),seed:p.id,carry:ck,out,dazed:brokenLook(p)});
 p.c3=ck?{Bm:out.Bm,hands:out.hands,R:crR(p),yaw:yaw3,kind:ck}:null;
 // Where the censor mosaic sits in the world: the taunting hand, or the rump.
 p.tauntW=tt&&out.Bm?{hand:M4.ap(out.Bm,out.hands.R[0]+.03,out.hands.R[1]+.12,out.hands.R[2]),rump:M4.ap(out.Bm,-.52,.62,0)}:null}
// What a carried remain needs: 'big' (a head or torso, both hands overhead) or 'small'.
function carryKind(pc){return pc.kind==='part'&&CARRY_UP[pc.g]!=null?'big':'small'}
// The respawn drop-in: the critter falls onto its spawn point in its last dropInTime, flailing.
function dropIn3D(list,p,t){if(p.alive||!settings.fxRespawn||p.respawn>settings.dropInTime)return;let s=spawnOf(p),k=clamp(p.respawn/settings.dropInTime,0,1);
 critter3D(list,{sp:avSpecies(p),color:p.color,x:s.x,z:s.y,y:DROP_HEIGHT*1.4*k*k,yaw:Math.atan2(-(H/2-s.y),W/2-s.x),R:crR(p),pose:'knock',t,face:'horror',sil:rgb(p.color),seed:p.id})}

