// ---------- Campaign HQ: what the room does ----------
// The room's moving parts, reset on every entry (bootInitParts under the flag): the wobbly dummy's sway, the ballot
// box's lid, and the toy car (bootCart, the bootcamp's cart slot), which runs its track along the east wall as a
// pendulum: fastest mid-track at about taxi speed, phase-driven so it never runs down. It hits as a taxi would; a
// Block bounces it back (for the guard's cost) instead of destroying it; Phase passes through.
const HQ_CAR_V=170;let hqWob={a:0,v:0,dir:0,last:null},hqLid=0;
function hqInitParts(){bootRoom=null;bootForceT=0;bootRec={t:0,exploded:0,slots:{}};hqWob={a:0,v:0,dir:0,last:null};hqLid=0;let t=hqPlan().track,c=(t.y0+t.y1)/2;
 bootCart={ph:0,dir:1,cx:c,amp:Math.max(10,(t.y1-t.y0-CAR_LENGTH)/2-14),x:c,v:HQ_CAR_V,car:{x:t.x,y:c,angle:Math.PI/2,type:'car',length:80,speed:0,cart:true,progress:0,route:null}}}
// Two Straw Candidates in sash and rosette: one by the wobbly dummy, one by the ballot box.
function hqNpc(k,s){let p=makePlayer({type:'npc',slot:30+k,sp:'frog',ability:'block',tut:false},110+k);Object.assign(p,{npc:'dummy',name:'Straw Candidate',tag:'Straw Candidate',
 color:BOOT_DUMMY_COL,baseSlot:0,spawn:{...s},post:{...s},lineI:0,met:new Set(),offT:0,noTag:true});bootReset(p);Object.assign(p,{x:s.x,y:s.y,protected:false,fx:-1,fy:0,baseSlot:-1});return p}
function hqSpawnNpcs(){let q=hqPlan();players.push(hqNpc(0,q.strawA),hqNpc(1,q.strawB))}
// Use targets (bootTargets under the flag): the rack's loadout half swaps Block and Phase (the Armory's use), each wall
// switch flips its rule (the levers' use). The rack's species half is walked into (bootRoomStep's changing booth).
function hqTargets(){let q=hqPlan(),out=[{id:'armory',p:q.loadSpot,r:40}];for(let s of q.switches)out.push({id:'lever',which:s.which,p:{x:s.x,y:s.y+HQ_SPOT_Y},r:40});return out}
// The lobby's step under the flag (bootStep): the booth, Use, the mats (bootInStage is hqOnMat, so bootStageStep and
// bootReadyStep run the parade ground's rule on them), the toy car, the players, the toys, the Straw Candidates,
// Drop Out, and time per area for the lobby record.
function hqStepAll(dt){bootRec.t+=dt;bootRoomStep(dt);
 for(let p of bootHumans()){if(p.room||!p.alive||!bootEdge(p,'use'))continue;let t=bootNear(p);if(!t)continue;bootEat(p,'use');bootUse(p,t)}
 for(let k in bootLever)bootLever[k]=Math.max(0,bootLever[k]-dt*3);
 bootStageStep();hqCarStep(dt);updatePlayers(dt);updateCarGrace(dt);checkTrafficHits();hqCarAfter();hqToysStep(dt);bootNpcStep(dt);bootDropStep(dt);
 for(let p of bootHumans())if(p.alive&&!p.room){let z=hqZoneOf(p);if(z){let s=bootRecOf(p).stations;s[z]=(s[z]||0)+dt}}}
function hqCarStep(dt){let c=bootCart,t=hqPlan().track;c.ph+=c.dir*dt*HQ_CAR_V/c.amp;c.x=c.cx+c.amp*Math.sin(c.ph);c.v=c.dir*HQ_CAR_V*Math.cos(c.ph);
 let car=c.car;car.x=t.x;car.y=c.x;car.angle=c.v>=0?Math.PI/2:-Math.PI/2;car.speed=Math.abs(c.v);cars=[car]}
// Blocked (the traffic code took it off the road): it reverses with a CLANG.
function hqCarAfter(){let c=bootCart,car=c.car;if(!cars.includes(car)){c.dir=-c.dir;bootStamp(car.x,car.y-30,'CLANG!','#cfd8e6',.6);beep(880,.08,'square',.04);beep(440,.12,'square',.035,.05)}
 for(let p of players)if(p.hitCars?.has(car)&&!carOverlaps(p,car))p.hitCars.delete(car)}
// The wobbly dummy sways away from a lunge or a body knocked into it (TAP, MID or FULL by the lunge's force); the
// ballot box counts a body thrown at it (a Straw Candidate goes in and pops back on its post).
function hqToysStep(dt){let q=hqPlan(),w=q.wobble,s=hqWob;for(let p of players){if(!p.alive||!(p.pushLunge||isKnockedBack(p)))continue;
  if(len(p.x-w.x,p.y-w.y)>19+playerWallRadius(p)+8)continue;let key=p.pushLunge||p.knockKind+p.kx;if(s.last===key)continue;s.last=key;
  let k=p.pushLunge?clamp(p.pushLunge.force/settings.pushForce,.3,1.2):.6;s.dir=Math.atan2(w.y-p.y,w.x-p.x);s.v+=2.6*k;bootStamp(w.x,w.y-70,k>.85?'FULL!':k>.5?'MID!':'TAP!','#ffd76a',.7);
  beep(150,.08,'triangle',.05);beep(95,.12,'sine',.05,.03)}
 s.v+=(-26*s.a-2.6*s.v)*dt;s.a+=s.v*dt;hqLid=Math.max(0,hqLid-dt);
 if(hqLid<=0)for(let p of players){if(!p.alive||!(p.thrown||inFlight(p)))continue;let b=q.ballot;if(len(p.x-b.x,p.y-b.y)>playerWallRadius(p)+30)continue;hqLid=1.2;
  bootStamp(b.x,b.y-60,'VOTE COUNTED!','#ffd23f',1.1);beep(392,.08,'triangle',.05);beep(523,.08,'triangle',.05,.08);beep(784,.16,'triangle',.05,.16);
  if(p.npc==='dummy'){breakGrapple(p);dropCarry(p);Object.assign(p,COMBAT_RESET,{x:p.post.x,y:p.post.y,hp:settings.maxHealth,hpLag:settings.maxHealth,offT:0});
   bootStamp(p.x,p.y-30,'POOF!','#f3efe8',.6)}break}}
// The lobby record's areas: the wardrobe, the toy corner, the switches, the mats.
function hqZoneOf(p){let q=hqPlan();if(p.x<q.x0+140&&p.y>q.rack.y0-20)return'wardrobe';if(p.x>q.x1-250)return'toys';if(hqOnMat(p))return'mats';
 if(q.switches.some(s=>len(p.x-s.x,p.y-s.y-HQ_SPOT_Y)<60))return'switches';return null}
// Live parts (bootLive3D under the flag): the ready mats, each in its slot's colour with its number painted on the
// camera-side band (a critter on the mat hides its middle), dimmed while the slot is free; its owner on it lights it,
// anyone else makes it glow faintly. Then the toys and props.
function hqLive3D(list,t){let q=hqPlan(),T=M4.t;q.mats.forEach((m,i)=>{let own=players.find(p=>!p.npc&&p.baseSlot===i),by=hqMatBy(i),on=!!own&&by===own,
  c0=rgb(colors[i]),col=on?c0:mixc(c0,rgb(HQC.plank),own?.35:.7),hint=by&&!on,pulse=.5+.5*Math.sin(performance.now()*.008);
 if(on)P(list,SHAPE.rbox,T(m.x,.8,m.y+HQ_MAT_BAND/2),[HQ_MAT_W+14,1.6,HQ_MAT_D+HQ_MAT_BAND+14],mixc(rgb('#fff3b0'),[1,1,1],.4*pulse),{mode:1,ow:0,cast:false});
 P(list,SHAPE.rbox,T(m.x,1.4+(on?1:0),m.y+HQ_MAT_BAND/2),[HQ_MAT_W,2.8,HQ_MAT_D+HQ_MAT_BAND],hint?mixc(col,[1,1,1],.3):col,on?{mode:1}:{});
 P(list,SHAPE.rbox,T(m.x,2.2+(on?1:0),m.y),[HQ_MAT_W-16,2.8,HQ_MAT_D-16],on?mixc(col,[1,1,1],.35):mixc(col,[1,1,1],.1),on?{mode:1,ow:0}:{ow:0});
 bootQuad(list,bootSignTex('hqmat'+i,128,128,(x,w,h)=>{x.clearRect(0,0,w,h);x.font='900 104px "Arial Black","Segoe UI Black",system-ui,sans-serif';x.textAlign='center';
  x.textBaseline='middle';x.lineJoin='round';x.lineWidth=16;x.strokeStyle='rgba(42,30,51,.85)';x.strokeText(String(i+1),w/2,h/2+6);x.fillStyle='#fff6e2';x.fillText(String(i+1),w/2,h/2+6)}),
  M4.ch(T(m.x,3.8,m.y+HQ_MAT_D/2+HQ_MAT_BAND-1),M4.rx(-Math.PI/2)),26,26,true)});hqToys3D(list,t)}
// The toy car (a pedal car), the wobbly dummy, the ballot box's lid, the wall switches' levers and lamps, the mannequin
// in the booth's occupant's colour and species, the Straw Candidates' sashes and rosettes.
function hqToys3D(list,t){let q=hqPlan(),T=M4.t,ow=INKW(),o=k=>({ow:ow*k});
 {let c=bootCart.car,F=M4.ch(T(c.x,0,c.y),M4.ry(-c.angle));P(list,SHAPE.rbox,M4.mul(F,T(0,22,0)),[CAR_LENGTH-8,20,CAR_WIDTH-6],rgb('#e0606e'),o(1));
  P(list,SHAPE.rbox,M4.mul(F,T(-10,36,0)),[30,12,CAR_WIDTH-14],rgb('#fff6e2'),o(.6));P(list,SHAPE.box,M4.mul(F,M4.ch(T(14,40,0),M4.rz(-.5))),[3,16,CAR_WIDTH-16],[.75,.85,1],o(.4));
  P(list,SHAPE.sphere,M4.mul(F,T(CAR_LENGTH/2-6,24,0)),[6,8,14],rgb('#ffd76a'),o(.5));
  for(let dx of [-26,26])for(let s of [-1,1])P(list,SHAPE.cyl,M4.mul(F,M4.ch(T(dx,10,s*(CAR_WIDTH/2-4)),M4.rx(Math.PI/2))),[10,6,10],rgb('#ffcf3a'),o(.5))}
 {let w=q.wobble,s=hqWob,F=M4.ch(T(w.x,0,w.y),M4.ry(-s.dir),M4.rz(-clamp(s.a,-.9,.9)));P(list,SHAPE.sphere,M4.mul(F,T(0,16,0)),[22,18,22],rgb('#e0606e'),o(1));
  P(list,SHAPE.sphere,M4.mul(F,T(0,40,0)),[17,20,17],rgb('#fff6e2'),o(1));P(list,SHAPE.sphere,M4.mul(F,T(0,66,0)),[14,14,14],rgb('#ffd9b0'),o(1));
  P(list,SHAPE.cone,M4.mul(F,T(0,86,0)),[9,14,9],rgb('#7fbbe8'),o(.6))}
 {let b=q.ballot,k=hqLid>0?Math.sin(Math.min(1,(1.2-hqLid)/.25)*Math.PI/2)*Math.min(1,hqLid/.6):0;P(list,SHAPE.box,M4.ch(T(b.x,41+k*10,b.y),M4.rx(-k*.5)),[46,3,38],rgb('#2f3d6b'),o(.6));
  P(list,SHAPE.box,T(b.x,43+k*10,b.y),[24,1,4],[1,1,1],{ow:0})}
 for(let s of q.switches){let modes=s.which==='traffic'?TRAFFIC_MODES:GRAB_MODES,i=modes.indexOf(s.which==='traffic'?settings.trafficMode:settings.grabMode),
   a=-.8+1.6*i/Math.max(1,modes.length-1)+Math.sin(bootLever[s.which]*9)*.25*bootLever[s.which],F=M4.ch(T(s.x,52,q.y0+5),M4.rz(-a)),r=seg([0,0,0],[0,22,0]);
  P(list,SHAPE.cyl,M4.ch(T(s.x,52,q.y0+4),M4.rx(Math.PI/2)),[5,4,5],rgb('#8a6a3a'),o(.4));P(list,SHAPE.cyl,M4.mul(F,r.m),[2,r.l,2],rgb('#5b4d73'),o(.4));
  P(list,SHAPE.sphere,M4.mul(F,T(0,24,0)),[5.5,5.5,5.5],rgb(HQC.red),o(.5));P(list,SHAPE.sphere,T(s.x,90,q.y0+3),[6,6,4],mixc(rgb('#ffe27a'),[1,1,1],.3+.5*bootLever[s.which]),{mode:1,ow:ow*.4,cast:false})}
 {let m=q.mannequin,p=bootRoom,R=PLAYER_R*PLAYER_VISUAL_SCALE*settings.critterScale;critter3D(list,{sp:p?p.sp:'frog',color:p?p.color:'#efe4cf',x:m.x,z:m.y,yaw:-Math.PI/2,R:R*.85,pose:'idle',t,face:p?'happy':'n',sil:null,seed:77})}
 for(let n of players){if(n.npc!=='dummy'||!n.alive)continue;let R=crR(n),a=Math.atan2(n.fy,n.fx);
  P(list,SHAPE.cyl,M4.ch(T(n.x,R*.75,n.y),M4.ry(-a),M4.rz(.6)),[R*1.03,R*.16,R*1.03],rgb('#e0606e'),{ow:0});
  P(list,SHAPE.star,M4.ch(T(n.x+Math.cos(a)*R*.92,R*1.05,n.y+Math.sin(a)*R*.92),M4.ry(-a+Math.PI/2),M4.rx(Math.PI/2)),[R*.3,1.5,R*.3],rgb(HQC.gold),{ow:0})}}
// The room loop (bootMarch under the flag): silent for now.
function hqMusic(){}
