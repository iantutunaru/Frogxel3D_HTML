function carDamageFor(type,speed){return classicTraffic()?settings.carDamage*(VEHICLE_MASS[type]||1)*speed/Math.max(1,settings.carSpeed):settings[TYPE_KEY[type]+'Damage']}
function carHit(p,car){let flying=inFlight(p);(p.hitCars??=new Set()).add(car);breakGrapple(p);interruptAction(p);let dmg=carDamageFor(car.type,car.speed);applyDamage(p,dmg,'car',null,car);if(!p.alive)return;if(flying){throwImpact(p,'car');if(!p.alive)return}p.stats.carHitsSurvived++;
 if(classicTraffic()){let ca=Math.cos(car.angle),sa=Math.sin(car.angle),side=-(p.x-car.x)*sa+(p.y-car.y)*ca>=0?1:-1,n=norm(ca-sa*side,sa+ca*side),v=settings.carHitForce*dmg;
  p.vx=p.vy=0;p.kx=n.x*v;p.ky=n.y*v;p.knockActive=v>settings.knockbackStopSpeed;p.pushedBy=null;p.knockKind='car';p.thrown=false;p.slamCounted=false;p.stunT=0;carHitFeedback(gameScene,p,car,dmg);return}
 let v=settings.carHitThrow*KNOCKBACK_FRICTION;
 p.vx=p.vy=0;p.kx=Math.cos(car.angle)*v;p.ky=Math.sin(car.angle)*v;p.knockActive=v>settings.knockbackStopSpeed;p.pushedBy=null;p.knockKind='car';p.thrown=false;p.slamCounted=false;p.stunT=0;p.carGraceT=settings.carHitGrace;p.graceCars=new Set([car]);carHitFeedback(gameScene,p,car,dmg);gameScene.fx.push({kind:'stamp',x:p.x,y:p.y,text:'STAGGER',color:'#ffd23f',t:0,life:.7})}
function updateCarGrace(dt){for(let p of players)if(p.carGraceT>0)p.carGraceT=Math.max(0,p.carGraceT-dt)}
// Feedback. A hit's weight k is its share of half the health pool (0–1): the avatar flashes white then red for
// 0.08–0.3 s, and hit-stop, shake and rumble grow with it.
function damageK(amount){return clamp(amount/(settings.maxHealth*.5),0,1)}
function damageFeedback(scene,p,amount,kind){if(p.hp>0&&scene.sound!==false)voiceBlip(p,'ow');let k=damageK(amount);p.dmgFlashK=k;p.dmgFlashT=p.dmgFlashDur=.08+.22*k;p.hpLagHold=.35;
 if(kind!=='car'){scene.hitStop=Math.max(scene.hitStop,settings.hitStopMs/1000*(.4+.9*k));if(settings.screenShake&&k>.25){scene.shakeAmp=Math.max(scene.shakeT>0?scene.shakeAmp:0,(.3+1.2*k)*settings.shakeIntensity);scene.shakeTime=.12+.15*k;scene.shakeT=scene.shakeTime}}
 if(scene.rumble)padRumble(p,90+160*k,.3+.7*k,.5);
 if(settings.fxDamageNumbers||p.npc==='dummy')scene.fx.push({kind:'num',x:p.x,y:p.y,text:String(Math.round(amount)),big:k>.6,t:0,life:.8})}
function attackStartFeedback(p,kind){if(kind==='heavy'){let d=Math.max(.06,settings.heavyStartup);sweep(80,200,d,'sawtooth',.028);noise(d,.014,420)}else if(kind==='grab')noise(.05,.025,1800,0,'bandpass')}
function swingFeedback(p,kind){if(kind==='heavy'){noise(.16,.06,1100,0,'bandpass');sweep(520,140,.16,'sawtooth',.03)}else{noise(.07,.035,2600,0,'bandpass');sweep(800,320,.07,'triangle',.02)}}
function strikeHitFeedback(a,q,kind){let R=q.r*PLAYER_VISUAL_SCALE,heavy=kind==='heavy',ang=Math.atan2(a.fy,a.fx);
 if(heavy){sweep(170,42,.26,'sawtooth',.075);noise(.2,.08,700);beep(90,.12,'square',.04)}else{beep(240,.05,'square',.045);noise(.06,.06,1600)}
 gameScene.fx.push({kind:'flash',x:q.x,y:q.y,r:R*(heavy?1.4:1),t:0,life:heavy?.14:.09});
 if(heavy)gameScene.fx.push({kind:'ring',x:q.x,y:q.y,r0:R,r1:R*3,color:'rgba(255,255,255,.9)',width:6/ZOOM,t:0,life:.25});
 if(settings.fxParticles){let n=Math.round((heavy?12:6)*particleAmt());for(let i=0;i<n;i++){let an=ang+rand(-.9,.9),sp=rand(heavy?220:150,heavy?480:320);gameScene.fx.push({kind:'bit',x:q.x,y:q.y,vx:Math.cos(an)*sp/ZOOM,vy:Math.sin(an)*sp/ZOOM,r:rand(2,heavy?5:3.5)/ZOOM,color:i%3?'#fff':q.color,t:0,life:rand(.2,.4)})}}
 padRumble(a,60,0,.35)}
function strikeBlockedFeedback(q,kind){beep(140,.09,'triangle',.06);beep(kind==='heavy'?70:95,.12,'sine',.05)}
function grabFeedback(g,v){noise(.05,.07,3000,0,'highpass');beep(330,.05,'square',.035);padRumble(v,120,.5,.4)}
function pickFeedback(p){sweep(520,880,.08,'triangle',.03);noise(.05,.03,1800,0,'bandpass')}
function partThrowFeedback(p){sweep(300,900,.16,'sine',.035)}
function kickFeedback(pc,hard){if(!audioOn)return;noise(hard?.12:.07,hard?.05:.03,pc.full?600:1200,0,'lowpass');if(pc.full&&hard)sweep(220,90,.1,'sine',.03)}
function bonkFeedback(q){voiceBlip(q,'bonk');beep(196,.08,'square',.04);sweep(700,240,.12,'triangle',.04,.01);gameScene.fx.push({kind:'stamp',x:q.x,y:q.y,text:'BONK!',color:'#ffd23f',t:0,life:.7})}
function grabMissFeedback(p){sweep(300,160,.08,'triangle',.02)}
function throwFeedback(g,v){sweep(260,980,.2,'sine',.045);noise(.22,.045,1200,0,'bandpass');padRumble(g,80,0,.4)}
function mashFeedback(v){beep(380+Math.min(v.mash,12)*60,.03,'square',.02)}
function breakFeedback(v,g){sweep(420,1300,.09,'triangle',.05);noise(.07,.05,2600,0,'highpass');gameScene.fx.push({kind:'stamp',x:v.x,y:v.y,text:'FREE!',color:v.color,t:0,life:.8},{kind:'pop',p:v,color:v.color,t:0,life:.35})}
function counterFeedback(v,g){beep(880,.08,'square',.04);beep(1320,.16,'square',.035,.06);v.spinFx=SPIN_FX;gameScene.fx.push({kind:'stamp',x:v.x,y:v.y,text:'REVERSAL',color:v.color,t:0,life:1});gameScene.hitStop=Math.max(gameScene.hitStop,settings.hitStopMs/1000);padRumble(g,180,.8,.5)}
function dropFeedback(g,v){sweep(300,150,.1,'triangle',.03)}
// X39.05 taunts. The D-pad (one taunt per direction) or the keyboard Taunt key (a random one) plays a tauntDuration
// pose, rooted and committed: moving or pressing anything else does nothing until it ends, and only a strike, grab, push,
// part or car cuts it short. Hitting a taunter scores tauntsPunished and a SHUT IT! stamp, with no bonus damage.
// Refused while blocking, phasing, attacking, grabbing or held, stunned, flinching, knocked back, charging or carrying a
// part. Allowed in the round countdown, when nobody can move. tauntLevel: 2 Rude (bleeped swears, a censored middle
// finger and bare bum), 1 Cheeky (raspberries and thumbs-down), 0 Off. Presentation aside, a taunt changes no rule.
const TAUNT_KINDS=['swear','finger','butt','beckon'];
const TAUNT_LINES={2:{swear:['F#@% OFF!','EAT S**T!','SUCK IT, $#!%HEAD!','YOU #@%!ING NOOB!','GIT GUD, @$$HAT!','SIT DOWN, D!#K!','B!+©H, PLEASE!','HOLY $#!%, YOU SUCK!'],finger:['#@%! YOU!','RIGHT HERE, PAL!','SPIN ON IT!'],butt:['KISS IT!','KISS MY @$$!'],beckon:["YOU'RE DEAD, $#!%!","C'MERE, @$$HAT!"]},
 1:{swear:['NYAH NYAH!','NEENER NEENER!','TOO SLOW!','BOO-HOO!'],finger:['BOOO!','LAME!'],butt:['WIGGLE WIGGLE!','CATCH ME!'],beckon:['PBBBT!','PFFFT!']}};
const TAUNT_GRAWLIX=/[#@%$*!+©&]/;
function tauntTarget(p){let best=null,bd=Infinity;for(let q of players){if(q===p||!q.alive)continue;let d=len(q.x-p.x,q.y-p.y);if(d<bd){bd=d;best=q}}return best}
function canTaunt(p,blocking,ph){return p.alive&&!p.taunt&&!p.atk&&!p.holding&&!p.heldBy&&p.stunT<=0&&p.flinchT<=0&&!p.carry&&!blocking&&!ph?.on&&!p.pushLunge&&p.chargeT==null&&!isKnockedBack(p)}
function startTaunt(p,i){let kind=TAUNT_KINDS[i]||'swear',lvl=settings.tauntLevel>=2?2:1,pool=TAUNT_LINES[lvl][kind],q=tauntTarget(p);
 if(q){let n=norm(q.x-p.x,q.y-p.y),s=kind==='butt'?-1:1;p.fx=n.x*s;p.fy=n.y*s}
 p.taunt={kind,t:0,dur:Math.max(.1,settings.tauntDuration),rude:lvl>=2,text:pool[Math.floor(Math.random()*pool.length)],target:q?q.id:-1};p.vx=p.vy=0;logEv('taunt',p,{kind,q:q?q.id:-1});p.stats.taunts++;tauntFeedback(p)}
// X39.08 (C6): a taunter walks at (1 − tauntMoveSlow) of top speed, facing the nearest rival (tauntFace). (C7) A taunt that runs
// its full length ends in tauntFinished.
function tauntStep(p,dt,i){let tt=p.taunt,sp=settings.moveSpeed*(1-settings.tauntMoveSlow);tt.t+=dt;p.vx=i?i.x*sp:0;p.vy=i?i.y*sp:0;if(dt>0)moveWalkingPlayer(p,dt);tauntFace(p);if(tt.t>=tt.dur){p.taunt=null;tauntFinished(p)}}
// X39.08 pass 1: every step (the countdown too) a taunter faces the nearest living rival, phasers and the grabbed
// included; the bum taunt turns its rump to them. It switches only to a rival under TAUNT_SWITCH of the current one's
// distance, so two near-equal rivals never flick the head. With no rival alive the facing holds. The sim turn is
// instant; the 3D model's own yaw smoothing makes it a quick swivel.
const TAUNT_SWITCH=.8;
function tauntFace(p){let tt=p.taunt,near=tauntTarget(p);if(!tt||!near)return;let cur=players.find(q=>q.id===tt.target&&q!==p&&q.alive),d=q=>len(q.x-p.x,q.y-p.y),q=cur&&d(near)>=d(cur)*TAUNT_SWITCH?cur:near;tt.target=q.id;
 let dx=q.x-p.x,dy=q.y-p.y;if(len(dx,dy)<1e-3)return;let n=norm(dx,dy),s=tt.kind==='butt'?-1:1;p.fx=n.x*s;p.fy=n.y*s}
// Push, an attack, Grab or the ability during a taunt cancels it with no reward, then acts as usual.
function tauntCancelPress(i){return i.push||i.light||i.heavy||i.grab||i.abilityEdge}
function cancelTaunt(p){p.taunt=null;p.stats.tauntsCancelled++}
// X39.08 (C7) pumped: a finished taunt outside the cooldown refills tauntStamina of the player's meter and makes them
// pumped for tauntBuffTime (the look, the card flame, and the damage buffs when on). Inside tauntRewardCooldown it earns
// nothing and says so. Pumped doesn't stack: a new one restarts the timer.
function tauntFinished(p){if(!tauntRewardsOn()||phase!=='play'||!p.alive)return;if(simTime<p.tauntReadyT){gameScene.fx.push({kind:'stamp',x:p.x,y:p.y,text:'…',color:'#b9ab93',t:0,life:.6});beep(260,.06,'triangle',.025);return}
 p.tauntReadyT=simTime+settings.tauntRewardCooldown;p.tauntRefreshed=false;p.stats.tauntRewards++;
 if(settings.tauntStamina>0){let gain,g=guardState(p),key=p.ability==='phase'?'meter':'stamina';
  // X39.09 Cooldown: the refill cuts the remaining cooldown by tauntStamina × guardCooldown instead (gain counts it as a share of the cooldown).
  if(guardCooling(g)){let cut=Math.min(g.cool,settings.tauntStamina*settings.guardCooldown);g.cool-=cut;gain=settings.guardCooldown>0?cut/settings.guardCooldown:0;if(g.cool<=1e-9){g.cool=0;g[key]=1;guardReadyChime(p)}}
  else{gain=Math.min(1-g[key],settings.tauntStamina);g[key]+=gain}p.stats.tauntStaminaGained+=gain}
 p.pumpT=settings.tauntBuffTime;pumpFeedback(p)}
function pumpFeedback(p){gameScene.fx.push({kind:'stamp',x:p.x,y:p.y,text:'PUMPED!',color:'#ff7a00',t:0,life:.9});beep(523,.07,'square',.03);beep(784,.07,'square',.03,.07);beep(1047,.14,'square',.03,.14);voiceBlip(p,'taunt');padRumble(p,140,.4,.3)}
// In the countdown everyone is frozen: a taunt only plays its pose and line.
function countdownTaunts(dt){if(settings.tauntLevel<=0)return;for(let p of players){if(!p.alive)continue;if(p.taunt){p.taunt.t+=dt;tauntFace(p);if(p.taunt.t>=p.taunt.dur)p.taunt=null;continue}let i=inputFor(p);if(i.taunt>=0)startTaunt(p,i.taunt)}}
function tauntPunished(q,by){for(let a of by)a.stats.tauntsPunished++;gameScene.fx.push({kind:'stamp',x:q.x,y:q.y,text:'SHUT IT!',color:'#ffd23f',t:0,life:.9});beep(220,.08,'square',.04);beep(330,.1,'square',.035,.07)}
// The TV bleep: a pure tone over the gibberish voice; Cheeky blows a raspberry instead.
function bleep(delay=0,dur=.3){beep(1000,dur,'sine',.05,delay)}
function tauntFeedback(p){let tt=p.taunt;voiceBlip(p,'taunt');if(tt.rude)bleep(.05,tt.kind==='swear'?.38:.28);else if(tt.kind==='beckon'||tt.kind==='swear'){noise(.28,.04,320,.08,'lowpass');sweep(140,90,.25,'sawtooth',.02,.08)}else sweep(520,880,.12,'triangle',.03,.05)}
function tiredFeedback(p){p.stats.staminaRefusals++;p.tiredFx=TIRED_FX;beep(110,.1,'triangle',.05);sweep(160,80,.12,'sine',.03)}
// A survived vehicle hit: the death sound's thud and the vehicle's call, lighter, with a flash and particles.
function carHitFeedback(scene,p,car,dmg){let v=VEHICLE_FX[car.type]||VEHICLE_FX.car,k=damageK(dmg),R=p.r*PLAYER_VISUAL_SCALE;
 if(scene.sound){sweep(150,60,.22,'sawtooth',.05+.03*k);noise(.18,.05,900);if(car.type==='truck'){beep(196,.25,'square',.025,.04);beep(233,.25,'square',.02,.04)}else if(car.type==='sport')sweep(1700,700,.1,'sawtooth',.025);else{beep(523,.08,'square',.022,.06);beep(415,.1,'square',.022,.14)}}
 scene.hitStop=Math.max(scene.hitStop,settings.hitStopMs/1000);
 if(settings.screenShake){scene.shakeAmp=Math.max(scene.shakeT>0?scene.shakeAmp:0,v.shake*settings.shakeIntensity*(.5+.5*k));scene.shakeTime=v.shakeTime;scene.shakeT=v.shakeTime}
 scene.fx.push({kind:'flash',x:p.x,y:p.y,r:R*1.3,t:0,life:.12});
 if(settings.fxParticles){let n=Math.round(v.particles*.6*particleAmt());for(let i=0;i<n;i++){let a=car.angle+rand(-1,1),sp=rand(...v.speed);scene.fx.push({kind:'bit',x:p.x,y:p.y,vx:Math.cos(a)*sp/ZOOM,vy:Math.sin(a)*sp/ZOOM,r:rand(2.5,5)/ZOOM,color:i%3?'#fff':p.color,t:0,life:rand(.3,.5)})}}
 if(scene.rumble)padRumble(p,200,v.rumble,.6)}
