// ---------- Duel settings (kungfu-combat) ----------
// The X42.06 Settings screen on this branch: a Duel tab (group Fighting) with S1's tuning, and the tabs and rows that
// King of the Hill needed hidden (DUEL_HIDDEN; Rules keeps its Lobby section, Controls its Key Bindings button). Runs
// before setx.js indexes SX_TABS. R is the critter's body radius (Settings help: "R").
const DUEL_HIDDEN=new Set(['round','move','push','block','phase','combat','traffic','streets','bounds','death','slapstick','indicators','camera']);
const DUEL_TAB={id:'duel',g:'fighting',name:'Duel',pv:[],secs:[
 {s:'Movement',rows:[
  {k:'duelWalkSpeed',l:'Walk speed',r:[2,12,0.5],b:1,h:'R per second. R is a critter\'s body radius'},
  {k:'duelRunSpeed',l:'Run speed',r:[6,24,0.5],b:1,h:'R per second, once the run starts'},
  {k:'duelCrouchSpeed',l:'Crouch-walk speed',r:[1,8,0.5],b:1,h:'R per second while crouched'},
  {k:'duelAccelTime',l:'Time to run speed',r:[0,0.6,0.05],h:'Seconds from standing to full run speed'},
  {k:'duelStopTime',l:'Time to stop',r:[0,0.4,0.05],h:'Seconds from full run speed to standing'},
  {k:'duelRunDelay',l:'Keyboard walk before running',r:[0,1,0.05],b:1,h:'Seconds a direction key is held before the run starts'},
  {k:'duelRunTilt',l:'Stick tilt that runs',r:[0.5,1,0.05],h:'A tilt this far runs at once; less walks, scaled by the tilt'}]},
 {s:'Jump',rows:[
  {k:'duelJumpHeight',l:'Jump height',r:[0.4,3,0.1],b:1,h:'R from the floor to the feet at the top'},
  {k:'duelJumpTime',l:'Air time',r:[0.3,1.2,0.05],b:1,h:'Seconds from takeoff to landing'},
  {k:'duelAirSteer',l:'Air steer',r:[0,1,0.05],h:'How hard the stick bends a jump, against the ground acceleration'},
  {k:'duelLandTime',l:'Landing squat',r:[0,0.3,0.02],h:'Seconds the landing squat plays when not moving'}]},
 {s:'Crouch and roll',rows:[
  {k:'duelCrouchDown',l:'Crouch time',r:[0.05,0.5,0.05],h:'Seconds to drop into the crouch'},
  {k:'duelCrouchUp',l:'Stand-up time',r:[0.05,0.5,0.05],h:'Seconds to rise from the crouch'},
  {k:'duelSneakSink',l:'Crouch-walk depth',r:[0,1,0.05],h:'1 sinks the crouch-walk to the crouch\'s height; 0 keeps the clip\'s sneak'},
  {k:'duelRollTime',l:'Roll time',r:[0.3,1.2,0.05],b:1,h:'Seconds a roll takes. Crouch pressed while moving rolls'},
  {k:'duelRollDist',l:'Roll distance',r:[2,12,0.5],b:1,h:'R a roll travels, along the clip\'s own burst and ease-out'}]},
 {s:'Animation',rows:[
  {k:'duelCadence',l:'Cadence ×',r:[0.5,3,0.1],b:1,h:'Higher: quicker, shorter steps. Lower: longer, rubbery strides. Planted feet never slide either way'},
  {k:'duelStepLift',l:'Step lift ×',r:[1,5,0.25],h:'How much higher than a human\'s each walking and running step lifts; the chibi\'s short legs need more to read as steps'}]},
 {s:'Camera',rows:[
  {k:'duelCamPitch',l:'Camera pitch',r:[20,70,1],b:1,h:'Degrees below the horizon. The camera never turns'},
  {k:'duelCamMargin',l:'Framing margin',r:[1,6,0.25],h:'R of room kept round each fighter'},
  {k:'duelCamClose',l:'Closest zoom',r:[0.1,0.5,0.01],h:'The most of the view\'s height one critter may fill'},
  {k:'duelCamEase',l:'Camera easing',r:[0,1,0.05],h:'Seconds the camera takes to catch up'}]},
 {s:'Arena',rows:[
  {k:'duelArenaSize',l:'Arena size',r:[16,34,1],b:1,h:'R across the fenced square'},
  {k:'duelDummy',l:'Sparring dummy (dev)',c:1,b:1,h:'One player can start alone against a standing dummy. Also under Match options'},
  {k:'duelDummyAttack',l:'Dummy attacks',o:[['off','Off'],['steady','Steady'],['random','Random']],b:1,h:'Steady strikes every interval while you are in its range; Random waits a random time between the two limits'},
  {k:'duelDummyEvery',l:'Dummy interval',r:[.5,4,.1],b:1,h:'Seconds between the dummy\'s strings (Steady), counted while you are in range'},
  {k:'duelDummyMin',l:'Dummy random from',r:[.3,4,.1],h:'Shortest wait (Random)'},
  {k:'duelDummyMax',l:'Dummy random to',r:[.5,6,.1],h:'Longest wait (Random)'},
  {k:'duelDummyString',l:'Dummy string length',o:[[1,'1: jab'],[2,'2: jab, hook'],[3,'3: full string'],[0,'Random']],b:1,h:'How many hits of the jab, hook, roundhouse string each attack throws'}]},
 {s:'Strikes',rows:[
  {k:'duelSsJab',l:'Jab startup speed',r:[.5,4,.1],b:1,h:'How fast the jab\'s wind-up plays (× the clip). The rest of the move plays at 1×'},
  {k:'duelSsHook',l:'Hook startup speed',r:[.5,4,.1],b:1,h:'How fast the hook\'s wind-up plays (× the clip)'},
  {k:'duelSsKick',l:'Roundhouse startup speed',r:[.5,4,.1],b:1,h:'How fast the roundhouse\'s wind-up plays (× the clip)'},
  {k:'duelChain',l:'String chain point',r:[0,12,1],b:1,h:'Frames after a hit\'s active frames where a queued Attack starts the next hit, cutting the recovery. Attack pressed any time during a hit queues the next'},
  {k:'duelSnapRange',l:'Snap range',r:[2,12,.5],h:'R between body centres within which each hit turns to face the opponent'},
  {k:'duelLungeJab',l:'Jab lunge',r:[0,1.5,.05],h:'R the jab steps forward during its wind-up'},
  {k:'duelLungeHook',l:'Hook lunge',r:[0,1.5,.05],h:'R the hook steps forward'},
  {k:'duelLungeKick',l:'Roundhouse lunge',r:[0,1.5,.05],h:'R the roundhouse steps forward'},
  {k:'duelLiftJab',l:'Jab height lift',r:[0,1.5,.05],b:1,h:'R the jab\'s fist rises toward the head at full reach. Mixamo\'s jab lands at a human\'s shoulder, the critter\'s chest'},
  {k:'duelLiftHook',l:'Hook height lift',r:[0,1.5,.05],h:'R the hook\'s fist rises at full reach'},
  {k:'duelHeadTuck',l:'Crouch head tuck',r:[0,1,.05],b:1,h:'R the head sinks into the shoulders while crouched, so a jab at the head passes over. Mixamo\'s crouch alone lowers the big head only a little'},
  {k:'duelEyesOn',l:'Eyes on the opponent',c:1,b:1,h:'During a strike the head turns toward the opponent (within the neck\'s reach), so the hook does not look away'}]},
 {s:'Hits',rows:[
  {k:'duelHp',l:'Health',r:[40,300,5],b:1,h:'Health per round; it refills each round'},
  {k:'duelDmgJab',l:'Jab damage',r:[0,60,1],b:1,h:'Damage before the zone ×'},
  {k:'duelDmgHook',l:'Hook damage',r:[0,60,1],b:1},
  {k:'duelDmgKick',l:'Roundhouse damage',r:[0,80,1],b:1},
  {k:'duelXHead',l:'Head damage ×',r:[.5,2,.05],h:'Head hits snap the head back'},
  {k:'duelXTorso',l:'Torso damage ×',r:[.5,2,.05],h:'Torso hits fold the chest and slide the body back'},
  {k:'duelXLegs',l:'Legs damage ×',r:[.5,2,.05],h:'Leg hits dip the hips and buckle the leg'},
  {k:'duelStunHead',l:'Head hit-stun',r:[0,1.2,.05],b:1,h:'Seconds the struck fighter cannot act. Longer than the gap to the next hit, a landed jab carries the string'},
  {k:'duelStunTorso',l:'Torso hit-stun',r:[0,1.2,.05],b:1},
  {k:'duelStunLegs',l:'Legs hit-stun',r:[0,1.2,.05],b:1},
  {k:'duelKnockJab',l:'Jab knockback',r:[0,4,.1],h:'R the struck fighter slides back'},
  {k:'duelKnockHook',l:'Hook knockback',r:[0,4,.1]},
  {k:'duelKnockKick',l:'Roundhouse knockback',r:[0,6,.1],h:'The roundhouse ends the exchange with distance'},
  {k:'duelStopHead',l:'Head hit-stop',r:[0,250,5],h:'Milliseconds the game freezes on the hit; shake and rumble scale with the zone'},
  {k:'duelStopTorso',l:'Torso hit-stop',r:[0,250,5]},
  {k:'duelStopLegs',l:'Legs hit-stop',r:[0,250,5]},
  {k:'duelReact',l:'Hit reaction ×',r:[0,2,.05],h:'How far the struck zone is pushed along the hit before it springs back'}]},
 {s:'Knockdown',rows:[
  {k:'duelKdKick',l:'Roundhouse knocks down',c:1,b:1,h:'A landed roundhouse throws the struck fighter into a ragdoll tumble instead of hit-stun'},
  {k:'duelKdJab',l:'Jab knocks down',c:1,h:'Every landed jab knocks down'},
  {k:'duelKdHook',l:'Hook knocks down',c:1,h:'Every landed hook knocks down'},
  {k:'duelRagLaunch',l:'Launch ×',r:[.2,3,.05],b:1,h:'How fast the body flies along the hit: the move\'s knockback (at least 1.5 R) over 0.4 s, times this'},
  {k:'duelRagUp',l:'Launch up',r:[0,3,.05],b:1,h:'R the body pops up off the floor'},
  {k:'duelRagSpin',l:'Spin',r:[0,15,.5],h:'Radians per second the body tumbles about the axis across the hit; a blow to the front lands it on its back'},
  {k:'duelRagBounce',l:'Bounce',r:[0,.9,.05],h:'How much of its fall speed the body keeps off the floor'},
  {k:'duelRagLoose',l:'Limb looseness',r:[0,1,.05],h:'1: limbs flop freely; 0: they spring back to their rest place'},
  {k:'duelRagSettle',l:'Settle time',r:[.3,2,.05],b:1,h:'Seconds until the body comes to rest; the down clock starts then'},
  {k:'duelKoLaunch',l:'KO launch ×',r:[.5,3,.05],h:'A KO\'d body flies this much harder (and spins 1.2× faster)'},
  {k:'duelDownMin',l:'Min down',r:[0,2,.05],b:1,h:'Seconds after the body settles before the fighter can get up; the ring round the floor disc fills over it'},
  {k:'duelDownAuto',l:'Auto get-up',r:[.5,4,.05],b:1,h:'Seconds after the body settles when a fighter who chose nothing gets up in place'},
  {k:'duelGetBack',l:'Get up from back',r:[.3,2,.05],h:'Seconds getting_up_from_back takes (invulnerable). Jump or Crouch gets up in place'},
  {k:'duelGetFront',l:'Get up from front',r:[.3,2.5,.05],h:'Seconds getting_up_from_front takes (invulnerable)'},
  {k:'duelGetRoll',l:'Roll away time',r:[.3,1.2,.05],h:'Seconds the roll away takes (invulnerable). A direction while down rolls along it'},
  {k:'duelGetRollDist',l:'Roll away distance',r:[1,10,.5],b:1,h:'R the roll away travels'},
  {k:'duelGetKick',l:'Get-up kick time',r:[.3,1.5,.05],h:'Seconds kick_up takes. Attack while down; hittable from its active frames on'},
  {k:'duelDmgKickUp',l:'Get-up kick damage',r:[0,60,1],b:1,h:'Damage before the zone ×; no knockdown'},
  {k:'duelKnockKickUp',l:'Get-up kick knockback',r:[0,4,.1],h:'R the struck fighter slides back'},
  {k:'duelLungeKickUp',l:'Get-up kick lunge',r:[0,2,.05],h:'R the get-up kick springs toward the opponent during its wind-up'},
  {k:'duelStompRange',l:'Stomp range',r:[.5,4,.1],b:1,h:'R from you to the downed fighter\'s hips within which Attack stomps'},
  {k:'duelDmgStomp',l:'Stomp damage',r:[0,60,1],b:1,h:'Flat damage (no zone ×); it can KO. One stomp lands per knockdown'},
  {k:'duelSsStomp',l:'Stomp startup speed',r:[.5,4,.1],h:'How fast the stomp\'s wind-up plays (× the clip)'},
  {k:'duelDummyGetup',l:'Dummy get-up',o:[['random','Random'],['place','In place'],['roll','Roll away'],['kick','Kick']],b:1,h:'How the dummy gets up, 0.3 s after Min down'},
  {k:'duelDummyStomps',l:'Dummy stomps',c:1,h:'When you are down within its reach, the dummy\'s rhythm throws the stomp'}]},
 {s:'KO and rounds',rows:[
  {k:'roundWins',l:'Rounds to win',r:[1,5,1],b:1,h:'First to this many round wins takes the match'},
  {k:'duelIntro',l:'Round intro',r:[.5,3,.1],h:'Seconds of ROUND n, then FIGHT!, before each round; nobody moves'},
  {k:'duelKoStop',l:'KO hit-stop',r:[0,600,10],h:'Milliseconds the game freezes on the knockout blow'},
  {k:'duelKoSlow',l:'KO slow motion',r:[0,2,.05],h:'Seconds of slow motion after the knockout'},
  {k:'duelKoSlowX',l:'KO slow motion speed',r:[.1,1,.05],h:'Game speed during the KO slow motion'},
  {k:'duelRoundHold',l:'Round end hold',r:[1,5,.1],h:'Seconds from the KO to the next round. The winner cheers after 0.6 s'}]}]};
{let keep=SX_TABS.filter(t=>!DUEL_HIDDEN.has(t.id));SX_TABS.length=0;SX_TABS.push(...keep);
 let rules=SX_TABS.find(t=>t.id==='rules');if(rules)rules.secs=rules.secs.filter(s=>s.s==='Lobby');
 let ctl=SX_TABS.find(t=>t.id==='controls');if(ctl)for(let s of ctl.secs)s.rows=s.rows.filter(r=>r.btn);
 SX_TABS.splice(Math.max(0,SX_TABS.findIndex(t=>t.g==='fighting'||t.g==='feel')),0,DUEL_TAB)}
