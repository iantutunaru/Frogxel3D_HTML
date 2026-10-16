// X42.02 (csRework): character select in three rows, Match options with Save, and How to Play on the main menu.
// Built on X42.01 (its build turns mashMelee on too). Both screens sit on a 1920×1080 stage scaled to fit the window.
// Row 1: a soft colour circle per slot with its badge and 3D critter, two ability tiles under it. A joined player picks
// in two steps: ◀▶ picks the critter, Ⓐ/Push moves to the ability step, ◀▶ picks Block or Phase, Ⓐ again readies;
// Ⓑ/the ability key steps back (ready → ability → critter → leave). Row 2: hold Ⓐ to start, filling the band; only a
// fresh Ⓐ or Push press by a ready player made once everyone is ready counts (Enter, Start and a mouse hold still work).
// Row 3: the legend. Any joined player's View (pad button 8), Tab or M opens Match options; ◀▶ edit a draft, Ⓐ saves
// it, Ⓑ discards it. The old card markup stays in the page, hidden, so init.js's bindings still find it.
function csOn(){return EXP.csRework}
const CS_W=1920,CS_H=1080,PAD_VIEW=8;
const CS_SHIELD='<svg viewBox="0 0 64 64"><path d="M32 5 54 13v17c0 15-10 25-22 30C20 55 10 45 10 30V13Z" fill="currentColor" stroke="#3a2e3f" stroke-width="4" stroke-linejoin="round"/><path d="M32 14v38M20 25h24" stroke="#3a2e3f" stroke-width="4" stroke-linecap="round" opacity=".35"/></svg>';
const CS_GHOST='<svg viewBox="0 0 64 64"><path d="M14 56V28a18 18 0 0 1 36 0v28l-6-5-6 5-6-5-6 5-6-5Z" fill="currentColor" stroke="#3a2e3f" stroke-width="4" stroke-linejoin="round" stroke-dasharray="7 5"/><circle cx="25" cy="29" r="4" fill="#3a2e3f"/><circle cx="39" cy="29" r="4" fill="#3a2e3f"/></svg>';
const CS_VIEW='<svg viewBox="0 0 32 32"><rect x="5" y="7" width="15" height="12" rx="3" fill="none" stroke="#fff" stroke-width="2.6"/><rect x="11" y="13" width="15" height="12" rx="3" fill="#fff" stroke="#fff" stroke-width="2.6"/></svg>';
const CS_BLOB='<svg class="cx-blob" viewBox="0 0 100 100" aria-hidden="true"><path d="M50 2C75 1 98 20 98 50c0 28-21 48-49 48C22 98 2 77 2 50 2 22 24 3 50 2Z"/></svg>';
// Pad buttons in Xbox names and colours: a, b, x, y round; lb/rb bumpers and lt/rt triggers dark; view; ls the left
// stick (an arrow for dir up/down/left/right); dpad the cross.
const CS_STICK_ROT={up:0,right:90,down:180,left:270},CS_DPAD_D='M12.5 5h7v7.5H27v7h-7.5V27h-7v-7.5H5v-7h7.5Z';
function csBtn(k,dir){if(k==='view')return `<i class="cx-btn view">${CS_VIEW}</i>`;
 if(k==='ls')return `<i class="cx-btn pad"><svg viewBox="0 0 32 32"><g transform="rotate(${CS_STICK_ROT[dir]||0} 16 16)"><circle cx="16" cy="${dir?19:16}" r="6.5" fill="none" stroke="#fff" stroke-width="2.8"/>${dir?'<path d="M16 1.5 23 9.5H9Z" fill="#fff" stroke="#fff" stroke-width="1.4" stroke-linejoin="round"/>':''}</g></svg></i>`;
 if(k==='dpad')return `<i class="cx-btn pad"><svg viewBox="0 0 32 32"><path d="${CS_DPAD_D}" fill="#fff" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/></svg></i>`;
 let shape=/^[lr]b$/.test(k)?'sh':/^[lr]t$/.test(k)?'tr':k;return `<i class="cx-btn ${shape}">${k.toUpperCase()}</i>`}
function csBadge(slot){return 'P'+(slot+1)}

// Stage: every .cx-stage scales uniformly to fit the window, centred. X42.05's 1280×720 .ui-stage fills the same box
// (1.5× the scale). Each stage keeps its scale in _s for the portraits drawn on it.
function csFit(){let S=Math.min(innerWidth/CS_W,innerHeight/CS_H),x=(innerWidth-CS_W*S)/2,y=(innerHeight-CS_H*S)/2,u=S*CS_W/1280;
 for(let st of $$('.cx-stage')){st.style.transform=`translate(${x}px,${y}px) scale(${S})`;st._s=S}
 for(let st of $$('.ui-stage')){st.style.transform=`translate(${x}px,${y}px) scale(${u})`;st._s=u}}

// Builds the new screens once, before init.js binds its handlers: the character select stage beside the hidden old
// markup, the How to Play screen (the tips grid moves into it, keeping its live texts) and its main-menu pill.
function csInit(){if(!csOn())return;let join=$('#join');join.classList.add('csx');
 join.insertAdjacentHTML('beforeend',`<div class="cx-stage"><div id="csxPlayers" class="cx-row1"></div>
  <div id="csxStart" class="cx-row2"><div id="csxFill" class="cx-fill"></div><div id="csxMsg" class="cx-msg"></div><div id="csxSub" class="cx-sub"></div></div>
  <div id="csxLegend" class="cx-row3"></div><div id="csxOpt" class="cx-dim"></div></div>`);
 let rules=$('#tipsOverlay .rules');document.body.insertAdjacentHTML('beforeend',`<section id="howto" class="screen cream csx-how"><div class="cx-stage"><h1 class="cx-title">How to Play</h1>
  <div id="howGrid" class="cx-how"></div><div class="cx-row3"><button type="button" id="howBack" class="cx-leg">${csBtn('b')}Back</button></div></div></section>`);
 $('#howGrid').append(rules);let pick=rules.querySelector('.pick-label');if(pick)pick.textContent='Pick one on character select';
 for(let c of rules.querySelectorAll('canvas.tip-ico')){let n=c.classList.contains('small')?128:256;c.width=n;c.height=n}
 if(!DUEL)$('#mainButtons button[data-menu="play"]').insertAdjacentHTML('afterend','<button type="button" data-menu="howto"><span>How to Play</span></button>');
 $('#howBack').onclick=goMainMenu;
 $('#csxPlayers').onclick=e=>{let b=e.target.closest('[data-act]');if(!b)return;let j=joined.find(x=>x.slot===+b.dataset.slot);if(!j)return;
  if(b.dataset.act==='sp'){if(csStep(j)==='skin')stepCharacter(j,+b.dataset.d)}else csPickAbility(j,b.dataset.ab)};
 $('#csxLegend').onclick=e=>{let b=e.target.closest('[data-leg]');if(!b)return;let a=b.dataset.leg;if(a==='back'){if(joined.length){lockedBeep();EXP.padIcons?toast(`Everyone leaves with ${padIco('B')} first`,1700,true):toast('Everyone leaves with Ⓑ first')}else goMainMenu()}
  else if(a==='opts')csOpenOpt(null);else if(a==='save')csSaveOpt();else if(a==='close')csCloseOpt()};
 $('#csxOpt').onclick=e=>{let r=e.target.closest('.cx-orow');if(!r)return;opt.sel=+r.dataset.i;let a=e.target.closest('[data-d]');if(a)csStepOpt(+a.dataset.d);else csRenderOpt()};
 let st=$('#csxStart');st.onpointerdown=e=>{if(e.button===0)mouseHold=true};for(let ev of ['pointerup','pointerleave','pointercancel'])st.addEventListener(ev,()=>{mouseHold=false});
 addEventListener('resize',csFit);csFit()}

// A joined entry's step: 'skin' until Ⓐ moves it on, then 'ability' (kept after a match, when ready is cleared).
function csStep(j){return j.ready?'ready':j.step||'skin'}
function csConfirm(j){if(j.ready)return;if(csStep(j)==='skin'&&!DUEL){j.step='ability';beep(700,.05,'triangle',.045);beep(930,.07,'triangle',.04,.05);lobbyChanged()}else toggleReady(j)}
function csBack(j){if(j.ready){toggleReady(j);return}if(csStep(j)==='ability'){j.step='skin';beep(560,.05,'triangle',.04);beep(420,.07,'triangle',.035,.05);lobbyChanged();return}
 joined=joined.filter(x=>x!==j);joinBlip(false);lobbyChanged()}
// ◀▶: the critter in the critter step, Block (◀) or Phase (▶) in the ability step.
function csSide(j,d){if(j.ready){lockedBeep();return}if(csStep(j)==='skin'||DUEL){stepCharacter(j,d);return}csPickAbility(j,d<0?'block':'phase')}
function csPickAbility(j,ab){if(j.ready){lockedBeep();return}if(csStep(j)==='skin')j.step='ability';if(j.ability===ab){beep(300,.04,'triangle',.03);renderJoin();return}
 j.ability=ab;beep(ab==='phase'?700:460,.06,'triangle',.045);beep(ab==='phase'?930:610,.07,'triangle',.04,.05);lobbyChanged()}

// Row 1, Row 2's text and Row 3. Only slots whose markup changed are replaced, so no other critter restarts.
const csSlotHTML=[];
function csRender(){if(!$('#csxPlayers'))return;let box=$('#csxPlayers');box.classList.toggle('duo',DUEL);
 for(let i=0;i<(DUEL?DUEL_MAX:4);i++){let j=joined.find(x=>x.slot===i),html;
  if(!j)html=`<div class="cx-pl empty" style="--pc:${colors[i]}"><div class="cx-ring">${CS_BLOB}<canvas class="critter" data-fit="ring" data-slot="${i}" data-sp="${AV_SPECIES[i]}" data-state="sil"></canvas><span class="cx-badge">${csBadge(i)}</span></div><div class="cx-ab"></div></div>`;
  else{let s=csStep(j),tile=(ab,ico)=>`<button type="button" class="cx-tile${j.ability===ab?' on':''}" data-act="ab" data-ab="${ab}" data-slot="${i}">${ico}${ab.toUpperCase()}</button>`,
   arw=(act,d)=>`<button type="button" class="cx-arw ${d<0?'l':'r'}" data-act="${act}" data-d="${d}" data-slot="${i}">${d<0?'◀':'▶'}</button>`;
   html=`<div class="cx-pl step-${s}" style="--pc:${colors[i]}"><div class="cx-ring">${CS_BLOB}<canvas class="critter" data-fit="ring" data-slot="${i}" data-sp="${j.sp}" data-state="${j.ready?'ready':'idle'}"></canvas><span class="cx-badge">${csBadge(i)}</span>${s==='skin'?arw('sp',-1)+arw('sp',1):''}${j.ready?'<div class="cx-stamp">Ready!</div>':''}</div>
   <div class="cx-ab">${DUEL?'':`${s==='ability'?arw('ab',-1):''}${tile('block',CS_SHIELD)}${tile('phase',CS_GHOST)}${s==='ability'?arw('ab',1):''}`}</div></div>`}
  if(csSlotHTML[i]===html&&box.children[i])continue;csSlotHTML[i]=html;let t=document.createElement('template');t.innerHTML=html;
  if(box.children[i])box.children[i].replaceWith(t.content.firstElementChild);else box.append(t.content.firstElementChild)}
 let wait=joined.filter(j=>!j.ready).sort((a,b)=>a.slot-b.slot).map(j=>csBadge(j.slot)),go=!lobbyBlocker(),hold=settings.startHoldTime>0;
 $('#csxMsg').innerHTML=opt.open?'Close options to start':`${hold?'Hold':'Press'} ${csBtn('a')} to start`;$('#csxStart').classList.toggle('go',go&&!opt.open);
 $('#csxSub').textContent=opt.open?'':DUEL&&joined.length===1&&settings.duelDummy&&!wait.length?'1v1 against the sparring dummy':joined.length<(DUEL?duelMinPlayers():2)?(DUEL&&!settings.duelDummy?'Need 2 players':DUEL?'Join to fight':'Need 2+ players'):wait.length?`Waiting for ${wait.join(', ')}`:'';
 $('#csxLegend').innerHTML=opt.open?`<button type="button" class="cx-leg" data-leg="close">${csBtn('b')}Close</button><button type="button" class="cx-leg" data-leg="save">${csBtn('a')}Save</button>`:
  `<button type="button" class="cx-leg" data-leg="back">${csBtn('b')}Back</button><button type="button" class="cx-leg" data-leg="opts">${csBtn('view')}Options</button><span class="cx-leg">${csBtn('a')}Join / Confirm</span>`;
 csFit()}
// Every frame on character select: the band's fill follows the hold.
function csFrame(){let f=$('#csxFill');if(f)f.style.width=`${(startHold.on?holdK:0)*100}%`}

// Hold to start: Enter, Start, a mouse hold, or a ready player's Ⓐ/Push pressed after the lobby became ready.
const csDownAt={};let csArmAt=Infinity;
function csHoldSources(){let now=performance.now();if(lobbyBlocker())csArmAt=Infinity;else if(csArmAt===Infinity)csArmAt=now;let pads=[],fresh=k=>csDownAt[k]>csArmAt;
 for(let g of navigator.getGamepads?.()||[]){if(!g)continue;let j=joined.find(x=>x.type==='pad'&&x.pad===g.index);if(!j)continue;
  if(g.buttons[9]?.pressed||j.ready&&g.buttons[0]?.pressed&&fresh('pad'+g.index))pads.push(j.slot)}
 let kb=joined.some(j=>j.type==='keyboard'&&j.ready&&keys.has(keysets[j.keyset].push)&&fresh('kb'+j.keyset));
 return{any:keys.has('Enter')||keys.has('NumpadEnter')||mouseHold||kb||pads.length>0,pads}}

// Match options: a draft of the rows, saved with Ⓐ or discarded with Ⓑ. owner is 'pad:N', 'kb:N' or null (Tab, M or
// a click: either keyboard drives it).
// kungfu-combat: the duel's options: rounds to win and the dev-only sparring dummy with its rhythm.
const CS_OPT_GROUPS=DUEL?[['Duel',['roundWins','duelDummy','duelDummyAttack']]]:[['Match',['roundWins','roundTimeLimit','trafficMode','grabMode','tutorialBubbles']],['Combat',['inputBuffer','attackOutOfBlock','attackOutOfPhase']]];
const CS_ON_OFF={vals:()=>[true,false],fmt:v=>v?'On':'Off'};
const CS_EXTRA={duelDummy:{label:'Sparring dummy (dev)',...CS_ON_OFF},duelDummyAttack:{label:'Dummy attacks',vals:()=>['off','steady','random'],fmt:v=>({off:'Off',steady:'Steady',random:'Random'})[v]},tutorialBubbles:{label:'Tutorial bubbles',...CS_ON_OFF},...DUEL&&{roundWins:{label:'Rounds to win',vals:()=>[1,2,3,4,5],fmt:v=>`First to ${v}`,desc:()=>'Round wins a fighter needs to take the duel'}},inputBuffer:{label:'Input buffer',...CS_ON_OFF}};
const CS_OPT_ROWS=CS_OPT_GROUPS.flatMap(([g,ks])=>ks.map(k=>({g,k,...(CS_EXTRA[k]||RULE_ROWS.find(r=>r.k===k))})));
let opt={open:false,owner:null,slot:null,sel:0,draft:{},flick:{}};
function csOpenOpt(owner,slot=null){if(opt.open)return;if(!joined.length){lockedBeep();toast('Join first');return}
 Object.assign(opt,{open:true,owner,slot,sel:0,draft:Object.fromEntries(CS_OPT_ROWS.map(r=>[r.k,settings[r.k]]))});
 beep(620,.06,'triangle',.045);beep(860,.08,'triangle',.04,.05);csRenderOpt();lobbyChanged()}
function csCloseOpt(){if(!opt.open)return;opt.open=false;$('#csxOpt').classList.remove('open');beep(560,.06,'triangle',.04);beep(400,.08,'triangle',.035,.05);lobbyChanged()}
function csSaveOpt(){if(!opt.open)return;let changed=CS_OPT_ROWS.filter(r=>opt.draft[r.k]!==settings[r.k]);for(let r of changed)settings[r.k]=opt.draft[r.k];
 opt.open=false;$('#csxOpt').classList.remove('open');beep(880,.06,'triangle',.045);beep(1180,.09,'triangle',.04,.05);
 if(changed.length)toast(`${opt.slot!=null?csBadge(opt.slot)+' saved':'Saved'}: ${changed.map(r=>`${r.label} ${r.fmt(settings[r.k])}`).join(', ')}`,2600);lobbyChanged()}
// Steps the selected row's draft value; a value off the list (from the settings screen) steps to its neighbour.
function csStepOpt(d){let r=CS_OPT_ROWS[opt.sel],vs=r.vals(),cur=opt.draft[r.k],at=vs.indexOf(cur);
 if(at<0){at=d>0?vs.findIndex(v=>v>cur):vs.length-1-[...vs].reverse().findIndex(v=>v<cur);if(at<0||at>=vs.length)at=d>0?0:vs.length-1}else at=(at+d+vs.length)%vs.length;
 opt.draft[r.k]=vs[at];beep(520+at*90,.05,'triangle',.04);csRenderOpt()}
function csMoveOpt(d){opt.sel=(opt.sel+d+CS_OPT_ROWS.length)%CS_OPT_ROWS.length;beep(480,.04,'triangle',.03);csRenderOpt()}
function csRenderOpt(){let box=$('#csxOpt');if(!box)return;box.classList.toggle('open',opt.open);if(!opt.open)return;let pc=opt.slot!=null?colors[opt.slot]:'#94877d',i=0;
 box.innerHTML=`<div class="cx-opt" style="--pc:${pc}"><h2>Match options${opt.slot!=null?`<small>${csBadge(opt.slot)} is choosing</small>`:''}</h2>${CS_OPT_GROUPS.map(([g])=>`<div class="cx-grp">${g}</div>`+
  CS_OPT_ROWS.filter(r=>r.g===g).map(r=>{let k=i++;return `<div class="cx-orow${k===opt.sel?' sel':''}${opt.draft[r.k]!==settings[r.k]?' changed':''}" data-i="${k}"><span>${r.label}</span><span class="v"><button type="button" data-d="-1">◀</button><b>${r.fmt(opt.draft[r.k])}</b><button type="button" data-d="1">▶</button></span></div>`}).join('')).join('')}</div>`}

// Keyboard on character select, before init.js's own handling: Tab or M opens Match options (or closes it without
// saving), C does nothing, Esc closes the panel or, with nobody joined, goes back, and Enter saves an open panel.
function csKeyDown(e){let c=e.code,free=k=>!boundTo(k);
 if(c==='Tab'||c==='KeyM'&&free('KeyM')){e.preventDefault();if(!e.repeat&&!opt.open){let kb=joined.filter(j=>j.type==='keyboard');csOpenOpt(kb.length===1?'kb:'+kb[0].keyset:null,kb.length===1?kb[0].slot:null)}return true}
 if(c==='KeyC'&&free('KeyC')){e.preventDefault();return true}
 if(c==='Escape'){e.preventDefault();if(opt.open)csCloseOpt();else if(!joined.length)goMainMenu();return true}
 if(opt.open&&(c==='Enter'||c==='NumpadEnter')){e.preventDefault();if(!e.repeat)csSaveOpt();return true}
 return false}
// A keyboard set's key on character select (lobbyKey hands it over).
function csLobbyKey(set,code){let k=keysets[set],j=joined.find(x=>x.type==='keyboard'&&x.keyset===set);
 if(opt.open&&(!opt.owner||opt.owner==='kb:'+set)){if(code===k.move.up)csMoveOpt(-1);else if(code===k.move.down)csMoveOpt(1);else if(code===k.move.left)csStepOpt(-1);
  else if(code===k.move.right)csStepOpt(1);else if(code===k.push)csSaveOpt();else if(code===k.ability)csCloseOpt();return}
 if(!j){if(code===k.push||k.keys.includes(code))joinKeyboard(set);return}
 if(code===k.push){if(j.ready)csDownAt['kb'+set]=performance.now();csConfirm(j)}else if(code===k.ability)csBack(j);else if(code===k.move.left)csSide(j,-1);else if(code===k.move.right)csSide(j,1)}
// One pad on character select. Returns true when it left the screen.
function csPad(g,edge){let i=g.index,j=joined.find(x=>x.type==='pad'&&x.pad===i),ax=g.axes[0]||0,ay=g.axes[1]||0,f=opt.flick[i]||{x:0,y:0},
 fx=!f.x&&Math.abs(ax)>.6?Math.sign(ax):0,fy=!f.y&&Math.abs(ay)>.6?Math.sign(ay):0;
 opt.flick[i]={x:Math.abs(ax)>.6?1:Math.abs(ax)<.3?0:f.x,y:Math.abs(ay)>.6?1:Math.abs(ay)<.3?0:f.y};
 if(opt.open&&opt.owner==='pad:'+i){if(edge(PAD_UP)||fy<0)csMoveOpt(-1);else if(edge(PAD_DOWN)||fy>0)csMoveOpt(1);if(edge(PAD_LEFT)||fx<0)csStepOpt(-1);
  else if(edge(PAD_RIGHT)||fx>0)csStepOpt(1);if(edge(0))csSaveOpt();else if(edge(1))csCloseOpt();return false}
 if(!j){if(edge(0))joinPad(i);else if(edge(1)&&!joined.length&&!opt.open){goMainMenu();return true}return false}
 if(edge(PAD_VIEW)&&!opt.open)csOpenOpt('pad:'+i,j.slot);
 if(edge(0)){if(j.ready)csDownAt['pad'+i]=performance.now();csConfirm(j)}else if(edge(1))csBack(j);
 if(edge(PAD_LEFT)||fx<0)csSide(j,-1);else if(edge(PAD_RIGHT)||fx>0)csSide(j,1);return false}

// Match start: the shared options become each player's tutorial and buffer switches.
function csApplyOptions(){if(!csOn())return;for(let j of joined){j.tut=!!settings.tutorialBubbles;j.buf=!!settings.inputBuffer}}
// Leaving character select shuts the panel without saving or a sound.
function csDropOpt(){opt.open=false;$('#csxOpt')?.classList.remove('open')}
function openHowTo(){show('howto');drawTipIcons();csFit()}
csInit();
// X42.03 (menuStage, built on this experiment): the main menu's buttons and corner lines, and the whole Key Bindings
// screen, move onto the stage. The main menu's canvas art (the band onto the live town) still fills the window. Key
// Bindings' footer shows Ⓑ and Ⓐ as pad icons.
function menuStageInit(){if(!EXP.menuStage)return;let mm=$('#mainMenu'),kb=$('#keybinds'),stage=els=>{let st=document.createElement('div');st.className='cx-stage';
 st.append(...els);return st};mm.append(stage(mm.querySelectorAll(':scope>:not(#mmCanvas)')));kb.append(stage([kb.querySelector('.kb-wrap')]));
 for(let [el,k] of [[kb.querySelector('#kbBack kbd:nth-of-type(2)'),'b'],[kb.querySelector('.kb-hint .key.round'),'a']])if(el)el.outerHTML=csBtn(k);
 mm.classList.add('mst');kb.classList.add('mst');csFit()}
menuStageInit();
// X42.05 (uiStage, built on X42.04): the audio menu, round tally, awards, rating cards, Stats panel and pause menu move
// onto a 1280×720 stage, so each looks as it does in a 1280×720 window at any size. The overlay itself (dim and blur)
// still fills the window, and the stage lets clicks through to it, so clicking beside a panel still closes it.
function uiStageInit(){if(!EXP.uiStage)return;for(let id of ['audioPanel','pauseMenu','tally','awards','ratings','statsPanel']){let ov=$('#'+id),
 st=document.createElement('div');st.className='ui-stage';st.append(...ov.childNodes);ov.append(st);ov.classList.add('ust')}csFit()}
uiStageInit();
