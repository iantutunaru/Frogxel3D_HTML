function makeScene(sound,rumble){return{fx:[],remains:[],decals:[],drops:[],shakeT:0,shakeTime:1,shakeAmp:0,hitStop:0,sound,rumble}}
const gameScene=makeScene(true,true);
function resetFeedback(p){Object.assign(p,{deathFx:null,koT:0,koSeq:0,parrySeq:0,landT:0,warnTicks:0,cardFx:'',cardFxT:0,wasAlive:p.alive,wasProtected:p.protected})}
function clearScene(scene,list,keepRemains){scene.fx=[];if(!keepRemains){scene.remains=[];scene.decals=[];scene.drops=[];for(let p of list)p.carry=null}scene.shakeT=0;scene.hitStop=0;for(let p of list)resetFeedback(p)}
function spawnOf(p){return p.spawn||spawns[p.baseSlot]}
function boundsOf(p){return p.bounds||{w:W,h:H}}
function rand(a,b){return a+Math.random()*(b-a)}
// Mixes two #rrggbb colours: k=0 is a, k=1 is b.
function mixHex(a,b,k){let p=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),A=p(a),B=p(b);return `rgb(${A.map((v,i)=>Math.round(v+(B[i]-v)*k)).join(',')})`}
const VEHICLE_CAPTION={car:'TAXI',truck:'TRUCK',sport:'SPORTS CAR'};
function shakeOffset(scene,px){if(scene.shakeT<=0||!settings.screenShake)return{x:0,y:0};let m=SHAKE_PX*scene.shakeAmp*px*(scene.shakeT/scene.shakeTime);return{x:(Math.random()*2-1)*m,y:(Math.random()*2-1)*m}}
function applyShake(x,scene,px){if(scene.shakeT<=0||!settings.screenShake)return;let m=SHAKE_PX*scene.shakeAmp*px*(scene.shakeT/scene.shakeTime);x.translate((Math.random()*2-1)*m,(Math.random()*2-1)*m)}
// Squash on landing, a small stretch on the rebound, then rest: s runs from 1 (just landed) to 0.
function landSquash(s){return Math.cos((1-s)*Math.PI*1.5)*s}
function sweep(f0,f1,dur,type='sine',vol=.04,delay=0){if(!audioOn)return;try{audioCtx??=new(window.AudioContext||window.webkitAudioContext)();
 let o=audioCtx.createOscillator(),g=audioCtx.createGain(),t=audioCtx.currentTime+delay;o.type=type;o.frequency.setValueAtTime(f0,t);
 o.frequency.exponentialRampToValueAtTime(Math.max(1,f1),t+dur);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
 o.connect(g).connect(busFor(audioRoute));o.start(t);o.stop(t+dur)}catch{}}
let noiseBuffer=null;
function noise(dur,vol=.05,freq=900,delay=0,type='lowpass'){if(!audioOn)return;try{audioCtx??=new(window.AudioContext||window.webkitAudioContext)();
 if(!noiseBuffer){noiseBuffer=audioCtx.createBuffer(1,audioCtx.sampleRate,audioCtx.sampleRate);let d=noiseBuffer.getChannelData(0);for(let i=0;i<d.length;
 i++)d[i]=Math.random()*2-1}let src=audioCtx.createBufferSource(),f=audioCtx.createBiquadFilter(),g=audioCtx.createGain(),t=audioCtx.currentTime+delay;
 src.buffer=noiseBuffer;f.type=type;f.frequency.value=freq;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
 src.connect(f).connect(g).connect(busFor(audioRoute));src.start(t);src.stop(t+dur)}catch{}}
// Every death layers a falling thud, a noise burst and a squelch; the vehicle adds its call: a taxi's two-tone honk, a
// truck's low air horn, a sports car's sharp whine. With layered sounds off, Ianis 01's single buzz plays.
function deathSound(type){if(!settings.fxAudio){beep(70,.3,'sawtooth');return}
 if(type==='oob'){sweep(1500,180,.32,'square',.035);noise(.3,.06,1800,.05,'bandpass');beep(196,.2,'triangle',.04,.3);return}
 if(type==='truck'){sweep(110,38,.5,'sawtooth',.075);noise(.4,.07,500);sweep(420,90,.22,'triangle',.04,.04);beep(196,.34,'square',.03,.08);beep(233,.34,'square',.025,.08)}
 else if(type==='sport'){sweep(1900,700,.12,'sawtooth',.035);sweep(160,55,.26,'sawtooth',.06,.02);noise(.16,.06,3200,0,'bandpass');sweep(520,120,.16,'triangle',.04,.05)}
 else{sweep(140,50,.34,'sawtooth',.065);noise(.26,.06,1100);sweep(480,110,.18,'triangle',.04,.04);beep(523,.09,'square',.028,.12);beep(415,.12,'square',.028,.21)}}
// Gamepad players only; keyboard players get nothing. Chrome exposes rumble as the pad's vibrationActuator.
function padRumble(p,ms,strong,weak){if(!settings.rumble||p.input?.type!=='pad')return;try{let g=navigator.getGamepads?.()[p.input.pad],
 k=settings.rumbleIntensity;g?.vibrationActuator?.playEffect('dual-rumble',{startDelay:0,duration:ms,strongMagnitude:clamp(strong*k,0,1),
 weakMagnitude:clamp(weak*k,0,1)})?.catch?.(()=>{})}catch{}}
// Called once per death: angle is the vehicle's direction of travel, credit the pushers who caused it. Hit-stops from
// deaths close together extend to the latest one rather than adding up.
// A comic burst names the death style (deathComic). A KO has its own effect.
function deathFeedback(scene,p,type,angle,credit,kind='push'){if(type==='ko'){koFeedback(scene,p,angle,credit);return}let v=VEHICLE_FX[type]||VEHICLE_FX.car,ca=Math.cos(angle),sa=Math.sin(angle),R=p.r*PLAYER_VISUAL_SCALE;
 if(scene.sound){deathSound(type);squelch(p.deathStyle||type);voiceBlip(p,'die')}if(scene===gameScene)musicDuck();
 scene.hitStop=Math.max(scene.hitStop,settings.hitStopMs/1000);
 if(settings.screenShake){scene.shakeAmp=Math.max(scene.shakeT>0?scene.shakeAmp:0,v.shake*settings.shakeIntensity);scene.shakeTime=v.shakeTime;scene.shakeT=v.shakeTime}
 scene.fx.push({kind:'flash',x:p.x,y:p.y,r:R*1.3,t:0,life:.14});
 p.deathFx=null;countRemains(scene,p,spawnRemains(scene,p,p.deathStyle||type,p.deathDir??angle));
 if(settings.fxParticles){let n=Math.round(v.particles*particleAmt());for(let i=0;i<n;i++){let a=angle+rand(-1.1,1.1)*(i%3?1:2.4),sp=rand(...v.speed);
  scene.fx.push({kind:'bit',x:p.x,y:p.y,vx:Math.cos(a)*sp/ZOOM,vy:Math.sin(a)*sp/ZOOM,r:rand(2.5,6)/ZOOM,color:i%5<3?p.color:'#fff',t:0,life:rand(.35,.6)})}
  if(v.streaks)for(let i=0;i<6;i++)scene.fx.push({kind:'streak',x:p.x-ca*rand(10,70),y:p.y-sa*rand(10,70),angle,off:rand(-38,38),len:rand(70,140),t:0,life:.3});
  if(type==='truck')scene.fx.push({kind:'ring',x:p.x,y:p.y,r0:R*ZOOM,r1:R*ZOOM*4.2,color:'rgba(120,112,98,.28)',width:12,t:0,life:.5})}
 p.warnTicks=0;p.landT=0;
 if(settings.fxCardFeedback){p.cardFx='hit';p.cardFxT=CARD_FX_TIME}
 if(scene.rumble)padRumble(p,250,v.rumble,.6);
 deathComic(scene,p,p.deathStyle||type);
 if(settings.fxKillCredit)for(let a of credit){a.koT=KO_TIME;a.koSeq=(a.koSeq||0)+1;if(scene.rumble)padRumble(a,90,0,.5)}}
// A KO (health ran out to a strike, throw or slam) comes apart by its death style (spawnRemains). The caption reads
// "KO BY" its attackers, who get the +KO stamp.
function koFeedback(scene,p,angle,credit){if(scene.sound){sweep(760,110,.45,'square',.04);beep(196,.22,'triangle',.04,.28);beep(147,.3,'triangle',.04,.4);squelch(p.deathStyle||'light');voiceBlip(p,'die')}if(scene===gameScene)musicDuck();
 scene.hitStop=Math.max(scene.hitStop,settings.hitStopMs/1000*1.5);
 if(settings.screenShake){scene.shakeAmp=Math.max(scene.shakeT>0?scene.shakeAmp:0,1.2*settings.shakeIntensity);scene.shakeTime=.25;scene.shakeT=.25}
 p.deathFx=null;countRemains(scene,p,(DUEL&&p.mv?.down?duelKoRemains:spawnRemains)(scene,p,p.deathStyle||'light',p.deathDir??angle));
 p.warnTicks=0;p.landT=0;if(settings.fxCardFeedback){p.cardFx='hit';p.cardFxT=CARD_FX_TIME}if(scene.rumble)padRumble(p,300,1,.7);
 deathComic(scene,p,p.deathStyle||'light');
 if(settings.fxKillCredit)for(let a of credit){a.koT=KO_TIME;a.koSeq=(a.koSeq||0)+1;if(scene.rumble)padRumble(a,90,0,.5)}}
// A parry: a metallic ting, a short hit-stop, a gold burst on the parrier, a PARRY stamp on their card, and a strong
// rumble for the stunned attacker. The attacker's stun shows on the frog itself (drawStun).
function parryFeedback(scene,q,a){let R=q.r*PLAYER_VISUAL_SCALE;q.parryFx=PARRY_FX;
 if(scene.sound){if(settings.fxAudio){beep(2350,.16,'triangle',.05);beep(3520,.22,'sine',.03,.01);sweep(1800,900,.12,'square',.012);noise(.05,.04,5000,0,'highpass')}else beep(2000,.1,'triangle',.05)}
 scene.hitStop=Math.max(scene.hitStop,settings.hitStopMs/1000);
 scene.fx.push({kind:'ring',x:q.x,y:q.y,r0:R*1.4,r1:R*3.6,color:PARRY_GOLD,width:7/ZOOM,t:0,life:.35},{kind:'stamp',x:q.x,y:q.y,text:'PARRY!',color:PARRY_GOLD,t:0,life:.7});
 if(settings.fxParticles){let n=Math.round(10*particleAmt()),base=Math.atan2(a.y-q.y,a.x-q.x);for(let i=0;i<n;i++){let ang=base+rand(-1.2,1.2),sp=rand(180,380);
  scene.fx.push({kind:'bit',x:q.x+Math.cos(base)*R,y:q.y+Math.sin(base)*R,vx:Math.cos(ang)*sp/ZOOM,vy:Math.sin(ang)*sp/ZOOM,r:rand(2,4.5)/ZOOM,
  color:i%3?PARRY_GOLD:'#fff',t:0,life:rand(.25,.45)})}}
 if(settings.fxCardFeedback)q.parrySeq=(q.parrySeq||0)+1;
 if(scene.rumble){padRumble(a,220,.9,.6);padRumble(q,90,0,.45)}}
// A car parry: the push-parry ting and gold burst plus a crunch, a white flash and the vehicle breaking into panels in
// its own colours that fly on along its lane. Shake, hit-stop and rumble run a step above a push parry, a truck most.
const CAR_PARRY_FX={car:{shake:1.3,shakeTime:.24,panels:10,rumble:.85,colors:['car','car','carGlass','tyre','taxiSign']},sport:{shake:1.5,shakeTime:.24,
 panels:10,rumble:.9,colors:['sport','sport','sportStripe','carGlass','tyre']},truck:{shake:2.2,shakeTime:.36,panels:18,rumble:1,colors:['truckBox','truckBox',
 'truckCab','truckFairing','tyre']}};
// A car destroyed by a shield: a white ring and the shield's hit ripple (not the parry's gold).
function shieldCarFeedback(scene,p,car){let v=CAR_PARRY_FX[car.type]||CAR_PARRY_FX.car,R=p.r*PLAYER_VISUAL_SCALE,ca=Math.cos(car.angle),sa=Math.sin(car.angle),speed=car.speed;p.blockHitFx=BLOCK_HIT_FX;scene.fx.push({kind:'stamp',x:p.x,y:p.y,text:'BONK!',color:'#fff3c4',t:0,life:.8});
 if(scene.sound){if(settings.fxAudio){beep(2350,.16,'triangle',.05);beep(3520,.22,'sine',.03,.01);noise(.32,.09,700,0,'lowpass');noise(.14,.05,3200,.02,'bandpass');sweep(car.type==='truck'?160:240,50,.3,'sawtooth',.03,.01)}else beep(2000,.1,'triangle',.05)}
 scene.hitStop=Math.max(scene.hitStop,settings.hitStopMs/1000*1.4);
 if(settings.screenShake){scene.shakeAmp=Math.max(scene.shakeT>0?scene.shakeAmp:0,v.shake*settings.shakeIntensity);scene.shakeTime=v.shakeTime;scene.shakeT=v.shakeTime}
 scene.fx.push({kind:'flash',x:car.x,y:car.y,r:car.length*.7,t:0,life:.18});
 scene.fx.push({kind:'ring',x:p.x,y:p.y,r0:R*1.4,r1:R*4.2,color:'rgba(255,255,255,.95)',width:8/ZOOM,t:0,life:.4});
 if(settings.fxParticles){let n=Math.round(v.panels*particleAmt());for(let i=0;i<n;i++){let along=rand(-car.length/2,car.length/2),across=rand(-CAR_WIDTH/2,CAR_WIDTH/2),a=car.angle+rand(-.9,.9),sp=speed*rand(.3,.85)+rand(60,180);
   scene.fx.push({kind:'panel',x:car.x+ca*along-sa*across,y:car.y+sa*along+ca*across,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,w:rand(8,22),h:rand(5,13),rot:rand(0,TAU),spin:rand(-14,14),color:PAL[v.colors[i%v.colors.length]],t:0,life:rand(.45,.8)})}
  let m=Math.round(10*particleAmt()),base=Math.atan2(car.y-p.y,car.x-p.x);for(let i=0;i<m;i++){let ang=base+rand(-1.2,1.2),sp=rand(180,380);scene.fx.push({
   kind:'bit',x:p.x+Math.cos(base)*R,y:p.y+Math.sin(base)*R,vx:Math.cos(ang)*sp/ZOOM,vy:Math.sin(ang)*sp/ZOOM,r:rand(2,4.5)/ZOOM,color:i%3?p.color:'#fff',t:0,
   life:rand(.25,.45)})}}
 if(scene.rumble)padRumble(p,v.shakeTime*1000+120,v.rumble,.7)}
// Phase cues: a soft rising whoosh and a faint ring in the player's colour on entering, a falling whoosh on leaving, and
// a grey pop with a harsh buzz and a light rumble when the meter runs dry. A push through a phaser ripples on them.
function phaseEnterFeedback(scene,p){let R=p.r*PLAYER_VISUAL_SCALE;scene.fx.push({kind:'ring',x:p.x,y:p.y,r0:R*1.1,r1:R*2.2,color:p.color,width:4/ZOOM,t:0,life:.25});if(scene.sound){sweep(320,960,.14,'sine',.035);noise(.12,.02,1400,0,'bandpass')}}
function phaseExitFeedback(scene,p){if(scene.sound)sweep(900,300,.12,'sine',.03)}
function phaseExhaustFeedback(scene,p){scene.fx.push({kind:'pop',p,color:PHASE_GREY,t:0,life:.35});if(scene.sound){beep(110,.18,'sawtooth',.045);beep(92,.22,'square',.03,.03)}if(scene.rumble)padRumble(p,140,.4,.3)}
function phaseRippleFeedback(scene,q){let R=q.r*PLAYER_VISUAL_SCALE;for(let i=0;i<2;i++)scene.fx.push({kind:'ring',x:q.x,y:q.y,r0:R*(1+.4*i),r1:R*(2.2+.8*i),color:'rgba(255,255,255,.85)',width:3/ZOOM,t:0,life:.3+.1*i});if(scene.sound)noise(.09,.03,2200,0,'bandpass')}
function respawnFeedback(scene,p){let s=spawnOf(p);if(settings.fxCardFeedback){p.cardFx='back';p.cardFxT=CARD_FX_TIME}
 if(settings.fxRespawn){p.landT=LAND_TIME;scene.fx.push({kind:'ring',x:s.x,y:s.y,r0:SPAWN_R*.6,r1:SPAWN_R*2.6,color:p.color,width:8/ZOOM,t:0,life:.45})}
 if(scene.sound){if(settings.fxAudio&&settings.fxRespawn){sweep(180,70,.12,'sine',.06);beep(660,.1,'triangle',.05,.02);beep(990,.18,'triangle',.045,.08)}else beep(620,.12,'sine')}
 if(scene.rumble)padRumble(p,120,0,.35)}
function protectPopFeedback(scene,p){if(!settings.fxProtectBubble)return;scene.fx.push({kind:'pop',p,color:p.color,t:0,life:.35});if(scene.sound&&settings.fxAudio){noise(.07,.035,2600,0,'highpass');sweep(900,1900,.07,'sine',.035)}}
// Advances a scene by presentation time (zero while paused, in a resume countdown, or held by hit-stop) and turns
// player state changes into feedback: a respawn, the end of spawn protection, and the ticks before a respawn.
function stepFx(scene,dt,list){if(dt<=0)return;
 for(let f of scene.fx){f.t+=dt;if(f.kind==='star'){f.vy+=700*dt;f.x+=f.vx*dt;f.y+=f.vy*dt}if(f.kind==='bit'||f.kind==='panel'){let d=Math.exp(-5*dt);f.vx*=d;f.vy*=d;f.x+=f.vx*dt;f.y+=f.vy*dt;if(f.spin){f.spin*=d;f.rot+=f.spin*dt}}}
 scene.fx=scene.fx.filter(f=>f.t<f.life);stepInteraction(scene,dt);stepRemains(scene,dt,list);
 for(let p of list){p.dmgFlashT=Math.max(0,(p.dmgFlashT||0)-dt);if(p.hp!=null){p.hpLag??=p.hp;if(p.hp>=p.hpLag)p.hpLag=p.hp;else if((p.hpLagHold=Math.max(0,(p.hpLagHold||0)-dt))<=0)p.hpLag=Math.max(p.hp,p.hpLag-dt*(p.hpMax||settings.maxHealth)*.8)}
  p.koT=Math.max(0,(p.koT||0)-dt);p.cardFxT=Math.max(0,(p.cardFxT||0)-dt);if(p.cardFxT<=0)p.cardFx='';p.landT=Math.max(0,(p.landT||0)-dt);
  if(p.alive&&!p.wasAlive){p.deathFx=null;respawnFeedback(scene,p)}
  else if(p.alive&&p.wasProtected&&!p.protected)protectPopFeedback(scene,p);
  p.wasAlive=p.alive;p.wasProtected=p.protected;
  if(p.alive)continue;
  let warn=Math.min(settings.respawnWarnTime,settings.respawnDelay);
  if(settings.fxRespawn&&p.respawn<=warn){let due=Math.min(WARN_TICKS,Math.floor((warn-p.respawn)/warn*WARN_TICKS+1e-6)+1);while(p.warnTicks<due){if(scene.sound&&settings.fxAudio)beep(520+p.warnTicks*190,.06,'sine',.04);p.warnTicks++}}}}
// The falling avatar in a context already at the player's position, front view with its arms up.
function drawBody(x,p,angle){x.save();x.scale(PLAYER_VISUAL_SCALE,PLAYER_VISUAL_SCALE);x.translate(0,AV_FOOT*p.r);avDraw(x,{sp:avSpecies(p),color:p.color,view:'front',pose:'knock',t:performance.now()*.001,r:p.r});x.restore()}
// For the last dropInTime of the delay the frog falls onto its spawn, stretched, over a growing shadow, landing exactly
// as it respawns.
function drawDropIn(x,p){if(!settings.fxRespawn||p.respawn>settings.dropInTime)return;let s=spawnOf(p),b=boundsOf(p),k=clamp(p.respawn/settings.dropInTime,0,1),R=p.r*ZOOM*PLAYER_VISUAL_SCALE*(1-.5*k);
 x.save();frogFrame(x,s);x.fillStyle=`rgba(20,24,28,${.12+.2*(1-k)})`;x.beginPath();x.ellipse(3,6,R,R*.8,0,0,TAU);x.fill();
 x.translate(0,-DROP_HEIGHT*k*k);x.scale((1+.45*k)*(1-.12*k),(1+.45*k)*(1+.18*k));drawBody(x,{color:p.color,r:p.r*ZOOM},Math.atan2(b.h/2-s.y,b.w/2-s.x));x.restore()}
// Spawn overlay while dead: a countdown ring fills around the spawn; in the warning window the spawn pulses faster and
// faster while a white ring closes in on it.
function drawRespawnOverlay(x,p){if(p.alive)return;let s=spawnOf(p),warn=Math.min(settings.respawnWarnTime,settings.respawnDelay),SR=SPAWN_R*ZOOM;x.save();frogFrame(x,s);
 if(settings.fxCountdownRing){let k=clamp(1-p.respawn/settings.respawnDelay,0,1);x.lineCap='round';x.strokeStyle='rgba(21,23,26,.35)';x.lineWidth=9;
  x.beginPath();x.arc(0,0,SR+11,0,TAU);x.stroke();x.strokeStyle=p.color;x.lineWidth=7;x.beginPath();x.arc(0,0,SR+11,-Math.PI/2,-Math.PI/2+k*TAU);x.stroke()}
 if(settings.fxRespawn&&p.respawn<=warn){let e=warn-p.respawn,beat=.5+.5*Math.cos(TAU*(3*e+5*e*e)),k=e/warn;x.globalAlpha=.25+.5*beat;x.fillStyle=p.color;
  x.beginPath();x.arc(0,0,SR*(1+.12*beat),0,TAU);x.fill();x.globalAlpha=.9;x.strokeStyle='#fff';x.lineWidth=4;x.beginPath();x.arc(0,0,SR*(1.05+.4*(1-k)),0,TAU);
  x.stroke()}
 x.restore()}
// Spawn protection: a shimmering bubble in the player's colour, drawn in the player's scaled frame.
function drawProtectBubble(x,p){let t=performance.now()*.001,R=p.r+11+Math.sin(t*5)*1.5,g=x.createRadialGradient(0,0,R*.4,0,0,R),a=t*2.4;g.addColorStop(0,
 p.color+'00');g.addColorStop(.75,p.color+'30');g.addColorStop(1,p.color+'70');x.save();x.fillStyle=g;x.beginPath();x.arc(0,0,R,0,TAU);x.fill();
 x.strokeStyle=p.color;x.lineWidth=2.5;x.stroke();x.strokeStyle='rgba(255,255,255,.85)';x.lineWidth=3;x.lineCap='round';x.beginPath();x.arc(0,0,R-2,a,a+.9);
 x.stroke();x.beginPath();x.arc(0,0,R-2,a+Math.PI,a+Math.PI+.4);x.stroke();x.restore()}
// Decals and resting remains lie on the ground under the traffic (over is drawn between them: the zone ring);
// everything else is drawn over the players.
// Comic bursts lie on top of that ground layer but under the vehicles, players, flying parts and telegraphs.
function drawFxUnder(x,scene,list,over){drawDecals(x,scene);over?.();drawRemains(x,scene,false);drawBursts(x,scene)}
// Bursts: one neutral cream style for every burst (never a player's colour).
const COMIC_R_DEATH=42,COMIC_R_SMALL=26,COMIC_FILL='#fff6dc',COMIC_WORD='#ffd23f';
// comicScale sizes every burst and stamp (and the damage numbers in drawFxOver), in both renderers.
function drawBursts(x,scene){let cs=settings.comicScale;for(let f of scene.fx){if(f.kind!=='stamp'&&f.kind!=='comic')continue;let k=f.t/f.life;x.save();
  if(f.kind==='stamp'){frogFrame(x,f);x.translate(0,-PLAYER_R*ZOOM*3.1);x.scale(cs,cs);f.seed??=Math.random()*99;drawComic(x,{word:f.text,fill:COMIC_FILL,ink:COMIC_WORD,seed:f.seed,tilt:-.1},COMIC_R_SMALL,k)}
  else{let bw=f.bounds?.w??W,bh=f.bounds?.h??H,mx=COMIC_R_DEATH*1.7*cs/ZOOM,cx=clamp(f.x,mx,bw-mx),cy=clamp(f.y,COMIC_R_DEATH*1.6*cs/ZOOM,bh-COMIC_R_DEATH*1.8*cs/ZOOM);frogFrame(x,{x:cx,y:cy});x.scale(cs,cs);drawComic(x,f,COMIC_R_DEATH,k)}
  x.restore()}}
function drawFxOver(x,scene,list){
 drawRemains(x,scene,true);
 for(let p of list)if(!p.alive)drawDropIn(x,p)
 for(let f of scene.fx){let k=f.t/f.life;x.save();
  if(f.kind==='bit'){x.globalAlpha=.7*(1-k*k);x.fillStyle=f.color;x.beginPath();x.arc(f.x,f.y,f.r*(1-k*.6),0,TAU);x.fill()}
  else if(f.kind==='panel'){x.globalAlpha=1-k*k;x.translate(f.x,f.y);x.rotate(f.rot);x.fillStyle=f.color;x.strokeStyle=PAL.ink;x.lineWidth=2;x.beginPath();x.rect(-f.w/2,-f.h/2,f.w,f.h);x.fill();x.stroke()}
  else if(f.kind==='flash'){x.globalAlpha=.4*(1-k);x.fillStyle='#fff';x.beginPath();x.arc(f.x,f.y,f.r*(.6+.4*k),0,TAU);x.fill()}
  else if(f.kind==='streak'){x.globalAlpha=(1-k)*.45;x.translate(f.x,f.y);x.rotate(f.angle);x.strokeStyle='#fff';x.lineWidth=4;x.lineCap='round';x.beginPath();x.moveTo(-f.len*(1+k),f.off);x.lineTo(-f.len*k*.3,f.off);x.stroke()}
  else if(f.kind==='ring'){x.globalAlpha=1-k;x.strokeStyle=f.color;x.lineWidth=f.width*(1-k*.6);x.beginPath();x.arc(f.x,f.y,f.r0+(f.r1-f.r0)*(1-(1-k)**2),0,TAU);x.stroke()}
  else if(f.kind==='poof'){let n=7;for(let i=0;i<n;i++){let a=i/n*TAU+.4,d=f.r*(.3+.9*k);x.globalAlpha=(1-k)*.95;x.fillStyle=i%2?'#ffffff':'#e4e0ea';
   x.strokeStyle='rgba(90,80,100,.5)';x.lineWidth=1.5;x.beginPath();x.arc(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d*.7,f.r*(.42-.22*k),0,TAU);x.fill();x.stroke()}}
  else if(f.kind==='boom'){let e=1-(1-k)**3;x.globalAlpha=(1-k)*.85;x.fillStyle=f.full?'rgba(200,16,46,.55)':'rgba(255,240,200,.7)';x.beginPath();for(let i=0;i<14;i++){let a=i/14*TAU,rr=f.r*e*(i%2?.8:1);x.lineTo(f.x+Math.cos(a)*rr,f.y+Math.sin(a)*rr*.8)}x.closePath();x.fill();
   x.globalAlpha=1-k;x.strokeStyle='#fff';x.lineWidth=8*(1-k)+1;x.beginPath();x.arc(f.x,f.y,f.r*(.3+.9*e),0,TAU);x.stroke();
   }
  else if(f.kind==='star'){x.globalAlpha=1-k*k;x.translate(f.x,f.y);x.rotate(f.t*8);x.fillStyle=PARRY_GOLD;x.strokeStyle=PAL.ink;x.lineWidth=1.5;x.beginPath();
   for(let j=0;j<10;j++){let rr=j%2?f.r*.45:f.r,aa=j*Math.PI/5-Math.PI/2;x.lineTo(Math.cos(aa)*rr,Math.sin(aa)*rr)}x.closePath();x.fill();x.stroke()}
  else if(f.kind==='num'){frogFrame(x,f);x.globalAlpha=k>.7?1-(k-.7)/.3:1;x.translate(0,-PLAYER_R*ZOOM*2.6-k*44);x.scale(settings.comicScale,
   settings.comicScale);x.font=`900 ${f.big?28:19}px system-ui`;x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.lineWidth=6;
   x.strokeStyle=PAL.ink;x.strokeText(f.text,0,0);x.fillStyle=f.big?'#ffd23f':'#fff';x.fillText(f.text,0,0)}
  // Hit and event stamps (BONK!, FREE!, REVERSAL, PARRY!) and death bursts draw under the players (drawBursts).
  else if(f.kind==='pop'){let p=f.p,R=p.r*ZOOM*PLAYER_VISUAL_SCALE*1.25+13;frogFrame(x,p);x.translate(0,avMid(p.r*ZOOM*PLAYER_VISUAL_SCALE));x.globalAlpha=1-k;
   x.strokeStyle='#fff';x.lineWidth=4*(1-k)+.5;x.beginPath();x.arc(0,0,R*(1+k*.8),0,TAU);x.stroke();x.strokeStyle=f.color;x.lineWidth=4;x.lineCap='round';
   for(let i=0;i<10;i++){let a=i/10*TAU+.2,d=R*(1+k*1.4);x.beginPath();x.moveTo(Math.cos(a)*d,Math.sin(a)*d);x.lineTo(Math.cos(a)*(d+10),Math.sin(a)*(d+10));
   x.stroke()}}
  x.restore()}}
// Preview mock cards in the top-right corner: P1 with its respawn count while dead, P2 with the +KO stamp. The stamp
// follows the HUD's koStamp keyframes.
function koStampPose(t){let s=t<.144?2.2-1.32*t/.144:t<.24?.88+.18*(t-.144)/.096:t<.312?1.06-.06*(t-.24)/.072:1,o=t<.144?t/.144:t>.9?Math.max(0,1-(t-.9)/.3):1;return{s,o}}
function drawMiniCard(x,p,cx,cy){let w=112,h=30,dead=!p.alive;x.save();x.globalAlpha=dead?.55:1;x.fillStyle=p.color;x.beginPath();x.roundRect(cx,cy,w,h,7);x.fill();if(p.koT>0){x.globalAlpha=1;x.strokeStyle='#fff';x.lineWidth=2;x.beginPath();x.roundRect(cx-2,cy-2,w+4,h+4,8);x.stroke()}
 x.fillStyle=PAL.ink;x.beginPath();x.roundRect(cx+6,cy+7,24,16,4);x.fill();x.fillStyle=p.color;x.font='900 11px system-ui';x.textAlign='center';x.textBaseline='middle';x.fillText(p.name.split(' ')[0],cx+18,cy+15.5);
 x.fillStyle=PAL.ink;x.textAlign='left';x.font='900 10px system-ui';x.fillText(dead?`☠ ${p.respawn.toFixed(1)}`:p.name.split(' ')[1].toUpperCase(),cx+36,cy+15.5);x.restore();
 if(p.koT>0){let {s,o}=koStampPose(KO_TIME-p.koT);x.save();x.globalAlpha=o;x.translate(cx+w-4,cy+2);x.rotate(12*Math.PI/180);x.scale(s,s);x.fillStyle=PAL.ink;
  x.beginPath();x.roundRect(-20,-10,40,20,5);x.fill();x.fillStyle=p.color;x.font='900 13px system-ui';x.textAlign='center';x.textBaseline='middle';
  x.fillText('+KO',0,1);x.restore()}}
// Settings preview: a scripted loop on a short street. A vehicle hits P1 (pushed off the kerb by P2 when "Pushed by P2"
// is on), then the splat, countdown, warning, drop-in, landing and protection pop play with the current settings. Sound is
// off unless its box is ticked, and the preview never rumbles.
const PV_W=1000,PV_H=500,PV_LANE=335,PV_KERB=290,PV_SPAWN={x:170,y:150},PV_SCALE=.5,PV_VICTIM_X=600;
const pv={type:'car',credit:true,sound:false,scene:makeScene(false,false),last:0,state:null};
