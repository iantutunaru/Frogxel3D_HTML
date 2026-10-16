window.addEventListener('keydown',e=>{if(isFormField(e.target)&&e.code!=='Escape')return;
 if(MARK_KEYS[e.code]){e.preventDefault();if(!e.repeat)logMarker(MARK_KEYS[e.code],'keyboard');return}
 if($('#keybinds').classList.contains('active')){e.preventDefault();if(kbListen){if(!e.repeat)kbCapture(e.code);return}if(e.code==='Backspace'){keys.add('Backspace');return}if(e.repeat)return;let m=menuKey(e.code);if(m==='back')closeKeybinds();else if(m)kbNav(m);return}
 if(audioOpen()){e.preventDefault();let m=menuKey(e.code);if(e.repeat&&m!=='left'&&m!=='right')return;audioInput({up:m==='up',down:m==='down',left:m==='left',right:m==='right',act:m==='act',back:m==='back'});return}
 if(['Minus','Equal','NumpadSubtract','NumpadAdd'].includes(e.code)&&$('#game').classList.contains('active')){e.preventDefault();stepVolume('musicVolume',e.code==='Minus'||e.code==='NumpadSubtract'?-1:1);toast(`Music ${Math.round(settings.musicVolume*100)}%`,900);return}
 if($('#mainMenu').classList.contains('active')&&!isFormField(e.target)){let m=menuKey(e.code);if(m==='up'){e.preventDefault();selectMenu(menuSel-1,'key')}
  else if(m==='down'){e.preventDefault();selectMenu(menuSel+1,'key')}else if(m==='act'&&!e.repeat){e.preventDefault();menuAction(MENU_ITEMS[menuSel])}return}
 if(csOn()&&$('#join').classList.contains('active')&&csKeyDown(e))return;
 if(csOn()&&e.code==='Escape'&&$('#howto').classList.contains('active')){e.preventDefault();goMainMenu();return}
 if(e.code==='Tab'&&$('#join').classList.contains('active')){e.preventDefault();if(!e.repeat)toggleTips();return}
 if(e.code==='KeyM'&&mashOn()&&!boundTo('KeyM')&&$('#join').classList.contains('active')){e.preventDefault();if(!e.repeat){if(rulesOpen())closeRules();else openRules(null)}return}
 if(e.code==='KeyC'&&!boundTo('KeyC')&&$('#join').classList.contains('active')){e.preventDefault();if(!e.repeat)toggleControls();return}
 if(e.code==='F2'){e.preventDefault();if(!e.repeat){settings.perfOverlay=!settings.perfOverlay;if($('#settings').classList.contains('active'))updateSettingsUI();toast(`Performance overlay ${settings.perfOverlay?'on':'off'}`)}return}
 if(e.code==='F3'){e.preventDefault();if(!e.repeat){settings.debugOverlay=!settings.debugOverlay;if($('#settings').classList.contains('active'))updateSettingsUI();if(paused)renderPauseMenu();toast(`Debug overlay ${settings.debugOverlay?'on':'off'}`)}return}
 if(flow==='ratings'&&$('#game').classList.contains('active')){e.preventDefault();if(!e.repeat)rateKey(e.code);return}
 if(flow&&$('#game').classList.contains('active')){e.preventDefault();if(e.repeat)return;let m=menuKey(e.code);flowInput({up:m==='up',down:m==='down',left:m==='left',right:m==='right',act:m==='act',back:m==='back',stats:e.code==='Tab'});return}
 if(e.code==='Escape'){if($('#game').classList.contains('active')&&inMatchPlay()){e.preventDefault();if(paused)resumeMatch();
  else if(resumeTime<=0)pauseMatch('keyboard')}else if($('#settings').classList.contains('active'))goMainMenu();
  else if($('#join').classList.contains('active')){if(rulesOpen())closeRules();else if(controlsOpen())toggleControls(false);else if(tipsOpen())toggleTips(false);else goMainMenu()}return}
 if(paused&&['Enter','NumpadEnter','Space'].includes(e.code))e.preventDefault();
 if((e.code==='Enter'||e.code==='NumpadEnter')&&$('#join').classList.contains('active'))e.preventDefault();
 let keyboardSet=keysets.findIndex(k=>k.keys.includes(e.code)||e.code===k.push||e.code===k.ability||e.code===k.light||e.code===k.heavy||e.code===k.grab||e.code===k.taunt);
  if(keyboardSet>=0)e.preventDefault();if(!keys.has(e.code))pressed.add(e.code);if(!e.repeat)logKey(e.code,1);keys.add(e.code);
  if($('#join').classList.contains('active')&&!e.repeat&&keyboardSet>=0)lobbyKey(keyboardSet,e.code)});window.addEventListener('keyup',e=>{
  if(keys.has(e.code))logKey(e.code,0);keys.delete(e.code)});window.addEventListener('mousemove',e=>{lookAt={x:e.clientX,y:e.clientY,t:performance.now()}});
  window.addEventListener('blur',()=>{keys.clear();pressed.clear();mouseHold=false});
window.addEventListener('gamepadconnected',e=>toast(`Gamepad ${e.gamepad.index+1} connected`));setInterval(()=>{
 let inMenu=$('#mainMenu').classList.contains('active'),inJoin=$('#join').classList.contains('active'),inSettings=$('#settings').classList.contains('active'),
 inResults=!!flow,inBinds=$('#keybinds').classList.contains('active'),inHow=csOn()&&$('#howto').classList.contains('active');if(!inMenu&&!inJoin&&!inSettings&&!inResults&&!inBinds&&!inHow)return;let startPressed=false;
 if(flow==='ratings')ratingsTick();
 for(let g of navigator.getGamepads?.()||[]){if(!g)continue;let prev=padPrev[g.index]||[],now=g.buttons.map(b=>b.pressed),edge=i=>now[i]&&!prev[i];
  if(audioOpen()&&!$('#game').classList.contains('active')){let m=padMenuStep(g,prev,now);padPrev[g.index]=now;audioInput(m);continue}
  if(inMenu){if(edge(PAD_UP))selectMenu(menuSel-1,'pad');if(edge(PAD_DOWN))selectMenu(menuSel+1,'pad');let ay=g.axes[1]||0,fl=padFlickY[g.index]||0;
   if(!fl&&Math.abs(ay)>.6){padFlickY[g.index]=Math.sign(ay);selectMenu(menuSel+Math.sign(ay),'pad')}else if(fl&&Math.abs(ay)<.3)padFlickY[g.index]=0;
   if(edge(0)){padPrev[g.index]=now;menuAction(MENU_ITEMS[menuSel]);return}}
  else if(inSettings&&EXP.settingsRework){sxPad(g,prev,now);padPrev[g.index]=now;if(!$('#settings').classList.contains('active'))return;continue}
  else if(inSettings||inHow){if(edge(1)){padPrev[g.index]=now;goMainMenu();return}}
  else if(inJoin&&csOn()){if(csPad(g,edge)){padPrev[g.index]=now;return}}
  else if(flow==='ratings'){let m=padMenuStep(g,prev,now);padPrev[g.index]=now;ratePad(g.index,m);continue}
  else if(inResults){let m=padMenuStep(g,prev,now);padPrev[g.index]=now;flowInput({...m,stats:edge(8),start:edge(9)});continue}
  else if(inBinds){let m=padMenuStep(g,prev,now),ay=g.axes[1]||0,fl=padFlickY[g.index]||0;if(!fl&&Math.abs(ay)>.6){padFlickY[g.index]=Math.sign(ay);ay<0?m.up=true:m.down=true}else if(fl&&Math.abs(ay)<.3)padFlickY[g.index]=0;padPrev[g.index]=now;
   if(m.back){if(kbListen){kbListen=null;renderKeybinds()}else{closeKeybinds();return}}else if(!kbListen){for(let d of ['up','down','left','right'])if(m[d])kbNav(d);if(m.act)kbActivate()}continue}
  else if(inJoin){let j=joined.find(x=>x.type==='pad'&&x.pad===g.index);if(rulesPad(g.index,edge,g)){padPrev[g.index]=now;continue}if(edge(8))toggleTips();if(edge(PAD_Y))toggleControls();
   if((tipsOpen()||controlsOpen())&&edge(1)){toggleTips(false);toggleControls(false)}else if(!j){if(edge(0))joinPad(g.index);if(edge(1)){padPrev[g.index]=now;
   goMainMenu();return}}else{if(edge(0))toggleReady(j);if(edge(1))backOut(j);if(edge(PAD_LEFT))stepCharacter(j,-1);if(edge(PAD_RIGHT))stepCharacter(j,1);
   if(edge(PAD_UP)||edge(PAD_DOWN))flipLoadout(j);if(edge(PAD_X))toggleTutorial(j);if(edge(PAD_L1))joinGrabPress(j,'pad:'+g.index)
   let ax=g.axes[0]||0,f=padFlick[g.index]||0;if(!f&&Math.abs(ax)>.6){padFlick[g.index]=Math.sign(ax);stepCharacter(j,Math.sign(ax))}
   else if(f&&Math.abs(ax)<.3)padFlick[g.index]=0}}
  if(now[9]&&!prev[9])startPressed=true;padPrev[g.index]=now}},80);
$('#grabChip').onclick=()=>{if(joined.some(j=>j.ready))cycleGrabMode();else{lockedBeep();toast('Ready up first, then Grab switches the grab mode')}};
 $('#trafficChip').onclick=()=>{if(joined.some(j=>j.ready))cycleTraffic();else{lockedBeep();toast('Ready up first, then Light switches traffic')}};
 $('#joinGrid').onclick=e=>{let b=e.target.closest('.loadout,.sp-arrow,.buf-chip,.tut-chip,button.prompt');if(!b)return;let j=joined.find(x=>x.slot===+b.dataset.slot);
 if(!j)return;if(b.classList.contains('loadout'))flipLoadout(j);else if(b.classList.contains('sp-arrow'))stepCharacter(j,+b.dataset.dir);
 else if(b.classList.contains('buf-chip'))toggleBuffer(j);else if(b.classList.contains('tut-chip'))toggleTutorial(j);else toggleReady(j)};
$('#csControls').onclick=()=>toggleControls();$('#ctlClose').onclick=()=>toggleControls(false);$('#ctlBinds').onclick=()=>openKeybinds('join');$('#controlsOverlay').onclick=e=>{if(e.target===e.currentTarget)toggleControls(false)};
$('#introCard').onclick=()=>{if(performance.now()-introAt>=INTRO_LOCK*1000)closeIntro()};$('#kbTable').onclick=e=>{let b=e.target.closest('.kb-cell');
 if(!b)return;kbSel={r:+b.dataset.r,c:+b.dataset.c};kbActivate()};$('#kbBack').onclick=closeKeybinds;$('#kbRestore').onpointerdown=e=>{
 if(e.button===0)kbMouseHold=true};for(let ev of ['pointerup','pointerleave','pointercancel'])$('#kbRestore').addEventListener(ev,()=>{kbMouseHold=false});
 for(let b of $$('[data-seg] button'))b.onclick=()=>{let v=b.dataset.v;settings[b.parentElement.dataset.seg]=isNaN(+v)?v:+v;updateSettingsUI()};
$('#audioRows').onclick=e=>{let row=e.target.closest('.arow');if(!row)return;audioSel=+row.dataset.i;let d=e.target.closest('[data-d]');
 if(d)adjustAudio(+d.dataset.d);else activateAudio();if(audioOpen())renderAudio()};$('#audioRows').onmouseover=e=>{let row=e.target.closest('.arow');
 if(row&&+row.dataset.i!==audioSel)selectAudio(+row.dataset.i)};$('#audioPanel').onclick=e=>{if(e.target===e.currentTarget)closeAudio()};
 $('#settingsBack').onclick=goMainMenu;$('#csBack').onclick=goMainMenu;$('#csTips').onclick=()=>toggleTips();$('#tipsClose').onclick=()=>toggleTips(false);
 $('#tipsOverlay').onclick=e=>{if(e.target===e.currentTarget)toggleTips(false)};$$('#mainButtons button').forEach((b,k)=>{b.onmouseenter=()=>selectMenu(k,
 'mouse');b.onclick=()=>{selectMenu(k,'mouse');menuAction(MENU_ITEMS[k])}});$('#startBtn').onpointerdown=e=>{
 if(e.button===0&&!$('#startBtn').disabled)mouseHold=true};for(let ev of ['pointerup','pointerleave','pointercancel'])$('#startBtn').addEventListener(ev,()=>{
 mouseHold=false});
for(let b of $$('#cats button'))b.onclick=()=>{for(let x of $$('#cats button'))x.classList.toggle('active',x===b);for(let s of $$('.cat'))s.classList.toggle('active',s.dataset.cat===b.dataset.cat)};
$('#defaultsBtn').onclick=()=>{settings={...DEFAULTS};restoreBindings();updateSettingsUI()};$('#exportSettings').onclick=async()=>{let s=JSON.stringify({
 ...BUILD,...settings,keyBindings:bindingsJSON()},null,2);$('#jsonBox').classList.add('open');$('#settingsJson').value=s;try{
 await navigator.clipboard.writeText(s);toast('Settings JSON copied')}catch{toast('JSON ready to copy')}};$('#importSettings').onclick=()=>{
 let box=$('#jsonBox'),err=$('#jsonError');if(!box.classList.contains('open')){box.classList.add('open');$('#settingsJson').value='';
 $('#settingsJson').placeholder='Paste settings JSON here, then click Import JSON again.';$('#settingsJson').focus();return}err.textContent='';
 err.style.color='';try{let incoming=JSON.parse($('#settingsJson').value);
 if(!incoming||typeof incoming!=='object'||Array.isArray(incoming))throw Error('expected a JSON object of settings');let {id:fileId,build:_b,version:_v,name:_n,
 keyBindings,...incomingSettings}=incoming,result=validateSettings(incomingSettings),binds=keyBindings===undefined?null:validateBinds(keyBindings);
 settings=result.settings;if(binds?.ok){keyBinds=binds.binds;applyBinds()}updateSettingsUI();
 let notes=[...binds&&!binds.ok?[`Kept current key bindings: ${binds.why}`]:[],
 ...fileId!==BUILD.id?[`File is from ${fileId?`build ${fileId}${_v?' v'+_v:''}`:'an unstamped build'}; this is ${BUILD.id} v${BUILD.version}`]:[],
 ...result.adjusted.length?[`Adjusted: ${result.adjusted.join(', ')}`]:[],...result.skipped.length?[`Kept current: ${result.skipped.join(', ')}`]:[],
 ...result.ignored.length?[`Ignored (not used in this prototype): ${result.ignored.join(', ')}`]:[]];err.textContent=notes.join(' · ');
 err.style.color='var(--warn)';toast(notes.length?'Settings imported with notes (see below)':'Settings imported',notes.length?3500:1700)}catch(e){
 err.textContent=`Could not import: ${e.message}`}};
$('#tallyGo').onclick=flowContinue;$('#tallyStats').onclick=$('#awStats').onclick=()=>toggleStats(true);$('#spClose').onclick=()=>toggleStats(false);
 $('#statsPanel').onclick=e=>{if(e.target===e.currentTarget)toggleStats(false)};$$('#awButtons .fpill').forEach((b,i)=>{b.onmouseenter=()=>{awardSel=i;
 renderAwardButtons()};b.onclick=()=>awardAction(b.dataset.a)});$('#rtCards').onclick=e=>{let d=e.target.closest('[data-v]');if(d)rateClick(+d.dataset.p,
 +d.dataset.r,+d.dataset.v)};for(let id of ['#mmLogExport','#logExport','#spSession'])$(id).onclick=exportSession;
window.addEventListener('beforeunload',e=>{if(logLive()||session.unsaved){e.preventDefault();e.returnValue=''}});
$('#copyResults').onclick=async()=>{let s=resultsJSON();try{await navigator.clipboard.writeText(s);toast('Results JSON copied')}catch{prompt('Copy results JSON',s)}};
for(let b of $$('[data-pv-type]'))b.onclick=()=>{pv.type=b.dataset.pvType;pvReset()};for(let b of $$('[data-slap]'))b.onclick=()=>{slap.style=b.dataset.slap;
 slapReset()};$('#slapReplay').onclick=slapReset;$('#pvCredit').onchange=e=>{pv.credit=e.target.checked;pvReset()};$('#pvSound').onchange=e=>{
 pv.sound=e.target.checked};$('#pvReplay').onclick=pvReset;$('#pvDmg').oninput=e=>{pvDamage=+e.target.value;$('#pvDmgOut').textContent=pvDamage};
$('#buildPill').textContent=`${BUILD.id} · v${BUILD.version}`;updateLogStatus();
if(initRenderer()){layout();renderJoin();bindSettings();bindRulesUI();rulesHelpTexts();syncSoundLabels();selectMenu(0);startMainMenu();startPortraits();if(location.hash==='#lab')labOpen()}
