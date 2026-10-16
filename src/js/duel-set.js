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
  {k:'duelDummy',l:'Sparring dummy (dev)',c:1,b:1,h:'One player can start alone against a standing dummy. Also under Match options'}]}]};
{let keep=SX_TABS.filter(t=>!DUEL_HIDDEN.has(t.id));SX_TABS.length=0;SX_TABS.push(...keep);
 let rules=SX_TABS.find(t=>t.id==='rules');if(rules)rules.secs=rules.secs.filter(s=>s.s==='Lobby');
 let ctl=SX_TABS.find(t=>t.id==='controls');if(ctl)for(let s of ctl.secs)s.rows=s.rows.filter(r=>r.btn);
 SX_TABS.splice(Math.max(0,SX_TABS.findIndex(t=>t.g==='fighting'||t.g==='feel')),0,DUEL_TAB)}
