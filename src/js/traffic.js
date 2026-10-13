function addRoutePoint(points,x,y){let last=points.at(-1),s=last?last.s+len(x-last.x,y-last.y):0;points.push({x,y,s})}
// A straight lane through center, offset to the right of its travel direction, reaching half units either way: a truck
// length past each tunnel mouth (X39.10 pass 4: TUNNEL_EXT past the arena's ends), so every vehicle starts and ends
// hidden in a tunnel. X39.10 pass 15: since pass 11's ramps, that point is on the open ramp, so the route runs on pre
// further at each end, deep in the bore (ROUTE_PRE: a truck's rear bumper BORE_HIDE inside the portal). Distances keep
// their old origin: s runs from start (-pre) through 0 (the old start, where the release timing is still measured) and
// total (the old end, which still spaces the releases) to end (total + pre), where a vehicle leaves.
const BORE_HIDE=150,ROUTE_PRE=RAMP_LEN+BORE_HIDE-TRUCK_LENGTH/2;
function buildRoute(approach,offset,center={x:W/2,y:H/2},half=W/2+TUNNEL_EXT+TRUCK_LENGTH,pre=0){let d=approachDirections[approach],right={x:-d.y,y:d.x},points=[],h=half+pre;for(let i=0;i<=120;i++){let dist=h-2*h*i/120;addRoutePoint(points,center.x-d.x*dist+right.x*offset,center.y-d.y*dist+right.y*offset)}for(let q of points)q.s-=pre;let end=points.at(-1).s;return{points,start:-pre,total:end-pre,end,pre}}
// X39.03: the first point at or past s is found by binary search; routeInto writes x, y and angle into an existing
// object, for the per-step traffic and threat look-ahead, without allocating.
function routeIndex(points,s){let lo=1,hi=points.length-1;while(lo<hi){let mid=(lo+hi)>>1;if(points[mid].s>=s)hi=mid;else lo=mid+1}return lo}
function routeInto(route,s,out){let points=route.points,a,b;if(s<=points[0].s){a=points[0];b=points[1];out.x=a.x;out.y=a.y}else if(s>=points.at(-1).s){a=points.at(-2);b=points.at(-1);out.x=b.x;out.y=b.y}else{let hi=routeIndex(points,s),t;a=points[hi-1];b=points[hi];t=(s-a.s)/(b.s-a.s||1);out.x=a.x+(b.x-a.x)*t;out.y=a.y+(b.y-a.y)*t}out.angle=Math.atan2(b.y-a.y,b.x-a.x);return out}
function pointOnRoute(route,s){let points=route.points;if(s<=points[0].s)return{...points[0],angle:Math.atan2(points[1].y-points[0].y,points[1].x-points[0].x)};if(s>=points.at(-1).s){let a=points.at(-2),b=points.at(-1);return{...b,angle:Math.atan2(b.y-a.y,b.x-a.x)}}let hi=routeIndex(points,s),a=points[hi-1],b=points[hi],t=(s-a.s)/(b.s-a.s||1);return{x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,angle:Math.atan2(b.y-a.y,b.x-a.x)}}
// Without signals, each lane releases vehicles from its queue (steady or wave patterns); every vehicle moves at its
// type's speed, and releases are spaced so a faster one never catches a slower one. kind is MAIN_TRAFFIC (the avenue,
// the only road). The avenue's inner lanes, either side of the centre line and through the zone, are sport lanes.
// Trucks, twice a car's length, keep to the outer lanes.
const VEHICLES={car:{length:CAR_LENGTH,cause:'a taxi'},truck:{length:TRUCK_LENGTH,cause:'a truck'},sport:{length:CAR_LENGTH,cause:'a sports car'}};
const PREVIEW_LANES=[{kind:MAIN_TRAFFIC,sport:false,idx:2,route:{total:1000}},{kind:MAIN_TRAFFIC,sport:true,idx:0,route:{total:1000}},{kind:MAIN_TRAFFIC,sport:false,idx:1,route:{total:1000}}];
let trafficLanes=[],trafficClock=0,waves=null;
function previewRand(i){let v=Math.sin(i*12.9898+78.233)*43758.5453;return v-Math.floor(v)}
// X39.01: every vehicle type has its own speed (and damage, carDamageFor). Lanes keep their rules: the inner lane
// (idx 0) is sport only, trucks keep to the outer slow lane (idx 2), and taxis take the middle or outer lane.
const TYPE_KEY={car:'taxi',truck:'truck',sport:'sport'},LANE_NAMES=['inner','middle','outer'];
function typeSpeed(type){return settings[TYPE_KEY[type]+'Speed']}
// X39.02 Classic (I39): every vehicle in a lane moves at that lane's speed, carSpeed, with the inner sport lanes at
// sportCarSpeed times it. The other modes keep the per-type speeds.
function speedIn(lane,type){return classicTraffic()?settings.carSpeed*(lane.sport?settings.sportCarSpeed:1):typeSpeed(type)}
function laneSpeed(lane){return speedIn(lane,lane.sport?'sport':'car')}
// A type's speed on the preview lanes: sports cars in the inner lane, the others in the outer one.
function previewSpeed(type){return speedIn(PREVIEW_LANES[type==='sport'?1:0],type)}
function laneBaseInterval(lane){return settings[lane.kind.intervalKey]*(lane.sport?settings.sportSpawnMultiplier:1)}
function laneAllows(idx,type){return type==='sport'?idx===0:type==='truck'?idx===2:idx>0}
function rollVehicle(lane,r=Math.random()){return lane.idx===0?'sport':(lane.idx===2||classicTraffic())&&r<settings.truckChance/100?'truck':'car'}
// The shortest release interval after a vehicle of type a for one of type b on a route total long: their bumpers keep
// CAR_GAP at release and, when b is faster, still when a leaves the route, so nothing ever catches up. extra adds time.
function minGap(a,b,total,extra=0,lane){let va=lane?speedIn(lane,a):typeSpeed(a),vb=lane?speedIn(lane,b):typeSpeed(b),D=(VEHICLES[a].length+VEHICLES[b].length)/2+CAR_GAP,g=D/va;if(vb>va)g=Math.max(g,total/va-(total-D)/vb);return g+extra}
function earliestRelease(lane,type,extra=0){let l=lane.last;return l?l.at+minGap(l.type,type,lane.route.total,extra,lane):-Infinity}
function nextCarInterval(lane,type,next,r=Math.random()){return Math.max(minGap(type,next,lane.route.total,0,lane),laneBaseInterval(lane)+(r*2-1)*settings.carSpawnJitter)}
function makeCar(lane,progress,type){return{approach:lane.approach,lane,route:lane.route,progress,type,speed:speedIn(lane,type),length:VEHICLES[type].length,...pointOnRoute(lane.route,progress)}}
function buildTrafficLanes(){if(bootOn)return bootTrafficLanes();return[0,1].flatMap(approach=>MAIN_LANES.map((offset,idx)=>({approach,idx,kind:MAIN_TRAFFIC,sport:idx===0,route:buildRoute(approach,offset,undefined,undefined,ROUTE_PRE),queue:[],last:null})))}
// Each lane holds a queue of releases ({at, type, tag}) on the traffic clock; a vehicle passes its route's old start
// (s 0), inside the tunnel, at its release time. X39.10 pass 15: it enters releaseLead earlier at the route's start, deep
// in the bore, so the timing at the mouths is unchanged. Steady lanes (Classic and Steady) keep one release queued per lane at its jittered
// interval; waves queue whole patterns. lane.last is the latest release, which spaces the next one.
function releaseLead(lane,type){return(lane.route.pre||0)/speedIn(lane,type)}
function queueRelease(lane,at,type,tag){lane.queue.push({at,type,tag});lane.last={at,type}}
function queueSteady(lane){let type=rollVehicle(lane),at=lane.last?lane.last.at+nextCarInterval(lane,lane.last.type,type):trafficClock+Math.random()*laneBaseInterval(lane);queueRelease(lane,at,type,'steady')}
// Waves start each round on an empty road. Steady traffic is warmed up until the slowest vehicle could cross.
function seedTraffic(){cars=[];trafficClock=0;trafficLanes=buildTrafficLanes();waves=freshWaves();if(wavesOn()&&!bootOn)return;let total=Math.max(...trafficLanes.map(l=>l.route.end-l.route.start)),warm=Math.min(40,total/Math.min(...trafficLanes.flatMap(l=>['car','truck','sport'].map(t=>speedIn(l,t)))));for(let t=0;t<warm;t+=.05)updateTraffic(.05)}
// X39.10 pass 15: past the old end (total) the release spacing no longer stops a faster vehicle catching a slower one,
// so from the old start on each keeps CAR_GAP behind the one ahead in its lane (cars holds each lane's vehicles in
// release order). The spacing makes that a no-op until a queue forms past the far mouth. In the bore before the old
// start, a taxi released just ahead of a truck passes through it in the dark, its rear bumper inside the portal; holding
// the truck back there would delay it at the mouth.
function updateTraffic(dt){trafficClock+=dt;if(wavesOn()&&phase==='play')stepWaves(dt);
 for(let lane of trafficLanes)for(;;){if((!wavesOn()||bootOn)&&!lane.queue.length)queueSteady(lane);let q=lane.queue[0];if(!q||q.at-releaseLead(lane,q.type)>trafficClock)break;lane.queue.shift();let car=makeCar(lane,(trafficClock-q.at)*speedIn(lane,q.type),q.type);car.tag=q.tag;car.at=q.at;cars.push(car)}
 let keep=0,ahead=new Map();for(let car of cars){let s0=car.progress,a=ahead.get(car.lane);car.progress+=car.speed*dt;if(a&&car.progress>=0)car.progress=Math.max(s0,Math.min(car.progress,a.progress-(a.length+car.length)/2-CAR_GAP));ahead.set(car.lane,car);routeInto(car.route,car.progress,car);if(car.progress<=(car.route.end??car.route.total))cars[keep++]=car}cars.length=keep}
// X39.01 waves. The round opens in a lull of firstRushDelay (counted from GO); the last rushWarnTime of every lull is the
// warning (horn, every tunnel mouth glowing, the RUSH pip). A rush draws patterns for rushDuration, each starting
// rushPatternGap after the previous one's last release; then it clears until its last vehicle is out of its tunnel, and
// lullDuration of quiet follows. lullTrickle releases single vehicles during lulls. Patterns escalate by rush: easy,
// then easy and medium, then all three, then medium and hard, one step every escalateEvery rushes; overtime draws hard.
// X39.02 Random mode keeps the cycle but draws every pattern, overtime included, evenly from all enabled patterns.
// X39.10 pass 15: a vehicle enters its bore up to waveLead() before its release time, so the cycle (updateWaves) is
// planned that far ahead on its own clock (w.clock), placing releases from its plan time and logging each change of
// mode at that time (w.log). What the players get (wavePhase: the horn, the crossing lights, the RUSH pip, rush and lull
// deaths, rushes played) reads the log at the traffic clock, so every rush is shown and arrives as before. A rush's
// clearing ends at the plan time its last vehicle will be out of its tunnel (rushPending).
const TIER_WEIGHTS=[[1,0,0],[.5,.5,0],[.15,.55,.3],[0,.4,.6]],TIER_TAGS=['E','E+M','E+M+H','M+H'],TRICKLE={id:'trickle',cars:[WV('any','any')]};
function freshWaves(){return{mode:'lull',left:settings.firstRushDelay,rush:0,nextAt:0,rushes:0,patterns:{},clock:null,log:[],shown:''}}
function tierStep(n){return Math.min(3,Math.floor((n-1)/Math.max(1,settings.escalateEvery)))}
// '' in Classic and Steady; otherwise 'lull', 'warn' (the end of a lull) or 'rush' (a rush and its clearing).
function wavePhase(){if(!wavesOn()||!waves)return'';let w=waves,e=null;for(let i=w.log.length-1;i>=0;i--)if(w.log[i].at<=trafficClock){e=w.log[i];break}
 if(!e)return w.left<=settings.rushWarnTime?'warn':'lull';if(e.mode!=='lull')return'rush';return e.end-trafficClock<=settings.rushWarnTime?'warn':'lull'}
function waveLead(){return Math.max(0,...trafficLanes.flatMap(l=>['car','truck','sport'].filter(t=>laneAllows(l.idx,t)).map(t=>releaseLead(l,t))))}
// At GO the plan starts (the GO frame counts, as before) and runs waveLead() ahead; the horn sounds once per lull, as the
// warning shows or, with no warning time, as the rush does.
function stepWaves(dt){let w=waves;if(w.clock==null){w.clock=trafficClock-dt;w.log=[{at:w.clock,mode:'lull',end:w.clock+w.left}];for(let L=waveLead(),t=0;t<L;t+=.05)updateWaves(Math.min(.05,L-t))}updateWaves(dt);
 let wp=wavePhase();if(wp!==w.shown){if(wp==='warn'||wp==='rush'&&w.shown!=='warn')rushHorn();if(wp==='rush')w.rushes++;w.shown=wp}}
function updateWaves(dt){let w=waves;w.clock+=dt;
 if(w.mode==='lull'){w.left-=dt;if(settings.lullTrickle>0&&Math.random()<settings.lullTrickle/10*dt)placePattern(TRICKLE,'trickle',trafficLanes,w.clock);if(w.left<=0){w.mode='rush';w.left=settings.rushDuration;w.rush++;w.nextAt=w.clock;w.log.push({at:w.clock,mode:'rush'})}}
 else if(w.mode==='rush'){w.left-=dt;while(w.left>0&&w.clock>=w.nextAt){let p=drawPattern();if(!p){w.nextAt=Infinity;break}w.patterns[p.id]=(w.patterns[p.id]||0)+1;w.nextAt=placePattern(p,'rush',trafficLanes,w.clock)+settings.rushPatternGap}if(w.left<=0){w.mode='clear';w.log.push({at:w.clock,mode:'clear'})}}
 else if(!rushPending(w.clock)){w.mode='lull';w.left=settings.lullDuration;w.log.push({at:w.clock,mode:'lull',end:w.clock+w.left})}}
// When a release (at, on a lane, of a type) is all the way out of its tunnel: its rear bumper past the mouth.
function emergeAt(lane,at,type){lane.exitS??=tunnelExit(lane.route);return at+(lane.exitS+VEHICLES[type].length/2)/speedIn(lane,type)}
function rushPending(now){return trafficLanes.some(l=>l.queue.some(q=>q.tag==='rush'&&emergeAt(l,q.at,q.type)>now))||cars.some(c=>c.tag==='rush'&&emergeAt(c.lane,c.at,c.type)>now)}
function drawPattern(){let pool=settings.wavePatterns.filter(p=>p.on&&p.cars.length);if(!pool.length)return null;if(settings.trafficMode==='random')return pool[Math.floor(Math.random()*pool.length)];let w=overtime?[0,0,1]:TIER_WEIGHTS[tierStep(waves.rush)],count=[1,2,3].map(t=>pool.filter(p=>p.tier===t).length),weights=pool.map(p=>w[p.tier-1]/count[p.tier-1]),sum=weights.reduce((a,b)=>a+b,0);
 if(sum<=0)return pool[Math.floor(Math.random()*pool.length)];let r=Math.random()*sum;for(let i=0;i<pool.length;i++){r-=weights[i];if(r<=0)return pool[i]}return pool.at(-1)}
// An 'any' type picks a taxi (60%), truck or sports car (20% each), or what its lane allows; an 'any' lane picks one
// its type may use.
function resolveEvent(ev,rnd){let idx=ev.lane==='any'?-1:LANE_NAMES.indexOf(ev.lane),type=ev.type;
 if(type==='any'){let r=rnd();type=idx<0?(r<.6?'car':r<.8?'truck':'sport'):idx===0?'sport':idx===1||r<.75?'car':'truck'}
 if(idx<0){let ok=[0,1,2].filter(i=>laneAllows(i,type));idx=ok[Math.floor(rnd()*ok.length)]}
 return laneAllows(idx,type)?{idx,type}:null}
// Places a pattern from now in one direction. If a lane is still busy (a slow truck ahead), the whole pattern slides
// later, so walls and sweeps keep their shape; vehicles sharing a lane queue behind each other. Returns the last release.
function placePattern(pat,tag,lanes=trafficLanes,now=trafficClock,dir,rnd=Math.random){dir??=rnd()<.5?0:1;let evs=[],shift=0,seen=new Set(),extra=settings.waveCarGap,end=now;
 for(let ev of [...pat.cars].sort((a,b)=>a.beat-b.beat)){let r=resolveEvent(ev,rnd);if(!r)continue;let lane=lanes[((dir+ev.side)%2)*3+r.idx],want=now+ev.beat*settings.patternBeat;evs.push({lane,type:r.type,want});if(!seen.has(lane)){seen.add(lane);shift=Math.max(shift,earliestRelease(lane,r.type,extra)-want)}}
 for(let e of evs){let at=Math.max(e.want+shift,earliestRelease(e.lane,e.type,extra));queueRelease(e.lane,at,e.type,tag);end=Math.max(end,at)}return end}
function rushHorn(){beep(311,.3,'sawtooth',.05);beep(392,.42,'sawtooth',.05,.34)}
// Vehicles still in the tunnels are off the arena, where nobody can stand.
function carOverlaps(p,car){let dx=p.x-car.x,dy=p.y-car.y,ca=Math.cos(car.angle),sa=Math.sin(car.angle),along=dx*ca+dy*sa,across=-dx*sa+dy*ca;return Math.abs(along)<car.length/2+p.r*.75&&Math.abs(across)<CAR_WIDTH/2+p.r*.75}
// A phaser passes through cars: each distinct car counts once per phase (phasedCars), and lastPhaseCars holds the cars
// it was inside on its last phasing step. Turning solid inside one of those kills as usual, and counts as a phase-end death.
// X38.06: a vehicle deals carDamageFor its type and lane instead of killing outright (carsLethal restores the kill).
// Each vehicle hits a player once per life (hitCars); a survivor is thrown clear (carThrow).
// X38.11 out of bounds (sideEdges Soft): a living player whose centre is past the dashed line, oobDepth in from either
// end, dies after oobKillTime. Stepping back in resets the timer at once; a return with under CLOSE_CALL_TIME left counts
// as a close call. It runs through spawn protection and phasing, and stops with the simulation (pause, round end). The
// pusher credited at any moment out there (deathCredit) keeps the ring-out, so the credit window may lapse while the
// victim blinks. The blink speeds from OOB_BLINK_MIN to OOB_BLINK_MAX Hz with a tick on every blink.
const CLOSE_CALL_TIME=1,OOB_BLINK_MIN=2,OOB_BLINK_MAX=10,OOB_DIGIT=72;
function outOfBounds(p){return settings.sideEdges>0&&(p.x<settings.oobDepth||p.x>W-settings.oobDepth)}
function oobBlinkOn(p){return p.oobT>0&&p.oobPhase%1<.5}
function updateOutOfBounds(dt){let T=settings.oobKillTime;for(let p of players){if(!p.alive)continue;
 if(!outOfBounds(p)){if(p.oobT>0){if(T-p.oobT<CLOSE_CALL_TIME){p.stats.closeCalls++;closeCallFeedback(p)}p.oobT=0;p.oobPhase=0;p.oobCredit=null}continue}
 let c=deathCredit(p);if(c.length)p.oobCredit=c;p.oobT+=dt;p.stats.timeOutOfBounds+=dt;let u=clamp(p.oobT/T,0,1),before=Math.floor(p.oobPhase);p.oobPhase+=(OOB_BLINK_MIN+(OOB_BLINK_MAX-OOB_BLINK_MIN)*u*u)*dt;
 if(Math.floor(p.oobPhase)>before)beep(740+Math.round(u*500),.04,'square',.025);
 if(p.oobT>=T)die(p,'oob','oob')}}
function closeCallFeedback(p){beep(520,.06,'triangle',.045);beep(880,.1,'triangle',.045,.06);gameScene.fx.push({kind:'stamp',x:p.x,y:p.y,text:'PHEW!',color:p.color,t:0,life:.8})}
function checkTrafficHits(){let parried=resolveShieldCars();for(let p of players){if(!p.alive||p.protected)continue;if(p.carGraceT>0){p.graceCars??=new Set();for(let car of cars)if(carOverlaps(p,car)&&!p.graceCars.has(car)){p.graceCars.add(car);p.stats.graceSaves++}continue}let phasing=isPhasing(p);if(phasing)p.lastPhaseCars.clear();
 for(let car of cars){if(!carOverlaps(p,car)||p.hitCars?.has(car))continue;if(phasing){p.lastPhaseCars.add(car);if(!p.phasedCars.has(car)){p.phasedCars.add(car);p.stats.carsPhased++;if(shieldsCars()&&settings.blockCarCost>0){let c=carCost(car),ph=p.phaseState;p.stats.carStamina+=Math.min(c,ph.meter);ph.meter=Math.max(0,ph.meter-c)}}continue}let phaseEnd=p.lastPhaseCars.has(car);
  if(settings.carsLethal){if(phaseEnd)p.stats.phaseEndDeaths++;die(p,VEHICLES[car.type].cause,car.type,car);break}
  carHit(p,car);if(!p.alive){if(phaseEnd)p.stats.phaseEndDeaths++;break}}
 if(!phasing&&p.alive)p.lastPhaseCars.clear()}
 for(let hit of parried)for(let q of hit.touching)if(q.alive)hit.by.stats.frogsSavedByShield++}
// Threat cue (fxCarThreat): each solid-or-ghost frog not yet touched by a vehicle looks carThreatLead seconds ahead
// along every nearby lane and keeps the soonest vehicle that would reach it. It warns; it never marks parry timing.
function updateThreats(){let lead=settings.carThreatLead;for(let p of players){p.threat=null;if(!settings.fxCarThreat||!p.alive||p.protected||p.carGraceT>settings.carThreatLead)continue;
 for(let car of cars){if(car.cart||carOverlaps(p,car))continue;let v=car.speed,reach=car.length/2+CAR_WIDTH+p.r+v*lead;if(Math.abs(p.x-car.x)>reach||Math.abs(p.y-car.y)>reach)continue;
  for(let n=Math.ceil(lead/.04),i=1;i<=n;i++){let t=lead*i/n;if(p.threat&&t>=p.threat.t)break;if(t<(p.carGraceT||0))continue;if(carOverlaps(p,threatProbe(car,car.progress+v*t))){p.threat={t,type:car.type};break}}}}}
const THREAT_PROBE={x:0,y:0,angle:0,length:0};
function threatProbe(car,s){routeInto(car.route,s,THREAT_PROBE);THREAT_PROBE.length=car.length;return THREAT_PROBE}
// X39.08 (C5) shield vs cars (blockVsCars Destroy): a vehicle that meets a raised shield (Block held, parry window or
// not) is destroyed for carCost stamina, double for a truck; trucks only with blockCarTrucks, otherwise they drive
// through and hit. A shield that can't pay breaks, and that vehicle hits as usual; one that pays down to empty still
// destroys it, then breaks. Parry no longer touches cars. All of a frame's shield hits resolve before its car hits, so a
// vehicle destroyed on one frog can't hit another frog touching it on the same frame: the first blocker pays and gets the
// credit, any other blocker touching it pays nothing, and each other solid frog touching it that survives counts as
// saved. A blocker keeps walking, but a slide stops, so a knocked-back frog keeps no pusher credit for a later death.
function carCost(car){return settings.blockCarCost*(car.type==='truck'?2:1)}
function canShieldCar(p,car){return p.ability==='block'&&p.block.blocking&&(car.type!=='truck'||settings.blockCarTrucks)}
function resolveShieldCars(){if(!shieldsCars())return[];let hits=new Map();
 for(let p of players){if(!p.alive||p.protected||isPhasing(p))continue;let mine=cars.filter(car=>carOverlaps(p,car)&&!p.hitCars?.has(car)&&canShieldCar(p,car));if(!mine.length)continue;
  let knocked=p.knockActive||isKnockedBack(p),b=p.block,any=false;
  for(let car of mine){let hit=hits.get(car);if(hit){hit.parriers.add(p);any=true;continue}if(!b.blocking)break;let cost=carCost(car);
   if(b.stamina<cost-1e-9){breakBlockState(b);blockBroken(p);break}
   b.stamina-=cost;any=true;hits.set(car,{car,by:p,parriers:new Set([p])});let s=p.stats;s.carsBlocked++;s.carStamina+=cost;if(car.type==='truck')s.trucksBlocked++;else if(car.type==='sport')s.sportCarsBlocked++;if(knocked)s.knockbackCarBlocks++;
   if(b.stamina<=1e-9){breakBlockState(b);blockBroken(p)}}
  if(any)Object.assign(p,{kx:0,ky:0,knockActive:false,pushedBy:null})}
 if(!hits.size)return[];cars=cars.filter(car=>!hits.has(car));
 for(let hit of hits.values()){hit.touching=players.filter(q=>q.alive&&!q.protected&&!isPhasing(q)&&!hit.parriers.has(q)&&carOverlaps(q,hit.car));shieldCarFeedback(gameScene,hit.by,hit.car)}
 return[...hits.values()]}
