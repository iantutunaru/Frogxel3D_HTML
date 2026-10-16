// X42.06 (EXP.settingsRework): the Settings screen's row table, generated once from the old settings HTML and edited
// by hand since. Tabs sit in groups (SX_GROUPS); each tab lists its previews (pv: element ids, moved into the preview
// column) and its sections; a section's pv names the preview it lights up. Row fields:
//   k setting key · l label · h help (the help strip) · b:1 Basic · r:[min,max,step] slider · o:[[value,label]…] choice
//   c:1 on/off · n needs (needsOn) · x / xo shown only with / without EXP.<flag> · te terrain (terrainActive)
//   a:'key' a copy of a Basic row shown here too · el:'id' an element of its own (a live description, a list)
//   note:'…' fixed text · btn:'binds' a button
const SX_GROUPS=[['player','Player'],['match','Match'],['fighting','Fighting'],['world','World'],['feel','Feel'],['view','View']];
const SX_TABS=[
{id:'audio',g:'player',name:'Audio',pv:[],secs:[
  {s:'Volume',rows:[
   {k:'masterVolume',l:'Master volume',r:[0,1,0.05],b:1},
   {k:'musicVolume',l:'Music volume',r:[0,1,0.05],b:1,n:'music'},
   {k:'sfxVolume',l:'Effects volume',r:[0,1,0.05],b:1},
   {k:'voiceVolume',l:'Voices volume',r:[0,1,0.05],b:1},
   {k:'music',l:'Music',c:1,b:1,h:'A soft guitar loop that dips and muffles on every death. Also in the Audio panel, and - / = in a match'},
   {k:'musicDuck',l:'Music dip on death',r:[0,1,0.05],b:1,n:'music'}]}]},
{id:'display',g:'player',name:'Display',pv:['comicPreview','avatarPreview','outlinePreview'],secs:[
  {s:'Text',pv:'comicPreview',rows:[
   {k:'comicScale',l:'Comic text size',r:[0.5,2,0.05],b:1,h:'Death bursts, stamps (BONK!, PARRY!…) and damage numbers'}]},
  {s:'3D view',pv:'outlinePreview',rows:[
   {k:'shadows',l:'Soft shadows',c:1,n:'r3d',h:'Low quality: the town\'s shadows only, with soft blobs under critters, cars and remains'},
   {k:'outlines',l:'Outlines',c:1,b:1,n:'r3d',h:'A darker shade of each part\'s own colour'},
   {k:'outlineWidth',l:'Outline width',r:[0.5,4,0.25],n:'r3dOutline'},
   {k:'critterScale',l:'Critter size',r:[1,2.4,0.05],n:'r3d',h:'The 3D figure only; the hitbox never changes'},
   {k:'nameTags',l:'Name tags over the critters',c:1,b:1,n:'r3d'}]},
  {s:'Quality',rows:[
   {k:'quality',l:'Quality',o:[['auto','Auto'],['high','High'],['low','Low']],b:1}]}]},
{id:'controls',g:'player',name:'Controls',pv:[],secs:[
  {s:'Buttons',rows:[
   {btn:'binds',l:'Key Bindings',b:1,h:'Every player\'s keys and pad buttons, on their own screen'},
   {k:'blockPadButton',l:'Block on gamepad',o:[[0,'RB'],[1,'RT']],b:1},
   {k:'phasePadButton',l:'Phase on gamepad',o:[[0,'RB'],[1,'RT']],b:1}]}]},
{id:'rules',g:'match',name:'Rules',pv:[],secs:[
  {s:'Rules',rows:[
   {k:'roundWins',l:'Rounds to win',r:[1,5,1],b:1},
   {k:'roundTimeLimit',l:'Round time limit',r:[0,300,15],b:1},
   {k:'trafficMode',l:'Traffic mode',o:[['classic','Classic'],['steady','Steady'],['waves','Waves'],['random','Random']],b:1},
   {k:'grabMode',l:'Grab mode',o:[['snap','Snap'],['current','Current (X39.14)'],['none','None']],b:1}]},
  {s:'Fighting',rows:[
   {k:'inputBuffer',l:'Input buffer',c:1,b:1,x:'csRework',h:'The input buffer for every player; also under Match options. Its length is under Fighting › Combat'},
   {k:'attackOutOfBlock',l:'Attack out of Block',c:1,b:1,x:'mashMelee',h:'Attack or Grab while blocking drops the guard and starts the move'},
   {k:'attackOutOfPhase',l:'Attack out of Phase',c:1,b:1,x:'mashMelee',h:'Attack or Grab while phasing turns you solid and starts the move'}]},
  {s:'Lobby',rows:[
   {k:'tutorialBubbles',l:'Tutorial bubbles',c:1,b:1,x:'csRework',h:'Round 1 tutorial bubbles for every player; also on character select, under Match options'},
   {k:'startHoldTime',l:'Hold to start',r:[0,5,0.5],b:1,h:'Seconds every player holds Start to begin the match; 0 starts at once'},
   {k:'resumeDelay',l:'Countdown after pause',r:[0,3,0.5],b:1}]}]},
{id:'round',g:'match',name:'Round & Zone',pv:['zonePreview'],secs:[
  {s:'Round',rows:[
   {k:'zoneFillTime',l:'Time to fill',r:[5,60,1]},
   {k:'zoneDrainRate',l:'Drain outside the zone',r:[0,2,0.05]}]},
  {s:'Round flow',rows:[
   {k:'respawnDelay',l:'Respawn delay',r:[0.25,8,0.25]}]},
  {s:'Zone',pv:'zonePreview',rows:[
   {k:'zoneRadius',l:'Zone radius',r:[45,240,5]}]}]},
{id:'move',g:'fighting',name:'Movement',pv:['movePreview','steerPreview'],secs:[
  {s:'Arcade movement',pv:'movePreview',rows:[
   {k:'moveSpeed',l:'Top speed',r:[100,400,5]},
   {k:'acceleration',l:'Slip acceleration',r:[200,2200,10],te:'ice'},
   {k:'iceFriction',l:'Slip friction',r:[0.25,8,0.25],te:'ice'}]},
  {s:'Knockback',pv:'steerPreview',rows:[
   {k:'knockbackStopSpeed',l:'Knockback stop speed',r:[0.5,60,0.5]},
   {k:'knockbackSteerRate',l:'Knockback steering',r:[0,360,5]}]}]},
{id:'push',g:'fighting',name:'Push/Dash',pv:['chargePosePreview','chargePreview','chargeTimeline','forcePreview','pushPreview'],secs:[
  {s:'Limit',rows:[
   {k:'pushLimit',l:'Push/Dash limit',o:[['animation','Animation'],['charges','Charges']]},
   {el:'pushLimitDesc'},
   {k:'pushCharges',l:'Push charges',r:[1,5,1],n:'charges'},
   {k:'pushRecovery',l:'Refill per charge',r:[0.15,3,0.05],n:'charges'},
   {k:'pushMinGap',l:'Minimum gap between pushes',r:[0,1,0.05]},
   {k:'pushCooldown',l:'Cooldown',r:[0,1,0.05],n:'animation',h:'Push/Dash cooldown, counted from firing. Animation limit only; 0 is X39.10'}]},
  {s:'Hold to charge',rows:[
   {k:'pushChargeEnabled',l:'Hold to charge',c:1,h:'Hold Push/Dash to charge, release to fire. Off: fires on press at full strength'},
   {k:'pushChargeMin',l:'Tap strength',r:[0.05,1,0.05],n:'pushChargeEnabled'},
   {k:'pushChargeTime',l:'Time to full charge',r:[0.1,3,0.05],n:'pushChargeEnabled'},
   {k:'pushChargeCurve',l:'Curve sharpness',r:[0.5,30,0.5],n:'chargeSmooth',h:'Smooth charge only'},
   {k:'pushChargeMoveScale',l:'Walk speed while charging',r:[0,1,0.05],n:'pushChargeEnabled'},
   {k:'pushChargeSteps',l:'Charge steps',c:1,n:'pushChargeEnabled',h:'X39.16: tap, mid and full, each a fixed strength. Off: X39.15\'s smooth curve'},
   {k:'pushStepMidTime',l:'Mid step at',r:[0.05,2,0.05],n:'chargeSteps'},
   {k:'pushStepMidStrength',l:'Mid step strength',r:[0.05,1,0.05],n:'chargeSteps'},
   {k:'pushMaxHold',l:'Max hold past full',r:[0,5,0.25],n:'pushChargeEnabled',h:'0 holds for ever'},
   {k:'pushMaxHoldAction',l:'When max hold runs out',o:[['fire','Fire'],['decay','Decay to tap']],n:'maxHold'}]},
  {s:'Charge cue',h:'X39.16',rows:[
   {k:'chargePoseScale',l:'Charge pose strength',r:[0,3,0.1],n:'pushChargeEnabled'},
   {k:'fxChargeFlash',l:'Full-charge flash',c:1,n:'pushChargeEnabled',h:'The body flashes white on reaching full'},
   {k:'fxChargeRing',l:'Charge ring',c:1,n:'pushChargeEnabled',h:'X39.15; off in X39.16. A ring in the charger\'s colour fills with hold time and flashes when full. It sits under the HP ring'}]},
  {s:'Push/Dash',h:'Full strength',rows:[
   {k:'pushForce',l:'Push force',r:[300,4000,20]},
   {k:'pushMomentumScale',l:'Push momentum bonus',r:[0,1.5,0.01]},
   {k:'pushLungeDistance',l:'Lunge distance',r:[5,400,5]},
   {k:'pushLungeDuration',l:'Lunge duration',r:[0.03,0.5,0.01]}]}]},
{id:'block',g:'fighting',name:'Block & Parry',pv:['blockPreview','shieldCarPreview'],secs:[
  {s:'Controls',h:'Keyboard H or ,',rows:[
   {a:'blockPadButton'}]},
  {s:'Guard meter',h:'Shared by Block and Phase',rows:[
   {k:'guardRecharge',l:'Guard recharge',o:[['continuous','Continuous'],['cooldown','Cooldown'],['x39.08','X39.08']]},
   {el:'guardModeDesc'},
   {k:'guardDuration',l:'Hold to empty',r:[0.5,6,0.1]},
   {k:'guardRegenTime',l:'Refill from empty',r:[0.5,8,0.1]},
   {k:'guardRegenDelay',l:'Refill delay after release',r:[0,2,0.05],n:'guardLegacy',h:'X39.08 guard recharge only'},
   {k:'guardBreakTime',l:'Break lockout',r:[0,5,0.25],n:'guardNotCool',h:'Ran dry'},
   {k:'blockBreakRefill',l:'Refill while Broken',c:1,n:'breakRefill',h:'X40.01: stamina refills through the break lockout, as Phase\'s meter does. Off: it waits at 0 until the lockout ends'},
   {k:'guardCooldown',l:'Cooldown',r:[0,8,0.25],n:'guardCool',h:'After a hold or a break; then the guard is full'},
   {k:'blockStartCost',l:'Cost to raise',r:[0,0.5,0.05],n:'guardLegacy',h:'X39.08 only'},
   {k:'blockHitCost',l:'Cost per push absorbed',r:[0,1,0.05]}]},
  {s:'Braking',rows:[
   {k:'blockSlideFriction',l:'Slide friction while blocking',r:[1,8,0.25]},
   {k:'blockMotionScale',l:'Lunge speed while blocking',r:[0,1,0.05]},
   {k:'blockMoveScale',l:'Walk speed while blocking',r:[0,1,0.05],h:'0: planted, as X39.07'}]},
  {s:'Bubble',rows:[
   {k:'blockBubbleRadius',l:'Bubble radius at full',r:[1.2,3,0.1]},
   {k:'blockBubbleMinScale',l:'Shield size when empty',r:[0.2,1,0.05],h:'3D shield size at empty stamina: a Smash-style shrink, limbs poke out'}]},
  {s:'Parry',rows:[
   {k:'parryWindow',l:'Parry window after raising',r:[0.05,0.4,0.01]},
   {k:'mashParry',l:'Mash-friendly parry',c:1,h:'A tap opens the full window and a missed tap costs stamina. Off: releasing closes the window'},
   {k:'parryWhiffScope',l:'Missed-tap cost applies in',o:[['all','All modes'],['x39.08','X39.08 only']]},
   {el:'whiffScopeDesc'},
   {k:'parryWhiffCost',l:'Stamina cost of a missed tap',r:[0,0.5,0.05],n:'whiffCost'},
   {k:'parryCooldown',l:'Parry cooldown after a whiff',r:[0,2,0.05]},
   {k:'parryStunTime',l:'Attacker stun',r:[0.2,2,0.05]},
   {k:'parryStaminaDrain',l:'Attacker stamina lost',r:[0,1,0.05]}]},
  {s:'Parry feedback',rows:[
   {k:'fxParryReady',l:'Parry-ready marker',c:1,h:'On the frog and card, with a break countdown and a chime when parry returns'},
   {k:'fxParryWhiff',l:'Missed-tap feedback',c:1,h:'A dull sound and a grey rim flash'}]},
  {s:'Cars',pv:'shieldCarPreview',rows:[
   {k:'blockVsCars',l:'Shield vs cars',o:[['destroy','Destroy'],['none','None (X39.07)']]},
   {k:'blockCarCost',l:'Stamina per vehicle',r:[0,1,0.05],n:'shieldCars',h:'A truck costs double; a phaser pays it too'},
   {k:'blockCarTrucks',l:'Shield destroys trucks',c:1,n:'shieldCars',h:'Off: a truck drives through the shield and hits'},
   {note:'Any raised shield destroys a vehicle it meets, parry window or not. A shield that can\'t pay breaks and the vehicle hits. Parry counters pushes, strikes and parts only.'}]}]},
{id:'phase',g:'fighting',name:'Phase',pv:['phaseMeterPreview','phaseCrossPreview'],secs:[
  {s:'Controls',h:'Keyboard H or ,',rows:[
   {a:'phasePadButton'}]},
  {s:'Meter',h:'The shared guard meter (see Block & Parry)',rows:[
   {k:'phaseDrainScale',l:'Drain speed',r:[0.5,2,0.01],h:'1.33 matches X39.08\'s 1.5 s meter'}]},
  {s:'While phasing',rows:[
   {k:'phaseMoveScale',l:'Move speed while phasing',r:[0,1.5,0.05]},
   {k:'phaseDuringKnockback',l:'Phase while knocked back',c:1,h:'Off: a press during the slide is ignored; release and press again'}]},
  {s:'Feedback',rows:[
   {k:'phaseWarnTime',l:'Low-meter flicker',r:[0,1,0.05]}]},
  {s:'Safety',rows:[
   {k:'phaseSafeExit',l:'Safe exit',c:1,h:'Turning solid inside a vehicle waits until clear. Off: it kills'},
   {k:'phaseMinEnter',l:'Minimum meter to enter',r:[0,0.5,0.05]}]}]},
{id:'combat',g:'fighting',name:'Combat',pv:['tapHoldPreview','strikePreview','grapplePreview','damagePreview'],secs:[
  {s:'Controls',h:'Attack G or . (pad X) · Heavy T or ; (pad Y), Split only · Grab R or L (pad B or LB): Snap throws at once, Current again to throw',pv:'tapHoldPreview',rows:[
   {k:'attackMode',l:'Attack buttons',o:[['tap','Tap/Hold'],['heavy','Heavy only'],['split','Split (X39.07)']]},
   {k:'heavyHoldTime',l:'Hold for Heavy after',r:[0.1,0.4,0.01],n:'tapAttack',h:'Tap/hold attack: holding this long makes a Heavy. The hold counts toward the wind-up'}]},
  {s:'Mash-friendly input',h:'X42.01',x:'mashMelee',rows:[
   {a:'inputBuffer'},
   {a:'attackOutOfBlock'},
   {a:'attackOutOfPhase'},
   {k:'inputBufferTime',l:'Input buffer length',r:[0,0.3,0.01],x:'mashMelee',h:'A press made while busy waits this long for the first free frame. 0: off. Each player can switch it off on their card; Match options switches it for everyone'}]},
  {s:'Damage tune',h:'C3',rows:[
   {k:'damageTune',l:'Damage tune',o:[['c3','C3'],['x39.08','X39.08']]},
   {note:'X39.08: Heavy 100, throws deal 20 at the Push force, no impact damage. The Heavy damage, throw damage, throw force and impact settings apply under C3 only.'}]},
  {s:'Health',pv:'damagePreview',rows:[
   {k:'maxHealth',l:'Health per life',r:[20,400,5]},
   {k:'killCreditTime',l:'Kill credit window',r:[0,8,0.25],h:'How long the last attacker keeps the credit'},
   {k:'healthRegen',l:'Health regeneration',r:[0,30,1]},
   {k:'healthRegenDelay',l:'Regeneration delay',r:[0,10,0.5],h:'After taking damage'},
   {k:'slamDamage',l:'Slam damage',r:[0,40,1],h:'When knockback slams a critter into an obstacle'}]},
  {s:'Light attack',pv:'strikePreview',rows:[
   {k:'lightDamage',l:'Damage',r:[1,200,1]},
   {k:'lightStartup',l:'Start-up',r:[0,0.5,0.01]},
   {k:'lightActive',l:'Active',r:[0.02,0.4,0.01]},
   {k:'lightRecovery',l:'Recovery',r:[0,1,0.01]},
   {k:'lightArc',l:'Arc',r:[20,180,5]},
   {k:'lightReach',l:'Reach past the body',r:[5,150,5]},
   {k:'lightKnockback',l:'Knockback',r:[0,2500,25]},
   {k:'lightFlinch',l:'Victim flinch',r:[0,1,0.05]},
   {k:'lightMoveScale',l:'Walk speed while attacking',r:[0,1,0.05]}]},
  {s:'Heavy attack',pv:'strikePreview',rows:[
   {k:'heavyDamage',l:'Damage',r:[1,300,1],n:'c3',h:'C3'},
   {k:'heavyStartup',l:'Wind-up',r:[0.05,1.2,0.01]},
   {k:'heavyActive',l:'Active',r:[0.02,0.4,0.01]},
   {k:'heavyRecovery',l:'Recovery',r:[0,1.5,0.01]},
   {k:'heavyArc',l:'Arc',r:[20,220,5]},
   {k:'heavyReach',l:'Reach past the body',r:[5,200,5]},
   {k:'heavyStep',l:'Step forward on the swing',r:[0,200,5]},
   {k:'heavyKnockback',l:'Knockback',r:[0,4000,25]},
   {k:'heavyFlinch',l:'Victim flinch',r:[0,1.5,0.05]},
   {k:'heavyTurnRate',l:'Turning during the wind-up',r:[0,720,15]}]},
  {s:'Strikes against Block',pv:'strikePreview',rows:[
   {k:'blockLightCost',l:'Stamina per light',r:[0,1,0.05],h:'Block stamina per light attack absorbed'},
   {k:'blockHeavyCost',l:'Stamina per heavy',r:[0,1,0.05],h:'Block stamina per heavy attack absorbed'}]},
  {s:'Grapple',h:'Grab mode (X39.15)',pv:'grapplePreview',rows:[
   {a:'grabMode'},
   {el:'grabModeDesc'},
   {k:'grabGuardOnly',l:'Guard-breaker only',c:1,n:'grabPlayers',h:'A grab connects only on a critter who is blocking, Broken, Exhausted or stunned; anyone else flashes immune and the grab misses'},
   {k:'grabStartup',l:'Grab start-up',r:[0,0.5,0.01],n:'grabNotSnap',h:'Current, None'},
   {k:'snapStartup',l:'Snap start-up',r:[0,0.5,0.01],n:'grabSnap',h:'A hit during it stops the grab'},
   {k:'snapActive',l:'Snap live time',r:[0,0.3,0.01],n:'grabSnap',h:'The grab stays live this long after start-up, catching anyone who steps in'},
   {k:'grabReach',l:'Grab reach past the body',r:[5,120,5]},
   {k:'grabMissRecovery',l:'Recovery after a missed grab',r:[0,1.5,0.05],n:'grabPlayers'},
   {k:'snapWindup',l:'Snap wind-up',r:[0.1,0.6,0.05],n:'grabSnap',h:'Before the throw: aim with the stick; neither critter can be hit'},
   {k:'snapImmunity',l:'Snap immunity after landing',r:[0,3,0.05],n:'grabSnap',h:'Grab immunity after a Snap throw lands'},
   {k:'snapMashBreak',l:'Mash-out presses',r:[0,8,1],n:'grabSnap',x:'mashMelee',h:'Snap: presses during the wind-up that break free. 0: never'},
   {k:'snapMashCut',l:'Mash-out cut per press',r:[0,0.4,0.05],n:'grabSnap',x:'mashMelee',h:'Snap: each press cuts the throw\'s damage, force and impact by this much'},
   {k:'snapCounter',l:'Snap counter',c:1,n:'grabSnap',h:'The victim can counter with Grab inside the counter window'},
   {k:'grabHoldTime',l:'Hold time before auto-release',r:[0.5,6,0.25],n:'grabHold'},
   {k:'grabDragScale',l:'Walk speed while dragging',r:[0,1,0.05],n:'grabHold'},
   {k:'throwDamage',l:'Throw damage',r:[0,200,1],n:'c3',h:'C3'},
   {k:'throwForce',l:'Throw force',r:[500,5000,50],n:'c3',h:'C3; X39.08 throws at the Push force'},
   {k:'throwImpactDamage',l:'Throw impact damage',r:[0,100,1],n:'c3',h:'C3: a thrown player who hits a wall, building, obstacle or car takes this, once per throw'},
   {k:'throwBowling',l:'Bowling',c:1,n:'impact',h:'A thrown player who hits another player deals the impact to both. X39.15: off by default'},
   {k:'throwSteerScale',l:'Steering while thrown',r:[0,1,0.05]},
   {k:'grabBreakPresses',l:'Presses to break free',r:[1,20,1],n:'grabHold'},
   {k:'grabCounterWindow',l:'Counter window',r:[0,0.6,0.01],n:'grabCounter',h:'After being grabbed'},
   {k:'grabImmunity',l:'Grab immunity after release',r:[0,2,0.05],n:'grabPlayers',h:'Snap: the thrower\'s'},
   {k:'grabDashScale',l:'Grab dash',r:[0,1,0.05],n:'grabHold',h:'Push while grabbing lunges this share of a Push, dragging the victim. One per grab, spends a charge; 0: Push throws, as X39.07'}]},
  {s:'Throw cues',h:'X39.15',pv:'grapplePreview',rows:[
   {k:'fxThrowArrow',l:'Throw arrow',c:1,n:'grabPlayers',h:'A floor arrow in the grabber\'s colour shows where the throw goes, while winding up or holding'},
   {k:'fxThrowTrail',l:'Throw trail',c:1,n:'grabPlayers',h:'A thrown critter leaves a streak in the thrower\'s colour'}]},
  {s:'Shared stamina',h:'Guard recharge X39.08 only (otherwise attacks are free)',rows:[
   {k:'sharedStamina',l:'Attacks spend the guard',c:1,n:'guardLegacy',h:'Attacks spend the guard meter. Off: attacks are free'},
   {k:'staminaLightCost',l:'Light attack cost',r:[0,0.6,0.05],n:'attackCosts'},
   {k:'staminaHeavyCost',l:'Heavy attack cost',r:[0,1,0.05],n:'attackCosts'},
   {k:'staminaGrabCost',l:'Grab cost',r:[0,1,0.05],n:'attackCosts'}]},
  {s:'Damage feedback',pv:'damagePreview',rows:[
   {k:'fxDamageFlash',l:'Damage flash',c:1,h:'White then red, longer and stronger for bigger hits'},
   {k:'fxHealthBars',l:'Health bar on cards',c:1,n:'cardsHud',h:'Under the avatar when below full. X39.09 cards; On-critter uses the HP cue in Indicators'},
   {k:'fxDamageLook',l:'Injury look',c:1,h:'As health drops: nosebleed, torn ear, dangling eye at Full gore; scuffs, black eye, dazed eyes otherwise. Also on the HUD portrait'},
   {k:'fxDamageNumbers',l:'Floating damage numbers',c:1}]}]}];
