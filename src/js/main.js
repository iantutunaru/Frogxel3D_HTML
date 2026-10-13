function layout(){let w=innerWidth,h=innerHeight,gut=w/h>=GUTTER_ASPECT,side=gut?clamp(w*.17,GUTTER_MIN,GUTTER_MAX):SIDE_GAP,scale=Math.max(320/W,Math.min((h-24)/H,(w-2*side)/W));arenaW=Math.floor(W*scale);arenaH=Math.floor(H*scale);arenaLeft=(w-arenaW)/2;arenaTop=(h-arenaH)/2;document.documentElement.style.setProperty('--arena',arenaH+'px');document.documentElement.style.setProperty('--arena-w',arenaW+'px');document.documentElement.style.setProperty('--ps',arenaH>=900?2:1);tallW=gut?Math.floor(Math.min(arenaLeft-2*TALL_PAD,TALL_MAX)):0;document.documentElement.style.setProperty('--gw',tallW+'px');sizeArena();streetGen++;if(is3D())layout3D();drawBackdrop();positionCards()}
// HUD strip: the arena's top and bottom bands behind the fences, in CSS pixels. Cards sit at the strip's ends on their
// spawn's side (data-ns and data-ew turn their stamp, caption and debug readout toward the road and the centre), the clock
// centred in the top strip. X38.09 drops the brand block (the build label moved to the pause menu); the debug readout
// keeps the bottom strip.
function hudStrip(){if(is3D()&&cam)return Math.max(0,Math.min(project(W/2,0,H/2-fenceV(),true).y-arenaTop,arenaTop+arenaH-project(W/2,0,H/2+fenceV(),true).y));return Math.max(0,H/2-fenceV())*arenaH/H}
const CARD_SCALE=.8;
function positionCards(){let strip=hudStrip(),pad=GROUND_EDGE*arenaH/H+8,clock=$('#clockBlock'),brand=$('#brandBlock'),mid=(el,h)=>Math.max(4,(strip-h)/2)+'px';
 clock.style.top=is3D()&&cam?clockTop3D(clock):mid(clock,clock.offsetHeight);brand.style.bottom='6px';
 for(let p of players){let h=hudEls.get(p.id);if(!h)continue;let north=p.baseSlot<2,west=p.baseSlot===0||p.baseSlot===3,y=mid(h.card,h.card.offsetHeight*CARD_SCALE);h.card.dataset.ns=north?'north':'south';h.card.dataset.ew=west?'west':'east';
  if(tallW){let sideX=-arenaLeft+(arenaLeft-tallW)/2+'px',edge=TALL_PAD-arenaTop+'px';h.card.classList.add('tall');Object.assign(h.card.style,{width:tallW+'px',left:west?sideX:'',right:west?'':sideX,top:north?edge:'',bottom:north?'':edge});continue}
  h.card.classList.remove('tall');Object.assign(h.card.style,{width:'',left:west?pad+'px':'',right:west?'':pad+'px',top:north?y:'',bottom:north?'':y})}}
// X38.09: the town runs on past the arena to the window's edges on the backdrop canvas, at the arena's scale
// (drawStreet with the window's region), cached per layout: X38.10's plazas and side decks. X39.03: in a match it
// repaints only when the picture changes (shake, the round-end iris, a layout or screen change), at renderDpr();
// traffic stays in the tunnels. Menus show it blurred and dimmed (CSS). Presentation only: the simulation never sees
// any of it.
var extCanvas=null,extKey='',extShake={x:0,y:0},extDrawn='';
function extRegion(){let s=arenaW/W;return{x0:-arenaLeft/s,y0:-arenaTop/s,x1:(innerWidth-arenaLeft)/s,y1:(innerHeight-arenaTop)/s}}
function drawBackdrop(){if(is3D()){if(!extLive())drawBackdrop3D();return}let c=$('#backdrop'),dpr=renderDpr(),cw=Math.round(innerWidth*dpr),ch=Math.round(innerHeight*dpr);if(c.width!==cw||c.height!==ch){c.width=cw;c.height=ch}
 let key=JSON.stringify([cw,ch,arenaW,arenaH,arenaLeft,arenaTop,W,H,MEDIAN_HALF,PLAYER_R]);extCanvas??=document.createElement('canvas');
 if(key!==extKey){extKey=key;extCanvas.width=cw;extCanvas.height=ch;let x=extCanvas.getContext('2d'),s=arenaW/W;x.setTransform(dpr*s,0,0,dpr*s,dpr*arenaLeft,dpr*arenaTop);drawStreet(x,extRegion())}
 extDrawn='';drawExt()}
function extLive(){return bootOn||$('#game').classList.contains('active')&&players.length>0}
function drawExt(){if(is3D()){if(!extLive())drawBackdrop3D();return}let c=$('#backdrop'),dpr=renderDpr(),s=arenaW/W;if(!extCanvas)return;let live=extLive(),sx=live?extShake.x:0,sy=live?extShake.y:0,sig=[live,sx,sy,c.width,c.height,extKey].join();
 if(sig===extDrawn&&!(live&&phase==='roundEnd'))return;extDrawn=sig;let x=c.getContext('2d');x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,c.width,c.height);x.drawImage(extCanvas,sx*s*dpr,sy*s*dpr);if(!live)return;
 x.setTransform(dpr*s,0,0,dpr*s,dpr*arenaLeft,dpr*arenaTop);drawIris(x,extRegion())}
window.addEventListener('resize',layout);
// Centre-screen callouts: countdown numbers, GO, and round winners. A null duration keeps it up.
function callout({sub='',big='',note='',color='#fff',count=false},ms){let c=$('#callout');c.style.setProperty('--cc',color);c.innerHTML=`${sub?`<div class="sub">${sub}</div>`:''}<div class="big${count?' count':''}">${big}</div>${note?`<div class="note">${note}</div>`:''}`;c.classList.add('show');clearTimeout(c.t);if(ms!=null)c.t=setTimeout(()=>c.classList.remove('show'),ms)}
function hideCallout(){let c=$('#callout');clearTimeout(c.t);c.classList.remove('show')}
function updateCountdownCallout(){if(phase!=='countdown'||paused||resumeTime>0)return;let n=Math.ceil(phaseTime);if(n>0&&n!==shownCount){shownCount=n;callout({sub:critterHud()?`ROUND ${round} · FIRST TO ${settings.roundWins}`:`ROUND ${round}`,big:String(n),count:true},null);beep(440,.08,'square',.04)}}
function inMatchPlay(){return phase==='countdown'||phase==='play'||phase==='camp'}
// updateFlow runs first so a round that ends in this step receives no further simulation.
function simulate(dt){if(phase==='camp'){bootStep(dt);return}updateFlow(dt);if(!inMatchPlay())return;if(logLive())mlog.t+=dt;updateTraffic(dt);if(phase==='countdown'){countdownTaunts(dt);return}simTime+=dt;updatePlayers(dt);updateTutorials(dt);updateCarGrace(dt);checkTrafficHits();updateOutOfBounds(dt);updateThreats();updateZone(dt);updateRoundTime();logStep()}
// Pause menu: any joined player opens it (Esc, or Start on their gamepad), and hiding the tab opens it too. Navigate with
// the D-pad or left stick and A, the arrows or either keyboard's up and down and Enter, Space or a Push key, or the
// mouse. B, Start or a keyboard's Ability resumes.
// Resuming is instant by default (X39.01); resumeDelay above 0 runs that countdown first. Leaving the match needs a second press.
// X38.09: PAUSED top left with the build label under it, over the blurred arena; pills on the right. The debug overlay
// stays on F3. Quit Match goes to character select.
// X39.17: in the lobby, Resume, Settings, Key Bindings, Audio, Drop Out (pick who) and Main Menu (a second press leaves).
const MATCH_PAUSE=[{id:'resume',label:()=>'Resume'},{id:'restart',label:()=>'Restart Round'},{id:'audio',label:()=>'Audio'},{id:'session',label:()=>'Export Session'},{id:'lobby',label:()=>lobbyArmed?'Press again to quit':'Quit Match'}],
 BOOT_PAUSE=[{id:'resume',label:()=>'Resume'},{id:'settings',label:()=>'Settings'},{id:'binds',label:()=>'Key Bindings'},{id:'audio',label:()=>'Audio'},{id:'dropout',label:()=>'Drop Out'},{id:'menu',label:()=>lobbyArmed?'Press again to leave':'Main Menu'}];let bootPausedSlot=0;let PAUSE_ITEMS=MATCH_PAUSE;
let pauseSel=0,lobbyArmed=false,stickPrev={};
function renderPauseMenu(){$('#pauseButtons').innerHTML=PAUSE_ITEMS.map((it,i)=>`<button data-i="${i}" class="fpill${i===pauseSel?' sel':''}${(it.id==='lobby'||it.id==='menu')&&lobbyArmed?' warn':''}">${it.label()}</button>`).join('');for(let b of $$('#pauseButtons button')){b.onmousedown=e=>e.preventDefault();b.onmouseenter=()=>selectPauseItem(+b.dataset.i);b.onclick=()=>{selectPauseItem(+b.dataset.i);pauseAction(PAUSE_ITEMS[pauseSel].id)}}}
function selectPauseItem(i){if(i===pauseSel)return;pauseSel=i;if(lobbyArmed){lobbyArmed=false;renderPauseMenu()}else $$('#pauseButtons button').forEach((b,k)=>b.classList.toggle('sel',k===i))}
function stickDir(g){let y=g.axes[1]||0;return y<-.55?-1:y>.55?1:0}
function pauseMatch(by){if(!inMatchPlay()||paused)return;paused=true;resumeTime=0;stepAccumulator=0;keys.clear();consumeInputEdges();pauseSel=0;lobbyArmed=false;PAUSE_ITEMS=bootOn?BOOT_PAUSE:MATCH_PAUSE;bootPausedSlot=(players.find(q=>!q.npc&&q.name.split(' ')[0]===by)||players.find(q=>!q.npc))?.slot??0;for(let g of navigator.getGamepads?.()||[])if(g)stickPrev[g.index]=stickDir(g);hideCallout();$('#pausedBy').textContent=by?`Paused by ${by}`:'';$('#buildTag').textContent=`${BUILD.id} v${BUILD.version}`;$('#pauseTraffic').textContent=`Traffic: ${trafficLabel()}`;logEv('pause',null,{by:by||'window hidden'});updateLogStatus();renderPauseMenu();$('#pauseMenu').classList.add('show');beep(330,.08,'triangle',.04)}
function hidePauseMenu(){$('#pauseMenu').classList.remove('show')}
function clearPause(){paused=false;resumeTime=0;stepAccumulator=0}
function resumeMatch(){if(!paused)return;paused=false;logEv('resume');resumeTime=settings.resumeDelay;hidePauseMenu();if(resumeTime>0){callout({sub:'RESUMING',big:String(Math.ceil(resumeTime)),count:true},null);beep(440,.08)}else if(phase==='countdown')shownCount=0}
// Restart and lobby run after the current frame so the game loop never runs twice.
function pauseAction(id){if(id==='resume')resumeMatch();else if(id==='audio')openAudio('pause');else if(id==='session')exportSession();else if(id==='restart')queueMicrotask(()=>{roundRestarts++;logEv('roundRestart',null,{round});startRound()});else if(id==='lobby'){if(!lobbyArmed){lobbyArmed=true;renderPauseMenu();return}queueMicrotask(returnToLobby)}else if(id==='settings'){bootSuspended=true;show('settings');bindSettings()}else if(id==='binds'){bootSuspended=true;openKeybinds('boot')}else if(id==='dropout'){PAUSE_ITEMS=bootDropItems();pauseSel=Math.max(0,PAUSE_ITEMS.findIndex(it=>it.id==='drop:'+bootPausedSlot));renderPauseMenu()}else if(id==='dropBack'){PAUSE_ITEMS=BOOT_PAUSE;pauseSel=0;renderPauseMenu()}else if(id.startsWith('drop:')){let q=players.find(r=>!r.npc&&r.slot===+id.slice(5));if(q)q.dropT=1.5;PAUSE_ITEMS=BOOT_PAUSE;resumeMatch()}else if(id==='menu'){if(!lobbyArmed){lobbyArmed=true;renderPauseMenu();return}queueMicrotask(goMainMenu)}}
function returnToLobby(){logFinalize(false,'quit');closeIntro();matchLive=false;hideFlow();crownId=null;phase='lobby';players=[];for(let j of joined)j.ready=false;clearPause();hidePauseMenu();hideCallout();bootEnter()}
function syncSoundLabels(){}
function menuInput(){let up=false,down=false,act=false,back=false;for(let c of pressed){let m=menuKey(c);if(m==='up')up=true;else if(m==='down')down=true;else if(m==='act')act=true;else if(m==='back'&&c!=='Escape')back=true}
 let left=false,right=false;for(let b of Object.values(padEdges)){if(b[12])up=true;if(b[13])down=true;if(b[14])left=true;if(b[15])right=true;if(b[0])act=true;if(b[1]||b[9])back=true}
 for(let g of navigator.getGamepads?.()||[]){if(!g)continue;let ax=g.axes[0]||0,fx=stickPrevX[g.index]||0;if(!fx&&Math.abs(ax)>.6){stickPrevX[g.index]=Math.sign(ax);ax<0?left=true:right=true}else if(fx&&Math.abs(ax)<.3)stickPrevX[g.index]=0}
 for(let g of navigator.getGamepads?.()||[]){if(!g)continue;let dir=stickDir(g);if(dir&&dir!==(stickPrev[g.index]||0)){if(dir<0)up=true;else down=true}stickPrev[g.index]=dir}return{up,down,left,right,act,back}}
// Returns true while the pause menu or resume countdown holds the simulation.
function updatePause(frame){if(paused){let m=menuInput();consumeInputEdges();if(audioOpen()){audioInput(m);return true}if(m.back){resumeMatch();return true}if(m.up||m.down)selectPauseItem((pauseSel+(m.down?1:-1)+PAUSE_ITEMS.length)%PAUSE_ITEMS.length);if(m.act)pauseAction(PAUSE_ITEMS[pauseSel].id);return true}
 if(resumeTime<=0)return false;let shown=Math.ceil(resumeTime);resumeTime-=frame;consumeInputEdges();if(resumeTime<=0){resumeTime=0;if(phase==='countdown'){shownCount=0;hideCallout()}else{callout({big:'GO!'},600);beep(720,.13)}}else if(Math.ceil(resumeTime)!==shown){callout({sub:'RESUMING',big:String(Math.ceil(resumeTime)),count:true},null);beep(440,.07)}return true}
function loop(now){let frame=clamp((now-last)/1000||0,0,MAX_FRAME);frameMs=frameMs*.9+Math.max(0,now-last)*.1;last=now;updatePadEdges();if(bootOn&&!paused)bootPollJoin();
 if(inMatchPlay()&&!paused&&resumeTime<=0)for(let p of players)if(p.input.type==='pad'&&padEdges[p.input.pad]?.[9]){pauseMatch(p.name.split(' ')[0]);break}
 let fxDt=0,steps=0,running=false;if(inMatchPlay()&&!updatePause(frame)&&!introStep()){running=true;if(gameScene.hitStop>0)gameScene.hitStop=Math.max(0,gameScene.hitStop-frame);else{stepAccumulator+=frame;fxDt=frame;while(stepAccumulator>=STEP&&inMatchPlay()&&gameScene.hitStop<=0){snapPrev();simulate(STEP);steps++;stepAccumulator-=STEP;consumeInputEdges()}}}
 renderAlpha=running&&inMatchPlay()&&perf.refreshMs<LERP_MAX_MS?clamp(stepAccumulator/STEP,0,1):1;if(running)perf.stepsAvg=perf.stepsAvg*.95+steps*.05;
 updateCountdownCallout();gameScene.shakeT=Math.max(0,gameScene.shakeT-frame);if(inMatchPlay())stepFx(gameScene,fxDt,players);else if(phase==='roundEnd')stepFx(gameScene,frame,players);if(zonePulse&&(zonePulse.t-=frame)<=0)zonePulse=null;
 // X39.03: the pause menu shows one frozen frame, so its blur isn't recomputed over a moving picture every frame.
 if(!(paused&&pauseDrawn)){draw();drawExt()}pauseDrawn=paused;updateHUD()}
// X39.03: one animation-frame driver for everything: the frame monitor, the portraits (drawn first, while the page
// layout is still clean), the lobby and menu animation, then the match frame while a match runs (matchLive), then the
// F2 overlay. It schedules itself first, so an error in one frame never stops the next.
let matchLive=false,pauseDrawn=false;
function frameTick(now){portraitRaf=requestAnimationFrame(frameTick);perfFrame(now);drawPortraits(now);lobbyTick(now);uiTick(now);if(matchLive)loop(now);perfHudTick(now)}
// X39.03 performance monitor. Every animation frame, menus included, feeds a ring of frame intervals; the display's
// refresh (refreshMs) is the 20th percentile of the last REFRESH_SPAN of them, re-measured every 30 frames, so it
// follows the window to another screen within a few seconds. A frame is late when it takes over LATE_K refreshes.
// Match frames outside the pause also feed the match's statistics (perfMatch, in the results JSON) and Auto quality's
// autoWindow-second windows. A window is judged against the refresh measured when it ends, and Auto drops only after
// two bad windows in a row, so a one-off hitch or the moment the window moves to a slower screen never counts. Each match and round starts with a short grace period, so building
// the street layer and sprites never counts against the machine.
const PERF_RING=240,REFRESH_SPAN=90,PERF_BINS=400,LATE_K=1.5,LERP_MAX_MS=12.5;
const perf={ring:new Float32Array(PERF_RING),n:0,i:0,last:0,refreshMs:1000/60,recheck:0,stepsAvg:0,win:{t:0,dts:[]},bad:0,hudAt:0};
let perfMatch=null;
function perfFrame(now){let dt=now-perf.last;perf.last=now;if(!(dt>0&&dt<250))return;perf.ring[perf.i]=dt;perf.i=(perf.i+1)%PERF_RING;perf.n=Math.min(PERF_RING,perf.n+1);
 if(--perf.recheck<=0&&perf.n>=30){perf.recheck=10;let m=Math.min(perf.n,REFRESH_SPAN),a=[];for(let k=1;k<=m;k++)a.push(perf.ring[(perf.i-k+PERF_RING)%PERF_RING]);a.sort((p,q)=>p-q);perf.refreshMs=a[Math.floor(m*.2)]}
 let m=perfMatch;if(!m||!matchLive||paused||document.hidden||bootOn)return;let late=dt>perf.refreshMs*LATE_K;m.frames++;m.ms+=dt;m.worst=Math.max(m.worst,dt);if(late)m.late++;if(dt>Math.max(50,perf.refreshMs*3)&&now>=m.graceUntil)logEv('hitch',null,{ms:Math.round(dt)});m.hist[Math.min(PERF_BINS-1,Math.floor(dt*2))]++;m.peakCars=Math.max(m.peakCars,cars.length);
 if(settings.quality!=='auto'||autoLow||!inMatchPlay()||now<m.graceUntil)return;let w=perf.win;if(!w.t)w.t=now;w.dts.push(dt);
 if(now-w.t>=settings.autoWindow*1000){let n=w.dts.length,lim=perf.refreshMs*LATE_K,lateN=0;for(let v of w.dts)if(v>lim)lateN++;perf.bad=n>=10&&lateN/n*100>settings.autoLatePct?perf.bad+1:0;if(perf.bad>=2){autoLow=true;m.autoAt=+((now-m.t0)/1000).toFixed(1);m.autoAtRound=round;applyQuality();logEv('qualityLow');toast('Quality: Low (Auto)',1800)}perfWindowReset()}}
function perfWindowReset(){let w=perf.win;w.t=0;w.dts.length=0}
function perfGrace(ms){if(perfMatch)perfMatch.graceUntil=performance.now()+ms;perf.bad=0;perfWindowReset()}
// Auto tries High again at every match start.
function perfStartMatch(){autoLow=false;applyQuality();let now=performance.now();perfMatch={t0:now,graceUntil:now+1500,frames:0,ms:0,worst:0,late:0,hist:new Uint32Array(PERF_BINS),peakCars:0,startQuality:qualityName(),autoAt:null,autoAtRound:null,v3:perf3dFresh()};perf.bad=0;perfWindowReset();if(WG)skinPrewarm()}
// 1% low is the 99th-percentile frame time as frames per second.
function perfStats(m=perfMatch){if(!m||!m.frames)return null;let need=Math.max(1,Math.ceil(m.frames*.01)),acc=0,p99=m.worst;for(let b=PERF_BINS-1;b>=0;b--){acc+=m.hist[b];if(acc>=need){p99=Math.min(m.worst,(b+1)/2);break}}
 return{avgFps:+(m.frames/(m.ms/1000)).toFixed(1),onePercentLowFps:+(1000/p99).toFixed(1),worstFrameMs:+m.worst.toFixed(1),lateFramePct:+(m.late/m.frames*100).toFixed(1)}}
function perfJSON(){let b=$('#backdrop'),m=perfMatch,st=perfStats()||{avgFps:null,onePercentLowFps:null,worstFrameMs:null,lateFramePct:null};
 return{build:BUILD.id,userAgent:navigator.userAgent,displayHz:+(1000/perf.refreshMs).toFixed(1),devicePixelRatio:devicePixelRatio||1,renderDpr:+renderDpr().toFixed(3),window:[innerWidth,innerHeight],renderer:is3D()?'3d':'2d',worldCanvas:is3D()?[world.width,world.height]:null,arenaCanvas:[canvas.width,canvas.height],backdropCanvas:[b.width,b.height],qualitySetting:settings.quality,startQuality:m?.startQuality??null,finalQuality:qualityName(),autoSwitchedAt:m?.autoAt==null?null:{round:m.autoAtRound,seconds:m.autoAt},lowLatencyCanvas:{setting:settings.lowLatencyCanvas,active:desyncActive()},frames:m?.frames??0,...st,peakCars:m?.peakCars??0,view3d:view3dJSON()}}
// F2 overlay: the last PERF_RING frames, the canvases and the match so far, refreshed four times a second.
function perfHudTick(now){let el=$('#perfHud');if(el.hidden!==!settings.perfOverlay)el.hidden=!settings.perfOverlay;if(!settings.perfOverlay||now<perf.hudAt)return;perf.hudAt=now+250;
 let n=perf.n,sum=0,worst=0,late=0,ring=perf.ring;for(let k=0;k<n;k++){let v=ring[k];sum+=v;worst=Math.max(worst,v);if(v>perf.refreshMs*LATE_K)late++}
 let srt=Array.from(ring.subarray(0,n)).sort((p,q)=>q-p),p99=srt[Math.floor(n*.01)]||0,b=$('#backdrop'),g=gameScene,st=perfStats(),f=v=>v.toFixed(1),q=qualityName().toUpperCase(),dpr=devicePixelRatio||1;
 el.textContent=`PERF · F2   quality ${q}${settings.quality==='auto'?' (Auto)':''}
display ${Math.round(1000/perf.refreshMs)} Hz · ${n?f(1000*n/sum):'-'} fps · 1% low ${p99?f(1000/p99):'-'}
worst ${f(worst)} ms · late ${n?f(late/n*100):'0'}% · steps/frame ${f(perf.stepsAvg)}
arena ${canvas.width}×${canvas.height} · backdrop ${b.width}×${b.height} · DPR ${+dpr.toFixed(2)}→${+renderDpr().toFixed(2)}
cars ${cars.length} · fx ${g.fx.length} · remains ${g.remains.length} · decals ${g.decals.length} · drops ${g.drops.length}
low-latency canvas ${settings.lowLatencyCanvas?(desyncActive()?'on':'asked, not granted'):'off'}${st?`
match ${f(st.avgFps)} fps · 1% low ${f(st.onePercentLowFps)} · late ${f(st.lateFramePct)}%${perfMatch.autoAt!=null?` · Auto→Low R${perfMatch.autoAtRound} ${perfMatch.autoAt}s`:''}`:''}`;if(is3D())el.textContent+='\n'+perf3dHud()}
document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseMatch('')});
// Form fields keep their own keys; gameplay keys have no default action on buttons, so buttons stay game-ready.
function isFormField(t){return t instanceof Element&&!!t.closest('input,textarea,select,[contenteditable]')}
