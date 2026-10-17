 // World zoom: the frog keeps a fixed on-screen size while the world grows around it. Internally the world keeps its
 // units (lanes, cars, speeds and distances are unchanged) and the frog's body shrinks to 1/ZOOM, while the arena shows
 // only the middle 1/ZOOM of the 2200×1800 base world and is drawn ZOOM× larger. applyZoom sets these per layout.
 const BASE_W=2200,BASE_H=1800,BASE_PLAYER_R=17;let ZOOM=1,W=BASE_W,H=BASE_H,PLAYER_R=BASE_PLAYER_R;
 const TAU=Math.PI*2,KNOCKBACK_FRICTION=8,PLAYER_VISUAL_SCALE=1.2,COLLISION_EPS=.01,WALL_SLIDE_EPS=.01,GROUND_EDGE=20;
const colors=['#49a9ff','#ff5c6c','#62da79','#b57bff'];
const names=['P1 Azure','P2 Ember','P3 Moss','P4 Violet'];
// Key bindings: two keyboard schemes, every action rebindable on the Key Bindings page. keyBinds holds the codes;
// applyBinds rebuilds keysets (the shape every reader uses: move, push, ability, light, heavy, grab, keys, glyphs, label)
// from it. Bindings travel in the settings JSON as keyBindings and reset with the defaults and on every reload.
const KEY_ACTIONS=['up','down','left','right','push','ability','light','heavy','grab','taunt'];
const DEFAULT_BINDS=Object.freeze([Object.freeze({up:'KeyW',down:'KeyS',left:'KeyA',right:'KeyD',push:'KeyF',ability:'KeyH',light:'KeyG',heavy:'KeyT',
 grab:'KeyR',taunt:'KeyY'}),Object.freeze({up:'ArrowUp',down:'ArrowDown',left:'ArrowLeft',right:'ArrowRight',push:'Slash',ability:'Comma',light:'Period',
 heavy:'Semicolon',grab:'KeyL',taunt:'KeyK'})]);
// Menu and system keys never bind: Esc, Enter, Tab, F2, F3, the F7–F9 log markers, the music volume keys and the OS
// keys.
const RESERVED_KEYS=new Set(['Escape','Enter','NumpadEnter','Tab','F2','F3','F7','F8','F9','Minus','Equal','NumpadSubtract','NumpadAdd','MetaLeft','MetaRight','ContextMenu']);
const KEY_GLYPH={Slash:'/',Comma:',',Period:'.',Semicolon:';',Quote:"'",BracketLeft:'[',BracketRight:']',Backslash:'\\',IntlBackslash:'\\',Backquote:'`',
 ArrowUp:'↑',ArrowDown:'↓',ArrowLeft:'←',ArrowRight:'→',Space:'Space',Backspace:'Backspace',ShiftLeft:'L-Shift',ShiftRight:'R-Shift',ControlLeft:'L-Ctrl',
 ControlRight:'R-Ctrl',AltLeft:'L-Alt',AltRight:'R-Alt',CapsLock:'Caps',Delete:'Del',Insert:'Ins',PageUp:'PgUp',PageDown:'PgDn',NumpadDecimal:'Num .',
 NumpadMultiply:'Num *',NumpadDivide:'Num /'};
function keyGlyph(code){return KEY_GLYPH[code]??code.replace(/^Key|^Digit/,'').replace(/^Numpad(\d)$/,'Num $1')}
let keyBinds=DEFAULT_BINDS.map(b=>({...b}));
const keysets=[{},{}];
function moveName(b){let g=[b.up,b.left,b.down,b.right];if(g.join()==='KeyW,KeyA,KeyS,KeyD')return 'WASD';if(g.join()==='ArrowUp,ArrowLeft,ArrowDown,ArrowRight')return 'Arrows';return g.map(keyGlyph).join('')}
function applyBinds(){keysets.forEach((k,i)=>{let b=keyBinds[i],G=c=>keyGlyph(c);Object.assign(k,{label:`Keyboard ${i+1} · ${moveName(b)}`,
 short:`Keyboard ${i+1}`,keys:[b.up,b.down,b.left,b.right],move:{up:b.up,down:b.down,left:b.left,right:b.right},push:b.push,ability:b.ability,light:b.light,
 heavy:b.heavy,grab:b.grab,taunt:b.taunt,glyphs:{move:[G(b.up),G(b.left),G(b.down),G(b.right)],push:[G(b.push)],ability:[G(b.ability)],fight:[G(b.light),
 G(b.heavy),G(b.grab)],light:[G(b.light)],grab:[G(b.grab)],taunt:[G(b.taunt)]}})})}
applyBinds();
// Which scheme and action a key is bound to, or null.
function boundTo(code){for(let i=0;i<2;i++)for(let a of KEY_ACTIONS)if(keyBinds[i][a]===code)return{set:i,action:a};return null}
function bindingsJSON(){return{keyboard1:{...keyBinds[0]},keyboard2:{...keyBinds[1]}}}
// Imported bindings: either scheme may be missing (kept as is); a bad code, a reserved key or a key bound twice refuses
// the whole set.
function validateBinds(o){if(!o||typeof o!=='object'||Array.isArray(o))return{ok:false,why:'keyBindings is not an object'};let next=keyBinds.map(b=>({...b}));
 for(let i=0;i<2;i++){let src=o[`keyboard${i+1}`];if(src==null)continue;if(typeof src!=='object')return{ok:false,why:`keyboard${i+1} is not an object`};
  for(let a of KEY_ACTIONS){let v=src[a];if(v===undefined)continue;if(typeof v!=='string'||!v)return{ok:false,why:`keyboard${i+1}.${a} is not a key code`};
  if(RESERVED_KEYS.has(v))return{ok:false,why:`${v} is reserved`};next[i][a]=v}}
 let seen=new Set();for(let b of next)for(let a of KEY_ACTIONS){if(seen.has(b[a]))return{ok:false,why:`${b[a]} is bound twice`};seen.add(b[a])}return{ok:true,binds:next}}
// Standard gamepad mapping: A is button 0, B is 1, RB (right bumper) is 5, RT (right trigger, analogue) is 7, and the
// D-pad's left and right are 14 and 15. Each player's ability is held on RB or RT (blockPadButton / phasePadButton: 0 RB,
// 1 RT). On RT it counts as held from PAD_TRIGGER_ON of its travel until it drops below PAD_TRIGGER_OFF, so a trigger
// resting near the threshold never chatters.
// In play: X is Light (2), Y is Heavy (3), and B (1) or LB (4) is Grab. Push (A) throws while holding someone.
const PAD_X=2,PAD_Y=3,PAD_B=1,PAD_L1=4;
const PAD_GLYPHS={move:['L-Stick'],push:['A'],fight:['X','Y','B']},PAD_R1=5,PAD_R2=7,PAD_UP=12,PAD_DOWN=13,PAD_LEFT=14,PAD_RIGHT=15,PAD_TRIGGER_ON=.5,PAD_TRIGGER_OFF=.4;
// Ability loadouts: each player holds one, picked on the join card. Block is Block & Parry, Phase is Hold Phase.
const ABILITIES={block:{label:'Block',setting:'blockPadButton'},phase:{label:'Phase',setting:'phasePadButton'}};
// C6 attack buttons: tap (Light and Heavy on the Light input, pad X: a tap is Light, a hold past heavyHoldTime is
// Heavy), heavy (the Light input always swings Heavy; there is no Light) or split (Light and Heavy on their own
// buttons). Outside split the Heavy key and pad Y do nothing in a match. C5 shield vs cars: destroy or none.
const ATTACK_MODES=['tap','heavy','split'],SHIELD_CAR_MODES=['destroy','none'],ATTACK_INFO={tap:'Tap/Hold',heavy:'Heavy only',split:'Split'};
function shieldsCars(){return settings.blockVsCars==='destroy'}
function tauntRewardsOn(){return settings.tauntStamina>0||settings.tauntDamageBuff>0||settings.tauntDefenceBuff>0}
// C8: hudStyle critter puts every state on the critters and in the arena (no cards); cards keeps the player cards.
// indicatorVisibility always keeps the guard arc up. pushLimit animation drops Push charges: a push waits only for the
// last lunge and pushMinGap; charges keeps them.
// Anti-spam: under Animation a push also waits pushCooldown from firing (0 turns it off). parryWhiffScope all charges
// parryWhiffCost for a missed tap in every guard mode; x39.08 charges it only in the 'x39.08' guard mode.
const HUD_STYLES=['critter','cards'],HUD_INFO={critter:'On-critter',cards:'X39.09 cards'},INDICATOR_MODES=['contextual','always'],HP_CUES=['body','ring','bar'],
 HP_CUE_INFO={body:'Body only',ring:'Floor HP ring',bar:'Health bar'},PUSH_LIMITS=['animation','charges'],PUSH_LIMIT_INFO={animation:'Animation',
 charges:'Charges'};
// How the On-critter HUD shows health besides the body (hpCue).
// How the On-critter HUD shows the guard (guardCue). 'x39.13' uses the floor guard arc, ready flash and parry chime.
const GUARD_CUES=['x39.14','x39.13'],GUARD_CUE_INFO={'x39.14':'X39.14 icon','x39.13':'X39.13 arc'},GUARD_CUE_DESC={
 'x39.14':"An icon over the head shows the meter while it isn't full: a shield (Block) or a ghost (Phase), grey while it can't be used, white while it can, cracked while a Block couldn't take a push. Broken critters look dazed under pale stars; Exhausted ones go pale, sweat and leak wisps. Ready pops gold with a chime once a lockout is over (Block: once the crack heals); Full sparkles with a soft tick.",
 'x39.13':"X39.13's guard: the floor arc round the feet, its gold flash and chime when a lockout ends, and Block's parry-ready chime. No icon or Broken/Exhausted looks."}
 ;
const HP_CUE_DESC={body:'C8 as X39.10 had it: the body alone shows health (darkening, droop and the injury tiers), with a red ring pulsing round the feet in the danger zone.',
 ring:"A ring round the critter's floor disc, outside the guard arc, only once hurt: what's left in the slot colour, draining clockwise from the side nearest the camera, each hit's bite flashing white, red and pulsing in the danger zone.",
 bar:"X39.09's health bar under the critter, only once hurt: green, yellow below half, red in the danger zone."};
const HUD_DESC={critter:"C8: no cards. HP shows on the critter's body (darkening, droop and injury tiers) and by the HP cue, the guard by the Guard cue (an icon over the head, or X39.13's floor arc), and a megaphone pops when a taunt reward is ready again. Each player's campaign billboard shows their vote % and a lamp per round needed, lit in their colour for each round won; the town hall's clock keeps time, and the crossing lights' red figure warns of rushes.",
 cards:'X39.09: the player cards, the clock block and the health bar under the critter.'},
 PUSH_LIMIT_DESC={animation:'X39.10: no charges. A new Push/Dash starts once the last lunge ends and the cooldown (X39.11) and minimum gap have passed. A release during the cooldown fires as soon as it ends.',charges:'X39.09: each Push/Dash spends a charge; charges refill one at a time.'};
function critterHud(){return settings.hudStyle==='critter'}
function pushCharged(){return settings.pushLimit==='charges'}
// The wait after firing before the next push: Charges uses pushMinGap alone; Animation adds pushCooldown.
function pushGap(){return pushCharged()?settings.pushMinGap:Math.max(settings.pushMinGap,settings.pushCooldown)}
const WHIFF_SCOPES=['all','x39.08'],WHIFF_SCOPE_DESC={
 all:'X39.11: a missed parry tap costs stamina in every guard mode, so mashing Block empties the guard by about the 5th or 6th tap. Raising stays free outside X39.08.',
 "x39.08":'X39.10: a missed tap costs stamina only in X39.08 guard mode; in Continuous and Cooldown mashing is free apart from the hold drain.'};
function grabRuleText(){let g=settings.grabGuardOnly?' a guarding, Broken or stunned critter':'';
 return grabSnapOn()?`grab${g} to throw them at once: aim with the stick${settings.snapCounter?' · grabbed? Grab at once to counter':''}${mashOn()&&settings.snapMashBreak>0?' · grabbed? mash to break free':''}`:grabNone()?'no grabbing critters':`grab${g}, again to throw${settings.grabDashScale>0?' · Push/Dash with them':''} · mash to break free`}
function fightRuleText(){let m=settings.attackMode,atk=m==='tap'?'Tap to slap · hold to bonk':m==='heavy'?'Bonk':'Light · heavy';return `${atk} · ${grabRuleText()} · grab a body part and throw it: it hurts and breaks · the crown takes 3 hits`}
function optLineHTML(){return `Shield vs cars: <b>${shieldsCars()?'Destroy':'None'}</b> · Attack: <b>${ATTACK_INFO[settings.attackMode]}</b> · Taunts: <b>${settings.tauntLevel<=0?'Off':tauntRewardsOn()?'Pumped':'No reward'}</b> · Guard: <b>${GUARD_INFO[settings.guardRecharge]}</b> · Bowling: <b>${settings.throwBowling?'On':'Off'}</b> · Damage: <b>${damageC3()?'C3':'X39.08'}</b> · Podium: <b>${settings.medianWidth>0?'On':'Off'}</b> · HUD: <b>${HUD_INFO[settings.hudStyle]}</b> · Push/Dash: <b>${PUSH_LIMIT_INFO[settings.pushLimit]}${pushCharged()?'':settings.pushCooldown>0?` · ${settings.pushCooldown}s`:' · no cooldown'}</b> · Missed parry: <b>${settings.mashParry&&whiffCost()>0?`−${Math.round(whiffCost()*100)}%`:'free'}</b>`}
function renderOptLine(){let el=$('#optLine');if(el)el.innerHTML=optLineHTML()}
function padAbilityButton(ability){return settings[ABILITIES[ability].setting]?PAD_R2:PAD_R1}
function abilityGlyph(j){return j.type==='pad'?[padAbilityButton(j.ability)===PAD_R2?'RT':'RB']:keysets[j.keyset].glyphs.ability}
// Spawn index (top-left, top-right, bottom-right, bottom-left) to the HUD layer that holds that player's card.
const SIDE_FOR_BASE=['#sideL','#sideR','#sideR','#sideL'];
 // Build stamp: shown in the title, the join pill and the HUD tag, and written into settings and results JSON.
// Wave patterns. Each vehicle names its lane (inner: sport only; middle: taxis; outer, the slow lane: taxis and trucks;
// or any), its side (0: the carriageway drawn for the pattern, 1: the other one), its type (car is a taxi; truck, sport
// or any) and its beat (patternBeat units after the pattern starts). Vehicles sharing a lane queue waveCarGap apart,
// tail to nose. Tier 1 is easy, 2 medium, 3 hard. Edited through the settings JSON (wavePatterns).
function freezeDeep(o){for(let v of Object.values(o))if(v&&typeof v==='object')freezeDeep(v);return Object.freeze(o)}
const WV=(lane,type,beat=0,side=0)=>({lane,type,beat,side});
// Traffic modes. One shared trafficMode picks how the road fills: classic (steady lanes, lane speeds, weight × speed
// damage and the 45° throw), steady (steady lanes with per-type cars, stagger and grace), waves (escalating rushes) or
// random (the same wave cycle, every pattern drawn evenly from all enabled ones).
const TRAFFIC_MODES=['classic','steady','waves','random'];
const TRAFFIC_INFO={classic:{label:'Classic',desc:'I39 traffic: fast lanes, trucks anywhere, big throws'},steady:{label:'Steady',desc:'Steady lanes, X39 cars and stagger'},waves:{label:'Waves',desc:'Rushes and lulls that get harder'},random:{label:'Random',desc:'Rushes and lulls, any pattern'}};
// Grab modes. One shared grabMode picks what Grab does to a player: current (the grapple: hold, drag, mash out, Grab
// again to throw), snap (a grab that connects winds up for snapWindup, aimed with the stick, then throws by itself;
// both are untouchable meanwhile) or none (Grab only picks up and throws parts and the crown).
const GRAB_MODES=['snap','current','none'];
const GRAB_INFO={current:{label:'Current',desc:'X39.14 grapple: hold, drag, mash out, Grab again to throw'},snap:{label:'Snap',desc:'Grab throws at once: aim with the stick'},none:{label:'None',desc:'No grabbing critters: Grab picks up parts and the crown'}};
function grabSnapOn(){return settings.grabMode==='snap'}
function grabNone(){return settings.grabMode==='none'}
function grabLabel(){return GRAB_INFO[settings.grabMode].label}
const GRAB_MODE_DESC={snap:'X39.15 Snap: a slower start-up that a hit can stop, then a grab that connects (GRAB!) freezes both critters for the wind-up while the grabber aims with the stick (default: their facing), then throws by itself. Neither can be hit meanwhile; cars still hit. No hold, drag, mash or grab dash. The grab stays live briefly after start-up, two grabs on each other clash, and the thrown critter is immune to grabs for a while after landing.',
 current:'X39.14 unchanged: grab, hold and drag for up to the hold time, Grab again to throw, Push to grab dash; the victim mashes out or counters, and any hit on either frees them.',
 none:'X39.15 None: Grab never seizes a critter. It still picks up and throws parts and the crown, with no miss recovery.'};
function classicTraffic(){return settings.trafficMode==='classic'}
function wavesOn(){return settings.trafficMode==='waves'||settings.trafficMode==='random'}
function trafficLabel(){return TRAFFIC_INFO[settings.trafficMode].label}
const WAVE_PATTERNS=freezeDeep([
 {id:'single',name:'Single',tier:1,on:true,cars:[WV('any','any')]},
 {id:'truck',name:'Slow truck',tier:1,on:true,cars:[WV('outer','truck')]},
 {id:'train2',name:'2-taxi Train',tier:1,on:true,cars:[WV('middle','car'),WV('middle','car')]},
 {id:'train3',name:'3-taxi Train',tier:2,on:true,cars:[WV('middle','car'),WV('middle','car'),WV('middle','car')]},
 {id:'sweep',name:'Sweep',tier:2,on:true,cars:[WV('outer','car',0),WV('middle','car',1),WV('inner','sport',2)]},
 {id:'sprinter',name:'Sprinter',tier:2,on:true,cars:[WV('inner','sport')]},
 {id:'overtake',name:'Overtake',tier:2,on:true,cars:[WV('outer','truck',0),WV('middle','car',2),WV('middle','car',2)]},
 {id:'wall',name:'Wall',tier:3,on:true,cars:[WV('outer','car'),WV('middle','car'),WV('inner','sport')]},
 {id:'gate',name:'Gate',tier:3,on:true,cars:[WV('outer','car',0),WV('inner','sport',0),WV('outer','car',3),WV('inner','sport',3)]},
 {id:'crossfire',name:'Crossfire',tier:3,on:true,cars:[WV('middle','car',0,0),WV('middle','car',0,1),WV('inner','sport',1,0),WV('inner','sport',1,1)]},
 {id:'convoy',name:'Convoy',tier:3,on:true,cars:[WV('outer','truck'),WV('middle','car'),WV('middle','car')]},
 {id:'roadblock',name:'Rolling roadblock',tier:3,on:true,cars:[WV('outer','truck',0,0),WV('outer','truck',0,1),WV('middle','car',1,0),WV('middle','car',1,1)]}]);
 const BUILD=Object.freeze({id:'I42',build:'42',version:'0.31.0',name:'42: Integration'});
 // kungfu-combat: DUEL marks the 1v1 duel that replaces King of the Hill on this branch (src/js/duel.js); DUEL_MAX
 // fighters at most.
 const DUEL=true,DUEL_MAX=2;
 // The duel's tuning (Settings › Duel; src/js/duel.js). Distances and speeds are in R, the critter's
 // drawn body radius at Critter size 1 (duelU), so they follow the world zoom and player size. Cadence × steps faster
 // with shorter strides; the arena is a square duelArenaSize R across; duelDummy lets one player start against the
 // dev-only sparring dummy.
 const DUEL_DEFAULTS={duelWalkSpeed:6,duelRunSpeed:14,duelCrouchSpeed:3,duelAccelTime:.2,duelStopTime:.1,duelRunDelay:.4,duelRunTilt:.9,
  duelJumpHeight:1.2,duelJumpTime:.6,duelAirSteer:.25,duelLandTime:.1,duelCrouchDown:.15,duelCrouchUp:.2,duelSneakSink:1,duelRollTime:.55,duelRollDist:6,
  duelCadence:1,duelStepLift:3,duelCamPitch:38,duelCamMargin:3,duelCamClose:.25,duelCamEase:.3,duelArenaSize:32,duelDummy:true,
  // S2 striking (src/js/duel-strike.js): per move (Jab, Hook, Kick) its damage, startup speed, lunge (R) and knockback (R);
  // per zone (Head, Torso, Legs) a damage ×, hit-stun (s) and hit-stop (ms); the string's chain point (frames after the
  // active frames); the KO's hit-stop, slow motion and the round's hold; the dummy's rhythm.
  duelHp:100,duelDmgJab:14,duelDmgHook:20,duelDmgKick:30,duelSsJab:2,duelSsHook:1.5,duelSsKick:2.5,duelLungeJab:.3,duelLungeHook:.4,duelLungeKick:.6,
  duelKnockJab:.4,duelKnockHook:.6,duelKnockKick:2.5,duelXHead:1.3,duelXTorso:1,duelXLegs:.8,duelStunHead:.5,duelStunTorso:.55,duelStunLegs:.35,
  duelStopHead:90,duelStopTorso:70,duelStopLegs:50,duelReact:1,duelChain:3,duelSnapRange:6,duelEyesOn:true,duelKoStop:250,duelKoSlow:.5,duelKoSlowX:.3,
  duelLiftJab:1,duelLiftHook:0,duelHeadTuck:.6,duelRoundHold:2.5,duelIntro:1.5,duelDummyAttack:'steady',duelDummyEvery:1.5,duelDummyMin:.8,duelDummyMax:2.5,duelDummyString:1,
  // S3 knockdown (src/js/duel-down.js, ragdoll.js): which moves knock down; the ragdoll's launch (×), pop (R), spin
  // (rad/s), bounce, limb looseness and settle time (s); the KO's launch ×; down times and get-up times (s); the
  // roll's distance (R); the stomp's range (R), damage and startup speed; the get-up kick's damage and knockback; the dummy's.
  duelKdJab:false,duelKdHook:false,duelKdKick:true,duelRagLaunch:1,duelRagUp:.8,duelRagSpin:3,duelRagBounce:.35,duelRagLoose:.7,duelRagSettle:.8,duelKoLaunch:1.5,
  duelDownMin:.5,duelDownAuto:1.5,duelGetBack:.8,duelGetFront:1,duelGetRoll:.55,duelGetRollDist:4,duelGetKick:.7,duelStompRange:1.6,duelDmgStomp:20,duelSsStomp:2.1,
  duelDmgKickUp:12,duelKnockKickUp:1.5,duelLungeKickUp:.8,duelDummyGetup:'random',duelDummyStomps:true,
  // S4 defence (src/js/duel-guard.js): the reversal window and lockout (s); the counter-throw's two speeds (s), damage,
  // landing distance (R), peak height (R), spin (×), lift (R), hit-stop (ms), slow motion (s, ×) and catching hand; the guard meter,
  // its regen (per s) and delay (s), chip (×), block pushback (× knockback), break stagger (s) and refill (×); the block
  // pose; the dummy's reversals and blocks.
  duelRevWindow:.15,duelRevLock:.35,duelRevToRel:.35,duelRevFollow:.3,duelRevDmg:25,duelRevDist:1.75,duelRevUp:1.6,duelRevSpin:1,duelRevLift:1.4,duelRevStop:150,
  duelRevSlow:.3,duelRevSlowX:.4,duelRevHand:'lift',duelGuard:100,duelGuardRegen:25,duelGuardWait:1,duelChip:.25,duelBlockPush:.5,duelBreakStun:.8,
  duelBreakRefill:.5,duelBlockPose:'body_block',duelDummyReverse:'off',duelDummyBlock:'off'};
 const DEFAULTS=Object.freeze({startHoldTime:3,...DUEL_DEFAULTS,...EXP.mashMelee&&{attackOutOfBlock:true,attackOutOfPhase:true,inputBufferTime:.15,snapMashBreak:3,snapMashCut:.2},...EXP.csRework&&{tutorialBubbles:false,inputBuffer:true},resumeDelay:0,debugOverlay:false,fxLungeAim:false,screenShake:true,roundWins:DUEL?3:2,roundTimeLimit:0,respawnDelay:2,
  zoneRadius:90,zoneFillTime:20,zoneDrainRate:0,moveSpeed:255,acceleration:1040,iceFriction:1.5,pushForce:2000,pushMomentumScale:.42,pushRecovery:1.1,
  pushCharges:2,pushMinGap:.2,pushChargeEnabled:true,pushChargeMin:.35,pushChargeTime:.8,pushChargeCurve:8,pushChargeMoveScale:.6,fxChargeRing:false,
  pushChargeSteps:true,pushStepMidTime:.35,pushStepMidStrength:.65,chargePoseScale:1.5,fxChargeFlash:true,pushMaxHold:0,pushMaxHoldAction:'fire',
  pushLungeDistance:300,pushLungeDuration:.25,knockbackStopSpeed:5,knockbackSteerRate:120,guardRecharge:'continuous',guardDuration:2,guardRegenTime:3,
  guardRegenDelay:.4,guardBreakTime:2,blockBreakRefill:true,guardCooldown:3,phaseDrainScale:1,blockStartCost:.1,blockHitCost:.45,blockSlideFriction:3,blockMotionScale:.4,
  blockBubbleRadius:1.8,blockBubbleMinScale:.45,parryWindow:.15,parryCooldown:0,parryStunTime:.8,parryStaminaDrain:.3,mashParry:true,parryWhiffCost:.15,
  fxParryReady:true,fxParryWhiff:true,blockMoveScale:.5,blockVsCars:'destroy',blockCarCost:.35,blockCarTrucks:true,blockPadButton:0,phaseMoveScale:1,
  phaseDuringKnockback:false,phaseWarnTime:.25,phaseSafeExit:true,phaseMinEnter:.15,phasePadButton:0,taxiSpeed:190,truckSpeed:130,sportSpeed:340,
  carSpawnInterval:3.2,carSpawnJitter:0,carTelegraphLead:.6,fxCarThreat:true,carThreatLead:.5,truckChance:20,sportSpawnMultiplier:1,trafficMode:'waves',
  carSpeed:260,sportCarSpeed:2.4,carDamage:80,carHitForce:10,firstRushDelay:5,rushDuration:6,lullDuration:8,rushWarnTime:1.5,waveCarGap:.45,patternBeat:.5,
  rushPatternGap:.8,escalateEvery:1,lullTrickle:0,wavePatterns:WAVE_PATTERNS,solidObstacles:true,lowWallObstacles:true,hurdleObstacles:true,medianWidth:200,
  sideEdges:1,oobDepth:100,oobKillTime:3,worldZoom:1.35,playerSize:2,fxParticles:true,particleAmount:1,fxAudio:true,hitStopMs:70,shakeIntensity:1,
  fxKillCredit:true,fxCountdownRing:true,fxRespawn:true,respawnWarnTime:.6,dropInTime:.3,fxProtectBubble:true,fxCardFeedback:true,rumble:true,rumbleIntensity:1,
  maxHealth:200,killCreditTime:3,healthRegen:0,healthRegenDelay:4,slamDamage:0,carsLethal:false,taxiDamage:40,truckDamage:100,sportDamage:70,carHitThrow:25,carHitGrace:.8,
  lightDamage:34,lightStartup:.07,lightActive:.08,lightRecovery:.18,lightArc:110,lightReach:75,lightKnockback:250,lightFlinch:.15,lightMoveScale:.5,
  heavyDamage:50,heavyStartup:.4,heavyActive:.1,heavyRecovery:.45,heavyArc:140,heavyReach:110,heavyStep:60,heavyKnockback:1000,heavyFlinch:.35,heavyTurnRate:180,
  blockLightCost:.2,blockHeavyCost:.6,attackMode:'tap',heavyHoldTime:EXP.mashMelee?.22:.15,
  grabStartup:.12,grabReach:45,grabMissRecovery:EXP.mashMelee?.6:.4,grabHoldTime:2,grabDragScale:.5,damageTune:'c3',throwDamage:EXP.mashMelee?40:60,throwForce:3000,throwImpactDamage:EXP.mashMelee?20:30,throwBowling:false,throwSteerScale:.5,grabBreakPresses:6,grabCounterWindow:.2,grabImmunity:.6,grabDashScale:.4,
  grabMode:'snap',grabGuardOnly:false,snapStartup:EXP.mashMelee?.3:.2,snapActive:.1,snapWindup:.4,snapCounter:false,snapImmunity:1,fxThrowArrow:true,fxThrowTrail:true,
  sharedStamina:true,staminaLightCost:.1,staminaHeavyCost:.3,staminaGrabCost:.2,
  fxDamageFlash:true,fxHealthBars:true,fxDamageLook:true,fxDamageNumbers:false,comicScale:1.3,
  goreLevel:2,partLife:6,partPickRefresh:true,poolFade:12,footprints:true,footprintFade:4,maxParts:48,ragdollBounce:.35,groundFriction:3.5,kickStrength:240,
   puntStrength:520,throwSpeed:720,partDamage:20,crownDamage:30,crownDurability:3,partHitFlinch:.15,partHitKnockback:250,tauntLevel:2,tauntDuration:.8,
   tauntMoveSlow:0,tauntStamina:.4,tauntDamageBuff:.5,tauntDefenceBuff:0,tauntBuffTime:4,tauntRewardCooldown:6,introCard:false,reactions:true,
   reactionRadius:180,irisOut:true,moralCard:true,voiceBlips:true,music:true,musicVolume:.15,musicDuck:.65,masterVolume:1,sfxVolume:1,voiceVolume:1,
  quality:'auto',lowLatencyCanvas:false,perfOverlay:false,autoLatePct:10,autoWindow:3,
  shadows:true,outlines:true,outlineWidth:2.5,critterScale:1,nameTags:true,lowRenderScale:.75,cameraPitch:55,cameraFov:26,cameraMargin:0,cameraZoom:1.25,
  hudStyle:'critter',indicatorVisibility:'contextual',pushLimit:'animation',hpCue:'ring',hpTier1:90,hpTier2:60,hpTier3:30,hurtDarken:30,hurtDroop:1,
  guardCue:'x39.14',guardIconScale:1,fxReadyShake:true,fxFullSparkle:true,fxBrokenDazed:true,fxExhaustedLook:true,
  parryWhiffScope:'all',pushCooldown:.4,
  logAutoSave:true,logRatings:true,nearMissRadius:30});
// zoneScorerId is the lone player in the zone after the last step (-1 when empty or contested); zoneKingId is the last
// lone occupant, kept while the zone is contested (see updateZone); zoneCount is how many players were inside.
let simTime=0,settings={...DEFAULTS},joined=[],players=[],cars=[],keys=new Set(),phase='lobby',round=1,phaseTime=0,last=0,raf=0,previewRaf=0,roundData=[],audioOn=true,audioCtx=null,roundWinner=null,zoneScorerId=-1,zoneKingId=-1,zoneCount=0,roundRestarts=0,overtime=false;
// Presentation-only state: the zone's fill pulse and the countdown number last shown. Shake lives in gameScene.
let zonePulse=null,shownCount=0,frameMs=0;
// Fixed simulation step; frames longer than MAX_FRAME (stalls) drop the excess.
const STEP=1/120,MAX_FRAME=.1;let stepAccumulator=0,paused=false,resumeTime=0;
// Quality: a rendering layer over the designer settings, never written into them. High draws everything at full detail.
// Low renders the arena, backdrop and UI canvases at 1× pixel density (less when the window is bigger than 1080p),
// drops the block bubble's glow and halves particles, drops, decals and remains at runtime. Auto starts every match on
// High and drops to Low for the rest of that match when more than autoLatePct% of frames miss the display's refresh in
// two autoWindow-second windows in a row (see perfFrame); frames are judged against the measured refresh, so a 30 Hz
// screen alone never counts as slow.
const QUALITY_MODES=['auto','high','low'],DPR_CAP_HIGH=2,LOW_MAX_PIXELS=1920*1080;let autoLow=false,appliedQuality='high';
function lowQuality(){return settings.quality==='low'||settings.quality==='auto'&&autoLow}
function qualityName(){return lowQuality()?'low':'high'}
function renderDpr(){let d=devicePixelRatio||1;if(!lowQuality())return Math.min(d,DPR_CAP_HIGH);return Math.min(1,d,Math.sqrt(LOW_MAX_PIXELS/Math.max(1,innerWidth*innerHeight)))}
// The 3D view's pixel density. High caps the view at HIGH3D_MAX_PIXELS (about 2560×1440), so a hi-DPI or very large
// window never renders more than that; Low renders at renderDpr()'s Low density times lowRenderScale, upscaled. The
// pinned overlay (#ov3d) keeps renderDpr(), so its text stays sharp.
const HIGH3D_MAX_PIXELS=2560*1440,SHADOW_LOW=1024;
function worldDpr(){let d=devicePixelRatio||1;if(!lowQuality())return Math.min(d,DPR_CAP_HIGH,Math.sqrt(HIGH3D_MAX_PIXELS/Math.max(1,innerWidth*innerHeight)));return renderDpr()*settings.lowRenderScale}
// The world canvas's shadows by quality. High: a SHADOW_SIZE map whose static part is drawn once and copied in each frame
// before the moving casters. Low: the town's static map alone at SHADOW_LOW, drawn once; moving things get blob shadows
// on the floor decals instead. Off: no map (blobs for the moving things, as Low).
function shadowArgs(){let on=settings.shadows,low=lowQuality();return{shadowOn:on,shadowStatic:on&&low,shadowSize:low?SHADOW_LOW:SHADOW_SIZE}}
function shadowInfo(){return!settings.shadows?{mode:'off',size:null}:lowQuality()?{mode:'cached+blobs',size:SHADOW_LOW}:{mode:'map',size:SHADOW_SIZE}}
function particleAmt(){return settings.particleAmount*(lowQuality()?.5:1)}
function partCap(){return lowQuality()?Math.max(1,Math.round(settings.maxParts/2)):settings.maxParts}
function decalCap(){return lowQuality()?DECAL_CAP/2:DECAL_CAP}
function dropCap(){return lowQuality()?DROP_CAP/2:DROP_CAP}
// Re-lays out the canvases when the effective quality changes (a setting, or Auto dropping or resetting).
function applyQuality(){syncArenaContext();if(qualityName()===appliedQuality)return;appliedQuality=qualityName();layout()}
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];let arenaLowLatency=false,canvas=$('#arena'),ctx=arenaContext(canvas);
// Low-latency canvas (lowLatencyCanvas, experimental): asks Chrome for a desynchronized arena context, which can show
// frames sooner at the risk of tearing. The hint only applies when a context is created, so a change swaps in a fresh
// canvas element. desyncActive reports whether Chrome granted it.
function arenaContext(c){arenaLowLatency=!!settings.lowLatencyCanvas;return c.getContext('2d',arenaLowLatency?{desynchronized:true}:{})}
function syncArenaContext(){if(!!settings.lowLatencyCanvas===arenaLowLatency)return;let fresh=canvas.cloneNode(false);canvas.replaceWith(fresh);canvas=fresh;ctx=arenaContext(canvas);sizeArena()}
function desyncActive(){return!!ctx.getContextAttributes?.().desynchronized}
