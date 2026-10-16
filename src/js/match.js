// A player is in the zone when alive, solid and their centre is inside the circle: a phaser neither fills nor contests.
function inZone(p){return p.alive&&!isPhasing(p)&&!p.heldBy&&len(p.x-W/2,p.y-H/2)<=settings.zoneRadius}
// Each player has a fill timer. A lone player in the zone fills theirs; a contested player's pauses; anyone outside,
// including the dead, drains at zoneDrainRate, never below 0. Reaching zoneFillTime wins the round at once.
// The king is the last player to hold the zone alone; they stay king while others contest it, until they leave, the
// zone empties, or someone else holds it alone. A king who leaves because of a push, or a death during someone's
// knockback, gives each player responsible an eviction; a king who phases simply loses the title. A phaser's own timer
// pauses wherever they are.
const FILL_MILESTONE=5,FINAL_TICKS=3,URGENT_TIME=10;
function updateZone(dt){
 let present=players.filter(inZone),sole=present.length===1?present[0]:null,king=players.find(p=>p.id===zoneKingId);
 if(king&&!present.includes(king)){let by=!king.alive?king.deathCredit||[]:isPhasing(king)?[]:king.heldBy?[king.heldBy]:king.knockActive&&king.pushedBy?king.pushedBy:[];for(let a of by)if(a!==king)a.stats.evictions++;zoneKingId=-1}
 if(sole)zoneKingId=sole.id;else if(!present.length)zoneKingId=-1;
 if(present.length>1&&zoneCount<=1)beep(118,.14,'sawtooth',.025);
 zoneScorerId=sole?sole.id:-1;zoneCount=present.length;
 for(let p of present){p.stats.timeInZone+=dt;if(present.length>1)p.stats.timeContested+=dt}
 for(let p of players){let state=p===sole?'fill':present.includes(p)||isPhasing(p)?'paused':p.fill>0&&settings.zoneDrainRate>0?'drain':'idle';
  if(state==='drain'){if(p.fillState!=='drain')beep(260,.16,'triangle',.03);p.fill=Math.max(0,p.fill-settings.zoneDrainRate*dt);p.stats.timeDrained+=dt}
  p.fillState=state}
 if(!sole)return;
 let goal=settings.zoneFillTime,before=sole.fill;sole.fill=Math.min(goal,sole.fill+dt);sole.stats.timeScoring+=dt;
 if(sole.fill>=goal-1e-9){sole.fill=goal;endRound(sole,'fill');return}
 // Cues: a pulse and soft tick at every FILL_MILESTONE seconds, then a tick for each of the last FINAL_TICKS seconds.
 let crossed=v=>Math.floor(before/v+1e-9)<Math.floor(sole.fill/v+1e-9);
 if(sole.fill>=goal-FINAL_TICKS-1e-9&&crossed(1)){beep(1320,.06,'sine',.045);zonePulse={color:sole.color,t:ZONE_PULSE_TIME};sole.campPulse=CAMP_PULSE}
 else if(crossed(FILL_MILESTONE)){beep(1180,.05,'sine',.035);zonePulse={color:sole.color,t:ZONE_PULSE_TIME};sole.campPulse=CAMP_PULSE}
}
// Round time limit (roundTimeLimit seconds, 0 = none): at time-out the highest fill wins the round. A tie for the lead
// starts overtime, which ends the moment one player's fill is strictly higher than everyone else's.
const TIE_EPS=1e-6;
function soleLeader(){let best=Math.max(...players.map(p=>p.fill)),top=players.filter(p=>p.fill>=best-TIE_EPS);return top.length===1?top[0]:null}
function updateRoundTime(){if(phase!=='play'||!settings.roundTimeLimit)return;if(!overtime&&phaseTime<settings.roundTimeLimit-1e-9)return;let leader=soleLeader();
 if(leader){endRound(leader,overtime?'overtime':'timeout');return}
 if(!overtime){overtime=true;logEv('overtime');callout({sub:'TIED AT TIME',big:'OVERTIME',note:'NEXT LEAD WINS'},1400);beep(300,.18,'sawtooth',.05);beep(300,.18,'sawtooth',.05,.24)}}
function updateFlow(dt){if(phase==='countdown'){phaseTime-=dt;if(phaseTime<=0){phase='play';phaseTime=0;logEv('go');callout({big:DUEL?'FIGHT!':'GO!'},700);beep(720,.13)}}else if(phase==='play')phaseTime+=dt}
// score is the fill in seconds at the round's end, to one decimal.
function roundResultPlayers(){return players.map(p=>({name:p.name,baseSlot:p.baseSlot,character:p.sp,loadout:p.ability,...p.stats,
 averageCharge:p.stats.pushes?Math.round(p.stats.chargeSum/p.stats.pushes*1000)/1000:0,lungeDistance:Math.round(p.stats.lungeDistance),
 ...Object.fromEntries(['damageDealt','damageTaken','damageTakenStrikes','damageTakenCars','damageTakenThrows'].map(k=>[k,Math.round(p.stats[k]*10)/10])),
 timeHeld:Math.round(p.stats.timeHeld*100)/100,score:p.score}))}
// reason is how the round ended: 'fill', 'timeout' or 'overtime'.
function endRound(winner,reason){if(roundWinner)return;clearScene(gameScene,players,true);for(let p of players){p.score=Math.round(p.fill*10)/10;
 p.stats.score=p.score}let wore=players.find(p=>p.id===crownId);roundWinner=winner;winner.roundWins++;crownId=winner.id;roundEndAt=performance.now();
 roundData.push({round,moral:pickMoral(),winner:winner.name,crownWornBy:wore?wore.name:null,endReason:reason,duration:Math.round(phaseTime*10)/10,
 traffic:settings.trafficMode,waves:wavesOn()&&waves?{rushes:waves.rushes,patterns:{...waves.patterns}}:null,players:roundResultPlayers()});logEv('roundEnd',
 winner,{round,reason,dur:dp1(phaseTime),fills:Object.fromEntries(players.map(p=>[p.id,p.score])),matchOver:winner.roundWins>=settings.roundWins});
 phase='roundEnd';buildHUD();clearTimeout(flowTimer);flowTimer=setTimeout(showTally,ROUND_END_BEAT*1000);beep(660,.12,'triangle',.05);beep(880,.3,'triangle',
 .05,.12)}
function pipsHTML(wins){let out='';for(let i=0;i<settings.roundWins;i++)out+=`<i class="pip${i<wins?' won':''}"></i>`;return `<span class="pips">${out}</span>`}
// Round flow. After the iris the arena freezes, blurred and dimmed, under the round tally: a trophy, one row
// per player with a pip per round win needed (the new pip pops in) and a crown badge dropping onto the round winner,
// who wears it next round. Any player continues (Push, Enter, Space, A) after FLOW_LOCK. At match end the tally hands
// on to the awards: "NAME WINS!", one card per player with its final placing (the winner's card solid, crowned) and up
// to three match awards, the moral as a ribbon, and Rematch, Character Select and Main Menu. Stats (Tab, Select or the
// pill) opens the required stats table, the detailed tables and Copy Results JSON over either screen.
const FLOW_LOCK=1;var flow=null,flowAt=0,flowTimer=0,crownId=null,matchOver=false,statsOpen=false,awardSel=0,matchAwards=null;
function isCrowned(p){return crownId!=null&&p.id===crownId&&players.includes(p)}
function flowReady(){return performance.now()-flowAt>=FLOW_LOCK*1000}
function hideFlow(){flow=null;statsOpen=false;rateUI=null;clearTimeout(flowTimer);for(let id of ['#tally','#ratings','#awards','#statsPanel'])$(id).classList.remove('show')}
function showTally(){if(phase!=='roundEnd'||flow)return;matchLive=false;hideCallout();flow='tally';flowAt=performance.now();matchOver=roundWinner.roundWins>=settings.roundWins;draw3D();drawExt();
 let first=roundWinner.name.split(' ')[1].toUpperCase();$('#tally').classList.toggle('final',matchOver);$('#tally').style.setProperty('--wc',roundWinner.color);$('#tallyRound').textContent=DUEL?`${first} WINS THE DUEL!`:matchOver?`${first} IS MAYOR!`:`${first} TAKES OFFICE!`;
 $('#tallyRows').innerHTML=players.slice().sort((a,b)=>a.slot-b.slot).map((p,i)=>{let pips='';for(let k=0;k<settings.roundWins;k++)pips+=`<i class="${k<p.roundWins?'won':''}${p===roundWinner&&k===p.roundWins-1?' fresh':''}"></i>`;
  return `<div class="trow${p===roundWinner?' win':''}" style="--pc:${p.color};--i:${i}"><span class="tag">${p.name.split(' ')[0]}</span><div class="tbar"><div class="tport">${portraitHTML(p.slot,
   p===roundWinner?'win':'idle',p.sp)}${p.id===crownId?`<span class="tcrown">${CROWN_SVG}</span>`:''}</div><div class="tpips">${pips}</div></div></div>`}
   ).join('');
 buildStats();$('#tallyGo').classList.add('locked');$('#tally').classList.add('show');drawPortraits();setTimeout(()=>{if(flow==='tally'){$('#tallyGo').classList.remove('locked');beep(990,.06,'triangle',.04)}},FLOW_LOCK*1000);
 beep(523,.08,'triangle',.04,.6);beep(784,.12,'triangle',.045,.7);if(matchOver){beep(1047,.3,'triangle',.05,.9);beep(1319,.4,'triangle',.04,1.05)}}
function flowContinue(){if(!flowReady())return;if(flow==='tally'){$('#tally').classList.remove('show');if(matchOver){if(ratingsWanted())showRatings();else showAwards()}else{hideFlow();nextRound()}}}
function nextRound(){round++;startRound()}
function rematch(){for(let p of players)p.roundWins=0;campSlogans();round=1;roundData=[];roundRestarts=0;matchAwards=null;logMatchStart();startRound()}
function leaveMatch(to){hideFlow();crownId=null;matchAwards=null;returnToLobby();if(to==='menu')goMainMenu()}
// The stats panel: the required per-player table for the match so far (totals over the completed rounds), then the
// last round's detailed tables.
function buildStats(){if(DUEL){duelBuildStats(matchTotals());return}let byScore=players.slice().sort((a,b)=>b.score-a.score),t=v=>`${v.toFixed(1)}s`,T=matchTotals();
 $('#spTitle').textContent=(matchOver?'Match stats':`Match stats · after round ${round}`)+` · Traffic: ${trafficLabel()}`;$('#spDetail').textContent=`Round ${round} in detail`;
 $('#scoreRows').innerHTML=`<table class="results-table"><thead><tr><th>Player</th><th>Round wins</th><th>Score (zone fill)</th><th>Prizes banked</th>
  <th>Prizes dropped</th><th>Deaths</th><th>Pushes landed</th><th>Carrier interceptions</th><th>Time carrying</th><th>Ring-outs</th>
  <th>Out-of-bounds deaths</th><th>Time out of bounds</th><th>Close calls</th></tr></thead><tbody>${players.slice().sort((a,
  b)=>b.roundWins-a.roundWins||a.slot-b.slot).map(p=>{let m=T[p.name]||{};
  return `<tr><td style="--pc:${p.color}"><b>${p.name}</b></td><td>${p.roundWins}</td><td>${(m.score||0).toFixed(1)}s</td><td>${m.prizesBanked||0}</td>
   <td>${m.prizesDropped||0}</td><td>${m.deaths||0}</td><td>${m.pushesLanded||0}</td><td>${m.carrierInterceptions||0}</td><td>${t(m.timeCarrying||0)}</td>
   <td>${m.ringOuts||0}</td><td>${m.oobDeaths||0}</td><td>${t(m.timeOutOfBounds||0)}</td><td>${m.closeCalls||0}</td></tr>`}
  ).join('')}</tbody></table>`;
 // Ability columns a player's loadout does not use show —; columns about pushing into a blocker or a phaser apply to all.
 let nameCell=p=>`<td style="--pc:${p.color}"><b>${p.name}</b></td>`,own=(p,ability,v)=>p.ability===ability?v:'—',
  rows=byScore.map(p=>`<tr>${nameCell(p)}<td>${ABILITIES[p.ability].label}</td><td>${p.score}</td><td>${p.stats.pushesLanded}/${p.stats.pushAttempts}</td>
   <td>${p.stats.deaths}</td><td>${p.stats.prizesBanked}/${p.stats.prizesDropped}</td><td>${p.stats.carrierInterceptions}</td>
   <td>${t(p.stats.timeCarrying)}</td></tr>`).join(''),
  hillRows=byScore.map(p=>`<tr>${nameCell(p)}<td>${t(p.stats.timeInZone)}</td><td>${t(p.stats.timeScoring)}</td><td>${t(p.stats.timeContested)}</td><td>${p.stats.evictions}</td><td>${p.stats.trafficKillsCaused}</td><td>${t(p.stats.timeDrained)}</td></tr>`).join(''),
  blockRows=byScore.map(p=>`<tr>${nameCell(p)}<td>${own(p,'block',p.stats.pushesBlocked)}</td><td>${own(p,'block',p.stats.blocksBroken)}</td><td>${own(p,'block',p.stats.quickRebreaks)}</td><td>${own(p,
   'block',t(p.stats.timeBlocking))}</td><td>${own(p,'block',p.stats.parries)}</td><td>${own(p,'block',p.stats.parryWhiffs)}</td><td>${own(p,'block',
   p.stats.parryAttempts)}</td><td>${own(p,'block',
   Math.round(p.stats.whiffMeterSpent*100)+'%')}</td><td>${p.stats.timesParried}</td><td>${p.stats.parryPunishes}</td><td>${t(p.stats.timeStunned)}</td><td>${own(p,
   'block',p.stats.carsBlocked)}</td><td>${own(p,'block',p.stats.trucksBlocked)}</td><td>${own(p,'block',p.stats.sportCarsBlocked)}</td><td>${own(p,'block',
   p.stats.knockbackCarBlocks)}</td><td>${own(p,'block',p.stats.frogsSavedByShield)}</td><td>${own(p,'block',
   Math.round(p.stats.carStamina*100)+'%')}</td></tr>`).join(''),
  phaseRows=byScore.map(p=>{let s=p.stats;return `<tr>${nameCell(p)}<td>${own(p,'phase',s.phaseEntries)}</td><td>${own(p,'phase',
   t(s.timePhasing))}</td><td>${own(p,'phase',s.exhaustions)}</td><td>${own(p,'phase',s.pushesPhased)}</td><td>${s.pushesIntoPhase}</td><td>${own(p,'phase',
   s.carsPhased)}</td><td>${own(p,'phase',s.phaseEndDeaths)}</td><td>${own(p,'phase',s.phaseSaves)}</td><td>${own(p,'phase',s.phaseDenied)}</td><td>${own(p,
   'phase',s.chargesCancelled)}</td><td>${own(p,'phase',Math.round(s.carStamina*100)+'%')}</td></tr>`}).join(''),
  pushRows=byScore.map(p=>{let s=p.stats;
   return `<tr>${nameCell(p)}<td>${s.pushes}</td><td>${pushCharged()?s.pushChargesSpent:'—'}</td>
    <td>${s.pushes?Math.round(s.chargeSum/s.pushes*100)+'%':'—'}</td><td>${s.fullChargePushes}</td><td>${s.tapPushes}</td>
    <td>${s.pushesTap} / ${s.pushesMid} / ${s.pushesFull}</td><td>${s.maxHoldFires} / ${s.maxHoldDecays}</td><td>${s.emptyPushPresses}</td>
    <td>${s.pushesQueued}</td><td>${Math.round(s.lungeDistance)}u</td><td>${s.pushesLanded}</td></tr>`}
   ).join(''),
  slapRows=byScore.map(p=>{let s=p.stats;
   return `<tr>${nameCell(p)}<td>${s.partsThrown}</td><td>${s.partHits}</td><td>${Math.round(s.partDamage)}</td><td>${s.crownHits}</td>
    <td>${s.partHitsTaken}</td><td>${s.partsBlocked}</td><td>${s.partsReflected}</td><td>${s.bonksLanded}</td><td>${s.bonksTaken}</td>
    <td>${s.dismemberments}</td><td>${s.ragdolls}</td><td>${s.headsOff}</td></tr>`}
   ).join(''),
  tauntRows=byScore.map(p=>{let s=p.stats,r=Math.round;
   return `<tr>${nameCell(p)}<td>${s.taunts}</td><td>${s.tauntsPunished}</td><td>${s.tauntRewards}</td><td>${s.tauntRewardsCut}</td><td>${s.tauntsCancelled}</td><td>${r(s.tauntStaminaGained*100)}%</td><td>${t(s.timePumped)}</td><td>${r(s.buffDamage)}</td><td>${r(s.damagePrevented)}</td></tr>`}
   ).join(''),
  deathRows=byScore.map(p=>`<tr>${nameCell(p)}<td>${p.stats.deaths}</td><td>${t(p.stats.timeDead)}</td><td>${p.stats.trafficKillsCaused}</td></tr>`).join(''),
  waveRows=byScore.map(p=>{let s=p.stats,wv=v=>wavesOn()?v:'—',gr=v=>classicTraffic()?'—':v;
   return `<tr>${nameCell(p)}<td>${wv(s.rushDeaths)}</td><td>${wv(s.lullDeaths)}</td><td>${s.carHitsSurvived}</td><td>${gr(s.graceSaves)}</td><td>${gr(s.graceCancelsCaused)}</td><td>${gr(s.graceCancelsSuffered)}</td></tr>`}
   ).join(''),
  boundsRows=byScore.map(p=>{let s=p.stats;return `<tr>${nameCell(p)}<td>${s.ringOuts}</td><td>${s.oobDeaths}</td><td>${t(s.timeOutOfBounds)}</td><td>${s.closeCalls}</td></tr>`}).join(''),
  combatRows=byScore.map(p=>{let s=p.stats,r=Math.round;
   return `<tr>${nameCell(p)}<td>${s.lightHits}/${s.lightAttacks}</td><td>${s.heavyHits}/${s.heavyAttacks}</td><td>${s.strikesBlocked}</td>
    <td>${s.strikesParried}</td><td>${r(s.damageDealt)}</td><td>${r(s.damageTaken)}</td>
    <td>${r(s.damageTakenStrikes)} / ${r(s.damageTakenThrows)} / ${r(s.damageTakenCars)}</td><td>${s.combatKOs}</td><td>${s.combatDeaths}</td>
    <td>${s.carHitsSurvived}</td><td>${s.flinches}</td><td>${s.staminaRefusals}</td><td>${s.lightTaps}</td><td>${s.heavyHolds}</td></tr>`}
   ).join(''),
  grappleRows=byScore.map(p=>{let s=p.stats;
   return `<tr>${nameCell(p)}<td>${s.grabsLanded}/${s.grabAttempts}</td><td>${s.throws}</td><td>${s.throwKills}</td><td>${s.timesGrabbed}</td>
    <td>${s.grabBreaks}</td><td>${s.counters}</td><td>${s.timesCountered}</td><td>${t(s.timeHeld)}</td><td>${s.thirdPartyRescues}</td><td>${s.grabDashes}</td>
    <td>${s.grabMisses} (${s.grabRefused})</td><td>${s.grabClashes}</td><td>${s.timesThrown}</td><td>${t(s.timeHeldOrThrown)}</td></tr>`}
   ).join(''),
  guardRows=byScore.map(p=>{let s=p.stats,r=Math.round;
   return `<tr>${nameCell(p)}<td>${t(s.timeGuarding)}</td><td>${s.guardCooldowns}</td><td>${s.throwImpacts}</td><td>${s.wallImpacts} / ${s.carImpacts} / ${s.bowlingHits}</td><td>${r(s.impactDamage)}</td><td>${s.impactsTaken}</td><td>${s.punishesLanded}</td><td>${s.crackedRaises}</td></tr>`}
   ).join(''),
  cityRows=byScore.map(p=>`<tr>${nameCell(p)}<td>${p.stats.obstacleSlams}</td><td>${p.stats.carDeaths}</td><td>${p.stats.truckDeaths}</td><td>${p.stats.sportCarDeaths}</td><td>${t(p.stats.timeOnMedian)}</td></tr>`).join('');
 $('#resultBody').innerHTML=`<h3>Shared</h3><table class="results-table"><thead><tr><th>Player</th><th>Loadout</th><th>Fill</th>
  <th>Pushes landed / tried</th><th>Deaths</th><th>Prizes banked / dropped</th><th>Interceptions</th><th>Carry time</th></tr></thead><tbody>${rows}</tbody>
  </table><h3>King of the Hill</h3><table class="results-table"><thead><tr><th>Player</th><th>In zone</th><th>Filling</th><th>Contested</th><th>Evictions</th>
  <th>Traffic kills caused</th><th>Draining</th></tr></thead><tbody>${hillRows}</tbody></table><h3>Push/Dash</h3><table class="results-table"><thead><tr>
  <th>Player</th><th>Pushes used</th><th>Charges spent</th><th>Average charge</th><th>Full-charge pushes</th><th>Tap pushes</th><th>Tap / mid / full</th>
  <th>Max-hold fires / decays</th><th>Out-of-charges presses</th><th>Queued by cooldown</th><th>Lunge distance</th><th>Pushes landed</th></tr></thead>
  <tbody>${pushRows}</tbody></table><h3>Block &amp; Parry</h3><table class="results-table"><thead><tr><th>Player</th><th>Pushes blocked</th>
  <th>Blocks broken</th><th>Quick re-breaks</th><th>Time blocking</th><th>Push parries</th><th>Parry whiffs</th><th>Parry attempts</th><th>Meter on whiffs</th><th>Times parried</th>
  <th>Stun punishes</th><th>Time stunned</th><th>Cars blocked</th><th>Trucks blocked</th><th>Sport cars blocked</th><th>Car blocks while knocked back</th>
  <th>Frogs saved</th><th>Stamina on cars</th></tr></thead><tbody>${blockRows}</tbody></table><h3>Phase</h3><table class="results-table"><thead><tr>
  <th>Player</th><th>Phases</th><th>Time phasing</th><th>Ran dry</th><th>Pushes phased</th><th>Pushes into a phaser</th><th>Cars phased</th>
  <th>Phase-end deaths</th><th>Phase saves</th><th>Phases refused</th><th>Charges cancelled</th><th>Meter on cars</th></tr></thead><tbody>${phaseRows}</tbody>
  </table><h3>Combat</h3><table class="results-table"><thead><tr><th>Player</th><th>Light hits / tries</th><th>Heavy hits / tries</th><th>Strikes blocked</th>
  <th>Strikes parried</th><th>Damage dealt</th><th>Damage taken</th><th>Taken: strikes / throws / cars</th><th>KOs</th><th>KO'd</th><th>Car hits survived</th>
  <th>Flinches</th><th>Tired refusals</th><th>Light taps</th><th>Heavy holds</th></tr></thead><tbody>${combatRows}</tbody></table>
  <h3>Guard &amp; throw impacts · ${GUARD_INFO[settings.guardRecharge]} guard · damage tune ${damageC3()?'C3':'X39.08'}</h3><table class="results-table"><thead>
  <tr><th>Player</th><th>Time holding the guard</th><th>Guard cooldowns</th><th>Throw impacts caused</th><th>Walls / cars / bowling</th>
  <th>Impact damage dealt</th><th>Impacts taken</th><th>Punishes on Broken / Exhausted</th><th>Raised while cracked / too low</th></tr></thead>
  <tbody>${guardRows}</tbody></table><h3>Grapple · grab mode ${grabLabel()}${settings.grabGuardOnly&&!grabNone()?' · guard-breaker only':''} · bowling ${settings.throwBowling?'on':'off'}</h3>
  <table class="results-table"><thead><tr><th>Player</th><th>Grabs landed / tried</th><th>Throws</th><th>Throw kills</th><th>Times grabbed</th><th>Breaks</th>
  <th>Counters</th><th>Countered</th><th>Time held</th><th>Rescues</th><th>Grab dashes</th><th>Misses (refused)</th><th>Clashes</th><th>Times thrown</th>
  <th>Time held or thrown</th></tr></thead><tbody>${grappleRows}</tbody></table><h3>Slapstick</h3><table class="results-table"><thead><tr><th>Player</th>
  <th>Parts thrown</th><th>Part hits</th><th>Part damage</th><th>Crown hits</th><th>Hit by parts</th><th>Parts blocked</th><th>Parts reflected</th>
  <th>Bonks landed</th><th>Bonks taken</th><th>Came apart</th><th>Ragdolled</th><th>Heads knocked off</th></tr></thead><tbody>${slapRows}</tbody></table>
  <h3>Trash talk</h3><table class="results-table"><thead><tr><th>Player</th><th>Taunts</th><th>Taunters punished</th><th>Rewards earned</th><th>Rewards cut</th>
  <th>Cancelled</th><th>Stamina gained</th><th>Time pumped</th><th>Buff damage</th><th>Damage prevented</th></tr></thead><tbody>${tauntRows}</tbody></table>
  <h3>Death &amp; Respawn</h3><table class="results-table"><thead><tr><th>Player</th><th>Deaths</th><th>Time dead</th><th>Traffic kills caused</th></tr></thead>
  <tbody>${deathRows}</tbody></table><h3>Waves &amp; Stagger</h3><table class="results-table"><thead><tr><th>Player</th><th>Rush deaths</th><th>Lull deaths</th>
  <th>Car hits survived</th><th>Grace saves</th><th>Grace cancels caused</th><th>Grace cancels suffered</th></tr></thead><tbody>${waveRows}</tbody></table>
  <p class="muted" style="font-size:12px">${(w=>w.enabled?`Rushes played: ${w.rushesPlayed} · patterns drawn: ${Object.entries(w.patternsDrawn).map(([k,
  v])=>`${settings.wavePatterns.find(p=>p.id===k)?.name??k} ×${v}`).join(', ')||'none'}`:'Waves off: steady traffic')(waveTotals())}</p><h3>Bounds</h3>
   <table class="results-table"><thead><tr><th>Player</th><th>Ring-outs</th><th>Out-of-bounds deaths</th><th>Time out of bounds</th><th>Close calls</th></tr>
   </thead><tbody>${boundsRows}</tbody></table><h3>City</h3><table class="results-table"><thead><tr><th>Player</th><th>Obstacle slams</th><th>Taxi deaths</th>
   <th>Truck deaths</th><th>Sport-car deaths</th><th>On the podium</th></tr></thead><tbody>${cityRows}</tbody></table>
   <p class="muted" style="font-size:12px;margin-bottom:10px">Prize columns are shared across prototypes and stay 0 in this mode.${roundRestarts?` Rounds restarted this match: ${roundRestarts}.`:''}</p>`}
function waveTotals(){let t={enabled:wavesOn(),rushesPlayed:0,patternsDrawn:{}};for(let d of roundData)if(d.waves){t.rushesPlayed+=d.waves.rushes;for(let [k,v] of Object.entries(d.waves.patterns))t.patternsDrawn[k]=(t.patternsDrawn[k]||0)+v}return t}
function resultsObj(){return({...BUILD,prototype:PROTOTYPE_FILE,exportedAt:new Date().toISOString(),settings:{...settings,
 keyBindings:bindingsJSON()},match:{characters:Object.fromEntries(players.map(p=>[p.name,p.sp])),loadouts:Object.fromEntries(players.map(p=>[p.name,
 p.ability])),tutorials:Object.fromEntries(players.map(p=>[p.name,!!p.input.tut])),...mashOn()&&{inputBuffers:Object.fromEntries(players.map(p=>[p.name,p.input.buf!==false]))},requiredRoundWins:settings.roundWins,roundTimeLimit:settings.roundTimeLimit,
 roundRestarts,crownHolder:players.find(p=>p.id===crownId)?.name??null,awards:matchAwards,traffic:{mode:settings.trafficMode},options:{
 guardRecharge:settings.guardRecharge,damageTune:settings.damageTune,podiumWidth:settings.medianWidth,hudStyle:settings.hudStyle,
 indicatorVisibility:settings.indicatorVisibility,hpCue:settings.hpCue,guardCue:settings.guardCue,hpTiers:[settings.hpTier1,settings.hpTier2,settings.hpTier3],
 pushLimit:settings.pushLimit,pushCooldown:settings.pushCooldown,pushChargeSteps:settings.pushChargeSteps,chargePoseScale:settings.chargePoseScale,
 fxChargeRing:settings.fxChargeRing,pushMaxHold:settings.pushMaxHold,pushMaxHoldAction:settings.pushMaxHoldAction,parryWhiffScope:settings.parryWhiffScope,
 grabMode:settings.grabMode,grabGuardOnly:settings.grabGuardOnly,throwBowling:settings.throwBowling},waves:waveTotals(),completedRounds:roundData},
 performance:perfJSON()})}
// Copy Results JSON carries the current match's log as well (the match in progress, or the one just finished).
function resultsJSON(){let o=resultsObj();if(mlog)o.log=logPayload(mlog);return logStringify(o)}
// Match totals per player: every numeric field summed over the completed rounds (the longest* fields take the most), plus round wins and comebacks (a round
// won while some other player had more round wins).
function matchTotals(){let T={},wins={};for(let p of players){T[p.name]={roundWins:p.roundWins,comebacks:0};wins[p.name]=0}
 for(let d of roundData){for(let q of d.players){let t=T[q.name];if(!t)continue;for(let [k,v] of Object.entries(q))if(typeof v==='number'&&k!=='baseSlot'&&k!=='averageCharge')t[k]=k.startsWith('longest')?Math.max(t[k]||0,v):(t[k]||0)+v}
  let w=wins[d.winner]??0;if(Object.entries(wins).some(([n,v])=>n!==d.winner&&v>w)&&T[d.winner])T[d.winner].comebacks++;wins[d.winner]=w+1}return T}
// Match awards. Each award goes to the one player who leads its stat (fewest, for Survivor), scored by the size
// of the lead; ties give it to nobody. A card shows the player's three best (by score); players with none get a filler.
// Every award won is recorded in the results JSON (match.awards), shown or not.
// Playtest logger. A match's log (mlog) records events, every button press and release, 10 Hz snapshots of each
// player, designer markers and the players' ratings. A match that ends or is quit freezes into a match file (the results
// JSON plus its log), kept in the session for this page load only (nothing persists) and downloaded at once when
// logAutoSave is on. Export Session saves every match so far, the one in progress included, as one file. t is match
// seconds of simulated play: the countdown counts; pauses, the intro card and hit-stop don't. Wall-clock ISO times mark
// the match start, each round start and each marker, to line the log up with notes and recordings.
const LOG_SCHEMA=1,SNAP_EVERY=12,MARK_BACK=5,RATE_TIME=20,PROTOTYPE_FILE='42-integration';
const MARK_KEYS={F7:'good',F8:'bad',F9:'bug'},MARK_ICON={good:'👍 marked',bad:'👎 marked',bug:'🐞 marked',mark:'📍 marked'};
const PAD_NAMES=['A','B','X','Y','LB','RB','LT','RT','View','Start','LS','RS','Up','Down','Left','Right','Guide'],PAD_ACTION={0:'push',1:'grab',2:'light',3:'heavy',4:'grab',5:'ability',7:'ability',9:'pause',12:'taunt',13:'taunt',14:'taunt',15:'taunt'};
const STICK_DIRS=['E','SE','S','SW','W','NW','N','NE'];
// Stats fields that add amounts rather than count, so a +1 there isn't an event. Fields starting "time" are skipped too.
const LOG_QUIET=new Set(['score','distance','lungeDistance','chargeSum','damageDealt','damageTaken','damageTakenStrikes','damageTakenCars','damageTakenThrows','partDamage','impactDamage','buffDamage','damagePrevented','carStamina','tauntStaminaGained','whiffMeterSpent']);
const LOG_LEGEND={version:LOG_SCHEMA,
 time:'t is match seconds of simulated play from the match start: the countdown counts; pauses, the intro card and hit-stop do not. wall fields are ISO wall-clock times.',
 ids:'p, q and by name players by id (see players). -1 means none. x and y are the arena position in units; hp is health after the event.',
 inputColumns:['t','player id','action (push, light, heavy, grab, ability, taunt, pause, up, down, left, right; "" = unbound)','1 press, 0 release','key code or pad button'],
 snapshotColumns:['t','player id','x','y','hp','guard meter 0–1 (Block stamina or Phase meter)','state','stick, 8-way in screen directions ("" = centred)','zone fill (s)','in zone (1/0)'],
 states:'dead, held, holding, stunned, flinch, thrown, knocked, light, heavy, grab, taunt, phase, block, lunge, charge, carry, walk, idle (the first that applies)',
 events:{roundStart:'a round begins (round, wall, bases: spawn base per player id)',go:'the countdown ends and play starts',
  roundEnd:'p won the round (round, reason fill|timeout|overtime, dur, fills by player id, matchOver)',
  roundRestart:'the round was restarted from the pause menu',overtime:'tied at the time limit',
  pause:'the pause menu opened (by)',resume:'the pause menu closed',hitch:'one frame took ms (over 50 ms and 3 display refreshes)',qualityLow:'Auto quality dropped to Low',
  push:'Push/Dash fired (s strength 0–1, held: charge seconds)',pushContact:"p's lunge met q (out hit|blocked|parried|immune|cancelled)",
   attack:'a strike or grab started (k light|heavy|grab)',strike:"p's active strike reached q (k, out hit|blocked|parried|immune)",
   whiff:'a strike ended without reaching anyone (k)',grabMiss:'a grab closed on nobody',
  grab:'p grabbed q (counter: a counter-grab)',throw:'p threw q',grabBreak:'p mashed free of q',grabDrop:"p's hold on q timed out",rescue:'p was freed from a grapple by others (by)',parry:'p parried attacker q (a push or a strike)',
  damage:'p took amt (by, k light|heavy|throw|car|slam|part, car: vehicle type)',death:'p died (cause car|truck|sport|ko|oob, by: credited ids, kind push|strike|throw|car|break, style)',nearMiss:'a car (type) passed within nearMissRadius of p without touching',
  taunt:'a taunt started (kind, q: target)',pickPart:'p picked up a part (part)',partThrow:'p threw a carried part (part)',
  state:'a player state changed (k, v): alive, guard, phase, stun, knock, held, holding, carry, zone, fill (fill|paused|drain|idle), oob, pumped, protected, lowHp',
  count:'a stats counter went up by one (k: the field in completedRounds[].players), so every per-round count can be placed in time',
  fillMark:'p reached a 5 s zone-fill mark (fill)',king:'the zone king changed (p; v -1 = none)',contested:'the zone became contested or not (v, n players in it)',wave:'the traffic wave phase changed (v)',marker:'a designer marker (kind); see markers'},
 markers:'kind good|bad|bug|mark, src (keyboard or pad N), wall, t, round, recent: the events of the 5 s before it',
 ratings:'byPlayer: player id → fun, readability, skill, again (1–5, or null for skipped or unanswered)'};
