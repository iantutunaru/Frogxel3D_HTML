// X42.06 (EXP.settingsRework): the Settings screen on X42.05's 1280×720 stage, built from the row table (setrows.js).
// Basic shows the rows players change; Advanced adds every tuning row and tab, search and the Changed filter. The old
// screen stays in the page, hidden, and keeps its work: updateSettingsUI still syncs it and draws the previews, which
// move into this screen's preview column, and its Export, Import and Done buttons and JSON box move into the header and
// a modal (the smoke check drives them by their ids). updateSettingsUI ends in sxAfterUI, which refreshes this screen.
const SX_ON=EXP.settingsRework,SX_EXP_ID={mashMelee:'X42.01',csRework:'X42.02'};
// Why a dimmed row does nothing yet: data-needs groups by name; a plain setting key reads "<its label> on".
const SX_NEED_TEXT={duelRunAuto:'Run input: Auto',duelCamFixed:'Duel camera: Fixed',duelCamFraming:'Duel camera: Framing',duelSpar:'Dummy moves: Spar',
 duelNotSpar:'Dummy moves other than Spar',charges:'Push/Dash limit: Charges',animation:'Push/Dash limit: Animation',chargeSteps:'Charge steps on',chargeSmooth:'Hold to charge on, Charge steps off',
 maxHold:'Max hold past full above 0',critterHud:'HUD style: On-critter',cardsHud:'HUD style: Cards',guard14:'Guard cue: X39.14 (On-critter HUD)',
 guardCool:'Guard recharge: Cooldown',guardNotCool:'Guard recharge: Continuous or X39.08',breakRefill:'Guard recharge: Continuous',guardLegacy:'Guard recharge: X39.08',
 whiffCost:'Missed-tap cost in All modes, and Mash-friendly parry on',attackCosts:'Guard recharge X39.08 and Attacks spend the guard',c3:'Damage tune: C3',
 impact:'Damage tune C3 and Throw impact damage above 0',r3d:'the 3D view',r3dOutline:'Outlines on',shieldCars:'Shield vs cars: Destroy',tapAttack:'Attack buttons: Tap/Hold',
 rewards:'a Pumped reward above 0',autoQ:'Quality: Auto',waves:'Traffic mode: Waves or Random',escalate:'Traffic mode: Waves',lanes:'Traffic mode: Classic or Steady',
 classic:'Traffic mode: Classic',x39cars:'Traffic mode: Steady, Waves or Random',grabHold:'Grab mode: Current',grabSnap:'Grab mode: Snap',grabNotSnap:'Grab mode: Current or None',
 grabPlayers:'Grab mode: Snap or Current',grabCounter:'Grab mode: Current, or Snap with Snap counter on',sideEdges:'Side edges: Soft'};
const SX_FMT={roundWins:v=>`First to ${v}`};
// Basic numbers that step like Match options instead of sliding.
const SX_STEPPER=new Set(['roundWins','roundTimeLimit']);
let sx={mode:'basic',tab:'audio',sel:null,q:'',chg:false,shut:new Set(),items:[],sig:'',armed:0,rep:{},kRep:0,ready:false};
// Each key's home row (the first row that names it); a copy ({a:key}) shows it again elsewhere.
const SX_HOME={};for(let t of SX_TABS)for(let s of t.secs)for(let r of s.rows)if(r.k&&!SX_HOME[r.k])SX_HOME[r.k]={...r,tab:t,sec:s};
const SX_PV={};
function sxOn(){return SX_ON&&$('#settings').classList.contains('active')}
function sxTab(){return SX_TABS.find(t=>t.id===sx.tab)||SX_TABS[0]}
function sxSame(a,b){return a===b||typeof a==='object'&&JSON.stringify(a)===JSON.stringify(b)}
function sxChanged(r){return!!r.k&&!sxSame(settings[r.k],DEFAULTS[r.k])}
function sxShown(...os){return os.every(o=>!o||(!o.x||EXP[o.x])&&(!o.xo||!EXP[o.xo]))}
function sxNeed(n){return n==='guardLegacy'?guardLegacy():needsOn(n)}
function sxOff(...os){for(let o of os){if(!o)continue;if(o.n&&!sxNeed(o.n))return SX_NEED_TEXT[o.n]||(SX_HOME[o.n]?`${SX_HOME[o.n].l} on`:o.n);
 if(o.te&&!terrainActive(o.te))return 'Ice on the map'}return ''}
function sxText(v){return String(v).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c])}
function sxFmt(r,v){if(SX_FMT[r.k])return SX_FMT[r.k](v);if(r.o){let o=r.o.find(o=>String(o[0])===String(v));return o?o[1]:String(v)}if(r.c)return v?'On':'Off';return fmtSetting(r.k,v)}
function sxBasicTab(t){return t.secs.some(s=>sxShown(s)&&s.rows.some(r=>r.b&&sxShown(r)))}
function sxTabs(){return SX_TABS.filter(t=>sx.mode==='adv'||sxBasicTab(t))}
function sxFiltering(){return sx.mode==='adv'&&(!!sx.q||sx.chg)}
function sxMatch(r,s,t){let q=sx.q.toLowerCase();return!q||[r.l,r.h,r.k,s.s,t.name,...(r.o||[]).map(o=>o[1])].some(x=>x&&String(x).toLowerCase().includes(q))}
// The current view as a flat list: section heads and rows (notes and live elements ride under their row).
function sxBuild(){let adv=sx.mode==='adv',filter=sxFiltering(),items=[];
 for(let t of filter?SX_TABS:[sxTab()])t.secs.forEach((s,si)=>{if(!sxShown(s))return;let rows=[];
  for(let raw of s.rows){let r=raw.a?{...SX_HOME[raw.a],alias:raw.a}:raw;if(!sxShown(raw,r)||!adv&&!r.b)continue;let off=sxOff(s,r);if(!adv&&off)continue;
   if(filter&&(!r.k||r.alias||sx.chg&&!sxChanged(r)||!sxMatch(r,s,t)))continue;rows.push({t:'row',r,s,tab:t,off,key:`r:${t.id}:${r.k||r.btn||r.el||r.note?.slice(0,20)}`})}
  if(!rows.some(x=>x.r.k||x.r.btn))return;let id=`${t.id}:${si}`,shut=!filter&&sx.shut.has(id),keys=rows.filter(x=>x.r.k);
  items.push({t:'sec',s,tab:t,id,key:'s:'+id,shut,n:keys.length,c:keys.filter(x=>sxChanged(x.r)).length,title:filter?`${t.name} › ${s.s}`:s.s});if(!shut)items.push(...rows)});
 return items}
function sxSig(items){return sx.mode+sx.tab+sx.q+sx.chg+items.map(i=>i.key+(i.off?'~':'')).join('|')}
function sxFocusable(it){return it.t==='sec'||!!(it.r.k||it.r.btn)}
function sxCur(){return sx.items.find(i=>i.key===sx.sel)}
// Changed counts for the nav: distinct keys a tab shows in this mode.
function sxTabChanged(t){let ks=new Set();for(let s of t.secs)if(sxShown(s))for(let raw of s.rows){let r=raw.a?SX_HOME[raw.a]:raw;
 if(r?.k&&sxShown(raw,r)&&(sx.mode==='adv'||r.b)&&sxChanged(r))ks.add(r.k)}return ks}
function sxIco(k){return typeof csBtn==='function'?csBtn(k):`<i class="cx-btn ${k}">${k.toUpperCase()}</i>`}

function sxInit(){if(!SX_ON)return;let set=$('#settings');set.classList.add('sx');
 let st=document.createElement('div');st.className='ui-stage sx-stage';st.innerHTML=`<div class="sx-hd"><div><h2>Settings</h2><div class="sx-eb">Defaults reset on every load</div></div>
  <div class="sx-mode" id="sxMode" title="Basic or Advanced (Y, or Tab)">${sxIco('y')}<b data-m="basic">Basic</b><b data-m="adv">Advanced</b></div>
  <label class="sx-srch sx-adv-only">⌕<input id="sxSearch" type="text" spellcheck="false" autocomplete="off"></label>
  <button type="button" class="sx-chip sx-adv-only" id="sxChanged"><i></i><span>Changed only · <b id="sxChgN">0</b></span></button><span class="sx-sp"></span>
  <button type="button" class="sx-tb" id="sxReset"></button><span id="sxJsonBtns" class="sx-adv-only"></span></div>
  <div class="sx-card" id="sxCard"><nav class="sx-nav" id="sxNav"></nav><div class="sx-rows" id="sxRows"></div><div class="sx-pv" id="sxPv"></div><div class="sx-help" id="sxHelp"></div></div>
  <div class="sx-ft" id="sxFoot"></div><div id="sxHold" hidden></div>
  <div class="sx-modal" id="sxModal"><div class="sx-mbox"><h3>Settings JSON</h3><div id="sxJsonSlot"></div><div class="sx-mfoot"><button type="button" id="sxMImport">Import</button>
  <button type="button" class="go" id="sxMClose">Close</button></div></div></div>`;set.append(st);
 $('#sxSearch').placeholder=`Search ${Object.keys(SX_HOME).length} settings…`;
 for(let id of ['exportSettings','importSettings']){let b=$('#'+id);b.className='sx-tb';b.textContent=id==='exportSettings'?'Export':'Import';$('#sxJsonBtns').append(b)}
 let done=$('#settingsBack');done.className='sx-done';done.innerHTML=`${sxIco('b')}Done`;$('.sx-hd').append(done);$('#sxJsonSlot').append($('#jsonBox'));
 // Previews: each canvas or panel, with the preview controls row sitting just before it in the old markup.
 for(let t of SX_TABS)for(let id of t.pv){let el=$('#'+id);if(!el)continue;let prev=el.previousElementSibling,nodes=[el];
  if(prev?.classList.contains('pv-controls'))nodes.unshift(prev);let card=document.createElement('div');card.className='sx-pc';card.dataset.pv=id;
  let names=t.secs.filter(s=>s.pv===id).map(s=>s.s);card.innerHTML=`<span>${sxText(names.join(' · ')||'Preview')}</span>`;card.append(...nodes);SX_PV[id]=card;$('#sxHold').append(card)}
 // A row's own element (a live description, the pattern list): the old one, or a fresh paragraph once the old markup is gone.
 for(let t of SX_TABS)for(let s of t.secs)for(let r of s.rows)if(r.el&&!$('#'+r.el)){let p=document.createElement('p');p.id=r.el;p.className='mode-desc';$('#sxHold').append(p)}
 $('#menuAudio')?.remove();
 $('#sxMode').onclick=e=>{let m=e.target.closest('[data-m]')?.dataset.m;sxSetMode(m&&m!==sx.mode?m:sx.mode==='adv'?'basic':'adv')};
 $('#sxSearch').oninput=e=>{sx.q=e.target.value.trim();sx.sel=null;sxRender()};$('#sxChanged').onclick=()=>{sx.chg=!sx.chg;sx.sel=null;sxRender()};
 $('#sxReset').onclick=sxReset;$('#sxMClose').onclick=sxCloseModal;$('#sxMImport').onclick=()=>$('#importSettings').click();
 $('#sxModal').onclick=e=>{if(e.target===e.currentTarget)sxCloseModal()};
 $('#sxNav').onclick=e=>{let b=e.target.closest('button');if(!b)return;if(b.dataset.tab)sxGoTab(b.dataset.tab);else if(b.dataset.g){let t=sxTabs().find(t=>t.g===b.dataset.g);if(t)sxGoTab(t.id)}};
 let rows=$('#sxRows');rows.onclick=sxRowClick;rows.oninput=e=>{let inp=e.target.closest('.sx-sl input');if(!inp)return;let it=sx.items[+inp.closest('[data-i]').dataset.i];
  sxSelect(it.key,false);sxSet(it.r.k,+inp.value)};rows.addEventListener('pointerup',e=>{if(e.target.matches('.sx-sl input'))e.target.blur()});
 // Clicked buttons and sliders give the focus back, so the keys keep driving the rows.
 st.addEventListener('pointerup',()=>setTimeout(()=>{let a=document.activeElement;if(a?.closest?.('.sx-stage')&&a.matches('button,input[type=range]'))a.blur()}));
 sx.ready=true}

function sxOpen(){if(!SX_ON)return;csFit();sxRender()}
function sxSetMode(m){if(m===sx.mode)return;sx.mode=m;sx.sel=null;if(m==='basic'){sx.q='';sx.chg=false;$('#sxSearch').value='';if(!sxBasicTab(sxTab()))sx.tab=sxTabs()[0].id}
 beep(m==='adv'?760:600,.06,'triangle',.04);sxRender()}
function sxGoTab(id){if(id===sx.tab&&!sxFiltering())return;sx.tab=id;sx.q='';sx.chg=false;$('#sxSearch').value='';sx.sel=null;beep(560,.04,'triangle',.03);sxRender();$('#sxRows').scrollTop=0}
function sxTabStep(d){let ts=sxTabs(),i=ts.findIndex(t=>t.id===sx.tab);sxGoTab(ts[(i+d+ts.length)%ts.length].id)}

function sxRender(){if(!SX_ON||!sx.ready)return;let set=$('#settings'),adv=sx.mode==='adv',filter=sxFiltering(),tab=sxTab();
 set.classList.toggle('sx-basic',!adv);for(let b of $$('#sxMode b'))b.classList.toggle('on',b.dataset.m===sx.mode);$('#sxChanged').classList.toggle('on',sx.chg);
 let items=sxBuild(),box=$('#sxRows'),keep=box.scrollTop,same=sx.items.length&&sx.items[0]?.tab===items[0]?.tab;sx.items=items;sx.sig=sxSig(items);
 // Nav: Basic lists its groups open; Advanced opens only the current tab's group.
 $('#sxNav').innerHTML=SX_GROUPS.map(([g,name])=>{let ts=sxTabs().filter(t=>t.g===g);if(!ts.length)return '';let open=!adv||ts.some(t=>t.id===tab.id)&&!filter,
  gc=new Set(ts.flatMap(t=>[...sxTabChanged(t)])).size;return `<button type="button" class="sx-grp${open?' open':''}" data-g="${g}">${open?'▾':'▸'} ${name}${gc?`<span class="sx-n">${gc}</span>`:''}${open?'':`<span class="c">${ts.length}</span>`}</button>`+
  (open?ts.map(t=>{let c=sxTabChanged(t).size;return `<button type="button" class="sx-tab${t.id===tab.id&&!filter?' on':''}" data-tab="${t.id}">${t.name}${c?`<span class="sx-n">${c}</span>`:''}</button>`}).join(''):'')}).join('');
 // Rows.
 let html=items.map((it,i)=>it.t==='sec'?`<button type="button" class="sx-sec${it.shut?' shut':''}" data-i="${i}"><span class="car">${it.shut?'▸':'▾'}</span>${sxText(it.title)}<span class="m">${it.n} setting${it.n===1?'':'s'}${it.c?` · <b>${it.c} changed</b>`:''}</span></button>`
  :it.r.note?`<p class="sx-note">${sxText(it.r.note)}</p>`:it.r.el?`<div class="sx-el" data-el="${it.r.el}"></div>`:sxRowHTML(it,i)).join('');
 for(let n of $$('#sxRows .sx-el>*'))$('#sxHold').append(n);
 box.innerHTML=html||`<div class="sx-empty">${sx.chg?'Every value is at its default':'No setting matches'}</div>`;
 for(let el of $$('#sxRows [data-el]')){let n=$('#'+el.dataset.el);if(n)el.append(n)}
 box.scrollTop=same?keep:0;
 // Previews: the tab's cards, or none while searching.
 let hold=$('#sxHold'),pv=$('#sxPv');for(let c of [...pv.querySelectorAll('.sx-pc')])hold.append(c);let ids=filter?[]:tab.pv.filter(id=>SX_PV[id]);
 pv.innerHTML=ids.length?'<h4>Previews</h4>':'';for(let id of ids)pv.append(SX_PV[id]);$('#sxCard').classList.toggle('nopv',!ids.length);
 if(!sx.items.some(i=>i.key===sx.sel))sx.sel=(sx.items.find(i=>i.t==='row'&&sxFocusable(i))||sx.items.find(sxFocusable))?.key||null;
 sxHeader();sxFoot();sxSync();sxSelect(sx.sel,false)}
function sxRowHTML(it,i){let r=it.r,v=settings[r.k],cls=['sx-row'];if(!r.b)cls.push('adv');if(r.r)cls.push('r');let ctl='',tag='';
 if(it.off&&sx.mode==='adv')tag=`<small class="need">needs ${sxText(it.off)}</small>`;else if(r.alias)tag='<small>Basic</small>';
 if(r.btn)ctl=`<span><button type="button" class="sx-open">Open ›</button></span>`;
 else if(r.r&&!SX_STEPPER.has(r.k)){let [mn,mx,st]=r.r;ctl=`<span class="sx-sl"><input type="range" min="${mn}" max="${mx}" step="${st}" tabindex="-1"><i class="sx-df"></i></span>`}
 else if(r.c)ctl=`<span><button type="button" class="sx-tgl" tabindex="-1"></button></span>`;
 else if(r.o&&!r.b&&r.o.length<=3&&r.o.reduce((a,o)=>a+o[1].length,0)<=30)ctl=`<span class="sx-seg">${r.o.map(o=>`<button type="button" tabindex="-1" data-v="${sxText(o[0])}">${sxText(o[1])}</button>`).join('')}</span>`;
 else ctl=`<span class="sx-stp"><button type="button" tabindex="-1" data-d="-1">◀</button><b></b><button type="button" tabindex="-1" data-d="1">▶</button></span>`;
 return `<div class="${cls.join(' ')}" data-i="${i}"><span class="sx-lb"><span>${sxText(r.l)}</span>${tag}</span>${ctl}<span class="sx-val"></span><i class="sx-dot" title="Reset to default"></i></div>`}
// Values and states in place, so a slider being dragged survives.
function sxSync(){for(let el of $$('#sxRows .sx-row')){let it=sx.items[+el.dataset.i],r=it.r;if(!r.k)continue;let v=settings[r.k];
 el.classList.toggle('chg',sxChanged(r));el.classList.toggle('off',!!it.off);let val=el.querySelector('.sx-val');if(val&&!val.querySelector('input'))val.textContent=r.r&&!SX_STEPPER.has(r.k)||r.c?sxFmt(r,v):'';
 let inp=el.querySelector('.sx-sl input');if(inp){let [mn,mx]=r.r,p=x=>clamp((x-mn)/(mx-mn),0,1)*100;if(document.activeElement!==inp||+inp.value!==v)inp.value=v;inp.style.setProperty('--p',p(v)+'%');
  el.querySelector('.sx-df').style.left=`calc(8px + (100% - 16px) * ${p(DEFAULTS[r.k])/100})`}
 el.querySelector('.sx-tgl')?.classList.toggle('on',!!v);for(let b of el.querySelectorAll('.sx-seg button'))b.classList.toggle('on',b.dataset.v===String(v));
 let sb=el.querySelector('.sx-stp b');if(sb)sb.textContent=sxFmt(r,v)}
 for(let el of $$('#sxRows .sx-sec')){let it=sx.items[+el.dataset.i],keys=sx.items.filter(x=>x.t==='row'&&x.s===it.s&&x.tab===it.tab&&x.r.k);
  if(!it.shut)it.c=keys.filter(x=>sxChanged(x.r)).length;el.querySelector('.m').innerHTML=`${it.n} setting${it.n===1?'':'s'}${it.c?` · <b>${it.c} changed</b>`:''}`}
 for(let b of $$('#sxNav .sx-tab')){let c=sxTabChanged(SX_TABS.find(t=>t.id===b.dataset.tab)).size,n=b.querySelector('.sx-n');if(c&&!n)b.insertAdjacentHTML('beforeend','<span class="sx-n"></span>');
  if(c)b.querySelector('.sx-n').textContent=c;else n?.remove()}
 for(let b of $$('#sxNav .sx-grp')){let ts=sxTabs().filter(t=>t.g===b.dataset.g),c=new Set(ts.flatMap(t=>[...sxTabChanged(t)])).size,n=b.querySelector('.sx-n');
  if(c&&!n)b.querySelector('.c')?b.querySelector('.c').insertAdjacentHTML('beforebegin','<span class="sx-n"></span>'):b.insertAdjacentHTML('beforeend','<span class="sx-n"></span>');
  if(c)b.querySelector('.sx-n').textContent=c;else n?.remove()}
 let all=new Set(SX_TABS.flatMap(t=>t.secs.flatMap(s=>s.rows.map(r=>r.k)))).values(),n=0;for(let k of all)if(k&&SX_HOME[k]&&sxShown(SX_HOME[k].sec,SX_HOME[k])&&sxChanged(SX_HOME[k]))n++;$('#sxChgN').textContent=n;
 for(let c of $$('#sxPv .sx-pc'))c.hidden=[...c.children].slice(1).every(x=>x.hidden);sxHelp()}
function sxHeader(){let b=$('#sxReset');b.classList.toggle('armed',sx.armed>performance.now());b.textContent=sx.armed>performance.now()?'Press again to reset':sx.mode==='adv'?'Reset all':'Reset Basic'}
function sxFoot(){let adv=sx.mode==='adv';$('#sxFoot').innerHTML=`<span>${sxIco('dpad')}Row · Change</span><span>${sxIco('a')}Select</span><span>${sxIco('x')}Reset row</span>
 <span>${sxIco('lb')}${sxIco('rb')}Tab</span><span>${sxIco('y')}${adv?'Basic':'Advanced'}</span><span>${sxIco('b')}Back</span>
 <span class="kb">Keyboard: arrows · Enter · Q/E tab · Tab ${adv?'Basic':'Advanced'} · Backspace reset${adv?' · / search':''} · Esc back</span>`}
// The help strip: the focused row's full description, its default, range and source.
function sxHelp(){let it=sxCur(),el=$('#sxHelp');if(!it){el.innerHTML='';return}let meta=[],title,text;
 if(it.t==='sec'){title=it.title;text=it.s.h||`${it.shut?'Press A or Enter to open':'Press A or Enter to fold'} this section.`;meta.push(`${it.n} setting${it.n===1?'':'s'}`);if(it.c)meta.push(`${it.c} changed`)}
 else{let r=it.r;title=r.btn?r.l:`${r.l} · ${it.s.s}`;text=r.h||(r.btn?'':it.s.h)||'';
  if(r.k){meta.push(`Default ${sxText(sxFmt(r,DEFAULTS[r.k]))}`);if(r.r)meta.push(`${r.r[0]} – ${r.r[1]} · step ${r.r[2]}`);else if(r.o)meta.push(r.o.map(o=>sxText(o[1])).join(' · '))}
  if(r.alias)meta.push(`Also in Basic › ${sxText(SX_HOME[r.alias].tab.name)}`);if(it.off)meta.push(`<span class="need">Needs ${sxText(it.off)}</span>`);
  let x=(`${r.h||''} ${it.s.h||''}`.match(/X\d\d\.\d\d/)||[])[0]||SX_EXP_ID[r.x||it.s.x];if(x)meta.push(`<span class="x">${x}</span>`)}
 el.innerHTML=`<div><b>${sxText(title)}</b><p>${sxText(text)}</p></div><div class="sx-meta">${meta.map(m=>m.startsWith('<span')?m:`<span>${m}</span>`).join('')}</div>`}
function sxSelect(key,scroll=true){sx.sel=key;let i=sx.items.findIndex(x=>x.key===key);for(let el of $$('#sxRows [data-i]'))el.classList.toggle('sel',+el.dataset.i===i);
 let el=$(`#sxRows [data-i="${i}"]`);if(el&&scroll)el.scrollIntoView({block:'nearest'});
 let it=sx.items[i],pvId=it?.s?.pv,pv=$('#sxPv');pv.classList.toggle('hot',!!pvId&&!!pv.querySelector(`[data-pv="${pvId}"]`));
 for(let c of pv.querySelectorAll('.sx-pc'))c.classList.toggle('hot',c.dataset.pv===pvId);if(pvId&&scroll)pv.querySelector(`[data-pv="${pvId}"]`)?.scrollIntoView({block:'nearest'});sxHelp()}
function sxMove(d){let f=sx.items.filter(sxFocusable);if(!f.length)return;let i=f.findIndex(x=>x.key===sx.sel);i=i<0?0:clamp(i+d,0,f.length-1);
 if(f[i].key!==sx.sel)beep(480,.03,'triangle',.025);sxSelect(f[i].key)}

// Changing values: every change goes through updateSettingsUI, which ends in sxAfterUI.
function sxSet(k,v){if(sxSame(settings[k],v))return;settings[k]=v;if(/Volume$|^musicDuck$|^music$/.test(k))applyVolumes();updateSettingsUI()}
function sxAfterUI(){if(!sxOn()||!sx.ready)return;let items=sxBuild();if(sxSig(items)!==sx.sig)sxRender();else{sx.items=items;sxSync()}}
function sxStep(it,d,mult=1){let r=it.r;if(!r?.k)return;let v=settings[r.k];
 if(r.r){let [mn,mx,st]=r.r,dec=(String(st).split('.')[1]||'').length,base=mn+Math.round((v-mn)/st)*st,nv=clamp(+(base+d*st*(Math.abs(base-v)>1e-9&&Math.sign(base-v)===d?0:1)*mult).toFixed(dec),mn,mx);
  if(nv===v){lockedBeep();return}beep(520+80*clamp((nv-mn)/(mx-mn),0,1)*6,.03,'triangle',.03);sxSet(r.k,nv)}
 else if(r.o){let vs=r.o.map(o=>o[0]),i=vs.findIndex(x=>String(x)===String(v));sxSet(r.k,vs[i<0?0:(i+d+vs.length)%vs.length]);beep(620,.04,'triangle',.035)}
 else if(r.c){sxSet(r.k,!v);beep(v?600:760,.05,'triangle',.04)}}
function sxActivate(){let it=sxCur();if(!it)return;if(it.t==='sec'){sxFold(it);return}let r=it.r;if(r.btn==='binds'){openKeybinds('settings');return}
 if(r.c||r.o)sxStep(it,1);else lockedBeep()}
function sxFold(it){if(sxFiltering())return;if(sx.shut.has(it.id))sx.shut.delete(it.id);else sx.shut.add(it.id);beep(it.shut?620:500,.04,'triangle',.03);sxRender()}
function sxResetRow(){let it=sxCur();if(!it?.r?.k||!sxChanged(it.r)){lockedBeep();return}beep(440,.06,'triangle',.04);sxSet(it.r.k,structuredClone(DEFAULTS[it.r.k]))}
// Reset asks twice. Basic resets only the rows Basic shows; Advanced resets everything, key bindings too (the old button).
function sxReset(){let t=performance.now();if(sx.armed<t){sx.armed=t+3000;lockedBeep();sxHeader();setTimeout(sxHeader,3100);return}sx.armed=0;
 if(sx.mode==='adv')$('#defaultsBtn').click();else{for(let k of Object.keys(SX_HOME))if(SX_HOME[k].b)settings[k]=structuredClone(DEFAULTS[k]);applyVolumes();updateSettingsUI()}
 beep(520,.08,'triangle',.04);toast(sx.mode==='adv'?'Every setting is back to its default':'Basic settings are back to their defaults');sxHeader()}
function sxModalOpen(){return $('#jsonBox').classList.contains('open')}
function sxCloseModal(){$('#jsonBox').classList.remove('open')}
function sxBack(){if(sxModalOpen()){sxCloseModal();return}goMainMenu()}
function sxRowClick(e){let host=e.target.closest('[data-i]');if(!host)return;let it=sx.items[+host.dataset.i];if(it.t==='sec'){sxSelect(it.key,false);sxFold(it);return}
 sxSelect(it.key,false);let r=it.r;if(e.target.closest('.sx-dot')){sxResetRow();return}if(e.target.closest('.sx-open')){sxActivate();return}
 let d=e.target.closest('[data-d]');if(d){sxStep(it,+d.dataset.d);return}let sv=e.target.closest('.sx-seg button');if(sv){let v=r.o.find(o=>String(o[0])===sv.dataset.v)[0];sxSet(r.k,v);return}
 if(e.target.closest('.sx-tgl')){sxStep(it,1);return}if(r.r&&!SX_STEPPER.has(r.k)&&e.target.closest('.sx-val'))sxEditValue(host,it)}
// Click a slider's value to type an exact number; it snaps to the slider's step, as JSON import does.
function sxEditValue(host,it){let val=host.querySelector('.sx-val'),[mn,mx,st]=it.r.r;val.innerHTML=`<input class="sx-num" type="number" min="${mn}" max="${mx}" step="${st}">`;
 let inp=val.firstChild,done=ok=>{if(!inp.isConnected)return;let n=+inp.value;inp.remove();if(ok&&inp.value!==''&&Number.isFinite(n))sxSet(it.r.k,snapToControl(n,{min:mn,max:mx,step:String(st)}));sxSync()};
 inp.value=settings[it.r.k];inp.focus();inp.select();inp.onblur=()=>done(true);inp.onkeydown=e=>{e.stopPropagation();if(e.code==='Enter'||e.code==='NumpadEnter'){e.preventDefault();done(true)}
  else if(e.code==='Escape'){e.preventDefault();done(false)}}}

// Pad: held directions repeat, and sliders with many steps speed up after a second and a half.
function sxPad(g,prev,now){let edge=i=>now[i]&&!prev[i],R=sx.rep[g.index]||(sx.rep[g.index]={});
 if(sxModalOpen()){if(edge(1))sxCloseModal();return}if(document.activeElement?.id==='sxSearch'&&edge(1)){$('#sxSearch').blur();return}
 if(edge(1)){sxBack();return}if(edge(3))sxSetMode(sx.mode==='adv'?'basic':'adv');if(edge(4))sxTabStep(-1);if(edge(5))sxTabStep(1);if(edge(2))sxResetRow();if(edge(0))sxActivate();
 let ax=g.axes[0]||0,ay=g.axes[1]||0,dir=now[12]||ay<-.6?'up':now[13]||ay>.6?'down':now[14]||ax<-.6?'left':now[15]||ax>.6?'right':null,t=performance.now();
 if(dir!==R.dir){R.dir=dir;R.t0=t;R.next=t+380;if(dir)sxDir(dir,1)}else if(dir&&t>=R.next){R.next=t+(dir==='up'||dir==='down'?110:70);sxDir(dir,t-R.t0>1500?5:1)}}
function sxDir(d,m){if(d==='up'||d==='down'){sxMove(d==='up'?-1:1);return}let it=sxCur();if(it?.t!=='row')return;let r=it.r;
 sxStep(it,d==='left'?-1:1,r.r&&(r.r[1]-r.r[0])/r.r[2]>=40?m:1)}
// Keyboard: this listener runs before init.js's, so the keys it handles stop there.
if(SX_ON)window.addEventListener('keydown',e=>{if(!sxOn())return;let c=e.code,t=e.target,stop=()=>{e.preventDefault();e.stopImmediatePropagation()};
 if(sxModalOpen()){if(c==='Escape'){stop();sxCloseModal()}return}
 if(t.id==='sxSearch'){if(c==='Escape'||c==='Enter'||c==='NumpadEnter'||c==='ArrowDown'){stop();t.blur();if(c==='Escape'&&sx.q){sx.q='';t.value='';sxRender()}}return}
 if(c==='F2'||c==='F3'||c.startsWith('F')&&c.length<=3)return;sx.kRep=e.repeat?sx.kRep+1:0;
 if(c==='ArrowUp'||c==='ArrowDown'){stop();sxMove(c==='ArrowUp'?-1:1)}
 else if(c==='ArrowLeft'||c==='ArrowRight'){stop();sxDir(c==='ArrowLeft'?'left':'right',sx.kRep>20?5:1)}
 else if(c==='Enter'||c==='NumpadEnter'||c==='Space'){stop();if(!e.repeat)sxActivate()}
 else if(c==='KeyQ'||c==='KeyE'){stop();if(!e.repeat)sxTabStep(c==='KeyQ'?-1:1)}
 else if(c==='Tab'){stop();if(!e.repeat)sxSetMode(sx.mode==='adv'?'basic':'adv')}
 else if(c==='Backspace'||c==='Delete'){stop();if(!e.repeat)sxResetRow()}
 else if(c==='Escape'){stop();sxBack()}
 else if((c==='Slash'||c==='KeyF'&&(e.ctrlKey||e.metaKey))&&sx.mode==='adv'){stop();$('#sxSearch').focus()}});
sxInit();
