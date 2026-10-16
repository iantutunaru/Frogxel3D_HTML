// Character avatars (chibi critters): each player's picked animal (rat, cat, frog or penguin; the slot's own
// animal by default: Azure a rat, Ember a cat, Moss a frog, Violet a penguin). The critters are 3D (critters3D); this
// file keeps their shared units and 2D helpers. Avatar units are body radii r with the feet at the origin, y up
// negative. The feet stand AV_FOOT·r below the hitbox centre so the torso sits inside the hitbox ring.
const AV_SPECIES=['rat','cat','frog','penguin'],AV_FOOT=.4,AV_TOP=-2.55,AV_SWITCH=Math.PI/4,AV_HYST=.2;
// Face anchors per species for injuries, reactions and remains: eye whites (front x, y, rx, ry), the side-view eye,
// the nose, mouth and torn-ear spot in the front and side views.
const AV_FACE={
 rat:{ex:.25,ey:-1.76,erx:.2,ery:.25,side:[.44,-1.76],nose:[0,-1.48],sideNose:[1.02,-1.5],mouth:[0,-1.24],sideMouth:[.74,-1.28],ear:[.64,-2.16],sideEar:[-.12,-2.2],head:[0,-1.62,.82,.72],band:-2.02},
 cat:{ex:.27,ey:-1.74,erx:.21,ery:.26,side:[.42,-1.74],nose:[0,-1.44],sideNose:[.92,-1.5],mouth:[0,-1.3],sideMouth:[.74,-1.3],ear:[.58,-2.3],sideEar:[0,-2.3],head:[0,-1.62,.84,.7],band:-2},
 frog:{ex:.42,ey:-2.02,erx:.21,ery:.22,side:[.33,-2.02],nose:[0,-1.55],sideNose:[.85,-1.55],mouth:[0,-1.2],sideMouth:[.6,-1.24],ear:[.42,-2.22],sideEar:[.3,-2.22],head:[0,-1.5,.9,.6],band:-1.7},
 penguin:{ex:.25,ey:-1.7,erx:.19,ery:.24,side:[.4,-1.7],nose:[0,-1.34],sideNose:[.95,-1.42],mouth:[0,-1.14],sideMouth:[.8,-1.3],ear:[.04,-2.3],sideEar:[0,-2.3],head:[0,-1.62,.8,.7],band:-2.02}};
// A gold crown with its base centred on the origin, w wide: a band, three points with pearls and a ruby, ink outline.
function drawCrown(x,w){let h=w*.62,b=w/2;x.save();x.lineJoin='round';x.strokeStyle=PAL.ink;x.lineWidth=Math.max(1.5,w*.07);
 x.beginPath();x.moveTo(-b,0);x.lineTo(-b*1.08,-h);x.lineTo(-b*.45,-h*.52);x.lineTo(0,-h*1.12);x.lineTo(b*.45,-h*.52);x.lineTo(b*1.08,-h);x.lineTo(b,0);x.closePath();x.fillStyle='#ffcf3f';x.fill();x.stroke();
 x.fillStyle='#fff3b0';x.globalAlpha=.7;x.beginPath();x.moveTo(-b*.8,-h*.12);x.lineTo(-b*.86,-h*.7);x.lineTo(-b*.6,-h*.45);x.closePath();x.fill();x.globalAlpha=1;
 x.beginPath();x.rect(-b,-h*.24,2*b,h*.3);x.fillStyle='#e8a417';x.fill();x.stroke();
 for(let [px,py] of [[-b*1.08,-h],[0,-h*1.12],[b*1.08,-h]]){x.beginPath();x.arc(px,py,w*.09,0,TAU);x.fillStyle='#fff3b0';x.fill();x.lineWidth=Math.max(1,w*.045);x.stroke()}
 x.beginPath();x.arc(0,-h*.45,w*.11,0,TAU);x.fillStyle='#ff5c7c';x.fill();x.lineWidth=Math.max(1,w*.045);x.stroke();x.restore()}
// Gore colours and level, shared by the 3D injuries (critters3d.js), remains and bleeding.
const GORE_RED='#c8102e',GORE_DARK='#7a0a1e',GORE_PINK='#ff8fa8';
function goreFull(){return settings.goreLevel>=2}
function hexMix(a,b,k){let p=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),A=p(a),B=p(b);return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*k).toString(16).padStart(2,'0')).join('')}
// The injury tiers start below hpTier1, hpTier2 and hpTier3 (% of maxHealth); below hpTier3 is the danger zone (lowHp).
// hurtK is the share of health lost, which darkens the body (hurtColor) and drives its droop (critter3D).
function dmgTier(p){if(!settings.fxDamageLook||!p.alive||p.hp==null)return 0;return tierAt(hpFrac(p))}
function tierAt(k){let [a,b,c]=[settings.hpTier1,settings.hpTier2,settings.hpTier3].map(v=>v/100).sort((m,n)=>n-m);return k<c?3:k<b?2:k<a?1:0}
function hpFrac(p){return p.hp==null?1:clamp(p.hp/(p.hpMax||settings.maxHealth),0,1)}
function lowHp(p){return p.alive&&p.hp>0&&hpFrac(p)<settings.hpTier3/100}
function hurtK(p){return settings.fxDamageLook&&p.alive?1-hpFrac(p):0}
// Exhausted: washed out, lighter and greyer, where injury darkens.
function paleColor(c){return hexMix(hexMix(c,'#c9cdd2',.55),'#ffffff',.3)}
function hurtColor(col,h){return hexMix(col,'#0f1318',Math.round(h*settings.hurtDarken/2)/50)}
// The body colour: darkened toward ink by the share of health lost, up to hurtDarken at 0 HP (quantised to 2% steps),
// and during a damage flash mixed toward white, then red, by the hit's weight (quantised so each player only ever uses
// a few palettes).
function avatarColor(p){let base=hurtColor(p.color,hurtK(p));if(exhaustedLook(p))base=paleColor(base);let cf=chargeFlashK(p);if(cf>0)base=hexMix(base,'#ffffff',
 Math.round(cf*.8*10)/10);if(oobBlinkOn(p))return hexMix(base,'#ffffff',.7);if(!settings.fxDamageFlash||!(p.dmgFlashT>0))return base;
 let u=1-p.dmgFlashT/(p.dmgFlashDur||.2),k=.45+.55*(p.dmgFlashK||0),white=u<.4,amt=Math.round(k*(white?1:1-(u-.4)/.6)*10)/10;return hexMix(base,
 white?'#ffffff':'#ff3344',amt)}
// The player's picked character; preview frogs without one use their colour's slot animal.
function avSpecies(p){return p.sp||AV_SPECIES[Math.max(0,colors.indexOf(p.color))]}
// Character portraits: 3D busts (drawBust3D) framed from the ears to the paws, so any character takes any player
// colour. Every portrait (lobby, HUD and win card) sits in the street-sign frame; empty lobby slots show it in grey.
// A bust shows PORTRAIT_SPAN body-radius units below the head top.
const PORTRAIT_SPAN=2.2;
const PORTRAIT_SIL_FRAME='#2a333e';
