function pvFrog(slot,x,y){return{id:slot,name:names[slot],color:colors[slot],x,y,r:PLAYER_R,fx:0,fy:1,alive:true,protected:false,respawn:0,kx:0,ky:0,
 pushFlash:0,immuneFlash:0,blockHitFx:0,blockBreakFx:0,block:freshBlock(),phaseState:freshPhase(),hp:settings.maxHealth,hpLag:settings.maxHealth,flinchT:0,
 atk:null,bounds:{w:PV_W,h:PV_H}}}
function pvReset(){let victim=pvFrog(0,PV_VICTIM_X,pv.credit?225:PV_LANE),pusher=pvFrog(1,PV_VICTIM_X,160),type=pv.type,L=VEHICLES[type].length,speed=Math.max(450,previewSpeed(type));
 victim.spawn=PV_SPAWN;pv.scene=makeScene(pv.sound,false);resetFeedback(victim);resetFeedback(pusher);
 pv.state={victim,pusher,car:{x:-L/2-40,y:PV_LANE,angle:0,type},speed,hitT:(PV_VICTIM_X-PLAYER_R*.75+40)/speed,t:0,phase:'approach',after:0,pushed:false};
 for(let b of $$('[data-pv-type]'))b.classList.toggle('on',b.dataset.pvType===pv.type)}
function pvStep(dt){let s=pv.state,sc=pv.scene,v=s.victim,a=s.pusher;sc.sound=pv.sound;sc.shakeT=Math.max(0,sc.shakeT-dt);if(sc.hitStop>0){sc.hitStop=Math.max(0,sc.hitStop-dt);return}
 s.t+=dt;s.car.x+=s.speed*dt;a.pushFlash=Math.max(0,a.pushFlash-dt);
 if(s.phase==='approach'){
  if(pv.credit){let t0=s.hitT-.55;if(s.t>=t0&&!s.pushed){s.pushed=true;a.pushFlash=.22;if(pv.sound)beep(190,.05,'sawtooth')}if(s.pushed){let k=clamp((s.t-t0)/.32,0,1);v.y=225+(PV_LANE-225)*(1-(1-k)**3);v.kx=k<1?1000:0}}
  if(s.car.x+VEHICLES[s.car.type].length/2>=v.x-v.r*.75&&v.y>=PV_KERB){v.alive=false;v.kx=0;v.respawn=settings.respawnDelay;deathFeedback(sc,v,s.car.type,0,pv.credit?[a]:[]);s.phase='dead'}}
 else if(s.phase==='dead'){v.respawn-=dt;if(v.respawn<=0){Object.assign(v,{x:PV_SPAWN.x,y:PV_SPAWN.y,alive:true,protected:true,respawn:0,fx:1,fy:0});s.phase='walk';s.after=0}}
 else{s.after+=dt;if(s.after>.5&&v.x<PV_SPAWN.x+170)v.x+=settings.moveSpeed*.7*dt;if(v.protected&&len(v.x-PV_SPAWN.x,v.y-PV_SPAWN.y)>SPAWN_R)v.protected=false;if(s.after>2.6)pvReset()}
 stepFx(sc,dt,[v,a])}
// Slapstick preview: one button per death cause plays that death on a strip of pastel street with the current
// gore level and physics. Vehicle causes drive along the lane into the victim (Phase: the victim is phasing and it runs
// out inside the car); the KOs are a P2 jab, heavy swing or throw on the pavement. It loops once the remains settle.
const SP_W=720,SP_H=400,SP_KERB=170,SP_LANE=250;
const slap={style:'car',scene:makeScene(false,false),last:0,state:null};
const SLAP_STYLES={car:'Taxi',sport:'Sports car',truck:'Truck',phase:'Phase into a car',light:'Light KO',heavy:'Heavy KO',throw:'Throw kill'};
function slapReset(){let st=slap.style,veh=['car','sport','truck','phase'].includes(st),v=pvFrog(2,veh?220:380,veh?SP_LANE:105),a=pvFrog(1,veh?-300:310,105),type=st==='phase'?'car':veh?st:'car',L=VEHICLES[type].length;
 v.bounds=a.bounds={w:SP_W,h:SP_H};a.fx=1;a.fy=0;v.fx=-1;v.fy=0;slap.scene=makeScene(!!$('#slapSound')?.checked,false);resetFeedback(v);resetFeedback(a);
 if(st==='phase')v.phaseState={...freshPhase(),on:true};
 slap.state={v,a,veh,car:veh?{x:-L/2-60,y:SP_LANE,angle:0,type}:null,speed:veh?Math.max(500,previewSpeed(type)):0,t:0,dead:false,loop:clamp(settings.partLife,2,6)+.8};
 for(let b of $$('[data-slap]'))b.classList.toggle('on',b.dataset.slap===st)}
function slapStep(dt){let s=slap.state,sc=slap.scene,v=s.v,a=s.a,st=slap.style;sc.sound=!!$('#slapSound')?.checked;sc.shakeT=Math.max(0,sc.shakeT-dt);if(sc.hitStop>0){sc.hitStop=Math.max(0,sc.hitStop-dt);return}s.t+=dt;
 if(s.car)s.car.x+=s.speed*dt;
 if(!s.dead){let hit,u=s.t;
  if(s.veh)hit=s.car.x+VEHICLES[s.car.type].length/2>=v.x-v.r*.75;
  else{a.poseOverride=st==='throw'?(u<.55?'hold':'throw'):st==='heavy'?(u<.55?'windup':'swing'):(u<.3?'idle':'jab');v.poseOverride=st==='throw'&&u<.55?'held':null;if(v.poseOverride)v.x=a.x+a.r*2.2;hit=u>=(st==='heavy'?.6:st==='throw'?.55:.34)}
  if(hit){s.dead=true;v.alive=false;v.respawn=99;v.poseOverride=null;if(st==='phase')v.phaseState.on=false;v.deathStyle=st;v.deathDir=0;deathFeedback(sc,v,s.veh?s.car.type:'ko',0,s.veh?[]:[a]);if(!s.veh)setTimeout(()=>{if(slap.state===s)a.poseOverride=null},250)}}
 else if(s.t>s.loop+(s.veh?.4:.6))slapReset();
 stepFx(sc,dt,[v,a])}
function drawSlapPreview(){let c=$('#slapPreview');if(!c||!c.offsetParent)return;let now=performance.now(),dt=clamp((now-(slap.last||now))/1000,0,.05);slap.last=now;if(!slap.state)slapReset();slapStep(dt);
 let x=c.getContext('2d'),s=slap.state,sc=slap.scene,k=c.width/SP_W;x.clearRect(0,0,c.width,c.height);x.fillStyle='#13161a';x.fillRect(0,0,c.width,c.height);x.save();x.beginPath();x.rect(0,0,c.width,c.height-24);x.clip();x.scale(k,k);applyShake(x,sc,1/k);
 x.fillStyle=PAL.land;x.fillRect(-40,-40,SP_W+80,SP_H+80);x.fillStyle=PAL.sidewalk;x.fillRect(-40,SP_KERB-42,SP_W+80,42);x.fillStyle=PAL.kerbStone;
  x.fillRect(-40,SP_KERB-7,SP_W+80,7);x.fillStyle=PAL.road;x.fillRect(-40,SP_KERB,SP_W+80,SP_H);x.fillStyle=PAL.laneMark;for(let i=0;i<SP_W;i+=62)x.fillRect(i,
  SP_LANE+50,34,4);
 drawFxUnder(x,sc,[s.v,s.a]);if(s.car)drawVehicle(x,s.car);drawPlayer(s.a,x);drawPlayer(s.v,x);drawFxOver(x,sc,[s.v,s.a]);x.restore();
 x.font='bold 12px system-ui';x.fillStyle='#eee';x.textAlign='left';x.textBaseline='alphabetic';x.fillText(`${SLAP_STYLES[slap.style]} · gore ${['off',
  'cartoon','full'][settings.goreLevel]} · parts last ${settings.partLife}s · bounce ${Math.round(settings.ragdollBounce*100)}% · friction ${settings.groundFriction}×`,
  8,c.height-8)}
function drawDeathPreview(){let c=$('#deathPreview');if(!c)return;let now=performance.now(),dt=clamp((now-(pv.last||now))/1000,0,.05);pv.last=now;if(!pv.state)pvReset();pvStep(dt);
 let x=c.getContext('2d'),s=pv.state,v=s.victim,a=s.pusher,sc=pv.scene;x.clearRect(0,0,500,284);x.fillStyle='#13161a';x.fillRect(0,0,500,284);
 x.save();x.beginPath();x.rect(0,0,500,250);x.clip();x.scale(PV_SCALE,PV_SCALE);applyShake(x,sc,1/PV_SCALE);
 x.fillStyle=PAL.land;x.fillRect(-40,-40,PV_W+80,PV_H+80);x.fillStyle=PAL.sidewalk;x.fillRect(-40,PV_KERB-42,PV_W+80,42);x.fillStyle=PAL.kerbStone;
  x.fillRect(-40,PV_KERB-7,PV_W+80,7);x.fillStyle=PAL.road;x.fillRect(-40,PV_KERB,PV_W+80,PV_H);x.fillStyle=PAL.roadEdge;x.fillRect(-40,PV_KERB+4,PV_W+80,4);
  x.fillStyle=PAL.laneMark;for(let k=0;k<PV_W;k+=62)x.fillRect(k,PV_LANE+43,34,3);
 drawSpawnPad(x,PV_SPAWN,v,v.alive?'P1':v.respawn.toFixed(1));
 drawFxUnder(x,sc,[v,a]);drawVehicle(x,s.car);drawPlayer(a,x);drawPlayer(v,x);drawFxOver(x,sc,[v,a]);x.restore();
 drawMiniCard(x,v,354,12);drawMiniCard(x,a,354,64);
 let warn=Math.min(settings.respawnWarnTime,settings.respawnDelay),
  state=s.phase==='approach'?(pv.credit?'P2 pushes P1 into the lane':'P1 stands in the lane'):s.phase==='dead'?(settings.fxRespawn&&v.respawn<=settings.dropInTime?'dropping in':settings.fxRespawn&&v.respawn<=warn?'respawn warning':`dead · respawn in ${v.respawn.toFixed(1)}s`):v.protected?'landed · protected':'left the spawn · bubble popped';
 x.font='bold 12px system-ui';x.fillStyle='#eee';x.textAlign='left';x.textBaseline='alphabetic';x.fillText(`${VEHICLES[s.car.type].cause[0].toUpperCase()+VEHICLES[s.car.type].cause.slice(1)} · ${state}`,8,264);
 x.font='12px system-ui';x.fillStyle='#8d99a7';
  x.fillText(`Hit-stop ${settings.hitStopMs?settings.hitStopMs+'ms':'off'} · shake ${settings.screenShake?settings.shakeIntensity+'×':'off'} · respawn ${settings.respawnDelay}s · warning ${settings.fxRespawn?warn+'s':'off'} · drop ${settings.fxRespawn?settings.dropInTime+'s':'off'}`,
  8,279)}
// HUD: one card per player beside the arena at their spawn's side and height. Values are written to the
// DOM only when they change; the debug readouts refresh ten times a second.
const ICONS={skull:'<svg viewBox="0 0 24 24"><path d="M12 2a9 9 0 0 0-9 9c0 3 1.5 5.4 4 6.8V21h10v-3.2c2.5-1.4 4-3.8 4-6.8a9 9 0 0 0-9-9z" fill="currentColor"/><circle cx="8.5" cy="11" r="2.4" fill="var(--pc)"/><circle cx="15.5" cy="11" r="2.4" fill="var(--pc)"/><path d="M10 21v-3M14 21v-3" stroke="var(--pc)" stroke-width="1.6"/></svg>',
 shield:'<svg viewBox="0 0 24 24"><path d="M12 2l8 3v6c0 5-3.4 9.2-8 11-4.6-1.8-8-6-8-11V5z" fill="currentColor"/></svg>',
 shieldBroken:'<svg viewBox="0 0 24 24"><path d="M12 2l8 3v6c0 5-3.4 9.2-8 11-4.6-1.8-8-6-8-11V5z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><path d="M13 3l-3 6 4 3-3 5 1 4" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
 ghost:'<svg viewBox="0 0 24 24"><path d="M12 2a8 8 0 0 0-8 8v12l2.7-2.2L9.3 22 12 19.8 14.7 22l2.6-2.2L20 22V10a8 8 0 0 0-8-8z" fill="currentColor"/><circle cx="9" cy="10.5" r="1.8" fill="#fff"/><circle cx="15" cy="10.5" r="1.8" fill="#fff"/></svg>',
 ghostOff:'<svg viewBox="0 0 24 24"><path d="M12 2.5a7.5 7.5 0 0 0-7.5 7.5v11l2.5-2 2.5 2 2.5-2 2.5 2 2.5-2 2.5 2V10A7.5 7.5 0 0 0 12 2.5z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M3 3l18 18" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',
 star:'<svg viewBox="0 0 24 24"><path d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.7 7-6.3-3.8-6.3 3.8 1.7-7L2 9.2l7.1-.6z" fill="currentColor"/></svg>',
 drain:'<svg viewBox="0 0 24 24"><path d="M12 3v14M5 11l7 7 7-7" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
 hand:'<svg viewBox="0 0 24 24"><path d="M7 12V5.5a1.5 1.5 0 0 1 3 0V11V4a1.5 1.5 0 0 1 3 0v7V5a1.5 1.5 0 0 1 3 0v6.5V8a1.5 1.5 0 0 1 3 0v6c0 4.4-3.1 8-7.5 8S5 19 4 16l-1.5-3.6a1.4 1.4 0 0 1 2.5-1.3L7 14z" fill="currentColor"/></svg>',
 heart:'<svg viewBox="0 0 24 24"><path d="M12 21s-8-5.3-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.7-8 11-8 11z" fill="currentColor"/></svg>',
 tired:'<svg viewBox="0 0 24 24"><rect x="2" y="7" width="17" height="10" rx="2" fill="none" stroke="currentColor" stroke-width="2.2"/><rect x="20" y="10" width="2.5" height="4" rx="1" fill="currentColor"/><path d="M7 15l3-6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>'};
let hudEls=new Map(),hudLast={},debugNext=0;
// The crown badge (HUD cards, round tally, awards).
const CROWN_SVG='<svg viewBox="0 0 40 32" aria-hidden="true"><path d="M5 26 3 8l9 7 8-12 8 12 9-7-2 18z" fill="#ffcf3f" stroke="#2a1e33" stroke-width="2.6" stroke-linejoin="round"/><path d="M5 26h30v4H5z" fill="#e8a417" stroke="#2a1e33" stroke-width="2.6" stroke-linejoin="round"/><circle cx="20" cy="18" r="3" fill="#ff5c7c" stroke="#2a1e33" stroke-width="1.6"/><circle cx="3" cy="8" r="2.4" fill="#fff3b0"/><circle cx="20" cy="3" r="2.4" fill="#fff3b0"/><circle cx="37" cy="8" r="2.4" fill="#fff3b0"/></svg>';
function put(cache,key,value,apply){if(cache[key]===value)return;cache[key]=value;apply(value)}
function buildHUD(){for(let el of $$('.pcard'))el.remove();hudEls.clear();hudLast={};for(let p of players){if(p.npc)continue;let [tag,name]=p.name.split(' '),
 el=document.createElement('div');el.className='pcard';el.style.setProperty('--pc',p.color);el.innerHTML=`${portraitHTML(p.slot,'idle',p.sp,
 'sign')}<div class="head"><span class="ptag">${tag}</span><span class="pname">${name}</span>${pipsHTML(p.roundWins)}</div><i class="hcrown">${CROWN_SVG}</i>
  <div class="mid"><div class="score"><b>0.0</b><small>/ ${settings.zoneFillTime}</small></div><div class="status">
  </div><i class="pready"></i><i class="pump" title="Pumped"><svg viewBox="0 0 20 20">
  <path d="M10.4 2.2c.6 3.4 4.6 4.6 4.6 9.3a5 5 0 0 1-10 0c0-2.6 1.6-3.7 2-5.6 1 .8 1.3 1.9 1.6 3 1.6-1.6 2.2-4 1.8-6.7z" fill="#ff7a00" stroke="#8a3200" stroke-width="1.2" stroke-linejoin="round"/>
  <path d="M10 11.2c1 1.3 2.4 2 2.4 3.6a2.4 2.4 0 0 1-4.8 0c0-1.3.9-1.8 1.4-2.8.4.5.6.9.6 1.4.5-.7.6-1.4.4-2.2z" fill="#ffd23f"/></svg></i><div class="chg">
  </div></div><div class="stam" data-label="${p.ability==='phase'?'PHASE':'BLOCK'}"><i></i><b class="gring"></b></div><div class="hp"><b></b><i></i></div>
  <div class="bar"><i></i></div><pre class="dbg" hidden></pre><div class="ko">+KO</div><div class="parry">PARRY</div>`;
 $(SIDE_FOR_BASE[p.baseSlot]).append(el);hudEls.set(p.id,{card:el,score:el.querySelector('.score'),fill:el.querySelector('.score b'),
 status:el.querySelector('.status'),chg:el.querySelector('.chg'),stam:el.querySelector('.stam'),dbg:el.querySelector('.dbg'),hp:el.querySelector('.hp'),
 ko:el.querySelector('.ko'),parry:el.querySelector('.parry'),face:el.querySelector('.portrait'),last:{}})}$('#roundLabel').textContent=`ROUND ${round}`;
 $('#roundSub').textContent=`FIRST TO ${settings.roundWins}`;positionCards()}
// One status icon, only when it matters; filling shows as the card's glow instead. A stun outranks the ability states
// (Block and Broken, or Phase and Exhausted), which outrank the zone states. HELD sits above a stun, GRABBING below it,
// and TIRED marks a refused attack. LOW HP lives in the HP bar's label ("HP 4 · LOW!"), where the bar already turns red
// and pulses.
function cardStatus(p){if(!p.alive)return ICONS.skull+p.respawn.toFixed(1);if(p.heldBy)return ICONS.hand+'HELD';if(p.stunT>0)return ICONS.star+'STUNNED';
 if(p.holding)return ICONS.hand+'GRABBING';if(isPhasing(p))return ICONS.ghost+'PHASE';if(guardCooling(p.phaseState))return ICONS.ghostOff+'COOLDOWN';
 if(p.phaseState.lock>0)return ICONS.ghostOff+'EXHAUSTED';if(p.block.blocking)return ICONS.shield+'BLOCK';
 if(guardCooling(p.block))return ICONS.shieldBroken+'COOLDOWN';if(p.block.lock>0)return ICONS.shieldBroken+'BROKEN';if(p.tiredFx>0)return ICONS.tired+'TIRED';
 if(inZone(p)&&zoneCount>1)return 'CONTESTED';if(p.fillState==='drain')return ICONS.drain+'DRAIN';return ''}
// Push charges on the card: one pip per charge, filled when ready; the refilling pip fills up from the bottom.
function chargePipsHTML(p){let out='',max=settings.pushCharges,refill=p.charges<max?1-clamp(p.chargeRefill/settings.pushRecovery,0,1):0;for(let i=0;i<max;i++){let f=i<p.charges?1:i===p.charges?Math.round(refill*10)/10:0;out+=`<i style="--f:${f}"${f>=1?' class="on"':''}></i>`}return out}
function fmtClock(t){return `${Math.floor(t/60)}:${String(t%60).padStart(2,'0')}`}
function debugText(p){let s=p.stats,b=p.block,ph=p.phaseState,
 state=!p.alive?`DEAD ${p.respawn.toFixed(1)}s`:p.stunT>0?`STUNNED ${p.stunT.toFixed(2)}s`:isPhasing(p)?`PHASING ${(ph.meter*phaseRunTime()).toFixed(2)}s left`:isKnockedBack(p)?`KNOCKBACK ${Math.round(knockbackSpeed(p))}u/s`:p.protected?'PROTECTED':'free';
 let atk=p.atk?`${p.atk.kind} ${attackStage(p.atk)} ${p.atk.t.toFixed(2)}`:'-';
 return `${state}\nhp ${Math.round(p.hp)}/${settings.maxHealth} atk ${atk} flinch ${p.flinchT.toFixed(2)}${p.holding?` HOLDING ${p.holdT.toFixed(2)}`:''}${p.heldBy?` HELD mash ${p.mash}${p.counterT>0?' COUNTER':''}`:''}\nlight ${s.lightHits}/${s.lightAttacks} heavy ${s.heavyHits}/${s.heavyAttacks} grabs ${s.grabsLanded}/${s.grabAttempts} dmg ${Math.round(s.damageDealt)}/${Math.round(s.damageTaken)}\npush gap ${p.pushT.toFixed(2)}\ncharges ${p.charges}/${settings.pushCharges} refill ${p.chargeRefill.toFixed(2)}${p.chargeT!=null?` CHARGING ${Math.round(chargeStrength(p.chargeT)*100)}%`:''}\nfill ${p.fill.toFixed(2)} ${p.fillState}${inZone(p)?' IN':''}\npush ${s.pushesLanded}/${s.pushAttempts} evict ${s.evictions}\nkills ${s.trafficKillsCaused} drained ${s.timeDrained.toFixed(1)}s\nin zone ${s.timeInZone.toFixed(1)}s${p.ability==='phase'?`\nphase ${(ph.meter*100).toFixed(0)}%${ph.on?' ON':''} lock ${ph.lock.toFixed(2)} wait ${ph.wait.toFixed(2)}\nphases ${s.phaseEntries} ${s.timePhasing.toFixed(1)}s dry ${s.exhaustions}\npushes phased ${s.pushesPhased} cars ${s.carsPhased} end deaths ${s.phaseEndDeaths} saves ${s.phaseSaves} refused ${s.phaseDenied} cancels ${s.chargesCancelled}`:`\nblock ${(b.stamina*100).toFixed(0)}%${b.blocking?' ON':''} lock ${b.lock.toFixed(2)} wait ${b.wait.toFixed(2)}\nblocked ${s.pushesBlocked} broken ${s.blocksBroken} ${s.timeBlocking.toFixed(1)}s\nparry ${b.parryT>0?b.parryT.toFixed(2):'-'}${b.parryOnly?' ONLY':''} cd ${b.parryCd.toFixed(2)} parries ${s.parries}/${s.parryAttempts} whiffs ${s.parryWhiffs}\ncars ${s.carsBlocked} (truck ${s.trucksBlocked} sport ${s.sportCarsBlocked}) knocked ${s.knockbackCarBlocks} saved ${s.frogsSavedByShield} stamina ${Math.round(s.carStamina*100)}%`}\ninto phase ${s.pushesIntoPhase} parried ${s.timesParried} punishes ${s.parryPunishes} stunned ${s.timeStunned.toFixed(1)}s`}
function updateHUD(){let now=performance.now(),debug=settings.debugOverlay,debugDue=debug&&now>=debugNext;if(debugDue)debugNext=now+100;
 for(let p of players){let h=hudEls.get(p.id);if(!h)continue;let c=h.last,scoring=p.fillState==='fill',contested=inZone(p)&&zoneCount>1,draining=p.fillState==='drain';
  put(c,'fill',p.fill.toFixed(1),v=>h.fill.textContent=v);
  put(c,'milestone',Math.floor(p.fill/FILL_MILESTONE+1e-9),v=>{if(v>0&&scoring){h.score.classList.remove('bump');void h.score.offsetWidth;h.score.classList.add('bump')}});
  put(c,'cls',[p.alive?'':'dead',scoring?'scoring':'',contested?'contested':'',draining?'draining':'',p.alive&&p.stunT>0?'stunned':'',
   p.alive&&p.block.blocking?'blocking':'',p.alive&&p.block.lock>0?'broken':'',p.ability==='block'&&settings.fxParryReady?'cueparry':'',
   p.alive&&p.ability==='block'&&parryReady(p.block)?'parryready':'',isPhasing(p)?'phasing':'',p.alive&&p.phaseState.lock>0?'exhausted':'',p.heldBy?'held':'',
   p.holding?'grabbing':'',p.tiredFx>0?'tired':'',lowHp(p)?'lowhp':'',p.cardFx||'',p.koT>0?'kocredit':'',p.id===crownId?'crowned':'',tallW?'tall':'',
   p.alive&&p.pumpT>0?'pumped':''].join(' '),v=>h.card.className='pcard '+v);
  put(c,'pk',Math.round(clamp(p.pumpT/Math.max(.1,settings.tauntBuffTime),0,1)*50)/50,v=>h.card.style.setProperty('--pk',v));
  // The meter row shows the player's own ability: Block stamina, or the phase meter (also shown while phasing).
  let respawnBar=!p.alive&&settings.fxCardFeedback,ph=p.phaseState,phaser=p.ability==='phase',gs=phaser?ph:p.block,cooling=guardCooling(gs),
   meter=cooling?1-clamp(gs.cool/Math.max(.01,settings.guardCooldown),0,1):phaser?ph.meter:p.block.stamina,lock=phaser?ph.lock:p.block.lock;put(c,'stamResp',
   respawnBar,v=>h.stam.classList.toggle('respawn',v));put(c,'stamLocked',p.alive&&lock>0,v=>h.stam.classList.toggle('locked',v));put(c,'stamRing',
   guardCool()&&!respawnBar,v=>h.stam.classList.toggle('ring',v));put(c,'stamCool',p.alive&&cooling,v=>h.stam.classList.toggle('cooling',v));put(c,'stam',
   Math.round(clamp(respawnBar?p.respawn/settings.respawnDelay:meter,0,1)*100)/100,v=>h.stam.style.setProperty('--s',v));
  put(c,'status',cardStatus(p),v=>h.status.innerHTML=v);
  put(c,'chg',chargePipsHTML(p),v=>h.chg.innerHTML=v);
  put(c,'st',Math.round(clamp(p.stunT/settings.parryStunTime,0,1)*100)/100,v=>h.card.style.setProperty('--st',v));
  put(c,'koSeq',p.koSeq||0,v=>{h.ko.classList.remove('show');if(v){void h.ko.offsetWidth;h.ko.classList.add('show')}});
  put(c,'parrySeq',p.parrySeq||0,v=>{h.parry.classList.remove('show');if(v){void h.parry.offsetWidth;h.parry.classList.add('show')}});
  put(c,'face',p.alive?'idle':'ko',v=>h.face.dataset.mode=v);put(c,'dmg',dmgTier(p),v=>h.face.dataset.dmg=v);
  put(c,'h',Math.round(clamp(p.hp/settings.maxHealth,0,1)*200)/200,v=>h.hp.style.setProperty('--h',v));put(c,'hc',
   lowHp(p)?'#ff4f5e':p.hp/settings.maxHealth<.5?'#ffc23d':'#4fd17a',v=>h.hp.style.setProperty('--hc',v));put(c,'hpn',
   p.alive?Math.ceil(p.hp)+(lowHp(p)?' · LOW!':''):'0',v=>h.hp.dataset.hp=v);put(c,'hl',Math.round(clamp((p.hpLag??p.hp)/settings.maxHealth,0,1)*200)/200,
   v=>h.hp.style.setProperty('--hl',v));
  put(c,'p',Math.round(clamp(p.fill/settings.zoneFillTime,0,1)*200)/200,v=>h.card.style.setProperty('--p',v));
  put(c,'dbg',debug,v=>h.dbg.hidden=!v);if(debugDue)h.dbg.textContent=debugText(p)}
 // Without a time limit the clock counts the round's elapsed time up. With one it counts down, turning red and pulsing
 // for the last URGENT_TIME seconds, and reads OT in overtime.
 let limit=settings.roundTimeLimit,elapsed=phase==='countdown'?0:phaseTime,left=Math.max(0,limit-elapsed);
 put(hudLast,'clock',overtime?'OT':limit?fmtClock(Math.ceil(left-1e-9)):fmtClock(Math.floor(elapsed)),v=>$('#timer').textContent=v);
 if(EXP.statusStrip)stripUpdate();
 put(hudLast,'rush',phase==='play'?wavePhase():'',v=>$('#rushPip').className='rush-pip'+(v==='warn'?' warn':v==='rush'?' on':''));
 put(hudLast,'urgent',overtime||!!limit&&phase==='play'&&left<=URGENT_TIME,v=>$('#timer').classList.toggle('urgent',v));
 let owner=zoneOwner();
 put(hudLast,'zoneCls',zoneCount>1?'contested':owner?'owned':'',v=>$('#zoneBadge').className='zone-badge '+v);
 put(hudLast,'zoneLabel',zoneCount>1?'RECOUNT!':owner?`MAYOR ${owner.name.split(' ')[0]}`:'SEAT OPEN',v=>$('#zoneLabel').textContent=v);
 put(hudLast,'zoneColor',owner?owner.color:'#d9cfe0',v=>$('#zoneBadge').style.setProperty('--zc',v));
 put(hudLast,'zoneP',owner?Math.round(clamp(owner.fill/settings.zoneFillTime,0,1)*200)/200:0,v=>$('#zoneBadge').style.setProperty('--p',v));
 put(hudLast,'debug',debug,v=>{$('#debugGlobal').hidden=!v;document.body.classList.toggle('debug',v);positionCards()});
 if(debugDue){let soon=Infinity,lit=0;for(let lane of trafficLanes){let e=nextEmergence(lane);if(e>=0){soon=Math.min(soon,e);if(e<=settings.carTelegraphLead)lit++}}let king=players.find(p=>p.id===zoneKingId);
  $('#debugGlobal').textContent=`DEBUG · F3\nframe ${frameMs.toFixed(1)}ms  step 1/120s\n${phase} ${phaseTime.toFixed(1)}s${overtime?' OT':''}  restarts ${roundRestarts}\nzone ${zoneCount} inside  king ${king?king.name.split(' ')[0]:'-'}\ncars ${cars.length}  lanes lit ${lit}\nnext vehicle ${soon===Infinity?'-':soon.toFixed(2)+'s'}  warn ${settings.carTelegraphLead}s`}
   }
// Layout: the arena is the largest W:H rectangle that fits the window with a SIDE_GAP margin. On windows wider than
// GUTTER_ASPECT the layout keeps a gutter either side of the arena (17% of the width, GUTTER_MIN–GUTTER_MAX px),
// shrinking the arena if it must, and the player cards stand there as tall cards. Narrower windows keep horizontal
// cards in the plaza strips.
const SIDE_GAP=16,GUTTER_ASPECT=1.4,GUTTER_MIN=200,GUTTER_MAX=320,TALL_MAX=340,TALL_PAD=12;let arenaW=866,arenaH=680,arenaLeft=0,arenaTop=0,tallW=0;
