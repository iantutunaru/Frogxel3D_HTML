// X42.04 (padIcons, built on X42.03): every player-facing gamepad prompt outside Key Bindings shows X42.02's pad icons
// (csBtn, Xbox names and colours) instead of text keycaps: the tutorial bubble (padIconCanvas, a canvas twin), the
// pause and audio hints, the main menu's Confirm, the rating cards, character select's toast, and every keycaps() list
// for a pad (the Controls overlay and I42's join cards, unreachable on X42.02's character select). Keyboard keys keep
// their text keycaps; ◀ ▶ arrows stay arrows. Start is the Menu button (≡).
const PAD_ICO={A:'a',B:'b',X:'x',Y:'y',LB:'lb',RB:'rb',LT:'lt',RT:'rt','L-Stick':'ls','D-pad':'dpad',Start:'menu',Select:'view'},
 PAD_ICO_COL={a:'#5ec43e',b:'#ef4b4b',x:'#3d8bef',y:'#f2b81f'},PAD_ICO_DARK='#4a4048',PAD_MENU_D='M8 9.5h16M8 16h16M8 22.5h16',
 CS_MENU=`<svg viewBox="0 0 32 32"><path d="${PAD_MENU_D}" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round"/></svg>`;
// One pad glyph name ('A', 'RB', 'L-Stick', 'Start'…) as an icon sized to the text around it ('' for an unknown name).
function padIco(name){let k=PAD_ICO[name];return k?`<span class="pad-ico">${k==='menu'?`<i class="cx-btn view">${CS_MENU}</i>`:csBtn(k)}</span>`:''}

// The canvas twin, h tall, its left edge at x0, centred on cy; returns its width (padIconW measures without drawing).
// Shapes and colours follow csBtn and .cx-btn in style-cs.css; the trigger keeps the bubble's height.
function padIconFont(g,k,h){let pill=/^[lr][bt]$/.test(k);g.font=`900 ${Math.round(h*(pill?.41:.52))}px "Arial Black","Segoe UI Black",system-ui,sans-serif`;
 return pill?Math.max(h,g.measureText(k.toUpperCase()).width+h*.42):h}
function padIconW(g,name,h){g.save();let w=padIconFont(g,PAD_ICO[name],h);g.restore();return w}
function padIconCanvas(g,name,x0,cy,h){let k=PAD_ICO[name];g.save();let w=padIconFont(g,k,h),cx=x0+w/2,r=h/2,
 body=()=>{g.beginPath();if(/^[lr]b$/.test(k))g.roundRect(x0,cy-r,w,h,h*.28);else if(/^[lr]t$/.test(k))g.roundRect(x0,cy-r,w,h,[h*.42,h*.42,h*.18,h*.18]);
  else g.arc(cx,cy,r,0,Math.PI*2)};
 g.fillStyle='rgba(60,40,30,.25)';g.translate(0,h*.07);body();g.fill();g.translate(0,-h*.07);
 g.fillStyle=PAD_ICO_COL[k]||PAD_ICO_DARK;body();g.fill();g.fillStyle=g.strokeStyle='#fff';
 if(k.length===1||/^[lr][bt]$/.test(k)){g.textAlign='center';g.textBaseline='middle';g.fillText(k.toUpperCase(),cx,cy+h*.04)}
 else{let s=h*(k==='ls'||k==='dpad'?.76:.55)/32;g.translate(cx-16*s,cy-16*s);g.scale(s,s);g.lineJoin='round';
  if(k==='ls'){g.lineWidth=2.8;g.beginPath();g.arc(16,16,6.5,0,Math.PI*2);g.stroke()}
  else if(k==='dpad'){let d=new Path2D(CS_DPAD_D);g.lineWidth=1.5;g.fill(d);g.stroke(d)}
  else if(k==='menu'){g.lineWidth=3.2;g.lineCap='round';g.stroke(new Path2D(PAD_MENU_D))}
  else{g.lineWidth=2.6;g.beginPath();g.roundRect(5,7,15,12,3);g.stroke();g.beginPath();g.roundRect(11,13,15,12,3);g.fill();g.stroke()}}
 g.restore();return w}

// The page's fixed pad keycaps become icons once, at load: circled letters and Select in <kbd>, round A/B/X/Y keycaps,
// the Start keycap, and the audio menu's Ⓑ. (X42.03 already swapped Key Bindings' footer.)
function padIconsInit(){if(!EXP.padIcons)return;let txt={'Ⓐ':'A','Ⓑ':'B','Ⓧ':'X','Ⓨ':'Y',Select:'Select'};
 for(let el of $$('kbd,.key')){let t=el.textContent,n=el.tagName==='KBD'?txt[t]:el.classList.contains('round')||t==='Start'?t:null;if(n&&PAD_ICO[n])el.outerHTML=padIco(n)}
 let m=$('#audioPanel .muted');if(m)m.innerHTML=m.innerHTML.replace('Ⓑ',padIco('B'))}
padIconsInit();
