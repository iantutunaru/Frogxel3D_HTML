// Vehicle weights for Classic traffic's weight × speed damage (from grapple.js, which left the build in kungfu-combat S5).
const VEHICLE_MASS={car:1,sport:1,truck:2};
function carDamageFor(type,speed){return classicTraffic()?settings.carDamage*(VEHICLE_MASS[type]||1)*speed/Math.max(1,settings.carSpeed):settings[TYPE_KEY[type]+'Damage']}
function strikeHitFeedback(a,q,kind){let R=q.r*PLAYER_VISUAL_SCALE,heavy=kind==='heavy',ang=Math.atan2(a.fy,a.fx);
 if(heavy){sweep(170,42,.26,'sawtooth',.075);noise(.2,.08,700);beep(90,.12,'square',.04)}else{beep(240,.05,'square',.045);noise(.06,.06,1600)}
 gameScene.fx.push({kind:'flash',x:q.x,y:q.y,r:R*(heavy?1.4:1),t:0,life:heavy?.14:.09});
 if(heavy)gameScene.fx.push({kind:'ring',x:q.x,y:q.y,r0:R,r1:R*3,color:'rgba(255,255,255,.9)',width:6/ZOOM,t:0,life:.25});
 if(settings.fxParticles){let n=Math.round((heavy?12:6)*particleAmt());for(let i=0;i<n;i++){let an=ang+rand(-.9,.9),sp=rand(heavy?220:150,heavy?480:320);
  gameScene.fx.push({kind:'bit',x:q.x,y:q.y,vx:Math.cos(an)*sp/ZOOM,vy:Math.sin(an)*sp/ZOOM,r:rand(2,heavy?5:3.5)/ZOOM,color:i%3?'#fff':q.color,t:0,
  life:rand(.2,.4)})}}
 padRumble(a,60,0,.35)}
function strikeBlockedFeedback(q,kind){beep(140,.09,'triangle',.06);beep(kind==='heavy'?70:95,.12,'sine',.05)}
function kickFeedback(pc,hard){if(!audioOn)return;noise(hard?.12:.07,hard?.05:.03,pc.full?600:1200,0,'lowpass');if(pc.full&&hard)sweep(220,90,.1,'sine',.03)}
// Taunts. The D-pad (one taunt per direction) or the keyboard Taunt key (a random one) plays a tauntDuration
// pose, rooted and committed: moving or pressing anything else does nothing until it ends, and only a strike, grab, push,
// part or car cuts it short. Hitting a taunter scores tauntsPunished and a SHUT IT! stamp, with no bonus damage.
// Refused while blocking, phasing, attacking, grabbing or held, stunned, flinching, knocked back, charging or carrying a
// part. Allowed in the round countdown, when nobody can move. tauntLevel: 2 Rude (bleeped swears, a censored middle
// finger and bare bum), 1 Cheeky (raspberries and thumbs-down), 0 Off. Presentation aside, a taunt changes no rule.
const TAUNT_KINDS=['swear','finger','butt','beckon'];
const TAUNT_LINES={2:{swear:['F#@% OFF!','EAT S**T!','SUCK IT, $#!%HEAD!','YOU #@%!ING NOOB!','GIT GUD, @$$HAT!','SIT DOWN, D!#K!','B!+©H, PLEASE!',
 'HOLY $#!%, YOU SUCK!'],finger:['#@%! YOU!','RIGHT HERE, PAL!','SPIN ON IT!'],butt:['KISS IT!','KISS MY @$$!'],beckon:["YOU'RE DEAD, $#!%!","C'MERE, @$$HAT!"]},
 1:{swear:['NYAH NYAH!','NEENER NEENER!','TOO SLOW!','BOO-HOO!'],finger:['BOOO!','LAME!'],butt:['WIGGLE WIGGLE!','CATCH ME!'],beckon:['PBBBT!','PFFFT!']}};
const TAUNT_GRAWLIX=/[#@%$*!+©&]/;
function tauntTarget(p){let best=null,bd=Infinity;for(let q of players){if(q===p||!q.alive)continue;let d=len(q.x-p.x,q.y-p.y);if(d<bd){bd=d;best=q}}return best}
function startTaunt(p,i){let kind=TAUNT_KINDS[i]||'swear',lvl=settings.tauntLevel>=2?2:1,pool=TAUNT_LINES[lvl][kind],q=tauntTarget(p);
 if(q){let n=norm(q.x-p.x,q.y-p.y),s=kind==='butt'?-1:1;p.fx=n.x*s;p.fy=n.y*s}
 p.taunt={kind,t:0,dur:Math.max(.1,settings.tauntDuration),rude:lvl>=2,text:pool[Math.floor(Math.random()*pool.length)],target:q?q.id:-1};p.vx=p.vy=0;logEv('taunt',p,{kind,q:q?q.id:-1});p.stats.taunts++;tauntFeedback(p)}
// C6: a taunter walks at (1 − tauntMoveSlow) of top speed, facing the nearest rival (tauntFace). C7: a taunt that runs
// its full length ends in tauntFinished.
function tauntStep(p,dt,i){let tt=p.taunt,sp=settings.moveSpeed*(1-settings.tauntMoveSlow);tt.t+=dt;p.vx=i?i.x*sp:0;p.vy=i?i.y*sp:0;if(dt>0)moveWalkingPlayer(p,dt);tauntFace(p);if(tt.t>=tt.dur){p.taunt=null;tauntFinished(p)}}
// Every step (the countdown too) a taunter faces the nearest living rival, phasers and the grabbed
// included; the bum taunt turns its rump to them. It switches only to a rival under TAUNT_SWITCH of the current one's
// distance, so two near-equal rivals never flick the head. With no rival alive the facing holds. The sim turn is
// instant; the 3D model's own yaw smoothing makes it a quick swivel.
const TAUNT_SWITCH=.8;
function tauntFace(p){let tt=p.taunt,near=tauntTarget(p);if(!tt||!near)return;let cur=players.find(q=>q.id===tt.target&&q!==p&&q.alive),d=q=>len(q.x-p.x,q.y-p.y),q=cur&&d(near)>=d(cur)*TAUNT_SWITCH?cur:near;tt.target=q.id;
 let dx=q.x-p.x,dy=q.y-p.y;if(len(dx,dy)<1e-3)return;let n=norm(dx,dy),s=tt.kind==='butt'?-1:1;p.fx=n.x*s;p.fy=n.y*s}
function cancelTaunt(p){p.taunt=null;p.stats.tauntsCancelled++}
// C7 pumped: a finished taunt outside the cooldown refills tauntStamina of the player's meter and makes them
// pumped for tauntBuffTime (the look, the card flame, and the damage buffs when on). Inside tauntRewardCooldown it earns
// nothing and says so. Pumped doesn't stack: a new one restarts the timer.
function tauntFinished(p){if(!tauntRewardsOn()||phase!=='play'||!p.alive)return;if(simTime<p.tauntReadyT){gameScene.fx.push({kind:'stamp',x:p.x,y:p.y,text:'…',color:'#b9ab93',t:0,life:.6});beep(260,.06,'triangle',.025);return}
 p.tauntReadyT=simTime+settings.tauntRewardCooldown;p.tauntRefreshed=false;p.stats.tauntRewards++;

 p.pumpT=settings.tauntBuffTime;pumpFeedback(p)}
function pumpFeedback(p){gameScene.fx.push({kind:'stamp',x:p.x,y:p.y,text:'PUMPED!',color:'#ff7a00',t:0,life:.9});beep(523,.07,'square',.03);beep(784,.07,'square',.03,.07);beep(1047,.14,'square',.03,.14);voiceBlip(p,'taunt');padRumble(p,140,.4,.3)}
// The TV bleep: a pure tone over the gibberish voice; Cheeky blows a raspberry instead.
function bleep(delay=0,dur=.3){beep(1000,dur,'sine',.05,delay)}
function tauntFeedback(p){let tt=p.taunt;voiceBlip(p,'taunt');if(tt.rude)bleep(.05,tt.kind==='swear'?.38:.28);else if(tt.kind==='beckon'||tt.kind==='swear'){noise(.28,.04,320,.08,'lowpass');sweep(140,90,.25,'sawtooth',.02,.08)}else sweep(520,880,.12,'triangle',.03,.05)}
