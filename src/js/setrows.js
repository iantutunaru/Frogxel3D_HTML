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
   {k:'trafficMode',l:'Traffic mode',o:[['classic','Classic'],['steady','Steady'],['waves','Waves'],['random','Random']],b:1}]},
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
  {s:'Knockback',pv:'steerPreview',h:'The steer preview shows a standing push\'s slide',rows:[
   {k:'pushForce',l:'Push force',r:[300,4000,20]},
   {k:'pushMomentumScale',l:'Push momentum bonus',r:[0,1.5,0.01]},
   {k:'knockbackStopSpeed',l:'Knockback stop speed',r:[0.5,60,0.5]},
   {k:'knockbackSteerRate',l:'Knockback steering',r:[0,360,5]}]}]},
{id:'block',g:'fighting',name:'Guard meter',pv:[],secs:[
  {s:'Controls',h:'Keyboard H or ,',rows:[
   {a:'blockPadButton'}]},
  {s:'Guard meter',h:'Shared by Block and Phase',rows:[
   {k:'guardRecharge',l:'Guard recharge',o:[['continuous','Continuous'],['cooldown','Cooldown'],['x39.08','X39.08']]},
   {el:'guardModeDesc'},
   {k:'guardDuration',l:'Hold to empty',r:[0.5,6,0.1]},
   {k:'guardRegenTime',l:'Refill from empty',r:[0.5,8,0.1]},
   {k:'guardRegenDelay',l:'Refill delay after release',r:[0,2,0.05],n:'guardLegacy',h:'X39.08 guard recharge only'},
   {k:'guardBreakTime',l:'Break lockout',r:[0,5,0.25],n:'guardNotCool',h:'Ran dry'},
   {k:'guardCooldown',l:'Cooldown',r:[0,8,0.25],n:'guardCool',h:'After a hold or a break; then the guard is full'}]},
  {s:'Parry',rows:[
   {k:'parryWindow',l:'Parry window after raising',r:[0.05,0.4,0.01]}]}]},
{id:'phase',g:'fighting',name:'Phase',pv:['phaseMeterPreview','phaseCrossPreview'],secs:[
  {s:'Controls',h:'Keyboard H or ,',rows:[
   {a:'phasePadButton'}]},
  {s:'Meter',h:'The shared guard meter (see Guard meter)',rows:[
   {k:'phaseDrainScale',l:'Drain speed',r:[0.5,2,0.01],h:'1.33 matches X39.08\'s 1.5 s meter'}]},
  {s:'While phasing',rows:[
   {k:'phaseMoveScale',l:'Move speed while phasing',r:[0,1.5,0.05]},
   {k:'phaseDuringKnockback',l:'Phase while knocked back',c:1,h:'Off: a press during the slide is ignored; release and press again'}]},
  {s:'Feedback',rows:[
   {k:'phaseWarnTime',l:'Low-meter flicker',r:[0,1,0.05]}]},
  {s:'Safety',rows:[
   {k:'phaseSafeExit',l:'Safe exit',c:1,h:'Turning solid inside a vehicle waits until clear. Off: it kills'},
   {k:'phaseMinEnter',l:'Minimum meter to enter',r:[0,0.5,0.05]}]}]},
{id:'combat',g:'fighting',name:'Combat',pv:[],secs:[
  {s:'Controls',h:'Attack G or . (pad X) · Heavy T or ; (pad Y), Split only',rows:[
   {k:'attackMode',l:'Attack buttons',o:[['tap','Tap/Hold'],['heavy','Heavy only'],['split','Split (X39.07)']]},
   {k:'heavyHoldTime',l:'Hold for Heavy after',r:[0.1,0.4,0.01],n:'tapAttack',h:'Tap/hold attack: holding this long makes a Heavy. The hold counts toward the wind-up'}]},
  {s:'Health',rows:[
   {k:'maxHealth',l:'Health per life',r:[20,400,5]}]},
  {s:'Light attack',rows:[
   {k:'lightDamage',l:'Damage',r:[1,200,1]},
   {k:'lightStartup',l:'Start-up',r:[0,0.5,0.01]},
   {k:'lightActive',l:'Active',r:[0.02,0.4,0.01]},
   {k:'lightRecovery',l:'Recovery',r:[0,1,0.01]},
   {k:'lightArc',l:'Arc',r:[20,180,5]},
   {k:'lightReach',l:'Reach past the body',r:[5,150,5]},
   {k:'lightKnockback',l:'Knockback',r:[0,2500,25]},
   {k:'lightFlinch',l:'Victim flinch',r:[0,1,0.05]},
   {k:'lightMoveScale',l:'Walk speed while attacking',r:[0,1,0.05]}]},
  {s:'Heavy attack',rows:[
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
  {s:'Damage feedback',rows:[
   {k:'fxDamageFlash',l:'Damage flash',c:1,h:'White then red, longer and stronger for bigger hits'},
   {k:'fxHealthBars',l:'Health bar on cards',c:1,n:'cardsHud',h:'Under the avatar when below full. X39.09 cards; On-critter uses the HP cue in Indicators'},
   {k:'fxDamageLook',l:'Injury look',c:1,h:'As health drops: nosebleed, torn ear, dangling eye at Full gore; scuffs, black eye, dazed eyes otherwise. Also on the HUD portrait'}]}]}];
