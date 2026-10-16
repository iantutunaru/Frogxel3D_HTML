// Combat previews. Each one is scripted from the loop time, so it always shows the current settings. Frogs stand in
// world units at a fixed preview scale, drawn exactly as in the arena (drawPlayer, with its combat cues).
function hitsToKO(dmg){return dmg>0?Math.ceil(settings.maxHealth/dmg-1e-9):Infinity}
function pvCombatFrog(slot,x,y,fx){let p=pvFrog(slot,x,y);p.fx=fx;p.fy=0;p.sp=AV_SPECIES[slot];return p}
// Knockback distance travelled t seconds after a hit of speed v (friction KNOCKBACK_FRICTION), and the speed left.
function pvSlide(v,t){let e=Math.exp(-KNOCKBACK_FRICTION*Math.max(0,t));return{d:v/KNOCKBACK_FRICTION*(1-e),v:v*e}}
function pvGround(x,y0,h){x.fillStyle=PAL.land;x.fillRect(8,y0,484,h);x.fillStyle=PAL.slab;for(let i=0;i<484;i+=44)x.fillRect(8+i,y0,1.5,h)}
// Strike preview: a light, a heavy, then a heavy into a raised Block, with the timing bars under them.
function drawStrikePreview(){let c=$('#strikePreview');if(!c)return;let x=c.getContext('2d'),now=performance.now()*.001,L=strikeCfg('light'),Hv=strikeCfg('heavy'),
  segs=[{kind:'light',c:L,block:false,label:'Light'},{kind:'heavy',c:Hv,block:false,label:'Heavy'},{kind:'heavy',c:Hv,block:true,label:'Heavy into Block'}].map(g=>({...g,dur:.25+g.c.startup+g.c.active+g.c.recovery+.9})),
  total=segs.reduce((a,g)=>a+g.dur,0),lt=now%total,si=0;while(lt>segs[si].dur){lt-=segs[si].dur;si++}let g=segs[si],t=lt-.25,s=.9;
 x.clearRect(0,0,500,250);x.fillStyle='#13161a';x.fillRect(0,0,500,250);pvGround(x,8,134);
 let A0=100,gap=2*PLAYER_R+Math.min(25,L.reach*.6),a=pvCombatFrog(1,A0,110,1),q=pvCombatFrog(0,A0+gap,110,-1),th=g.c.startup,hp=settings.maxHealth;
 if(si>=1)hp-=Math.min(hp,L.damage);if(si>=2)hp-=Math.min(hp,Hv.damage);
 if(t>=0&&t<g.c.startup+g.c.active+g.c.recovery)a.atk={kind:g.kind,t,hit:new Set()};
 if(g.kind==='heavy'&&t>th)a.x=Math.min(a.x+settings.heavyStep*clamp((t-th)/Math.max(.001,g.c.active),0,1),q.x-2*PLAYER_R);
 if(g.block){q.block.blocking=true;q.block.stamina=t>th+g.c.active*.5?Math.max(0,1-g.c.blockCost):1;q.blockHitFx=t>th?Math.max(0,BLOCK_HIT_FX-(t-th)):0}
 else if(t>th){let sl=pvSlide(g.c.knock,t-th),k=damageK(g.c.damage),dur=.08+.22*k;q.x+=sl.d;q.kx=sl.v;q.knockActive=true;hp-=Math.min(hp,g.c.damage);if(settings.fxDamageFlash&&t-th<dur){q.dmgFlashT=dur-(t-th);q.dmgFlashDur=dur;q.dmgFlashK=k}}
 q.hp=hp;q.hpLag=hp;x.save();x.translate(8,8);x.scale(s,s);x.translate(0,0);drawPlayer(a,x);drawPlayer(q,x);x.restore();
 x.font='bold 12px system-ui';x.fillStyle=PAL.ink;x.fillText(g.label+(g.block?` · Block pays ${Math.round(g.c.blockCost*100)}% stamina`:` · ${g.c.damage} hp, knockback ${g.c.knock}u/s`),16,26);
 // Timing bars: start-up (amber), active (red), recovery (grey); the playhead runs on the current strike's bar.
 let px=260,bars=[['Light',L,152],['Heavy',Hv,186]];x.font='11px system-ui';
 for(let [name,cfg,y] of bars){let tot=cfg.startup+cfg.active+cfg.recovery,cur=name.toLowerCase()===g.kind,X=v=>80+v*px;x.fillStyle=cur?'#eee':'#8d99a7';x.fillText(name,12,y+11);
  x.fillStyle='#f6c85f';x.fillRect(X(0),y,cfg.startup*px,14);x.fillStyle='#ff5c6c';x.fillRect(X(cfg.startup),y,cfg.active*px,14);x.fillStyle='#5b6168';x.fillRect(X(cfg.startup+cfg.active),y,cfg.recovery*px,14);
  x.fillStyle='#8d99a7';x.fillText(`${cfg.startup}s · ${cfg.active}s · ${cfg.recovery}s`,X(tot)+8,y+11);
  if(cur&&t>=0&&t<=tot){x.fillStyle='#fff';x.fillRect(X(t)-1,y-4,2,22)}}
 x.fillStyle='#ddd';x.font='12px system-ui';
 [`Light ${L.damage} hp · ${settings.lightArc}° · reach ${L.reach}u · ${hitsToKO(L.damage)} to KO · walk ${Math.round(settings.lightMoveScale*100)}%`,
  `Heavy ${Hv.damage} hp · ${settings.heavyArc}° · reach ${Hv.reach}u + ${settings.heavyStep}u step · ${hitsToKO(Hv.damage)} to KO · turn ${settings.heavyTurnRate}°/s`,
  attackCostsOn()?`Stamina: light ${Math.round(settings.staminaLightCost*100)}% · heavy ${Math.round(settings.staminaHeavyCost*100)}% · grab ${Math.round(settings.staminaGrabCost*100)}% of the Block or Phase meter`:'Shared stamina off: attacks are free'].forEach((v,
  i)=>x.fillText(v,8,222+i*15))}
// Grapple preview, following grabMode. Current: grab, drag and throw; grab and mash free; grab and counter.
function drawGrapplePreview(){let c=$('#grapplePreview');if(!c)return;let x=c.getContext('2d');if(grabSnapOn())drawSnapPreview(x);else if(grabNone())drawNoGrabPreview(x);else drawCurrentGrapplePreview(x)}
// Snap: a grab (into a raised Block) swings the victim round to the aim and throws, with the arrow and trail; two grabs
// clash; under Guard-breaker only, a grab at an unguarded critter flashes them immune and misses.
function drawSnapPreview(x){let now=performance.now()*.001,G=settings.snapStartup,A=settings.snapActive,W=settings.snapWindup,guardOnly=settings.grabGuardOnly,
  segs=[{n:'throw',dur:G+W+1.5},{n:'clash',dur:G+1.3},...(guardOnly?[{n:'refuse',dur:G+A+settings.grabMissRecovery+1}]:[])],total=segs.reduce((a,g)=>a+g.dur,0),lt=now%total,si=0;while(lt>segs[si].dur){lt-=segs[si].dur;si++}let sc=segs[si].n,t=lt-.2,s=.8;
 x.clearRect(0,0,500,210);x.fillStyle='#13161a';x.fillRect(0,0,500,210);pvGround(x,8,140);
 let a=pvCombatFrog(2,90,130,1),v=pvCombatFrog(3,90+2*PLAYER_R+settings.grabReach*.6,130,-1),d=2*PLAYER_R+2,label='',stamp='',stampColor='#fff',stampAt=v,trail=null,arrow=false;
 let aim=-.18,face=k=>{let an=aim*k;a.fx=Math.cos(an);a.fy=Math.sin(an)};
 if(sc==='throw'){if(guardOnly)v.block.blocking=t<G+.02;
  if(t<0){}else if(t<G){a.atk={kind:'grab',t,hit:new Set()};label=guardOnly?'Grab start-up · a raised Block: grabbable':'Grab start-up'}
  else if(t<G+W){let u=t-G;face(clamp(u/(W*.6),0,1));v.x=a.x+a.fx*d;v.y=a.y+a.fy*d;v.fx=-a.fx;v.fy=-a.fy;a.holding=v;v.heldBy=a;a.snapHold=true;a.holdT=W-u;arrow=settings.fxThrowArrow;label=`Wind-up ${W}s · aim with the stick · neither can be hit`}
  else{let w=t-G-W,F=throwForceNow(),D=pushDistanceFor(F),k=Math.min(1,300/Math.max(1,D)),pos=tt=>{let sl=pvSlide(F,tt);return{x:a.x+a.fx*(d+sl.d*k),y:a.y+a.fy*(d+sl.d*k)}};face(1);let p0=pos(w);v.x=p0.x;v.y=p0.y;v.kx=pvSlide(F,w).v;v.knockActive=true;v.fx=-1;
   a.throwFxT=Math.max(0,THROW_FX-w);v.hp=settings.maxHealth-throwDmg();v.hpLag=v.hp;v.trailColor=a.color;if(settings.fxThrowTrail){trail=[];for(let tt=Math.max(0,w-TRAIL_LIFE);tt<=w+1e-6;tt+=.02){let q=pos(tt);trail.push({x:q.x,y:q.y,t:tt})}}
   let landed=pvSlide(F,w).v<=settings.knockbackStopSpeed*20;
    label=landed?`Landed · immune to grabs for ${settings.snapImmunity}s`:`Throw · ${throwDmg()} hp · ${Math.round(D)}u${throwImpactOn()?` · +${settings.throwImpactDamage} on impact`:''}`;
    if(w<.6){stamp='THROW';stampColor=a.color}if(landed)v.immuneFlash=.3*(Math.sin(now*12)>0?1:0)}}
 else if(sc==='clash'){a.x=150;v.x=150+2*PLAYER_R+settings.grabReach*.6;
  if(t<0){}else if(t<G){a.atk={kind:'grab',t,hit:new Set()};v.atk={kind:'grab',t,hit:new Set()};label='Two grabs at once…'}
  else{let w=t-G,sl=pvSlide(CLASH_KNOCK,w);a.x-=sl.d;v.x+=sl.d;a.kx=-sl.v;v.kx=sl.v;label='…clash: both bounce apart, nobody is thrown';if(w<.7){stamp='CLASH!';stampColor='#fff3c4';stampAt={x:(a.x+v.x)/2,y:a.y}}}}
 else{if(t<0){}else if(t<G+A){a.atk={kind:'grab',t,hit:new Set()};label='Guard-breaker only: grabbing a critter who isn\'t guarding…'}else{let w=t-G-A;a.atk={
  kind:'grab',t,hit:new Set(),missed:true,done:true};v.immuneFlash=w<.3?.3-w:0;label=`…flashes them immune: a miss, ${settings.grabMissRecovery}s recovery`}}
 x.save();x.translate(8,8);x.scale(s,s);if(trail)drawThrowTrail(x,v,trail,Math.max(0,t-G-W));if(arrow)drawThrowArrow(x,a,v,now);for(let p of [a,v].sort((m,n)=>m.y-n.y))drawPlayer(p,x);
 if(stamp){x.translate(stampAt.x,stampAt.y-PLAYER_R*3);x.font='900 24px system-ui';x.textAlign='center';x.lineJoin='round';x.lineWidth=6;x.strokeStyle=PAL.ink;x.strokeText(stamp,0,0);x.fillStyle=stampColor;x.fillText(stamp,0,0)}x.restore();
 x.textAlign='left';x.font='bold 12px system-ui';x.fillStyle=PAL.ink;x.fillText(label,16,26);
 x.fillStyle='#ddd';x.font='12px system-ui';
  [`Snap · ${G}s start-up, live ${A}s · reach ${settings.grabReach}u · miss ${settings.grabMissRecovery}s · ${guardOnly?'only on guarding, Broken, Exhausted or stunned':'ignores Block'}`,
  `Wind-up ${W}s · ${settings.snapCounter?`counter ${settings.grabCounterWindow}s`:'no mash or counter'} · immune ${settings.snapImmunity}s after landing (thrower ${settings.grabImmunity}s)`,
  throwImpactOn()?`Impact: walls, buildings, obstacles, cars${settings.throwBowling?' and players (both take it)':''} · once per throw`:damageC3()?'Throw impact off':'Damage tune X39.08: throws at the Push force, no impact'].forEach((v,
  i)=>x.fillText(v,8,170+i*16))}
// None: Grab picks up the crown and throws it; a grab at a critter does nothing and costs no recovery.
function drawNoGrabPreview(x){let now=performance.now()*.001,G=settings.grabStartup,segs=[{n:'crown',dur:G+1.9},{n:'pass',dur:G+1}],total=segs.reduce((a,g)=>a+g.dur,0),lt=now%total,si=0;while(lt>segs[si].dur){lt-=segs[si].dur;si++}let sc=segs[si].n,t=lt-.2,s=.8;
 x.clearRect(0,0,500,210);x.fillStyle='#13161a';x.fillRect(0,0,500,210);pvGround(x,8,140);
 let a=pvCombatFrog(2,90,130,1),v=pvCombatFrog(3,90+2*PLAYER_R+settings.grabReach*.6,130,-1),label='',crown=null;
 if(sc==='crown'){let cx=a.x+2*PLAYER_R+10;if(t<0){crown={x:cx,z:0}}else if(t<G){a.atk={kind:'grab',t,hit:new Set()};crown={x:cx,z:0};
  label='Grab reaches for the crown'}else if(t<G+.6){crown={x:a.x,z:PLAYER_R*3.4};label='Carried overhead · Grab, Light or Heavy throws it'}else{let w=t-G-.6,
  fl=Math.min(w,.55);crown={x:a.x+settings.throwSpeed*.6*fl,z:Math.max(0,PLAYER_R*3.4+180*fl-520*fl*fl)};
  label=`Thrown · it hurts (${settings.crownDamage} hp) and breaks after ${settings.crownDurability}`}
  v.x=420}
 else{if(t>=0&&t<G)a.atk={kind:'grab',t,hit:new Set()};label=t<G?'Grab at a critter…':'…does nothing: critters can\'t be grabbed, and there\'s no miss recovery'}
 x.save();x.translate(8,8);x.scale(s,s);for(let p of [a,v].sort((m,n)=>m.y-n.y))drawPlayer(p,x);if(crown){x.save();x.translate(crown.x,a.y+PLAYER_R*.4-crown.z);drawCrown(x,PLAYER_R*1.3);x.restore()}x.restore();
 x.textAlign='left';x.font='bold 12px system-ui';x.fillStyle=PAL.ink;x.fillText(label,16,26);
 x.fillStyle='#ddd';x.font='12px system-ui';['None · Grab never seizes a critter',
  'Grab picks up body parts, eyeballs and the crown; Grab, Light or Heavy throws them',
  `Part ${settings.partDamage} hp · crown ${settings.crownDamage} hp, ${settings.crownDurability} hits · throw speed ${settings.throwSpeed}u/s`].forEach((v,
  i)=>x.fillText(v,8,170+i*16))}
function drawCurrentGrapplePreview(x){let now=performance.now()*.001,G=settings.grabStartup,hold=Math.min(1,settings.grabHoldTime),mashT=Math.min(1.2,settings.grabBreakPresses/6),
  segs=[{n:'throw',dur:G+hold+1.3},{n:'break',dur:G+mashT+1.2},{n:'counter',dur:G+.1+1.6}],total=segs.reduce((a,g)=>a+g.dur,0),lt=now%total,si=0;while(lt>segs[si].dur){lt-=segs[si].dur;si++}let sc=segs[si].n,t=lt-.2,s=.8;
 x.clearRect(0,0,500,210);x.fillStyle='#13161a';x.fillRect(0,0,500,210);pvGround(x,8,140);
 let a=pvCombatFrog(2,110,118,1),v=pvCombatFrog(3,110+2*PLAYER_R+settings.grabReach*.6,118,-1),d=2*PLAYER_R+2,label='',stamp='',stampColor='#fff';
 let seat=(g,q)=>{q.x=g.x+g.fx*d;q.y=g.y;q.fx=-g.fx;g.holding=q;q.heldBy=g};
 if(t<0){}else if(t<G){a.atk={kind:'grab',t,hit:new Set()};label='Grab start-up'}
 else if(sc==='throw'){let u=t-G;if(u<hold){a.x+=u*settings.moveSpeed*settings.grabDragScale;seat(a,v);a.holdT=settings.grabHoldTime-u;
  label=`Holding · drag at ${Math.round(settings.grabDragScale*100)}% · Grab again throws`}else{let w=u-hold;
  a.x+=hold*settings.moveSpeed*settings.grabDragScale;let sl=pvSlide(throwForceNow(),w);v.x=a.x+d+sl.d;v.kx=sl.v;v.fx=-1;a.throwFxT=Math.max(0,THROW_FX-w);
  v.hp=settings.maxHealth-throwDmg();v.hpLag=v.hp;
  label=`Grab again throws · ${throwDmg()} hp · ${Math.round(pushDistanceFor(throwForceNow()))}u${throwImpactOn()?` · +${settings.throwImpactDamage} on impact`:''}`;
  if(w<.6){stamp='THROW';stampColor=a.color}}}
 else if(sc==='break'){let u=t-G;if(u<mashT){seat(a,v);v.mash=Math.min(settings.grabBreakPresses-1,Math.floor(u/mashT*settings.grabBreakPresses));
  v.mashFx=(u*settings.grabBreakPresses/mashT)%1<.3?MASH_FX:0;v.counterT=Math.max(0,settings.grabCounterWindow-u);v.canCounter=true;
  label=`Mash any button: ${v.mash}/${settings.grabBreakPresses}`}else{let w=u-mashT,sl=pvSlide(BREAK_KNOCK,w);v.x=a.x+d+sl.d;a.x-=sl.d;v.kx=sl.v;a.kx=-sl.v;
  label='Broke free: both pushed apart';if(w<.7){stamp='FREE!';stampColor=v.color}}}
 else{let u=t-G;if(u<.1){seat(a,v);v.counterT=settings.grabCounterWindow-u;v.canCounter=true;label=`Counter window ${settings.grabCounterWindow}s: press Grab`}
  else{let w=u-.1;v.fx=-1;a.fx=-1;seat(v,a);v.holdT=settings.grabHoldTime-w;v.spinFx=Math.max(0,SPIN_FX-w);
  label='Reversal: the victim holds the grabber (no counter back)';if(w<.9){stamp='REVERSAL';stampColor=v.color}}}
 x.save();x.translate(8,8);x.scale(s,s);if(settings.fxThrowArrow)for(let g of [a,v])if(g.holding)drawThrowArrow(x,g,g.holding,now);for(let p of [a,v].sort((m,n)=>m.y-n.y))drawPlayer(p,x);
 if(stamp){let q=sc==='counter'?a:v;x.translate(q.x,q.y-PLAYER_R*3);x.font='900 24px system-ui';x.textAlign='center';x.lineJoin='round';x.lineWidth=6;x.strokeStyle=PAL.ink;x.strokeText(stamp,0,0);x.fillStyle=stampColor;x.fillText(stamp,0,0)}x.restore();
 x.textAlign='left';x.font='bold 12px system-ui';x.fillStyle=PAL.ink;x.fillText(label,16,26);
 x.fillStyle='#ddd';x.font='12px system-ui';
  [`Grab ${settings.grabStartup}s start-up · reach ${settings.grabReach}u · miss ${settings.grabMissRecovery}s · ${settings.grabGuardOnly?'only on guarding, Broken, Exhausted or stunned':'ignores Block'}`,
  `Hold ${settings.grabHoldTime}s · break ${settings.grabBreakPresses} presses · counter ${settings.grabCounterWindow}s · immunity ${settings.grabImmunity}s`,
  throwImpactOn()?`Impact: walls, buildings, obstacles, cars${settings.throwBowling?' and players (both take it)':''} · once per throw`:damageC3()?'Throw impact off':'Damage tune X39.08: throws at the Push force, no impact'].forEach((v,
  i)=>x.fillText(v,8,170+i*16))}
// Damage preview: the four damage looks at 100%, 70%, 45% and 20% health; each takes the preview hit in turn, with
// its flash at that hit's weight.
let pvDamage=17;
function drawDamagePreview(){let c=$('#damagePreview');if(!c)return;let x=c.getContext('2d'),now=performance.now()*.001,k=damageK(pvDamage),dur=.08+.22*k,levels=[1,.7,.45,.2],names=['Full','Below 75%','Below 50%','Below 25%'],s=.85;
 x.clearRect(0,0,500,200);x.fillStyle='#13161a';x.fillRect(0,0,500,200);pvGround(x,8,128);
 x.save();x.translate(8,8);x.scale(s,s);levels.forEach((lv,i)=>{let p=pvCombatFrog(i,70+i*135,92,0);p.fy=1;p.hp=lv*settings.maxHealth;p.hpLag=p.hp;let ph=(now-i*.45)%1.8;if(settings.fxDamageFlash&&ph<dur){p.dmgFlashT=dur-ph;p.dmgFlashDur=dur;p.dmgFlashK=k}drawPlayer(p,x)});x.restore();
 x.font='11px system-ui';x.textAlign='center';levels.forEach((lv,i)=>{x.fillStyle=PAL.ink;x.fillText(settings.fxDamageLook?names[i]:`${Math.round(lv*100)}%`,8+(70+i*135)*s,128)});x.textAlign='left';
 x.fillStyle='#ddd';x.font='12px system-ui';let car=type=>hitsToKO(carDamageFor(type,previewSpeed(type)));
 [`Hit of ${pvDamage}: flash ${settings.fxDamageFlash?dur.toFixed(2)+'s':'off'} · hit-stop ${Math.round(settings.hitStopMs*(.4+.9*k))}ms · look ${settings.fxDamageLook?'on':'off'} · bars ${settings.fxHealthBars?'on':'off'}`,
  `Hits to KO from full: light ${hitsToKO(settings.lightDamage)} · heavy ${hitsToKO(heavyDmg())} · throw ${hitsToKO(throwDmg())} · taxi ${settings.carsLethal?1:car('car')} · truck ${settings.carsLethal?1:car('truck')} · sport ${settings.carsLethal?1:car('sport')}`,
  settings.healthRegen?`Regenerates ${settings.healthRegen} hp/s after ${settings.healthRegenDelay}s without damage`:'No regeneration: health returns on respawn and each round'].forEach((v,
  i)=>x.fillText(v,8,152+i*17))}
// Car damage table: each vehicle's speed and damage against the health pool, hits to KO, and the stagger (Classic: its
// damage formula and throw distance).
function drawCarDamagePreview(){let c=$('#carDamagePreview');if(!c)return;let x=c.getContext('2d'),max=settings.maxHealth,bw=160;x.clearRect(0,0,500,150);x.fillStyle='#13161a';x.fillRect(0,0,500,150);
 x.font='bold 12px system-ui';x.fillStyle='#eee';let classic=classicTraffic();
  x.fillText(settings.carsLethal?'Vehicles are lethal on contact (car damage ignored)':classic?`Classic: damage = ${settings.carDamage} × weight × speed ÷ ${settings.carSpeed}u/s · bar = ${max} hp · no grace`:`Flat damage per vehicle · bar = ${max} hp · stagger ${settings.carHitThrow}u along the car · ${settings.carHitGrace}s grace`,
  8,17);
 [['car','Taxi'],['truck','Truck'],['sport','Sports car']].forEach(([type,name],i)=>{let y=34+i*36,dmg=carDamageFor(type,previewSpeed(type)),sc=30/VEHICLES.truck.length;
  x.save();x.translate(8+VEHICLES[type].length*sc/2,y+12);x.scale(sc,sc);drawVehicle(x,{x:0,y:0,angle:0,type});x.restore();
  x.fillStyle='#ccd';x.font='12px system-ui';x.fillText(name,70,y+16);x.fillStyle='#2a323c';x.fillRect(150,y+4,bw,16);
  let k=settings.carsLethal?1:clamp(dmg/max,0,1);x.fillStyle=settings.carsLethal||dmg>=max?'#ff4f5e':type==='truck'?'#ff8a1e':type==='sport'?'#fbfaf6':'#ffd23f';x.fillRect(150,y+4,bw*k,16);x.strokeStyle='#8d99a7';x.strokeRect(150.5,y+4.5,bw,16);
  x.fillStyle='#eee';x.font='11px system-ui';x.fillText(settings.carsLethal?'KO':`${Math.round(dmg)} hp · ${dmg>=max?'KO from full':hitsToKO(dmg)+' hits'} · ${classic?`thrown ~${Math.round(settings.carHitForce*dmg/KNOCKBACK_FRICTION)}u`:`${Math.round(previewSpeed(type))}u/s`}`,318,y+16)})}
// Wave preview: a WP_SPAN timeline of lulls (amber warning tails), rushes (labelled with the tiers they draw) and
// their clearing, with a playhead; a six-lane road playing each enabled pattern in turn out of its tunnels (eastbound
// below the centre line); and the pattern list, the one on the road highlighted.
const WP_SPAN=60,WP_ROAD=1100,WP_CLEAR_EST=1.5;let wpCache=null;
// The pool a rush draws from, as the timeline labels it: tiers in Waves, any pattern in Random.
function rushTag(n){return settings.trafficMode==='random'?'any':TIER_TAGS[tierStep(n)]}
function wpPlan(p,seed){let lanes=[0,1].flatMap(()=>[0,1,2].map(()=>({route:{total:WP_ROAD},queue:[],last:null}))),i=0,end=placePattern(p,'pv',lanes,0,0,()=>previewRand(seed+i++*7.31));return{end,rel:lanes.flatMap((l,j)=>l.queue.map(q=>({...q,approach:Math.floor(j/3),idx:j%3})))}}
function drawWavePreview(){let c=$('#wavePreview');if(!c)return;c.hidden=!wavesOn();if(!wavesOn())return;let x=c.getContext('2d'),now=performance.now()*.001,L=8,Wd=484,px=t=>L+Math.min(t,WP_SPAN)/WP_SPAN*Wd;
 x.clearRect(0,0,500,312);x.fillStyle='#13161a';x.fillRect(0,0,500,312);
 let bands=[{kind:'lull',t0:0,t1:settings.firstRushDelay}],t=settings.firstRushDelay,n=0;while(t<WP_SPAN&&n<60){n++;bands.push({kind:'rush',t0:t,
  t1:t+settings.rushDuration,n});t+=settings.rushDuration;bands.push({kind:'clear',t0:t,t1:t+WP_CLEAR_EST});t+=WP_CLEAR_EST;bands.push({kind:'lull',t0:t,
  t1:t+settings.lullDuration});t+=settings.lullDuration}
 let head=now%WP_SPAN,cur=null;x.font='bold 11px system-ui';
 for(let b of bands){if(b.t0>=WP_SPAN)break;let a=px(b.t0),z=px(b.t1);if(head>=b.t0&&head<b.t1)cur=b;
  if(b.kind==='rush'){x.fillStyle='#ff4f5e';x.fillRect(a,20,z-a,22);x.fillStyle='#fff';if(z-a>34)x.fillText(rushTag(b.n),a+4,35)}
  else if(b.kind==='clear'){x.fillStyle='#7a3a42';x.fillRect(a,20,z-a,22)}
  else{x.fillStyle='#2c4036';x.fillRect(a,20,z-a,22);let w0=Math.max(b.t0,b.t1-settings.rushWarnTime);x.fillStyle='#ffb02e';x.fillRect(px(w0),20,z-px(w0),22)}}
 x.fillStyle='#fff';x.fillRect(px(head)-1,15,2,32);
 let label=!cur?'':cur.kind==='rush'?`RUSH ${cur.n} · draws ${settings.trafficMode==='random'?'any pattern':rushTag(cur.n)}`:cur.kind==='clear'?'clearing: the last rush vehicles leave their tunnels':head>=cur.t1-settings.rushWarnTime?'WARNING: horn, tunnel glow, RUSH pip':'LULL: no vehicles';
 x.fillStyle='#eee';x.font='bold 12px system-ui';x.fillText(`${settings.trafficMode==='random'?'Random waves':'Waves'} · ${label}`,8,13);
  x.font='11px system-ui';x.fillStyle='#aab';
  x.fillText(settings.trafficMode==='random'?`Every rush and overtime draws any enabled pattern evenly · clearing shown at ~${WP_CLEAR_EST}s`:`E easy · M medium · H hard · overtime draws hard · clearing shown at ~${WP_CLEAR_EST}s`,
  8,58);
 // The road: three lanes each way, inner lanes at the centre line.
 let RY=68,LP=19,s=Wd/WP_ROAD,laneY=(ap,idx)=>ap===0?RY+3*LP+4+idx*LP+LP/2:RY+(2-idx)*LP+LP/2;
 x.fillStyle=PAL.road;x.fillRect(L,RY,Wd,6*LP+4);x.strokeStyle=PAL.laneMark;x.lineWidth=1.5;x.setLineDash([10,9]);x.beginPath();for(let k of [1,2])for(let yy of [RY+k*LP,RY+3*LP+4+k*LP]){x.moveTo(L,yy);x.lineTo(L+Wd,yy)}x.stroke();x.setLineDash([]);x.fillStyle='#ffd23f';x.fillRect(L,RY+3*LP+1,Wd,2);
 let pats=settings.wavePatterns,key=JSON.stringify([pats,settings.taxiSpeed,settings.truckSpeed,settings.sportSpeed,settings.waveCarGap,settings.patternBeat]);
 if(!wpCache||wpCache.key!==key){let plans=pats.map((p,i)=>wpPlan(p,i*13+5)),tt=0,slots=[];pats.forEach((p,i)=>{if(!p.on||!plans[i].rel.length)return;
  let slow=Math.min(...plans[i].rel.map(r=>typeSpeed(r.type))),d=plans[i].end+(WP_ROAD+TRUCK_LENGTH)/slow+.4;slots.push({i,t0:tt,d});tt+=d});wpCache={key,plans,
  slots,total:tt}}
 let shown=-1;if(wpCache.total>0){let tt=now%wpCache.total,sl=wpCache.slots.find(q=>tt>=q.t0&&tt<q.t0+q.d);if(sl){shown=sl.i;let lt=tt-sl.t0;
  for(let r of wpCache.plans[sl.i].rel){let prog=(lt-r.at)*typeSpeed(r.type),len=VEHICLES[r.type].length;if(prog<0||prog-len>WP_ROAD)continue;let off=(prog-len/2)*s,east=r.approach===0;drawVehicle(x,{x:east?L+off:L+Wd-off,y:laneY(r.approach,r.idx),angle:east?0:Math.PI,type:r.type},s)}}}
 x.fillStyle='#0b0d10';x.fillRect(L,RY+3*LP+3,30,3*LP+1);x.fillRect(L+Wd-30,RY,30,3*LP+1);
 x.fillStyle='#eee';x.font='bold 12px system-ui';x.fillText(shown<0?'No pattern enabled: rushes stay empty':`On the road: ${pats[shown].name} (${TIER_NAMES[pats[shown].tier]})`,8,RY+6*LP+22);
 x.font='11px system-ui';pats.forEach((p,i)=>{let col=i%2,row=Math.floor(i/2),yy=RY+6*LP+42+row*15;if(yy>306)return;
  x.fillStyle=i===shown?'#ffd23f':p.on?'#ccd':'#5d636c';
  x.fillText(`${p.on?'■':'□'} ${p.name} · ${TIER_NAMES[p.tier][0]} · ${p.cars.length} veh · ${wpCache.plans[i].end.toFixed(1)}s`,8+col*246,yy)})}
 // Only the open category's previews are drawn each frame; the rest catch up when their tab opens.
 const PREVIEW_DRAWS=[['indicatorPreview',drawIndicatorPreview],['guardCuePreview',drawGuardCuePreview],['hallPreview',drawHallPreview],['boundsPreview',
  drawBoundsPreview],['oobPreview',drawOobPreview],['strikePreview',drawStrikePreview],['grapplePreview',drawGrapplePreview],['damagePreview',
  drawDamagePreview],['carDamagePreview',drawCarDamagePreview],['avatarPreview',drawAvatarPreview],['comicPreview',drawComicPreview],['pushPreview',
  drawPushPreview],['chargePosePreview',drawChargePosePreview],['chargePreview',drawChargePreview],['chargeTimeline',drawChargeTimeline],['blockPreview',
  drawBlockPreview],['shieldCarPreview',drawShieldCarPreview],['tapHoldPreview',drawTapHoldPreview],['phaseMeterPreview',drawPhaseMeterPreview],
  ['phaseCrossPreview',drawPhaseCrossPreview],['deathPreview',drawDeathPreview],['slapPreview',drawSlapPreview],['cameraPreview',drawCameraPreview],
  ['outlinePreview',drawOutlinePreview]];
 function pvOn(id){return!!document.getElementById(id)?.closest(EXP.settingsRework?'.cat.active,#sxPv':'.cat.active')}
 function drawPreviews(){for(let [id,f] of PREVIEW_DRAWS)if(pvOn(id))f();let c=$('#movePreview'),x=c.getContext('2d');
  if(terrainActive('ice')&&pvOn('movePreview')){x.clearRect(0,0,c.width,c.height);x.fillStyle='#171a1f';x.fillRect(0,0,c.width,c.height);x.fillStyle='#367b91';
  x.fillRect(250,0,250,84);x.fillStyle='#65717b';for(let i=0;i<500;i+=25)x.fillRect(i,40,15,3);let ice=Math.min(195,
  settings.moveSpeed/(settings.iceFriction*1.6)),turn=Math.min(34,settings.moveSpeed/settings.acceleration*90);x.strokeStyle='#f5d06f';x.lineWidth=5;
  x.beginPath();x.moveTo(22,25);x.lineTo(112,25);x.moveTo(112,25);x.lineTo(112,52);x.stroke();x.beginPath();x.moveTo(272,25);x.bezierCurveTo(272+ice*.45,25,
  272+ice-turn,74,272+ice,74);x.stroke();x.fillStyle='#eee';x.font='12px sans-serif';x.fillText('normal: instant turn / stop',12,75);
  x.fillText('slip: wide turn / long stop',260,75)}
 if(pvOn('forcePreview')){c=$('#forcePreview');x=c.getContext('2d');x.clearRect(0,0,c.width,c.height);x.fillStyle='#13161a';x.fillRect(0,0,500,84);
  let lungeRead=Math.min(100,settings.pushLungeDistance*1.5),stop=Math.min(settings.knockbackStopSpeed,settings.pushForce-.001),pushDistance=Math.max(0,
  (settings.pushForce-stop)/KNOCKBACK_FRICTION),pushRead=Math.min(105,pushDistance);x.strokeStyle='#ff8b55';x.lineWidth=5;x.beginPath();x.moveTo(185,24);
  x.lineTo(185+lungeRead,24);x.stroke();x.strokeStyle='#f6c85f';x.beginPath();x.moveTo(185,53);x.lineTo(185+pushRead,53);x.stroke();x.fillStyle='#eee';
  x.font='12px sans-serif';x.fillText(`lunge ${settings.pushLungeDistance}u/${settings.pushLungeDuration}s · push ${Math.round(pushDistance)}u`,170,76)}
 // Three preview lanes, each a repeating 30-vehicle cycle: an avenue lane with trucks, a sport lane, and an avenue lane
 // running the other way. Below the road, a legend names each vehicle colour.
 if(pvOn('wavePreview'))drawWavePreview();c=$('#trafficPreview');c.hidden=wavesOn();if(!wavesOn()&&pvOn('trafficPreview')){x=c.getContext('2d');x.clearRect(0,0,
  c.width,c.height);x.fillStyle='#171a1f';x.fillRect(0,0,500,190);x.fillStyle=PAL.road;x.fillRect(0,6,500,66);x.strokeStyle=PAL.laneMark;x.lineWidth=2;
  x.setLineDash([12,10]);x.beginPath();for(let y of [28,50]){x.moveTo(0,y);x.lineTo(500,y)}x.stroke();x.setLineDash([]);let now=performance.now()*.001,
  scale=38/CAR_LENGTH;
 PREVIEW_LANES.forEach((lane,row)=>{let times=[],cycle=0,soonest=Infinity,soonType=null,y=17+row*22,left=row===2,type=rollVehicle(lane,previewRand(row*97+1));
  for(let i=0;i<30;i++){let next=rollVehicle(lane,previewRand(row*97+i*3+4));times.push({t:cycle,type});cycle+=nextCarInterval(lane,type,next,
  previewRand(row*97+i*3+5));type=next}for(let k of times){let v=speedIn(lane,k.type)*.55,emerge=60/v,e=(((now-k.t)%cycle)+cycle)%cycle,front=e*v,
  l=VEHICLES[k.type].length*scale,wait=e<emerge?emerge-e:emerge-e+cycle;if(wait<soonest){soonest=wait;soonType=k.type}if(front-l>540)continue;let cx=front-l/2;
  drawVehicle(x,{x:left?500-cx:cx,y,angle:left?Math.PI:0,type:k.type},scale)}
  // Tunnel mouths hide each lane's first 60px; the lane beyond glows in the coming vehicle's colour carTelegraphLead before it emerges.
  if(soonest<=settings.carTelegraphLead)drawLaneTelegraph(x,{x:left?440:60,y,angle:left?Math.PI:0},1-soonest/settings.carTelegraphLead,.3,soonType)});x.fillStyle='#171a1f';x.fillRect(0,6,60,44);x.fillRect(440,50,60,22);
 [['car','Taxi · baseline',8],['truck','Truck · 2× long',150],['sport','Sport · fastest',352]].forEach(([type,label,lx])=>{let l=VEHICLES[type].length*scale;
  x.fillStyle=PAL.road;x.fillRect(lx,80,l+12,20);drawVehicle(x,{x:lx+6+l/2,y:90,angle:0,type},scale);x.fillStyle='#ddd';x.font='bold 12px sans-serif';
  x.fillText(label,lx+l+20,94)});
 x.fillStyle='#eee';x.font='12px sans-serif';
 let avenue=PREVIEW_LANES[0],sport=PREVIEW_LANES[1],line=(label,lane,extra)=>`${label}: every ${laneBaseInterval(lane).toFixed(2)}s ±${settings.carSpawnJitter.toFixed(2)}s at ${Math.round(laneSpeed(lane))}u/s${extra}`;
 x.fillText(line('Outer and middle lanes',avenue,
  classicTraffic()?` · ${settings.truckChance}% trucks, either lane`:` · ${settings.truckChance}% trucks in the outer lane at ${settings.truckSpeed}u/s`),8,
  124);x.fillText(line('Sport lanes (inner)',sport,' · sport cars only'),8,142);
  x.fillText(`${classicTraffic()?'Classic (I39)':'Steady'} · each way: 2 avenue lanes and 1 sport lane`,8,160);
  x.fillText(`Every lane: tunnel exit warning ${settings.carTelegraphLead.toFixed(1)}s, glowing in the coming vehicle's colour`,8,178)}
  cancelAnimationFrame(previewRaf);previewRaf=requestAnimationFrame(()=>{$('#settings').classList.contains('active')&&drawPreviews()})}
// Bounds previews. The map: the arena minimap with the out-of-bounds line, and the numbers that follow from it.
function drawBoundsPreview(){let c=$('#boundsPreview');if(!c)return;let x=c.getContext('2d'),d=settings.oobDepth,u=buildingUnit();
 x.clearRect(0,0,500,200);x.fillStyle='#171a1f';x.fillRect(0,0,500,200);x.save();miniMapFrame(x);drawMiniMap(x);x.restore();
 x.font='bold 13px system-ui';x.fillStyle='#eee';x.fillText(settings.sideEdges?`Soft ends · dashed line ${d}u in`:`Wall ends · kerb wall ${d}u in`,186,30);x.font='12px system-ui';x.fillStyle='#8d99a7';
 [`Play width ${W-2*d}u of ${W}u · crossing ≈ ${((W-2*d)/settings.moveSpeed).toFixed(1)}s`,
  settings.sideEdges?`Past the line: dead after ${settings.oobKillTime}s unless back in`:'No out-of-bounds timer: the kerb stops everyone',
  `Apron ${d}u${settings.sideEdges?` + ${TUNNEL_EXT}u to the tunnel mouth`:''} ≈ ${((d+sideReach())/(2*PLAYER_R*PLAYER_VISUAL_SCALE)).toFixed(1)} frogs wide`,
  `Buildings: door ${Math.round(u)}u (frog ${Math.round(2*PLAYER_R*PLAYER_VISUAL_SCALE)}u) · storey ${Math.round(FACADE_U*u)}u`].forEach((t,i)=>x.fillText(t,
  186,54+i*20))}
// The timer: a frog walks past the line, blinks faster and faster with the count over its head, and either dies at
// zero (odd loops) or steps back in with under a second left (even loops: a close call). Uses the live settings.
function drawOobPreview(){let c=$('#oobPreview');if(!c)return;let x=c.getContext('2d'),T=settings.oobKillTime,walk=1.2,loop=walk+T+1.4,now=performance.now()*.001,n=Math.floor(now/loop),t=now%loop,die=n%2===0,lineX=250,sc=.9;
 x.clearRect(0,0,500,150);x.fillStyle='#171a1f';x.fillRect(0,0,500,150);x.fillStyle=PAL.land;x.fillRect(0,10,lineX,110);x.fillStyle=PAL.land;x.fillRect(lineX,10,250,110);x.fillStyle=APRON_DIM;x.fillRect(lineX,10,250,110);
 x.save();x.lineCap='round';x.setLineDash([16,12]);for(let [lw,col] of [[8,'rgba(42,30,51,.45)'],[4,'#fff']]){x.lineWidth=lw;x.strokeStyle=col;x.beginPath();x.moveTo(lineX,16);x.lineTo(lineX,114);x.stroke()}x.restore();
 if(!settings.sideEdges){x.fillStyle='#eee';x.font='13px system-ui';x.fillText('Wall mode: no timer (the kerb stops players on the line)',60,140);return}
 let out=t>walk,ot=out?Math.min(t-walk,die?T:Math.max(0,T-.6)):0,back=!die&&t>walk+T-.6,px=back?Math.max(200,lineX+70-(t-(walk+T-.6))*260):Math.min(lineX+70,150+t/walk*170),alive=!(die&&ot>=T);
 let p=pvFrog(2,px/sc,70/sc);p.fx=back?-1:1;p.fy=0;if(out&&!back&&alive){p.oobT=ot;let u=clamp(ot/T,0,1);p.oobPhase=OOB_BLINK_MIN*ot+(OOB_BLINK_MAX-OOB_BLINK_MIN)*ot*u*u/3}
 x.save();x.scale(sc,sc);if(alive){drawPlayer(p,x);drawOobCue(x,p)}x.restore();
 x.font='900 22px system-ui';x.textAlign='center';x.lineWidth=5;x.strokeStyle=PAL.ink;let word=!alive?'KA-POOF!':back&&t<walk+T+.6?'PHEW!':'';if(word){x.strokeText(word,lineX+(alive?-60:70),50);x.fillStyle='#ffd23f';x.fillText(word,lineX+(alive?-60:70),50)}x.textAlign='left';
 x.fillStyle='#ddd';x.font='12px system-ui';x.fillText(`Blink ${OOB_BLINK_MIN}→${OOB_BLINK_MAX} Hz over ${T}s · back in with <${CLOSE_CALL_TIME}s left counts as a close call`,8,140)}
// Spawn points sit two in each plaza, SPAWN_ALONG either side of the arena's centre line and SPAWN_KERB out from the
// avenue's kerb. Their radius follows the frog, so they keep their on-screen size. Protection lasts until the centre
// leaves the circle.
const SPAWN_ALONG=250,SPAWN_KERB=100;let SPAWN_R=2*PLAYER_R*PLAYER_VISUAL_SCALE;
// The top-left spawn is authored; the others are its mirrors, clockwise: top-left, top-right, bottom-right, bottom-left.
// Opposite indices (0 and 2, 1 and 3) sit diagonally across the avenue.
const BASE_TRANSFORMS=[(x,y)=>({x,y}),(x,y)=>({x:W-x,y}),(x,y)=>({x:W-x,y:H-y}),(x,y)=>({x,y:H-y})];
const spawns=[];
