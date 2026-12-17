/* ---------- Lights Out: the original manor, every light off ----------
   The same house, props and rules, with three changes:
   - no lamps, chandeliers, fires or moonlit windows (only the candles the hider is after still burn)
   - the hider can only become an object while standing still
   - seekers film with camcorders: a light on top that runs for 25 s from full, then dies.
     Switched off (or dead) it recharges straight away, empty to full in 12 s */
const LOUT={bat:25,recharge:12,minOn:0.2};
const isDark=()=>!!(M&&MAPS[M.map]&&MAPS[M.map].dark);
const lampGlow=k=>!isDark()&&(k==='lamp'||k==='candelabra');

// host: the camcorder light switch
function darkAction(g,id,role,e,a,t){
  if(a.a!=='torch')return false;
  if(!isDark()||role!=='seeker')return true;
  if(e.to)e.to=0;else if((e.cam||0)>=LOUT.bat*LOUT.minOn)e.to=1;
  return true;
}
// host: drain while on, recharge while off. Starts full and on
function darkTick(g,t){
  if(!isDark())return;const dt=Math.min(0.2,t-(g.dkT||t));g.dkT=t;
  for(const id of g.seekers){const e=g.ents[id];if(e.cam==null){e.cam=LOUT.bat;e.to=1;}
    if(g.phase!=='seek'){e.cam=LOUT.bat;continue;}
    if(e.to){e.cam-=dt;if(e.cam<=0){e.cam=0;e.to=0;}}
    else{e.cam=Math.min(LOUT.bat,e.cam+dt*LOUT.bat/LOUT.recharge);
      if(isBot(id)&&e.cam>=LOUT.bat*0.7)e.to=1;}} // bots switch back on once they have a decent charge
}
// client: is the hider allowed to change into something right now?
function darkStill(){
  if(!isDark()||!moving)return false;
  toast('Stand still to become an object.');return true;
}
// client: lighting for this view. Your own light, the soft glow your eyes give you without it,
// and the other seekers' beams sweeping the rooms
function darkLight(role){
  if(!isDark()||!V)return [];
  if(role==='seeker'){const on=V.to&&V.bt>0;LT.amb=on?1.3:1.0;LT.ambK=on?0.2:0.13;LT.base=0.004;
    LT.R=on?CFG.torch:0;LT.k=on?(V.bt<CFG.battery*0.15&&Math.sin(now()*31)*Math.sin(now()*9.3)>0.5?0.55:1):0;}
  else{LT.amb=1.6;LT.ambK=0.2;LT.base=0.004;}
  const out=[];
  for(const id of V.seekers||[]){if(id===NET.me)continue;const e=V.ents[id],r=RP[id]||e;if(!e||!e.to||e.bt<=0||cloakedFor(id,role)||ghostFor(id,role))continue;
    out.push({x:r.x,y:r.y,a:e.a,R:CFG.torch,k:1});}
  return out;
}
// client: the camcorder's viewfinder, drawn over a seeker's view
function camcorderHUD(role,T){
  if(!isDark()||role!=='seeker'||!V||(V.ph!=='seek'&&V.ph!=='hide'))return;
  const c=ctx,W=CW,H=CH,on=V.to&&V.bt>0,frac=Math.max(0,Math.min(1,V.bt/CFG.battery)),secs=frac*LOUT.bat,m=Math.max(16,Math.min(W,H)*0.05);
  c.save();
  // grain and scanlines: heavier with the light off
  c.globalAlpha=on?0.05:0.11;c.fillStyle='#000';for(let y=(T*40|0)%3;y<H;y+=3)c.fillRect(0,y,W,1);
  c.globalAlpha=1;for(let k=0;k<(on?60:160);k++){c.fillStyle=`rgba(200,210,200,${Math.random()*(on?0.07:0.12)})`;c.fillRect(Math.random()*W,Math.random()*H,1+Math.random()*2,1);}
  // viewfinder corners (kept clear of the buttons and panels along the top) and centre cross
  c.strokeStyle='rgba(235,240,235,.7)';c.lineWidth=2;const L=m*0.9,top=Math.max(m,96);
  for(const [x,y,sx,sy] of [[m,top,1,1],[W-m,top,-1,1],[m,H-m,1,-1],[W-m,H-m,-1,-1]]){c.beginPath();c.moveTo(x,y+sy*L);c.lineTo(x,y);c.lineTo(x+sx*L,y);c.stroke();}
  c.lineWidth=1.5;c.beginPath();c.moveTo(W/2-10,H/2);c.lineTo(W/2+10,H/2);c.moveTo(W/2,H/2-10);c.lineTo(W/2,H/2+10);c.stroke();
  // one line along the top of the viewfinder: REC and timecode on the left, battery on the right
  c.font="600 15px 'Chakra Petch',monospace";c.textBaseline='middle';const ty=top+18,lx=m+16,rx=W-m-16;
  if(Math.floor(T*1.6)%2===0){c.fillStyle='#e8322c';c.beginPath();c.arc(lx+6,ty,6,0,7);c.fill();}
  c.fillStyle='rgba(240,240,235,.9)';c.textAlign='left';c.fillText('REC',lx+18,ty);
  const el=Math.max(0,CFG.seek-(V.tl||0)),tc=`${String(Math.floor(el/60)).padStart(2,'0')}:${String(Math.floor(el%60)).padStart(2,'0')}:${String(Math.floor(T*25%25)).padStart(2,'0')}`;
  c.fillText(V.ph==='seek'?tc:'STBY',lx+58,ty);
  const bw=40,bh=18,bx=rx-bw-4,by=ty-bh/2,low=on&&frac<0.25;
  c.strokeStyle=low?'#ff6b5a':'rgba(240,240,235,.9)';c.lineWidth=2;c.strokeRect(bx,by,bw,bh);c.fillStyle=c.strokeStyle;c.fillRect(bx+bw,by+5,4,bh-10);
  const bars=Math.ceil(frac*4);for(let k=0;k<bars;k++){if(low&&Math.floor(T*4)%2)break;c.fillStyle=low?'#ff6b5a':on?'rgba(240,240,235,.9)':'#7fd17a';c.fillRect(bx+3+k*9,by+3,7,bh-6);}
  c.textAlign='right';c.fillStyle=low?'#ff8a7a':'rgba(240,240,235,.9)';
  c.fillText(on?`LIGHT ${Math.ceil(secs)}s`:frac>=1?'LIGHT OFF':`CHARGING ${Math.round(frac*100)}%`,bx-10,ty);
  if(!on&&frac<LOUT.minOn){c.textAlign='center';c.font="600 17px 'Chakra Petch',monospace";c.fillStyle=`rgba(255,140,120,${0.6+0.3*Math.sin(T*5)})`;c.fillText('BATTERY DEAD — CHARGING',W/2,H*0.7);}
  c.restore();
}
