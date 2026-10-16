// X42.01 (mashMelee): the match rules panel on character select, and each card's input buffer chip.
// Your card first, then the match: before ready, a player's Grab switches their own input buffer (j.buf); once ready,
// it opens Match rules, which that player then drives (▲▼ row, ◀▶ value; Grab, Block or B closes). M or a click opens
// it for the mouse and either keyboard. The footer's Traffic and Grab chips give way to one Match rules chip with a
// summary of every row, and the settings line moves into the panel. While the panel is open the match can't start; opening it refuses a start hold under way.
// Each change toasts who made it.
const RULE_TIMES=[0,60,90,120,180,240,300];
const RULE_ROWS=[
 {k:'trafficMode',label:'Traffic',vals:()=>TRAFFIC_MODES,fmt:v=>TRAFFIC_INFO[v].label,desc:v=>TRAFFIC_INFO[v].desc},
 {k:'grabMode',label:'Grab',vals:()=>GRAB_MODES,fmt:v=>GRAB_INFO[v].label,desc:v=>GRAB_INFO[v].desc},
 {k:'roundWins',label:'Rounds to win',vals:()=>[1,2,3,4,5],fmt:v=>`First to ${v}`,desc:()=>'Rounds a candidate needs to take office'},
 {k:'roundTimeLimit',label:'Round time limit',vals:()=>RULE_TIMES,fmt:v=>v?fmtClock(v):'Off',desc:v=>v?'At the limit, the fuller vote count wins; a tie goes to overtime':'Rounds run until someone fills the zone'},
 {k:'attackOutOfBlock',label:'Attack out of Block',vals:()=>[true,false],fmt:v=>v?'On':'Off',desc:v=>v?'Attack or Grab while blocking drops the guard and starts the move':'Release Block before you can attack'},
 {k:'attackOutOfPhase',label:'Attack out of Phase',vals:()=>[true,false],fmt:v=>v?'On':'Off',desc:v=>v?'Attack or Grab while phasing turns you solid and starts the move':'Stop phasing before you can attack'}];
let rules={open:false,owner:null,sel:0,flick:{}};
function rulesOpen(){return mashOn()&&rules.open}
// owner: 'pad:N', 'kb:N', or null for the mouse and either keyboard.
function openRules(owner,by){if(!mashOn())return;rules.open=true;rules.owner=owner;rules.by=by||'';rules.sel=0;$('#rulesOverlay').classList.add('open');
 toggleTips(false);toggleControls(false);beep(620,.06,'triangle',.045);beep(860,.08,'triangle',.04,.05);renderRules();lobbyChanged()}
function closeRules(){if(!rules.open)return;rules.open=false;rules.owner=null;$('#rulesOverlay').classList.remove('open');beep(560,.06,'triangle',.04);
 beep(400,.08,'triangle',.035,.05);lobbyChanged()}
// Leaving character select shuts the panel without a sound.
function dropRules(){rules.open=false;rules.owner=null;$('#rulesOverlay')?.classList.remove('open')}
function ruleValueText(r){return r.fmt(settings[r.k])}
// Steps one row's value; a value off the list (from the settings screen) steps to its neighbour.
function stepRule(i,d){let r=RULE_ROWS[i],vs=r.vals(),cur=settings[r.k],at=vs.indexOf(cur);
 if(at<0){at=d>0?vs.findIndex(v=>v>cur):vs.length-1-[...vs].reverse().findIndex(v=>v<cur);if(at<0||at>=vs.length)at=d>0?0:vs.length-1}else at=(at+d+vs.length)%vs.length;
 settings[r.k]=vs[at];beep(520+at*90,.05,'triangle',.04);toast(`${rules.by?rules.by+': ':''}${r.label} → ${ruleValueText(r)}`);renderRules();renderJoin()}
function moveRuleSel(d){rules.sel=(rules.sel+d+RULE_ROWS.length)%RULE_ROWS.length;beep(480,.04,'triangle',.03);renderRules()}
function renderRules(){if(!mashOn())return;let box=$('#rulesRows');if(!box)return;
 box.innerHTML=RULE_ROWS.map((r,i)=>`<div class="rrow${i===rules.sel?' sel':''}" data-i="${i}"><span class="rlabel">${r.label}</span><span class="rval"><button type="button" class="rarrow" data-i="${i}" data-d="-1">◀</button><b>${ruleValueText(r)}</b><button type="button" class="rarrow" data-i="${i}" data-d="1">▶</button></span><span class="rdesc">${r.desc(settings[r.k])}</span></div>`).join('');
 $('#rulesOpt').innerHTML=`Other settings (Settings screen): ${optLineHTML()}`;$('#rulesBy').textContent=rules.by?`${rules.by} is choosing`:'Mouse or keyboard'}
// The footer chip: every row at a glance, two lines.
function renderRulesChip(){let on=mashOn();for(let id of ['#trafficChip','#grabChip','#optLine'])$(id).hidden=on;let c=$('#rulesChip');c.hidden=!on;if(!on)return;
 let armed=joined.some(j=>j.ready),lim=settings.roundTimeLimit;c.classList.toggle('armed',armed);
 $('#rulesSum').textContent=`${trafficLabel()} · ${grabLabel()} · First to ${settings.roundWins} · ${lim?fmtClock(lim)+' rounds':'No time limit'}`;
 $('#rulesSum2').textContent=`Out of Block ${settings.attackOutOfBlock?'on':'off'} · Out of Phase ${settings.attackOutOfPhase?'on':'off'}`;
 $('#rulesHint').innerHTML=armed?'<b>Grab</b> when ready · <b>M</b> · click':'Ready up, then <b>Grab</b> · <b>M</b> · click'}
// A joined player's Grab on character select.
function joinGrabPress(j,owner){if(!mashOn()){if(j.ready)cycleGrabMode();else lockedBeep();return}
 if(!j.ready){toggleBuffer(j);return}openRules(owner,names[j.slot])}
function toggleBuffer(j){j.buf=j.buf===false;renderJoin();beep(j.buf?740:520,.06,'triangle',.045);beep(j.buf?990:390,.07,'triangle',.04,.05)}
// Keyboard on character select while the panel is open: the owner's keys (or either set's, when the mouse opened it)
// drive it; Esc or M closes. Returns true when the key was the panel's.
function rulesKey(set,code){if(!rulesOpen())return false;if(rules.owner&&rules.owner!=='kb:'+set)return false;let k=keysets[set];
 if(code===k.move.up)moveRuleSel(-1);else if(code===k.move.down)moveRuleSel(1);else if(code===k.move.left)stepRule(rules.sel,-1);
 else if(code===k.move.right)stepRule(rules.sel,1);else if(code===k.grab||code===k.ability)closeRules();return true}
// A pad on character select while the panel is open: the owner's D-pad or stick drives it; LB, B or the ability closes.
function rulesPad(pad,edge,g){if(!rulesOpen()||rules.owner!=='pad:'+pad)return false;
 let ay=g.axes[1]||0,ax=g.axes[0]||0,f=rules.flick[pad]||{x:0,y:0};
 if(edge(PAD_UP)||!f.y&&ay<-.6)moveRuleSel(-1);else if(edge(PAD_DOWN)||!f.y&&ay>.6)moveRuleSel(1);
 if(edge(PAD_LEFT)||!f.x&&ax<-.6)stepRule(rules.sel,-1);else if(edge(PAD_RIGHT)||!f.x&&ax>.6)stepRule(rules.sel,1);
 rules.flick[pad]={x:Math.abs(ax)>.6?1:Math.abs(ax)<.3?0:f.x,y:Math.abs(ay)>.6?1:Math.abs(ay)<.3?0:f.y};
 if(edge(PAD_L1)||edge(1)||edge(PAD_R1)||edge(PAD_R2))closeRules();return true}
function bindRulesUI(){if(!mashOn())return;$('#rulesChip').onclick=()=>rulesOpen()?closeRules():openRules(null);$('#rulesClose').onclick=closeRules;
 $('#rulesOverlay').onclick=e=>{if(e.target===e.currentTarget){closeRules();return}let a=e.target.closest('.rarrow');if(a){rules.sel=+a.dataset.i;stepRule(rules.sel,+a.dataset.d);return}
  let r=e.target.closest('.rrow');if(r){rules.sel=+r.dataset.i;renderRules()}}}
// Character select's help texts for X42.01's buttons.
function rulesHelpTexts(){if(!mashOn())return;let card='On your card: <b>◀ ▶</b> pick a critter · <b>▲ ▼</b> pick Block or Phase · <b>Light</b> tutorial on or off · <b>Grab</b> input buffer on or off';
 $('#tipsPick').innerHTML=`${card} · <b>Push/Dash</b> to ready · once ready, <b>Grab</b> opens Match rules · hold <b>Start</b> or <b>Enter</b> to play`;
 $('#ctlPick').innerHTML=`${card} · <b>Push/Dash</b> ready · <b>Block / Phase</b> unready, then leave · once ready, <b>Grab</b> opens Match rules`}
