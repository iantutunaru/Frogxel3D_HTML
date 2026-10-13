// The lobby's moving parts, reset on every entry.
function bootInitParts(){if(EXP.hqRoom)return hqInitParts();bootRoom=null;bootForceT=0;bootHill={fill:0,owner:null,contested:false,fx:0};bootBags=BOOT.bags.bags.map(()=>({a:0,v:0}));bootCuts=BOOT.targets.map(()=>({down:0}));
 let r=BOOT.rail,a=bootU(r.u0)+70,b=bootU(r.u1)-70;bootCart={x:(a+b)/2,v:190,cx:(a+b)/2,amp:(b-a)/2,car:{x:(a+b)/2,y:bootV(r.v),angle:0,type:'car',length:80,speed:0,cart:true,progress:0,route:null}};
 bootRec={t:0,exploded:0,slots:{}}}
function bootRecOf(p){return bootRec.slots[p.slot]??={stations:{},tips:0}}
// Raw edges for Use, Push/Dash and the Ability, read (and consumed) before the step sees them.
function bootEdge(p,act){let j=p.input;if(j.type==='keyboard'){let k=keysets[j.keyset];return pressed.has(act==='use'?k.heavy:act==='push'?k.push:k.ability)}if(j.type==='pad'){let b=padEdges[j.pad]||[];return act==='use'?!!b[PAD_Y]:act==='push'?!!b[0]:!!(b[PAD_R1]||b[PAD_R2])}return false}
function bootEat(p,act){let j=p.input;if(j.type==='keyboard'){let k=keysets[j.keyset];pressed.delete(act==='use'?k.heavy:act==='push'?k.push:k.ability)}
 else if(j.type==='pad'&&padEdges[j.pad]){let b=padEdges[j.pad];if(act==='use')b[PAD_Y]=false;else if(act==='push')b[0]=false;else{b[PAD_R1]=false;
 b[PAD_R2]=false}}}
function bootGlyph(p,act){let j=p.input;if(j.type==='pad')return{push:'A',attack:'X',heavy:'Y',grab:'LB',ability:abilityGlyph(j)[0],taunt:'D-PAD',use:'Y'}
 [act]||'?';let b=keyBinds[j.keyset];return keyGlyph({push:b.push,attack:b.light,heavy:b.heavy,grab:b.grab,ability:b.ability,taunt:b.taunt,use:b.heavy}
 [act]||'')}
function bootFill(p,t){return t.replace(/\{(\w+)\}/g,(m,a)=>`[${bootGlyph(p,a)}]`)}
// Things a player can use, nearest first: the Armory and Command doors, the levers, the instructors.
function bootTargets(){if(EXP.hqRoom)return hqTargets();let B=BOOT,out=[{id:'armory',p:bootP(...B.armory.door),r:44},{id:'hq',p:bootP(...B.command.door),r:44}];for(let [u,v,w] of B.parade.levers)out.push({id:'lever',which:w,p:bootP(u+46,v),r:40});
 for(let n of players)if(n.npc==='instructor'&&n.alive&&!n.heldBy)out.push({id:'talk',npc:n,p:n,r:settings.lobbyTipRadius});return out}
function bootNear(p){let best=null,bd=1e9;for(let t of bootTargets()){let d=len(p.x-t.p.x,p.y-t.p.y);if(d<=t.r&&d<bd){bd=d;best=t}}return best}
function bootStamp(x,y,text,color='#ffd23f',life=.9){gameScene.fx.push({kind:'stamp',x,y,text,color,t:0,life})}
function bootBoom(x,y){bootStamp(x,y,'KA-BOOM!','#ff8a3c',1.1);for(let k=0;k<3;k++)gameScene.fx.push({kind:'ring',x,y,r0:20+k*14,r1:110+k*40,color:['rgba(255,138,60,.8)','rgba(255,214,90,.6)','rgba(120,112,98,.35)'][k],width:10,t:0,life:.35+k*.12});
 if(settings.screenShake){gameScene.shakeT=gameScene.shakeTime=.4;gameScene.shakeAmp=1.8*settings.shakeIntensity}beep(70,.45,'sawtooth',.08);beep(110,.3,'square',.06,.04);beep(52,.6,'triangle',.07,.08)}
function bootSay(n,text,kind,life){n.say={text,kind,t:0,life:life??settings.lobbyTipTime}}
// Uses: the Armory swaps the loadout, the Command door toggles the chalkboard, a lever flips its rule, an instructor
// gives the listener the next tip.
function bootUse(p,t){if(t.id==='armory'){p.ability=p.input.ability=p.ability==='phase'?'block':'phase';p.block=freshBlock();p.phaseState=freshPhase();
 bootStamp(p.x,p.y-30,p.ability==='phase'?'PHASE!':'BLOCK!','#bfe3ff');beep(p.ability==='phase'?700:460,.06,'triangle',.045);beep(p.ability==='phase'?930:610,
 .07,'triangle',.04,.05)}
 else if(t.id==='hq'){p.hq=!p.hq;beep(p.hq?620:420,.06,'triangle',.04)}
 else if(t.id==='lever'){if(t.which==='traffic')cycleTraffic();else cycleGrabMode();bootLever[t.which]=1}
 else if(t.id==='talk'){let n=t.npc,lines=BOOT_LINES[BOOT.posts.findIndex(s=>s.name===n.name)](p),line=lines[n.lineI%lines.length];n.lineI++;n.fx=p.x-n.x;n.fy=p.y-n.y;let l=len(n.fx,n.fy)||1;n.fx/=l;n.fy/=l;bootSay(n,bootFill(p,line),'tip');voiceBlip(n,'chat');bootRecOf(p).tips++}}
const bootLever={traffic:0,grab:0};
// The changing room: walk onto its door spot (when free) to go in; Use cycles species, Push/Dash accepts, the Ability
// leaves as you came. Inside, a candidate is hidden, safe and still.
function bootRoomStep(dt){let r=BOOT.room,hq=EXP.hqRoom&&hqPlan(),door=hq?hq.boothSpot:bootP(...r.door),inside=hq?hq.booth:bootP((r.u0+r.u1)/2,(r.v0+r.v1)/2);
 for(let p of bootHumans()){p.roomCd=Math.max(0,(p.roomCd||0)-dt);if(bootRoom||p.room||!p.alive||p.heldBy||p.holding||isKnockedBack(p)||p.roomCd>0)continue;
  if(len(p.x-door.x,p.y-door.y)<=24){bootRoom=p;p.room={orig:p.sp};Object.assign(p,{x:inside.x,y:inside.y,vx:0,vy:0,kx:0,ky:0,protected:true,chargeT:null,
  pushLunge:null});beep(330,.08,'triangle',.04);beep(250,.1,'triangle',.04,.07)}}
 let p=bootRoom;if(!p)return;if(!p.alive||!players.includes(p)){bootRoom=null;return}
 let exit=done=>{if(!done){p.sp=p.input.sp=p.room.orig}else p.input.sp=p.sp;p.room=null;bootRoom=null;Object.assign(p,{x:door.x+(hq?56:bootU(56)),y:door.y,
  protected:false,roomCd:.8});p.fx=1;p.fy=0;bootStamp(p.x,p.y-20,done?'TA-DA!':'SAME AGAIN','#ff9cc8',.8);beep(523,.07,'triangle',.04);beep(784,.12,'triangle',
  .04,.07)};
 if(bootEdge(p,'use')){bootEat(p,'use');p.sp=AV_SPECIES[(AV_SPECIES.indexOf(p.sp)+1)%AV_SPECIES.length];beep(640,.05,'triangle',.04);beep(820,.06,'triangle',.035,.04)}
 if(bootEdge(p,'push')){bootEat(p,'push');exit(true)}else if(bootEdge(p,'ability')){bootEat(p,'ability');exit(false)}}
// The railcart swings along its rails like a pendulum: fastest in the middle, about taxi speed. It hits as a taxi
// would; Block stops it (it bounces back, for the guard's cost) instead of destroying it; Phase passes through.
function bootCartStep(dt){let c=bootCart,w=c.v===0?0:190/c.amp;c.v+=-w*w*(c.x-c.cx)*dt;c.x+=c.v*dt;if(Math.abs(c.x-c.cx)>c.amp+20){c.x=c.cx+Math.sign(c.x-c.cx)*(c.amp+20);c.v=-c.v*.6}
 let car=c.car;car.x=c.x;car.y=bootV(BOOT.rail.v);car.angle=c.v>=0?0:Math.PI;car.speed=Math.abs(c.v);cars=[car]}
function bootCartAfter(){let c=bootCart,car=c.car;if(!cars.includes(car)){c.v=-c.v*.9;bootStamp(car.x,car.y-30,'CLANG!','#cfd8e6',.6);beep(880,.08,'square',.04);beep(440,.12,'square',.035,.05)}
 for(let p of players)if(p.hitCars?.has(car)&&!carOverlaps(p,car))p.hitCars.delete(car)}
// The tackle bags swing when a lunge or a body meets them; the cutouts fall flat when a thrown body hits them.
function bootPropsStep(dt){let b=BOOT.bags;b.bags.forEach((u,i)=>{let q=bootP(u,b.beam-14),s=bootBags[i];for(let p of players){
 if(!p.alive||!(p.pushLunge||isKnockedBack(p)))continue;if(len(p.x-q.x,p.y-q.y)>18+playerWallRadius(p)+8)continue;let key=p.pushLunge||p.knockKind+p.kx;
 if(s.last===key)continue;s.last=key;
   let k=p.pushLunge?clamp(p.pushLunge.force/settings.pushForce,.3,1.2):.6;s.v+=2.4*k;bootStamp(q.x,q.y-60,k>.85?'FULL!':k>.5?'MID!':'TAP!','#ffd76a',.7);beep(120,.08,'triangle',.05)}
  s.v+=(-28*s.a-3.2*s.v)*dt;s.a+=s.v*dt});
 BOOT.targets.forEach((tg,i)=>{let c=bootCuts[i],q=bootP(...tg);c.down=Math.max(0,c.down-dt);if(c.down>0)return;for(let p of players){
  if(!p.alive||!(p.thrown||inFlight(p)))continue;if(len(p.x-q.x,p.y-q.y)>playerWallRadius(p)+30)continue;c.down=3;bootStamp(q.x,q.y-50,'HEADLINE!','#ffd23f',1);
  beep(392,.08,'triangle',.05);beep(523,.08,'triangle',.05,.08);beep(659,.16,'triangle',.05,.16);break}})}
// Instructors: face the nearest candidate (whistling at each one's first approach), shout a gag while carried or
// thrown, and, off their post for lobbyInstructorReturn, beep faster and explode (drawing only) to drop back in.
function bootNpcStep(dt){let hs=bootHumans().filter(p=>p.alive&&!p.room);for(let n of players){if(!n.npc)continue;if(n.say&&(n.say.t+=dt)>n.say.life)n.say=null;
  if(!n.alive){n.wasDead=true;continue}if(n.wasDead){n.wasDead=false;n.offT=0;if(n.npc==='instructor')bootSay(n,"I'M BACK, CANDIDATE.",'back',2)}
  let off=len(n.x-n.post.x,n.y-n.post.y)>BOOT_POST_R||!!n.heldBy;
  if(n.npc==='dummy'){n.offT=off?n.offT+dt:0;if(n.offT>=settings.lobbyDummyReturn){breakGrapple(n);dropCarry(n);Object.assign(n,COMBAT_RESET,{x:n.post.x,
   y:n.post.y,hp:settings.maxHealth,hpLag:settings.maxHealth,offT:0});bootStamp(n.x,n.y-30,'POOF!','#f3efe8',.6);beep(600,.05,'triangle',.03)}continue}
  let busy=n.heldBy||isKnockedBack(n);if(!busy){let best=null,bd=260;for(let p of hs){let d=len(p.x-n.x,p.y-n.y);if(d<bd){bd=d;best=p}
   if(d<=settings.lobbyTipRadius&&!n.met.has(p.slot)){n.met.add(p.slot);beep(2200,.07,'sine',.05);beep(2700,.16,'sine',.05,.08)}}if(best){let l=len(best.x-n.x,
   best.y-n.y)||1;n.fx=(best.x-n.x)/l;n.fy=(best.y-n.y)/l}}
  if(busy&&(!n.say||n.say.kind==='tip')&&!(n.gagCd>0)){bootSay(n,BOOT_GAGS[Math.floor(Math.random()*BOOT_GAGS.length)],'gag',1.6);n.gagCd=2.5;voiceBlip(n,'ow')}n.gagCd=Math.max(0,(n.gagCd||0)-dt);
  let T=settings.lobbyInstructorReturn,before=n.offT;n.offT=off?n.offT+dt:Math.max(0,n.offT-dt*2);
  if(off&&n.offT>T-2){if(!n.say||n.say.kind!=='warn')bootSay(n,'RETURN ME TO MY POST! THIS IS NOT A DRILL!','warn',3);let rate=2+8*clamp((n.offT-(T-2))/2,0,1);
   if(Math.floor(n.offT*rate)>Math.floor(before*rate))beep(1400,.04,'square',.035);n.dmgFlashT=n.dmgFlashDur=.08;n.dmgFlashK=Math.floor(n.offT*rate)%2}
  if(n.offT>=T){bootBoom(n.x,n.y);breakGrapple(n);dropCarry(n);Object.assign(n,COMBAT_RESET,{alive:false,respawn:1,offT:0,say:null});bootRec.exploded++}}}
// The Hill: one candidate alone on it fills the Mini Seal's meter (two pause it); full, it bursts and resets.
function bootHillStep(dt){let h=BOOT.hill,c=bootP(h.u,h.v),R=bootU(h.R),on=bootHumans().filter(p=>p.alive&&!p.room&&!isPhasing(p)&&len(p.x-c.x,p.y-c.y)<=R),H0=bootHill;H0.contested=on.length>1;H0.fx=Math.max(0,H0.fx-dt);
 if(on.length===1){if(H0.owner!==on[0]){H0.owner=on[0];H0.fill=0}H0.fill+=dt;if(H0.fill>=BOOT_HILL_FILL){H0.fill=0;H0.fx=1.2;bootStamp(c.x,c.y-40,
  'MAYOR-IN-TRAINING!',on[0].color,1.4);for(let k=0;k<3;k++)gameScene.fx.push({kind:'ring',x:c.x,y:c.y,r0:20,r1:R*1.6,color:['rgba(255,207,63,.8)',
  'rgba(255,156,200,.7)','rgba(127,187,232,.7)'][k],width:8,t:0,life:.45+k*.15});beep(784,.1,'triangle',.05);beep(988,.1,'triangle',.05,.1);beep(1175,.25,
  'triangle',.05,.2)}}
 else if(!on.length)H0.fill=Math.max(0,H0.fill-dt*.5)}
// Time at each station, for the results JSON.
const BOOT_ZONES={bags:{u0:290,u1:570,v0:700,v1:1110},ring:{u0:690,u1:910,v0:880,v1:1100},range:{u0:1040,u1:1570,v0:880,v1:1090},cart:{u0:940,u1:1560,v0:-90,v1:60},checkIn:{u0:30,u1:200,v0:440,v1:990}};
function bootZoneOf(p){if(EXP.hqRoom)return hqZoneOf(p);for(let [k,z] of Object.entries(BOOT_ZONES)){let a=bootP(z.u0,z.v0),b=bootP(z.u1,z.v1);if(p.x>=a.x&&p.x<=b.x&&p.y>=a.y&&p.y<=b.y)return k}let h=BOOT.hill,c=bootP(h.u,h.v);if(len(p.x-c.x,p.y-c.y)<=bootU(h.R))return'hill';if(bootInStage(p))return'parade';return null}
// The parade ground: candidates inside can't hit, push, grab or throw, or be hit, pushed or grabbed; they stand
// sworn in.
function bootStageStep(){for(let p of bootHumans()){let inS=!p.room&&bootInStage(p);if(inS!==!!p.stageSafe){p.stageSafe=inS;p.protected=inS;p.faceFix=inS?'smug':null;if(inS){beep(880,.05,'triangle',.035);beep(1175,.08,'triangle',.035,.05)}}}}
// Drop Out: the chosen candidate beeps and flashes for 1.5 s, then explodes; the slot frees.
function bootDropStep(dt){for(let p of bootHumans()){if(!(p.dropT>0))continue;let before=p.dropT;p.dropT-=dt;let rate=3+9*(1-clamp(p.dropT/1.5,0,1));if(Math.floor(before*rate)>Math.floor(p.dropT*rate)){beep(1300,.04,'square',.035);p.dmgFlashT=p.dmgFlashDur=.1;p.dmgFlashK=1}
  if(p.dropT<=0){bootBoom(p.x,p.y);breakGrapple(p);dropCarry(p);if(bootRoom===p)bootRoom=null;players=players.filter(q=>q!==p);joined=joined.filter(j=>j!==p.input);joinBlip(false);buildHUD();bootHint()}}}
function bootStepAll(dt){bootRec.t+=dt;bootRoomStep(dt);
 for(let p of bootHumans()){if(p.room||!p.alive)continue;if(p.hq){let d=bootP(...BOOT.command.door);if(len(p.x-d.x,p.y-d.y)>120)p.hq=false}if(!bootEdge(p,'use'))continue;let t=bootNear(p);if(!t)continue;bootEat(p,'use');bootUse(p,t)}
 for(let k in bootLever)bootLever[k]=Math.max(0,bootLever[k]-dt*3);
 bootStageStep();bootCartStep(dt);updatePlayers(dt);updateCarGrace(dt);checkTrafficHits();bootCartAfter();bootPropsStep(dt);bootNpcStep(dt);bootHillStep(dt);bootDropStep(dt);
 for(let p of bootHumans())if(p.alive&&!p.room){let z=bootZoneOf(p);if(z){let s=bootRecOf(p).stations;s[z]=(s[z]||0)+dt}}}
// Lobby input: on the parade ground only moving and taunting.
function bootInput(p,i){if(!p.stageSafe)return i;return{...i,push:false,pushHeld:false,light:false,lightHeld:false,heavy:false,grab:false,abilityEdge:false,block:false,phase:false}}
// The record that goes in the results JSON when the match starts.
function bootRecord(){let r=bootRec;return{seconds:Math.round(r.t*10)/10,instructorsExploded:r.exploded,players:bootHumans().map(p=>{let s=p.stats,
 o=bootRecOf(p);return{name:p.name,character:p.sp,loadout:p.ability,tipsShown:o.tips,stations:Object.fromEntries(Object.entries(o.stations).map(([k,v])=>[k,
 Math.round(v*10)/10])),
  verbs:{pushTap:s.pushesTap,pushMid:s.pushesMid,pushFull:s.pushesFull,light:s.lightAttacks,heavy:s.heavyAttacks,grab:s.grabAttempts,throw:s.throws,block:Math.round(s.timeBlocking*10)/10,parry:s.parries,phase:s.phaseEntries,taunt:s.taunts}}})}}
function bootStatsHTML(){if(!bootLast)return'';let row=p=>{let v=p.verbs,st=Object.entries(p.stations).map(([k,s])=>`${k} ${s}s`).join(', ')||'—';
 return `<tr><td><b>${p.name}</b></td><td>${bootLast.seconds}s</td><td>${st}</td><td>${p.tipsShown}</td><td>${v.pushTap}/${v.pushMid}/${v.pushFull} · ${v.light} · ${v.heavy} · ${v.grab}/${v.throw} · ${v.block}s · ${v.parry} · ${v.phase} · ${v.taunt}</td></tr>`}
 ;
 return `<h3>Bootcamp</h3><table class="results-table"><thead><tr><th>Player</th><th>Lobby time</th><th>Stations</th><th>Tips</th><th>Push T/M/F · Light · Heavy · Grab/Throw · Block · Parry · Phase · Taunt</th></tr></thead><tbody>${bootLast.players.map(row).join('')}</tbody></table>`}
// The march: snare backbeat, a bass drum on the beat and a bugle call over it, on the music bus.
const BOOT_BUGLE=[[0,67,2],[2,72,2],[4,76,2],[6,79,4],[12,76,2],[14,72,2],[16,74,2],[18,76,2],[20,74,2],[22,72,4],[28,67,2],[32,67,2],[34,72,2],[36,76,2],[38,79,4],[44,76,2],[46,79,2],[48,84,4],[54,79,2],[56,76,2],[58,72,6]];
function bootMarch(t,i,e8){if(EXP.hqRoom)return hqMusic(t,i,e8);let k=i%16;if(k%4===0)marchHit(t,62,.5,.16);if(k===4||k===12)marchSnare(t,.11);if(k===14||k===15)marchSnare(t,.05);if(k%2===1)marchSnare(t,.018);
 for(let [s,m,d] of BOOT_BUGLE)if(s===i%64)marchBrass(t,m,d*e8*.92,.07)}
function marchHit(t,f,dur,vol){let o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type='sine';o.frequency.setValueAtTime(f*2,t);
 o.frequency.exponentialRampToValueAtTime(f,t+.08);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
 o.connect(g).connect(musicGain);o.start(t);o.stop(t+dur+.02)}
function marchSnare(t,vol){musicShaker(t,vol);let s=audioCtx.createBufferSource(),f=audioCtx.createBiquadFilter(),g=audioCtx.createGain();s.buffer=noiseBuffer;
 f.type='bandpass';f.frequency.value=1800;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+.12);
 s.connect(f).connect(g).connect(musicGain);s.start(t,Math.random()*.5);s.stop(t+.14)}
function marchBrass(t,m,dur,vol){let o=audioCtx.createOscillator(),o2=audioCtx.createOscillator(),f=audioCtx.createBiquadFilter(),g=audioCtx.createGain();
 o.type='sawtooth';o2.type='triangle';o.frequency.value=o2.frequency.value=midiHz(m);o2.detune.value=6;f.type='lowpass';f.frequency.setValueAtTime(900,t);
 f.frequency.linearRampToValueAtTime(2400,t+.05);f.frequency.linearRampToValueAtTime(1500,t+dur);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.03);g.gain.setValueAtTime(vol*.8,t+dur*.7);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(f);o2.connect(f);f.connect(g).connect(musicGain);o.start(t);o2.start(t);o.stop(t+dur+.02);o2.stop(t+dur+.02)}
// Pause in the lobby: Resume, Settings, Key Bindings, Audio, Drop Out, Main Menu (a second press leaves). Settings and
// Key Bindings come back to the lobby, everyone in place (bootSuspended).
function bootDropItems(){let hs=bootHumans();return[...hs.map(p=>({id:'drop:'+p.slot,label:()=>`Drop out ${p.name}`,color:p.color})),{id:'dropBack',label:()=>'Back'}]}
function bootResume(){if(!bootSuspended)return false;bootSuspended=false;show('game');placeLayout();PAUSE_ITEMS=BOOT_PAUSE;renderPauseMenu();return true}

// ---------- Bootcamp: drawing ----------
// Moving and live parts (boot3D): the cart, the swinging bags, the lever arms, the cutouts falling, the mannequin in
// the changing room's occupant's colour, the curtain shut while someone is inside, the instructors' hats and the
// Straw Candidates' rosettes.
function bootLive3D(list,t){if(EXP.hqRoom)return hqLive3D(list,t);let T=M4.t,P0=(u,v)=>bootP(u,v),ow=INKW(),o=k=>({ow:ow*k});
 {let c=bootCart.car,x=c.x,z=c.y;P(list,SHAPE.box,T(x,15,z),[72,6,52],rgb(BA.metalD),o(.6));P(list,SHAPE.frustum,M4.ch(T(x,34,z),M4.rx(Math.PI)),[42,34,32],rgb('#ffd76a'),o(1));
  for(let s of [-1,1]){P(list,SHAPE.box,T(x,50,z+s*28),[80,4,4],rgb(BA.navy),o(.3));P(list,SHAPE.box,T(x+s*38,50,z),[4,4,60],rgb(BA.navy),o(.3))}P(list,SHAPE.box,T(x,42,z),[68,4,48],rgb('#8a6a4a'),{ow:0});
  for(let dx of [-22,22])for(let s of [-1,1])P(list,SHAPE.cyl,M4.ch(T(x+dx,10,z+s*18),M4.rx(Math.PI/2),M4.ry(bootCart.x*.08)),[9,5,9],rgb('#3a3a4a'),o(.4))}
 {let b=BOOT.bags;b.bags.forEach((u,i)=>{let q=P0(u,b.beam-14),piv=[q.x,96,q.y+14],F=M4.ch(T(...piv),M4.rx(bootBags[i].a));let r=seg([0,0,0],[0,-16,-14]);P(list,SHAPE.cyl,M4.mul(F,r.m),[.9,r.l,.9],rgb(BA.rope),{ow:0});
   let B0=M4.mul(F,T(0,-44,-14));P(list,SHAPE.cyl,B0,[17,50,17],rgb(BA.straw),o(1));for(let y of [-22,0,22])P(list,SHAPE.cyl,M4.mul(B0,T(0,y,0)),[17.8,3,17.8],rgb('#a88b5c'),o(.3));for(let y of [25,-25])P(list,SHAPE.sphere,M4.mul(B0,T(0,y,0)),[17,5,17],rgb(BA.straw),o(.4))})}
 for(let [u,v,w] of BOOT.parade.levers){let p=P0(u,v),modes=w==='traffic'?TRAFFIC_MODES:GRAB_MODES,
  i=modes.indexOf(w==='traffic'?settings.trafficMode:settings.grabMode),a=-.7+1.4*i/Math.max(1,modes.length-1)+Math.sin(bootLever[w]*9)*.25*bootLever[w],
  F=M4.ch(T(p.x,22,p.y),M4.rz(-a)),s=seg([0,0,0],[0,38,0]);
  P(list,SHAPE.cyl,M4.mul(F,s.m),[2.4,s.l,2.4],rgb(BA.metal),o(.4));P(list,SHAPE.sphere,M4.mul(F,T(0,40,0)),[7,7,7],rgb(BA.red),o(.5))}
 {let r=BOOT.room,m=P0(...r.mannequin),p=bootRoom,R=PLAYER_R*PLAYER_VISUAL_SCALE*settings.critterScale;critter3D(list,{sp:p?p.sp:'frog',color:p?p.color:'#efe4cf',x:m.x,z:m.y,yaw:-Math.PI/2,R,pose:'idle',t,face:p?'happy':'n',sil:null,seed:77});
  if(p){let d=P0(...r.door),b=P0(r.u1,r.v0);P(list,SHAPE.box,T(b.x+3.5,32,d.y),[2.4,60,40],rgb(BA.red),o(.4))}}
 for(let n of players){if(!n.npc||!n.alive)continue;let R=crR(n),top=(CR_TOP[avSpecies(n)]||CR.top)*R,y=top*.97+bootLift(n.x,n.y);
  if(n.npc==='instructor'){if(n.heldBy||isKnockedBack(n))continue;P(list,SHAPE.cyl,T(n.x,y,n.y),[R*.62,2,R*.62],rgb('#9a7250'),o(.5));P(list,SHAPE.frustum,
   T(n.x,y+R*.24,n.y),[R*.36,R*.46,R*.36],rgb('#b8895a'),o(.5));P(list,SHAPE.cyl,T(n.x,y+R*.06,n.y),[R*.37,R*.09,R*.37],rgb('#5a3e2a'),{ow:0});P(list,SHAPE.box,
   T(n.x,y+R*.49,n.y),[R*.36,1.6,2],rgb('#8a6a4a'),{ow:0})}
  else{let a=Math.atan2(n.fy,n.fx);P(list,SHAPE.star,M4.ch(T(n.x+Math.cos(a)*R*.95,R*1.25,n.y+Math.sin(a)*R*.95),M4.ry(-a+Math.PI/2),M4.rx(Math.PI/2)),[R*.28,1.5,R*.28],rgb(BA.red),{ow:0})}}}
// The overlay (drawOverlay3D): instructors' speech, Use prompts, the parade ground's SWORN IN and UNDECIDED, the Hill's
// meter, the changing room's sign over its occupant and the controls chalkboards.
function bootBubble(o,x,y,z,text,ink,lift=0){pxAt(o,x,y,z);liftOv(o,lift);o.font='900 13px system-ui,sans-serif';let words=text.split(' '),lines=[],line='';for(let w of words){if(o.measureText(line+w).width>230&&line){lines.push(line.trim());line=''}line+=w+' '}lines.push(line.trim());
 let w=Math.max(...lines.map(l=>o.measureText(l).width))+20,h=lines.length*16+12,bx=-w/2,by=-h-14;o.fillStyle='rgba(26,20,30,.3)';o.beginPath();
  o.roundRect(bx+3,by+3,w,h,10);o.fill();o.fillStyle='#fffdf7';o.strokeStyle=ink;o.lineWidth=3;o.beginPath();o.moveTo(-7,by+h-1);o.lineTo(0,-4);o.lineTo(7,
  by+h-1);o.closePath();o.fill();o.stroke();o.beginPath();o.roundRect(bx,by,w,h,10);o.fill();o.stroke();o.fillRect(-6,by+h-4,12,5);
 o.fillStyle=PAL.ink;o.textAlign='center';o.textBaseline='middle';lines.forEach((l,i)=>o.fillText(l,0,by+14+i*16))}
function bootPill(o,text,bg,fg,key){o.font='900 12px system-ui,sans-serif';let kw=key?Math.max(20,o.measureText(key).width+10):0,
 w=o.measureText(text).width+16+(key?kw+6:0);o.fillStyle=PAL.ink;o.beginPath();o.roundRect(-w/2-2,-12,w+4,24,9);o.fill();o.fillStyle=bg;o.beginPath();
 o.roundRect(-w/2,-10,w,20,8);o.fill();let x=-w/2+8;
 if(key){o.fillStyle='#fff';o.beginPath();o.roundRect(x,-8,kw,16,4);o.fill();o.fillStyle=PAL.ink;o.textAlign='center';o.textBaseline='middle';o.fillText(key,x+kw/2,1);x+=kw+6}o.fillStyle=fg;o.textAlign='left';o.textBaseline='middle';o.fillText(text,x,1)}
function bootOverlay(o,t){if(!bootOn)return;
 for(let n of players){if(n.npc!=='instructor'||!n.alive||!n.say)continue;let top=(CR_TOP[avSpecies(n)]||CR.top)*crR(n)*1.25;o.save();bootBubble(o,n.x,top,n.y,n.say.text,n.say.kind==='warn'?'#ff4f5e':'#d9a42a',14);o.restore()}
 let shown=new Map();for(let p of bootHumans()){if(!p.alive||p.room)continue;let tg=bootNear(p);if(!tg||shown.has(tg.npc||tg.id+(tg.which||'')))continue;shown.set(tg.npc||tg.id+(tg.which||''),1);
  let label=tg.id==='talk'?'TALK':tg.id==='armory'?(p.ability==='phase'?'→ BLOCK':'→ PHASE'):tg.id==='hq'?(p.hq?'CLOSE':'CONTROLS'):tg.which==='traffic'?'TRAFFIC':'GRAB',y=tg.id==='talk'?(CR_TOP[avSpecies(tg.npc)]||CR.top)*crR(tg.npc)*1.1:46;
  if(tg.id==='talk'&&tg.npc.say)continue;o.save();pxAt(o,tg.p.x,y,tg.p.y);o.translate(0,tg.id==='talk'?-26:0);bootPill(o,label,'#fff6e2',PAL.ink,bootGlyph(p,'use'));o.restore()}
 let inS=bootHumans().filter(p=>p.stageSafe);for(let p of bootHumans()){if(!p.alive||p.room)continue;if(!p.stageSafe&&!inS.length&&!(p.dropT>0)||EXP.statusStrip&&!(p.dropT>0))continue;o.save();pxAt(o,p.x,crTop(p),p.y);o.translate(0,-34);
  if(p.dropT>0)bootPill(o,`DROPPING OUT ${Math.ceil(p.dropT)}`,'#ff4f5e','#fff');else bootPill(o,p.stageSafe?'★ SWORN IN':'UNDECIDED',p.stageSafe?'#ffd76a':'#c9c2d6',PAL.ink);o.restore()}
 if(!EXP.hqRoom){let h=BOOT.hill,c=bootP(h.u,h.v),H0=bootHill;if(H0.fill>0||H0.contested||H0.fx>0){o.save();pxAt(o,c.x,64,c.y);let R=20,k=H0.fill/BOOT_HILL_FILL;o.lineWidth=7;
  o.strokeStyle=PAL.ink;o.beginPath();o.arc(0,0,R,0,TAU);o.stroke();o.lineWidth=5;o.strokeStyle='rgba(255,255,255,.3)';o.stroke();
  o.strokeStyle=H0.owner?.color||'#fff';o.beginPath();o.arc(0,0,R,-Math.PI/2,-Math.PI/2+k*TAU);o.stroke();
  if(H0.contested){o.translate(0,R+16);bootPill(o,'CONTESTED','#ff9cc8',PAL.ink)}o.restore()}}
 if(bootRoom){let p=bootRoom,s=EXP.hqRoom?hqSignSpot():bootP(...BOOT.room.sign);o.save();pxAt(o,s.x,20,s.y);o.translate(0,-30);bootPill(o,`◀ ${p.sp.toUpperCase()} ▶`,p.color,'#fff');
  o.translate(0,24);o.font='800 11px system-ui';let tx=`[${bootGlyph(p,'use')}] NEXT · [${bootGlyph(p,'push')}] ACCEPT · [${bootGlyph(p,'ability')}] BACK`,
  w=o.measureText(tx).width+14;o.fillStyle='rgba(26,20,30,.75)';o.beginPath();o.roundRect(-w/2,-9,w,18,7);o.fill();o.fillStyle='#fff';o.textAlign='center';
  o.textBaseline='middle';o.fillText(tx,0,1);o.restore()}
 let boards=bootHumans().filter(p=>p.hq&&p.alive);boards.forEach((p,i)=>{let c=bootP(...BOOT.command.board);o.save();pxAt(o,c.x,150,c.y);o.translate(150+i*270,-40);bootChalk(o,p);o.restore()})}
// The controls chalkboard: the reader's own keys.
function bootChalk(o,p){let pad=p.input.type==='pad',g=a=>bootGlyph(p,a),rows=[['Move',pad?'Left stick':moveName(keyBinds[p.input.keyset])],['Push/Dash',
 '['+g('push')+'] hold to charge'],['Attack',
 settings.attackMode==='split'?`[${g('attack')}] slap · [${g('heavy')}] bonk`:`[${g('attack')}] tap slap · hold bonk`],['Grab','['+g('grab')+']'],
 [ABILITIES[p.ability].label,'['+g('ability')+'] hold'+(p.ability==='block'?' · tap to parry':'')],['Taunt','['+g('taunt')+']'],['Use / Talk','['+g('use')+']'],
 ['Pause',pad?'[Start]':'[Esc]']],w=250,h=34+rows.length*21;
 o.fillStyle='#8a6a4a';o.beginPath();o.roundRect(-w/2-8,-h/2-8,w+16,h+16,6);o.fill();o.fillStyle='#3f5a4c';o.fillRect(-w/2,-h/2,w,h);o.fillStyle=p.color;
  o.fillRect(-w/2,-h/2,w,4);o.fillStyle='rgba(255,255,255,.92)';o.font='700 16px "Comic Sans MS","Segoe Print",cursive';o.textAlign='center';
  o.textBaseline='middle';o.fillText(`${p.name.split(' ')[0]} · CONTROLS`,0,-h/2+18);
 o.font='600 12.5px "Comic Sans MS","Segoe Print",cursive';rows.forEach(([a,b],i)=>{let y=-h/2+42+i*21;o.textAlign='left';o.fillStyle='rgba(255,255,255,.75)';o.fillText(a,-w/2+12,y);o.textAlign='right';o.fillStyle='#fff';o.fillText(b,w/2-12,y)})}

