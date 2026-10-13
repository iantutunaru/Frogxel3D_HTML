function show(id){$$('.screen').forEach(x=>x.classList.toggle('active',x.id===id));document.body.classList.toggle('live',id==='game');
 document.body.classList.toggle('mmshow',id==='mainMenu');if(typeof drawExt==='function')drawExt();if(id==='mainMenu')startMainMenu()}
function clamp(v,a,b){return Math.max(a,Math.min(b,v))}function len(x,y){return Math.hypot(x,y)}function norm(x,y){let l=len(x,y)||1;return{x:x/l,y:y/l}}
function beep(freq=400,dur=.07,type='square',vol=.04,delay=0){if(!audioOn)return;try{audioCtx??=new(window.AudioContext||window.webkitAudioContext)();
 let o=audioCtx.createOscillator(),g=audioCtx.createGain(),t=audioCtx.currentTime+delay;o.type=type;o.frequency.value=freq;g.gain.setValueAtTime(vol,t);
 g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g).connect(busFor(audioRoute));o.start(t);o.stop(t+dur)}catch{}}
// UI cues: rising blip to join, falling to leave.
function joinBlip(joining){if(joining){beep(520,.07,'triangle',.05);beep(780,.09,'triangle',.05,.07)}else{beep(520,.07,'triangle',.04);beep(330,.1,'triangle',.04,.07)}}
function toast(s,ms=1700){let e=$('#toast');e.textContent=s;e.classList.add('show');clearTimeout(e.t);e.t=setTimeout(()=>e.classList.remove('show'),ms)}
function keycaps(list,pad){return list.map(k=>`<i class="key${k.length>1?' wide':''}${pad&&['A','B','X','Y'].includes(k)?' round':''}">${k}</i>`).join('')}
// Joined entries, made when a player enlists in the bootcamp (bootJoin). An entry is {type, keyset|pad, slot, ability,
// sp, ready, tut}. Colour, name and spawn stay with the slot; the character (sp) starts on the slot's own animal and the
// loadout on Block, and the bootcamp can change both. ready is set as the match starts; tut stays off (tutorial bubbles
// follow settings.tutorialBubbles) and is kept for the results JSON.
function freeSlot(){return [0,1,2,3].find(i=>!joined.some(x=>x.slot===i))}
function newEntry(entry){let slot=freeSlot();return{...entry,slot,ability:'block',sp:AV_SPECIES[slot],ready:false,tut:false}}
// Why the match cannot start yet ('' when it can); startMatch checks it.
function lobbyBlocker(){if(joined.length<2)return 'Need 2+ players';let wait=joined.filter(j=>!j.ready).sort((a,b)=>a.slot-b.slot).map(j=>names[j.slot].split(' ')[1]);return wait.length?`Waiting: ${wait.join(', ')} not ready`:''}
function lockedBeep(){beep(220,.05,'square',.03)}
// The bootcamp's levers cycle the shared traffic mode, Classic → Steady → Waves → Random, and the shared grab mode,
// Snap → Current → None. Each writes the setting the Settings screen shows; the lever's placard shows it.
function cycleTraffic(){settings.trafficMode=TRAFFIC_MODES[(TRAFFIC_MODES.indexOf(settings.trafficMode)+1)%TRAFFIC_MODES.length];let i=TRAFFIC_MODES.indexOf(settings.trafficMode);beep(520+i*110,.06,'triangle',.045);beep(700+i*130,.08,'triangle',.04,.05)}
function cycleGrabMode(){settings.grabMode=GRAB_MODES[(GRAB_MODES.indexOf(settings.grabMode)+1)%GRAB_MODES.length];let i=GRAB_MODES.indexOf(settings.grabMode);beep(460+i*120,.06,'square',.035);beep(620+i*140,.08,'triangle',.04,.05)}
// Main menu, after Boomerang Fu's title screen in the town's own style: cream paper; a tilted, torn-edged painted
// band of the pastel town that slides in, its houses and road drifting for a slight parallax; the chunky FROGXEL logo
// with the build's ribbon (BUILD.name); a random hero critter breaking the band's lower edge; the other three tumbling
// around it; spinning slapstick debris and drifting sparkles. Every MM_GAG_MIN–MM_GAG_MAX seconds a taxi crosses the
// band's road and bonks a little critter, with a mini comic burst. Pills on the right: Play, Key Bindings, Settings,
// Audio. Hover, the arrows, either keyboard's up and down, any pad's D-pad or stick select; Enter, Space, a Push key, a
// click or A presses. The critters look at the mouse after it moves, otherwise at the selected pill.
const MENU_ITEMS=['play','binds','settings','audio'],LOOK_IDLE=3000;let menuSel=0,lookAt={x:0,y:0,t:-1e9};const padFlickY={};
const HERO=Math.floor(Math.random()*4),MM_ANGLE=-.16,MM_GAG_MIN=6,MM_GAG_MAX=10;
const mm={t0:0,last:0,look:{},gag:null,sparks:[],bursts:[]};
function hash01(i){let v=Math.sin(i*127.1+311.7)*43758.5453;return v-Math.floor(v)}
function easeOutBack(k){return 1+2.70158*(k-1)**3+1.70158*(k-1)**2}
function lookTarget(){if(performance.now()-lookAt.t<LOOK_IDLE)return lookAt;let b=$$('#mainButtons button')[menuSel];if(!b||!$('#mainMenu').classList.contains('active'))return null;let r=b.getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2}}
