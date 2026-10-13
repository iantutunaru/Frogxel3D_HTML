// ================================================================================================================
// Bootcamp lobby (candidate C9). Main menu → Bootcamp → match: instead of character select, a playable army camp
// in a forest clearing, in the match's own camera, where candidates join, warm up along a numbered course and gather on
// the parade ground to start. bootOn while it runs (phase 'camp'); the layout (placeLayout), the floor and the 3D
// statics branch on it. Lobby deaths count for nothing.
// Blockout: every building, station and tree in grey at its footprint, with collision; colour only where it marks
// function. The clearing uses all the ground the fixed camera shows: it runs BOOT_N past the match's north building
// line and BOOT_S past its south one (bootSpan), with a meadow ring between the sand camp and a thin, set-back tree line.
// The plan is in sheet units: u across from x 0, v down from the match's north building line (yT), on the agreed
// BOOT_W × BOOT_D sheet, scaled to the current W and play depth; v runs negative into the north extension.
let bootOn=false,bootCount=0,bootHintKey='';
const BOOT_W=1630,BOOT_D=1076,BOOT_PAD_R=32,BOOT_RESPAWN=.8,BOOT_N=188,BOOT_S=86,BOOT_SIDE=110;
function bootU(u){return u*W/BOOT_W}
function bootV(v){return H/2-fenceV()+v*2*fenceV()/BOOT_D}
function bootP(u,v){return{x:bootU(u),y:bootV(v)}}
// The walkable clearing's y range, and the floor's (the walkable range plus the ground the camera shows past it).
function bootSpan(){return[bootV(-BOOT_N),bootV(BOOT_D+BOOT_S)]}
function floorSpan(){return bootOn?EXP.hqRoom?hqFloorSpan():[bootV(-BOOT_N)-140,bootV(BOOT_D+BOOT_S)+140]:[0,H]}
function yLimits(){return bootOn?[-4000,H+4000]:[0,H]}
// Plan v5. West: the road through the gate to the diagonal truck and its line of four spawn pads; check-in down the
// west edge: the changing room, the Armory and the Command tent, each used from a door spot on its yard side (Y). The
// course runs clockwise: 1 tackle bags (charging south), 2 sand ring, 3 grenade range (throwing east), 4 the Hill, 5 the
// railcart along the north; the parade ground in the centre is the finish. Camp life round the edges.
const BOOT={
 road:[[-320,100],[-120,96],[30,82],[49,87],[120,110],[150,190],[205,265]],gate:{u:45,v0:40,v1:135},
 truck:{a:[160,70],b:[300,210],r:38},pads:[[282,352],[335,299],[388,246],[441,193]],
 room:{u0:40,u1:132,v0:465,v1:600,door:[150,532],mannequin:[190,498],sign:[190,575]},armory:{u0:44,u1:120,v0:700,v1:820,door:[146,760]},
 command:{u0:44,u1:126,v0:860,v1:968,door:[150,914],board:[205,880]},
 bags:{u0:300,u1:560,v0:720,v1:1100,beam:1090,bags:[343,430,517],marks:[[945,'TAP'],[855,'MID'],[745,'FULL']]},
 ring:{u0:706,u1:897,v0:900,v1:1090,dummies:[[769,998],[834,998]]},
 pit:{a:[1095,920],b:[1095,1060]},ammo:[[1050,950],[1050,1030]],line:1110,lineV:[920,1060],dashes:[950,1030],targets:[[1250,960],[1370,1030],[1490,970]],crates:[[1060,890],[1088,876]],
 hill:{u:1290,v:467,R:92,top:50,flag:[1337,380]},
 rail:{u0:965,u1:1535,v:-20,cart:[1250,-20]},
 parade:{u:734,v:494,R:109,stand:{u0:658,u1:810,v0:348,v1:383},feet:[[677,527],[715,538],[753,538],[791,527]],notices:[883,439],flag:[875,560],levers:[[588,455,'traffic'],[588,545,'grab']]},
 mess:{u0:435,u1:674,v0:33,v1:114},campfire:[555,178],water:[790,-40],goat:[720,40],
 tents:[{u0:1535,u1:1603,v0:272,v1:380},{u0:1535,u1:1603,v0:408,v1:516}],laundry:[1494,277,516],
 jeep:{u0:60,u1:158,v0:1040,v1:1083},latrine:{u0:201,u1:239,v0:990,v1:1039},
 lone:[[-50,-140,22,'btree'],[1690,-130,22,'btree'],[1660,1120,18,'bush'],[-40,1110,18,'bush'],[1710,640,16,'bush'],[-70,700,16,'bush']],
 stumps:[[-60,330],[1700,330],[900,-150],[260,-120],[1200,1140],[700,1150]],
 path:[[360,330],[223,470],[223,690],[430,690],[640,690],[800,850],[980,830],[1070,900],[1196,700],[1290,565],[1228,353],[1250,90],[1087,110],[856,408],[793,446]],
 steps:[[1,470,660],[2,935,930],[3,1060,860],[4,1190,397],[5,1011,60]],
 posts:[{name:'Sgt. Ballot',sp:'frog',u:640,v:810},{name:'Cpl. Pollster',sp:'cat',u:1030,v:1010},{name:'Lt. Gridlock',sp:'rat',u:1304,v:70},{name:'Maj. Recount',sp:'penguin',u:1046,v:530}]};
// Blockout greys: buildings, their darker parts, props, trees; and the function colours on the floor.
const BOOT_COL={b:'#c9c5cf',b2:'#aea9b6',p:'#bdb8c3',tree:'#9fb59c',trunk:'#8f8a96',bush:'#a9bfa5',sand:'#ead9b2',dirt:'#dcc69a',gravel:'#e3dccd',lane:'#e4cfa4',ringFloor:'#f0dca8',hill:'#b9cf8f',spot:'#f5d76e',navy:PODIUM.navy,cream:PODIUM.cream};
function bootParade(){let q=BOOT.parade,c=bootP(q.u,q.v);return{x:c.x,y:c.y,r:bootU(q.R)}}
function bootInStage(p){if(EXP.hqRoom)return hqOnMat(p);let c=bootParade();return p.alive&&!p.heldBy&&len(p.x-c.x,p.y-c.y)<=c.r}
// The clearing's walls: north and south of the extended span, and past BOOT_SIDE outside x 0 and W.
function bootWalls(){let [y0,y1]=bootSpan(),x0=-4000,w=W+8000,s=bootU(BOOT_SIDE);walls.length=0;
 walls.push({x:x0,y:y0-4000,w,h:4000},{x:x0,y:y1,w,h:4000},{x:x0,y:y0,w:-s-x0,h:y1-y0},{x:W+s,y:y0,w:x0+w-W-s,h:y1-y0})}
function bootCap(kind,a,b,r,cls='solid'){let A=bootP(a[0],a[1]),Bp=bootP(...(b||a));return{kind,cls,bit:OBSTACLE_CLASSES[cls].bit,r,v:A.y-H/2,ax:A.x,ay:A.y,bx:Bp.x,by:Bp.y,fixed:true,boot:true}}
// A rectangle (u0..u1 × v0..v1) as one capsule along its long side, its radius half the short side.
function bootRectCap(kind,R,cls='solid'){let w=R.u1-R.u0,d=R.v1-R.v0,r=Math.min(w,d)/2;return w>=d?bootCap(kind,[R.u0+r,(R.v0+R.v1)/2],[R.u1-r,(R.v0+R.v1)/2],r,cls):bootCap(kind,[(R.u0+R.u1)/2,R.v0+r],[(R.u0+R.u1)/2,R.v1-r],r,cls)}
function bootObstacles(){let O=[],B0=BOOT,R=(k,r,c)=>O.push(bootRectCap(k,r,c));
 O.push(bootCap('truck',B0.truck.a,B0.truck.b,B0.truck.r));R('room',B0.room);R('quonset',B0.armory);R('tent',B0.command);{let [u,v]=B0.command.board;O.push(bootCap('board',[u-16,v],[u+16,v],7))}R('latrine',B0.latrine);R('jeep',B0.jeep);
 {let b=B0.bags;for(let u of [b.u0+8,b.u1-8])O.push(bootCap('frame',[u,b.beam],null,8));for(let u of b.bags)O.push(bootCap('bag',[u,b.beam-14],null,18))}
 {let g=B0.ring;O.push(bootCap('rope',[g.u0,g.v0],[g.u0,g.v1],5,'low'),bootCap('rope',[g.u0,g.v1],[g.u1,g.v1],5,'low'),bootCap('rope',[g.u1,g.v1],[g.u1,g.v0],5,'low'));for(let [u,v] of [[g.u0,g.v0],[g.u1,g.v0]])O.push(bootCap('post',[u,v],null,7))}
 // The range's sandbag wall is knee-high decor at the throw line: bodies are thrown over it.
 for(let t of B0.targets)O.push(bootCap('cutout',[t[0]-10,t[1]-10],[t[0]+10,t[1]+10],9));for(let c of B0.crates)O.push(bootCap('crate',c,null,13));
 {let r=B0.rail;for(let u of [r.u0,r.u1])O.push(bootCap('buffer',[u,r.v-26],[u,r.v+26],12))}
 R('tent',B0.mess);O.push(bootCap('tank',B0.water,null,27),bootCap('goat',B0.goat,null,12));for(let t of B0.tents)R('tent',t);{let [u,a,b]=B0.laundry;for(let v of [a,b])O.push(bootCap('post',[u,v],null,5))}
 {let q=B0.parade,s=q.stand;R('stand',s);O.push(bootCap('board',[q.notices[0]-20,q.notices[1]],[q.notices[0]+20,q.notices[1]],7),bootCap('post',q.flag,null,6));for(let [u,v] of q.levers)O.push(bootCap('lever',[u,v],null,14))}
 {let [u,v]=B0.campfire;O.push(bootCap('fire',[u,v],null,16,'hurdle'))}
 O.push(bootCap('post',B0.hill.flag,null,5));
 for(let [u,v,r,k] of B0.lone)O.push(bootCap(k,[u,v],null,r));for(let [u,v] of B0.stumps)O.push(bootCap('stump',[u,v],null,10,'hurdle'));
 for(let [n,u,v] of B0.steps)O.push(bootCap('sign',[u,v],null,5));
 obstacles=O;hiddenObstacles=0}
function bootLayout(){if(EXP.hqRoom)return hqLayout();placeRoad();let changed=applyZoom();SPAWN_R=BOOT_PAD_R;bootWalls();BOOT.pads.forEach((q,i)=>{spawns[i]=bootP(q[0],q[1])});bootObstacles();if(changed)layout()}
// No road traffic in the lobby: the railcart is the vehicle lesson.
function bootTrafficLanes(){return[]}
function bootTunBox(){return[-1e6,1e6,0,0]}
// The Hill's visual rise: flat on top (BOOT.hill.top), easing down to the ground at its rim. Drawing only.
const BOOT_HILL_H=10;
function bootLift(x,y){if(EXP.hqRoom)return 0;let h=BOOT.hill,c=bootP(h.u,h.v),d=len(x-c.x,y-c.y),t0=bootU(h.top),R=bootU(h.R);return d<=t0?BOOT_HILL_H:d>=R?0:BOOT_HILL_H*(.5+.5*Math.cos((d-t0)/(R-t0)*Math.PI))}
// The fields a player starts the lobby with, as startRound gives them, standing on their pad.
function bootReset(p){let s=spawnOf(p);Object.assign(p,{x:s.x,y:s.y,r:PLAYER_R,alive:true,protected:true,respawn:0,score:0,fill:0,fillState:'idle',pushT:0,
 pushFlash:0,...freshCharges(),immuneFlash:0,blockHitFx:0,blockBreakFx:0,parryFx:0,...COMBAT_RESET,hp:settings.maxHealth,hpLag:settings.maxHealth,dmgFlashT:0,
 dmgFlashK:0,block:freshBlock(),phaseState:freshPhase(),phasedCars:new Set(),lastPhaseCars:new Set(),carGraceT:0,graceCars:new Set(),tauntReadyT:0,tut:null,
 roundWins:0});faceCenter(p);p.stats=freshStats();resetFeedback(p)}
// A new candidate drops onto their pad (the respawn drop-in).
function bootAddPlayer(j){let p=makePlayer(j,j.slot);p.baseSlot=j.slot;bootReset(p);p.alive=false;p.respawn=settings.dropInTime;players.push(p);players.sort((a,b)=>a.slot-b.slot);return p}
function bootEnter(){bootOn=true;document.body.classList.add('boot');phase='camp';phaseTime=0;round=1;crownId=null;roundWinner=null;overtime=false;zoneScorerId=-1;zoneKingId=-1;zoneCount=0;zonePulse=null;
 placeLayout();players=[];for(let j of joined.slice().sort((a,b)=>a.slot-b.slot)){j.ready=false;bootAddPlayer(j)}bootInitParts();bootSpawnNpcs();simTime=0;seedTraffic();clearScene(gameScene,players);clearPause();hidePauseMenu();hideCallout();consumeInputEdges();
 show('game');buildHUD();updateHUD();last=performance.now();matchLive=true;pauseDrawn=false;bootCount=0;bootHint()}
function bootLeave(){if(!bootOn)return;bootOn=false;bootRoom=null;bootSuspended=false;document.body.classList.remove('boot');matchLive=false;players=[];cars=[];phase='lobby';joined=[];clearPause();hidePauseMenu();hideCallout();bootHint();if(EXP.hqRoom)layout3D()}
function bootJoin(entry){if(joined.length>=4)return;let j=newEntry(entry);joined.push(j);joinBlip(true);bootAddPlayer(j);buildHUD();bootHint()}
function bootKey(set,code){let k=keysets[set];if(joined.some(x=>x.type==='keyboard'&&x.keyset===set))return;if(code===k.push||k.keys.includes(code)){pressed.delete(code);bootJoin({type:'keyboard',keyset:set})}}
function bootPollJoin(){for(let g of navigator.getGamepads?.()||[]){if(!g||!padEdges[g.index]?.[0]||joined.some(x=>x.type==='pad'&&x.pad===g.index))continue;padEdges[g.index]=[];bootJoin({type:'pad',pad:g.index})}}
// The lobby's step: the players, then the parade ground. Nothing is logged.
function bootStep(dt){simTime+=dt;if(EXP.hqRoom)hqStepAll(dt);else bootStepAll(dt);bootReadyStep(dt)}
// With 2+ joined and every one of them alive on the parade ground, POLLS OPEN IN 3, 2, 1, then the match. Anyone
// stepping off cancels it.
function bootReadyStep(dt){let hs=bootHumans(),inS=hs.filter(bootInStage).length,all=hs.length>=2&&hs.length===joined.length&&inS===hs.length;
 bootForceT=settings.lobbyForceStart&&hs.length>=2&&inS>=Math.ceil(hs.length/2)?bootForceT+dt:0;
 let ready=all||settings.lobbyForceStart&&bootForceT>=settings.lobbyForceDelay;
 if(!ready){if(bootCount>0){bootCount=0;hideCallout();beep(220,.12,'square',.035)}return}
 let before=Math.ceil(bootCount);if(bootCount<=0){bootCount=settings.lobbyCountdown;before=0}bootCount-=dt;let n=Math.ceil(bootCount);
 if(bootCount<=0){bootCount=0;queueMicrotask(bootStartMatch);return}
 if(n!==before){callout({sub:'POLLS OPEN IN',big:String(n),count:true},null);beep(440+Math.max(0,settings.lobbyCountdown-n)*110,.08,'square',.04)}}
function bootStartMatch(){if(!bootOn)return;bootLast=bootRecord();if(bootRoom){bootRoom.input.sp=bootRoom.room.orig;bootRoom=null}for(let j of joined)j.ready=true;bootOn=false;if(EXP.hqRoom)layout3D();document.body.classList.remove('boot');hideCallout();bootHint();startMatch()}
// Join hint along the bottom: who can still enlist and how, and how to start.
function bootHint(){let el=$('#bootHint');if(!el)return;if(EXP.hqRoom)return hqHint(el);let free=[0,1].filter(i=>!joined.some(x=>x.type==='keyboard'&&x.keyset===i)).map(i=>keysets[i].glyphs.push[0]),
  html=!bootOn?'':joined.length<4?`<span class="pp">${keycaps([...free])}<i class="key round">A</i><span><b>Push/Dash</b> to enlist</span></span><em>·</em><span>${joined.length<2?'Need 2+ candidates':'Everyone on the <b>parade ground</b> to start'}</span>`:'<span>Everyone on the <b>parade ground</b> to start</span>';
 if(html===bootHintKey)return;bootHintKey=html;el.innerHTML=html;el.classList.toggle('show',!!html)}

