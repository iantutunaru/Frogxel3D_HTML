// The prize fields (prizesBanked, prizesDropped, carrierInterceptions, timeCarrying) are shared across prototypes and
// stay 0 here: this mode has nothing to carry. strikes to counterHits are the duel's (src/js/duel-strike.js).
function freshStats(){return{taunts:0,tauntsPunished:0,partHits:0,partDamage:0,crownHits:0,partHitsTaken:0,partsBlocked:0,partsReflected:0,headsOff:0,
 partsThrown:0,bonksLanded:0,bonksTaken:0,dismemberments:0,ragdolls:0,score:0,prizesBanked:0,prizesDropped:0,deaths:0,pushes:0,pushAttempts:0,
 pushLungesMissed:0,hits:0,pushesLanded:0,carrierInterceptions:0,timeCarrying:0,distance:0,obstacleSlams:0,carDeaths:0,truckDeaths:0,sportCarDeaths:0,
 timeInZone:0,timeScoring:0,timeContested:0,evictions:0,trafficKillsCaused:0,timeDrained:0,pushesBlocked:0,blocksBroken:0,quickRebreaks:0,timeBlocking:0,timeDead:0,
 timeOnMedian:0,parries:0,parryWhiffs:0,parryAttempts:0,timesParried:0,parryPunishes:0,punishesLanded:0,crackedRaises:0,timeStunned:0,carsBlocked:0,
 trucksBlocked:0,sportCarsBlocked:0,knockbackCarBlocks:0,frogsSavedByShield:0,carStamina:0,phaseEntries:0,timePhasing:0,exhaustions:0,pushesPhased:0,
 pushesIntoPhase:0,carsPhased:0,phaseEndDeaths:0,phaseSaves:0,phaseDenied:0,chargesCancelled:0,pushChargesSpent:0,chargeSum:0,fullChargePushes:0,tapPushes:0,
 pushesTap:0,pushesMid:0,pushesFull:0,maxHoldFires:0,maxHoldDecays:0,emptyPushPresses:0,pushesQueued:0,whiffMeterSpent:0,lungeDistance:0,
 strikes:0,strikesLanded:0,whiffs:0,headHits:0,torsoHits:0,legsHits:0,hitsTaken:0,longestString:0,counterHits:0,
 knockdowns:0,knockedDown:0,stompsLanded:0,getupPlace:0,getupRoll:0,getupKick:0,
 lightAttacks:0,lightHits:0,heavyAttacks:0,heavyHits:0,strikesBlocked:0,strikesParried:0,damageDealt:0,damageTaken:0,damageTakenStrikes:0,damageTakenCars:0,
  damageTakenThrows:0,combatKOs:0,combatDeaths:0,carHitsSurvived:0,grabAttempts:0,grabsLanded:0,throws:0,throwKills:0,timesGrabbed:0,grabBreaks:0,counters:0,
  timesCountered:0,timeHeld:0,thirdPartyRescues:0,staminaRefusals:0,flinches:0,lightTaps:0,heavyHolds:0,grabDashes:0,grabMisses:0,grabRefused:0,grabClashes:0,
  timesThrown:0,timeHeldOrThrown:0,tauntRewards:0,tauntRewardsCut:0,tauntsCancelled:0,tauntStaminaGained:0,buffDamage:0,damagePrevented:0,timePumped:0,
 oobDeaths:0,ringOuts:0,timeOutOfBounds:0,closeCalls:0,rushDeaths:0,lullDeaths:0,graceSaves:0,graceCancelsCaused:0,graceCancelsSuffered:0,
 throwImpacts:0,wallImpacts:0,carImpacts:0,bowlingHits:0,impactDamage:0,impactsTaken:0,guardCooldowns:0,timeGuarding:0,...EXP.mashMelee&&{attackPresses:0,pressesEaten:0,pressesBuffered:0,blockAttacks:0,phaseAttacks:0,snapMashPresses:0,throwDamageCut:0}}}
// Per-life combat state. knockActive marks a knockback in progress; pushedBy names who caused it; deathCredit names who
// caused the last death. stunT is the time left in a parry stun. Melee: atk is the strike or grab in progress, flinchT
// a hit's flinch, holding/heldBy link a grapple, lastHitBy/lastHitT/lastHitKind the last attacker for kill credit,
// knockKind what caused the current knockback ('push', 'strike', 'throw', 'car' or 'break'), thrown marks a throw's
// slide, hitCars the vehicles that already hit this life, and lastDamageT the sim time of the last damage.
const COMBAT_RESET={gcDown:null,gcRecover:false,gcNeed:false,gcReadyFx:0,gcFullFx:0,pushQueued:false,guardReadyFx:0,refreshFx:0,guardLocked:false,atk:null,
 taunt:null,tauntCut:-1,tapT:null,tapHeld:0,pumpT:0,grabDash:null,grabDashUsed:false,flinchT:0,holding:null,heldBy:null,snapHold:false,immuneOnLand:false,
 trail:null,trailColor:null,holdT:0,mash:0,counterT:0,canCounter:false,grabImmuneT:0,lastHitBy:null,lastHitT:-99,lastHitKind:'',knockKind:'',thrown:false,
 impactDone:false,hitCars:null,lastDamageT:-99,tiredFx:0,throwFxT:0,spinFx:0,mashFx:0,vx:0,vy:0,kx:0,ky:0,pushedBy:null,knockActive:false,deathCredit:null,
 pushLunge:null,slamCounted:false,stunT:0,chargeT:null,chargeReleased:false,chargeTick:0,chargeFull:false,whiffFx:0,phaseDenyFx:0,parryRearm:false,threat:null,
 oobT:0,oobPhase:0,oobCredit:null};
// Push charges: full on every round start and respawn; refill one at a time, pushRecovery seconds each.
function freshCharges(){return{charges:settings.pushCharges,chargeRefill:0}}
function makePlayer(j,i){return{id:i,slot:j.slot,baseSlot:j.slot,name:names[j.slot],color:colors[j.slot],sp:j.sp,input:j,ability:j.ability,x:0,y:0,fx:0,fy:1,
 r:PLAYER_R,alive:true,respawn:0,protected:true,pushT:0,pushFlash:0,...freshCharges(),score:0,fill:0,fillState:'idle',roundWins:0,stats:freshStats(),
 hp:settings.maxHealth,hpLag:settings.maxHealth,dmgFlashT:0,dmgFlashK:0,...COMBAT_RESET}}
function assignRoundBases(){let count=players.length,positions=count===2?(round%2?[0,2]:[1,3]):count===3?[0,2,1,3].filter(v=>v!==(round-1)%4):[0,2,1,3];players.forEach((p,i)=>p.baseSlot=positions[i])}
function faceCenter(p){let s=spawnOf(p),n=norm(W/2-s.x,H/2-s.y);p.fx=n.x;p.fy=n.y}
// C8: each camp draws its own slogan for the match.
function campSlogans(){let pool=[...CAMP_SLOGANS.keys()];for(let p of players)p.slogan=pool.splice(Math.floor(Math.random()*pool.length),1)[0]??0}
function startMatch(){let why=lobbyBlocker();if(why){toast(why);return}csApplyOptions();pressed.clear();players=DUEL?duelPlayers():joined.slice().sort((a,b)=>a.slot-b.slot).map(makePlayer);
 campSlogans();round=1;roundData=[];roundRestarts=0;crownId=null;matchAwards=null;perfStartMatch();logMatchStart();startRound();
 if(settings.introCard)openIntro()}
// Intro card: before a match started from character select, one storybook card frames the zone as the Mayor's Seal. The
// match waits (the countdown doesn't run) until any button or a click after INTRO_LOCK.
const INTRO_LOCK=.5;let introOpen=false,introAt=0;
// C4: with the podium on, the objective texts (intro card, How to play tip, tutorial goal) describe it.
function podiumOn(){return settings.medianWidth>0}
function renderObjectiveText(){let on=podiumOn();
 $('#introLead').innerHTML=on?"Puddleton picks its mayor the old-fashioned way: whoever stands <b>alone</b> on the <b>Mayor's Seal</b>, up on the podium, the longest takes office, and the crown.":"Puddleton picks its mayor the old-fashioned way: whoever stands <b>alone</b> on the painted <b>Mayor's Seal</b> the longest takes office, and the crown.";
 $('#introTail').textContent=on?"Cars can't climb the podium. Getting up there is your problem.":'The traffic never stops for elections. Neither should you.';
 $('#zoneTipTitle').textContent=on?"Alone on the Mayor's podium":"Alone on the Mayor's Seal";$('#zoneTipText').textContent=on?"Cars can't reach it · your vote count fills · first to fill takes office":'Your vote count fills · first to fill takes office'}
function openIntro(){renderObjectiveText();introOpen=true;introAt=performance.now();$('#introCard').classList.add('open');beep(523,.08,'triangle',.04);beep(659,.08,'triangle',.04,.09);beep(784,.16,'triangle',.04,.18)}
function closeIntro(){if(!introOpen)return;introOpen=false;$('#introCard').classList.remove('open');consumeInputEdges();last=performance.now()}
function introStep(){if(!introOpen)return false;if(performance.now()-introAt>=INTRO_LOCK*1000&&anyInputEdge()){closeIntro();beep(880,.06,'triangle',.04)}else consumeInputEdges();return true}
function startRound(){if(DUEL){duelStartRound();return}roundDeaths={};assignRoundBases();placeLayout();for(let p of players){let s=spawns[p.baseSlot];Object.assign(p,{x:s.x,y:s.y,r:PLAYER_R,
 alive:true,protected:true,respawn:0,score:0,fill:0,fillState:'idle',pushT:0,pushFlash:0,...freshCharges(),immuneFlash:0,blockHitFx:0,blockBreakFx:0,parryFx:0,
 ...COMBAT_RESET,hp:settings.maxHealth,hpLag:settings.maxHealth,dmgFlashT:0,dmgFlashK:0,block:freshBlock(),phaseState:freshPhase(),phasedCars:new Set(),
 lastPhaseCars:new Set(),carGraceT:0,graceCars:new Set(),tauntReadyT:0});faceCenter(p);p.stats=loggedStats(p,freshStats());startTutorial(p)}hideFlow();
 simTime=0;seedTraffic();drawExt();phase='countdown';phaseTime=3;roundWinner=null;overtime=false;zoneScorerId=-1;zoneKingId=-1;zoneCount=0;zonePulse=null;
 clearScene(gameScene,players);shownCount=0;clearPause();hidePauseMenu();consumeInputEdges();show('game');buildHUD();updateHUD();last=performance.now();
 perfGrace(1000);matchLive=true;pauseDrawn=false;logRoundStart()}
// The ability button (H or , on keyboard; RB or RT on a pad) drives only the player's own loadout: block or phase.
// Light, Heavy and Grab are edges; mash counts any button edge (Push, Light, Heavy, Grab or the ability) for breaking free.
function inputFor(p){return inputRaw(p)}
function inputRaw(p){if(p.input.type==='dummy')return{x:0,y:0,push:false,pushHeld:false,light:false,lightHeld:false,heavy:false,grab:false,abilityEdge:false,mash:false,block:false,phase:false,taunt:-1};let x=0,y=0,push=false,pushHeld=false,held=false,light=false,lightHeld=false,heavy=false,grab=false,abilityEdge=false,taunt=-1;
 if(p.input.type==='keyboard'){let k=keysets[p.input.keyset],m=k.move;x=(keys.has(m.right)?1:0)-(keys.has(m.left)?1:0);
 y=(keys.has(m.down)?1:0)-(keys.has(m.up)?1:0);push=pressed.has(k.push);pushHeld=keys.has(k.push);held=keys.has(k.ability);light=pressed.has(k.light);
 lightHeld=keys.has(k.light);heavy=pressed.has(k.heavy);grab=pressed.has(k.grab);abilityEdge=pressed.has(k.ability);
 if(k.taunt&&pressed.has(k.taunt))taunt=Math.floor(Math.random()*4)}else{let g=navigator.getGamepads?.()[p.input.pad];if(g){
 x=Math.abs(g.axes[0]||0)>.18?g.axes[0]:0;y=Math.abs(g.axes[1]||0)>.18?g.axes[1]:0;let b=padEdges[p.input.pad]||[];push=!!b[0];pushHeld=!!g.buttons[0]?.pressed;
 held=padAbilityHeld(p,g);light=!!b[PAD_X];lightHeld=!!g.buttons[PAD_X]?.pressed;heavy=!!b[PAD_Y];grab=!!(b[PAD_B]||b[PAD_L1]);
 abilityEdge=!!(b[PAD_R1]||b[PAD_R2]);for(let d=0;d<4;d++)if(b[PAD_UP+d])taunt=d}}let l=len(x,y);if(l>1){x/=l;y/=l}
 let mash=push||light||heavy||grab||abilityEdge,m=settings.attackMode;if(m==='heavy'){heavy=light;light=false;lightHeld=false}else if(m==='tap')heavy=false;
 return{x,y,push,pushHeld,light,lightHeld,heavy,grab,abilityEdge,mash,block:p.ability==='block'&&held,phase:p.ability==='phase'&&held,taunt}}
// Tutorial: a player who switched it on at their card gets one small speech bubble at a time over their head in the
// first round of each match, from GO: Move, Push, their ability, a strike or grab, then the goal. A step clears on its
// button or after TUT_STEP_TIME; the goal shows for TUT_GOAL_TIME or until they step into the zone. Steps wait while
// the player is dead. Presentation only.
const TUT_STEPS=['move','push','ability','fight','goal'],TUT_STEP_TIME=8,TUT_GOAL_TIME=4,TUT_SCALE=1.35;
// A taunt step before the goal while a taunt reward is on.
function tutSteps(){return settings.tauntLevel>0&&tauntRewardsOn()?['move','push','ability','fight','taunt','goal']:TUT_STEPS}
function startTutorial(p){p.tut=round===1&&p.input.tut?{i:0,t:0,steps:tutSteps()}:null}
function tutStepDone(p,step,inp){if(step==='move')return Math.hypot(inp.x,inp.y)>.3;if(step==='push')return inp.push||inp.pushHeld;
 if(step==='ability')return inp.block||inp.phase;if(step==='fight')return inp.light||inp.heavy||inp.grab;if(step==='taunt')return inp.taunt>=0;
 return Math.hypot(p.x-W/2,p.y-H/2)<settings.zoneRadius}
function updateTutorials(dt){for(let p of players){let s=p.tut;if(!s||!p.alive)continue;let step=s.steps[s.i],done=tutStepDone(p,step,inputFor(p));s.t+=dt;
 if(done||s.t>=(step==='goal'?TUT_GOAL_TIME:TUT_STEP_TIME)){if(done&&step!=='goal'){beep(880,.05,'triangle',.035);beep(1320,.07,'triangle',.03,.05)}s.i++;s.t=0;if(s.i>=s.steps.length)p.tut=null}}}
// The bubble: white, outlined in the player's colour, with a tail down to the head; keycaps match the player's device.
// Near the top strip (where the HUD cards sit) it hangs below the feet instead, its tail pointing up.
function tutContent(p){let j=p.input,step=p.tut.steps[p.tut.i],pad=j.type==='pad',g=pad?PAD_GLYPHS:keysets[j.keyset].glyphs;
 if(step==='move')return{keys:g.move,label:'Move'};if(step==='push')return{keys:g.push,label:'Push/Dash',sub:settings.pushChargeEnabled?'hold to charge':''};
 if(step==='ability')return{keys:abilityGlyph(j),label:ABILITIES[p.ability].label,
  sub:guardCue14()?(p.ability==='phase'?'hold · grey = wait':'hold · cracked = weak'):'hold'};if(step==='fight'){let m=settings.attackMode,kb=keysets[j.keyset];
  if(m==='split')return{keys:pad?['X','Y','B']:g.fight,label:'Light · Heavy · Grab'};return{keys:pad?['X','B']:[keyGlyph(kb.light),keyGlyph(kb.grab)],
  label:m==='tap'?'Tap · Hold · Grab':'Bonk · Grab',sub:grabSnapOn()?'grab throws: aim with the stick':grabNone()?'grab picks up parts':'grab again to throw'}}
 if(step==='taunt')return{keys:pad?['D-pad']:g.taunt,label:'Taunt',sub:'finish it to get pumped'};
 return podiumOn()?{lines:[['Climb the podium, stand ',['ALONE',p.color]],["on the Mayor's Seal to win!"]]}:{lines:[['Stand ',['ALONE',p.color],' on the'],["Mayor's Seal to win!"]]}}
function drawTutorialBubble(p){if(!p.tut||!p.alive||phase!=='play')return;let c=tutContent(p),x=ctx,pop=Math.min(1,p.tut.t/.18),s=pop<1?.6+.5*Math.sin(pop*Math.PI/2)-.1*pop:1,KH=34,fs=24,pad=12,ico=k=>EXP.padIcons&&p.input.type==='pad'&&PAD_ICO[k];
 x.save();x.font=`900 ${fs}px system-ui,sans-serif`;let items=[],w=0,h;
 if(c.lines){h=c.lines.length*(fs+8)+pad*2-8;for(let ln of c.lines){let lw=0;for(let part of ln)lw+=x.measureText(typeof part==='string'?part:part[0]).width;w=Math.max(w,lw)}w+=pad*2}
 else{x.font='900 19px system-ui,sans-serif';for(let k of c.keys){let kw=ico(k)?padIconW(x,k,KH):Math.max(KH,x.measureText(k).width+16);items.push({k,kw});w+=kw+5}
  x.font=`900 ${fs}px system-ui,sans-serif`;w+=x.measureText(c.label).width+8;if(c.sub){x.font='800 17px system-ui,sans-serif';w+=x.measureText(c.sub).width+8}
  w+=pad*2;h=KH+pad*2}
 let R=p.r*ZOOM*PLAYER_VISUAL_SCALE,flip=p.y*ZOOM+(-2.45*R-22-h)*TUT_SCALE<H*ZOOM*.19,tip=flip?.55*R+6:-2.45*R-8,by=flip?tip+14:tip-14-h,bx=-w/2,cw=W*ZOOM,px=p.x*ZOOM,shift=(clamp(px-w*TUT_SCALE/2,8,cw-8-w*TUT_SCALE)-(px-w*TUT_SCALE/2))/TUT_SCALE;
 frogFrame(x,p);x.translate(0,tip);x.scale(s*TUT_SCALE,s*TUT_SCALE);x.translate(0,-tip);x.lineJoin='round';
 let base=flip?by+2:by+h-2,tail=()=>{x.beginPath();x.moveTo(-10,base);x.lineTo(0,tip);x.lineTo(10,base);x.closePath()},box=()=>{x.beginPath();x.roundRect(bx+shift,by,w,h,14)};
 x.save();x.translate(3,4);x.fillStyle='rgba(26,20,30,.35)';tail();x.fill();box();x.fill();x.restore();x.fillStyle='#fffdf7';x.lineWidth=4;x.strokeStyle=p.color;tail();x.fill();x.stroke();box();x.fill();x.stroke();x.fillRect(-8,flip?by-2:by+h-4,16,6);
 x.textBaseline='middle';let cx=bx+shift+pad,cy=by+h/2;
 if(c.lines){c.lines.forEach((ln,i)=>{let lx=bx+shift+pad,ly=by+pad+fs/2+i*(fs+8);x.font=`900 ${fs}px system-ui,sans-serif`;for(let part of ln){let [t,col]=typeof part==='string'?[part,PAL.ink]:part;x.fillStyle=col;x.fillText(t,lx,ly);lx+=x.measureText(t).width}})}
 else{for(let it of items){if(ico(it.k)){padIconCanvas(x,it.k,cx,cy,KH);cx+=it.kw+5;continue}x.fillStyle='#857e76';x.beginPath();x.roundRect(cx,cy-KH/2+3,it.kw,KH,8);x.fill();x.fillStyle='#aaa39b';x.beginPath();x.roundRect(cx,
  cy-KH/2,it.kw,KH-2,8);x.fill();x.fillStyle='#fff';x.font='900 19px system-ui,sans-serif';x.textAlign='center';x.fillText(it.k,cx+it.kw/2,cy);
  x.textAlign='left';cx+=it.kw+5}
  cx+=3;x.font=`900 ${fs}px system-ui,sans-serif`;x.fillStyle=PAL.ink;x.fillText(c.label,cx,cy+1);cx+=x.measureText(c.label).width+8;if(c.sub){x.font='800 17px system-ui,sans-serif';x.fillStyle='#8b7f88';x.fillText(c.sub,cx,cy+2)}}
 x.restore()}
function padAbilityHeld(p,g){let button=padAbilityButton(p.ability);if(button===PAD_R1){p.padTriggerHeld=false;return !!g.buttons[PAD_R1]?.pressed}let v=g.buttons[PAD_R2]?.value??0;return p.padTriggerHeld=v>=(p.padTriggerHeld?PAD_TRIGGER_OFF:PAD_TRIGGER_ON)}
// Button edges accumulate across frames until a simulation step consumes them.
let pressed=new Set(),padPrev={};function updatePadEdges(){for(let g of navigator.getGamepads?.()||[]){if(!g)continue;let now=g.buttons.map(b=>b.pressed),
 prev=padPrev[g.index]||[],pending=padEdges[g.index]||[];padEdges[g.index]=now.map((v,i)=>!!pending[i]||v&&!prev[i]);logPad(g,now,prev);
 if(now[10]&&now[11]&&!(prev[10]&&prev[11]))logMarker('mark',`pad ${g.index+1}`);padPrev[g.index]=now}}let padEdges={};
function consumeInputEdges(){pressed.clear();padEdges={}}
function anyInputEdge(){return pressed.size>0||Object.values(padEdges).some(buttons=>buttons.some(Boolean))}
function pointRect(x,y,r,q){return x+r>q.x&&x-r<q.x+q.w&&y+r>q.y&&y-r<q.y+q.h}
function pointInside(x,y,q){return x>=q.x&&x<=q.x+q.w&&y>=q.y&&y<=q.y+q.h}
function onIce(p){return iceZones.length>0&&iceZones.some(z=>pointInside(p.x,p.y,z))}
function knockbackSpeed(p){return len(p.kx,p.ky)}
function isKnockedBack(p){return knockbackSpeed(p)>settings.knockbackStopSpeed}
function settleKnockback(p){if(knockbackSpeed(p)<=settings.knockbackStopSpeed){p.kx=0;p.ky=0;return true}return false}
function playerWallRadius(p){return p.r*PLAYER_VISUAL_SCALE}
// Side edges: the hard stop at each end is sideStop() in from the arena edge. Soft (sideEdges 1): the deck coping at
// the very edge, so a player can walk or be shoved past the dashed out-of-bounds line into the apron. Wall: a raised
// kerb on that same line. Contact keeps the hitbox (p.r) inside the stop.
function sideStop(){return settings.sideEdges?0:settings.oobDepth}
function playerWallMargin(p){return sideStop()+p.r-playerWallRadius(p)}
// Soft ends reach the tunnel mouths, TUNNEL_EXT past the arena's ends; Wall ends keep their kerb.
function sideReach(){return settings.sideEdges?TUNNEL_EXT:0}
// Recover objects that another collision has already placed inside a wall.
function pushOutOfWalls(o,r,margin=15){let originalX=o.x,originalY=o.y,moved=false;o.x=clamp(o.x,margin+r-sideReach(),W-margin-r+sideReach());o.y=clamp(o.y,
 margin+r,H-margin-r);moved=Math.abs(o.x-originalX)>.001||Math.abs(o.y-originalY)>.001;for(let pass=0;pass<8;pass++){
 let overlap=walls.find(w=>pointRect(o.x,o.y,r,w));if(!overlap)break;let exits=[{axis:'x',value:overlap.x-r-COLLISION_EPS,distance:o.x-(overlap.x-r)},{axis:'x',
 value:overlap.x+overlap.w+r+COLLISION_EPS,distance:overlap.x+overlap.w+r-o.x},{axis:'y',value:overlap.y-r-COLLISION_EPS,distance:o.y-(overlap.y-r)},{axis:'y',
 value:overlap.y+overlap.h+r+COLLISION_EPS,distance:overlap.y+overlap.h+r-o.y}].sort((a,b)=>a.distance-b.distance);let exit=exits[0];o[exit.axis]=exit.value;
 moved=true;o.x=clamp(o.x,margin+r-sideReach(),W-margin-r+sideReach());o.y=clamp(o.y,margin+r,H-margin-r)}return moved}

// Move to exact wall contact and keep the unblocked axis free for sliding.
function moveBodyAgainstWalls(o,dx,dy,r,margin=15){
 let startX=o.x,startY=o.y,recovered=pushOutOfWalls(o,r,margin),targetX=clamp(o.x+dx,margin+r-sideReach(),W-margin-r+sideReach()),targetY,hitX=Math.abs(targetX-(o.x+dx))>.001,hitY=false;
 if(dx>0){for(let w of walls)if(o.y+r>w.y&&o.y-r<w.y+w.h&&o.x<=w.x-r&&targetX>w.x-r){targetX=Math.min(targetX,w.x-r-COLLISION_EPS);hitX=true}}else if(dx<0){for(let w of walls)if(o.y+r>w.y&&o.y-r<w.y+w.h&&o.x>=w.x+w.w+r&&targetX<w.x+w.w+r){targetX=Math.max(targetX,w.x+w.w+r+COLLISION_EPS);hitX=true}}
 o.x=targetX;targetY=clamp(o.y+dy,margin+r,H-margin-r);hitY=Math.abs(targetY-(o.y+dy))>.001;
 if(dy>0){for(let w of walls)if(o.x+r>w.x&&o.x-r<w.x+w.w&&o.y<=w.y-r&&targetY>w.y-r){targetY=Math.min(targetY,w.y-r-COLLISION_EPS);hitY=true}}else if(dy<0){for(let w of walls)if(o.x+r>w.x&&o.x-r<w.x+w.w&&o.y>=w.y+w.h+r&&targetY<w.y+w.h+r){targetY=Math.max(targetY,w.y+w.h+r+COLLISION_EPS);hitY=true}}
 o.y=targetY;recovered=pushOutOfWalls(o,r,margin)||recovered;return{hitX,hitY,recovered,movedX:o.x-startX,movedY:o.y-startY}
}
// Own movement first, then knockback, each sliding along walls and every obstacle. Knockback into an obstacle loses
// its component into it, and the first such contact in a knockback counts as a slam.
function moveWalkingPlayer(p,dt){let r=playerWallRadius(p),own=moveBodyAgainstWalls(p,p.vx*dt,p.vy*dt,r,playerWallMargin(p));if(own.hitX)p.vx=0;
 if(own.hitY)p.vy=0;pushOutOfObstacles(p,r,BLOCK_WALK);let knocked=isKnockedBack(p),flying=inFlight(p),knock=moveBodyAgainstWalls(p,p.kx*dt,p.ky*dt,r,
 playerWallMargin(p));if(knock.hitX)p.kx=0;if(knock.hitY)p.ky=0;let hit=pushOutOfObstacles(p,r,BLOCK_WALK);
 if(flying&&(knock.hitX||knock.hitY||hit))throwImpact(p,'wall');if(hit){removeKnockbackInto(p,-hit.nx,-hit.ny);if(knocked&&!p.slamCounted){p.slamCounted=true;
 p.stats.obstacleSlams++;beep(90,.09,'square');if(settings.slamDamage>0)applyDamage(p,settings.slamDamage,'slam',null)}}p.stats.distance+=len(own.movedX,
 own.movedY)+len(knock.movedX,knock.movedY)}

function cancelMotionForPush(p){p.vx=0;p.vy=0;p.pushLunge=null}
// Push strength comes from pre-lunge velocity along the facing; the lunge's own speed adds no force.
// strength (pushChargeMin..1) scales both the force and the lunge; the lunge keeps its full-strength speed and runs
// for strength × pushLungeDuration, so a tap is a short hop and a full charge a long dodge. phasedThrough lists the
// phasers this lunge has already passed through, so each counts once.
function beginPushLunge(p,strength=1){let force=pushForceFor(p.vx*p.fx+p.vy*p.fy)*strength;p.vx=0;p.vy=0;p.pushLunge={x:p.fx,y:p.fy,time:Math.max(.001,settings.pushLungeDuration*strength),ending:false,force,strength,phasedThrough:new Set()}}
function finishPushLunge(p,hit){if(!p.pushLunge)return;if(!hit)p.stats.pushLungesMissed++;p.pushLunge=null;p.vx=0;p.vy=0}
