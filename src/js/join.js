function show(id){$$('.screen').forEach(x=>x.classList.toggle('active',x.id===id));document.body.classList.toggle('live',id==='game');
 document.body.classList.toggle('mmshow',id==='mainMenu');if(typeof drawExt==='function')drawExt();if(id!=='join'){$('#tipsOverlay')?.classList.remove('open');
 $('#controlsOverlay')?.classList.remove('open');dropRules();csDropOpt()}if(id==='mainMenu')startMainMenu()}
function clamp(v,a,b){return Math.max(a,Math.min(b,v))}function len(x,y){return Math.hypot(x,y)}function norm(x,y){let l=len(x,y)||1;return{x:x/l,y:y/l}}
function beep(freq=400,dur=.07,type='square',vol=.04,delay=0){if(!audioOn)return;try{audioCtx??=new(window.AudioContext||window.webkitAudioContext)();
 let o=audioCtx.createOscillator(),g=audioCtx.createGain(),t=audioCtx.currentTime+delay;o.type=type;o.frequency.value=freq;g.gain.setValueAtTime(vol,t);
 g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g).connect(busFor(audioRoute));o.start(t);o.stop(t+dur)}catch{}}
// UI cues: rising blip to join, falling to leave.
function joinBlip(joining){if(joining){beep(520,.07,'triangle',.05);beep(780,.09,'triangle',.05,.07)}else{beep(520,.07,'triangle',.04);beep(330,.1,'triangle',.04,.07)}}
function toast(s,ms=1700,html){let e=$('#toast');e[html?'innerHTML':'textContent']=s;e.classList.add('show');clearTimeout(e.t);e.t=setTimeout(()=>e.classList.remove('show'),ms)}
function keycaps(list,pad){return list.map(k=>pad&&EXP.padIcons&&PAD_ICO[k]?padIco(k):`<i class="key${k.length>1?' wide':''}${pad&&['A','B','X','Y'].includes(k)?' round':''}">${k}</i>`).join('')}
// A joined entry's glyphs for one action: Push, Ability, Light (the tutorial toggle) or Move.
function entryGlyph(j,what){if(j.type==='pad')return what==='push'?['A']:what==='ability'?abilityGlyph(j):what==='light'?['X']:what==='grab'?['LB']:what==='move'?PAD_GLYPHS.move:['?'];return keysets[j.keyset].glyphs[what]}
// Lobby. A joined entry is {type, keyset|pad, slot, ability, sp, ready, tut}. Colour, name and spawn stay with the
// slot; the character (sp) is the player's pick, starting on the slot's own animal. On a joined card: ◀▶ (A/D, ←/→,
// D-pad or a stick flick) changes character, ▲▼ (W/S, ↑/↓, D-pad) switches loadout, Light or X switches the tutorial,
// Push or A toggles ready, and Ability or B unreadies, then leaves. Ready locks both picks; a ready player's Light or X
// cycles the shared traffic mode instead. With 2+ players joined and all ready, holding Start, Enter or the Start
// button for startHoldTime starts the match; releasing resets the bar, and any join, leave or unready during the hold
// refuses it until the hold is released.
function freeSlot(){return [0,1,2,3].find(i=>!joined.some(x=>x.slot===i))}
function newEntry(entry){let slot=freeSlot();return{...entry,slot,ability:'block',sp:AV_SPECIES[slot],ready:false,tut:false,...mashOn()&&{buf:true}}}
// Card prompt: one line with the player's own keys for what Push and their ability do right now.
function cardPrompt(j){let pad=j.type==='pad',ab=ABILITIES[j.ability].label,push=keycaps(entryGlyph(j,'push'),pad),abil=keycaps(entryGlyph(j,'ability'),pad);
 if(j.ready&&mashOn())return `<span class="pp">${abil}<span><b>${ab}</b> to unready</span></span><em>·</em><span class="pp">${keycaps(entryGlyph(j,'grab'),pad)}<span><b>Grab</b> match rules</span></span>`;
 return j.ready?`<span class="pp">${abil}<span><b>${ab}</b> to unready</span></span><em>·</em><span class="pp">${keycaps(entryGlyph(j,'light'),
  pad)}<span><b>Light</b> traffic</span></span><em>·</em><span class="pp">${keycaps(entryGlyph(j,'grab'),
  pad)}<span><b>Grab</b> mode</span></span>`:`<span class="pp">${push}<span><b>${DUEL?'Jump':'Push/Dash'}</b> to ready</span></span><em>·</em><span class="pp">${abil}<span><b>${ab}</b> to leave</span></span>`}
function joinPrompt(){let ks=[0,1].filter(i=>!joined.some(x=>x.type==='keyboard'&&x.keyset===i)).map(i=>keysets[i].glyphs.push[0]);return `<span class="pp">${keycaps(ks)}<i class="key round">A</i><span><b>${DUEL?'Jump':'Push/Dash'}</b> to join</span></span>`}
// Only cards whose markup changed are replaced, so one player's change never restarts another card's portrait or pop-in.
const joinCardHTML=[];
// Joined card: the tag, the loadout chip and the tutorial chip on top; a large animated full-body critter (drawn by
// drawCardCritter, with a READY! stamp once ready) over the species picker, the name, the device and the prompt line.
// An empty slot shows a bobbing grey silhouette and the join prompt.
function renderJoin(){if(csOn()){csRender();return}let now=performance.now(),grid=$('#joinGrid');for(let i=0;i<4;i++){let j=joined.find(x=>x.slot===i),pc=colors[i],[tag,
 name]=names[i].split(' '),html;if(j){let pad=j.type==='pad',lock=j.ready?' disabled':'';
 html=`<article class="slot joined${j.ready?' ready':''}" data-slot="${i}" style="--pc:${pc}"><span class="ptag">${tag}</span><button type="button" class="loadout${j.flipT&&now-j.flipT<300?' flip':''}" data-slot="${i}" title="Switch with D-pad ▲▼, W/S or ↑/↓ (or click)"${lock}><i>▲</i>${ABILITIES[j.ability].label.toUpperCase()}<i>▼</i></button><button type="button" class="tut-chip${j.tut?' on':''}" data-slot="${i}" title="Tutorial bubbles in the first round (Light or X; click)"${lock}>${keycaps(entryGlyph(j,
 'light'),pad)}Tutorial ${j.tut?'on':'off'}</button>${mashOn()?`<button type="button" class="tut-chip buf-chip${j.buf!==false?' on':''}" data-slot="${i}" title="Input buffer: a press made while busy fires as soon as you can act (Grab; click)"${lock}>${keycaps(entryGlyph(j,'grab'),pad)}Buffer ${j.buf!==false?'on':'off'}</button>`:''}
  <div class="critter-wrap"><canvas class="critter" data-slot="${i}" data-sp="${j.sp}" data-state="${j.ready?'ready':'idle'}"></canvas>
  <div class="ready-stamp">Ready!</div></div><span class="species${j.spT&&now-j.spT<300?' flip':''}"><button type="button" class="sp-arrow" data-slot="${i}" data-dir="-1" title="Previous character"${lock}>◀</button><b>${j.sp.toUpperCase()}</b><button type="button" class="sp-arrow" data-slot="${i}" data-dir="1" title="Next character"${lock}>▶</button></span>
  <div class="pname">${name}</div><div class="device">${pad?`Gamepad ${j.pad+1}`:keysets[j.keyset].label}</div><button type="button" class="prompt" data-slot="${i}" title="Toggle ready (click)">${cardPrompt(j)}</button></article>`}
 else html=`<article class="slot" data-slot="${i}" style="--pc:${pc}"><span class="ptag">${tag}</span>
  <div class="critter-wrap"><canvas class="critter" data-slot="${i}" data-sp="${AV_SPECIES[i]}" data-state="sil"></canvas></div><div class="pname">${name}</div>
  <div class="prompt join-prompt">${joinPrompt()}</div></article>`;
 if(joinCardHTML[i]===html&&grid.children[i])continue;joinCardHTML[i]=html;let t=document.createElement('template');t.innerHTML=html;
  if(grid.children[i])grid.children[i].replaceWith(t.content.firstElementChild);else grid.append(t.content.firstElementChild)}updateStartButton();
  renderTrafficChip();if(controlsOpen())renderControls()}
// Play and Character Select open the join screen.
function openJoin(){show('join');renderJoin()}
// Why the match cannot start yet ('' when it can).
function lobbyBlocker(){if(rulesOpen())return 'Close match rules first';if(csOn()&&opt.open)return 'Close options to start';if(DUEL&&joined.length<duelMinPlayers())return settings.duelDummy?'Join first':'Need 2 players';if(DUEL&&joined.length>DUEL_MAX)return '1v1: two fighters at most';if(!DUEL&&joined.length<2)return 'Need 2+ players';let wait=joined.filter(j=>!j.ready).sort((a,b)=>a.slot-b.slot).map(j=>csOn()?csBadge(j.slot):names[j.slot].split(' ')[1]);return wait.length?`Waiting: ${wait.join(', ')} not ready`:''}
// Start circle: greyed out with the reason until everyone is ready; then it shows the player count and fills from the
// bottom while held (drawStartCircle).
function updateStartButton(){let b=$('#startBtn'),why=lobbyBlocker(),hold=settings.startHoldTime>0;b.disabled=!!why;
 $('#startBig').textContent=why?'WAIT':hold?'HOLD':'START';$('#startSmall').textContent=why?why.replace(/ not ready$/,''):`${joined.length} players`;
 $('#startPrompt').innerHTML=`${hold?'Hold':'Press'} <i class="key wide">Enter</i> or <i class="key wide">Start</i>`;$('#startPrompt').classList.toggle('pulse',
 !why)}
function joinKeyboard(set){if(joined.length>=(DUEL?DUEL_MAX:4)||joined.some(x=>x.type==='keyboard'&&x.keyset===set))return;joined.push(newEntry({type:'keyboard',keyset:set}));joinBlip(true);lobbyChanged()}
function joinPad(pad){if(joined.length>=(DUEL?DUEL_MAX:4)||joined.some(x=>x.type==='pad'&&x.pad===pad))return;joined.push(newEntry({type:'pad',pad}));joinBlip(true);lobbyChanged()}
function toggleReady(j){if(!joined.includes(j))return;j.ready=!j.ready;if(j.ready){beep(660,.06,'triangle',.05);beep(990,.1,'triangle',.05,.06)}else{beep(560,.06,'triangle',.04);beep(380,.09,'triangle',.04,.06)}lobbyChanged()}
// Ability or B: a ready player unreadies first; a second press leaves.
function backOut(j){if(!joined.includes(j))return;if(j.ready){toggleReady(j);return}joined=joined.filter(x=>x!==j);joinBlip(false);lobbyChanged()}
function lockedBeep(){beep(220,.05,'square',.03)}
// Light or X switches the player's tutorial bubbles; locked while ready, like the other picks. Once ready it cycles the
// traffic mode.
function toggleTutorial(j){if(!joined.includes(j))return;if(j.ready){if(mashOn())lockedBeep();else cycleTraffic();return}j.tut=!j.tut;renderJoin();beep(j.tut?740:520,.06,'triangle',.045);beep(j.tut?990:390,.07,'triangle',.04,.05)}
function stepCharacter(j,d){if(!joined.includes(j))return;if(j.ready){lockedBeep();return}j.sp=AV_SPECIES[(AV_SPECIES.indexOf(j.sp)+d+AV_SPECIES.length)%AV_SPECIES.length];j.spT=performance.now();renderJoin();beep(d>0?640:540,.05,'triangle',.04);beep(d>0?820:700,.06,'triangle',.035,.04)}
// Switches a joined player's loadout between Block and Phase. Loadouts last until the player leaves or the page reloads.
function flipLoadout(j){if(!joined.includes(j))return;if(j.ready){lockedBeep();return}j.ability=j.ability==='phase'?'block':'phase';j.flipT=performance.now();renderJoin();beep(j.ability==='phase'?700:460,.06,'triangle',.045);beep(j.ability==='phase'?930:610,.07,'triangle',.04,.05)}
// Cycles the shared traffic mode, Classic → Steady → Waves → Random. It writes settings.trafficMode, the value the
// Settings screen shows, and like any lobby change it refuses a hold under way. The chip also takes a click once
// someone is ready.
const TRAFFIC_RULES={classic:'Taxis, ice-cream trucks and sports cars stream down every lane · sport lanes are fastest · a hit throws you',
 steady:'Taxis, ice-cream trucks and sports cars stream down every lane · trucks hit hardest',
 waves:'Taxis, ice-cream trucks and sports cars come in rushes · trucks hit hardest · a horn and red tunnels warn',
 random:'Taxis, ice-cream trucks and sports cars come in rushes of any pattern · trucks hit hardest · a horn and red tunnels warn'};
let trafficFlip=false;
function cycleTraffic(){settings.trafficMode=TRAFFIC_MODES[(TRAFFIC_MODES.indexOf(settings.trafficMode)+1)%TRAFFIC_MODES.length];trafficFlip=true;let i=TRAFFIC_MODES.indexOf(settings.trafficMode);beep(520+i*110,.06,'triangle',.045);beep(700+i*130,.08,'triangle',.04,.05);lobbyChanged()}
// A ready player's Grab cycles the shared grab mode, Snap → Current → None, the value the Settings screen shows.
let grabFlip=false;
function cycleGrabMode(){settings.grabMode=GRAB_MODES[(GRAB_MODES.indexOf(settings.grabMode)+1)%GRAB_MODES.length];grabFlip=true;let i=GRAB_MODES.indexOf(settings.grabMode);beep(460+i*120,.06,'square',.035);beep(620+i*140,.08,'triangle',.04,.05);lobbyChanged()}
function renderGrabChip(){let b=$('#grabChip');if(!b)return;let armed=joined.some(j=>j.ready);b.classList.toggle('armed',armed);
 $('#grabName').textContent=grabLabel().toUpperCase()+(settings.grabGuardOnly&&!grabNone()?' · GUARD':'');
 $('#grabDesc').textContent=GRAB_INFO[settings.grabMode].desc;
 $('#grabHint').innerHTML=armed?'<b>Grab</b> when ready to switch':'Ready up, then <b>Grab</b> to switch';if(grabFlip){grabFlip=false;
 b.classList.remove('flip');void b.offsetWidth;b.classList.add('flip')}}
function renderTrafficChip(){renderGrabChip();renderRulesChip();let b=$('#trafficChip'),armed=joined.some(j=>j.ready);b.classList.toggle('armed',armed);
 $('#trafficName').textContent=trafficLabel().toUpperCase();$('#trafficDesc').textContent=TRAFFIC_INFO[settings.trafficMode].desc;
 $('#trafficHint').innerHTML=armed?'<b>Light</b> when ready to switch':'Ready up, then <b>Light</b> to switch';
 $('#trafficRule').textContent=TRAFFIC_RULES[settings.trafficMode];if(trafficFlip){trafficFlip=false;b.classList.remove('flip');void b.offsetWidth;
 b.classList.add('flip')}}
// A join, leave or ready change: redraw, and refuse a hold already under way.
function lobbyChanged(){renderJoin();if(startHold.on)refuseStart(lobbyBlocker()||'Lobby changed · hold again')}
function lobbyKey(set,code){if(csOn()){csLobbyKey(set,code);return}if(rulesKey(set,code))return;let k=keysets[set],j=joined.find(x=>x.type==='keyboard'&&x.keyset===set);
 if(!j){if(code===k.push||k.keys.includes(code))joinKeyboard(set);return}
 if(code===k.push)toggleReady(j);else if(code===k.ability)backOut(j);else if(code===k.move.left)stepCharacter(j,-1);else if(code===k.move.right)stepCharacter(j,
  1);else if(code===k.move.up||code===k.move.down)flipLoadout(j);else if(code===k.grab)joinGrabPress(j,'kb:'+set)
  else if(code===k.light)toggleTutorial(j)}
// Main menu, after Boomerang Fu's title screen in the town's own style: cream paper; a tilted, torn-edged painted
// band of the pastel town that slides in, its houses and road drifting for a slight parallax; the chunky FROGXEL logo
// with the build's ribbon (BUILD.name); a random hero critter breaking the band's lower edge; the other three tumbling
// around it; spinning slapstick debris and drifting sparkles. Every MM_GAG_MIN–MM_GAG_MAX seconds a taxi crosses the
// band's road and bonks a little critter, with a mini comic burst. Pills on the right: Play, Key Bindings, Settings,
// Audio, Anim Lab (kungfu-combat). Hover, the arrows, either keyboard's up and down, any pad's D-pad or stick select; Enter, Space, a Push key, a
// click or A presses. The critters look at the mouse after it moves, otherwise at the selected pill.
// kungfu-combat: How to Play still teaches King of the Hill, so the duel leaves it out (Controls shows the duel's buttons).
const MENU_ITEMS=(EXP.csRework&&!DUEL?['play','howto','binds','settings','audio']:['play','binds','settings','audio']).filter(m=>!EXP.settingsRework||m!=='audio').concat('lab'),LOOK_IDLE=3000;let menuSel=0,lookAt={x:0,y:0,t:-1e9};const padFlickY={};
const HERO=Math.floor(Math.random()*4),MM_ANGLE=-.16,MM_GAG_MIN=6,MM_GAG_MAX=10;
const mm={t0:0,last:0,look:{},gag:null,sparks:[],bursts:[]};
function hash01(i){let v=Math.sin(i*127.1+311.7)*43758.5453;return v-Math.floor(v)}
function easeOutBack(k){return 1+2.70158*(k-1)**3+1.70158*(k-1)**2}
function lookTarget(){if(performance.now()-lookAt.t<LOOK_IDLE)return lookAt;let b=$$('#mainButtons button')[menuSel];if(!b||!$('#mainMenu').classList.contains('active'))return null;let r=b.getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2}}
