// X39.10 (C8) Indicators previews. Four looping panels of critter cues: health (X39.13: a critter taking a hit a second,
// its body darkening and drooping, the injury tiers and the HP cue), the guard arc through a hold, a refill, a hold to breaking and its lockout or cooldown with the
// ready flash (in the guard mode's own times), the taunt-refreshed megaphone, and the Seal's ring owned and contested.
// The town hall panel (X39.10 pass 2): the long hall with its clock, the north billboards and (pass 9) the plaza trees
// in front where the score flags stood. Under the X39.09 cards: dimmed, the billboard columns bare and no clock.
function guardPvState(t){let D=Math.max(.1,settings.guardDuration),R=Math.max(.1,settings.guardRegenTime),C=guardCool(),CD=Math.max(.1,settings.guardCooldown),BT=Math.max(.1,settings.guardBreakTime),h=Math.min(1.4,D*.9),s1=1-h/D,
  segs=[{d:h,f:u=>({s:1-u*h/D,held:1})},C?{d:CD,f:u=>({s:0,cool:CD*(1-u)})}:{d:(1-s1)*R,f:u=>({s:s1+(1-s1)*u})},{d:.8,f:()=>({s:1}),flash:C},{d:D,f:u=>({s:1-u,held:1})},C?{d:CD,f:u=>({s:0,cool:CD*(1-u)})}:{d:BT,f:u=>({s:0,lock:BT*(1-u)})},C?{d:.9,f:()=>({s:1}),flash:1}:{d:R,f:u=>({s:u}),flash:1},{d:.7,f:()=>({s:1})}],total=segs.reduce((a,g)=>a+g.d,0);
 let u=t%total;for(let g of segs){if(u<g.d||g===segs.at(-1)){let st=g.f(clamp(u/g.d,0,1));st.fx=g.flash?Math.max(0,GUARD_READY_FX-u):0;return st}u-=g.d}}
// X39.14 Guard cues preview: two lanes looping a guard emptying into a lockout and back, at the current timings. Block:
// held and cracked, Broken (dazed under pale stars, a grey cracked icon), usable but cracked, Ready as the crack heals,
// then Full. Phase: phasing to dry, Exhausted (pale, sweat, wisps, a grey ghost filling), Ready, Full. A timeline under
// each marks the break, Ready and Full, with the playhead.
function guardCueTimeline(phaser){let C=guardCool(),BT=Math.max(.1,C?settings.guardCooldown:settings.guardBreakTime),R=Math.max(.1,settings.guardRegenTime),D=guardRegenDelay(),pre=phaser?1:1.1;
 if(phaser){let me=settings.phaseMinEnter,m=t=>C?(t<BT?0:1):clamp(Math.max(0,t-D)/R,0,1),ready=C?BT:Math.max(BT,D+me*R),full=C?BT:D+R;return{pre,BT,ready,full,end:full+1.4,m}}
 let cr=crackLine(),ready=C?BT:BT+cr*R,full=C?BT:BT+R;return{pre,BT,ready,full,end:full+1.4,m:t=>C?(t<BT?0:1):clamp((t-BT)/R,0,1)}}
function drawGuardCuePreview(){let c=$('#guardCuePreview');if(!c)return;let x=c.getContext('2d'),T=performance.now()*.001,on=guardCue14(),r=22;
 x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.clearRect(0,0,500,270);x.fillStyle='#13161a';x.fillRect(0,0,500,270);
 let star=(px,py,rr,fill)=>{x.beginPath();for(let j=0;j<10;j++){let q=j%2?rr*.45:rr,a=j*Math.PI/5-Math.PI/2;x.lineTo(px+Math.cos(a)*q,py+Math.sin(a)*q)}x.closePath();x.fillStyle=fill;x.fill();x.strokeStyle=PAL.ink;x.lineWidth=1.2;x.stroke()};
 for(let lane=0;lane<2;lane++){let phaser=lane===1,L=guardCueTimeline(phaser),tt=T%(L.pre+L.end)-L.pre,x0=lane*250,cx=x0+125,col=phaser?colors[1]:colors[3],sp=phaser?'cat':'penguin';
  let held=tt<0,m=held?(phaser?.25:.32)*(-tt/L.pre):L.m(tt),locked=!held&&tt<L.BT,cr=crackLine(),crack=!phaser&&m<cr-1e-9,grey=locked||phaser&&m<settings.phaseMinEnter-1e-9,
   rc=tt-L.ready,fc=tt-L.full,flash=rc>=0&&rc<GC_READY_FX?1-rc/GC_READY_FX:0,spark=settings.fxFullSparkle&&fc>=0&&fc<GC_FULL_FX?1-fc/GC_FULL_FX:0,
   iconA=fc<GC_FULL_FX-GC_FADE?1:fc<GC_FULL_FX?(GC_FULL_FX-fc)/GC_FADE:settings.indicatorVisibility==='always'?1:0,
   dazed=on&&!phaser&&locked&&settings.fxBrokenDazed,tired=on&&phaser&&locked&&settings.fxExhaustedLook,shake=on&&settings.fxReadyShake&&rc>=0&&rc<.4?Math.sin(rc*28)*(1-rc/.4)*.5:0,
   warn=phaser&&held&&-tt<settings.phaseWarnTime&&Math.floor(T*14)%2;
  x.fillStyle='#1b2027';x.fillRect(x0+4,6,242,258);if(!on)x.globalAlpha=.3;
  x.save();x.translate(cx,150);
  x.save();x.scale(1,.45);x.fillStyle=col+'70';x.beginPath();x.arc(0,0,r,0,TAU);x.fill();x.restore();
  x.save();x.scale(1+.35*shake,1-.3*shake);if(phaser&&held)x.globalAlpha*=warn?.12:.45;
  x.save();x.translate(0,(AV_FOOT-avMid(1))*r-r*.2);avDraw(x,{view:'front',pose:held&&!phaser?'block':'idle',t:T,r,sp,color:tired?paleColor(col):col,face:tired?'tired':null,dazed});x.restore();x.restore();
  if(held&&!phaser){drawBlockBubble(x,r,m,0,false);if(on&&crack){let seed=Math.floor(T*14),R0=Math.max(.5,r*settings.blockBubbleRadius*m);x.strokeStyle='#fff';x.lineWidth=1.6;for(let i=0;i<4;i++){let h=Math.sin(seed*91.7+i*13.3)*43758.5;h-=Math.floor(h);let a=h*TAU,px=Math.cos(a)*R0,py=Math.sin(a)*R0;x.beginPath();x.moveTo(px,py);for(let j=1;j<4;j++){px-=Math.cos(a)*R0*.2+(h-.5)*6;py-=Math.sin(a)*R0*.2+(j%2?4:-4);x.lineTo(px,py)}x.stroke()}}}
  if(dazed)for(let i=0;i<3;i++){let a=-T*2.6+i*TAU/3;star(Math.cos(a)*r*1.05,-2.45*r+Math.sin(a)*r*.25,Math.sin(a)>0?5:3.8,'#e4ecf5')}
  if(tired){for(let i=0;i<3;i++){let u=(T*1.3+i/3)%1,sd=i%2?1:-1,px=sd*(r*.7+u*r*.7),py=-2*r-r*.5*Math.sin(u*Math.PI)+u*r*.7;x.globalAlpha=(on?1:.3)*(1-u);x.beginPath();x.moveTo(px,py-5);x.quadraticCurveTo(px+3.5,py+1,px,py+2.5);x.quadraticCurveTo(px-3.5,py+1,px,py-5);x.fillStyle='#8fd3ff';x.fill();x.strokeStyle=PAL.ink;x.lineWidth=1;x.stroke()}
   for(let i=0;i<4;i++){let u=(T*.7+i/4)%1,px=Math.sin(u*6+i*2)*6+(i-1.5)*8,py=-r*.6-u*r*1.8;x.globalAlpha=(on?1:.3)*(1-u)*.8;x.strokeStyle='#fff';x.lineWidth=2.5;x.beginPath();x.arc(px,py,4,Math.PI*.2,Math.PI*1.3);x.stroke()}x.globalAlpha=on?1:.3}
  if(on&&iconA>0){x.save();x.translate(0,-3.35*r);drawGuardIcon(x,{kind:phaser?'phase':'block',m,grey,crack,flash,sparkle:spark,alpha:iconA},8*settings.guardIconScale);x.restore()}
  x.restore();
  let bx=x0+18,bw=214,by=200,span=L.pre+L.end,X=v=>bx+(v+L.pre)/span*bw,seg=(a,b,c,hatch)=>{x.fillStyle=c;x.fillRect(X(a),by,X(b)-X(a),9);if(hatch){x.save();x.beginPath();x.rect(X(a),by,X(b)-X(a),9);x.clip();x.strokeStyle='#13161a';x.lineWidth=1;for(let k=X(a)-9;k<X(b);k+=5){x.beginPath();x.moveTo(k,by+9);x.lineTo(k+9,by);x.stroke()}x.restore()}};
  seg(-L.pre,0,col);seg(0,L.BT,PHASE_GREY);if(!phaser&&L.ready>L.BT)seg(L.BT,L.ready,'#fff',true);seg(Math.max(L.BT,L.ready),L.full,'#fff');seg(L.full,L.end,'#2a313a');
  x.strokeStyle='#000';x.lineWidth=1;x.strokeRect(bx,by,bw,9);x.font='10px system-ui';x.textAlign='center';
  for(let [v,t,cl] of [[0,phaser?'Dry':'Break','#ff6b6b'],[L.ready,'Ready',PARRY_GOLD],[L.full,'Full','#fff']]){x.fillStyle=cl;x.fillRect(X(v)-1,by-3,2,15);x.fillStyle='#aab3bf';x.fillText(t,X(v)+(t==='Full'&&Math.abs(L.full-L.ready)<.3?14:0),by+24)}
  x.fillStyle='#fff';x.beginPath();x.moveTo(X(tt),by-2);x.lineTo(X(tt)-4,by-8);x.lineTo(X(tt)+4,by-8);x.fill();
  let lab=held?(phaser?(warn!==false&&-tt<settings.phaseWarnTime?'Phasing: ending':'Phasing'):crack?'Held · cracked':'Held'):locked?(phaser?'Exhausted':'Broken'):tt<L.ready?(phaser?'Too low to phase':'Usable · cracked'):tt<L.full?'Ready · recovering':fc<GC_FULL_FX?'Full':'Full · icon hidden';
  x.fillStyle=on?'#ddd':'#6b7480';x.font='bold 12px system-ui';x.fillText(lab,cx,250);x.fillText(phaser?'Phase':'Block & Parry',cx,22);x.textAlign='left';x.globalAlpha=1}
 if(!on){x.fillStyle='#ff8b8b';x.font='11px system-ui';x.fillText(critterHud()?'Guard cue X39.13: the floor arc instead (Indicators preview)':'X39.09 cards: these cues are off',10,266)}}
function drawIndicatorPreview(){let c=$('#indicatorPreview');if(!c)return;let x=c.getContext('2d'),T=performance.now()*.001,on=critterHud(),r=24;
 x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,500,240);x.fillStyle='#13161a';x.fillRect(0,0,500,240);
 let panel=(i,label,draw)=>{let cx=62+i*125;x.fillStyle='#1b2027';x.fillRect(i*125+4,6,117,200);x.save();x.translate(cx,170);if(!on)x.globalAlpha=.3;draw();x.restore();x.fillStyle=on?'#ddd':'#6b7480';x.font='bold 11px system-ui';x.textAlign='center';x.fillText(label,cx,222);x.textAlign='left'},
  floor=fn=>{x.save();x.scale(1,.45);fn();x.restore()},critter=o=>{x.save();x.translate(0,(AV_FOOT-avMid(1))*r-r*.2);avDraw(x,{view:'front',pose:'idle',t:T,r,...o});x.restore()};
 let ht=T%8,hits=Math.min(6,Math.floor(ht)),since=ht-hits,hk=Math.max(.04,1-hits*.16),prev=hits?Math.max(.04,1-(hits-1)*.16):1,lagK=since<.35?prev:Math.max(hk,prev-(since-.35)*.8),
  max=settings.maxHealth,hp0={alive:true,hp:hk*max,hpLag:lagK*max,color:colors[0]},look=settings.fxDamageLook,tier=look?tierAt(hk):0,hurt=look?1-hk:0;
 panel(0,hits?`${Math.round(hk*100)}% HP${tier?` · tier ${tier}`:''}`:'Full health',()=>{floor(()=>{x.fillStyle=colors[0]+'70';x.beginPath();x.arc(0,0,r,0,TAU);x.fill();if(hpRingOn())drawHpRing(x,r,hp0,T);else if(lowHp(hp0)){x.globalAlpha*=.35+.35*Math.sin(T*8);x.lineWidth=4;x.strokeStyle='#ff3344';x.beginPath();x.arc(0,0,r+3,0,TAU);x.stroke()}});critter({sp:'rat',color:hurtColor(colors[0],hurt),dmg:tier,hurt});drawHealthBar(x,hp0,10,r*1.7)});
 let g=guardPvState(T),fp={ability:'block',block:{stamina:g.s,blocking:!!g.held,lock:g.lock||0,cool:g.cool||0},guardReadyFx:g.fx};
 let gc14=guardCue14(),gShow=settings.indicatorVisibility==='always'||g.held||g.lock||g.cool||g.s<.999;
 panel(1,g.lock?'Broken: locked out':g.cool?'Cooldown':g.held?'Holding':g.s<.999?'Refilling':g.fx>0?'Ready again':gc14?'Full: icon hidden':'Full: arc hidden',()=>{floor(()=>{x.fillStyle=colors[3]+'70';x.beginPath();x.arc(0,0,r,0,TAU);x.fill();if(!gc14)drawGuardArc(x,r,fp)});critter({sp:'penguin',color:colors[3],pose:g.held?'block':'idle'});if(g.held)drawBlockBubble(x,r,g.s,0,false);
  if(gc14&&gShow){x.save();x.translate(0,-3.3*r);drawGuardIcon(x,{kind:'block',m:g.s,grey:!!(g.lock||g.cool),crack:g.s<crackLine()-1e-9,flash:g.fx/GUARD_READY_FX},9);x.restore()}});
 let tc=3.4,te=T%tc-(tc-REFRESH_FX);
 panel(2,te>0?'Taunt reward ready':'Reward cooling down',()=>{floor(()=>{x.fillStyle=colors[1]+'70';x.beginPath();x.arc(0,0,r,0,TAU);x.fill()});critter({sp:'cat',color:colors[1]});if(te>0){x.save();x.translate(0,-4.4*r);drawRefreshPop(x,te,colors[1]);x.restore()}});
 let zp=Math.floor(T/2)%3;
 panel(3,['Seal open','Mayor P1','Contested: recount'][zp],()=>{x.save();x.translate(0,-20);x.scale(1,.45);let R=46;x.lineWidth=7;x.strokeStyle='rgba(26,20,24,.55)';x.beginPath();x.arc(0,0,R,0,TAU);x.stroke();
  if(zp===2){x.lineWidth=5;x.setLineDash([11,11]);[colors[0],colors[1]].forEach((cl,i)=>{x.lineDashOffset=-T*40+i*11;x.strokeStyle=cl;x.stroke()});x.setLineDash([]);x.globalAlpha*=.3+.3*Math.sin(T*30);x.lineWidth=2.5;x.strokeStyle='#fff';x.beginPath();x.arc(0,0,R+6,0,TAU);x.stroke()}
  else{x.lineWidth=3.5;x.strokeStyle=zp?colors[0]:'#fffaf0';x.stroke()}x.restore()});
 x.fillStyle=on?'#8d99a7':'#ff8b8b';x.font='11px system-ui';x.fillText(on?`HP: ${HP_CUE_INFO[settings.hpCue]} · Guard: ${GUARD_CUE_INFO[settings.guardCue]}, ${settings.indicatorVisibility==='always'?'always shown':'while not full'} · ${GUARD_INFO[settings.guardRecharge]} guard`:'X39.09 cards: these cues are off (the health bar is back)',8,236)}
function drawHallPreview(){let c=$('#hallPreview');if(!c)return;let x=c.getContext('2d'),T=performance.now()*.001,on=critterHud(),ink=PAL.ink;
 x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.clearRect(0,0,500,250);x.fillStyle='#cfe3f0';x.fillRect(0,0,500,250);if(!on)x.globalAlpha=.3;
 // X39.10 pass 3: the five-part hall in elevation: garden fences, pavilions, link wings, and the centre block's portico
 // under the clock tower (the frog crest under the X39.09 cards).
 let hy=72,cx=250,gy=158,sy=100,teal='#6aa3a6',wall='#fff3e0',trim='#fffaf0',pil='#f1e1c3',glass='#9fc4e8',brick='#c9704f',
  arch=(ax,ay,w,h,col)=>{x.fillStyle=col;x.fillRect(ax-w/2,ay-h,w,h);x.beginPath();x.arc(ax,ay-h,w/2,Math.PI,0);x.fill()},
  sq=(mx,y,w,h)=>{x.fillStyle=trim;x.fillRect(mx-w/2-2,y-2,w+4,h+4);x.fillStyle=glass;x.fillRect(mx-w/2,y,w,h);x.fillStyle=trim;x.fillRect(mx-.75,y,1.5,h);x.fillStyle=brick;x.fillRect(mx-w/2,y+h+2,w,3)},
  hip=(x0,x1,y0,y1,inset)=>{x.fillStyle=teal;x.beginPath();x.moveTo(x0,y0);x.lineTo(x0+inset,y1);x.lineTo(x1-inset,y1);x.lineTo(x1,y0);x.closePath();x.fill()};
 // X39.10 pass 4: the hall drawn smaller (HS) so the gardens show their new length: the fence runs from each pavilion
 // to a taller end pier on the tunnel mouth's line, the deck stands in front past it, and the lawn runs on behind with
 // a back hedge, a flower bed, the topiary by the pavilion and (On-critter HUD) the north campaign billboard.
 let HS=.7,e=clamp(settings.oobDepth,0,W/2),kp=HS*440/Math.max(1,W-2*e),dh=Math.max(10,DECK_H*kp);
 x.fillStyle='#bfb4a6';x.fillRect(0,gy,500,4);x.fillStyle='#efd8aa';x.fillRect(0,gy+4,500,210-gy-4);
 for(let s of [-1,1]){let p0=cx+s*220*HS,end=p0-s*(e+TUNNEL_EXT)*kp,edge=s<0?0:500,lx=Math.min(edge,p0),lw=Math.abs(p0-edge);
  x.fillStyle='#8fc98a';x.fillRect(lx,gy-30,lw,30);x.fillStyle='#4f9c55';for(let a=lx+6;a<lx+lw;a+=11){x.beginPath();x.arc(a,gy-30,7,Math.PI,0);x.fill()}
  x.fillStyle='#4f9c55';x.beginPath();x.ellipse(p0-s*14,gy-24,7,9,0,0,TAU);x.fill();x.fillStyle='#8a6248';x.fillRect(p0-s*14-1,gy-16,2,8);
  x.fillStyle='#9a7660';x.beginPath();x.ellipse((end+p0)/2,gy-12,14,4,0,0,TAU);x.fill();['#ff7fb0','#ffd23f','#c58cf0'].forEach((c,k)=>{x.fillStyle=c;for(let q=0;q<3;q++){x.beginPath();x.arc((end+p0)/2-9+q*9+k*2,gy-14+k,2,0,TAU);x.fill()}});
  let fa=Math.min(p0,end),fw=Math.abs(p0-end);x.fillStyle=brick;x.fillRect(fa,gy-6,fw,6);x.fillStyle='#3f7f86';for(let px=fa+2;px<fa+fw;px+=4)x.fillRect(px,gy-20,1.2,14);x.fillRect(fa,gy-19,fw,1.2);
  x.fillStyle=brick;for(let q=1;q<4;q++){let pp=end+(p0-end)*q/4;x.fillRect(pp-3,gy-24,6,24);x.fillStyle='#eadfcb';x.fillRect(pp-4,gy-26,8,2.5);x.fillStyle=brick}
  x.fillRect(end-4,gy-31,8,31);x.fillStyle='#eadfcb';x.fillRect(end-5,gy-33,10,3);x.fillStyle='#e0a92e';x.beginPath();x.arc(end,gy-36,3,0,TAU);x.fill();
  let da=Math.min(edge,end),dw=Math.abs(end-edge);x.fillStyle='#d6c9b4';x.fillRect(da,gy-dh,dw,dh);x.fillStyle='#e6d3b2';x.fillRect(da,gy-dh-2,dw,3);x.fillStyle='#bfae95';x.fillRect(s<0?end-3:end,gy-dh,3,dh)}
 x.save();x.translate(cx,gy);x.scale(HS,HS);x.translate(-cx,-gy);
 hip(60,440,hy,hy-18,14);for(let [a,b] of [[30,100],[400,470]])hip(a-3,b+3,hy,hy-26,10);
 x.fillStyle=wall;x.fillRect(30,hy,440,gy-hy);
 for(let a of [100,320]){for(let k=0;k<=2;k++){x.fillStyle=pil;x.fillRect(a+40*k-1.5,hy,3,gy-hy)}for(let k=0;k<2;k++){let mx=a+40*(k+.5);arch(mx,gy-12,16,28,trim);arch(mx,gy-14,12,24,glass);sq(mx,hy+8,12,12)}}
 for(let [a,b] of [[30,100],[400,470]]){let mx=(a+b)/2;x.fillStyle='#efd9b6';for(let k=0;k<7;k++){let y=hy+3+k*12,w=k%2?5:8;x.fillRect(a,y,w,9);x.fillRect(b-w,y,w,9)}
  arch(mx,gy,18,30,trim);arch(mx,gy,14,28,'#6b528c');sq(mx-14,hy+8,10,12);sq(mx+14,hy+8,10,12);
  x.fillStyle=trim;x.beginPath();x.moveTo(a-2,hy);x.lineTo(mx,hy-18);x.lineTo(b+2,hy);x.closePath();x.fill();x.fillStyle=glass;x.beginPath();x.arc(mx,hy-6,4,0,TAU);x.fill()}
 for(let s of [-1,1]){let mx=cx+s*55;x.fillStyle=pil;x.fillRect(cx+s*70-1.5,hy,3,gy-hy);arch(mx,gy-12,16,28,trim);arch(mx,gy-14,12,24,glass);sq(mx,hy+8,12,12)}
 x.fillStyle=trim;x.fillRect(30,sy,440,3);x.fillRect(28,hy-2,444,5);
 x.fillStyle='#e6d9c2';x.fillRect(cx-36,gy-6,72,6);arch(cx,gy-6,26,30,trim);arch(cx,gy-6,22,28,'#6b528c');x.fillStyle=trim;for(let k of [-27,-9,9,27])x.fillRect(cx+k-3,sy+4,6,gy-sy-10);x.fillRect(cx-38,sy-4,76,9);
 x.fillStyle=wall;x.fillRect(cx-28,30,56,sy-34);x.fillStyle=pil;x.fillRect(cx-28,30,4,sy-34);x.fillRect(cx+24,30,4,sy-34);x.fillStyle=trim;x.fillRect(cx-32,27,64,5);
 x.fillStyle=teal;x.beginPath();x.moveTo(cx-32,27);x.lineTo(cx,8);x.lineTo(cx+32,27);x.closePath();x.fill();x.fillStyle='#e0a92e';x.beginPath();x.arc(cx,7,3,0,TAU);x.fill();
 if(!on){x.fillStyle='#e0a92e';x.beginPath();x.arc(cx,64,25,0,TAU);x.fill();x.fillStyle='#fffaf0';x.beginPath();x.arc(cx,64,21,0,TAU);x.fill();x.fillStyle='#6cc46a';x.beginPath();x.ellipse(cx,68,12,9,0,0,TAU);x.fill();
  for(let s of [-1,1]){x.fillStyle='#6cc46a';x.beginPath();x.arc(cx+s*6,58,5,0,TAU);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(cx+s*6,58,3,0,TAU);x.fill();x.fillStyle=ink;x.beginPath();x.arc(cx+s*6,58,1.4,0,TAU);x.fill()}}
 x.fillStyle=brick;x.fillRect(30,gy-5,cx-66,5);x.fillRect(cx+36,gy-5,184,5);
 // X39.10 pass 6: the outer columns carry the north camps' billboards on their monopoles (bare flagpoles under the X39.09
 // cards). Pass 9: the inner spots have trees again, in both modes; the south pair is drawn after.
 let xs=[60,196,304,440],base=196,top=20,
  bare=(px,t0,b0)=>{x.fillStyle='#e9e2d4';x.fillRect(px-1.5,t0,3,b0-t0);x.fillStyle='#ffcf3f';x.beginPath();x.arc(px,t0-1,3.5,0,TAU);x.fill()},
  tree=(px,b0,k)=>{x.fillStyle='#b98a63';x.fillRect(px-9*k,b0-5*k,18*k,5*k);x.fillStyle='#8c6a9e';x.fillRect(px-2.5*k,b0-36*k,5*k,32*k);
   x.fillStyle='#7cc47a';for(let [dx,dy,rr] of [[0,-44,17],[-13,-36,11],[13,-37,11]]){x.beginPath();x.arc(px+dx*k,b0+dy*k,rr*k,0,TAU);x.fill()}};
 for(let i=0;i<4;i++){let px=xs[i],camp=i===0||i===3,slot=[0,0,2,2][i];if(!camp){tree(px,base,1.6);continue}x.fillStyle=CAMP_FOOT;x.fillRect(px-11,base-5,22,5);
  let side=i<2?-1:1;if(!on){bare(px,top,base-5);continue}
  let bw=150,bh=bw/CAMP_ASPECT,bc=px+side*bw/6,fb=82,sk=10;x.fillStyle=HCOL.roof;x.fillRect(px-6,fb,12,base-5-fb);x.fillStyle=CAMP_SLATE;for(let y=fb+20;y<base-8;y+=7)x.fillRect(px-4,y,8,1.5);
  x.fillStyle=FLAG_BRICK;x.fillRect(bc-bw/2,fb,bw,sk);x.fillStyle=CAMP_SLAT;for(let q=1;q<12;q++)x.fillRect(bc-bw/2+bw*q/12,fb+1,1,sk-2);x.fillStyle=CAMP_SLATE;x.fillRect(bc-bw*.52,fb+sk,bw*1.04,4);
  for(let q=0;q<16;q++){x.fillStyle=q%2?'#fff6e0':colors[slot];let bx=bc-bw*.52+bw*1.04*(q+.5)/16;x.beginPath();x.moveTo(bx-3,fb+sk+4);x.lineTo(bx+3,fb+sk+4);x.lineTo(bx,fb+sk+9);x.closePath();x.fill()}
  x.fillStyle=CAMP_SLATE;x.fillRect(bc-bw/2-3,fb-bh-3,bw+6,bh+6);let fc=hallPvFace(slot,side<0),k=bw/1024,r=fc.pct;x.drawImage(fc,bc-bw/2,fb-bh,bw,bh);
  // Pass 9: the vote % ticking in its box beside the P tag, and the win lamps: one lit at the default two.
  if(r){x.save();x.translate(bc-bw/2+r.x*k,fb-bh+r.y*k);drawCampPct(x,r.w*k,r.h*k,colors[slot],Math.floor(50+45*Math.sin(T*.4+slot)),0,false,r.al);x.restore()}
  let NL=Math.max(1,settings.roundWins);for(let q=0;q<NL;q++){let lx=bc+bw*.83*((q+.5)/NL-.5),ly=fb+sk-1,lit=q<1;x.fillStyle=CAMP_SLATE;x.beginPath();x.arc(lx,ly,4.5,0,TAU);x.fill();
   if(lit){x.fillStyle=colors[slot]+'55';x.beginPath();x.arc(lx,ly,6.5,0,TAU);x.fill()}x.fillStyle=lit?colors[slot]:CAMP_DARK;x.beginPath();x.arc(lx,ly,3,0,TAU);x.fill()}}
 let lim=settings.roundTimeLimit;if(on){let R=22,cy=64,el=(T*6)%Math.max(60,lim||60);x.fillStyle='#d99a2b';x.beginPath();x.arc(cx,cy,R+5,0,TAU);x.fill();x.fillStyle='#fffaf0';x.beginPath();x.arc(cx,cy,R,0,TAU);x.fill();
  if(lim){let f=clamp((lim-el)/lim,0,1),hot=lim-el<=URGENT_TIME;x.fillStyle=hot?'#ff4f5e':'#ffcf73';x.beginPath();x.moveTo(cx,cy);x.arc(cx,cy,R*.94,-Math.PI/2,-Math.PI/2+f*TAU);x.closePath();x.fill()}
  x.fillStyle=ink;for(let k=0;k<12;k++){let a=k/12*TAU;x.save();x.translate(cx+Math.sin(a)*R*.82,cy-Math.cos(a)*R*.82);x.rotate(a);x.fillRect(-1,-3,2,k%3?4:7);x.restore()}
  x.lineCap='round';for(let [a,L,w] of [[el/720*TAU,.56,4],[el/60*TAU,.84,2.5]]){x.lineWidth=w;x.strokeStyle=ink;x.beginPath();x.moveTo(cx,cy);x.lineTo(cx+Math.sin(a)*R*L,cy-Math.cos(a)*R*L);x.stroke()}x.lineCap='butt'}
 x.restore();
 // The south plaza's central pair of trees in front (pass 9: the score flags' poles are gone).
 x.fillStyle='#7d6f9c';x.fillRect(0,186,500,6);x.fillStyle='#d8ccb6';x.fillRect(0,192,500,2);x.fillStyle='#97cd88';x.fillRect(0,194,500,20);
 for(let px of [cx-46,cx+46])tree(px,212,.42);
 x.fillStyle='#4d6b52';x.font='9px system-ui';x.fillText('south plaza',6,209);
 x.globalAlpha=1;x.fillStyle='#2a2430';x.fillRect(0,214,500,36);x.fillStyle=on?'#eee':'#ff8b8b';x.font='12px system-ui';
 if(on){x.fillText(`Boards: vote % by the P tag, bumps every ${FILL_MILESTONE}s · lamps: wins, first to ${settings.roundWins}`,8,229);x.fillText(`Clock: round time (hands: 1 min, 12 min)${lim?` · wedge: ${lim}s limit, red for the last ${URGENT_TIME}s`:' · a time limit adds a wedge'}`,8,245)}
 else x.fillText('X39.09 cards: bare billboard poles, frog crest on the tower; cards and clock block are back',8,236)}
// The preview's camp face for a slot (its own critter, name and first slogan), drawn once per slot, side and colour.
const hallPvFaces=new Map();
function hallPvFace(slot,west){let key=[slot,west,colors[slot],is3D()].join(),f=hallPvFaces.get(key);if(f)return f;let p={slot,sp:AV_SPECIES[slot],color:colors[slot],name:names[slot],slogan:slot%CAMP_SLOGANS.length};
 f=campFaceCanvas(p,campSlogan(p),false,west);hallPvFaces.set(key,f);return f}
function drawBlockPreview(){
 let x=$('#blockPreview').getContext('2d'),{pts,marks,total}=blockTrace(),now=(performance.now()*.001)%total,cur=pts[Math.min(pts.length-1,Math.floor(now*60))],gx=150,gw=336,gy=18,gh=100,tx=t=>gx+t/total*gw,sy=s=>gy+gh-clamp(s,0,1)*gh;
 x.clearRect(0,0,500,226);x.fillStyle='#13161a';x.fillRect(0,0,500,226);
 // Graph: blocking spans in white, lockout in grey, then the stamina line with push and break marks and a playhead.
 for(let p of pts){if(p.blocking||p.lock){x.fillStyle=p.blocking?'rgba(255,255,255,.1)':'rgba(138,146,155,.22)';x.fillRect(tx(p.t),gy,gw/pts.length+.6,gh)}if(p.parry){x.fillStyle=PARRY_GOLD;x.fillRect(tx(p.t),gy+gh-6,gw/pts.length+.6,6)}else if(p.parryCd){x.fillStyle='rgba(255,215,106,.3)';x.fillRect(tx(p.t),gy+gh-3,gw/pts.length+.6,3)}}
 x.strokeStyle='#3a4654';x.lineWidth=1;x.strokeRect(gx,gy,gw,gh);x.strokeStyle='#fff';x.lineWidth=2.5;x.beginPath();pts.forEach((p,i)=>i?x.lineTo(tx(p.t),sy(p.s)):x.moveTo(tx(p.t),sy(p.s)));x.stroke();
 for(let m of marks){let mx=tx(m.t);if(m.type==='hit'){x.fillStyle='#ff9d7a';x.beginPath();x.moveTo(mx,gy-2);x.lineTo(mx-5,gy-10);x.lineTo(mx+5,gy-10);x.fill()}else if(m.type==='break'){x.strokeStyle='#ff4f5e';x.lineWidth=3;x.beginPath();x.moveTo(mx-5,gy+gh-10);x.lineTo(mx+5,gy+gh);x.moveTo(mx+5,gy+gh-10);x.lineTo(mx-5,gy+gh);x.stroke()}else if(m.type==='whiff'){x.strokeStyle=PHASE_GREY;x.lineWidth=2;x.beginPath();x.moveTo(mx,gy+gh-18);x.lineTo(mx,gy+gh-8);x.stroke()}}
 x.strokeStyle='#67d9ff';x.lineWidth=2;x.beginPath();x.moveTo(tx(now),gy);x.lineTo(tx(now),gy+gh);x.stroke();
 x.fillStyle='#8d99a7';x.font='11px system-ui';x.fillText('stamina',gx,gy+gh+13);x.textAlign='right';x.fillText(`${total.toFixed(1)}s loop`,gx+gw,gy+gh+13);x.textAlign='left';
 // Player at the playhead: bubble while blocking, a flash after each absorbed push, shards after the break.
 let since=type=>{let m=marks.filter(m=>m.type===type&&m.t<=now).at(-1);return m?now-m.t:Infinity},hit=clamp(1-since('hit')/BLOCK_HIT_FX,0,1),brk=clamp(1-since('break')/BLOCK_BREAK_FX,0,1),r=16*PLAYER_VISUAL_SCALE;
 x.save();x.translate(68,70);x.save();x.translate(0,(AV_FOOT-avMid(1))*r);avDraw(x,{sp:'penguin',color:colors[3],view:'front',pose:cur.blocking?'block':'idle',t:performance.now()*.001,r});x.restore();if(cur.blocking)drawBlockBubble(x,r,cur.s,hit,cur.parry);if(brk>0)drawBlockShards(x,r,brk);if(settings.fxParryReady&&cur.ready)drawParryNotch(x,r+17,Math.PI/2);x.restore();
 x.fillStyle=cur.lock?'#ff8b8b':cur.parry?PARRY_GOLD:cur.blocking?'#fff':'#8d99a7';x.font='bold 12px system-ui';x.textAlign='center';x.fillText(cur.cool?'COOLDOWN':cur.lock?'LOCKED OUT':cur.parry?'PARRY WINDOW':cur.blocking?'BLOCKING':cur.wait?'REFILL DELAY':cur.s<1?'REFILLING':'READY',68,138);x.textAlign='left';
 let slide=pushDistanceFor(pushForceFor(0)),slideBraked=Math.max(0,(pushForceFor(0)-Math.min(settings.knockbackStopSpeed,pushForceFor(0)))/(KNOCKBACK_FRICTION*settings.blockSlideFriction));
 x.fillStyle='#ddd';x.font='12px system-ui';
 [`${GUARD_INFO[settings.guardRecharge]}: empties in ${settings.guardDuration}s held · refills in ${settings.guardRegenTime}s${guardRegenDelay()?` after ${guardRegenDelay()}s`:''}${raiseCost()?` · raise −${Math.round(raiseCost()*100)}%`:''} · push −${Math.round(settings.blockHitCost*100)}%`,guardCool()?`Hold then release: ${settings.guardCooldown}s cooldown, then full · break: the same cooldown`:`Break: ${settings.guardBreakTime}s lockout, refill from empty, press again to block`,`Blocking at once: push slide ${Math.round(slide)}u → ${Math.round(slideBraked)}u · lunge speed ×${settings.blockMotionScale}`,`Parry ${settings.parryWindow}s ${settings.mashParry?'from every press, taps too':'from each raise'} · whiff ${whiffCostText()} · stun ${settings.parryStunTime}s · −${Math.round(settings.parryStaminaDrain*100)}%`].forEach((s,i)=>x.fillText(s,8,160+i*18));
 x.fillStyle='#8d99a7';x.font='11px system-ui';x.fillText('▼ push · ✕ break · grey tick: missed tap · gold: parry / cooldown',150,146)
}
// Car parry preview: a frog standing in one lane raises Block against a taxi, a sport car and a truck in turn, each at
// its real lane speed and in-game proportion. The strip marks where the vehicle's front bumper is while the parry window
// is open: raising Block while the bumper is inside it parries. A vehicle that cannot be parried (trucks with
// carParryTrucks off, or every vehicle with car parry off) runs the frog over instead.
const CAR_PARRY_PV=['car','sport','truck'];
// X39.08: a blocking frog stands in the lane, shield raised, while a taxi, a sports car and a truck come at it in turn.
// With Destroy each one the shield can pay for is smashed (its panels fly on, the bubble shrinks by the cost); one it
// can't pay for breaks the shield and hits, and one it can't take (a truck with blockCarTrucks off, or None) runs the frog over.
function drawShieldCarPreview(){
 let x=$('#shieldCarPreview').getContext('2d'),s=.8,top=14,lh=LANE_WIDTH*s,ly=top+lh/2,fxp=420,on=shieldsCars(),
  speedOf=previewSpeed,stops=type=>on&&(type!=='truck'||settings.blockCarTrucks),contact=fxp-PLAYER_R*.75*s,
  segs=CAR_PARRY_PV.map(type=>{let v=speedOf(type)*s,hitT=contact/v;return{type,v,L:VEHICLES[type].length*s,hitT,raise:Math.max(0,hitT-.35),dur:hitT+1.2,ok:stops(type),cost:carCost({type})}}),
  t=(performance.now()*.001)%segs.reduce((a,g)=>a+g.dur,0),g,pc=v=>`${Math.round(v*100)}%`;
 for(g of segs){if(t<g.dur)break;t-=g.dur}
 x.clearRect(0,0,500,200);x.fillStyle='#13161a';x.fillRect(0,0,500,200);
 x.fillStyle=PAL.road;x.fillRect(0,top,500,lh);x.fillStyle=PAL.roadEdge;x.fillRect(0,top,500,2);x.fillRect(0,top+lh-2,500,2);
 let hit=t>=g.hitT,since=t-g.hitT,carX=hit&&g.ok?contact-g.L/2:g.v*t-g.L/2,pays=g.ok&&g.cost<=1-raiseCost()-(g.hitT-g.raise)/settings.guardDuration+1e-9,smash=hit&&pays;
 if(!smash)drawVehicle(x,{x:carX,y:ly,angle:0,type:g.type},s);
 if(!hit||smash){let frog=pvFrog(2,fxp/s,ly/s),b=frog.block,held=Math.max(0,Math.min(t,g.hitT+.6)-g.raise);frog.fx=-1;frog.fy=0;b.blocking=t>=g.raise&&t<g.hitT+.6;b.parryT=0;
  b.stamina=clamp(1-raiseCost()-held/settings.guardDuration-(smash?g.cost:0),0,1);frog.blockHitFx=smash?Math.max(0,BLOCK_HIT_FX-since):0;
  x.save();x.scale(s,s);drawPlayer(frog,x);x.restore()}
 else{let k=clamp(since/.8,0,1);x.save();x.globalAlpha=1-k;x.strokeStyle='#ff4f5e';x.lineWidth=4;x.lineCap='round';x.beginPath();x.moveTo(fxp-9,ly-9);x.lineTo(fxp+9,ly+9);x.moveTo(fxp+9,ly-9);x.lineTo(fxp-9,ly+9);x.stroke();x.restore()}
 // Smash: a white ring on the frog and the vehicle's panels flying on along the lane.
 if(smash&&since<.8){let k=since/.8,fx=CAR_PARRY_FX[g.type],R=PLAYER_R*PLAYER_VISUAL_SCALE*s;
  x.save();x.globalAlpha=1-k;x.strokeStyle='#fff';x.lineWidth=5*(1-k*.6);x.beginPath();x.arc(fxp,ly,R*(1.4+2.8*(1-(1-k)**2)),0,TAU);x.stroke();x.restore();
  for(let i=0;i<(g.type==='truck'?16:10);i++){let a=(previewRand(i)-.5)*1.8,sp=g.v*(.3+.55*previewRand(i+20))+70,d=sp*(1-Math.exp(-5*since))/5,w=(8+14*previewRand(i+60))*s,h=(5+8*previewRand(i+80))*s,
    px=carX+(previewRand(i+100)-.5)*g.L+Math.cos(a)*d,py=ly+(previewRand(i+120)-.5)*CAR_WIDTH*s+Math.sin(a)*d;
   x.save();x.globalAlpha=1-k*k;x.translate(px,py);x.rotate(previewRand(i+40)*TAU+(previewRand(i+140)-.5)*6*(1-Math.exp(-5*since)));x.fillStyle=PAL[fx.colors[i%fx.colors.length]];x.strokeStyle=PAL.ink;x.lineWidth=1.5;x.fillRect(-w/2,-h/2,w,h);x.strokeRect(-w/2,-h/2,w,h);x.restore()}}
 let dmg=Math.round(carDamageFor(g.type,speedOf(g.type))),state=hit?(smash?`BONK! · −${pc(g.cost)} stamina`:g.ok?`SHIELD BREAKS · HIT −${dmg} hp`:`HIT · −${dmg} hp`):t>=g.raise?'SHIELD UP':'';
 x.font='bold 12px system-ui';x.fillStyle='#eee';x.fillText(`${VEHICLE_CAPTION[g.type]} · ${Math.round(speedOf(g.type))}u/s`,8,top+lh+18);x.textAlign='right';x.fillStyle=hit?(smash?'#fff3c4':'#ff8b8b'):'#fff';x.fillText(state,492,top+lh+18);x.textAlign='left';
 x.fillStyle='#ddd';x.font='12px system-ui';
 [on?`Each vehicle costs ${pc(settings.blockCarCost)} stamina · a truck ${settings.blockCarTrucks?pc(2*settings.blockCarCost):'drives through and hits'}`:'Shield vs cars off: Block gives no car protection, as X39.07',
  `Block walks at ${pc(settings.blockMoveScale)} speed: carry the shield into the lane and hide behind it`,
  "A shield that can't pay breaks, and the vehicle hits · a phaser pays the same per car",
  'Parry counters pushes, strikes and parts only: it never touches a car'].forEach((l,i)=>x.fillText(l,8,128+i*18))
}
// X39.08 tap/hold timeline (Tap/Hold): a tap's release fires Light; a hold past heavyHoldTime starts Heavy, whose wind-up
// already counts the held time.
function drawTapHoldPreview(){let c=$('#tapHoldPreview');if(!c)return;let x=c.getContext('2d'),m=settings.attackMode,L=strikeCfg('light'),Hv=strikeCfg('heavy'),hold=settings.heavyHoldTime,T=Math.max(.7,Hv.startup+Hv.active+.1),px=v=>70+v/T*410;
 x.clearRect(0,0,500,150);x.fillStyle='#13161a';x.fillRect(0,0,500,150);x.font='bold 12px system-ui';
 if(m!=='tap'){x.fillStyle='#eee';x.fillText(m==='heavy'?'Heavy only: the attack button (G or ., pad X) always swings Heavy.':'Split (X39.07): Light on G or . (pad X), Heavy on T or ; (pad Y).',12,40);x.fillStyle='#bbb';x.font='12px system-ui';x.fillText(m==='heavy'?'Light is gone; the Heavy key and pad Y do nothing.':'Hold does nothing special: each press is its own strike.',12,62);return}
 x.strokeStyle='#555';x.lineWidth=1;for(let v=0;v<=T+1e-9;v+=.1){x.beginPath();x.moveTo(px(v),18);x.lineTo(px(v),112);x.stroke();x.fillStyle='#888';x.font='10px system-ui';x.fillText(`${v.toFixed(1)}s`,px(v)-8,124)}
 let bar=(y,a,b,col,txt)=>{x.fillStyle=col;x.fillRect(px(a),y,Math.max(2,px(b)-px(a)),18);if(txt){x.fillStyle='#13161a';x.font='bold 11px system-ui';x.fillText(txt,px(a)+4,y+13)}},tap=Math.min(.08,hold*.6);
 x.fillStyle='#eee';x.font='bold 12px system-ui';x.fillText('Tap',12,42);x.fillText('Hold',12,90);
 bar(30,0,tap,'#9ecbff','');bar(30,tap,tap+L.startup,'#d7e8ff','');bar(30,tap+L.startup,tap+L.startup+L.active,'#ffd23f','LIGHT');
 bar(78,0,hold,'#9ecbff','held');bar(78,hold,Hv.startup,'#ffb35c','wind-up');bar(78,Hv.startup,Hv.startup+Hv.active,'#ff6a3d','HEAVY');
 x.setLineDash([5,4]);x.strokeStyle='#fff';x.beginPath();x.moveTo(px(hold),20);x.lineTo(px(hold),110);x.stroke();x.setLineDash([]);x.fillStyle='#fff';x.font='11px system-ui';x.fillText(`${hold}s: release before → Light · still held → Heavy`,Math.min(px(hold)+6,300),16);
 x.fillStyle='#bbb';x.fillText('Blue: button down. The hold is part of Heavy\'s wind-up, so Heavy is no slower than a Heavy press.',12,143)}
// Phase meter runs from 1 (full) to 0. X39.09: it is the guard meter, with the guard's values and recharge mode.
// Phase is held: while it is on the meter drains over guardDuration ÷ phaseDrainScale and never refills. Going solid
// refills it over guardRegenTime from empty (X39.08 mode: after a guardRegenDelay wait); in Cooldown mode a phase longer
// than the parry window starts the cooldown instead. Releasing is instant and free. Running dry forces the player solid
// and Exhausted for guardBreakTime (Cooldown mode: the cooldown): Phase cannot be re-entered, though the meter refills as usual. Entering needs only a meter above 0 and no lockout; canEnter carries the
// player's own blocks (their push lunge, a knockback). Only a fresh press enters: every press, entered or blocked, sets
// needsRelease, so holding through a forced exit, a block or a respawn never starts a phase by itself. A fresh state
// starts with needsRelease too, so a button held into a round or a respawn must be pressed again. The game and the
// settings preview both step this state.
const PHASE_GREY='#8a929b';
function freshPhase(){return{meter:1,on:false,lock:0,wait:0,cool:0,upT:0,cools:0,needsRelease:true,kept:false}}
function phaseRunTime(){return settings.guardDuration/Math.max(.01,settings.phaseDrainScale)}
// phaseSafeExit: while the caller reports the phaser overlapping a vehicle (stuck), turning solid waits: a release or a
// dry meter keeps them a ghost (kept) until clear, then they go solid (Exhausted if dry). A kept exit counts as saved.
// phaseMinEnter: a press below that meter is refused (denied) and needs a fresh press.
function stepPhase(ph,held,dt,canEnter,stuck=false){let entered=false,exited=false,exhausted=false,saved=false,denied=false,ready=false,
  solid=dry=>{saved=ph.kept;ph.on=ph.kept=false;ph.wait=guardRegenDelay();if(dry){exhausted=true;ph.upT=0;if(guardCool())startCool(ph);else ph.lock=settings.guardBreakTime}else{exited=true;endHold(ph)}};
 if(!held)ph.needsRelease=false;
 if(ph.on&&ph.meter<=1e-9){if(!stuck)solid(true)}
 else if(ph.on&&!held){if(stuck)ph.kept=true;else solid(false)}
 else if(ph.on)ph.kept=false;
 else if(held&&!ph.needsRelease){if(canEnter&&ph.lock<=0&&!guardCooling(ph)&&ph.meter>0){if(ph.meter<settings.phaseMinEnter-1e-9)denied=true;else{ph.on=entered=true;ph.upT=0}}ph.needsRelease=true}
 if(ph.on&&ph.meter>1e-9){ph.meter-=dt/phaseRunTime();ph.upT+=dt;if(ph.meter<=1e-9){ph.meter=0;if(stuck)ph.kept=true;else solid(true)}}
 else if(!ph.on){ph.lock=Math.max(0,ph.lock-dt);if(guardCooling(ph)){ph.cool=Math.max(0,ph.cool-dt);if(ph.cool<=0){ph.meter=1;ready=true}}else if(ph.wait>0)ph.wait=Math.max(0,ph.wait-dt);else ph.meter=Math.min(1,ph.meter+dt/settings.guardRegenTime)}
 return{entered,exited,exhausted,saved,denied,ready}}
function isPhasing(p){return !!(p.alive&&p.phaseState?.on)}
// The last phaseWarnTime seconds of meter flicker the ghost.
function phaseWarning(ph){return ph.on&&ph.meter*phaseRunTime()<=settings.phaseWarnTime+1e-9}
// Scripted preview: hold and release early, refill, then hold until the meter runs dry, release, sit out the Exhausted
// lockout, press once below phaseMinEnter (refused) and refill to full. The trace is rebuilt only when a phase setting changes.
let phaseTraceCache={key:'',trace:null};
function phaseTrace(){let key=Object.keys(DEFAULTS).filter(k=>k.startsWith('phase')||k.startsWith('guard')||k==='parryWindow').map(k=>settings[k]).join();if(phaseTraceCache.key===key)return phaseTraceCache.trace;
 let ph=freshPhase(),dt=1/60,pts=[],marks=[],step=0,st=0,fullT=0,t=0,denyDone=false;
 for(;t<40;t+=dt,st+=dt){
  if(step===0&&st>=.5){step=1;st=0}
  else if(step===1&&st>=Math.min(.8,phaseRunTime()*.4)){step=2;st=0}
  else if(step===2&&st>=1.4){step=3;st=0}
  else if(step===3&&st>0&&!ph.on){step=4;st=0}
  else if(step===4){if(ph.meter>=1&&ph.lock<=0)fullT+=dt;if(fullT>.6)break}
  let tryDeny=step===4&&!denyDone&&ph.lock<=0&&ph.meter>0&&ph.meter<settings.phaseMinEnter*.5;if(tryDeny)denyDone=true;let ev=stepPhase(ph,step===1||step===3||tryDeny,dt,true);if(ev.denied)marks.push({t,type:'deny'});if(ev.entered)marks.push({t,type:'on'});if(ev.exited)marks.push({t,type:'off'});if(ev.exhausted)marks.push({t,type:'dry'});
  pts.push({t,m:ph.meter,on:ph.on,lock:ph.lock>0||guardCooling(ph),cool:guardCooling(ph),wait:!ph.on&&ph.wait>0})}
 phaseTraceCache={key,trace:{pts,marks,total:t}};return phaseTraceCache.trace}
function drawPhaseMeterPreview(){
 let x=$('#phaseMeterPreview').getContext('2d'),{pts,marks,total}=phaseTrace(),now=(performance.now()*.001)%total,cur=pts[Math.min(pts.length-1,Math.floor(now*60))],gx=150,gw=336,gy=18,gh=100,tx=t=>gx+t/total*gw,sy=s=>gy+gh-clamp(s,0,1)*gh,warnY=sy(settings.phaseWarnTime/phaseRunTime());
 x.clearRect(0,0,500,226);x.fillStyle='#13161a';x.fillRect(0,0,500,226);
 // Graph: phasing spans in white, the Exhausted lockout in grey, then the meter line with on, off and run-dry marks, the
 // flicker threshold and a playhead.
 for(let p of pts)if(p.on||p.lock){x.fillStyle=p.on?'rgba(255,255,255,.1)':'rgba(138,146,155,.22)';x.fillRect(tx(p.t),gy,gw/pts.length+.6,gh)}
 x.strokeStyle='#3a4654';x.lineWidth=1;x.strokeRect(gx,gy,gw,gh);
 if(settings.phaseWarnTime>0){x.setLineDash([4,4]);x.strokeStyle='rgba(255,255,255,.35)';x.beginPath();x.moveTo(gx,warnY);x.lineTo(gx+gw,warnY);x.stroke();x.setLineDash([])}
 if(settings.phaseMinEnter>0){let y=sy(settings.phaseMinEnter);x.setLineDash([2,4]);x.strokeStyle=PHASE_GREY;x.lineWidth=1.5;x.beginPath();x.moveTo(gx,y);x.lineTo(gx+gw,y);x.stroke();x.setLineDash([])}
 x.strokeStyle='#fff';x.lineWidth=2.5;x.beginPath();pts.forEach((p,i)=>i?x.lineTo(tx(p.t),sy(p.m)):x.moveTo(tx(p.t),sy(p.m)));x.stroke();
 for(let m of marks){let mx=tx(m.t);if(m.type==='deny'){x.fillStyle=PHASE_GREY;x.beginPath();x.moveTo(mx,gy-10);x.lineTo(mx-5,gy-2);x.lineTo(mx+5,gy-2);x.fill()}else if(m.type==='on'){x.fillStyle='#67d9ff';x.beginPath();x.moveTo(mx,gy-10);x.lineTo(mx-5,gy-2);x.lineTo(mx+5,gy-2);x.fill()}else if(m.type==='off'){x.fillStyle='#8d99a7';x.beginPath();x.moveTo(mx,gy-2);x.lineTo(mx-5,gy-10);x.lineTo(mx+5,gy-10);x.fill()}else{x.strokeStyle='#ff4f5e';x.lineWidth=3;x.beginPath();x.moveTo(mx-5,gy+gh-10);x.lineTo(mx+5,gy+gh);x.moveTo(mx+5,gy+gh-10);x.lineTo(mx-5,gy+gh);x.stroke()}}
 x.strokeStyle='#67d9ff';x.lineWidth=2;x.beginPath();x.moveTo(tx(now),gy);x.lineTo(tx(now),gy+gh);x.stroke();
 x.fillStyle='#8d99a7';x.font='11px system-ui';x.fillText('meter',gx,gy+gh+13);x.textAlign='right';x.fillText(`${total.toFixed(1)}s loop`,gx+gw,gy+gh+13);x.textAlign='left';
 // Frog at the playhead, drawn as in the game: ghost while phasing (flickering when low), meter arc, a grey pop on running dry.
 let frog=pvFrog(3,68,66);frog.phaseState={meter:cur.m,on:cur.on,lock:cur.lock?1:0,wait:0};drawPlayer(frog,x);
 let dry=marks.filter(m=>m.type==='dry'&&m.t<=now).at(-1),k=dry?clamp((now-dry.t)/.35,0,1):1;if(k<1){x.save();x.globalAlpha=1-k;x.strokeStyle=PHASE_GREY;x.lineWidth=4*(1-k)+.5;x.beginPath();x.arc(68,66,28*(1+k*.8),0,TAU);x.stroke();x.restore()}
 let low=cur.on&&cur.m*phaseRunTime()<=settings.phaseWarnTime+1e-9;
 x.fillStyle=cur.lock?'#ff8b8b':cur.on?'#fff':'#8d99a7';x.font='bold 12px system-ui';x.textAlign='center';x.fillText(cur.cool?'COOLDOWN':cur.lock?'EXHAUSTED':cur.on?(low?'PHASING · LOW':'PHASING'):cur.wait?'REFILL DELAY':cur.m<1?'REFILLING':'READY',68,138);x.textAlign='left';
 x.fillStyle='#ddd';x.font='12px system-ui';
 [`${GUARD_INFO[settings.guardRecharge]}: full meter ${phaseRunTime().toFixed(2)}s · refills in ${settings.guardRegenTime}s${guardRegenDelay()?` after ${guardRegenDelay()}s solid`:''} · releasing is free`,`Running dry: forced solid, ${guardCool()?`${settings.guardCooldown}s cooldown`:`Exhausted ${settings.guardBreakTime}s`} · entry needs ${settings.phaseMinEnter?Math.round(settings.phaseMinEnter*100)+'% meter':'any meter'}`,`Flicker ${settings.phaseWarnTime?`in the last ${settings.phaseWarnTime}s`:'off'} · move ${settings.phaseMoveScale?Math.round(settings.phaseMoveScale*100)+'%':'rooted'} while phasing · no Push or charge`,`Pushes pass through · knockback: ${settings.phaseDuringKnockback?'can phase mid-slide':'presses ignored'} · safe exit ${settings.phaseSafeExit?'on':'off'}`].forEach((s,i)=>x.fillText(s,8,160+i*18));
 x.fillStyle='#8d99a7';x.font='11px system-ui';x.fillText('▲ press (grey: refused) · ▼ release · ✕ dry · dashes: flicker · dots: min',150,146)
}
// Crossing preview: the avenue in cross-section, north kerb on the left, with live traffic at its real speeds and spacing.
// A frog phases off the kerb at phaseMoveScale of top speed; the dashed line is where a full meter runs out.
function drawPhaseCrossPreview(){
 let c=$('#phaseCrossPreview'),x=c.getContext('2d'),HALF=MAIN_ROAD_HALF,s=440/(2*HALF+40),speed=settings.moveSpeed*settings.phaseMoveScale,dur=phaseRunTime(),reach=speed*dur,top=26,bot=134,vh=(bot-top)/s/2,now=performance.now()*.001,start=.4,loop=start+dur+1.2,t=now%loop,el=clamp(t-start,0,dur);
 x.clearRect(0,0,500,200);x.fillStyle='#13161a';x.fillRect(0,0,500,200);
 x.font='bold 12px system-ui';x.fillStyle='#eee';x.fillText(`Crossing on a full meter · ${Math.round(speed)}u/s while phasing · dashed: meter runs out`,8,17);
 x.save();x.beginPath();x.rect(0,top,500,bot-top);x.clip();x.translate(250,(top+bot)/2);x.scale(s,s);
 x.fillStyle=PAL.sidewalk;x.fillRect(-HALF-400,-vh,800+2*HALF,2*vh);x.fillStyle=PAL.road;x.fillRect(-HALF,-vh,2*HALF,2*vh);
 if(MEDIAN_HALF){x.fillStyle=PAL.median;x.fillRect(-MEDIAN_HALF,-vh,2*MEDIAN_HALF,2*vh)}
 x.fillStyle=PAL.sportTint;for(let sign of [-1,1])x.fillRect(sign*MAIN_LANES[0]-LANE_WIDTH/2,-vh,LANE_WIDTH,2*vh);
 x.strokeStyle=PAL.laneMark;x.lineWidth=3;x.setLineDash([24,18]);x.beginPath();for(let sign of [-1,1])for(let k of [0,1]){let u=sign*(MAIN_LANES[k]+LANE_WIDTH/2);x.moveTo(u,-vh);x.lineTo(u,vh)}x.stroke();x.setLineDash([]);
 // Northern lanes run one way and southern the other; each lane's vehicles keep its real speed and spawn spacing.
 MAIN_LANES.forEach((o,k)=>{for(let sign of [-1,1]){let lane={kind:MAIN_TRAFFIC,sport:k===0},v=laneSpeed(lane),gap=Math.max(laneBaseInterval(lane)*v,TRUCK_LENGTH),off=previewRand(k*7+sign+3)*gap,head=((now*v+off)%gap+gap)%gap;for(let y=-vh-CAR_LENGTH+head-gap;y<vh+CAR_LENGTH;y+=gap)drawVehicle(x,{x:sign*o,y:sign>0?y:-y,angle:sign>0?Math.PI/2:-Math.PI/2,type:lane.sport?'sport':'car'})}});
 let endU=-HALF+reach;if(reach>0&&endU<HALF+180){x.strokeStyle='#fff';x.lineWidth=4;x.setLineDash([10,8]);x.beginPath();x.moveTo(endU,-vh);x.lineTo(endU,vh);x.stroke();x.setLineDash([])}
 let frog=pvFrog(2,-HALF+speed*el,0);frog.fx=1;frog.fy=0;frog.phaseState={meter:1-el/dur,on:t>=start&&el<dur,lock:0,wait:t<start?0:1};drawPlayer(frog,x);
 x.restore();
 let edge=-HALF+reach,lanes=0;for(let sign of [-1,1])for(let o of MAIN_LANES){let a=sign*o-LANE_WIDTH/2;lanes+=clamp((edge-a)/LANE_WIDTH,0,1)}
 x.font='12px system-ui';x.fillStyle='#ddd';
 let first=!speed?'Rooted while phasing: cars and pushes pass through you, but you cannot cross':reach>=2*HALF?`Full meter: ${Math.round(reach)}u · clears the whole ${Math.round(2*HALF)}u avenue`:`Full meter: ${Math.round(reach)}u ≈ ${lanes.toFixed(1)} of 6 lanes${MEDIAN_HALF&&edge>=MEDIAN_HALF?' + median':''} (avenue ${Math.round(2*HALF)}u)`;
 [first,`Walking across solid takes ${(2*HALF/settings.moveSpeed).toFixed(1)}s · a fully phased crossing needs ${speed?(2*HALF/speed).toFixed(1)+'s':'—'} of meter`,'Solid again inside a car is a death: plan where the meter runs out'].forEach((line,i)=>x.fillText(line,8,154+i*18))
}
function knockbackTime(force){let stop=Math.min(settings.knockbackStopSpeed,force-.001);return force>stop?Math.log(force/stop)/KNOCKBACK_FRICTION:0}
// A standing push's slide from above: straight (no input), and held fully to either side, turning at most
// knockbackSteerRate toward the input. Steering bends the slide without adding speed.
function steerPath(side){let kx=pushForceFor(0),ky=0,x=0,y=0,dt=STEP,pts=[{x,y}],ix=0,iy=side;for(let t=0;t<5&&len(kx,ky)>settings.knockbackStopSpeed;t+=dt){if(side){let r=turnToward(kx,ky,ix,iy,settings.knockbackSteerRate*Math.PI/180*dt);kx=r.x;ky=r.y}let d=Math.exp(-KNOCKBACK_FRICTION*dt);kx*=d;ky*=d;x+=kx*dt;y+=ky*dt;pts.push({x,y})}return pts}
function drawSteerPreview(){
 let x=$('#steerPreview').getContext('2d'),paths=[[0,'#f6c85f'],[-1,'#67d9ff'],[1,'#67d9ff']].map(([side,color])=>({pts:steerPath(side),color})),straight=paths[0].pts.at(-1).x||1,sc=Math.min(1.1,300/straight),ox=40,oy=75;
 x.clearRect(0,0,500,150);x.fillStyle='#13161a';x.fillRect(0,0,500,150);
 for(let {pts,color} of paths){x.strokeStyle=color;x.lineWidth=4;x.beginPath();pts.forEach((p,i)=>i?x.lineTo(ox+p.x*sc,oy+p.y*sc):x.moveTo(ox+p.x*sc,oy+p.y*sc));x.stroke();let e=pts.at(-1);x.fillStyle=color;x.beginPath();x.arc(ox+e.x*sc,oy+e.y*sc,5,0,TAU);x.fill()}
 {let r=PLAYER_R*sc;x.save();x.translate(ox,oy);x.strokeStyle=colors[1];x.lineWidth=2;x.beginPath();x.arc(0,0,r,0,TAU);x.stroke();x.translate(0,AV_FOOT*r);avDraw(x,{sp:'cat',color:colors[1],view:'side',flip:-1,pose:'knock',t:0,r,tilt:-.3});x.restore()}
 let end=paths[1].pts.at(-1),prev=paths[1].pts.at(-2)||end,bend=Math.round(Math.abs(Math.atan2(end.y-prev.y,end.x-prev.x))*180/Math.PI),dist=Math.round(len(end.x,end.y));
 x.fillStyle='#eee';x.font='12px sans-serif';x.fillText(`standing push · ${knockbackTime(pushForceFor(0)).toFixed(2)}s slide · ${Math.round(straight)}u straight`,8,16);
 x.fillStyle='#8d99a7';x.fillText(settings.knockbackSteerRate?`Gold: no input · blue: held fully sideways · bends up to ${bend}°, ends ${dist}u away`:'Steering off: the slide cannot be bent',8,140)
}
