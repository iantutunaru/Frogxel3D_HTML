// ---------- Lobby status strip (X41.02, EXP.statusStrip) ----------
// A bottom screen-edge strip, lobby only: one slot per player in their colour with a 3D bust (the HUD's portrait
// canvas, so drawPortraits keeps it breathing), the name, the loadout's guard icon, their own controls and a ready tick;
// free slots are grey with the join keys. One next-step line sits above it, in place of the hint pill. The strip
// reads the lobby only through lobbyState(), so any room can feed it.

// The room's reader: whether a player is ready, the countdown left (0 when none), and the words that say how to get
// ready. The bootcamp's parade ground is the default; another room (X41.01's HQ: each player on their own mat) sets
// its own while it runs.
let lobbyRoom={ready:p=>!!p.stageSafe,count:()=>bootCount,goal:'Everyone onto the <b>parade ground</b>'};
// The lobby as the strip reads it: the four slots, joined or free, and the room's countdown and goal.
function lobbyState(){let R=lobbyRoom;return{count:R.count(),goal:R.goal,slots:[0,1,2,3].map(i=>{let j=joined.find(e=>e.slot===i),p=j&&players.find(q=>!q.npc&&q.input===j);
 return j?{slot:i,on:true,input:j,sp:p?.sp||j.sp,ability:p?.ability||j.ability,ready:!!p&&R.ready(p),leaving:p&&p.dropT>0?Math.ceil(p.dropT):0}:{slot:i,on:false,sp:AV_SPECIES[i]}})}}
// A player's own controls as [glyph, action] pairs: their pad's buttons or their half of the keyboard. Attack is one
// button unless the attack mode splits light and heavy. Use stays with the room's own prompts, which show its key.
function stripControls(j){let pad=j.type==='pad',b=keyBinds[j.keyset],g=keyGlyph,split=settings.attackMode!=='tap'&&settings.attackMode!=='heavy';
 return[[pad?'Stick':moveName(b),'move'],[pad?'A':g(b.push),'push'],[pad?'X':g(b.light),split?'light':'hit'],...split?[[pad?'Y':g(b.heavy),'heavy']]:[],
  [pad?'B':g(b.grab),'grab'],[abilityGlyph(j)[0],ABILITIES[j.ability].label.toLowerCase()]]}
function stripKey(k){return`<i class="key${k.length>1?' wide':''}">${k}</i>`}
// Free slots' join keys: A on any pad and Push on each keyboard half still free.
function stripJoinKeys(){return['A',...[0,1].filter(i=>!joined.some(x=>x.type==='keyboard'&&x.keyset===i)).map(i=>keyGlyph(keyBinds[i].push))]}
// The next step, in plain words.
function stripStep(s){let on=s.slots.filter(q=>q.on),wait=on.filter(q=>!q.ready),tag=q=>`<b style="color:${colors[q.slot]}">P${q.slot+1}</b>`;
 if(s.count>0)return`Starting in ${Math.ceil(s.count)}…`;if(!on.length)return'Press a button to join';if(on.length<2)return'Waiting for a second player to join';
 if(!on.some(q=>q.ready))return s.goal+' to start';if(wait.length)return'Waiting for '+wait.map(tag).join(wait.length>2?', ':' and ').replace(/, (?=[^,]*$)/,' and ');return'Starting…'}
let stripEl=null,stripKeys=[];
function stripBuild(){stripEl=document.createElement('div');stripEl.className='lstrip';stripEl.innerHTML=`<div class="lstep"></div><div class="lslots">${[0,1,2,3].map(i=>`<div class="lslot" style="--pc:${colors[i]}">${portraitHTML(i,'idle')}<div class="lmain"><div class="lhead"><b class="lname">P${i+1}</b><span class="lload"><canvas></canvas><span></span></span><i class="ltick"></i></div><div class="lkeys"></div></div></div>`).join('')}</div>`;
 document.querySelector('#game').append(stripEl);document.body.classList.add('strip')}
// The loadout's icon: the match's guard icon, full.
function stripLoadIcon(cv,kind){let d=renderDpr(),s=cv.clientHeight*d;if(!s)return;cv.width=cv.height=Math.round(s);let x=cv.getContext('2d');x.clearRect(0,0,s,s);x.translate(s/2,s*.52);drawGuardIcon(x,{kind,m:1},s*.34)}
// Called every frame; writes only what changed.
function stripUpdate(){if(!bootOn)return;if(!stripEl)stripBuild();let s=lobbyState(),step=stripStep(s);if(stripKeys[4]!==step){stripKeys[4]=step;stripEl.querySelector('.lstep').innerHTML=step}
 s.slots.forEach((q,i)=>{let key=q.on?[q.sp,q.ability,q.ready,q.leaving,stripControls(q.input).join(),settings.attackMode].join('|'):'free|'+stripJoinKeys().join();if(stripKeys[i]===key)return;stripKeys[i]=key;
  let el=stripEl.querySelectorAll('.lslot')[i],cv=el.querySelector('.portrait'),load=el.querySelector('.lload');el.classList.toggle('free',!q.on);el.classList.toggle('ready',!!q.ready);
  cv.dataset.sp=q.sp;cv.dataset.mode=q.on?q.ready?'win':'idle':'sil';cv._k=null;
  load.querySelector('span').textContent=q.on?q.leaving?`LEAVING ${q.leaving}`:ABILITIES[q.ability].label.toUpperCase():'JOIN';load.classList.toggle('leaving',!!q.leaving);
  let ic=load.querySelector('canvas');ic.hidden=!q.on;if(q.on)stripLoadIcon(ic,q.ability);
  el.querySelector('.lkeys').innerHTML=q.on?stripControls(q.input).map(([k,a])=>`<span>${stripKey(k)}${a}</span>`).join(''):`<span>${stripJoinKeys().map(stripKey).join('')}to join</span>`})}
