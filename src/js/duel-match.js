// ---------- Duel rounds, HUD and results (kungfu-combat, S2) ----------
// A round starts with its intro (duelStartRound: ROUND n, then FIGHT!) and ends when at most one fighter stands
// (duelRoundOver, called after hits land): a K.O. gives the survivor the round, a double K.O. (a trade that KOs both)
// replays it with no point. The KO hold (duelKO) keeps the round in play for duelRoundHold s with nobody's input: the
// first duelKoSlow s run at duelKoSlowX speed and the winner cheers from DUEL_CHEER_AT. Then the next round starts at
// once, or, at roundWins, the match ends on the round tally (the duel's only tally), ratings if on, then the awards. A
// winner who is down gets up in place as soon as the body settles, then cheers.
// Each round's result (winner, how it ended, duration, every fighter's stats) goes into roundData, as King of the
// Hill's did, so the results JSON, match totals and stats panel read it the same way. score is 1 for the round's winner.
var duelKO=null;
// Advances the KO hold; returns the step's speed (the slow motion).
function duelRoundStep(dt){let k=duelKO;if(!k)return 1;let slow=k.t<settings.duelKoSlow?settings.duelKoSlowX:1;k.t+=dt;
 if(k.t>=settings.duelRoundHold){duelKO=null;duelRoundNext(k.winner)}return slow}
function duelRoundOver(){if(duelKO||phase!=='play')return;let alive=players.filter(p=>p.alive);if(alive.length>1)return;let w=alive.length===1?alive[0]:null,
  reason=w?'ko':'doubleKO';
 duelKO={t:0,winner:w};if(w?.mv?.down)w.mv.down.auto=true;for(let p of players){p.score=p===w?1:0;p.stats.score=p.score}if(w)w.roundWins++;let over=!!w&&w.roundWins>=settings.roundWins;
 roundData.push({round,moral:pickMoral(),winner:w?.name??null,endReason:reason,duration:dp1(phaseTime),players:roundResultPlayers()});
 logEv('roundEnd',w,{round,reason,dur:dp1(phaseTime),matchOver:over});
 let ms=settings.duelRoundHold*1000*.8;if(w)callout({sub:over?`${w.name.split(' ')[0]} TAKES THE MATCH`:`${w.name.split(' ')[0]} WINS ROUND ${round}`,big:'K.O.!',color:w.color},ms);
 else callout({sub:'BOTH DOWN',big:'DOUBLE K.O.!',note:'NO POINT · ROUND AGAIN'},ms);beep(660,.12,'triangle',.05,.3);beep(880,.3,'triangle',.05,.42)}
function duelRoundNext(w){if(w&&w.roundWins>=settings.roundWins){phase='roundEnd';roundWinner=w;crownId=w.id;roundEndAt=performance.now();showTally();return}
 if(w)round++;startRound()}

// ----- The duel's HUD: a health bar per fighter along the top -----
// P1 on the left, P2 mirrored on the right: the tag and name, the health bar in the fighter's colour over the lag chunk
// (hpLag, the white that drains after a hit), turning red under hpTier3, a pip per round win needed, and a DOWN tag while
// the fighter is knocked down. S4: a thin guard bar under the health bar, shown only while the guard is below full,
// brightening for a moment on each blocked hit and pulsing red through a guard break's stagger.
function duelHudBuild(){let el=$('#duelHud');if(!el){el=document.createElement('div');el.id='duelHud';$('#game .canvas-wrap').append(el)}
 el.innerHTML=players.slice().sort((a,b)=>a.slot-b.slot).map((p,i)=>{let [tag,name]=p.name.split(' ');return `<div class="dh${i?' east':''}" data-id="${p.id}"
  style="--pc:${p.color}"><div class="dh-top"><b>${tag}</b><span>${name}</span><em class="dh-down">DOWN</em></div><div class="dh-bar"><i class="dh-lag"></i><i class="dh-hp"></i></div><div class="dh-guard"><i></i></div>
  <div class="dh-pips">${'<i></i>'.repeat(settings.roundWins)}</div></div>`}).join('');el.hidden=false}
function duelHudUpdate(){for(let el of $$('#duelHud .dh')){let p=players.find(q=>q.id===+el.dataset.id);if(!p)continue;let max=p.hpMax||settings.duelHp,
  h=Math.round(clamp(p.hp/max,0,1)*200)/200,l=Math.round(clamp((p.hpLag??p.hp)/max,0,1)*200)/200,dn=p.alive&&p.mv?.st==='down',df=p.mv?.def,g=df?Math.round(clamp(df.guard/settings.duelGuard,0,1)*100)/100:1,gf=!!df&&simTime-df.flashT<.12,gb=!!df&&df.stag>0,
  key=`${h}|${l}|${p.roundWins}|${p.alive}|${dn}|${g}|${gf}|${gb}`;if(el.dataset.k===key)continue;el.dataset.k=key;
  el.style.setProperty('--g',g);el.classList.toggle('guarding',p.alive&&g<1);el.classList.toggle('gflash',gf);el.classList.toggle('gbroken',gb);
  el.style.setProperty('--h',h);el.style.setProperty('--l',l);el.classList.toggle('low',p.alive&&h<settings.hpTier3/100);el.classList.toggle('dead',!p.alive);el.classList.toggle('down',dn);
  [...el.querySelectorAll('.dh-pips i')].forEach((pip,i)=>pip.classList.toggle('won',i<p.roundWins))}}

// ----- Awards and the stats panel -----
// The duel's awards replace King of the Hill's (computeAwards); the fillers and the placing by round wins stay.
const DUEL_AWARDS=[
 {id:'headhunter',title:'Head Hunter',v:t=>t.headHits,fmt:v=>`${v} head hit${v===1?'':'s'}`,w:1.2},
 {id:'untouchable',title:'Untouchable',v:t=>t.hitsTaken,min:true,fmt:v=>v?`only ${v} hit${v===1?'':'s'} taken`:'never got hit',w:1.2},
 {id:'whiff',title:'Whiff Merchant',v:t=>t.whiffs,fmt:v=>`${v} whiff${v===1?'':'s'}`},
 {id:'combo',title:'Combo Artist',v:t=>t.longestString,fmt:v=>`landed a ${v}-hit string`,w:1.1},
 {id:'floor',title:'Floor Inspector',v:t=>t.stompsLanded,fmt:v=>`${v} stomp${v===1?'':'s'} landed`,w:1.1},
 {id:'tables',title:'Turn the Tables',v:t=>t.counters,fmt:v=>`${v} reversal${v===1?'':'s'}`,w:1.3},
 {id:'walldeco',title:'Wall Decorator',v:t=>t.wallSplats,fmt:v=>`${v} wall-splat${v===1?'':'s'}`,w:1.2}];
// S5's stats (src/js/duel-moves.js, duel-grab.js, duel-down.js), on top of freshStats: each context move thrown and
// landed, knees ducked and sweeps jumped (by the dodger), grabs (grabAttempts, grabsLanded, timesGrabbed as before)
// and techs, throws into the wall, leg-catches and redirects (both also count in counters), wall-splats caused and taken.
function duelStats0(){return{knees:0,kneesLanded:0,sweeps:0,sweepsLanded:0,flyingKicks:0,flyingKicksLanded:0,ducked:0,jumpedSweeps:0,grabAttempts:0,grabsLanded:0,
 timesGrabbed:0,grabTechs:0,throwsIntoWall:0,legCatches:0,redirects:0,wallSplats:0,wallSplatted:0}}
// The stats panel: the shared required table (score is rounds won; the prize, push and carrier columns stay 0 in the
// duel), then the duel's own table for the match and one row per round.
function duelBuildStats(T){let list=players.slice().sort((a,b)=>b.roundWins-a.roundWins||a.slot-b.slot),name=p=>`<td style="--pc:${p.color}"><b>${p.name}</b></td>`,
  tbl=(head,rows)=>`<table class="results-table"><thead><tr><th>Player</th>${head.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table>`;
 $('#spTitle').textContent=matchOver?'Match stats':`Match stats · after round ${round}`;$('#spDetail').textContent='The duel in detail';
 $('#scoreRows').innerHTML=tbl(['Round wins','Score (rounds won)','Prizes banked','Prizes dropped','Deaths (KOs taken)','Pushes landed','Carrier interceptions','Time carrying'],
  list.map(p=>{let m=T[p.name]||{};return `<tr>${name(p)}<td>${p.roundWins}</td><td>${m.score||0}</td><td>${m.prizesBanked||0}</td><td>${m.prizesDropped||0}</td>
   <td>${m.deaths||0}</td><td>${m.pushesLanded||0}</td><td>${m.carrierInterceptions||0}</td><td>${(m.timeCarrying||0).toFixed(1)}s</td></tr>`}).join(''));
 $('#resultBody').innerHTML=`<h3>Striking</h3>${tbl(['Strikes','Landed','Whiffs','Head','Torso','Legs','Counter-hits','Longest string','Damage dealt','Damage taken','KOs'],
  list.map(p=>{let m=T[p.name]||{};return `<tr>${name(p)}<td>${m.strikes||0}</td><td>${m.strikesLanded||0}</td><td>${m.whiffs||0}</td><td>${m.headHits||0}</td>
   <td>${m.torsoHits||0}</td><td>${m.legsHits||0}</td><td>${m.counterHits||0}</td><td>${m.longestString||0}</td><td>${Math.round(m.damageDealt||0)}</td>
   <td>${Math.round(m.damageTaken||0)}</td><td>${m.combatKOs||0}</td></tr>`}).join(''))}<h3>Knockdowns</h3>${tbl(['Knockdowns','Knocked down','Stomps landed','Got up in place','Rolled away','Get-up kicks'],
  list.map(p=>{let m=T[p.name]||{};return `<tr>${name(p)}<td>${m.knockdowns||0}</td><td>${m.knockedDown||0}</td><td>${m.stompsLanded||0}</td><td>${m.getupPlace||0}</td>
   <td>${m.getupRoll||0}</td><td>${m.getupKick||0}</td></tr>`}).join(''))}<h3>Defence</h3>${tbl(['Reversals','Reversed','Windows','Whiffed windows','Blocks','Chip taken','Guard breaks','Guard broken','Time blocking'],
  list.map(p=>{let m=T[p.name]||{};return `<tr>${name(p)}<td>${m.counters||0}</td><td>${m.timesCountered||0}</td><td>${m.parryAttempts||0}</td><td>${m.parryWhiffs||0}</td>
   <td>${m.strikesBlocked||0}</td><td>${Math.round(m.chipDamage||0)}</td><td>${m.blocksBroken||0}</td><td>${m.guardBroken||0}</td><td>${(m.timeBlocking||0).toFixed(1)}s</td></tr>`}).join(''))}
  <h3>Context moves</h3>${tbl(['Knees','Sweeps','Flying kicks','Knees ducked','Sweeps jumped','Grabs','Techs','Into the wall','Leg-catches','Redirects','Wall-splats','Splatted'],
  list.map(p=>{let m=T[p.name]||{},f=(a,b)=>`${m[a]||0}/${m[b]||0}`;return `<tr>${name(p)}<td>${f('kneesLanded','knees')}</td><td>${f('sweepsLanded','sweeps')}</td>
   <td>${f('flyingKicksLanded','flyingKicks')}</td><td>${m.ducked||0}</td><td>${m.jumpedSweeps||0}</td><td>${f('grabsLanded','grabAttempts')}</td><td>${m.grabTechs||0}</td>
   <td>${m.throwsIntoWall||0}</td><td>${m.legCatches||0}</td><td>${m.redirects||0}</td><td>${m.wallSplats||0}</td><td>${m.wallSplatted||0}</td></tr>`}).join(''))}<h3>Rounds</h3><table class="results-table"><thead><tr><th>Round</th><th>Winner</th>
   <th>Ended</th><th>Duration</th></tr></thead><tbody>${roundData.map(d=>`<tr><td>${d.round}</td><td>${d.winner??'—'}</td><td>${d.endReason==='ko'?'K.O.':'Double K.O.'}</td>
   <td>${d.duration.toFixed(1)}s</td></tr>`).join('')}</tbody></table>`}
