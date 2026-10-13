function selectMenu(i,src){let bs=$$('#mainButtons button');menuSel=(i+bs.length)%bs.length;bs.forEach((b,k)=>b.classList.toggle('sel',k===menuSel));if(src==='key'||src==='pad'){lookAt.t=-1e9;beep(520,.04,'triangle',.03)}}
function menuAction(id){beep(660,.07,'triangle',.04);if(id==='play')bootEnter();else if(id==='binds')openKeybinds('menu');else if(id==='settings'){show('settings');bindSettings()}else openAudio('menu')}
function goMainMenu(){if(bootResume())return;bootLeave();toggleTips(false);toggleControls(false);updateLogStatus();show('mainMenu');selectMenu(menuSel);drawBackdrop()}
function startMainMenu(){mm.t0=performance.now();mm.last=mm.t0;mm.gag={next:3+Math.random()*2,car:null,ped:{state:'stand',t:0}};mm.bursts=[];let b=$('#mainButtons');b.classList.remove('in');void b.offsetWidth;b.classList.add('in')}
// Eyes ease toward the look target; returns the avDraw look vector for a critter whose head is at (hx, hy) on screen.
function mmLook(id,hx,hy){let tg=lookTarget(),cur=mm.look[id]??=[0,0],want=[0,0];if(tg){let dx=tg.x-hx,dy=tg.y-hy,d=Math.hypot(dx,dy)||1,q=Math.min(1,d/160);want=[dx/d*q,dy/d*q]}cur[0]+=(want[0]-cur[0])*.12;cur[1]+=(want[1]-cur[1])*.12;return cur}
// Sizes a canvas to its box × devicePixelRatio and returns its context in CSS pixels, cleared.
function fitCanvas(c){let b=c.getBoundingClientRect(),d=renderDpr(),w=Math.max(1,Math.round(b.width*d)),h=Math.max(1,Math.round(b.height*d));if(c.width!==w||c.height!==h){c.width=w;c.height=h}let x=c.getContext('2d');x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,b.width,b.height);return{x,w:b.width,h:b.height,b}}
// X39.03: the menu's paper (cream, vignette, halftone corners) and, once the band has slid in, the band's shadowed
// fill never change, so they are drawn once per canvas size and stamped every frame.
let mmPaperC=null,mmPaperKey='';
function mmPaper(c,w,h,u,band){let key=[c.width,c.height,w,h,!!band].join();if(key===mmPaperKey)return mmPaperC;mmPaperKey=key;mmPaperC??=document.createElement('canvas');mmPaperC.width=c.width;mmPaperC.height=c.height;
 let x=mmPaperC.getContext('2d');x.setTransform(c.width/w,0,0,c.height/h,0,0);
 x.fillStyle='#f7f1e6';x.fillRect(0,0,w,h);let vg=x.createRadialGradient(w*.5,h*.5,h*.2,w*.5,h*.5,h*.95);vg.addColorStop(0,'rgba(255,255,255,0)');vg.addColorStop(1,'rgba(214,196,168,.35)');x.fillStyle=vg;x.fillRect(0,0,w,h);
 x.fillStyle='rgba(205,186,156,.28)';let gs=14*u;for(let gy=0;gy<h;gy+=gs)for(let gx=0;gx<w;gx+=gs){let d=Math.min(Math.hypot(gx,gy),Math.hypot(w-gx,h-gy))/(h*.55);if(d<1){x.beginPath();x.arc(gx+(Math.round(gy/gs)%2)*gs/2,gy,(1-d)*2.6*u,0,TAU);x.fill()}}
 if(band){x.save();band(x);x.restore()}return mmPaperC}
function mmBandFill(x,u){x.shadowColor='rgba(90,60,40,.25)';x.shadowBlur=24*u;x.shadowOffsetY=10*u;x.fillStyle='#bfe6f3';x.fill()}
function bandPath(x,top,bot){x.beginPath();top.forEach(([s,v],i)=>i?x.lineTo(s,v):x.moveTo(s,v));for(let i=bot.length-1;i>=0;i--)x.lineTo(...bot[i]);x.closePath()}
function drawMainMenu(now){let m3=is3D()&&!!UG,c=$('#mmCanvas'),{x,w,h,b}=fitCanvas(c),t=(now-mm.t0)/1000,dt=Math.min(.05,(now-mm.last)/1000),u=Math.min(w/1280,h/720);mm.last=now;
 // Paper: cream with a soft vignette and faint halftone corners.
 // The band: centre C, along the band's angle, half-thickness T, torn edges from seeded noise; it slides in along itself.
 let e=1-(1-Math.min(1,t/.7))**3,ca=Math.cos(MM_ANGLE),sa=Math.sin(MM_ANGLE),T=h*.21,L=w/ca+260*u,slide=(1-e)*w*1.25,C={x:w*.5-slide*ca,y:h*.56-slide*sa},step=20*u,n=Math.ceil(L/step)+1,top=[],bot=[];
 for(let i=0;i<n;i++){let s=-L/2+i*step,j1=(hash01(i)-.5)*12*u-(hash01(i+500)>.86?hash01(i+900)*18*u:0),j2=(hash01(i+77)-.5)*12*u-(hash01(i+600)>.88?hash01(i+1200)*16*u:0);top.push([s,-T-j1]);bot.push([s,T+j2])}
 let toScreen=(s,v)=>({x:C.x+ca*s-sa*v,y:C.y+sa*s+ca*v});
 let band=e>=1;x.drawImage(mmPaper(c,w,h,u,band&&(y=>{y.translate(C.x,C.y);y.rotate(MM_ANGLE);bandPath(y,top,bot);mmBandFill(y,u)})),0,0,w,h);
 x.save();x.translate(C.x,C.y);x.rotate(MM_ANGLE);bandPath(x,top,bot);
 if(!band){x.save();mmBandFill(x,u);x.restore()}
 // X39.04: in 3D the band is a window onto the live town (menuBand3D renders it on the world canvas behind).
 if(m3){x.save();x.globalCompositeOperation='destination-out';x.fillStyle='#000';x.globalAlpha=1;x.fill();x.restore()}else{x.save();x.clip();drawMenuTown(x,t,L,T,u);x.restore()}
 x.lineWidth=3*u;x.strokeStyle='rgba(255,255,255,.7)';x.stroke();x.restore();
 // The gag: a taxi along the band's road bonks a little critter standing on it, who flies off and drops back later.
 let g=mm.gag,laneV=T*.62,pedS=(w*.6-C.x)/ca,pr=13*u,others3=[0,1,2,3].filter(i=>i!==HERO);g.next-=dt;if(!g.car&&g.next<=0&&g.ped.state==='stand')g.car={s:-L/2-80*u};
 if(g.car){g.car.s+=560*u*dt;if(g.ped.state==='stand'&&g.car.s+44*u>=pedS-pr){g.ped={state:'fly',t:0,s:pedS,v:laneV,vs:320*u,vv:-760*u,spin:0};let p=toScreen(pedS,laneV-pr*2);mm.bursts.push({x:p.x,y:p.y,t:0,seed:Math.random()*99});beep(330,.06,'square',.02);beep(196,.09,'triangle',.03,.05)}if(g.car.s>L/2+120*u){g.car=null;g.next=MM_GAG_MIN+Math.random()*(MM_GAG_MAX-MM_GAG_MIN)}}
 let ped=g.ped;ped.t+=dt;if(ped.state==='fly'){ped.s+=ped.vs*dt;ped.v+=ped.vv*dt;ped.vv+=1500*u*dt;ped.spin+=11*dt;if(ped.t>1.6)g.ped={state:'gone',t:0}}else if(ped.state==='gone'&&ped.t>1.8)g.ped={state:'drop',t:0};else if(ped.state==='drop'&&ped.t>.4)g.ped={state:'stand',t:0};ped=g.ped;
 if(m3)menuBand3D(t,w,h,C,laneV,u,pedS,pr,ped,g.car,others3[2],e);
 if(e>=1&&!m3){x.save();x.translate(C.x,C.y);x.rotate(MM_ANGLE);let pedI=[0,1,2,3].find(i=>i!==HERO),pedSp=AV_SPECIES[pedI],pedCol=colors[pedI];
 if(ped.state==='stand'||ped.state==='drop'){let k=ped.state==='drop'?ped.t/.4:1,v=laneV-(1-k*k)*T*1.6;x.save();bandPath(x,top,bot);x.clip();x.fillStyle='rgba(30,20,40,.18)';x.beginPath();x.ellipse(pedS,laneV+2*u,pr*.8*(.5+.5*k),pr*.25,0,0,TAU);x.fill();x.restore();x.save();x.translate(pedS,v);avDraw(x,{sp:pedSp,color:pedCol,view:'front',pose:'idle',t:t*1.3,r:pr,seed:5});x.restore()}
 else if(ped.state==='fly'){x.save();x.translate(ped.s,ped.v);avDraw(x,{sp:pedSp,color:pedCol,view:'front',pose:'knock',t,r:pr,spin:ped.spin,face:'horror'});x.restore()}
 if(g.car)drawVehicle(x,{x:g.car.s,y:laneV,angle:0,type:'car'},.95*u);
 x.restore()}
 for(let q of mm.bursts){q.t+=dt;x.save();x.translate(q.x,q.y);drawComic(x,{word:'BONK!',fill:'#fff3c4',ink:'#ff6a3d',seed:q.seed,tilt:-.12},22*u,Math.min(1,q.t/.8));x.restore()}mm.bursts=mm.bursts.filter(q=>q.t<.8);
 // Debris: torn ears, a tail, a button eye and a tiny taxi, spinning and bobbing.
 let deb=[{k:'ear',x:.17,y:.15,sp:.9,c:colors[(HERO+1)%4]},{k:'eye',x:.13,y:.87,sp:-1.3},{k:'tail',x:.45,y:.91,sp:.7,c:colors[(HERO+3)%4]},{k:'taxi',x:.9,y:.2,sp:.35},{k:'ear',x:.04,y:.6,sp:-.8,c:colors[HERO]}];
 deb.forEach((d,i)=>{x.save();x.translate(d.x*w,d.y*h+Math.sin(t*1.4+i*1.7)*7*u);x.rotate(t*d.sp+i);x.scale(u*1.2,u*1.2);drawDebris(x,d);x.restore()});
 // The other three critters tumble around the band; the hero stands on its lower edge.
 let others=[0,1,2,3].filter(i=>i!==HERO),spots=[{x:.08,y:.34,r:.05,spin:t*.55},{x:.55,y:.76,r:.07,spin:Math.sin(t*1.1)*.12,stand:true},{x:.67,y:.15,r:.042,spin:-t*.7}];
 others.forEach((i,k)=>{if(m3&&k===2)return;let s=spots[k],r=s.r*h,px=s.x*w-(1-e)*w*.6,py=s.y*h+(s.stand?0:Math.sin(t*1.3+k*2)*6*u);if(s.stand){x.fillStyle='rgba(60,40,30,.2)';x.beginPath();x.ellipse(px,py+3*u,r*.8,r*.22,0,0,TAU);x.fill()}x.save();x.translate(px,py);avDraw(x,{sp:AV_SPECIES[i],color:colors[i],view:'front',pose:s.stand?'idle':'knock',t:t+k,r,seed:k,spin:s.spin,look:mmLook(i,b.left+px,b.top+py-r*1.8)});x.restore()});
 {let r=h*.095,u0=(w*.27-C.x)/ca,edge=toScreen(u0,T),px=edge.x,py=edge.y+r*.55;x.fillStyle='rgba(60,40,30,.22)';x.beginPath();x.ellipse(px,py+4*u,r*.95,r*.26,0,0,TAU);x.fill();x.save();x.translate(px,py);avDraw(x,{sp:AV_SPECIES[HERO],color:colors[HERO],view:'front',pose:'idle',t,r,seed:2,look:mmLook('hero',b.left+px,b.top+py-r*1.8)});x.restore()}
 // Sparkles drift up and twinkle.
 while(mm.sparks.length<26)mm.sparks.push({x:Math.random(),y:Math.random(),s:Math.random()*.8+.4,p:Math.random()*TAU});
 for(let p of mm.sparks){p.y-=dt*.018*p.s;if(p.y<-.02){p.y=1.02;p.x=Math.random()}let a=.35+.45*Math.sin(t*2.4+p.p);if(a<=0)continue;x.save();x.globalAlpha=a;x.translate(p.x*w,p.y*h);x.rotate(t*.6+p.p);x.fillStyle=p.p>3?'#fff8d0':'#ffffff';let sz=(3+p.s*4)*u;x.beginPath();for(let j=0;j<8;j++){let rr=j%2?sz*.32:sz,aa=j*Math.PI/4;x.lineTo(Math.cos(aa)*rr,Math.sin(aa)*rr)}x.closePath();x.fill();x.restore()}
 drawMenuLogo(x,w*.43,h*.16,h*.15,t)}
// The town inside the band, in the band's frame (s along it, v down across it, 0 at its centre).
function drawMenuTown(x,t,L,T,u){let sky=x.createLinearGradient(0,-T,0,T*.2);sky.addColorStop(0,'#8fd2ee');sky.addColorStop(1,'#f3f7e6');x.fillStyle=sky;x.fillRect(-L/2,-T*1.4,L,T*2.8);
 let sun=x.createRadialGradient(L*.18,-T*.55,0,L*.18,-T*.55,T*1.1);sun.addColorStop(0,'rgba(255,250,220,.95)');sun.addColorStop(1,'rgba(255,250,220,0)');x.fillStyle=sun;x.fillRect(-L/2,-T*1.4,L,T*2.8);
 x.fillStyle='rgba(255,255,255,.9)';for(let i=0;i<5;i++){let cx=((hash01(i+30)*L+t*9*u)%L)-L/2,cy=-T*(.55+hash01(i+40)*.3),k=(.7+hash01(i+50)*.6)*u;for(let [ox,oy,rr] of [[-26,4,16],[0,-6,22],[26,4,15],[8,8,16]]){x.beginPath();x.arc(cx+ox*k,cy+oy*k,rr*k,0,TAU);x.fill()}}
 let ground=T*.12;x.fillStyle='#bfe3a6';x.beginPath();x.moveTo(-L/2,ground);for(let s=-L/2;s<=L/2;s+=40*u)x.lineTo(s,ground-T*.12-Math.sin(s/(140*u))*T*.07);x.lineTo(L/2,ground);x.closePath();x.fill();
 const HC=['#ffd6e0','#ffe9b8','#c9f0d8','#d6e4ff','#f1d4ff','#ffdcc2','#fff1a8'],RC=['#e88aa0','#e6a85c','#6fb98d','#7f9fe0','#b48ad8','#e0896a','#d8b84a'];
 let period=0,hs=[];for(let i=0;i<9;i++){let hw=(78+hash01(i+5)*58)*u,hh=(70+hash01(i+15)*70)*u;hs.push({hw,hh,c:i%HC.length,gap:(14+hash01(i+25)*16)*u});period+=hw+hs[i].gap}
 let off=-((t*14*u)%period);for(let rep=-1;rep<=Math.ceil(L/period);rep++){let s0=-L/2+off+rep*period;for(let hsx of hs){let {hw,hh,c}=hsx,hx=s0,hy=ground-hh;if(hx<L/2&&hx+hw+hsx.gap>-L/2){x.lineWidth=2*u;x.strokeStyle='#6b5570';x.fillStyle=HC[c];x.beginPath();x.rect(hx,hy,hw,hh);x.fill();x.stroke();
   x.fillStyle=RC[c];x.beginPath();x.moveTo(hx-6*u,hy);x.lineTo(hx+hw/2,hy-hh*.38);x.lineTo(hx+hw+6*u,hy);x.closePath();x.fill();x.stroke();
   x.fillStyle='#fff7e0';let cols=hw>110*u?3:2,rows=hh>110*u?2:1;for(let r=0;r<rows;r++)for(let k=0;k<cols;k++){let ww=12*u,wx=hx+(k+.5)*hw/cols-ww/2,wy=hy+12*u+r*30*u;x.beginPath();x.rect(wx,wy,ww,15*u);x.fill();x.stroke()}
   x.fillStyle=RC[c];x.beginPath();x.rect(hx+hw/2-8*u,ground-24*u,16*u,24*u);x.fill();x.stroke();
   let lx=hx+hw+hsx.gap/2;x.lineWidth=3*u;x.beginPath();x.moveTo(lx,ground);x.lineTo(lx,ground-56*u);x.stroke();x.fillStyle='#fff3b0';x.beginPath();x.arc(lx,ground-58*u,5*u,0,TAU);x.fill();x.lineWidth=1.5*u;x.stroke()}s0+=hw+hsx.gap}}
 let walk=ground+T*.2;x.fillStyle=PAL.sidewalk;x.fillRect(-L/2,ground,L,walk-ground);x.fillStyle=PAL.kerbStone;x.fillRect(-L/2,walk-4*u,L,6*u);x.fillStyle=PAL.road;x.fillRect(-L/2,walk+2*u,L,T*1.5);
 x.fillStyle='rgba(255,255,255,.85)';let lane=T*.92;for(let s=-L/2-((t*40*u)%(60*u));s<L/2;s+=60*u)x.fillRect(s,lane,30*u,4*u);
 x.globalAlpha=.25;x.strokeStyle='#fff';x.lineCap='round';for(let i=0;i<7;i++){let s=-L/2+hash01(i+70)*L,v=(hash01(i+80)-.5)*T*1.8;x.lineWidth=(6+hash01(i+90)*10)*u;x.beginPath();x.moveTo(s,v);x.lineTo(s+(120+hash01(i)*160)*u,v+(hash01(i+3)-.5)*10*u);x.stroke()}x.globalAlpha=1}
// Slapstick debris for the menu, about its centre at about 40 units across.
function drawDebris(x,d){if(d.k!=='taxi'&&sprite3D(x))return drawDebris3D(x,d);x.lineJoin='round';x.lineCap='round';let ink='#4a3352';if(d.k==='ear'){x.fillStyle=d.c;x.strokeStyle=ink;x.lineWidth=2.5;x.beginPath();x.moveTo(-14,12);x.quadraticCurveTo(-16,-18,0,-22);x.quadraticCurveTo(16,-18,14,12);x.closePath();x.fill();x.stroke();x.fillStyle='#ffb3c4';x.beginPath();x.moveTo(-7,8);x.quadraticCurveTo(-8,-10,0,-13);x.quadraticCurveTo(8,-10,7,8);x.closePath();x.fill();x.fillStyle='#c8102e';x.beginPath();x.ellipse(0,12,14,5,0,0,TAU);x.fill();x.beginPath();x.arc(4,19,3,0,TAU);x.fill()}
 else if(d.k==='eye'){x.strokeStyle='#c8102e';x.lineWidth=3;x.beginPath();x.moveTo(0,12);x.quadraticCurveTo(10,22,4,30);x.stroke();x.fillStyle='#fff';x.strokeStyle=ink;x.lineWidth=2.5;x.beginPath();x.arc(0,0,13,0,TAU);x.fill();x.stroke();x.fillStyle='#2b1d33';x.beginPath();x.arc(3,-2,6,0,TAU);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(5,-4,2,0,TAU);x.fill()}
 else if(d.k==='tail'){x.strokeStyle=ink;x.lineWidth=9;x.beginPath();x.moveTo(-22,8);x.bezierCurveTo(-8,-22,8,22,22,-10);x.stroke();x.strokeStyle=d.c;x.lineWidth=5.5;x.stroke();x.fillStyle='#c8102e';x.beginPath();x.arc(-22,8,5,0,TAU);x.fill()}
 else if(d.k==='taxi')drawVehicle(x,{x:0,y:0,angle:0,type:'car'},.55)}
// FROGXEL in chunky tilted letters with a sunset gradient, a thick plum outline and a drop shadow, then the ribbon with
// the build's name between speed lines. Pops in just after the band.
function drawMenuLogo(x,cx,cy,fs,t){let k=clamp((t-.2)/.5,0,1);if(k<=0)return;let pop=easeOutBack(k),word='FROGXEL',plum='#4a2252';
 x.save();x.globalAlpha=Math.min(1,k*2);x.translate(cx,cy);x.scale(pop,pop);x.font=`900 ${fs}px "Arial Black","Segoe UI Black",Impact,system-ui,sans-serif`;x.textBaseline='middle';x.textAlign='center';x.lineJoin='round';
 let ws=[...word].map(ch=>x.measureText(ch).width*.94),tw=ws.reduce((a,b)=>a+b,0),lx=-tw/2;
 [...word].forEach((ch,i)=>{let ox=lx+ws[i]/2,oy=Math.sin(t*2+i*.7)*fs*.02-Math.sin(i/(word.length-1)*Math.PI)*fs*.08,rot=(i%2?.05:-.05)+Math.sin(t*1.3+i)*.015;lx+=ws[i];x.save();x.translate(ox,oy);x.rotate(rot);
  x.fillStyle=plum;x.strokeStyle=plum;x.lineWidth=fs*.2;x.strokeText(ch,fs*.05,fs*.09);x.fillText(ch,fs*.05,fs*.09);x.strokeText(ch,0,0);
  let gr=x.createLinearGradient(0,-fs*.45,0,fs*.45);gr.addColorStop(0,'#fff27a');gr.addColorStop(.45,'#ffc83a');gr.addColorStop(1,'#ff6a2a');x.fillStyle=gr;x.fillText(ch,0,0);x.lineWidth=fs*.025;x.strokeStyle='rgba(255,255,255,.55)';x.strokeText(ch,-fs*.01,-fs*.015);x.restore()});
 let name='VOTE FOR ME!',rs=fs*.25,ry=fs*.74;x.font=`900 ${rs}px system-ui,sans-serif`;let rw=x.measureText(name).width+rs*1.6,rh=rs*1.7;x.save();x.translate(0,ry);x.rotate(-.03);
 let tail=dir=>{x.fillStyle='#1e7f8c';x.beginPath();x.moveTo(dir*rw/2,-rh*.3);x.lineTo(dir*(rw/2+rh*.9),-rh*.3);x.lineTo(dir*(rw/2+rh*.6),rh*.2);x.lineTo(dir*(rw/2+rh*.9),rh*.7);x.lineTo(dir*rw/2,rh*.7);x.closePath();x.fill();x.lineWidth=fs*.025;x.strokeStyle=plum;x.stroke()};
 tail(-1);tail(1);x.fillStyle=plum;x.beginPath();x.roundRect(-rw/2+fs*.03,-rh/2+fs*.05,rw,rh,rs*.3);x.fill();x.fillStyle='#2fb5c6';x.beginPath();x.roundRect(-rw/2,-rh/2,rw,rh,rs*.3);x.fill();x.lineWidth=fs*.03;x.strokeStyle=plum;x.stroke();
 x.fillStyle=plum;x.textAlign='center';x.textBaseline='middle';x.fillText(name,rs*.06,rs*.1);x.fillStyle='#fff';x.fillText(name,0,0);x.restore();
 x.strokeStyle=plum;x.lineCap='round';x.lineWidth=fs*.07;let sl=(sx,sy,len)=>{x.beginPath();x.moveTo(sx,sy);x.lineTo(sx+len,sy);x.stroke()},edge=rw/2+rh*1.2;
 sl(edge,ry-rh*.25,fs*.9);sl(edge+fs*.25,ry+rh*.3,fs*.55);sl(-edge-fs*.6,ry-rh*.25,fs*.6);sl(-edge-fs*.35,ry+rh*.3,fs*.35);
 x.restore()}
function tipsOpen(){return $('#tipsOverlay').classList.contains('open')}
function toggleTips(open){let o=$('#tipsOverlay');if(!o)return;let want=open??!tipsOpen();if(want===tipsOpen())return;if(want)toggleControls(false);o.classList.toggle('open',want);if(want)drawTipIcons();beep(want?700:500,.05,'triangle',.03)}
// X38.08 Controls overlay (character select: C, a pad's Y or the button): one row per action with a small animated
// icon and its keys for Keyboard 1, Keyboard 2 and the gamepad, read from the current bindings. Columns of joined
// devices are highlighted. Its button opens the Key Bindings page, which returns here.
function controlsOpen(){return $('#controlsOverlay').classList.contains('open')}
function toggleControls(open){let o=$('#controlsOverlay');if(!o)return;let want=open??!controlsOpen();if(want===controlsOpen())return;if(want)toggleTips(false);o.classList.toggle('open',want);if(want)renderControls();beep(want?700:500,.05,'triangle',.03)}
const CTL_ROWS=[
 {ico:'move',name:'Move',desc:()=>'',kb:i=>keysets[i].glyphs.move,pad:['L-Stick']},
 {ico:'push',name:'Push/Dash',desc:()=>(settings.pushChargeEnabled?'Hold to charge, release to lunge':'Shove')+(settings.grabDashScale>0?' · dashes while grabbing':' · throws while grabbing'),kb:i=>keysets[i].glyphs.push,pad:['A']},
 {ico:'block',name:'Block',tag:'Loadout',desc:()=>(settings.blockMoveScale>0?'Hold, walk slowly':'Hold')+(shieldsCars()?' · cars smash on it (costs stamina)':'')+' · tap on impact to parry'+(guardCue14()?' · a cracked shield over your head won\'t take a push':''),kb:i=>keysets[i].glyphs.ability,pad:()=>[settings.blockPadButton?'R2':'R1']},
 {ico:'phase',name:'Phase',tag:'Loadout',desc:()=>(shieldsCars()&&settings.blockCarCost>0?'Hold · pass through critters and cars (each car costs stamina)':'Hold · pass through critters and cars')+(guardCue14()?' · a grey ghost over your head: not yet':''),kb:i=>keysets[i].glyphs.ability,pad:()=>[settings.phasePadButton?'R2':'R1']},
 {ico:'light',name:()=>settings.attackMode==='split'?'Light':'Attack',desc:()=>({tap:'Tap for a quick slap · hold for a big bonk',heavy:'A slow, big bonk',split:'A quick slap'})[settings.attackMode],kb:i=>[keyGlyph(keysets[i].light)],pad:['X']},
 {ico:'heavy',name:'Heavy',show:()=>settings.attackMode==='split',desc:()=>'A slow, big bonk',kb:i=>[keyGlyph(keysets[i].heavy)],pad:['Y']},
 {ico:'grab',name:'Grab',desc:()=>grabSnapOn()?`Throws at once: aim with the stick while you swing them${settings.grabGuardOnly?' · only on a guarding, Broken, Exhausted or stunned critter':''}${settings.snapCounter?' · grabbed: Grab at once to counter':''}`:grabNone()?'Picks up body parts and the crown; press again to throw · critters can\'t be grabbed':`Again to throw${settings.grabDashScale>0?' · Push/Dash with them':''} · mash any button to break free${settings.grabGuardOnly?' · only on a guarding, Broken, Exhausted or stunned critter':''}`,kb:i=>[keyGlyph(keysets[i].grab)],pad:['B','L1']},
 {ico:'taunt',name:'Taunt',desc:()=>settings.tauntLevel<=0?'Off in Settings':(settings.tauntLevel>=2?'Trash-talk a rival (bleeped)':'Pull a cheeky face')+(settings.tauntMoveSlow<1?' on the move':'')+(tauntRewardsOn()?' · finish it to get pumped':' · leaves you open'),kb:i=>keysets[i].glyphs.taunt,pad:['D-pad']},
 {ico:'pause',name:'Pause',desc:()=>'',kb:()=>['Esc'],pad:['Start']}];
function renderControls(){let on=i=>joined.some(j=>j.type==='keyboard'&&j.keyset===i)?' on':'',padOn=joined.some(j=>j.type==='pad')?' on':'',val=v=>typeof v==='function'?v():v;
 $('#ctlTable').innerHTML=`<div class="ctl-row ctl-head"><span></span><span></span><span class="ctl-col${on(0)}">${keysets[0].short}<small>${moveName(keyBinds[0])}</small></span><span class="ctl-col${on(1)}">${keysets[1].short}<small>${moveName(keyBinds[1])}</small></span><span class="ctl-col${padOn}">Gamepad<small>Standard</small></span></div>`+
 CTL_ROWS.filter(r=>!r.show||r.show()).map(r=>`<div class="ctl-row"><canvas class="ctl-ico" data-ico="${r.ico}" width="112" height="112"></canvas><div class="ctl-name"><b>${val(r.name)}${r.tag?`<em>${r.tag}</em>`:''}</b><span>${r.desc()}</span></div><span class="ctl-col${on(0)}">${keycaps(r.kb(0))}</span><span class="ctl-col${on(1)}">${keycaps(r.kb(1))}</span><span class="ctl-col${padOn}">${keycaps(val(r.pad),true)}</span></div>`).join('')}
// Control icons: little looping scenes in the game's own drawing.
function drawControlIcons(t){for(let c of $$('canvas.ctl-ico')){let x=c.getContext('2d'),ico=c.dataset.ico;x.setTransform(c.width/112,0,0,c.height/112,0,0);x.clearRect(0,0,112,112);x.save();x.beginPath();x.roundRect(0,0,112,112,18);x.clip();
  let ground=col=>{x.fillStyle=col;x.fillRect(0,0,112,112)},crit=(sp,col,cx,fy,r,o={})=>{x.save();x.translate(cx,fy);avDraw(x,{sp,color:col,view:o.view||'front',pose:o.pose||'idle',t,r,flip:o.flip||1,face:o.face,walk:o.walk,phase:o.phase,charge:o.charge,full:o.full});x.restore()};
  if(ico==='move'){ground(PAL.land);let px=56+Math.sin(t*1.6)*22,fl=Math.cos(t*1.6)>=0?1:-1;crit('frog',colors[2],px,100,22,{view:'side',pose:'walk',walk:1,phase:t*12,flip:fl})}
  else if(ico==='push'){ground(PAL.land);let k=(t%1.6)/1.6;if(k<.55)crit('penguin',colors[3],38,100,22,{view:'side',pose:'charge',charge:k/.55,full:k>.5});else{crit('penguin',colors[3],44,100,22,{view:'side',pose:'push'});x.strokeStyle='#fff';x.lineCap='round';let a=1-(k-.55)/.45;for(let i=0;i<3;i++){x.globalAlpha=a*(.45+.25*i);x.lineWidth=5;x.beginPath();x.arc(66,62,12+i*11+(1-a)*10,-.8,.8);x.stroke()}x.globalAlpha=1}}
  else if(ico==='block'){ground(PAL.land);crit('rat',colors[0],56,100,22,{pose:'block'});let k=(t%1.4)/1.4;x.lineWidth=5;x.strokeStyle='#fff';x.beginPath();x.arc(56,62,44,0,TAU);x.stroke();if(k<.3){x.globalAlpha=1-k/.3;x.strokeStyle=PARRY_GOLD;x.lineWidth=7;x.beginPath();x.arc(56,62,44+k*20,0,TAU);x.stroke();x.globalAlpha=1}}
  else if(ico==='phase'){ground(PAL.road);x.globalAlpha=.6;crit('cat',colors[1],56,102,22);x.globalAlpha=1;drawVehicle(x,{x:((t*60)%200)-44,y:70,angle:0,type:'car'},.7);x.globalAlpha=.35;crit('cat',colors[1],56,102,22);x.globalAlpha=1}
  else if(ico==='light'){ground(PAL.land);let hit=(t%.8)<.25;crit('cat',colors[1],32,100,19,{view:'side',pose:hit?'jab':'idle'});crit('frog',colors[2],84,100,18,{face:hit?'annoyed':undefined});if(hit){x.fillStyle='#fff';x.strokeStyle=PAL.ink;x.lineWidth=2;x.beginPath();for(let j=0;j<10;j++){let rr=j%2?5:12,aa=j*Math.PI/5;x.lineTo(62+Math.cos(aa)*rr,58+Math.sin(aa)*rr)}x.closePath();x.fill();x.stroke()}}
  else if(ico==='heavy'){ground(PAL.land);let k=(t%1.8)/1.8,pose=k<.45?'windup':k<.65?'swing':'idle';crit('rat',colors[0],32,100,20,{view:'side',pose});crit('penguin',colors[3],84,100,18,{face:k>=.45&&k<.9?'horror':undefined});if(k>=.45&&k<.9){x.save();x.translate(76,30);drawComic(x,{word:'BONK!',fill:'#fff3c4',ink:'#ff6a3d',seed:3,tilt:-.1},17,(k-.45)/.45);x.restore()}}
  else if(ico==='grab'){ground(PAL.land);let k=(t%2)/2;if(k<.35){crit('frog',colors[2],32,100,20,{view:'side',pose:'reach'});crit('cat',colors[1],82,100,18)}else{crit('cat',colors[1],64,100,18,{pose:'held'});crit('frog',colors[2],38,100,20,{view:'side',pose:'hold'})}}
  else if(ico==='taunt'){ground(PAL.land);let k=(t%1.6)/1.6;crit('cat',colors[1],38,100,20,{face:'annoyed'});if(k>.1){x.save();x.translate(70,40);drawSpeech(x,{t:(k-.1)*1.6,text:settings.tauntLevel>=2?'#@%!':'NYAH!'},colors[1],.75);x.restore()}}
  else if(ico==='pause'){ground('#efe7d8');x.fillStyle=PAL.ink;x.beginPath();x.roundRect(36,32,14,48,5);x.roundRect(62,32,14,48,5);x.fill()}
  x.restore()}}
// X38.08 card critter: the in-game model, full body, front view. Idle glances around; ready cheers and bounces; an
// empty slot is a grey silhouette that bobs.
function drawCardCritter(c,t){let {x,w,h}=fitCanvas(c);if(w<4)return;let slot=+c.dataset.slot,sp=c.dataset.sp,st=c.dataset.state,r=Math.min(h*.3,w*.32),fy=h*.95-r*.25,col=colors[slot],bounce=st==='ready'?Math.abs(Math.sin(t*5.5))*r*.2:st==='sil'?Math.sin(t*1.8+slot)*r*.05:0;
 let cl=st==='idle'?[Math.sin(t*.6+slot)*.6,Math.sin(t*.9+slot*2)*.25]:[0,0];if(is3D()&&UG)drawCritter3D(x,0,0,w,h,w/2,fy-bounce,r*.98,{sp,color:st==='sil'?'#b9b1a6':col,pose:st==='ready'?'knock':'idle',t:t+slot,seed:slot,look:cl,face:st==='ready'?'happy':null});
 else{x.save();x.translate(w/2,fy-bounce);avDraw(x,{sp,color:st==='sil'?'#b9b1a6':col,view:'front',pose:st==='ready'?'knock':'idle',t:t+slot,r,seed:slot,look:cl});x.restore()}
 if(st==='sil'){x.save();x.globalCompositeOperation='source-atop';x.fillStyle='rgba(200,191,178,.92)';x.fillRect(0,0,w,h);x.restore()}
 x.save();x.globalCompositeOperation='destination-over';let k=1-bounce/(r*.6);x.fillStyle='rgba(60,40,30,.16)';x.beginPath();x.ellipse(w/2,fy+2,r*.9*k,r*.24*k,0,0,TAU);x.fill();x.restore()}
// The start circle's liquid: green rising from the bottom with a moving wave while a hold runs; a low slosh invites a
// hold once the match can start.
function drawStartCircle(t){let c=$('#startCanvas'),{x,w,h}=fitCanvas(c),on=!$('#startBtn').disabled;if(!on||w<4)return;let lvl=Math.max(.1+.02*Math.sin(t*2),holdK),amp=lvl>=1?0:h*.035;
 x.save();x.beginPath();x.arc(w/2,h/2,w/2,0,TAU);x.clip();for(let layer=0;layer<2;layer++){let y0=h*(1-lvl),ph=t*(layer?3:4.5)+layer*2;x.beginPath();x.moveTo(0,h);for(let px=0;px<=w;px+=3)x.lineTo(px,y0+Math.sin(px/w*TAU*1.4+ph)*amp*(layer?.7:1));x.lineTo(w,h);x.closePath();
  if(layer){let g=x.createLinearGradient(0,y0,0,h);g.addColorStop(0,'#86e89a');g.addColorStop(1,'#37b85a');x.fillStyle=g}else x.fillStyle='rgba(98,218,121,.4)';x.fill()}x.restore()}
// X38.08 Key Bindings page, opened from the main menu or the Controls overlay and returning there. Rows are actions,
// columns Keyboard 1 and 2 (rebindable) and the gamepad (fixed, except the Block and Phase buttons, R1 or R2). Arrows,
// either keyboard's moves, the D-pad or a click select; Enter, Space, Push or A rebinds (then the next key binds; Esc
// cancels). A key already used anywhere swaps with the edited one; reserved keys are refused. Holding Backspace (or
// the button) for KB_HOLD restores the defaults. Esc, Ability or B goes back.
const KB_ROWS=[['up','Move up'],['down','Move down'],['left','Move left'],['right','Move right'],['push','Push/Dash'],['ability','Block / Phase'],['light','Light'],['heavy','Heavy'],['grab','Grab'],['taunt','Taunt']],KB_PAD={up:'L-Stick',down:'L-Stick',left:'L-Stick',right:'L-Stick',push:'A',light:'X',heavy:'Y',grab:'B · L1',taunt:'D-pad'},KB_HOLD=1;
let kbSel={r:0,c:0},kbListen=null,kbFrom='menu',kbHold={on:false,t0:0,done:false},kbMouseHold=false;
function kbCols(r){return KB_ROWS[r][0]==='ability'?4:2}
function openKeybinds(from){kbFrom=from;kbSel={r:0,c:0};kbListen=null;toggleControls(false);toggleTips(false);show('keybinds');renderKeybinds()}
function closeKeybinds(){kbListen=null;if(kbFrom==='join'){show('join');renderJoin();toggleControls(true)}else goMainMenu();beep(500,.05,'triangle',.03)}
function renderKeybinds(){let cell=(r,c,inner,cls='')=>`<button type="button" class="kb-cell${cls}${kbSel.r===r&&kbSel.c===c?' sel':''}" data-r="${r}" data-c="${c}">${inner}</button>`;
 $('#kbTable').innerHTML=`<span></span><span class="kb-colh">${keysets[0].short}</span><span class="kb-colh">${keysets[1].short}</span><span class="kb-colh">Gamepad</span>`+KB_ROWS.map(([a,label],r)=>{let kb=c=>kbListen&&kbListen.set===c&&kbListen.action===a?cell(r,c,'<i class="key wide">Press a key…</i>',' listen'):cell(r,c,`<i class="key${keyGlyph(keyBinds[c][a]).length>1?' wide':''}">${keyGlyph(keyBinds[c][a])}</i>`);
  let pad=a==='ability'?`<span class="kb-pad">${cell(r,2,`Block <i class="key">${settings.blockPadButton?'R2':'R1'}</i>`,' seg')}${cell(r,3,`Phase <i class="key">${settings.phasePadButton?'R2':'R1'}</i>`,' seg')}</span>`:`<span class="kb-pad fixed">${keycaps(KB_PAD[a].split(' · '),true)}</span>`;
  if(a==='heavy'&&settings.attackMode!=='split')return `<span class="kb-label off">${label} <small>(Split only)</small></span>${kb(0).replace('kb-cell','kb-cell off')}${kb(1).replace('kb-cell','kb-cell off')}${pad.replace('kb-pad','kb-pad off')}`;
  if(a==='light'&&settings.attackMode!=='split')label=settings.attackMode==='tap'?'Attack (tap/hold)':'Attack (Heavy)';
  return `<span class="kb-label">${label}</span>${kb(0)}${kb(1)}${pad}`}).join('')}
function kbNav(m){if(m==='act'){kbActivate();return}if(m==='up'||m==='down'){kbSel.r=(kbSel.r+(m==='down'?1:-1)+KB_ROWS.length)%KB_ROWS.length;kbSel.c=Math.min(kbSel.c,kbCols(kbSel.r)-1)}else if(m==='left'||m==='right')kbSel.c=clamp(kbSel.c+(m==='right'?1:-1),0,kbCols(kbSel.r)-1);else return;beep(520,.035,'triangle',.025);renderKeybinds()}
function kbActivate(){let {r,c}=kbSel;if(c<2){kbListen={set:c,action:KB_ROWS[r][0]};beep(700,.06,'triangle',.04)}else{let k=c===2?'blockPadButton':'phasePadButton';settings[k]=settings[k]?0:1;beep(settings[k]?760:600,.06,'triangle',.04)}renderKeybinds()}
function kbCapture(code){if(code==='Escape'){kbListen=null;renderKeybinds();beep(400,.06,'triangle',.03);return}if(RESERVED_KEYS.has(code)){toast(`${keyGlyph(code)} is reserved for menus`);lockedBeep();return}
 let {set,action}=kbListen,prev=keyBinds[set][action],other=boundTo(code);if(other&&!(other.set===set&&other.action===action)){keyBinds[other.set][other.action]=prev;toast(`Swapped with ${keysets[other.set].short} · ${KB_ROWS.find(r=>r[0]===other.action)[1]}`,2200)}
 keyBinds[set][action]=code;applyBinds();kbListen=null;renderKeybinds();beep(880,.06,'triangle',.045);beep(1175,.08,'triangle',.04,.05)}
function restoreBindings(){keyBinds=DEFAULT_BINDS.map(b=>({...b}));applyBinds();settings.blockPadButton=DEFAULTS.blockPadButton;settings.phasePadButton=DEFAULTS.phasePadButton}
function kbTick(now){let held=(keys.has('Backspace')||kbMouseHold)&&!kbListen,el=$('#kbRestore');if(!held){kbHold.on=false;kbHold.done=false;el.style.setProperty('--k',0);return}if(!kbHold.on)kbHold={on:true,t0:now,done:false};if(kbHold.done)return;let k=(now-kbHold.t0)/1000/KB_HOLD;el.style.setProperty('--k',Math.min(1,k));
 if(k>=1){kbHold.done=true;restoreBindings();renderKeybinds();toast('Key bindings restored to defaults');beep(660,.07,'triangle',.045);beep(990,.12,'triangle',.04,.07)}}
// The mascot: the menu's hero critter, big, watching the selected cell.
function drawKbMascot(t){let c=$('#kbMascot'),{x,w,h,b}=fitCanvas(c);if(w<4)return;let r=Math.min(h*.29,w*.3),fy=h*.92,sel=$('#kbTable .kb-cell.sel'),look=[0,0];if(sel){let s=sel.getBoundingClientRect(),dx=s.left+s.width/2-(b.left+w/2),dy=s.top+s.height/2-(b.top+fy-r*1.8),d=Math.hypot(dx,dy)||1;look=[dx/d,dy/d]}let cur=mm.look.kb??=[0,0];cur[0]+=(look[0]-cur[0])*.15;cur[1]+=(look[1]-cur[1])*.15;
 x.fillStyle='rgba(60,40,30,.16)';x.beginPath();x.ellipse(w/2,fy+3,r*.95,r*.25,0,0,TAU);x.fill();if(is3D()&&UG)drawCritter3D(x,0,0,w,h,w/2,fy,r*.98,{sp:AV_SPECIES[HERO],color:colors[HERO],pose:kbListen?'block':'idle',t,seed:1,look:cur});else{x.save();x.translate(w/2,fy);avDraw(x,{sp:AV_SPECIES[HERO],color:colors[HERO],view:'front',pose:kbListen?'block':'idle',t,r,seed:1,look:cur});x.restore()}}
// Menu meaning of a key: the arrows, Enter, Space and Esc everywhere, plus each keyboard's bound moves, Push (press)
// and Ability (back).
function menuKey(code){if(code==='ArrowUp')return 'up';if(code==='ArrowDown')return 'down';if(code==='ArrowLeft')return 'left';if(code==='ArrowRight')return 'right';if(code==='Enter'||code==='NumpadEnter'||code==='Space')return 'act';if(code==='Escape')return 'back';
 for(let k of keysets){if(code===k.move.up)return 'up';if(code===k.move.down)return 'down';if(code===k.move.left)return 'left';if(code===k.move.right)return 'right';if(code===k.push)return 'act';if(code===k.ability)return 'back'}return null}
// UI animation, every frame alongside the portraits: the main menu, the lobby critters, start circle and control icons,
// and the Key Bindings mascot and restore hold.
function uiTick(now){let t=now*.001;if($('#mainMenu').classList.contains('active'))drawMainMenu(now);
 if($('#join').classList.contains('active')){for(let c of $$('#joinGrid canvas.critter'))drawCardCritter(c,t);drawStartCircle(t);if(controlsOpen())drawControlIcons(t)}
 if($('#keybinds').classList.contains('active')){drawKbMascot(t);kbTick(now)}}
// Tip icons for the How to play overlay, in the game's own drawing: critters, candy cars, the lilac road and the zone.
function drawTipIcons(){for(let c of $$('canvas.tip-ico')){let x=c.getContext('2d'),tip=c.dataset.tip;x.setTransform(c.width/112,0,0,c.height/112,0,0);x.clearRect(0,0,112,112);x.save();x.beginPath();x.roundRect(0,0,112,112,18);x.clip();
  let ground=col=>{x.fillStyle=col;x.fillRect(0,0,112,112)},crit=(sp,col,cx,fy,r,o={})=>{x.save();x.translate(cx,fy);avDraw(x,{sp,color:col,view:o.view||'front',pose:o.pose||'idle',t:0,r,flip:o.flip||1,face:o.face});x.restore()},
   zone=dash=>{x.save();x.beginPath();x.arc(56,60,40,0,TAU);x.fillStyle='rgba(255,255,255,.12)';x.fill();x.lineWidth=6;x.strokeStyle='rgba(26,20,24,.5)';x.stroke();x.lineWidth=3;x.strokeStyle='#fffaf0';if(dash)x.setLineDash([8,5]);x.stroke();x.restore()};
  if(tip==='zone'){ground(PAL.road);zone();x.lineWidth=6;x.lineCap='round';x.strokeStyle=colors[0];x.beginPath();x.arc(56,60,40,-Math.PI/2,Math.PI*.35);x.stroke();crit('rat',colors[0],56,90,17)}
  else if(tip==='two'){ground(PAL.road);zone(true);crit('cat',colors[1],38,90,15);crit('frog',colors[2],76,90,15)}
  else if(tip==='traffic'){ground(PAL.road);x.fillStyle='rgba(255,255,255,.85)';for(let y of [38,76])for(let a=4;a<112;a+=24)x.fillRect(a,y-1.5,12,3);for(let [type,y,cx] of [['car',20,40],['truck',57,62],['sport',95,46]])drawVehicle(x,{x:cx,y,angle:0,type},.42)}
  else if(tip==='push'){ground(PAL.land);crit('penguin',colors[3],34,92,18,{view:'side',pose:'push'});x.strokeStyle='#fff';x.lineCap='round';for(let i=0;i<3;i++){x.globalAlpha=.45+.25*i;x.lineWidth=4;x.beginPath();x.arc(50,62,16+i*12,-.8,.8);x.stroke()}x.globalAlpha=1}
  else if(tip==='fight'){ground(PAL.land);crit('cat',colors[1],34,94,16,{view:'side',pose:'swing'});crit('frog',colors[2],84,94,14,{face:'annoyed'});x.font='900 17px system-ui';x.textAlign='center';x.lineJoin='round';x.lineWidth=4;x.strokeStyle=PAL.ink;x.strokeText('BONK!',74,26);x.fillStyle='#ffd23f';x.fillText('BONK!',74,26)}
  else if(tip==='block'){ground(PAL.land);crit('rat',colors[0],56,94,17,{pose:'block'});x.lineWidth=4;x.strokeStyle='#fff';x.beginPath();x.arc(56,64,38,0,TAU);x.stroke();x.strokeStyle='#ffd76a';x.beginPath();x.arc(56,64,38,-2.4,-.7);x.stroke()}
  else if(tip==='phase'){ground(PAL.road);drawVehicle(x,{x:56,y:56,angle:-Math.PI/2,type:'car'},.62);x.globalAlpha=.55;crit('frog',colors[2],56,88,17);x.globalAlpha=1}
  x.restore()}}
// X38.07 audio panel: opened from the main menu's Audio button or the pause menu's Audio item. Rows: Master, Music,
// Effects, Voices and Death dip (◀ ▶ or Left/Right step 10%), Mute all, Back. Up/Down select; Enter, Space or A
// presses; Esc or B goes back to where it opened from. Values are the settings themselves.
const AUDIO_ROWS=[{k:'masterVolume',label:'Master'},{k:'musicVolume',label:'Music'},{k:'sfxVolume',label:'Effects'},{k:'voiceVolume',label:'Voices'},{k:'musicDuck',label:'Death dip'},{id:'mute'},{id:'back'}];
let audioSel=0,audioFrom='';const stickPrevX={};
function audioOpen(){return $('#audioPanel').classList.contains('open')}
function openAudio(from){audioFrom=from;audioSel=0;$('#audioPanel').classList.add('open');renderAudio();beep(660,.06,'triangle',.04)}
function closeAudio(){$('#audioPanel').classList.remove('open');if(audioFrom==='pause')renderPauseMenu();else selectMenu(menuSel);beep(500,.05,'triangle',.03)}
function renderAudio(){$('#audioRows').innerHTML=AUDIO_ROWS.map((r,i)=>{let sel=i===audioSel?' sel':'';if(r.k){let v=settings[r.k],pct=Math.round(v*100);return `<button type="button" class="arow${sel}" data-i="${i}"><span>${r.label}</span><span class="aval"><i data-d="-1">◀</i><span class="abar"><u style="width:${pct}%"></u></span><b>${r.k==='musicDuck'&&!v?'off':pct+'%'}</b><i data-d="1">▶</i></span></button>`}
  return `<button type="button" class="arow${sel}" data-i="${i}"><span>${r.id==='mute'?'Mute all':'Back'}</span><span class="aval">${r.id==='mute'?`<b>${audioOn?'off':'on'}</b>`:''}</span></button>`}).join('')}
function selectAudio(i){audioSel=(i+AUDIO_ROWS.length)%AUDIO_ROWS.length;renderAudio()}
function stepVolume(k,dir){settings[k]=clamp(Math.round((settings[k]+dir*.1)*20)/20,0,1);applyVolumes();if($('#settings').classList.contains('active'))updateSettingsUI()}
function adjustAudio(dir){let r=AUDIO_ROWS[audioSel];if(!r.k)return;stepVolume(r.k,dir);renderAudio();if(r.k==='voiceVolume'&&players[0])voiceBlip(players[0],'chat');else beep(520+dir*80,.05,'triangle',.04)}
function activateAudio(){let r=AUDIO_ROWS[audioSel];if(r.id==='mute'){audioOn=!audioOn;renderAudio();if(audioOn)beep(880,.08,'triangle',.04)}else if(r.id==='back')closeAudio();else adjustAudio(1)}
// One menu step from a pad, or null: D-pad edges and stick flicks, both axes.
function padMenuStep(g,prev,now){let edge=i=>now[i]&&!prev[i],o={up:edge(12),down:edge(13),left:edge(14),right:edge(15),act:edge(0),back:edge(1)},ax=g.axes[0]||0,fx=stickPrevX[g.index]||0;if(!fx&&Math.abs(ax)>.6){stickPrevX[g.index]=Math.sign(ax);ax<0?o.left=true:o.right=true}else if(fx&&Math.abs(ax)<.3)stickPrevX[g.index]=0;return o}
function audioInput(m){if(m.back){closeAudio();return}if(m.up)selectAudio(audioSel-1);if(m.down)selectAudio(audioSel+1);if(m.left)adjustAudio(-1);if(m.right)adjustAudio(1);if(m.act)activateAudio()}
// Hold to start. startHold.on while a valid hold fills; refused (or started) holds wait for every source to be released.
let startHold={on:false,t0:0,secs:0,refused:false},mouseHold=false;const padFlick={};
function holdSources(){let pads=[];for(let g of navigator.getGamepads?.()||[]){if(!g?.buttons[9]?.pressed)continue;let j=joined.find(x=>x.type==='pad'&&x.pad===g.index);if(j)pads.push(j.slot)}return{any:keys.has('Enter')||keys.has('NumpadEnter')||mouseHold||pads.length>0,pads}}
let holdK=0;function setHold(k){holdK=k}
function refuseStart(why){startHold.on=false;startHold.refused=true;setHold(0);beep(180,.14,'square',.04);toast(why)}
function holdGo(){startHold.on=false;startHold.refused=true;setHold(0);beep(1046,.12,'triangle',.05);beep(1568,.2,'triangle',.045,.08);startMatch()}
function lobbyTick(now){
 if(!$('#join').classList.contains('active')){startHold.on=false;mouseHold=false;return}
 let src=holdSources();for(let el of $$('#joinGrid .slot'))el.classList.toggle('holding',startHold.on&&src.pads.includes(+el.dataset.slot));
 if(!src.any){if(startHold.on)setHold(0);startHold.on=false;startHold.refused=false;return}
 if(startHold.refused)return;
 let why=lobbyBlocker();if(why){refuseStart(why);return}
 let T=settings.startHoldTime;if(T<=0){holdGo();return}
 if(!startHold.on){Object.assign(startHold,{on:true,t0:now,secs:0});beep(520,.06,'triangle',.045)}
 let held=(now-startHold.t0)/1000,s=Math.floor(held);if(s>startHold.secs&&held<T){startHold.secs=s;beep(520+s*180,.06,'triangle',.045)}
 if(held>=T)holdGo();else setHold(held/T)}
// Imported numbers snap to their slider's step and range; wrong types keep the current value.
function snapToControl(value,control){let min=+control.min,max=+control.max,step=+control.step||1,decimals=(control.step.split('.')[1]||'').length;return clamp(+(min+Math.round((value-min)/step)*step).toFixed(decimals),min,max)}
// Keys this prototype does not use (such as Prototype 33's prize settings) are ignored and listed.
function validateSettings(incoming){let next={...settings},adjusted=[],skipped=[],ignored=Object.keys(incoming).filter(k=>!(k in DEFAULTS));if(typeof incoming.trafficWaves==='boolean'&&!('trafficMode' in incoming)){ignored=ignored.filter(k=>k!=='trafficWaves');next.trafficMode=incoming.trafficWaves?'waves':'steady';adjusted.push(`trafficWaves ${incoming.trafficWaves}→trafficMode ${next.trafficMode}`)}
 // X39.09: an older file's Block meter values become the shared guard values; its Phase meter values are ignored.
 for(let [o,n] of GUARD_IMPORT)if(o in incoming&&!(n in incoming)){ignored=ignored.filter(k=>k!==o);incoming={...incoming,[n]:incoming[o]};adjusted.push(`${o}→${n}`)}
 for(let [k,v] of Object.entries(DEFAULTS)){if(!(k in incoming))continue;let value=incoming[k];if(k==='guardRecharge'){if(GUARD_MODES.includes(value))next[k]=value;else skipped.push(k);continue}if(k==='damageTune'){if(DAMAGE_TUNES.includes(value))next[k]=value;else skipped.push(k);continue}if(k==='parryWhiffScope'){if(WHIFF_SCOPES.includes(value))next[k]=value;else skipped.push(k);continue}if(k==='hpCue'){if(HP_CUES.includes(value))next[k]=value;else skipped.push(k);continue}if(k==='guardCue'){if(GUARD_CUES.includes(value))next[k]=value;else skipped.push(k);continue}if(k==='hudStyle'||k==='indicatorVisibility'||k==='pushLimit'){if((k==='hudStyle'?HUD_STYLES:k==='pushLimit'?PUSH_LIMITS:INDICATOR_MODES).includes(value))next[k]=value;else skipped.push(k);continue}if(k==='trafficMode'){if(TRAFFIC_MODES.includes(value))next[k]=value;else skipped.push(k);continue}if(k==='grabMode'){if(GRAB_MODES.includes(value))next[k]=value;else skipped.push(k);continue}if(k==='pushMaxHoldAction'){if(MAX_HOLD_ACTIONS.includes(value))next[k]=value;else skipped.push(k);continue}if(k==='quality'){if(QUALITY_MODES.includes(value))next[k]=value;else skipped.push(k);continue}if(k==='attackMode'){if(ATTACK_MODES.includes(value))next[k]=value;else skipped.push(k);continue}if(k==='blockVsCars'){if(SHIELD_CAR_MODES.includes(value))next[k]=value;else skipped.push(k);continue}if(k==='wavePatterns'){let r=validatePatterns(value);if(!r)skipped.push(k);else{next[k]=r.list;if(r.dropped)adjusted.push(`wavePatterns: ${r.dropped} invalid entr${r.dropped===1?'y':'ies'} dropped`)}continue}if(typeof v==='boolean'){if(typeof value==='boolean')next[k]=value;else skipped.push(k);continue}if(typeof value!=='number'||!Number.isFinite(value)){skipped.push(k);continue}let snapped=snapToControl(value,$(`[data-setting="${k}"]`));if(snapped!==value)adjusted.push(`${k} ${value}→${snapped}`);next[k]=snapped}return{settings:next,adjusted,skipped,ignored}}
