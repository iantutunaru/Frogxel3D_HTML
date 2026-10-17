function fileStamp(d){let z=n=>String(n).padStart(2,'0');return `${d.getFullYear()}-${z(d.getMonth()+1)}-${z(d.getDate())}_${z(d.getHours())}-${z(d.getMinutes())}-${z(d.getSeconds())}`}
const session={startedAt:new Date().toISOString(),stamp:fileStamp(new Date()),matches:[],markers:[],prevSettings:null,events:0,marks:0,unsaved:false};
let mlog=null;
function logLive(){return !!mlog&&!mlog.done}
function dp1(v){return Math.round(v*10)/10}
function logEv(e,p,extra){if(!logLive())return;let o={t:+mlog.t.toFixed(3),e};if(p){o.p=p.id;o.x=Math.round(p.x);o.y=Math.round(p.y);o.hp=Math.max(0,Math.round(p.hp))}if(extra)Object.assign(o,extra);mlog.events.push(o);session.events++}
// Every stats counter that goes up by one is also an event (count), so the per-round tables can be traced in time.
function loggedStats(p,s){return new Proxy(s,{set(o,k,v){let old=o[k];o[k]=v;if(v===old+1&&logLive()&&Number.isInteger(old)&&!LOG_QUIET.has(k)&&!k.startsWith('time'))logEv('count',p,{k});return true}})}
function settingsDiff(a,b){let d={};for(let k of Object.keys(DEFAULTS))if(JSON.stringify(a[k])!==JSON.stringify(b[k]))d[k]={from:b[k],to:a[k]};return d}
function logMatchStart(){if(logLive())logFinalize(false,'replaced');let cur={...settings};
 mlog={index:session.matches.length+1,startedAt:new Date().toISOString(),t:0,steps:0,done:false,completed:false,endReason:null,
  players:players.map(p=>{let j=p.input,pad=j.type==='pad';return{id:p.id,slot:p.slot,name:p.name,character:p.sp,loadout:p.ability,device:pad?'gamepad':'keyboard',...(pad?{pad:j.pad,padId:navigator.getGamepads?.()[j.pad]?.id??null}:{keyset:j.keyset,keys:{...keyBinds[j.keyset]}}),tutorial:!!j.tut,...mashOn()&&{inputBuffer:j.buf!==false}}}),
  settingsDiff:{vsDefaults:settingsDiff(cur,DEFAULTS),vsPreviousMatch:session.prevSettings?settingsDiff(cur,session.prevSettings):null,keyBindingsChanged:JSON.stringify(keyBinds)!==JSON.stringify(DEFAULT_BINDS)},
  events:[],inputs:[],snapshots:[],markers:[],ratings:null,prev:null,g:null,near:new Map()};
 session.prevSettings=cur;updateLogStatus()}
function logRoundStart(){if(!logLive())return;mlog.prev=null;mlog.g=null;mlog.near.clear();for(let p of players)p.logFill=0;logEv('roundStart',null,{round,wall:new Date().toISOString(),bases:Object.fromEntries(players.map(p=>[p.id,p.baseSlot]))})}
function logState(p){let a=p.alive;return{alive:a,guard:a&&(!!p.block?.blocking||duelDefending(p)),phase:isPhasing(p),stun:a&&p.stunT>0,knock:a&&!!p.knockActive,held:!!p.heldBy,
 holding:!!p.holding,carry:!!p.carry,zone:inZone(p),fill:p.fillState,oob:a&&outOfBounds(p),pumped:a&&p.pumpT>0,protected:a&&!!p.protected,lowHp:lowHp(p)}}
function snapState(p){if(!p.alive)return'dead';if(p.heldBy)return'held';if(p.holding)return'holding';if(p.stunT>0)return'stunned';if(p.flinchT>0)return'flinch';
 if(isKnockedBack(p))return p.thrown?'thrown':'knocked';if(p.atk)return p.atk.kind;if(p.taunt)return'taunt';if(isPhasing(p))return'phase';
 if(p.block?.blocking||duelDefending(p))return'block';if(p.pushLunge)return'lunge';if(p.chargeT!=null)return'charge';if(p.carry)return'carry';return len(p.vx,p.vy)>1?'walk':'idle'}
function stickOf(p){let x=0,y=0,j=p.input;if(j.type==='keyboard'){let m=keysets[j.keyset].move;x=(keys.has(m.right)?1:0)-(keys.has(m.left)?1:0);y=(keys.has(m.down)?1:0)-(keys.has(m.up)?1:0)}else{let g=navigator.getGamepads?.()[j.pad];if(g){x=g.axes[0]||0;y=g.axes[1]||0}}
 return len(x,y)<.3?'':STICK_DIRS[(Math.round(Math.atan2(y,x)/(Math.PI/4))+8)%8]}
// Once per simulation step after everything has moved: player state changes, zone-fill marks, the zone king, contests and
// the traffic wave, near misses, and a snapshot every SNAP_EVERY steps (10 Hz).
function logStep(){if(!logLive())return;let L=mlog;L.steps++;L.prev??={};
 for(let p of players){let s=logState(p),o=L.prev[p.id];if(o)for(let k in s)if(s[k]!==o[k])logEv('state',p,{k,v:s[k]});L.prev[p.id]=s;
  let f=Math.floor(p.fill/FILL_MILESTONE+1e-9);if(f>(p.logFill||0))logEv('fillMark',p,{fill:f*FILL_MILESTONE});p.logFill=f}
 let G={king:zoneKingId,contested:zoneCount>1,wave:wavePhase()||'off'};
 if(L.g){if(G.king!==L.g.king){let k=players.find(p=>p.id===G.king);logEv('king',k||null,k?null:{v:-1})}if(G.contested!==L.g.contested)logEv('contested',null,{v:G.contested,n:zoneCount});if(G.wave!==L.g.wave)logEv('wave',null,{v:G.wave})}L.g=G;
 let R=settings.nearMissRadius;if(R>0&&phase==='play')for(let p of players){let m=L.near.get(p.id);if(!m)L.near.set(p.id,m=new Map());if(!p.alive){m.clear();continue}
  let probe={x:p.x,y:p.y,r:p.r+R/.75};for(let car of cars){if(!carOverlaps(probe,car))continue;let touch=carOverlaps(p,car);if(!m.has(car)||touch)m.set(car,touch||!!m.get(car))}
  for(let [car,touched] of m)if(!cars.includes(car)||!carOverlaps(probe,car)){m.delete(car);if(!touched&&!p.protected)logEv('nearMiss',p,{car:car.type})}}
 if(phase==='play'&&L.steps%SNAP_EVERY===0)for(let p of players)L.snapshots.push([+L.t.toFixed(2),p.id,Math.round(p.x),Math.round(p.y),Math.max(0,Math.round(p.hp)),Math.round((p.mv?.def?.guard??0)/settings.duelGuard*100)/100,snapState(p),stickOf(p),dp1(p.fill),inZone(p)?1:0])}
// Button presses and releases while the match runs unpaused, by player.
function logInputsOn(){return logLive()&&inMatchPlay()&&!paused}
function logKey(code,down){if(!logInputsOn())return;for(let p of players){let j=p.input;if(j.type!=='keyboard')continue;let b=keyBinds[j.keyset],a=KEY_ACTIONS.find(k=>b[k]===code);if(a){mlog.inputs.push([+mlog.t.toFixed(3),p.id,a,down,code]);return}}}
function logPad(g,now,prev){if(!logInputsOn())return;let p=players.find(q=>q.input.type==='pad'&&q.input.pad===g.index);if(!p)return;for(let i=0;i<now.length;i++)if(!!now[i]!==!!prev[i])mlog.inputs.push([+mlog.t.toFixed(3),p.id,PAD_ACTION[i]||'',now[i]?1:0,PAD_NAMES[i]||'b'+i])}
// Designer markers: F7 good, F8 bad, F9 bug (any time), L3 + R3 on a pad during a match. A small tick at the right edge.
function logMarker(kind,src){let m={kind,src,wall:new Date().toISOString()};
 if(logLive()){let L=mlog,from=L.t-MARK_BACK,i=L.events.length;while(i>0&&L.events[i-1].t>=from)i--;Object.assign(m,{t:+L.t.toFixed(3),round,recent:L.events.slice(i)});L.markers.push(m);logEv('marker',null,{kind})}else{session.markers.push(m);session.unsaved=true}
 session.marks++;let el=$('#markTick');el.textContent=MARK_ICON[kind];el.classList.add('show');clearTimeout(el.t);el.t=setTimeout(()=>el.classList.remove('show'),900);updateLogStatus()}
function logPayload(L){return{schema:LOG_LEGEND,match:L.index,startedAt:L.startedAt,endedAt:L.endedAt??null,completed:L.completed,endReason:L.endReason,duration:+L.t.toFixed(3),players:L.players,settingsDiff:L.settingsDiff,ratings:L.ratings,
 counts:{events:L.events.length,inputs:L.inputs.length,snapshots:L.snapshots.length,markers:L.markers.length},markers:L.markers,events:L.events,inputs:L.inputs,snapshots:L.snapshots}}
// A finished or quit match freezes into its file. reason: complete, quit or replaced.
function logFinalize(completed,reason){if(!logLive())return;let L=mlog;L.done=true;L.completed=completed;L.endReason=reason;L.endedAt=new Date().toISOString();let file={...resultsObj(),log:logPayload(L)};session.matches.push(file);
 if(settings.logAutoSave)saveJSON(`frogxel-${BUILD.id}-${session.stamp}-m${String(L.index).padStart(2,'0')}.json`,file);else session.unsaved=true;updateLogStatus()}
function sessionFile(){let live=logLive()?[{...resultsObj(),log:{...logPayload(mlog),endReason:'in progress'}}]:[];
 return{...BUILD,prototype:PROTOTYPE_FILE,kind:'session',exportedAt:new Date().toISOString(),session:{startedAt:session.startedAt,userAgent:navigator.userAgent,
  matches:session.matches.length+live.length,events:session.events,markersOutsideMatches:session.markers},matches:[...session.matches,...live]}}
function exportSession(){let f=sessionFile();saveJSON(`frogxel-${BUILD.id}-${session.stamp}-session.json`,f);session.unsaved=false;toast(`Session saved: ${f.matches.length} match${f.matches.length===1?'':'es'}`)}
// Pretty JSON with each event, input, snapshot and marker-recent row on one line, so a file reads top to bottom.
const ROW_KEYS=new Set(['events','inputs','snapshots','recent']);
function logStringify(obj){let rows=[],s=JSON.stringify(obj,(k,v)=>ROW_KEYS.has(k)&&Array.isArray(v)?'\u0000ROWS'+(rows.push(v)-1):v,2);return s.replace(/"\\u0000ROWS(\d+)"/g,(m,i)=>{let a=rows[+i];return a.length?`[\n${a.map(r=>JSON.stringify(r)).join(',\n')}\n]`:'[]'})}
function saveJSON(name,obj){let url=URL.createObjectURL(new Blob([logStringify(obj)],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),10000)}
function updateLogStatus(){let n=session.matches.length+(logLive()?1:0),
 s=`Logging · ${n} match${n===1?'':'es'} · ${session.events.toLocaleString('en-US')} events${session.marks?` · ${session.marks} marker${session.marks===1?'':'s'}`:''}`;
 for(let id of ['#mmLogText','#pauseLog','#logStatus']){let el=$(id);if(el)el.textContent=s}}
// Player ratings after the last tally, before the awards. Each player answers four questions on their own controls:
// left/right choose 1–5, Push (A) rates and moves on, Grab or Ability (B) skips, up goes back. It closes when everyone is
// done or after RATE_TIME seconds; anything unanswered is null. The scores are never shown in the game.
const RATE_QS=[{k:'fun',q:'Fun?'},{k:'readability',q:'Could you tell what was happening?'},{k:'skill',q:'Did skill decide it?'},{k:'again',q:'Another round?'}];
let rateUI=null;
function ratingsWanted(){return settings.logRatings&&logLive()}
function showRatings(){flow='ratings';flowAt=performance.now();rateUI={t0:performance.now(),by:Object.fromEntries(players.map(p=>[p.id,{row:0,cur:3,vals:{},
 done:false}]))};renderRatings(true);$('#rtBar').style.transform='scaleX(1)';$('#ratings').classList.add('show');beep(660,.08,'triangle',.04);beep(880,.1,
 'triangle',.04,.1)}
function rateHint(p){let j=p.input;if(j.type==='pad')return EXP.padIcons?`◀ ▶ choose · ${padIco('A')} rate · ${padIco('B')} skip`:'◀ ▶ choose · Ⓐ rate · Ⓑ skip';let k=keysets[j.keyset],G=keyGlyph;return `${G(k.move.left)} ${G(k.move.right)} choose · ${G(k.push)} rate · ${G(k.grab)} skip`}
function renderRatings(intro=false){if(!rateUI)return;$('#rtCards').classList.toggle('intro',intro);$('#rtCards').innerHTML=players.slice().sort((a,b)=>a.slot-b.slot).map((p,i)=>{let s=rateUI.by[p.id],
  rows=RATE_QS.map((q,r)=>{let v=s.vals[q.k],cur=!s.done&&r===s.row,dots=[1,2,3,4,
   5].map(n=>`<i data-p="${p.id}" data-r="${r}" data-v="${n}" class="${v===n?'on':''}${cur&&s.cur===n?' cursor':''}">${n}</i>`).join('');
   return `<div class="rt-row${cur?' cur':''}">${q.q}${v===null?' <span class="rt-skip">skipped</span>':''}<div class="rt-dots">${dots}</div></div>`}).join('');
  return `<div class="rt-card${s.done?' done':''}" style="--pc:${p.color};--i:${i}"><div class="rt-name">${p.name.split(' ')[1].toUpperCase()}</div>${rows}<div class="${s.done?'rt-done':'rt-hint'}">${s.done?'✓ Thanks!':rateHint(p)}</div></div>`}).join('')}
function rateStep(p,m){let s=rateUI?.by[p.id];if(!s||s.done||!flowReady())return;
 if(m.left)s.cur=Math.max(1,s.cur-1);if(m.right)s.cur=Math.min(5,s.cur+1);if(m.up&&s.row>0){s.row--;s.cur=s.vals[RATE_QS[s.row].k]||3}
 if(m.act||m.skip){let q=RATE_QS[s.row];s.vals[q.k]=m.act?s.cur:null;beep(m.act?440+s.cur*90:260,.05,'triangle',.03);s.row++;s.cur=s.vals[RATE_QS[s.row]?.k]||3;if(s.row>=RATE_QS.length)s.done=true}else if(m.left||m.right)beep(520,.03,'triangle',.02);
 renderRatings();if(Object.values(rateUI.by).every(x=>x.done))setTimeout(()=>finishRatings(false),400)}
function rateKey(code){for(let p of players){let j=p.input;if(j.type!=='keyboard')continue;let k=keysets[j.keyset],m={left:code===k.move.left,
 right:code===k.move.right,up:code===k.move.up,act:code===k.push,skip:code===k.grab||code===k.ability};if(Object.values(m).some(Boolean)){rateStep(p,m);return}}}
function ratePad(idx,m){let p=players.find(q=>q.input.type==='pad'&&q.input.pad===idx);if(p)rateStep(p,{left:m.left,right:m.right,up:m.up,act:m.act,skip:m.back})}
function rateClick(id,r,v){let p=players.find(q=>q.id===id),s=rateUI?.by[id];if(!p||!s||s.done)return;s.row=r;s.cur=v;rateStep(p,{act:true})}
function ratingsTick(){if(flow!=='ratings'||!rateUI)return;let k=1-(performance.now()-rateUI.t0)/(RATE_TIME*1000);$('#rtBar').style.transform=`scaleX(${Math.max(0,k)})`;if(k<=0)finishRatings(true)}
function finishRatings(timedOut){if(flow!=='ratings'||!rateUI)return;let by=rateUI.by;
 if(logLive())mlog.ratings={questions:Object.fromEntries(RATE_QS.map(q=>[q.k,q.q])),timedOut:timedOut&&!Object.values(by).every(s=>s.done),
  seconds:dp1((performance.now()-rateUI.t0)/1000),byPlayer:Object.fromEntries(players.map(p=>[p.id,Object.fromEntries(RATE_QS.map(q=>[q.k,
  by[p.id].vals[q.k]??null]))]))};
 rateUI=null;$('#ratings').classList.remove('show');showAwards()}

const AWARDS=[
 {id:'king',title:'King of the Hill',v:t=>t.timeInZone,fmt:v=>`${v.toFixed(1)}s in the zone`,w:1.3},
 {id:'bouncer',title:'Bouncer',v:t=>t.evictions,fmt:v=>`${v} eviction${v===1?'':'s'}`,w:1.1},
 {id:'pushy',title:'Pushy',v:t=>t.pushesLanded,fmt:v=>`${v} push${v===1?'':'es'} landed`},
 {id:'brawler',title:'Brawler',v:t=>t.combatKOs,fmt:v=>`${v} KO${v===1?'':'s'}`,w:1.1},
 {id:'hitter',title:'Heavy Hitter',v:t=>t.damageDealt,fmt:v=>`${Math.round(v)} damage dealt`},
 {id:'bag',title:'Punching Bag',v:t=>t.damageTaken,fmt:v=>`${Math.round(v)} damage taken`,w:.9},
 {id:'squashed',title:'Most Squashed',v:t=>(t.carDeaths||0)+(t.sportCarDeaths||0),fmt:v=>`flattened ${v} time${v===1?'':'s'}`},
 {id:'freeze',title:'Brain Freeze',v:t=>t.truckDeaths,fmt:v=>`${v} ice-cream truck${v===1?'':'s'} to the face`,w:1.1},
 {id:'oopsie',title:'Oopsie',v:t=>t.phaseEndDeaths,fmt:v=>`phased into traffic ${v===1?'once':v+' times'}`,w:1.1},
 {id:'wall',title:'Iron Wall',v:t=>(t.parries||0)+(t.strikesParried||0)+(t.carsBlocked||0),fmt:v=>`${v} parries & cars blocked`},
 {id:'ghost',title:'Ghost',v:t=>t.phaseEntries,fmt:v=>`phased ${v} time${v===1?'':'s'}`,w:.9},
 {id:'hunter',title:'Head Hunter',v:t=>t.headsOff,fmt:v=>`${v} head${v===1?'':'s'} knocked off`,w:1.2},
 {id:'yeet',title:'YEET Master',v:t=>t.throws,fmt:v=>`${v} throw${v===1?'':'s'}`},
 {id:'bowler',title:'Bowler',v:t=>t.impactDamage,fmt:v=>`${Math.round(v)} impact damage`,w:1.2,on:()=>throwImpactOn()},
 {id:'bonkers',title:'Bonkers',v:t=>t.bonksLanded,fmt:v=>`${v} part bonk${v===1?'':'s'}`},
 {id:'litter',title:'Litterbug',v:t=>t.partHits,fmt:v=>`${v} part hit${v===1?'':'s'}`,w:1.1},
 {id:'potty',title:'Potty Mouth',v:t=>t.taunts,fmt:v=>`${v} taunt${v===1?'':'s'}`,w:1.1,on:()=>settings.tauntLevel>0},
 {id:'hype',title:'Hype Man',v:t=>t.tauntRewards,fmt:v=>`pumped up ${v===1?'once':v+' times'}`,w:1.2,on:()=>settings.tauntLevel>0&&tauntRewardsOn()},
 {id:'shutup',title:'Shut Up',v:t=>t.tauntsPunished,fmt:v=>`punished ${v} taunt${v===1?'':'s'}`,w:1.2,on:()=>settings.tauntLevel>0},
 {id:'jewel',title:'Crown Jewel',v:t=>t.crownHits,fmt:v=>`${v} crown hit${v===1?'':'s'}`,w:1.2},
 {id:'speedbump',title:'Speed Bump',v:t=>t.carHitsSurvived,fmt:v=>`bounced off ${v} vehicle${v===1?'':'s'}`},
 {id:'teflon',title:'Teflon',v:t=>t.graceSaves,fmt:v=>`${v} vehicle${v===1?'':'s'} passed through`,w:1.1,on:()=>!classicTraffic()},
 {id:'hitrun',title:'Hit and Run',v:t=>t.graceCancelsCaused,fmt:v=>`caught ${v} staggering player${v===1?'':'s'}`,w:1.2,on:()=>!classicTraffic()},
 {id:'rushhour',title:'Rush Hour',v:t=>t.rushDeaths,fmt:v=>`caught in ${v} rush${v===1?'':'es'}`,w:.9,on:()=>wavesOn()},
 {id:'survivor',title:'Survivor',v:t=>t.deaths,min:true,fmt:v=>v?`only ${v} death${v===1?'':'s'}`:'never died'},
 {id:'dummy',title:'Crash Test Dummy',v:t=>t.deaths,fmt:v=>`${v} death${v===1?'':'s'}`,w:.9},
 {id:'doorman',title:'Doorman',v:t=>t.ringOuts,fmt:v=>`showed ${v} player${v===1?'':'s'} the door`,w:1.2},
 {id:'offmap',title:'Off the Map',v:t=>t.oobDeaths,fmt:v=>`wandered off ${v===1?'once':v+' times'}`,w:1.1},
 {id:'edgelord',title:'Edge Lord',v:t=>t.timeOutOfBounds,fmt:v=>`${v.toFixed(1)}s past the line`},
 {id:'closecall',title:'Close Call',v:t=>t.closeCalls,fmt:v=>`${v} last-second escape${v===1?'':'s'}`,w:1.2},
 {id:'comeback',title:'Comeback Kid',v:t=>t.comebacks,fmt:v=>`won ${v===1?'a round':v+' rounds'} from behind`,w:1.2}];
const AWARD_FILLERS=[{id:'pacifist',title:'Pacifist',ok:t=>!t.combatKOs,fmt:()=>'no KOs at all'},{id:'tourist',title:'Tourist',ok:()=>true,
 fmt:t=>`${(t.timeInZone||0).toFixed(1)}s in the zone`},{id:'trophy',title:'Participation Trophy',ok:()=>true,fmt:()=>'showed up!'},{id:'sport',
 title:'Good Sport',ok:()=>true,fmt:()=>'smiled through it'}];
function computeAwards(){let T=matchTotals(),won=Object.fromEntries(players.map(p=>[p.name,[]]));
 if(players.length>1)for(let a of DUEL?DUEL_AWARDS:AWARDS){if(a.on&&!a.on())continue;let vals=players.map(p=>({p,v:+a.v(T[p.name])||0})).sort((x,y)=>a.min?x.v-y.v:y.v-x.v),best=vals[0],next=vals[1];
  if(a.min?best.v>=next.v:best.v<=next.v||best.v<=0)continue;let lead=a.min?(next.v-best.v)/Math.max(next.v,1):(best.v-next.v)/best.v;won[best.p.name].push({id:a.id,title:a.title,value:Math.round(best.v*10)/10,detail:a.fmt(best.v),score:Math.round((a.w||1)*(.5+lead)*1000)/1000})}
 let used=new Set();for(let p of players){let list=won[p.name].sort((x,y)=>y.score-x.score);list.forEach((w,i)=>w.shown=i<3);if(list.length)continue;
  let t=T[p.name],f=AWARD_FILLERS.find(f=>!used.has(f.id)&&!(DUEL&&f.id==='tourist')&&f.ok(t))||AWARD_FILLERS.at(-1);used.add(f.id);list.push({id:f.id,title:f.title,filler:true,
  detail:f.fmt(t),score:0,shown:true})}
 return won}
function showAwards(){flow='awards';flowAt=performance.now();awardSel=0;matchAwards=computeAwards();let w=roundWinner,last=roundData.at(-1);
 $('#awards').style.setProperty('--wc',w.color);$('#awTitle').textContent=`${w.name.split(' ')[1].toUpperCase()} ${DUEL?'WINS THE DUEL':'IS MAYOR'}!`;$('#awMoral').innerHTML=settings.moralCard&&last?.moral?`<span>The moral of the story</span>${last.moral}`:'';
 $('#awCards').innerHTML=players.slice().sort((a,b)=>a.slot-b.slot).map((p,i)=>{let place=1+players.filter(q=>q.roundWins>p.roundWins).length,pills=matchAwards[p.name].filter(a=>a.shown).map((a,j)=>`<div class="aw-pill" style="--j:${j}">${a.title}<small>${a.detail}</small></div>`).join('');
  return `<div class="aw-card${p===w?' win':''}" style="--pc:${p.color};--i:${i}"><div class="aw-disc">${portraitHTML(p.slot,p===w?'win':'idle',p.sp)}${p===w?`<span class="aw-crown">${CROWN_SVG}</span>`:`<span class="aw-flag">${place}</span>`}</div>${pills}</div>`}).join('');
 renderAwardButtons();setTimeout(()=>{if(flow==='awards')renderAwardButtons()},FLOW_LOCK*1000+20);buildStats();$('#awards').classList.add('show');drawPortraits();beep(784,.1,'triangle',.05,.1);beep(988,.1,'triangle',.05,.22);beep(1319,.35,'triangle',.05,.34);logFinalize(true,'complete')}
function renderAwardButtons(){$$('#awButtons .fpill').forEach((b,i)=>{b.classList.toggle('sel',i===awardSel);b.classList.toggle('locked',!flowReady())})}
function awardAction(a){if(!flowReady())return;if(a==='rematch'){hideFlow();rematch()}else leaveMatch(a==='menu'?'menu':'select')}
function toggleStats(on=!statsOpen){if(!flow)return;statsOpen=on;$('#statsPanel').classList.toggle('show',on);beep(on?620:480,.05,'triangle',.03)}
// One input step on the flow screens (keyboard, pad or mouse alike).
function flowInput(m){if(statsOpen){if(m.back||m.stats||m.act)toggleStats(false);return}if(m.stats){toggleStats(true);return}
 if(flow==='tally'){if(m.act||m.start)flowContinue();return}
 if(flow==='awards'){let n=$$('#awButtons .fpill').length;if(m.left||m.up){awardSel=(awardSel+n-1)%n;renderAwardButtons()}else if(m.right||m.down){awardSel=(awardSel+1)%n;renderAwardButtons()}else if(m.act||m.start)awardAction($$('#awButtons .fpill')[awardSel].dataset.a)}}
// Cartographic palette: lightness carries rules (light land is safe, the dark road kills), hue carries place.
// Gold is reserved for prizes (none in this mode); saturated colour belongs to players, their spawns, and the zone
// they hold. The zone is otherwise neutral white. Vehicles carry a danger code outside the player hues: lemon taxis,
// peach ice-cream trucks (long), mint sports cars with pink stripes (fastest).
// City street detail stays inside those rules: pale paving and sidewalks, dark asphalt, muted building roofs.
// Storybook town: the layout in mid-tone storybook colours, with candy roofs and furniture and candy vehicles: a lemon
// taxi, a peach ice-cream truck and a mint sports car with a pink stripe. The lane telegraphs keep their colours
// (TELEGRAPH_RGB).
// One ground palette for every floor layer. A soft slate road (the darkest surface, so it still reads as the one that
// kills), cream-white markings, one stone family shared with the hall and the cutting (pavement slabs, plaza
// flagstones, header and border courses, kerbs), two greens (lawn, bed), soil and gravel. The plazas are paving, so
// PAL.land, the safe ground in every preview, is the flagstone. Gameplay colours (the slots, prize gold, telegraph red)
// never appear in the floor, and its detail stays within a few percent of lightness.
const GROUND={road:'#6b6580',roadLight:'rgba(255,250,240,.035)',roadDark:'rgba(30,22,45,.05)',grainLight:'rgba(255,250,240,.035)',grainDark:'rgba(20,14,30,.06)',
 mark:'#f4eedf',markRGB:'244,238,223',sportTint:'rgba(232,140,180,.13)',chevron:'rgba(244,238,223,.28)',zebra:'rgba(244,238,223,.72)',manhole:'#5a546c',
 pave:'#ece2cf',flag:'#e4d7c0',header:'#d3c2a5',joint:'#d6c8ad',seam:'rgba(110,88,60,.16)',kerb:'#ddd0b8',kerbLit:'#efe6d4',kerbFace:'#b9a98c',warm:'#e9d8bf',
 litEdge:'rgba(255,252,244,.4)',shadeEdge:'rgba(110,88,60,.09)',lawn:'#a4d293',bed:'#8cc27f',soil:'#9a7660',gravel:'#ecdfc0',grate:'#8a8094',
 flowers:['#fff3c4','#f2b09a','#d9c7e6']};
const PAL={land:GROUND.flag,kerb:'#dcc08f',slab:'rgba(150,125,90,.2)',sidewalk:GROUND.pave,sidewalkJoint:'rgba(120,85,45,.18)',kerbStone:GROUND.kerb,
 median:GROUND.lawn,medianEdge:'#e2f5d8',road:GROUND.road,roadEdge:GROUND.mark,laneMark:GROUND.mark,zebra:GROUND.zebra,sportTint:GROUND.sportTint,
 manhole:GROUND.manhole,prize:'#ffc93c',prizeInk:'#2b2111',ink:'#2a1e33',car:'#ffe24a',carGlass:'#5d72b0',truckBox:'#ffa772',truckCab:'#ff8752',sport:'#7fe4bd',
 sportStripe:'#ff6fa6',tyre:'#3d3150',truckFairing:'#ffc9a3',bumper:'#b6a2d6',headlight:'#fffbd0',taxiSign:'#ffffff',fence:'#6b528c',fenceLight:'#efe2ff',
 shadow:'rgba(45,25,75,.24)',
 plaza:['#e6dccb','#e2d7c4','#e9e0d1','#dfd3bf'],plazaJoint:GROUND.joint,
 roofs:['#ee8fb2','#f2c35c','#7fbbe8','#ad93ea','#f0a26e','#8fd1a8'],awnings:['#e05f92','#4fa8e0','#e9ad2c','#8e6ce0'],glass:'#7c99d4',
 lamp:'#6b528c',lampHead:'#fff0a0',kiosk:'#ff8f7f',kioskTop:'#ffe7dc',planter:'#a9784c',canopy:'#ff7fb0',canopyEdge:'#c4507e',benchFrame:'#8f63b5',
  benchSlat:'#ffc9df',hedge:'#62b45d',hedgeEdge:'#367f40',bin:'#3f9d92',binLid:'#93dbd0',bollard:'#6b528c',bollardTop:'#efe2ff',planterBox:'#cf8f6c',
  soil:'#8f6644',shrub:'#ff9cc8',shrubEdge:'#c4609a',parasol:['#ff7fb0','#fff3e0'],cafeTable:'#8f63b5',chair:'#7fc6f5',rack:'#6b528c',bike:'#5e4a7e',
  leaves:['#e3a37e','#e7c682','#c99c8a'],
 canopies:['#ff7fb0','#4fd19e','#ffc93a','#a07ff0'],flowers:['#ff6fa6','#ffe24a','#ffffff','#9a78ef']};
