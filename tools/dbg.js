// Dev-only debug hook. `node tools/build.mjs --dev` appends this file inside the game's IIFE, so it sees the game's
// scope; shared builds never contain it. From the browser pane (javascript_tool) or tools/smoke.mjs:
//   DBG('code')       evaluates code in the game's scope and returns the last expression's value (no bare `return`)
//   DBG.state()       phase, flow, round and each player's position, health, fill and round wins; in the duel also
//                     height z, speed v (R/s), movement state st and clip (kungfu-combat)
//   DBG.start(n)      fakes n pads, opens character select, joins and readies n players and starts a match (intro card off)
//   DBG.step(s)       runs s seconds of simulation at the fixed STEP, faster than real time
//   DBG.endRound(i)   ends the round won by player i and opens the tally with its lock skipped (the duel: a KO, DBG.ko)
//   DBG.finish(i)     plays the match out (player i wins each round) to the awards screen
//   DBG.play(), DBG.face(i, j, d), DBG.attack(pad), DBG.ko(i, j)   the duel's rounds and strikes (kungfu-combat, below)
//   DBG.down(j, i), DBG.settle(j), DBG.stand(i)   S3's knockdown (kungfu-combat, below)
//   DBG.reset(d), DBG.run(to), DBG.grab(pad)   S5's context moves and grab (kungfu-combat, below)
//   DBG.strike(pad, k)  K08: taps a fake pad's jab (0, X), hook (1, Y) or kick (2, B) for one step
//   DBG.pads(n)       fakes n connected standard pads; DBG.press(pad, button, down) holds or releases a button
//   DBG.teleport(i, x, y), DBG.car(lane, type, progress)
//   DBG.lab(clip, f, o) opens the Anim Lab paused on a clip's frame (camera, focus, retarget mode)
//   DBG.freeze()      stops the frame loop (frameTick) so a stepped frame can be drawn and inspected; DBG.thaw()
// Auto-pause (hidden tab, pad Start) is off in dev builds: screenshots hide the pane, which would pause the match.
// Tips: call draw3D() after stepping a frozen frame; the 3D floor cues live in R3.decalCanvas; project(x,0,y) gives
// the CSS-pixel position of world point (x,y); a microtask queued inside DBG runs only after the call returns.
{
const realPause=pauseMatch,fakePads=[];
pauseMatch=by=>{if(by==='keyboard')realPause(by)};
const fakePad=index=>({index,id:`DBG pad ${index}`,connected:true,mapping:'standard',timestamp:0,axes:[0,0,0,0],
  buttons:Array.from({length:17},()=>({pressed:false,touched:false,value:0}))});
const stepOnce=()=>{if(gameScene.hitStop>0){gameScene.hitStop=Math.max(0,gameScene.hitStop-STEP);return}snapPrev();simulate(STEP);consumeInputEdges()};
const DBG=window.DBG=code=>eval(code);
Object.assign(DBG,{
  state(){
    return{phase,flow,round,paused,matchOver,
      players:players.map(p=>({id:p.id,name:p.name,x:Math.round(p.x),y:Math.round(p.y),hp:p.hp,alive:p.alive,fill:p.fill,roundWins:p.roundWins,
        ...p.mv&&{z:+(p.z||0).toFixed(1),v:+(len(p.vx,p.vy)/duelU()).toFixed(2),st:p.mv.crouch?'crouch':p.mv.st,clip:p.mv.pl.clip,dummy:!!p.dummy}})),
      cars:cars.length};
  },
  pads(n){
    while(fakePads.length<n)fakePads.push(fakePad(fakePads.length));
    Object.defineProperty(navigator,'getGamepads',{value:()=>[0,1,2,3].map(i=>fakePads[i]||null),configurable:true});
    updatePadEdges();
    return fakePads.length;
  },
  press(pad,button,down=true){let b=fakePads[pad].buttons[button];b.pressed=b.touched=down;b.value=down?1:0;updatePadEdges()},
  start(n=2){
    DBG.pads(n);settings.introCard=false;
    openJoin();
    for(let i=0;i<n;i++)joinPad(i);
    for(let j of joined)if(!j.ready)toggleReady(j);
    startMatch();
    return DBG.state();
  },
  step(s=1){for(let k=Math.round(s/STEP);k>0&&inMatchPlay()&&!paused;k--)stepOnce();return DBG.state()},
  endRound(i=0){
    if(DUEL){DBG.ko(i,1-i);if(flow==='tally')flowAt-=FLOW_LOCK*1000;return DBG.state()}
    while(phase==='countdown')stepOnce();
    if(phase!=='play')throw Error(`DBG.endRound: phase is ${phase}`);
    endRound(players[i],'dbg');clearTimeout(flowTimer);showTally();flowAt-=FLOW_LOCK*1000;
    return DBG.state();
  },
  finish(i=0){
    for(let guard=0;flow!=='awards';guard++){
      if(guard>50)throw Error(`DBG.finish: stuck at phase ${phase}, flow ${flow}`);
      if(flow==='tally'){flowAt-=FLOW_LOCK*1000;flowContinue()}
      else if(flow==='ratings')finishRatings(true);
      else DBG.endRound(i);
    }
    return DBG.state();
  },
  // kungfu-combat duel: play() steps until the round is in play (the intro over, no KO hold), stopping at a match's end;
  // face(i, j, d) puts player i d R in front of player j along x, each facing the other; attack(pad) taps a fake pad's X
  // for one step; ko(i, j) has player i jab player j out from 5 health, then plays the KO hold out.
  play(){for(let g=0;g<4000&&inMatchPlay()&&!(phase==='play'&&!duelKO);g++)stepOnce();return DBG.state()},
  face(i=0,j=1,d=2.2){DBG.stand(i);DBG.stand(j);let a=players[i],b=players[j],U=duelU();Object.assign(a,{x:b.x-d*U,y:b.y,fx:1,fy:0,vx:0,vy:0});Object.assign(b,{fx:-1,fy:0});snapPrev();return DBG.state()},
  attack(pad=0){DBG.press(pad,2,true);stepOnce();DBG.press(pad,2,false)},
  ko(i=0,j=1){DBG.play();if(phase!=='play')throw Error(`DBG.ko: phase is ${phase}`);DBG.face(i,j);players[j].hp=5;DBG.attack(players[i].input.pad);
    for(let g=0;g<600&&!duelKO;g++)stepOnce();if(!duelKO)throw Error('DBG.ko: no KO');for(let g=0;g<4000&&duelKO;g++)stepOnce();return DBG.state()},
  // S3: down(j, i) knocks player j down as player i's roundhouse would, from i's side; settle(j) steps until j's body
  // has settled (and returns its down state); stand(i) puts a downed or rising fighter back on its feet at once.
  down(j=1,i=0){let q=players[j],p=players[i],dx=q.x-p.x,dy=q.y-p.y,d=len(dx,dy)||1;duelKnockdown(q,{x:dx/d,y:dy/d},duelMoveCfg(2),p);return DBG.state().players[j]},
  settle(j=1){let m=players[j].mv;for(let g=0;g<600&&m.down&&!m.down.set;g++)stepOnce();let d=m.down;return d&&{set:d.set,landed:ragLanded(d.rg),setT:d.setT,t:+d.t.toFixed(2)}},
  stand(i){let p=players[i],m=p.mv;if(!m||!p.alive||m.st!=='down'&&m.st!=='getup')return;Object.assign(m,{st:'ground',down:null,getup:null,atk:null,topDy:0});p.z=0},
  // S5: reset(d) puts both fighters on their feet at full health with a fresh movement state, P1 d R west of P2 at the
  // arena's centre, facing each other; run(to, atk) runs P1 (pad 0, LT held: K08's Run) east until within to R of P2 (and taps
  // Attack still running); grab(pad) taps a fake pad's LB (K08) for one step.
  reset(d=2.2){for(let p of players)Object.assign(p,{hp:p.hpMax||settings.duelHp,alive:true,z:0,vz:0,vx:0,vy:0,mv:duelFresh()});let a=players[0],b=players[1],U=duelU();
    Object.assign(b,{x:W/2,y:H/2,fx:-1,fy:0});Object.assign(a,{x:b.x-d*U,y:b.y,fx:1,fy:0});snapPrev();return DBG.state()},
  run(to=3,atk=false){let a=players[0],b=players[1],g=navigator.getGamepads()[0];g.axes[0]=1;DBG.press(0,6,true);for(let n=0;n<600&&len(a.x-b.x,a.y-b.y)>to*duelU();n++)stepOnce();
    if(atk)DBG.attack(0);g.axes[0]=0;DBG.press(0,6,false)},
  grab(pad=0){DBG.press(pad,4,true);stepOnce();DBG.press(pad,4,false)},
  strike(pad=0,k=0){let b=[2,3,1][k];DBG.press(pad,b,true);stepOnce();DBG.press(pad,b,false)},
  teleport(i,x,y){Object.assign(players[i],{x,y});snapPrev();return DBG.state().players[i]},
  car(lane=0,type='car',progress=0){let c=makeCar(trafficLanes[lane],progress,type);cars.push(c);return c},
  freeze(){cancelAnimationFrame(portraitRaf);portraitRaf=0},
  thaw(){if(!portraitRaf){last=performance.now();startPortraits()}},
  // Anim Lab (kungfu-combat): opens it paused on clip at frame f. o: cam ('side', 'front', 'play', 'top'), focus (a
  // slot: 0 the skeleton, 1–4 rat, cat, frog, penguin; -1 all), mode ('zone' or 'limb'), straight. Draws one frame.
  lab(clip,f=0,o={}){if(!lab.open)labOpen();Object.assign(ANIM_TUNE,{mode:o.mode??ANIM_TUNE.mode,straight:o.straight??ANIM_TUNE.straight});
    animPlay(lab.pl,clip,{blend:0,queue:[]});lab.pl.from=null;lab.pl.loop=true;lab.play=false;lab.pl.t=f/ANIM_FPS;labCam(o.cam||'side');lab.focus=o.focus??-1;
    labForm();labSyncUI();labDraw();return{clip,f,move:labMove(clip)}},
});
}
