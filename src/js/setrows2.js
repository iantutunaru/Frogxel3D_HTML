// X42.06: the row table, continued (setrows.js has the field list).
SX_TABS.push(
{id:'traffic',g:'world',name:'Traffic',pv:['wavePreview','trafficPreview','carDamagePreview'],secs:[
  {s:'Vehicles',rows:[
   {k:'taxiSpeed',l:'Taxi speed',r:[60,450,5],n:'x39cars',h:'Middle and outer lanes'},
   {k:'truckSpeed',l:'Truck speed',r:[40,400,5],n:'x39cars',h:'Outer slow lane only'},
   {k:'sportSpeed',l:'Sports car speed',r:[100,700,10],n:'x39cars',h:'Inner lane only'},
   {k:'carTelegraphLead',l:'Tunnel exit warning',r:[0.2,1.5,0.1]},
   {k:'fxCarThreat',l:'Threat cue',c:1,h:'A ring and "!" on any frog a vehicle will reach soon; never a parry timing hint'},
   {k:'carThreatLead',l:'Threat cue lead',r:[0.2,1.5,0.05],n:'fxCarThreat'}]},
  {s:'Traffic mode',h:'A ready player\'s Light also switches it in the lobby',rows:[
   {a:'trafficMode'},
   {el:'trafficModeDesc'}]},
  {s:'Waves',h:'Waves and Random modes',pv:'wavePreview',rows:[
   {k:'firstRushDelay',l:'First rush after GO',r:[0,20,0.5],n:'waves'},
   {k:'rushDuration',l:'Rush length',r:[1,20,0.5],n:'waves',h:'Patterns start'},
   {k:'lullDuration',l:'Lull length',r:[0,30,0.5],n:'waves',h:'Counted after the last rush vehicle is out'},
   {k:'rushWarnTime',l:'Rush warning',r:[0,4,0.25],n:'waves',h:'Horn, tunnel glow and the RUSH pip'},
   {k:'waveCarGap',l:'Gap in a train',r:[0,2,0.05],n:'waves',h:'Tail to nose'},
   {k:'patternBeat',l:'Pattern beat',r:[0.1,2,0.05],n:'waves',h:'Sweeps, rows'},
   {k:'rushPatternGap',l:'Pause between patterns',r:[0,4,0.1],n:'waves',h:'Inside a rush'},
   {k:'escalateEvery',l:'Difficulty steps up',r:[1,5,1],n:'escalate',h:'Waves mode only'},
   {k:'lullTrickle',l:'Lull trickle',r:[0,5,0.5],n:'waves',h:'Single vehicles during a lull'}]},
  {s:'Wave patterns',h:'Edit the list through the settings JSON (wavePatterns)',rows:[
   {el:'patternList',n:'waves'}]},
  {s:'Steady lanes',h:'Classic and Steady modes',pv:'trafficPreview',rows:[
   {k:'carSpawnInterval',l:'Lane spawn interval',r:[0.4,4,0.05],n:'lanes'},
   {k:'carSpawnJitter',l:'Spawn variation',r:[0,1.5,0.05],n:'lanes'},
   {k:'truckChance',l:'Truck chance',r:[0,60,5],n:'lanes',h:'Outer lane; Classic: middle and outer'},
   {k:'sportSpawnMultiplier',l:'Sport lane spawn interval',r:[1,3,0.05],n:'lanes'}]},
  {s:'Car damage',pv:'carDamagePreview',rows:[
   {k:'carsLethal',l:'Vehicles kill on contact',c:1,h:'As before. Off: each type deals its own damage'},
   {k:'taxiDamage',l:'Taxi damage',r:[1,400,1],n:'x39cars'},
   {k:'truckDamage',l:'Truck damage',r:[1,400,1],n:'x39cars'},
   {k:'sportDamage',l:'Sports car damage',r:[1,400,1],n:'x39cars'},
   {k:'carHitThrow',l:'Stagger shove',r:[0,150,5],n:'x39cars',h:'Along the vehicle'},
   {k:'carHitGrace',l:'Traffic grace after a hit',r:[0,2,0.05],n:'x39cars'}]},
  {s:'Classic (I39) traffic',h:'Classic mode only',rows:[
   {k:'carSpeed',l:'Avenue speed',r:[60,450,5],n:'classic',h:'Taxis and trucks'},
   {k:'sportCarSpeed',l:'Sport lane speed',r:[1,2.5,0.05],n:'classic'},
   {k:'carDamage',l:'Taxi damage',r:[5,150,1],n:'classic',h:'At avenue speed'},
   {k:'carHitForce',l:'Survivor throw',r:[0,60,1],n:'classic',h:'Per point of damage'}]}]},
{id:'streets',g:'world',name:'Streets',pv:['scalePreview','roadPreview','obstaclePreview','obstacleClassPreview'],secs:[
  {s:'World scale',pv:'scalePreview',rows:[
   {k:'worldZoom',l:'World zoom',r:[1,1.4,0.05],h:'Frog size against the world'},
   {k:'playerSize',l:'Player size',r:[0.5,3,0.05],h:'Body and hitbox; the camera stays fixed'}]},
  {s:'Avenue',pv:'roadPreview',rows:[
   {k:'medianWidth',l:'Mayor\'s podium width',r:[0,300,10],h:'0: no median, as X39.08'}]},
  {s:'Obstacles',pv:'obstaclePreview',rows:[
   {k:'solidObstacles',l:'Solid trees',c:1,h:'Trees block everything. Crossing signals, crossing signs and billboard poles always stand'},
   {k:'lowWallObstacles',l:'Low walls',c:1,h:'Benches block walking and push lunges'},
   {k:'hurdleObstacles',l:'Hurdles',c:1,h:'Flower beds let push lunges over'}]}]},
{id:'bounds',g:'world',name:'Bounds',pv:['boundsPreview','oobPreview'],secs:[
  {s:'Side edges',pv:'boundsPreview',rows:[
   {k:'sideEdges',l:'Arena ends',o:[[0,'Wall'],[1,'Soft']]},
   {k:'oobDepth',l:'Out-of-bounds line',r:[40,200,10],h:'In from each end'}]},
  {s:'Out of bounds',pv:'oobPreview',rows:[
   {k:'oobKillTime',l:'Time to leave before dying',r:[1,6,0.25],n:'sideEdges'},
   {note:'Soft: past the dashed line a player blinks faster and faster and dies after the timer; stepping back in resets it. Wall: a raised kerb on the same line, so the play area is identical. The buildings al'}]}]},
{id:'death',g:'feel',name:'Death & Respawn',pv:['deathPreview'],secs:[
  {s:'Impact',rows:[
   {k:'fxParticles',l:'Impact particles',c:1,h:'Sport streaks, truck dust'},
   {k:'particleAmount',l:'Particle amount',r:[0.25,2,0.25]},
   {k:'fxAudio',l:'Layered sounds',c:1,h:'Death and respawn sounds, per vehicle'}]},
  {s:'Feel',rows:[
   {k:'hitStopMs',l:'Hit-stop',r:[0,200,10]},
   {k:'screenShake',l:'Screen shake',c:1,h:'When a vehicle hits a player'},
   {k:'shakeIntensity',l:'Shake intensity',r:[0.2,2.5,0.1]}]},
  {s:'Kill credit',rows:[
   {k:'fxKillCredit',l:'Show who pushed',c:1,h:'+KO stamp on the pusher\'s card, "pushed by" under the victim\'s'}]},
  {s:'While dead',rows:[
   {k:'fxCountdownRing',l:'Countdown ring',c:1,h:'Around the spawn'}]},
  {s:'Respawn',rows:[
   {k:'fxRespawn',l:'Respawn cues',c:1,h:'Warning pulse and ticks, drop-in, landing ring'},
   {k:'respawnWarnTime',l:'Warning before respawn',r:[0.2,1.5,0.1]},
   {k:'dropInTime',l:'Drop-in time',r:[0.1,0.8,0.05]},
   {k:'fxProtectBubble',l:'Protection bubble',c:1,h:'Pops on leaving the spawn'}]},
  {s:'HUD & controller',rows:[
   {k:'fxCardFeedback',l:'Card feedback',c:1,h:'Card shakes on death, respawn bar, flash on respawn'},
   {k:'rumble',l:'Gamepad rumble',c:1,h:'Victim strong, pusher light, respawn light'},
   {k:'rumbleIntensity',l:'Rumble intensity',r:[0.1,1,0.1]}]}]},
{id:'slapstick',g:'feel',name:'Slapstick',pv:['slapPreview'],secs:[
  {s:'Gore',rows:[
   {k:'goreLevel',l:'Gore level',o:[[0,'Off'],[1,'Cartoon'],[2,'Full']]},
   {k:'partLife',l:'Part lifetime',r:[2,15,0.5]},
   {k:'partPickRefresh',l:'Pick-up restarts lifetime',c:1,h:'X39.04: picking up a part restarts its lifetime'},
   {k:'poolFade',l:'Blood pool fade',r:[2,30,1]},
   {k:'footprints',l:'Bloody footprints',c:1,h:'After walking through a pool; Full gore'},
   {k:'footprintFade',l:'Footprint fade',r:[1,10,0.5],n:'footprints'},
   {k:'maxParts',l:'Max live parts',r:[8,96,4]}]},
  {s:'Physics',rows:[
   {k:'ragdollBounce',l:'Ragdoll bounciness',r:[0,0.8,0.05]},
   {k:'groundFriction',l:'Ground friction',r:[0.5,10,0.5]},
   {k:'kickStrength',l:'Kick strength',r:[0,600,20],h:'Walking into a part'},
   {k:'puntStrength',l:'Punt strength',r:[0,1200,40],h:'Strike a part'},
   {k:'throwSpeed',l:'Part throw speed',r:[200,1400,40]}]},
  {s:'Part damage',h:'X39.05',rows:[
   {k:'partDamage',l:'Part damage',r:[0,100,1],h:'A thrown or punted part, until its first bounce'},
   {k:'crownDamage',l:'Crown damage',r:[0,150,1]},
   {k:'crownDurability',l:'Crown durability',r:[1,10,1],h:'Player hits before it breaks'},
   {k:'partHitFlinch',l:'Victim flinch',r:[0,1,0.05]},
   {k:'partHitKnockback',l:'Knockback',r:[0,1500,25]},
   {note:'Parts and eyeballs break on any player hit; the crown cracks and lasts until it breaks or the round ends. Block absorbs a part for the light-strike stamina cost; a parry sends it back.'}]},
  {s:'Comedy',rows:[
   {k:'reactions',l:'Survivor reactions',c:1,h:'Living players near a death pull a horror face'},
   {k:'reactionRadius',l:'Reaction radius',r:[60,400,10],n:'reactions'},
   {k:'irisOut',l:'Iris-out',c:1,h:'On the winner at round end'},
   {k:'moralCard',l:'Moral of the story',c:1,h:'On the results, by the round\'s most common death'},
   {k:'voiceBlips',l:'Gibberish voices',c:1,h:'Squeaky voices on hits, deaths and bonks'}]}]},
{id:'trash',g:'feel',name:'Trash Talk',pv:['tauntPreview'],secs:[
  {s:'Taunts',h:'D-pad (one per direction) · keyboard Y or K (a random one)',rows:[
   {k:'tauntLevel',l:'Taunt level',o:[[0,'Off'],[1,'Cheeky'],[2,'Rude']]},
   {k:'tauntDuration',l:'Taunt length',r:[0.3,2,0.05],h:'Open to hits'},
   {k:'tauntMoveSlow',l:'Slow while taunting',r:[0,1,0.05],h:'0: full speed; 100%: rooted, as X39.07'}]},
  {s:'Pumped',h:'What a finished taunt earns (all 0: no reward, as X39.07)',rows:[
   {k:'tauntStamina',l:'Stamina refill',r:[0,1,0.05]},
   {k:'tauntDamageBuff',l:'Damage bonus',r:[0,2,0.05],h:'Damage dealt while pumped'},
   {k:'tauntDefenceBuff',l:'Damage reduction',r:[0,0.9,0.05],h:'Damage taken while pumped, from every source, cars too'},
   {k:'tauntBuffTime',l:'Pumped time',r:[1,10,0.5],n:'rewards'},
   {k:'tauntRewardCooldown',l:'Reward cooldown',r:[0,20,0.5],n:'rewards',h:'Taunts inside it earn nothing'},
   {note:'A hit, grab, part or car mid-taunt cancels the reward, and so does pressing Push, an attack, Grab or the ability. Countdown taunts earn nothing. Pumped doesn\'t stack; a new one restarts the timer.'},
   {note:'Rude: bleeped swears, a mosaic-censored middle finger and bum, a throat slash. Cheeky: raspberries, a thumbs-down, a butt wiggle. Hitting a taunter scores a SHUT IT!'}]},
  {s:'Election Day',rows:[
   {k:'introCard',l:'Intro card',c:1,h:'Before each match: the zone is the Mayor\'s Seal'}]}]},
{id:'indicators',g:'feel',name:'Indicators',pv:['indicatorPreview','guardCuePreview','hallPreview'],secs:[
  {s:'HUD',h:'C8 indicator language',pv:'indicatorPreview',rows:[
   {k:'hudStyle',l:'Player state',o:[['critter','On-critter'],['cards','X39.09 cards']]},
   {el:'hudStyleDesc'},
   {k:'indicatorVisibility',l:'Guard meter',o:[['contextual','Contextual'],['always','Always']],n:'critterHud'},
   {note:'Contextual shows the guard icon (or X39.13\'s arc) only while the meter isn\'t full, or is locked or cooling. Always keeps it on every critter.',n:'critterHud'}]},
  {s:'Guard cues',h:'X39.14',pv:'guardCuePreview',rows:[
   {k:'guardCue',l:'Guard cue',o:[['x39.14','X39.14 icon'],['x39.13','X39.13 arc']],n:'critterHud'},
   {el:'guardCueDesc',n:'critterHud'},
   {k:'guardIconScale',l:'Guard icon size',r:[0.6,2,0.1],n:'guard14'},
   {k:'fxReadyShake',l:'Ready shake',c:1,n:'guard14',h:'The critter shakes itself off as the guard comes back'},
   {k:'fxFullSparkle',l:'Full sparkle',c:1,n:'guard14',h:'A sparkle on the icon and a soft tick'},
   {k:'fxBrokenDazed',l:'Broken look',c:1,n:'guard14',h:'Dazed eyes and sway under pale stars; gold stars stay parry stun'},
   {k:'fxExhaustedLook',l:'Exhausted look',c:1,n:'guard14',h:'A pale body, tired eyes and tongue, sweat and leaking wisps'},
   {note:'The crack follows Block\'s push cost (Block & Parry): a cracked guard won\'t take a push. Broken and Exhausted last as long as the lockout. Ready fires only after a lockout or a Cooldown-mode cooldown.',n:'guard14'}]},
  {s:'Health',h:'X39.13',pv:'hallPreview',rows:[
   {k:'hpCue',l:'HP cue',o:[['body','Body only'],['ring','Floor HP ring'],['bar','Health bar']],n:'critterHud'},
   {el:'hpCueDesc',n:'critterHud'},
   {k:'hpTier1',l:'Injury tier 1',r:[5,100,5],h:'Below this % health'},
   {k:'hpTier2',l:'Injury tier 2',r:[5,100,5],h:'Below this % health'},
   {k:'hpTier3',l:'Injury tier 3 + danger',r:[5,100,5],h:'Tier 3 and the danger zone, below this % health'},
   {k:'hurtDarken',l:'Body darkening at 0 HP',r:[0,60,5]},
   {k:'hurtDroop',l:'Droop strength',r:[0,2,0.1],h:'×1: the full slump at 0 HP'},
   {note:'Every lost point darkens the body and deepens its droop; the injury marks arrive at each tier, and the danger zone adds panting and a weary sway. Body changes need Injury look (Combat) and apply under'}]}]},
{id:'quality',g:'view',name:'Quality',pv:[],secs:[
  {s:'Quality',rows:[
   {a:'quality'},
   {el:'qualityDesc'},
   {k:'autoLatePct',l:'Auto: drop to Low above',r:[2,50,1],n:'autoQ',h:'Late frames, in percent'},
   {k:'autoWindow',l:'Auto: window',r:[1,10,0.5],n:'autoQ',h:'Two windows in a row over the limit drop to Low'},
   {k:'lowRenderScale',l:'Low: render scale',r:[0.5,1,0.05],n:'r3d',h:'3D render scale on Low; the pinned overlay stays sharp'}]}]},
{id:'camera',g:'view',name:'Camera',pv:['cameraPreview'],secs:[
  {s:'3D camera',rows:[
   {note:'One fixed camera shared by everyone during play. Outside play (round ends, the match win, the menus) it may move. The preview shows a 1920×1080 window: the dashed box is the arena box the 2D layout gi'},
   {k:'cameraZoom',l:'Camera zoom',r:[0.8,1.8,0.05],h:'Past the arena box; the play area\'s ends may pass under the side cards'},
   {k:'cameraPitch',l:'Camera pitch',r:[35,80,1]},
   {k:'cameraFov',l:'Camera field of view',r:[12,45,1]},
   {k:'cameraMargin',l:'Camera margin',r:[-120,200,10]}]}]},
{id:'debug',g:'view',name:'Debug',pv:[],secs:[
  {s:'Debug',rows:[
   {k:'debugOverlay',l:'Debug overlay',c:1,h:'F3 toggles it during play'},
   {k:'fxLungeAim',l:'Lunge aim while charging',c:1,h:'Debug; always on with the debug overlay'}]},
  {s:'Latency & diagnostics',rows:[
   {k:'lowLatencyCanvas',l:'Low-latency canvas',c:1,h:'Experimental: frames may tear, and Chrome may not grant it; the F2 overlay says'},
   {k:'perfOverlay',l:'Performance overlay',c:1,h:'F2 toggles it anywhere'}]}]},
{id:'log',g:'view',name:'Playtest Log',pv:[],secs:[
  {s:'Session log',rows:[
   {el:'logStatus'},
   {el:'logExport'},
   {k:'logAutoSave',l:'Auto-save each match',c:1,h:'A JSON download when a match ends or is quit. Chrome asks once to allow multiple downloads'}]},
  {s:'Player ratings',rows:[
   {k:'logRatings',l:'Player ratings',c:1,h:'After each match, before the awards, every player rates it 1–5 on their own controls. 20 s, skippable; scores are never shown in the game'}]},
  {s:'Events',rows:[
   {k:'nearMissRadius',l:'Near-miss radius',r:[0,100,5],h:'A car passing this close without touching'},
   {note:'Markers, any time: F7 good · F8 bad · F9 bug, or L3 + R3 together on a gamepad during a match. A marker keeps the 5 s of events before it.'}]}]});
