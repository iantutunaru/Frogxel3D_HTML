// ================================================================================================================
// Campaign HQ (X41.01, EXP.hqRoom): the lobby as a compact storefront campaign office in place of the bootcamp's
// clearing. It keeps the bootcamp's lobby state (bootOn, phase 'camp') and its machinery (joining, the countdown, the
// changing booth, Use targets, Straw Candidates, Drop Out, the lobby record); the bootcamp's own entry points branch
// here under the flag, so match code sees the same lobby. The room replaces the world, as the clearing does (the
// spec's fallback: a room past the avenue's far edge needs a reversed camera and a second decal floor), centred on the
// arena's middle: lobbyRoomW × lobbyRoomD inside. Its back (north) wall is the shopfront onto the avenue, the front
// door centre-back; the front (south, the camera's side) is open, a dollhouse cut. Plan in world units from the
// room's walls, so a tuned room size keeps every prop against its wall. Its own fixed camera frames the room.
const HQ_WALL_H=120,HQ_WALL_T=14,HQ_OUT=260,HQ_MAT_GAP=100,HQ_MAT_W=88,HQ_MAT_D=70,HQ_MAT_BAND=28,HQ_PILL=40,HQ_SPOT_Y=44;
function hqOn(){return EXP.hqRoom&&bootOn}
let hqPlanKey='',hqPlanV=null;
// The plan: the room's edges, the four ready mats in a row before the door, the two wall switches either side of them,
// the wardrobe rack down the west wall (species half north, loadout half south), the toy corner east (the wobbly
// dummy, the ballot box, the toy car's track along the east wall, a Straw Candidate at each toy), and the drop spots
// on the rug at the open centre-front.
function hqPlan(){let w=settings.lobbyRoomW,d=settings.lobbyRoomD,key=[w,d,W,H].join();if(key===hqPlanKey&&hqPlanV)return hqPlanV;hqPlanKey=key;
 let cx=W/2,x0=cx-w/2,x1=cx+w/2,y0=H/2-d/2,y1=H/2+d/2,pt=(x,y)=>({x,y}),side=1.5*HQ_MAT_GAP+HQ_MAT_W/2+62,r0=y0+110,r1=y1-70,L=r1-r0;
 return hqPlanV={x0,x1,y0,y1,cx,w,d,
  mats:[0,1,2,3].map(i=>pt(cx+(i-1.5)*HQ_MAT_GAP,y0+68)),
  switches:[{which:'traffic',x:cx-side,y:y0},{which:'grab',x:cx+side,y:y0}],
  rack:{x:x0+22,y0:r0,y1:r1,mid:r0+L*.62},mannequin:pt(x0+30,r0+L*.52),booth:pt(x0+26,r0+L*.32),boothSpot:pt(x0+84,r0+L*.32),loadSpot:pt(x0+84,r0+L*.8),
  wobble:pt(x1-140,y0+196),strawA:pt(x1-222,y0+172),ballot:pt(x1-112,y1-112),strawB:pt(x1-210,y1-108),track:{x:x1-36,y0:y0+150,y1:y1-20},
  spawns:[0,1,2,3].map(i=>pt(cx+(i-1.5)*62,y1-80)),rug:{...pt(cx,y1-92),rx:Math.min(150,w*.24),ry:62}}}
function hqFloorSpan(){let q=hqPlan();return[q.y0-HQ_OUT,q.y1+HQ_OUT]}
// The camera: fitted to the room's floor and its back wall's height with the labels over it (a height h at the wall
// reads as ground h/tan(pitch) further back), in the view above the bottom band (the hint pill, or X41.02's status
// strip when both flags are on), then lifted to sit on that band. lobbyRoomMargin pads it (negative crops).
function hqBand(){return EXP.statusStrip?(stripEl?.offsetHeight||innerHeight*.21)+8:HQ_PILL}
function hqCamera(){let q=hqPlan(),top=(HQ_WALL_H+44)/Math.tan(settings.cameraPitch*Math.PI/180),cw=innerWidth,ch=innerHeight,band=Math.min(hqBand(),ch*.4),
  c=fitCamera(cw,ch,cw,ch-band,{rect:[q.x0,q.y0-top,q.x1,q.y1],margin:settings.lobbyRoomMargin}),s=M4.id();s[13]=band/ch;c.proj=M4.mul(s,c.proj);
 c.vp=M4.mul(c.proj,M4.look(c.eye,c.T,[0,1,0]));return c}
// Walls: the room's four sides as the bootcamp's wall rectangles.
function hqWalls(){let q=hqPlan(),X=-4000,Wd=W+8000;walls.length=0;walls.push({x:X,y:q.y0-4000,w:Wd,h:4000},{x:X,y:q.y1,w:Wd,h:4000},{x:X,y:q.y0,w:q.x0-X,h:q.y1-q.y0},{x:q.x1,y:q.y0,w:X+Wd-q.x1,h:q.y1-q.y0})}
function hqCap(kind,a,b,r,cls='solid'){b=b||a;return{kind,cls,bit:OBSTACLE_CLASSES[cls].bit,r,v:a.y-H/2,ax:a.x,ay:a.y,bx:b.x,by:b.y,fixed:true,boot:true}}
// Solid props: the rack and its mannequin, the wobbly dummy, the ballot box (low, so a thrown body clears it), the
// track's buffer stops.
function hqObstacles(){let q=hqPlan(),r=q.rack,t=q.track;obstacles=[hqCap('rack',{x:r.x,y:r.y0+12},{x:r.x,y:r.y1-12},20),hqCap('post',q.wobble,null,19),
  hqCap('crate',q.ballot,null,22,'low'),hqCap('buffer',{x:t.x,y:t.y0},null,12),hqCap('buffer',{x:t.x,y:t.y1},null,12)];hiddenObstacles=0}
function hqLayout(){placeRoad();let changed=applyZoom();SPAWN_R=BOOT_PAD_R*.8;hqWalls();hqPlan().spawns.forEach((s,i)=>{spawns[i]={...s}});hqObstacles();if(changed)layout();else layout3D()}
// Ready: a candidate stands on their own mat (their slot's), alive and not held. The standing zone is HQ_MAT_W ×
// HQ_MAT_D; the mat runs HQ_MAT_BAND further toward the camera for its painted number.
function hqOnMat(p){let m=hqPlan().mats[p.baseSlot];return!!m&&p.alive&&!p.heldBy&&Math.abs(p.x-m.x)<=HQ_MAT_W/2+4&&Math.abs(p.y-m.y)<=HQ_MAT_D/2+4}
// Who stands on mat i (anyone; another's mat only glows as a hint).
function hqMatBy(i){let m=hqPlan().mats[i];return bootHumans().find(p=>p.alive&&!p.room&&Math.abs(p.x-m.x)<=HQ_MAT_W/2+4&&Math.abs(p.y-m.y)<=HQ_MAT_D/2+4)}
// The hint pill: who can still join and how, how to start, and a controls line (the Command tent is gone).
function hqHint(el){let free=[0,1].filter(i=>!joined.some(x=>x.type==='keyboard'&&x.keyset===i)).map(i=>keysets[i].glyphs.push[0]),
  start=joined.length<2?'Need 2+ candidates':'Everyone on <b>their own mat</b> by the door to start',
  g=(pad,k)=>keycaps([pad],true)+keycaps([...new Set([0,1].map(i=>keyGlyph(keyBinds[i][k])))]),
  ctl=`<span class="pp">${g('A','push')}<span>Push/Dash</span></span><span class="pp">${g('X','light')}<span>Attack</span></span><span class="pp">${g('LB','grab')}<span>Grab</span></span><span class="pp">${g('R1','ability')}<span>Block/Phase</span></span><span class="pp">${g('Y','heavy')}<span>Use</span></span>`,
  html=!bootOn?'':`<span class="hq-row">${joined.length<4?`<span class="pp">${keycaps([...free])}<i class="key round">A</i><span><b>Push/Dash</b> to join</span></span><em>·</em>`:''}<span>${start}</span></span><span class="hq-row hq-ctl">${ctl}</span>`;
 if(html===bootHintKey)return;bootHintKey=html;el.innerHTML=html;el.classList.toggle('show',!!html);el.classList.toggle('hq',!!html)}
// The changing booth's sign (bootOverlay under the flag) stands over its spot.
function hqSignSpot(){return hqPlan().boothSpot}
