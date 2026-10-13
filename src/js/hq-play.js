// ---------- Campaign HQ: what the room does ----------
// The room's moving parts, reset on every entry (bootInitParts under the flag).
function hqInitParts(){bootRoom=null;bootForceT=0;bootRec={t:0,exploded:0,slots:{}}}
function hqSpawnNpcs(){}
// Use targets (bootTargets under the flag): none yet.
function hqTargets(){return[]}
// The lobby's step under the flag (bootStep): the players, the mats; the parade ground's rule runs on the mats
// (bootInStage is hqOnMat), so bootStageStep and bootReadyStep work unchanged.
function hqStepAll(dt){bootRec.t+=dt;bootRoomStep(dt);bootStageStep();cars=[];updatePlayers(dt);bootNpcStep(dt);bootDropStep(dt)}
function hqZoneOf(){return null}
// Live parts (bootLive3D under the flag): the ready mats, each in its slot's colour with its number painted on the
// camera-side band (a critter on the mat hides its middle), dimmed while the slot is free; its owner on it lights it,
// anyone else makes it glow faintly.
function hqLive3D(list){let q=hqPlan(),T=M4.t;q.mats.forEach((m,i)=>{let own=players.find(p=>!p.npc&&p.baseSlot===i),by=hqMatBy(i),on=!!own&&by===own,
  c0=rgb(colors[i]),col=on?c0:mixc(c0,rgb(HQC.plank),own?.35:.7),hint=by&&!on,pulse=.5+.5*Math.sin(performance.now()*.008);
 if(on)P(list,SHAPE.rbox,T(m.x,.8,m.y+HQ_MAT_BAND/2),[HQ_MAT_W+14,1.6,HQ_MAT_D+HQ_MAT_BAND+14],mixc(rgb('#fff3b0'),[1,1,1],.4*pulse),{mode:1,ow:0,cast:false});
 P(list,SHAPE.rbox,T(m.x,1.4+(on?1:0),m.y+HQ_MAT_BAND/2),[HQ_MAT_W,2.8,HQ_MAT_D+HQ_MAT_BAND],hint?mixc(col,[1,1,1],.3):col,on?{mode:1}:{});
 P(list,SHAPE.rbox,T(m.x,2.2+(on?1:0),m.y),[HQ_MAT_W-16,2.8,HQ_MAT_D-16],on?mixc(col,[1,1,1],.35):mixc(col,[1,1,1],.1),on?{mode:1,ow:0}:{ow:0});
 bootQuad(list,bootSignTex('hqmat'+i,128,128,(x,w,h)=>{x.clearRect(0,0,w,h);x.font='900 104px "Arial Black","Segoe UI Black",system-ui,sans-serif';x.textAlign='center';
  x.textBaseline='middle';x.lineJoin='round';x.lineWidth=16;x.strokeStyle='rgba(42,30,51,.85)';x.strokeText(String(i+1),w/2,h/2+6);x.fillStyle='#fff6e2';x.fillText(String(i+1),w/2,h/2+6)}),
  M4.ch(T(m.x,3.8,m.y+HQ_MAT_D/2+HQ_MAT_BAND-1),M4.rx(-Math.PI/2)),26,26,true)})}
// The room loop (bootMarch under the flag): silent for now.
function hqMusic(){}
