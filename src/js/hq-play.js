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
// Live parts (bootLive3D under the flag): the ready mats, each in its slot's colour and number, dimmed while the slot
// is free; stood on by its owner it lights, by anyone else it glows faintly.
function hqLive3D(list){let q=hqPlan(),T=M4.t;q.mats.forEach((m,i)=>{let own=players.find(p=>!p.npc&&p.baseSlot===i),by=hqMatBy(i),on=!!own&&by===own,
  col=own?rgb(colors[i]):mixc(rgb(colors[i]),rgb(HQC.plank),.65),k=on?1:by?.25:0;
 P(list,SHAPE.rbox,T(m.x,1.2,m.y),[HQ_MAT_W,2.4,HQ_MAT_D],k?mixc(col,[1,1,1],.18*k):col,on?{mode:1,ow:INKW()}:{});
 bootQuad(list,bootSignTex('hqmat'+i,128,128,(x,w,h)=>{x.clearRect(0,0,w,h);x.fillStyle='rgba(255,250,240,.92)';x.font='900 96px "Arial Black","Segoe UI Black",system-ui,sans-serif';
  x.textAlign='center';x.textBaseline='middle';x.fillText(String(i+1),w/2,h/2+6)}),M4.ch(T(m.x,2.6,m.y+15),M4.rx(-Math.PI/2)),30,30,true)})}
// The room loop (bootMarch under the flag): silent for now.
function hqMusic(){}
