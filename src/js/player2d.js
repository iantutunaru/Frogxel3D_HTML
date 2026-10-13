// One bust filling a W×H box. o: {sp, color, mode: idle|blink|win|ko|sil, breath (−1…1)}. Win raises the arms (the
// penguin spreads its flippers) with happy eyes; idle and win breathe.
function drawBust(x,W,H,o){if(is3D()&&UG)return drawBust3D(x,W,H,o);let r=H/PORTRAIT_SPAN,sil=o.mode==='sil',pl=portraitPal(o.color,sil),arm=AV_ARM[o.sp],ex=portraitDetail(o.sp),
  pose=o.mode==='win'?'knock':'idle',eyes=o.mode==='blink'?'closed':o.mode==='win'?'happy':o.mode==='ko'?'ko':'open',
  pos=o.sp==='penguin'&&o.mode==='win'?[[-.66,-1.18,1],[.66,-1.18,1]]:AV_ARMS.front[pose],behind=[],front=[],sy=1+(o.breath||0)*.025;
 pos.forEach(([px,py,f])=>{let e=avE(px,py,arm.rx,arm.ry,arm.c);if(arm.flipper)e.a=Math.atan2(-(px-Math.sign(px)*.35),py+1.25);(f?front:behind).push(e)});
 x.save();x.translate(W/2,-(PORTRAIT_TOP[o.sp]-.14)*r);x.scale(2-sy,sy);
 for(const l of [behind,[...ex.under,...avBuild(o.sp,'front')],ex.over])portraitLayer(x,l,pl,r,eyes,o.look);if(o.dmg)drawInjuries(x,o.sp,'front',o.dmg,r,o.t||0);portraitLayer(x,front,pl,r,eyes);x.restore()}
// Street-sign frame (lobby cards, HUD cards and the win card): a plate in the player's dark tint with diagonal stripes, a white
// inner border, a colour bar and two bolts. The bust's head breaks out over the top; below that it stays inside.
function drawSignFrame(x,W,H,o){let sil=o.mode==='sil',c=sil?PORTRAIT_SIL_FRAME:o.color,dark=sil?'#141a21':mixHex(o.color,PAL.ink,.5),
  x0=W*.07,y0=H*.3,w=W*.86,h=H*.66,rr=W*.08,b=W*.035,plate=()=>{x.beginPath();x.roundRect(x0,y0,w,h,rr)},
  border=()=>{x.lineWidth=W*.022;x.strokeStyle=PAL.ink;plate();x.stroke();x.lineWidth=W*.016;x.strokeStyle=sil?PORTRAIT_SIL_FRAME:'rgba(255,255,255,.9)';x.beginPath();x.roundRect(x0+b,y0+b,w-2*b,h-2*b,rr*.6);x.stroke()};
 x.fillStyle='rgba(0,0,0,.35)';x.beginPath();x.roundRect(x0,y0+W*.03,w,h,rr);x.fill();
 plate();x.fillStyle=dark;x.fill();x.save();plate();x.clip();x.strokeStyle='rgba(255,255,255,.06)';x.lineWidth=W*.04;for(let i=-H;i<W+H;i+=W*.11){x.beginPath();x.moveTo(i,y0);x.lineTo(i+h,y0+h);x.stroke()}x.restore();
 border();
 x.save();x.beginPath();x.rect(x0+b,y0+b,w-2*b,h-2*b);x.rect(0,0,W,y0+b);x.clip();x.translate(W*.09,H*.95-H*.82);x.scale(.82,.82);drawBust(x,W,H,o);x.restore();
 x.save();x.beginPath();x.rect(0,y0+h*.42,W,H);x.clip();border();x.restore();
 x.fillStyle=c;x.fillRect(x0+b*1.6,y0+h-b*1.6-H*.035,w-b*3.2,H*.035);
 for(const bx of [x0+b*1.7,x0+w-b*1.7]){x.beginPath();x.arc(bx,y0+h-b*1.7-H*.07,W*.025,0,TAU);x.fillStyle='#cfd6dd';x.fill();x.lineWidth=W*.01;x.strokeStyle=PAL.ink;x.stroke()}}
// Portrait elements are <canvas class="portrait" data-slot data-sp data-mode data-frame>: mode idle (breathe + blink),
// win (breathe), ko or sil (still); frame sign or none. The backing store follows the element's size × devicePixelRatio.
// One loop redraws an element only when its size, frame or breath step changes.
const PORTRAIT_BREATH_STEPS=24;let portraitRaf=0;
function portraitHTML(slot,mode,sp=AV_SPECIES[slot],frame='none'){return `<canvas class="portrait" data-slot="${slot}" data-sp="${sp}" data-mode="${mode}" data-frame="${frame}"></canvas>`}
function drawPortrait(cv,now){let slot=+cv.dataset.slot,mode=cv.dataset.mode,sp=cv.dataset.sp,frame=cv.dataset.frame,t=now*.001+slot*.83,
  dpr=renderDpr(),w=Math.round(cv.clientWidth*dpr),h=Math.round(cv.clientHeight*dpr);if(!w||!h)return;
 let dmg=mode==='idle'?+(cv.dataset.dmg||0):0,shown=mode==='idle'&&t%3.6<.14?'blink':mode,breathes=mode==='idle'||mode==='win',step=breathes?Math.round((t*2.4/TAU%1)*PORTRAIT_BREATH_STEPS):0,sweat=dmg>=3?Math.floor(t*8):0,look=portraitLook(cv),key=[w,h,sp,frame,shown,step,dmg,sweat,look,is3D()].join();
 if(cv._k===key)return;cv._k=key;if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
 let x=cv.getContext('2d'),o={sp,color:dmg>=2?hexMix(colors[slot],'#0f1318',.18):colors[slot],mode:shown,dmg,t,look,breath:breathes?Math.sin(step/PORTRAIT_BREATH_STEPS*TAU):0};x.clearRect(0,0,w,h);
 if(frame==='sign')drawSignFrame(x,w,h,o);else drawBust(x,w,h,o)}
// Character select portraits look toward the mouse (lookTarget), easing there and back; elsewhere they look ahead.
function portraitLook(cv){if(!cv.closest('#join'))return null;let tgt=lookTarget(),cur=cv._lk||[0,0],want=[0,0];if(tgt){let b=cv.getBoundingClientRect(),dx=tgt.x-(b.left+b.width/2),dy=tgt.y-(b.top+b.height*.42),d=Math.hypot(dx,dy)||1,k=Math.min(1,d/160);want=[dx/d*k,dy/d*k]}
 cur=[cur[0]+(want[0]-cur[0])*.15,cur[1]+(want[1]-cur[1])*.15];cv._lk=cur;return cur.map(v=>Math.round(v*10)/10)}
const portraitEls=document.getElementsByClassName('portrait');
function drawPortraits(now=performance.now()){for(const cv of portraitEls)drawPortrait(cv,now)}
function startPortraits(){cancelAnimationFrame(portraitRaf);portraitRaf=requestAnimationFrame(frameTick)}
// The body's middle, where bubbles centre: the avatar spans from AV_TOP to just below the feet.
function avMid(r){return(AV_FOOT+AV_TOP/2)*r}
// Three views: front (facing down the screen), back, and side (flipped for left). The side sector holds AV_HYST past its
// 45° edge before switching, so a diagonal never flickers between views.
function avView(p){let h=Math.abs(p.fx)/(len(p.fx,p.fy)||1),side=p.avView==='side'?h>Math.cos(AV_SWITCH+AV_HYST):h>Math.cos(AV_SWITCH-AV_HYST);
 if(Math.abs(p.fx)>.2)p.avFlip=p.fx<0?-1:1;return p.avView=side?'side':p.fy>0?'front':'back'}
function avPose(p){if(p.poseOverride)return p.poseOverride;if(p.heldBy)return 'held';if(p.stunT>0)return 'stun';if(isKnockedBack(p))return 'knock';if(p.flinchT>0)return 'flinch';if(p.holding)return 'hold';if(p.throwFxT>0)return 'throw';
 if(p.atk){let a=p.atk,st=attackStage(a);if(a.kind==='grab')return 'reach';if(a.kind==='heavy')return st==='startup'?'windup':'swing';let c=strikeCfg('light');return a.t>c.startup+c.active+.08?'idle':'jab'}
 if(p.pushLunge||p.pushFlash>0)return 'push';if(p.block?.blocking)return 'block';if(p.chargeT!=null&&settings.pushChargeEnabled)return 'charge';return len(p.vx||0,p.vy||0)>20?'walk':'idle'}
// Avatar player: ground shadow, a hitbox ring in the player's colour and the orange knockback ring on the ground; the
// avatar; then the facing notch (with the charge fill) and push flash on top so facing up never hides them; then the
// bubbles centred on the body and the stun stars over the head. Every effect keeps the circles' colours and timings.
// A phaser is a ghost as with the circles: a faint avatar (flickering in the last phaseWarnTime of meter) over a dashed
// hitbox ring in the player's colour, with the phase meter arc around the ring.
function drawPlayerAvatar(p,x=ctx){if(!p.alive)return;let sq=p.landT>0?landSquash(p.landT/LAND_TIME):0,r=p.r*ZOOM,t=performance.now()*.001,view=avView(p),pose=avPose(p),face=Math.atan2(p.fy,p.fx),mid=avMid(r),kn=norm(p.kx||0,p.ky||0),ph=p.phaseState,ghost=!!ph?.on,alpha=ghostAlpha(ph);
 x.save();x.translate(p.x,p.y);x.scale(1/ZOOM,1/ZOOM);x.scale(PLAYER_VISUAL_SCALE*(1+.35*sq),PLAYER_VISUAL_SCALE*(1-.3*sq));
 x.globalAlpha=alpha;x.fillStyle=PAL.shadow;x.beginPath();x.ellipse(2,AV_FOOT*r+2,r*.8,r*.32,0,0,TAU);x.fill();x.globalAlpha=1;
 if(ghost){x.setLineDash([6,5]);x.lineWidth=5.5;x.strokeStyle=PAL.ink;x.beginPath();x.arc(0,0,r,0,TAU);x.stroke();x.lineWidth=3;x.strokeStyle=p.color;x.stroke();x.setLineDash([])}else{x.lineWidth=5;x.strokeStyle='rgba(15,19,24,.35)';x.beginPath();x.arc(0,0,r,0,TAU);x.stroke();x.lineWidth=2.5;x.strokeStyle=p.color;x.stroke()}
 if(isKnockedBack(p)){x.strokeStyle='#ff9d7a';x.lineWidth=2.5;x.setLineDash([5,5]);x.beginPath();x.arc(0,0,r+12,0,TAU);x.stroke();x.setLineDash([])}
 if(p.protected&&!settings.fxProtectBubble){x.strokeStyle='rgba(255,255,255,.8)';x.lineWidth=2;x.setLineDash([5,4]);x.beginPath();x.arc(0,0,r+9,0,TAU);x.stroke();x.setLineDash([])}
 if(pose==='charge')drawChargeDust(x,p,r,t,false);
 x.save();x.globalAlpha=alpha;x.translate(0,AV_FOOT*r);avDraw(x,{sp:avSpecies(p),color:avatarColor(p),crown:isCrowned(p),dmg:dmgTier(p),hurt:hurtK(p),face:p.horrorT>0?'horror':p.annoyT>0?'annoyed':pose==='charge'?'strain':null,charge:chargePoseK(p),spin:p.spinFx>0?(1-p.spinFx/SPIN_FX)*TAU*(p.avFlip||1):0,view,flip:p.avFlip||1,pose,t,r,walk:clamp(len(p.vx||0,p.vy||0)/settings.moveSpeed,0,1),phase:t*14+p.id*1.7,full:p.chargeT!=null&&chargeStrength(p.chargeT)>=.999,tilt:(pose==='knock'?-kn.x*.3:0)+(p.carGraceT>0?Math.sin(t*28)*.22*p.carGraceT/Math.max(.01,settings.carHitGrace):0),seed:p.id*1.3});x.restore();
 x.save();x.rotate(face);if(!critterHud()){x.globalAlpha=alpha;x.fillStyle='#fff';x.strokeStyle=PAL.ink;x.lineWidth=2;x.lineJoin='round';x.beginPath();x.moveTo(r+8,0);x.lineTo(r-4,-8);x.lineTo(r-4,8);x.closePath();x.fill();x.stroke();x.globalAlpha=1;if(p.chargeT!=null&&settings.pushChargeEnabled)drawChargeArrow(x,r,chargeStrength(p.chargeT))}if(p.pushFlash>0){x.strokeStyle='#fff5b8';x.lineWidth=7;x.beginPath();x.arc(26,0,19,-1.1,1.1);x.stroke()}x.restore();
 if(critterHud()){if(!guardCue14())drawGuardArc(x,r,p)}else drawPhaseArc(x,r,ph);drawDefenceCues(x,r,p);drawCombatCues(x,r,p);drawHealthBar(x,p,AV_FOOT*r+9,r*1.7);
 x.translate(0,mid);
 if(p.immuneFlash>0){x.strokeStyle=`rgba(255,255,255,${Math.min(1,p.immuneFlash/.15)})`;x.lineWidth=6;x.beginPath();x.arc(0,0,r*1.25+15,0,TAU);x.stroke()}
 if(p.protected&&settings.fxProtectBubble)drawProtectBubble(x,{color:p.color,r:r*1.25});
 if(p.carGraceT>0&&Math.floor(t*12)%2===0)drawProtectBubble(x,{color:p.color,r:r*1.25});
 if(p.block.blocking)drawBlockBubble(x,r,p.block.stamina,Math.max(p.blockHitFx/BLOCK_HIT_FX,(p.parryFx||0)/PARRY_FX),inParryWindow(p.block)||p.parryFx>0);if(p.blockBreakFx>0)drawBlockShards(x,r,p.blockBreakFx/BLOCK_BREAK_FX);
 if(p.stunT>0){x.translate(0,(AV_TOP+AV_FOOT)*r-mid+r+4);drawStun(x,r)}x.restore()}
// X38.07 charge wind-up: dust kicked up behind the planted feet (opposite the facing), and steam puffs rising over
// the head once the charge is full. Drawn in the player's scaled frame.
function drawChargeDust(x,p,r,t){let full=p.chargeT!=null&&chargeStrength(p.chargeT)>=.999;x.save();
 for(let i=0;i<3;i++){let u=(t*2.2+i/3)%1,d=r*(.55+u*.9);x.globalAlpha=(1-u)*.8;x.fillStyle='#efe2c4';x.strokeStyle='rgba(120,95,60,.35)';x.lineWidth=1.5;x.beginPath();x.arc(-p.fx*d+(i-1)*r*.18,AV_FOOT*r-p.fy*d*.5-u*r*.25,r*(.1+.14*u),0,TAU);x.fill();x.stroke()}
 if(full)for(let i=0;i<2;i++){let u=(t*1.6+i/2)%1;x.globalAlpha=(1-u)*.85;x.fillStyle='#ffffff';x.beginPath();x.arc((i?.35:-.3)*r+Math.sin(t*6+i)*r*.08,(AV_TOP+AV_FOOT-.1-u*.7)*r,r*(.12+.12*u),0,TAU);x.fill()}
 x.restore()}
// Cues around the hitbox, drawn by both player styles: the charge ring (fxChargeRing) fills with hold time in the
// charger's colour; a Block player's parry-ready notch (a gold diamond just past the facing arrow's tip; X39.10 pass 2: both under the X39.09 cards only) or, while broken, a grey arc refilling to
// the end of the lockout (fxParryReady); a grey rim flash on a missed tap (fxParryWhiff); a grey meter ring on a refused
// phase press; and the threat ring with "!" in the oncoming vehicle's telegraph colour (fxCarThreat).
function drawParryNotch(x,R,a){x.save();x.rotate(a);x.translate(R,0);x.rotate(Math.PI/4);x.fillStyle=PARRY_GOLD;x.strokeStyle=PAL.ink;x.lineWidth=2;x.fillRect(-4.5,-4.5,9,9);x.strokeRect(-4.5,-4.5,9,9);x.restore()}
function drawDefenceCues(x,r,p){let b=p.block;x.save();x.lineCap='round';
 if(settings.fxChargeRing&&settings.pushChargeEnabled&&p.chargeT!=null){let u=clamp(p.chargeT/settings.pushChargeTime,0,1),R=r+13,full=u>=1,flash=full&&Math.sin(performance.now()*.03)>0;x.lineWidth=7;x.strokeStyle='rgba(15,19,24,.45)';x.beginPath();x.arc(0,0,R,0,TAU);x.stroke();x.lineWidth=full?5:4;x.strokeStyle=flash?'#fff':p.color;x.beginPath();x.arc(0,0,R,-Math.PI/2,-Math.PI/2+u*TAU);x.stroke()}
 if(b&&p.ability==='block'&&settings.fxParryReady){let R=r+7;if(b.lock>0||guardCooling(b)){if(!critterHud()){let u=guardCooling(b)?1-clamp(b.cool/Math.max(.01,settings.guardCooldown),0,1):1-clamp(b.lock/Math.max(.01,settings.guardBreakTime),0,1);x.lineWidth=5;x.strokeStyle='rgba(21,23,26,.35)';x.beginPath();x.arc(0,0,R,0,TAU);x.stroke();if(u>.001){x.lineWidth=3;x.strokeStyle=PHASE_GREY;x.beginPath();x.arc(0,0,R,-Math.PI/2,-Math.PI/2+u*TAU);x.stroke()}}}else if(parryReady(b)&&!critterHud())drawParryNotch(x,r+17,Math.atan2(p.fy,p.fx))}
 if(settings.fxParryWhiff&&p.whiffFx>0){let k=p.whiffFx/WHIFF_FX;x.globalAlpha=k;x.lineWidth=4;x.strokeStyle=PHASE_GREY;x.beginPath();x.arc(0,0,r*settings.blockBubbleRadius*(1+.15*(1-k)),0,TAU);x.stroke();x.globalAlpha=1}
 if(p.phaseDenyFx>0&&!guardCue14()){x.globalAlpha=p.phaseDenyFx/DENY_FX;x.lineWidth=6;x.strokeStyle=PHASE_GREY;x.beginPath();x.arc(0,0,r+7,0,TAU);x.stroke();x.globalAlpha=1}
 if(settings.fxCarThreat&&p.threat){let k=clamp(1-p.threat.t/settings.carThreatLead,0,1),rgb=TELEGRAPH_RGB[p.threat.type]||TELEGRAPH_RGB.car,R=r+19+3*Math.sin(performance.now()*.02),bx=R*.72,by=-R*.72;x.lineWidth=7;x.strokeStyle='rgba(15,19,24,.5)';x.beginPath();x.arc(0,0,R,0,TAU);x.stroke();x.lineWidth=3+2*k;x.strokeStyle=`rgba(${rgb},${.45+.55*k})`;x.stroke();if(!floor3D){x.font='900 18px system-ui';x.textAlign='center';x.textBaseline='middle';x.lineWidth=4;x.strokeStyle=PAL.ink;x.strokeText('!',bx,by);x.fillStyle=`rgb(${rgb})`;x.fillText('!',bx,by)}}
 x.restore()}
function drawPlayer(p,x=ctx){drawPlayerAvatar(p,x)}
// X38.11 out-of-bounds cue, in the frog's pixel frame: a ring in the player's colour that blinks with the body
// (oobBlinkOn) and the seconds left, 3-2-1, over the head, growing as time runs out.
function drawOobCue(x,p){if(!p.alive||!(p.oobT>0))return;let r=p.r*ZOOM*PLAYER_VISUAL_SCALE,left=Math.max(0,settings.oobKillTime-p.oobT),u=clamp(p.oobT/settings.oobKillTime,0,1),on=oobBlinkOn(p),n=String(Math.max(1,Math.ceil(left)));
 x.save();frogFrame(x,p);x.lineWidth=14;x.strokeStyle='rgba(15,19,24,.45)';x.beginPath();x.arc(0,0,r*1.15+10,0,TAU);x.stroke();x.lineWidth=on?10:7;x.strokeStyle=on?'#fff':p.color;x.stroke();
 let fs=Math.round(OOB_DIGIT*(1+.5*u)),y=(AV_TOP+AV_FOOT)*r-fs*.5-8;x.font=`900 ${fs}px system-ui,sans-serif`;x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.lineWidth=fs*.16;x.strokeStyle=PAL.ink;x.strokeText(n,0,y);x.fillStyle=on?'#fff':p.color;x.fillText(n,0,y);x.restore()}
// Combat cues around the hitbox, drawn by both player styles in the player's scaled frame (r is the drawn body radius;
// W turns world units into this frame). Heavy wind-up: the swing's wedge outlined in the player's colour and an orange
// ring closing onto the body, flashing white at the end. Active swing: a white arc trail (wider and orange-edged for a
// heavy) that fades through recovery. Grab start-up: two hands reaching. A grabber carries a white ring of hold time
// left (X39.15 pass 1: not under Snap, where the throw arrow counts down); a held victim a ring in their colour that fills with each mash press, rimmed gold
// while a counter is open (Snap: only the gold rim, when snapCounter is on). A
// refused attack flashes the meter ring grey (tired); in the danger zone (lowHp) the hitbox pulses red, or under the
// X39.13 floor HP ring the ring itself does.
function drawCombatCues(x,r,p){let a=p.atk,face=Math.atan2(p.fy,p.fx),W=ZOOM/PLAYER_VISUAL_SCALE,t=performance.now()*.001;x.save();x.lineCap='round';
 if(a&&a.kind!=='grab'){let c=strikeCfg(a.kind),st=attackStage(a),R=(p.r*2+c.reach)*W,half=c.arc/2,heavy=a.kind==='heavy';x.rotate(face);
  if(st==='startup'&&heavy){let u=clamp(a.t/Math.max(.001,c.startup),0,1),r0=r*1.6;x.beginPath();x.arc(0,0,R,-half,half);x.arc(0,0,r0,half,-half,true);x.closePath();x.globalAlpha=.06+.14*u;x.fillStyle=p.color;x.fill();x.globalAlpha=.25+.45*u;x.setLineDash([6,8]);x.lineWidth=2.5;x.strokeStyle=PAL.ink;x.stroke();x.setLineDash([]);
   x.globalAlpha=.35+.65*u;x.lineWidth=4+4*u;x.strokeStyle=u>.8&&Math.sin(t*60)>0?'#fff':'#ffb347';x.beginPath();x.arc(0,0,r*(2.2-1.05*u),0,TAU);x.stroke()}
  else if(st!=='startup'){let u=st==='active'?0:clamp((a.t-c.startup-c.active)/Math.max(.001,c.recovery),0,1),fade=1-u;if(heavy&&st==='active'){x.globalAlpha=.2;x.fillStyle='#fff';x.beginPath();x.moveTo(0,0);x.arc(0,0,R,-half,half);x.closePath();x.fill()}
   x.globalAlpha=fade*(st==='active'?1:.55);x.lineWidth=(heavy?14:8)*fade+2;x.strokeStyle='#fff';x.beginPath();x.arc(0,0,R*.9,-half,half);x.stroke();x.lineWidth=heavy?5:3;x.strokeStyle=heavy?'#ffb347':p.color;x.beginPath();x.arc(0,0,R*.9,-half*.8,half*.8);x.stroke()}
  x.rotate(-face);x.globalAlpha=1}
 if(a&&a.kind==='grab'&&attackStage(a)!=='recovery'){let u=clamp(a.t/Math.max(.001,grabStartupTime()),0,1),R=r+(p.r+settings.grabReach*u)*W;x.rotate(face);x.fillStyle='#fff';x.strokeStyle=PAL.ink;x.lineWidth=2;for(let sd of [-1,1]){x.beginPath();x.arc(R,sd*r*.45,r*.22,0,TAU);x.fill();x.stroke()}x.rotate(-face)}
 if(p.holding&&!p.snapHold){let k=clamp(p.holdT/settings.grabHoldTime,0,1);x.lineWidth=5;x.strokeStyle='rgba(15,19,24,.4)';x.beginPath();x.arc(0,0,r+10,0,TAU);x.stroke();x.lineWidth=3;x.strokeStyle='#fff';x.beginPath();x.arc(0,0,r+10,-Math.PI/2,-Math.PI/2+k*TAU);x.stroke()}
 if(p.heldBy&&p.heldBy.snapHold){if(p.canCounter&&p.counterT>0){x.strokeStyle=PARRY_GOLD;x.lineWidth=4;x.beginPath();x.arc(0,0,r+24,0,TAU);x.stroke()}}
 else if(p.heldBy){let k=clamp((p.mash||0)/settings.grabBreakPresses,0,1),R=r+14;x.lineWidth=8;x.strokeStyle='rgba(15,19,24,.55)';x.beginPath();x.arc(0,0,R,0,TAU);x.stroke();x.lineWidth=5;x.strokeStyle=p.color;x.beginPath();x.arc(0,0,R,-Math.PI/2,-Math.PI/2+k*TAU);x.stroke();
  if(p.mashFx>0){x.globalAlpha=p.mashFx/MASH_FX;x.strokeStyle='#fff';x.lineWidth=3;x.beginPath();x.arc(0,0,R+6,0,TAU);x.stroke();x.globalAlpha=1}
  if(p.canCounter&&p.counterT>0){x.strokeStyle=PARRY_GOLD;x.lineWidth=4;x.beginPath();x.arc(0,0,R+10,0,TAU);x.stroke()}}
 if(p.tiredFx>0){x.globalAlpha=p.tiredFx/TIRED_FX;x.lineWidth=6;x.strokeStyle=PHASE_GREY;x.beginPath();x.arc(0,0,r+7,0,TAU);x.stroke();x.globalAlpha=1}
 if(hpRingOn())drawHpRing(x,r,p,t);else if(lowHp(p)){x.globalAlpha=.35+.35*Math.sin(t*8);x.lineWidth=4;x.strokeStyle='#ff3344';x.beginPath();x.arc(0,0,r+3,0,TAU);x.stroke();x.globalAlpha=1}
 x.restore()}
// X39.13 floor HP ring (hpCue Floor HP ring, On-critter HUD), only below full: outside the guard arc (r+7), at r+14,
// because the critter's body covers most of its floor disc from the camera. What's left is a slot-colour arc ending at
// the bottom (the side nearest the camera); the lost share opens clockwise from the bottom over a dark track, each hit's
// bite white at first (hpLag) and then shrinking away. In the danger zone it turns red and pulses.
function hpRingOn(){return critterHud()&&settings.hpCue==='ring'}
function drawHpRing(x,r,p,t){if(p.hp==null||!p.alive||p.hp>=settings.maxHealth-1e-6)return;let k=hpFrac(p),lag=clamp((p.hpLag??p.hp)/settings.maxHealth,k,1),R=r+14,top=Math.PI/2,a=top+(1-k)*TAU;
 x.save();x.lineCap='butt';x.lineWidth=8;x.strokeStyle='rgba(21,23,26,.5)';x.beginPath();x.arc(0,0,R,0,TAU);x.stroke();
 if(lag>k+1e-4){x.lineWidth=5.5;x.strokeStyle='#fff';x.beginPath();x.arc(0,0,R,top+(1-lag)*TAU,a);x.stroke()}
 if(k>0){let low=lowHp(p);x.lineWidth=5.5;if(low)x.globalAlpha*=.6+.4*Math.sin(t*8);x.strokeStyle=low?'#ff3344':p.color;x.beginPath();x.arc(0,0,R,a,top+TAU);x.stroke()}
 x.restore()}
function hpBarOn(){return critterHud()?settings.hpCue==='bar':settings.fxHealthBars}
// Health bar (fxHealthBars under the X39.09 cards, hpCue Health bar On-critter: hpBarOn), only below full: green, yellow
// below half, red in the danger zone (X39.13: below hpTier3), with a white chunk that trails each hit (hpLag).
function drawHealthBar(x,p,y,w){if(!hpBarOn()||p.hp==null||!p.alive||p.hp>=settings.maxHealth-1e-6)return;let k=clamp(p.hp/settings.maxHealth,0,1),lag=clamp((p.hpLag??p.hp)/settings.maxHealth,0,1),h=6;x.save();x.fillStyle='rgba(15,19,24,.8)';x.beginPath();x.roundRect(-w/2-2,y-2,w+4,h+4,4);x.fill();x.fillStyle='#fff';x.fillRect(-w/2,y,w*lag,h);x.fillStyle=lowHp(p)?'#ff3344':k<.5?'#ffc23d':'#5fe08a';x.fillRect(-w/2,y,w*k,h);x.restore()}
// A phaser's body opacity: faint, flickering fainter in the last phaseWarnTime of meter.
function ghostAlpha(ph){return ph?.on?(phaseWarning(ph)&&Math.floor(performance.now()/70)%2?.12:.45):1}
// A thin arc around the hitbox shows the phase meter whenever it is not full: white while phasing, faint while
// refilling, grey while Exhausted. A Block player's meter stays full, so it never shows.
// X39.10 (C8) guard arc, for Block and Phase alike (On-critter HUD): the meter round the hitbox, shown while it isn't
// full or is held, locked or cooling (indicatorVisibility always: all the time). White while held or refilling; grey,
// filling, through a break lockout or a Cooldown-mode cooldown; then a gold ring flashes out as the guard is ready.
const GUARD_READY_FX=.6;
function drawGuardArc(x,r,p){let g=guardState(p),phaser=p.ability==='phase',cool=guardCooling(g),lock=g.lock>0,m=cool?1-clamp(g.cool/Math.max(.01,settings.guardCooldown),0,1):lock?1-clamp(g.lock/Math.max(.01,settings.guardBreakTime),0,1):phaser?g.meter:g.stamina,held=phaser?g.on:g.blocking,fx=p.guardReadyFx||0,R=r+7;
 x.save();x.lineCap='round';
 if(settings.indicatorVisibility==='always'||held||cool||lock||m<.999){x.lineWidth=5;x.strokeStyle='rgba(21,23,26,.35)';x.beginPath();x.arc(0,0,R,0,TAU);x.stroke();if(m>.001){x.lineWidth=3;x.strokeStyle=lock||cool?PHASE_GREY:held||m>=.999?'#fff':'rgba(255,255,255,.7)';x.beginPath();x.arc(0,0,R,-Math.PI/2,-Math.PI/2+m*TAU);x.stroke()}}
 if(fx>0){let k=fx/GUARD_READY_FX;x.globalAlpha=k;x.lineWidth=2+3*k;x.strokeStyle=PARRY_GOLD;x.beginPath();x.arc(0,0,R+(1-k)*12,0,TAU);x.stroke();x.globalAlpha=1}
 x.restore()}
function drawPhaseArc(x,r,ph){if(!ph||!(ph.on||ph.meter<.999||ph.lock>0||guardCooling(ph)))return;let R=r+7,cool=guardCooling(ph),m=cool?1-clamp(ph.cool/Math.max(.01,settings.guardCooldown),0,1):ph.meter;x.save();x.lineCap='round';x.lineWidth=5;x.strokeStyle='rgba(21,23,26,.35)';x.beginPath();x.arc(0,0,R,0,TAU);x.stroke();if(m>.001){x.lineWidth=3;x.strokeStyle=ph.lock>0||cool?PHASE_GREY:ph.on?'#fff':'rgba(255,255,255,.65)';x.beginPath();x.arc(0,0,R,-Math.PI/2,-Math.PI/2+m*TAU);x.stroke()}x.restore()}
// Charge: gold grows inside the white nose arrow from its centre until it fills it; at full strength the arrow flashes
// between gold and white.
function drawChargeArrow(x,r,s){let m=settings.pushChargeMin,prog=m<1?clamp((s-m)/(1-m),0,1):1,k=.12+.88*prog,full=s>=.999;x.save();x.translate(r,0);x.scale(k,k);x.fillStyle=full&&Math.sin(performance.now()*.03)>0?'#fff':PARRY_GOLD;x.beginPath();x.moveTo(8,0);x.lineTo(-4,-8);x.lineTo(-4,8);x.closePath();x.fill();x.restore();if(full){x.strokeStyle=PAL.ink;x.lineWidth=2;x.beginPath();x.moveTo(r+8,0);x.lineTo(r-4,-8);x.lineTo(r-4,8);x.closePath();x.stroke()}}
// Lunge aim (debug, off by default): a dotted track in the frog's colour out to where the lunge would end and a ghost
// ring there, both growing with strength.
function drawChargeAim(p){if(!p.alive||p.chargeT==null||!(settings.fxLungeAim||settings.debugOverlay))return;let s=chargeStrength(p.chargeT),full=s>=.999,R=p.r*ZOOM*PLAYER_VISUAL_SCALE,D=settings.pushLungeDistance*s*ZOOM,a=Math.atan2(p.fy,p.fx),pulse=full?.5+.5*Math.sin(performance.now()*.025):0,hi=full?`rgba(255,255,255,${.75+.25*pulse})`:p.color;
 ctx.save();frogFrame(ctx,p);ctx.rotate(a);ctx.lineCap='round';
 ctx.setLineDash([2,12]);ctx.lineWidth=8;ctx.strokeStyle=PAL.ink;ctx.beginPath();ctx.moveTo(R+10,0);ctx.lineTo(R+D,0);ctx.stroke();ctx.lineWidth=5;ctx.strokeStyle=hi;ctx.stroke();ctx.setLineDash([]);
 ctx.globalAlpha=.55+.35*s;ctx.lineWidth=7;ctx.strokeStyle=PAL.ink;ctx.beginPath();ctx.arc(D,0,R,0,TAU);ctx.stroke();ctx.lineWidth=4;ctx.strokeStyle=hi;ctx.stroke();ctx.globalAlpha=1;
 ctx.restore()}
// Parry stun: three stars circling over the frog. The time left shows on the HUD card's STUNNED chip.
function drawStun(x,r){let t=performance.now()*.001;x.save();
 for(let i=0;i<3;i++){let a=t*5+i*TAU/3,sx=Math.cos(a)*r*.95,sy=-r-10+Math.sin(a)*r*.32,sz=Math.sin(a)>0?7:5;x.save();x.translate(sx,sy);x.rotate(t*4);x.fillStyle=PARRY_GOLD;x.strokeStyle=PAL.ink;x.lineWidth=1.8;x.lineJoin='round';x.beginPath();for(let j=0;j<10;j++){let rr=j%2?sz*.45:sz,aa=j*Math.PI/5-Math.PI/2;x.lineTo(Math.cos(aa)*rr,Math.sin(aa)*rr)}x.closePath();x.fill();x.stroke();x.restore()}x.restore()}
// X38.07 remains. Presentation only: no piece, drop or decal ever feeds back into the simulation. A scene keeps its
// remains (ragdolls, halves, severed parts, eyeballs, guts), its blood drops in flight and its floor decals (pools,
// splats, smears, footprints). Pieces live in world units on the ground plane (x, y) with a fake height z for arcs and
// bounces, spin a and friction; a ragdoll's limbs flop on damped springs (flop). Remains are desaturated with × eyes
// and no player ring. They last partLife, flicker for the last second and vanish in a smoke poof. Blood (Full gore only)
// is flat crimson: drops land as splats, sliding remains smear, resting stumps pool, and a player who walks through a
// pool leaves a few footprints. Caps: maxParts live pieces and DECAL_CAP decals, the oldest going first.
const GORE_GRAV=1500,DECAL_CAP=120,DROP_CAP=260,RM_CENTER=-1.05,REMAIN_TINT='#8c8784',PRINT_STEP=20,PRINT_COUNT=6;
// Death styles by cause (die → p.deathStyle): light, heavy, throw (KOs); car (taxi or sports car), truck, phase (a
// phase ending inside a vehicle).
const DEATH_STYLE_NAMES={part:'part KO',light:'light KO',heavy:'heavy KO',throw:'throw',car:'taxi',sport:'sports car',truck:'truck',phase:'phase',oob:'out of bounds'};
const RM_JOINT={head:[0,-1.05],armL:[-.42,-.85],armR:[.42,-.85],legL:[-.25,-.22],legR:[.25,-.22],tail:[.3,-.3]};
const RM_FLOPS=['head','armL','armR','legL','legR','tail'];
