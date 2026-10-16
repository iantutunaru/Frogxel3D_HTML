// Imported patterns keep every valid vehicle; a pattern with none left, or not shaped like one, is dropped.
function validatePatterns(list){if(!Array.isArray(list))return null;let out=[],dropped=0;
 list.forEach((p,i)=>{if(!p||typeof p!=='object'||!Array.isArray(p.cars)){dropped++;return}let cars=[];
  for(let c of p.cars){let lane=c&&(LANE_NAMES.includes(c.lane)||c.lane==='any')?c.lane:null,type=c&&['car','truck','sport','any'].includes(c.type)?c.type:null;
   if(!lane||!type||lane!=='any'&&type!=='any'&&!laneAllows(LANE_NAMES.indexOf(lane),type))continue;cars.push({lane,type,
   beat:Number.isFinite(c.beat)?clamp(c.beat,0,20):0,side:c.side===1?1:0})}
  if(!cars.length){dropped++;return}out.push({id:typeof p.id==='string'&&p.id?p.id:`pattern${i+1}`,name:typeof p.name==='string'&&p.name?p.name.slice(0,40):`Pattern ${i+1}`,tier:clamp(Math.round(+p.tier)||2,1,3),on:p.on!==false,cars})});
 return{list:freezeDeep(out),dropped}}
const TIER_NAMES=['','Easy','Medium','Hard'];
function renderPatternList(){let el=$('#patternList');if(!el)return;let h=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
 el.innerHTML=settings.wavePatterns.map((p,i)=>`<label class="check"><input type="checkbox" data-pattern="${i}"${p.on?' checked':''}> ${h(p.name)} <small>· ${TIER_NAMES[p.tier]} · ${p.cars.length} vehicle${p.cars.length===1?'':'s'}</small></label>`).join('');
 for(let b of el.querySelectorAll('[data-pattern]'))b.onchange=()=>{let i=+b.dataset.pattern;settings.wavePatterns=settings.wavePatterns.map((q,j)=>j===i?{...q,on:b.checked}:q);updateSettingsUI()}}
// data-needs names a boolean setting, or one of these traffic-mode groups.
const TRAFFIC_NEEDS={charges:()=>pushCharged(),chargeSteps:()=>settings.pushChargeEnabled&&settings.pushChargeSteps,
 chargeSmooth:()=>settings.pushChargeEnabled&&!settings.pushChargeSteps,maxHold:()=>settings.pushChargeEnabled&&settings.pushMaxHold>0,
 critterHud:()=>critterHud(),guard14:()=>guardCue14(),cardsHud:()=>!critterHud(),guardCool:()=>guardCool(),guardNotCool:()=>!guardCool(),breakRefill:()=>settings.guardRecharge==='continuous',
 whiffCost:()=>whiffScoped()&&settings.mashParry,animation:()=>!pushCharged(),attackCosts:()=>attackCostsOn(),c3:()=>damageC3(),
 impact:()=>damageC3()&&settings.throwImpactDamage>0,r3d:()=>true,r3dOutline:()=>settings.outlines,shieldCars:()=>shieldsCars(),
 tapAttack:()=>settings.attackMode==='tap',rewards:()=>tauntRewardsOn(),autoQ:()=>settings.quality==='auto',waves:()=>wavesOn(),
 escalate:()=>settings.trafficMode==='waves',lanes:()=>!wavesOn(),classic:()=>classicTraffic(),x39cars:()=>!classicTraffic(),
 grabHold:()=>settings.grabMode==='current',grabSnap:()=>grabSnapOn(),grabNotSnap:()=>!grabSnapOn(),grabPlayers:()=>!grabNone(),
 grabCounter:()=>settings.grabMode==='current'||grabSnapOn()&&settings.snapCounter};
function needsOn(k){return TRAFFIC_NEEDS[k]?TRAFFIC_NEEDS[k]():!!settings[k]}
function bindSettings(){for(let el of $$('[data-setting]')){let k=el.dataset.setting;el.checked=!!settings[k];el.value=settings[k];el.oninput=()=>{settings[k]=el.type==='checkbox'?el.checked:+el.value;updateSettingsUI()}}updateSettingsUI()}
const FMT_SECONDS=['killCreditTime','healthRegenDelay','lightStartup','lightActive','lightRecovery','lightFlinch','heavyStartup','heavyActive','heavyRecovery',
 'heavyFlinch','grabStartup','grabMissRecovery','grabHoldTime','grabCounterWindow','grabImmunity','snapStartup','snapActive','snapWindup','snapImmunity'],
 FMT_PERCENT=['lightMoveScale','grabDragScale','throwSteerScale','blockLightCost','blockHeavyCost','staminaLightCost','staminaHeavyCost','staminaGrabCost'];
function fmtSetting(k,v){let f8=fmtX8(k,v);if(f8!=null)return f8;if(k==='hpTier1'||k==='hpTier2'||k==='hpTier3'||k==='hurtDarken')return `${v}%`;
 if(k==='hurtDroop')return `×${v}`;if(k==='nearMissRadius')return v?`${v}u`:'off';if(k==='tauntLevel')return ['Off','Cheeky','Rude'][v]??String(v);
 if(k==='tauntDuration'||k==='partHitFlinch')return `${v}s`;if(k==='partDamage'||k==='crownDamage')return `${v} hp`;
 if(k==='crownDurability')return `${v} hit${v===1?'':'s'}`;if(k==='partHitKnockback')return String(v);
 if(k==='blockBubbleMinScale')return `${Math.round(v*100)}%`;if(k==='guardIconScale')return `${v.toFixed(1)}×`;
 if(k==='critterScale'||k==='cameraZoom'||k==='comicScale'||k==='lowRenderScale')return `${v.toFixed(2)}×`;
 if(k==='outlineWidth'||k==='cameraMargin')return `${v}u`;if(k==='cameraPitch'||k==='cameraFov')return `${v}°`;if(k==='autoLatePct')return `${v}%`;
 if(k==='autoWindow')return `${v}s`;if(k==='carSpeed')return `${v}u/s`;if(k==='sportCarSpeed')return `${v}×`;if(k==='carDamage')return `${v} hp`;
 if(k==='carHitForce')return `${v} per hp`;if(['taxiSpeed','truckSpeed','sportSpeed'].includes(k))return `${v}u/s`;if(['taxiDamage','truckDamage',
 'sportDamage'].includes(k))return `${v} hp`;if(k==='carHitThrow')return `${v}u`;if(k==='carHitGrace'||k==='resumeDelay')return v?`${v}s`:'off';
 if(['firstRushDelay','rushDuration','lullDuration','rushWarnTime','waveCarGap','patternBeat','rushPatternGap'].includes(k))return `${v}s`;
 if(k==='lullTrickle')return v?`${v} per 10s`:'off';if(k==='escalateEvery')return `every ${v} rush${v===1?'':'es'}`;if(k==='sideEdges')return v?'Soft':'Wall';
 if(k==='oobDepth')return `${v}u`;if(k==='oobKillTime')return `${v}s`;if(k==='goreLevel')return ['Off','Cartoon','Full'][v]??String(v);
 if(k==='reactionRadius')return `${v}u`;if(['partLife','poolFade','footprintFade'].includes(k))return `${v}s`;if(k==='maxParts')return `${v} parts`;
 if(['musicVolume','masterVolume','sfxVolume','voiceVolume'].includes(k))return `${Math.round(v*100)}%`;
 if(k==='musicDuck')return v?`${Math.round(v*100)}%`:'off';if(k==='ragdollBounce')return `${Math.round(v*100)}%`;if(k==='groundFriction')return `${v}×`;
 if(['kickStrength','puntStrength','throwSpeed'].includes(k))return `${v}u/s`;if(FMT_SECONDS.includes(k))return `${v}s`;
 if(FMT_PERCENT.includes(k))return `${Math.round(v*100)}%`;if(['lightReach','heavyReach','heavyStep','grabReach'].includes(k))return `${v}u`;
 if(k==='lightArc'||k==='heavyArc')return `${v}°`;if(k==='heavyTurnRate')return v?`${v}°/s`:'locked';if(['lightKnockback',
 'heavyKnockback'].includes(k))return `${v}u/s`;if(['maxHealth','lightDamage','heavyDamage','throwDamage'].includes(k))return `${v} hp`;
 if(k==='slamDamage')return v?`${v} hp`:'off';if(k==='healthRegen')return v?`${v} hp/s`:'off';if(k==='grabBreakPresses')return `${v} press${v===1?'':'es'}`;
 if(k==='snapMashBreak')return v?`${v} press${v===1?'':'es'}`:'never';if(k==='snapMashCut')return v?`−${Math.round(v*100)}% each`:'off';if(k==='inputBufferTime'||k==='startHoldTime')return v?`${v}s`:'off';
 if(k==='parryWhiffCost')return `${Math.round(v*100)}%`;
 if(k==='phaseMinEnter')return v?`${Math.round(v*100)}%`:'off';if(k==='carThreatLead')return `${v}s`;
 if(k==='pushChargeMin'||k==='pushChargeMoveScale')return `${Math.round(v*100)}%`;if(k==='pushChargeCurve')return `k ${v}`;
 if(k==='pushMinGap'||k==='pushChargeTime')return `${v}s`;if(k==='roundTimeLimit')return v?fmtClock(v):'off';
 if(k==='parryStaminaDrain')return `${Math.round(v*100)}%`;if(k==='carSpawnJitter')return `±${v}s`;if(k==='truckChance')return `${v}%`;
 if(k==='medianWidth')return v?`${v}u`:'none';if(k==='zoneDrainRate')return `${v}s/s`;if(k==='hitStopMs')return v?`${v}ms`:'off';
 if(k==='knockbackSteerRate')return `${v}°/s`;if(k==='worldZoom'||k==='playerSize')return `${v.toFixed(2)}×`;
 if(k==='blockPadButton'||k==='phasePadButton')return v?'trigger':'bumper';if(k==='phaseMoveScale')return v?`${Math.round(v*100)}%`:'rooted';
 if(k==='phaseWarnTime')return v?`${v}s`:'off';if(['sportSpawnMultiplier','blockSlideFriction','blockMotionScale','blockBubbleRadius','particleAmount',
 'shakeIntensity','rumbleIntensity'].includes(k))return `${v}×`;if(k==='blockStartCost'||k==='blockHitCost')return `${Math.round(v*100)}%`;if(['parryWindow',
 'parryCooldown','parryStunTime','zoneFillTime','respawnDelay','pushRecovery','pushLungeDuration','carSpawnInterval','carTelegraphLead','respawnWarnTime',
 'dropInTime'].includes(k))return `${v}s`;if(['pushLungeDistance','zoneRadius'].includes(k))return `${v}u`;
 if(['knockbackStopSpeed'].includes(k))return `${v}u/s`;if(k==='pushMomentumScale')return `${v}×`;return String(v)}
// Settings readouts.
function fmtX8(k,v){let pc=x=>`${Math.round(x*100)}%`;if(['guardDuration','guardRegenTime','guardRegenDelay'].includes(k))return `${v}s`;
 if(k==='guardBreakTime'||k==='guardCooldown')return v?`${v}s`:'none';
 if(k==='phaseDrainScale')return `${v.toFixed(2)}× · ${(settings.guardDuration/v).toFixed(2)}s`;
 if(k==='throwForce')return `${v} · ≈${Math.round(pushDistanceFor(v))}u`;if(k==='throwImpactDamage')return v?`${v} hp`:'off';
 if(k==='blockMoveScale')return v?pc(v):'planted';if(k==='blockCarCost')return v?`${pc(v)} (truck ${pc(Math.min(2*v,2))})`:'free';
 if(k==='heavyHoldTime')return `${v}s`;if(k==='pushCooldown')return v?`${v}s · ≤${(1/Math.max(v,settings.pushMinGap,.01)).toFixed(1)}/s`:'off (X39.10)';
 if(k==='grabDashScale')return v?`${pc(v)} · ${Math.round(settings.pushLungeDistance*v)}u`:'off: Push throws';
 if(k==='tauntMoveSlow')return v>=1?'rooted':v?`−${pc(v)}`:'none';if(k==='tauntStamina')return v?`+${pc(v)}`:'off';
  if(k==='tauntDamageBuff')return v?`+${pc(v)}`:'off';if(k==='tauntDefenceBuff')return v?`−${pc(v)}`:'off';if(k==='tauntBuffTime')return `${v}s`;
  if(k==='tauntRewardCooldown')return v?`${v}s`:'none';return null}
const QUALITY_DESC={auto:'Starts every match on High and drops to Low for the rest of that match if too many frames miss the display\'s refresh in two windows in a row.',
 high:'Full detail at up to 2× pixel density, drawn as X39.02. In 3D the view is capped at about 2560×1440 pixels, with a 2048 shadow map.',
 low:'1× pixel density (capped at 1080p), no bubble glow, half the particles, gore and remains. In 3D the view renders at the Low render scale, the town keeps its shadows from a 1024 map drawn once, and critters, cars and remains get blob shadows.'}
 ;
function updateSettingsUI(){for(let el of $$('[data-exp]'))el.hidden=!EXP[el.dataset.exp];for(let el of $$('[data-exp-off]'))el.hidden=!!EXP[el.dataset.expOff];renderPatternList();renderObjectiveText();$('#guardModeDesc').textContent=GUARD_DESC[settings.guardRecharge];
 $('#hudStyleDesc').textContent=HUD_DESC[settings.hudStyle];$('#hpCueDesc').textContent=HP_CUE_DESC[settings.hpCue];
 $('#guardCueDesc').textContent=GUARD_CUE_DESC[settings.guardCue];$('#pushLimitDesc').textContent=PUSH_LIMIT_DESC[settings.pushLimit];
 $('#whiffScopeDesc').textContent=WHIFF_SCOPE_DESC[settings.parryWhiffScope];document.body.classList.toggle('hud-critter',critterHud());
 $('#drainRule').textContent=`Timers pause · outside, they ${settings.zoneDrainRate>0?'drain':'hold'}`;
 $('#blockHint').textContent=(shieldsCars()?'Walk with it · cars smash on it · tap on impact to parry':'Tap on impact to parry')+(guardCue14()?' · cracked: one push breaks it':'')+(mashOn()&&settings.attackOutOfBlock?' · attack to drop it':'');
 $('#phaseHint').textContent=(shieldsCars()&&settings.blockCarCost>0?'Pass through critters & cars (cars cost stamina)':'Pass through critters & cars')+(guardCue14()?' · grey: not yet':'')+(mashOn()&&settings.attackOutOfPhase?' · attack to turn solid':'');
 $('#fightRule').textContent=fightRuleText();renderOptLine();for(let el of $$('[data-setting]')){let k=el.dataset.setting;
 if(el.type==='checkbox')el.checked=settings[k];else el.value=settings[k];let o=el.parentElement.querySelector('output');if(o)o.textContent=fmtSetting(k,
 settings[k])}for(let b of $$('[data-seg] button'))b.classList.toggle('on',String(settings[b.parentElement.dataset.seg])===b.dataset.v);
 for(let el of $$('[data-terrain]'))el.hidden=!terrainActive(el.dataset.terrain);for(let el of $$('[data-needs]'))el.classList.toggle('off',
 !needsOn(el.dataset.needs));$('#trafficModeDesc').textContent=TRAFFIC_INFO[settings.trafficMode].desc;
 $('#grabModeDesc').textContent=GRAB_MODE_DESC[settings.grabMode];placeLayout();drawPreviews();drawZonePreview();drawSteerPreview();drawScalePreview();
 drawRoadPreview();drawObstaclePreview();drawObstacleClassPreview();applyQuality();syncRenderMode();
 $('#qualityDesc').textContent=QUALITY_DESC[settings.quality];renderTauntPreview();if(EXP.settingsRework)sxAfterUI()}
// The lines each D-pad taunt can say at the current level, grawlix in colour.
function tauntLineHTML(s){return [...s].map(c=>TAUNT_GRAWLIX.test(c)?`<i>${c}</i>`:c.replace(/[&<>]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;'})[m])).join('')}
function renderTauntPreview(){let el=$('#tauntPreview');if(!el)return;let lvl=settings.tauntLevel;if(!lvl){
 el.innerHTML='<p class="muted">Taunts are off: the D-pad and Taunt keys do nothing.</p>';return}let L=TAUNT_LINES[lvl>=2?2:1],dirs={swear:'▲ Swear',
 finger:lvl>=2?'▼ Finger':'▼ Thumbs-down',butt:'◀ Bum',beckon:lvl>=2?'▶ Come at me':'▶ Raspberry'};
 el.innerHTML=Object.entries(dirs).map(([k,
  label])=>`<div class="tpv-row"><b>${label}</b><div>${L[k].map(s=>`<span class="tpv-bub">${tauntLineHTML(s)}</span>`).join('')}</div></div>`).join('')+`<p class="muted" style="font-size:12px">${lvl>=2?'Every line plays under a TV bleep.':'No swears, no mosaic.'}</p>`}
// The zone sits on the avenue's centre line, over the median; the preview counts the lanes it reaches on each side.
function drawZonePreview(){
 let x=$('#zonePreview').getContext('2d'),R=settings.zoneRadius,reached=BASE_LANES.filter(o=>o-LANE_WIDTH/2+MEDIAN_HALF<R).length,full=BASE_LANES.filter(o=>o+LANE_WIDTH/2+MEDIAN_HALF<=R).length;
 x.clearRect(0,0,500,180);x.fillStyle='#171a1f';x.fillRect(0,0,500,180);
 x.save();miniMapFrame(x);drawMiniMap(x);x.restore();
 x.font='bold 13px system-ui';x.fillStyle='#eee';x.fillText(`Zone radius ${R}u at the arena centre`,192,34);
 x.font='12px system-ui';x.fillStyle='#8d99a7';
 [`Reaches ${reached} of 3 lanes each way (${full} fully)`,
  MEDIAN_HALF?(2*MEDIAN_HALF>=2*R?`Mayor's podium ${2*MEDIAN_HALF}u wide holds the whole zone · no cars`:`Mayor's podium ${2*MEDIAN_HALF}u across the zone's middle · no cars on it`):'Inner lanes through the zone are sport lanes',
  `Alone inside: your timer fills · first to ${settings.zoneFillTime}s wins`,'Two or more inside: their timers pause',
  `Outside or dead: lose ${settings.zoneDrainRate}s of fill per second`].forEach((s,i)=>x.fillText(s,192,58+i*20))
}
// Guard meter (C1, C2): Block stamina and the Phase meter share one set of values. Block stamina runs from 1
// (full) to 0. Holding block drains it over guardDuration; each push absorbed costs blockHitCost. Reaching 0 breaks the
// block and needs a fresh press. guardRecharge picks the refill:
//  continuous (C1): refills over guardRegenTime whenever it isn't held, with no delay; a break is a guardBreakTime
//   lockout. Raising is free; a missed parry costs parryWhiffCost unless parryWhiffScope is 'x39.08'.
//  cooldown (C2): as continuous, but releasing after a hold longer than the parry window (a tap inside it doesn't count)
//   locks the guard for guardCooldown, after which it is full. A break starts the same cooldown instead of a lockout.
//  x39.08: each raise costs blockStartCost, refilling waits guardRegenDelay after a release, a missed tap costs
//   parryWhiffCost, a break locks out for guardBreakTime, and attacks spend the meter (sharedStamina).
// The game and the settings preview both step this state.
const GUARD_MODES=['continuous','cooldown','x39.08'],GUARD_INFO={continuous:'Continuous',cooldown:'Cooldown','x39.08':'X39.08'};
const GUARD_DESC={continuous:'C1: only defence spends the meter (holding, pushes and strikes absorbed, cars). Attacks, grabs and raising are free; a missed parry costs stamina unless the missed-tap cost is set to X39.08 only. It refills whenever it isn\'t held, with no pause.',
 cooldown:'C2: as Continuous, but letting go after a real hold (longer than the parry window) locks the guard for the cooldown, then it is full. A parry tap starts no cooldown. Running dry breaks it and starts the same cooldown.',
 "x39.08":'X39.08: attacks spend the meter (Shared stamina), each raise and missed tap costs stamina, refilling waits a delay after release, and running dry locks it out.'}
 ;
const GUARD_TAP_SLACK=.02,GUARD_IMPORT=[['blockDuration','guardDuration'],['blockRegenTime','guardRegenTime'],['blockRegenDelay','guardRegenDelay'],['blockBreakTime','guardBreakTime']];
