function voiceBlip(p,mood){if(!settings.voiceBlips||!audioOn)return;audioRoute='voice';try{voiceBlipNotes(p,mood)}finally{audioRoute='sfx'}}
function voiceBlipNotes(p,mood){let f=VOICE_PITCH[avSpecies(p)]||700,wave=avSpecies(p)==='frog'?'square':'triangle';
 if(mood==='ow'){sweep(f*1.3,f*.7,.09,wave,.03);sweep(f*1.1,f*.8,.07,wave,.025,.1)}
 else if(mood==='die'){sweep(f*.9,f*1.9,.12,wave,.035);sweep(f*1.9,f*.5,.22,wave,.03,.12)}
 else if(mood==='bonk'){sweep(f*1.5,f,.06,wave,.03);sweep(f,f*1.25,.08,wave,.025,.07)}
 else{for(let i=0;i<3;i++)sweep(f*rand(.9,1.3),f*rand(.8,1.4),.05,wave,.022,i*.06)}}
function squelch(style){if(!audioOn)return;let full=goreFull();if(settings.goreLevel<=0){sweep(1400,2400,.08,'sine',.03);return}
 noise(.18,full?.07:.04,full?380:900,0,'lowpass');sweep(220,55,.16,'sine',full?.06:.03,.01);if(full)noise(.09,.04,2600,.05,'bandpass');
 if(['car','sport','truck','phase','heavy'].includes(style)){noise(.05,.05,4200,.02,'highpass');noise(.05,.04,3600,.09,'highpass')}}
// Audio channels: every sound plays through a bus (sfx by default, voice for the gibberish, music for the loop) into a
// master bus, each set by its volume setting (applyVolumes runs with the music tick and on every settings change).
let audioBus=null,audioRoute='sfx';
function busFor(kind){if(!audioBus){let c=audioCtx,m=c.createGain();m.connect(c.destination);audioBus={master:m};for(let k of ['sfx','voice','music']){audioBus[k]=c.createGain();audioBus[k].connect(m)}applyVolumes()}return audioBus[kind]}
function applyVolumes(){if(!audioBus||!audioCtx)return;let t=audioCtx.currentTime;for(let [k,v] of [['master',settings.masterVolume],['sfx',settings.sfxVolume],['voice',settings.voiceVolume]])audioBus[k].gain.setTargetAtTime(v,t,.03)}
let musicGain=null,musicNext=0,musicStep=0,userGestured=false;const pluckCache=new Map();
// Chords (strummed strings, low to high) and thumb-bass roots per bar; the run plays in the last bar's second half.
const GUITAR_BARS=[{ch:[48,52,55,60,64],b:36},{ch:[48,53,57,60,65],b:41},{ch:[47,50,55,59,62],b:43},{ch:[48,52,55,60,64],b:36},{ch:[45,52,57,60,64],b:45},{ch:[48,53,57,60,65],b:41},{ch:[47,50,55,59,62],b:43},{ch:[48,52,55,60,64],b:36}];
const STRUM=['D',null,'D','U',null,'U','D','U'],GUITAR_RUN=[[5,67],[6,69],[7,71]];
function midiHz(m){return 440*2**((m-69)/12)}
// One plucked note as a Karplus–Strong buffer: softened noise in a delay line, averaged as it loops.
function pluckBuffer(m,dur){let key=m+'|'+dur;if(pluckCache.has(key))return pluckCache.get(key);let sr=audioCtx.sampleRate,n=Math.floor(sr*dur),N=Math.max(2,Math.round(sr/midiHz(m))),d=new Float32Array(n),b=new Float32Array(N);
 for(let i=0;i<N;i++)b[i]=Math.random()*2-1;for(let pass=0;pass<3;pass++)for(let i=1;i<N;i++)b[i]=(b[i]+b[i-1])*.5;
 let p=0,decay=m<45?.997:.995;for(let i=0;i<n;i++){let a=b[p],c=b[(p+1)%N];d[i]=a;b[p]=(a+c)*.5*decay;p=(p+1)%N}let ab=audioCtx.createBuffer(1,n,sr);ab.copyToChannel(d,0);pluckCache.set(key,ab);return ab}
function musicPluck(t,m,vol,dur,cut=2600){let src=audioCtx.createBufferSource(),f=audioCtx.createBiquadFilter(),g=audioCtx.createGain();
 src.buffer=pluckBuffer(m,1.6);f.type='lowpass';f.frequency.value=cut;g.gain.setValueAtTime(vol,t);g.gain.setValueAtTime(vol,t+dur*.6);
 g.gain.exponentialRampToValueAtTime(.0001,t+dur);src.connect(f).connect(g).connect(musicGain);src.start(t);src.stop(t+dur+.02)}
function musicShaker(t,vol){if(!noiseBuffer){noiseBuffer=audioCtx.createBuffer(1,audioCtx.sampleRate,audioCtx.sampleRate);let d=noiseBuffer.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
 let src=audioCtx.createBufferSource(),f=audioCtx.createBiquadFilter(),g=audioCtx.createGain();src.buffer=noiseBuffer;f.type='highpass';f.frequency.value=6500;
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+.07);
  src.connect(f).connect(g).connect(musicGain);src.start(t,Math.random()*.5);src.stop(t+.08)}
function inMenuScreen(){return $('#mainMenu').classList.contains('active')||$('#join').classList.contains('active')||$('#keybinds').classList.contains('active')}
function musicWanted(){return settings.music&&audioOn&&!paused&&(inMenuScreen()||$('#game').classList.contains('active')&&(phase==='countdown'||phase==='play'||phase==='roundEnd'||phase==='camp'))}
function musicLevel(){return settings.musicVolume*.45}
function musicTick(){applyVolumes();if(!musicWanted()||!userGestured){musicNext=0;musicStep=0;if(musicGain&&audioCtx)musicGain.gain.setTargetAtTime(0,
 audioCtx.currentTime,.05);return}try{audioCtx??=new(window.AudioContext||window.webkitAudioContext)();if(!musicGain){musicGain=audioCtx.createGain();
 musicGain.gain.value=0;musicGain.muffle=audioCtx.createBiquadFilter();musicGain.muffle.type='lowpass';musicGain.muffle.frequency.value=20000;
 musicGain.connect(musicGain.muffle).connect(busFor('music'))}
 let now=audioCtx.currentTime,e8=60/MUSIC_BPM/2;if(!(musicGain.ducking>now))musicGain.gain.setTargetAtTime(musicLevel(),now,.08);if(musicNext<now)musicNext=now+.05;
 while(musicNext<now+.35){if(bootOn){bootMarch(musicNext,musicStep,e8);musicNext+=e8;musicStep++;continue}let i=musicStep%64,bar=GUITAR_BARS[Math.floor(i/8)],k=i%8,stroke=STRUM[k],t=musicNext;
  if(stroke){let notes=stroke==='D'?bar.ch.slice(1):bar.ch.slice(1).reverse(),acc=stroke==='D'?(k===0||k===6?.34:.26):.17;notes.forEach((m,n)=>musicPluck(t+n*(stroke==='D'?.013:.009),m,acc*(stroke==='U'&&n>1?.8:1),stroke==='D'?.62:.34,stroke==='D'?2600:3400))}
  if(k===0||k===4)musicPluck(t,bar.b,.55,1.05,900);
  musicShaker(t,k%2?.022:.013);
  if(i>=56)for(let [rk,m] of GUITAR_RUN)if(rk===k)musicPluck(t,m,.28,.4,3000);
  musicNext+=e8;musicStep++}}catch{}}
function musicDuck(){if(!musicGain||!audioCtx)return;let t=audioCtx.currentTime,d=clamp(settings.musicDuck,0,1);if(d<=0)return;let g=musicGain.gain,fq=musicGain.muffle.frequency,hold=Math.max(musicGain.holdEnd||0,t+DIP_DOWN+DIP_HOLD),low=musicLevel()*(1-d),cut=20000*(900/20000)**d;
 musicGain.holdEnd=hold;musicGain.ducking=hold+DIP_BACK;for(let [p,v0,v1] of [[g,low,musicLevel()],[fq,cut,20000]]){p.cancelScheduledValues(t);
  p.setValueAtTime(p.value,t);if(p.value>v0+1e-4)p.linearRampToValueAtTime(v0,t+DIP_DOWN);p.setValueAtTime(v0,hold);p.linearRampToValueAtTime(v1,hold+DIP_BACK)}}
setInterval(musicTick,100);
// Browsers only start audio after a gesture; the first key, click or pad press wakes it.
// A gamepad press counts too (polled with the music tick, on every screen), a suspended context is asked to resume on
// every tick and on focus, and if Chrome still holds it (pad presses don't always unlock audio) one toast asks for a
// key or click.
let audioHintShown=false,audioStuckT=0;
function resumeAudio(){if(audioCtx?.state==='suspended')audioCtx.resume().catch(()=>{})}
function markGesture(){userGestured=true;resumeAudio()}for(let ev of ['pointerdown','keydown','mousedown','touchend','click'])window.addEventListener(ev,markGesture,{capture:true});window.addEventListener('focus',resumeAudio);
function padGestureTick(){if(!userGestured)for(let g of navigator.getGamepads?.()||[])if(g?.buttons.some(b=>b.pressed)){userGestured=true;break}
 if(!userGestured||!audioCtx||audioCtx.state!=='suspended'){audioStuckT=0;return}resumeAudio();if((audioStuckT+=.1)>1.5&&!audioHintShown&&audioOn&&settings.music){audioHintShown=true;toast('Press any key or click to turn the sound on',3200)}}
setInterval(padGestureTick,100);
// Death and respawn feedback. Presentation only: rules and timings are Experiment Ianis 01's. A scene holds one view's
// short-lived effects, remains, screen shake and hit-stop: the arena (gameScene) or the settings preview. Each vehicle uses the same
// vocabulary at its own weight: trucks hit hardest, sports cars are sharp and streaky, taxis sit between.
const VEHICLE_FX={car:{shake:1,shakeTime:.22,particles:9,splat:1.3,stretch:1.35,speed:[150,340],rumble:.8},truck:{shake:2.5,shakeTime:.45,particles:14,
 splat:1.65,stretch:1.45,speed:[170,460],rumble:1},sport:{shake:1.2,shakeTime:.2,particles:8,splat:1.2,stretch:1.9,speed:[250,550],rumble:.7,streaks:true}};
const KO_TIME=1.2,LAND_TIME=.24,CARD_FX_TIME=.5,WARN_TICKS=3,DROP_HEIGHT=260;
