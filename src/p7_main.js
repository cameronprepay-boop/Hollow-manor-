/* ---------- touch controls ---------- */
const JOY={x:0,y:0};let joyId=null,joyO=null,lookId=null,lookX=0,lookY=0,btnKey='';
const SENS=0.0065;
function joyMove(t){
  const dx=t.clientX-joyO.x,dy=t.clientY-joyO.y,R=50,L=Math.hypot(dx,dy),k=L>R?R/L:1;
  JOY.x=dx*k/R;JOY.y=dy*k/R;$('joy').firstElementChild.style.transform=`translate(${dx*k}px,${dy*k}px)`;
}
$('joyZone').addEventListener('touchstart',e=>{e.preventDefault();const t=e.changedTouches[0];if(joyId!==null)return;
  joyId=t.identifier;joyO={x:t.clientX,y:t.clientY};joyT0=performance.now();joyMoved=0;const j=$('joy');j.style.left=t.clientX+'px';j.style.top=t.clientY+'px';j.style.display='block';$('joyHint').style.display='none';joyMove(t);},{passive:false});
let lookT0=0,lookX0=0,lookY0=0,lookMoved=0,joyT0=0,joyMoved=0;
$('lookZone').addEventListener('touchstart',e=>{e.preventDefault();const t=e.changedTouches[0];if(lookId!==null)return;lookId=t.identifier;lookX=lookX0=t.clientX;lookY=lookY0=t.clientY;lookT0=performance.now();lookMoved=0;},{passive:false});
addEventListener('touchmove',e=>{
  if(!TOUCH||screen!=='game')return;
  for(const t of e.changedTouches){
    if(t.identifier===joyId){joyMoved=Math.max(joyMoved,Math.hypot(t.clientX-joyO.x,t.clientY-joyO.y));joyMove(t);}
    else if(t.identifier===lookId){lookMoved=Math.max(lookMoved,Math.hypot(t.clientX-lookX0,t.clientY-lookY0));myAng+=(t.clientX-lookX)*SENS*SET.sens;pitch+=(SET.invert?1:-1)*(t.clientY-lookY)*0.004*SET.sens;clampPitch();lookX=t.clientX;lookY=t.clientY;}
  }
  if(joyId!==null||lookId!==null)e.preventDefault();
},{passive:false});
function touchEnd(e){for(const t of e.changedTouches){
  if(t.identifier===joyId){joyId=null;JOY.x=JOY.y=0;$('joy').style.display='none';
    if(performance.now()-joyT0<280&&joyMoved<14)tapTarget(t.clientX,t.clientY);}
  if(t.identifier===lookId){lookId=null;
    // a quick tap (not a drag) on an object checks it / turns you into it
    if(performance.now()-lookT0<280&&lookMoved<14)tapTarget(t.clientX,t.clientY);}}}
addEventListener('touchend',touchEnd);addEventListener('touchcancel',touchEnd);
const TB={
  sprint:{l:'Sprint',s:'short burst',f:doSprint},become:{l:'Become',s:'turn into it',big:1,f:doBecome,up:()=>stopLight()},
  check:{l:'Check',s:'or tap it',big:1,f:doCheck,c:'seek'},torch:{l:'Torch',f:doTorch,c:'seek'},hound:{l:'Hound',s:'finds room',f:doHound,c:'seek'},cloak:{l:'Cloak',f:doCloak,c:'seek'},mimic:{l:'Mimic',s:'ambush',f:doMimic,c:'seek'},curio:{l:'Random',s:'any object',f:doCurio},rise:{l:'Rise',f:()=>{K.ri=1;},up:()=>{K.ri=0;}},sink:{l:'Sink',f:()=>{K.si=1;},up:()=>{K.si=0;}},salt:{l:'Salt',f:doSalt,c:'seek'},scream:{l:'Scream',f:doScream,c:'seek'}
};
function touchFrame(){
  const rl=myRole(),res=V.ph==='result';
  const IK={hound:'F',cloak:'Q',mimic:'Q'};
  const eyes=rl==='seeker'&&V.ph==='hide';
  const list=res||eyes?[]:rl==='hider'?['curio','sprint','become']:rl==='seeker'?(isPhantomMode()?['rise','sink','check']:(isDark()?['torch']:[]).concat(['hound',CFG.seekPower==='mimic'?'mimic':'cloak','sprint','check'])):[];
  const key=list.join(',')+(eyes?'|eyes':'');
  if(key!==btnKey){btnKey=key;
    $('tBtns').classList.toggle('many',list.length>4);
    $('tBtns').innerHTML=list.map(k=>`<button data-k="${k}" class="${TB[k].big?'big ':''}${TB[k].c||''}">${TB[k].l}${TB[k].s?`<small>${TB[k].s}</small>`:''}</button>`).join('');
    for(const b of $('tBtns').children){b.addEventListener('touchstart',e=>{e.preventDefault();e.stopPropagation();b.classList.add('press');buzz(8);TB[b.dataset.k].f();},{passive:false});
      const up=e=>{e.preventDefault();b.classList.remove('press');if(TB[b.dataset.k].up)TB[b.dataset.k].up();};b.addEventListener('touchend',up,{passive:false});b.addEventListener('touchcancel',up,{passive:false});}
    const maze=(rl==='hider'||rl==='seeker')&&!eyes;$('joyZone').style.display=$('lookZone').style.display=maze&&!res?'block':'none';$('joyHint').style.display=maze&&!res&&joyId===null?'block':'none';
    if(!maze){joyId=lookId=null;JOY.x=JOY.y=0;$('joy').style.display='none';}
  }
  const me=V.ents[NET.me];
  for(const b of $('tBtns').children){const k=b.dataset.k;
    if(k==='scream'&&me)b.classList.toggle('cd',me.scr>0);
    if(k==='curio'){const lab=M.rite&&V.rc>=0?'Drop':'Random';if(b.firstChild&&b.firstChild.nodeType===3&&b.firstChild.textContent!==lab)b.firstChild.textContent=lab;}
    if(k==='become'){const t=AIM&&AIM.kind==='c'?'Hold to snuff':M.rite&&V.rc>=0?'Lay it':AIM&&AIM.kind==='r'?'Take':'Become';if(b.firstChild&&b.firstChild.textContent!==t)b.firstChild.textContent=t;}
    if(k==='salt')b.classList.toggle('cd',V.yc>0||V.sl.length>=CFG.saltMax);
    if(k==='sprint'&&me)b.classList.toggle('cd',me.sc>0&&me.su<=0);
    if(k==='hound')b.classList.toggle('cd',V.hc>0);
    if(k==='cloak'&&me)b.classList.toggle('cd',me.ckc>0);
    if(k==='check'){b.classList.toggle('cd',V.chk>0);if(isPhantomMode()&&PRED){const lab=phState(PRED.x,PRED.y,PRED.pz,PRED.phase)==='floor'?'Check':'Drop';if(b.firstChild&&b.firstChild.nodeType===3&&b.firstChild.textContent!==lab)b.firstChild.textContent=lab;}}
    if(k==='rise')b.classList.toggle('on',!!K.ri);if(k==='sink')b.classList.toggle('on',!!K.si);
    if(k==='torch')b.classList.toggle('on',!!V.to&&V.bt>0);
    if(k==='cloak'&&me)b.classList.toggle('on',me.ck>0);
    if(k==='mimic'&&me){b.classList.toggle('on',!!me.p);b.classList.toggle('cd',!me.p&&me.ckc>0);const lab=me.p?'Unmask':'Mimic';if(b.firstChild&&b.firstChild.nodeType===3&&b.firstChild.textContent!==lab)b.firstChild.textContent=lab;}
    // seconds left on anything that's recharging
    const left=!me?0:k==='check'?V.chk:k==='hound'?V.hc:k==='cloak'?(me.ck>0?0:me.ckc):k==='mimic'?(me.p?0:me.ckc):k==='sprint'?(me.su>0?0:me.sc):0;
    const n=left>0.05&&left<90?Math.ceil(left)+'s':'';if((b.dataset.n||'')!==n){if(n)b.dataset.n=n;else delete b.dataset.n;}
  }
}

/* ---------- top-down map: end of round ---------- */
const MAPW=()=>isOutdoor()?FW:M.W; // outdoors there's only the one level to show
function drawMap(role,result,eyes){
  const s=cam.s,T=now();
  ctx.fillStyle='#050608';ctx.fillRect(0,0,CW,CH);initTextures();
  for(let y=0;y<M.H;y++)for(let x=0;x<M.W;x++){
    const lx=isUp(x)?x-OX:x;if(lx<0||lx>=FW||(isOutdoor()&&isUp(x)))continue;
    const [sx,sy]=toScreen(x,y),ti=y*M.W+x,ob=M.ob[ti],low=M.lowH[ti];
    const base=M.room[ti]>=0?THEMES[M.rooms[M.room[ti]].t].f:'#2a1e15';
    if((M.g[ti]&&!ob)||(isSecretTile(ti)&&ti!==M.secret)){ctx.fillStyle=M.sp[ti]===2?'#2a3550':M.sp[ti]===1?'#6a3a1a':'#160f0a';ctx.fillRect(sx,sy,s+.5,s+.5);ctx.fillStyle='#2e2016';ctx.fillRect(sx,sy,s+.5,Math.max(2,s*.1));continue;}
    if(M.hole[ti]){ctx.fillStyle='#050403';ctx.fillRect(sx,sy,s+.5,s+.5);ctx.fillStyle='rgba(122,31,36,.35)';for(let k=0;k<3;k++)ctx.fillRect(sx+s*.1,sy+s*(k/3+.05),s*.8,s*.12);continue;}
    ctx.fillStyle=base;ctx.fillRect(sx,sy,s+.5,s+.5);
    const L=M.lm[ti];if(L>0.05){ctx.fillStyle=`rgba(255,200,120,${L*0.18})`;ctx.fillRect(sx,sy,s+.5,s+.5);}else{ctx.fillStyle='rgba(0,0,0,.25)';ctx.fillRect(sx,sy,s+.5,s+.5);}
    if(M.ft[ti]===4||M.ft[ti]===5){ctx.fillStyle=M.ft[ti]===4?'rgba(140,30,40,.35)':'rgba(40,110,60,.35)';ctx.fillRect(sx,sy,s+.5,s+.5);}
    if(ob&&!low){ctx.fillStyle='#5a3e28';ctx.fillRect(sx+s*.06,sy+s*.06,s*.88,s*.88);ctx.strokeStyle='#2a1a0c';ctx.lineWidth=2;ctx.strokeRect(sx+s*.06,sy+s*.06,s*.88,s*.88);}
    else if(ob){ctx.fillStyle=LOWTOP[OBK[ob-1]];ctx.globalAlpha=.75;ctx.fillRect(sx+s*.1,sy+s*.1,s*.8,s*.8);ctx.globalAlpha=1;}
    else if(low){ctx.fillStyle='rgba(122,31,36,.8)';ctx.fillRect(sx+s*.1,sy,s*.8,s);ctx.fillStyle='rgba(255,220,160,.35)';ctx.fillRect(sx+s*.1,sy+s*.8,s*.8,s*.12);}
  }
  ctx.font=`700 ${Math.max(11,s*.6)}px 'Chakra Petch',sans-serif`;ctx.textAlign='center';ctx.fillStyle='#e8d9b8bb';
  {const [a]=toScreen(FW/2,0),[b]=toScreen(OX+FW/2,0),yy=toScreen(0,0)[1]-s*.35;if(isOutdoor())ctx.fillText('THE FIELD',a,yy);else{ctx.fillText('DOWNSTAIRS',a,yy);ctx.fillText('UPSTAIRS',b,yy);}}
  ctx.font=`600 ${Math.max(9,s*.4)}px 'Chakra Petch',sans-serif`;ctx.fillStyle='#ffffff55';
  M.rooms.forEach(r=>{if((THEMES[r.t].secret&&!(M.puzzle&&M.puzzle.open))||r.t==='passage')return;const [rx,ry]=toScreen(r.x,r.t==='hall'||r.t==='dayroom'||r.t==='reception'?14:r.t==='landing'||r.t==='upperhall'?7.5:r.y);ctx.fillText(THEMES[r.t].n.toUpperCase(),rx,ry);});
  for(const [x,y] of M.chand){const [cx,cy]=toScreen(x,y);ctx.fillStyle='rgba(255,210,120,.5)';ctx.beginPath();ctx.arc(cx,cy,s*.25,0,7);ctx.fill();}
  for(const i of (M.lifts||[])){const [lx,ly]=toScreen(i%M.W+.5,Math.floor(i/M.W)+.5);ctx.fillStyle='#8fd0e0';ctx.fillRect(lx-s*.3,ly-s*.3,s*.6,s*.6);ctx.fillStyle='#0c1418';ctx.font=`700 ${Math.max(8,s*.45)|0}px Inter,sans-serif`;ctx.textAlign='center';ctx.fillText('⇅',lx,ly+s*.16);}
  M.props.forEach((p,i)=>{if(isSecretTile(tileOf(p.x,p.y)))return;const t=TX.prop[p.k],h=s*Math.min(1.1,PT[p.k].h+0.35),w=h*t.width/t.height;let [px,py]=toScreen(p.x,p.y);if(V.wob[i]>T)px+=Math.sin(T*48)*s*.06;ctx.drawImage(t,px-w/2,py-h*0.8,w,h);});
  for(const cd of (M.candles||[])){if(isSecretTile(tileOf(cd.x,cd.y)))continue;const [cx2,cy2]=toScreen(cd.x,cd.y);ctx.fillStyle=cd.lit?'#4a4038':'#ffd27a';ctx.beginPath();ctx.arc(cx2,cy2,s*(cd.lit?.32:.22),0,7);ctx.fill();if(cd.lit){ctx.strokeStyle='rgba(255,210,120,.5)';ctx.lineWidth=2;ctx.beginPath();ctx.arc(cx2,cy2,s*.5,0,7);ctx.stroke();}}
  if(M.faces)M.faces.w.forEach(w=>{const [fx,fy]=toScreen(w.x,w.y);ctx.fillStyle=w.done?'#97C459':'#FAC775';ctx.beginPath();ctx.arc(fx,fy,s*.55,0,7);ctx.fill();ctx.fillStyle='#2C2C2C';ctx.font=`700 ${Math.max(9,s*.5)|0}px sans-serif`;ctx.textAlign='center';ctx.fillText('☺',fx,fy+s*.18);});
  if(M.rite){const R=M.rite,ph=0.5+0.5*Math.sin(T*4);
    R.relics.forEach((r,i)=>{const [px,py]=toScreen(r.hx,r.hy);ctx.fillStyle='#8a847a';ctx.fillRect(px-s*.3,py-s*.3,s*.6,s*.6);if(r.st===0){ctx.drawImage(TX.relic[i],px-s*.4,py-s*.45,s*.8,s*.8*TX.relic[i].height/TX.relic[i].width);
      if(eyes){ctx.strokeStyle=`rgba(255,215,130,${0.6+0.4*ph})`;ctx.lineWidth=2;ctx.beginPath();ctx.arc(px,py,s*(0.7+0.15*ph),0,7);ctx.stroke();}}});
    if(myRole()!=='seeker'||R.known){const [ax,ay]=toScreen(R.al[0],R.al[1]);ctx.drawImage(TX.altar,ax-s*.8,ay-s*.6,s*1.6,s*1.6*TX.altar.height/TX.altar.width);ctx.font=`700 ${Math.max(9,s*.42)|0}px 'Chakra Petch',sans-serif`;ctx.textAlign='center';ctx.fillStyle='#e0708a';ctx.fillText('ALTAR',ax,ay+s*.95);}
    if(R.ex){const [ex,ey]=toScreen(R.ex[0],R.ex[1]);ctx.fillStyle=`rgba(150,255,200,${0.5+0.4*ph})`;ctx.beginPath();ctx.arc(ex,ey,s*.7,0,7);ctx.fill();}}
  {const hp=houndPos();if(hp){const [hx,hy]=toScreen(hp.x,hp.y),w=s*.9;ctx.globalAlpha=.85;ctx.drawImage(TX.houndR[0],hx-w/2,hy-w*.5,w,w*40/64);ctx.globalAlpha=1;
    if(hp.howl){const ph=(T*1.5)%1;ctx.strokeStyle=`rgba(170,234,255,${1-ph})`;ctx.lineWidth=3;ctx.beginPath();ctx.arc(hx,hy,s*(0.5+ph*1.5),0,7);ctx.stroke();}}}
  if(V.reveal&&T<V.reveal.until){const r=M.rooms[V.reveal.room],[rx,ry]=toScreen(r.x,r.y),ph=(T*1.5)%1;ctx.strokeStyle=`rgba(255,90,90,${1-ph})`;ctx.lineWidth=3;ctx.beginPath();ctx.arc(rx,ry,s*(1+ph*3),0,7);ctx.stroke();}
  M.doors.forEach((d,i)=>{
    const [sx,sy]=toScreen(d.x,d.y),horizWalls=M.g[d.y*M.W+d.x-1]&&M.g[d.y*M.W+d.x+1],salted=V.sl.includes(i);
    ctx.save();ctx.translate(sx+s/2,sy+s/2);if(!horizWalls)ctx.rotate(Math.PI/2);
    ctx.fillStyle='#c0803a';ctx.fillRect(-s/2,-s*.12,s*.12,s*.24);ctx.fillRect(s/2-s*.12,-s*.12,s*.12,s*.24);
    if(salted){ctx.fillStyle='#f4f1ea';ctx.fillRect(-s/2+s*.12,-s*.05,s-s*.24,s*.1);}
    ctx.restore();
  });
  for(const id in RP){
    const e=V.ents[id],r=RP[id],rl=V.roles[id];if(!e||(eyes&&rl==='hider'))continue;
    const [sx,sy]=toScreen(r.x,r.y),a=e.a;
    if(e.p&&PT[e.p]){const t=TX.prop[e.p],h=s*Math.min(1.1,PT[e.p].h+0.35),w=h*t.width/t.height;ctx.drawImage(t,sx-w/2,sy-h*0.8,w,h);
      ctx.setLineDash([4,3]);ctx.strokeStyle=ROLE[rl].c;ctx.lineWidth=2;ctx.beginPath();ctx.arc(sx,sy-h*.3,Math.max(w,h)*.62,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);}
    else{ctx.fillStyle=ROLE[rl].c;ctx.beginPath();ctx.arc(sx,sy,s*CFG.R,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#000';ctx.lineWidth=Math.max(1.5,s*.05);ctx.stroke();
      ctx.fillStyle='#0a0b0f';ctx.beginPath();ctx.arc(sx+Math.cos(a)*s*.15,sy+Math.sin(a)*s*.15,s*.07,0,Math.PI*2);ctx.fill();}
    ctx.font=`600 ${Math.max(11,s*.5)}px Inter,sans-serif`;ctx.textAlign='center';ctx.fillStyle='#ffffffcc';ctx.fillText(V.names[id]||'',sx,sy-s*.55);
  }
  if(eyes){const ph=0.5+0.5*Math.sin(T*4);for(const cd of (M.candles||[])){if(cd.lit||isSecretTile(tileOf(cd.x,cd.y)))continue;const [cx,cy]=toScreen(cd.x,cd.y);
      ctx.fillStyle=`rgba(255,200,110,${0.18+0.15*ph})`;ctx.beginPath();ctx.arc(cx,cy,s*1.1,0,7);ctx.fill();ctx.strokeStyle=`rgba(255,215,130,${0.6+0.4*ph})`;ctx.lineWidth=2;ctx.beginPath();ctx.arc(cx,cy,s*(0.55+0.15*ph),0,7);ctx.stroke();}}
  if(result&&V.res&&V.res.tr){
    const res=V.res;
    for(const [key,col] of [['h','94,230,168'],['s0','255,90,90'],['s1','255,150,120']]){
      const tr=res.tr[key]||[];if(tr.length<2)continue;
      ctx.strokeStyle=`rgba(${col},0.45)`;ctx.lineWidth=Math.max(2,s*.12);ctx.lineJoin='round';ctx.lineCap='round';ctx.beginPath();
      tr.forEach(([x,y],k,A)=>{const [px,py]=toScreen(x,y);k&&Math.hypot(x-A[k-1][0],y-A[k-1][1])<1.6?ctx.lineTo(px,py):ctx.moveTo(px,py);});ctx.stroke();
    }
    const pulse=(T*1.5)%1,rings=[[...toScreen(res.hp[0],res.hp[1]),'94,230,168']];(res.sps||[]).forEach(p=>rings.push([...toScreen(p[0],p[1]),'255,90,90']));
    for(const [px,py,c] of rings){ctx.strokeStyle=`rgba(${c},${1-pulse})`;ctx.lineWidth=3;ctx.beginPath();ctx.arc(px,py,s*(0.5+pulse*1.2),0,Math.PI*2);ctx.stroke();}
  }
  if(V.taunt&&T<V.taunt.until){const [tx,ty]=toScreen(V.taunt.x,V.taunt.y),ph=(T*1.5)%1;ctx.strokeStyle=`rgba(210,160,255,${1-ph})`;ctx.lineWidth=3;ctx.beginPath();ctx.arc(tx,ty,s*(0.4+ph*1.4),0,Math.PI*2);ctx.stroke();}
}

/* ---------- caught: the seeker's face rushes up to the screen and screams ----------
   Only drawn after the round has ended, so the extra detail costs nothing during play. */
const JF={};
function jumpAssets(){
  if(JF.base)return;
  const rnd=(()=>{let x=1234567;return()=>((x=(x*16807)%2147483647)/2147483647);})();
  // film grain
  {const [c,x]=mkCanvas(256,256),id=x.createImageData(256,256);for(let i=0;i<id.data.length;i+=4){const v=rnd()*255;id.data[i]=id.data[i+1]=id.data[i+2]=v;id.data[i+3]=255;}x.putImageData(id,0,0);JF.grain=c;}
  // the face, without eyes or mouth (they animate)
  const N=1024,[c,x]=mkCanvas(N,N),cx=N/2,cy=N*0.54,S=N*0.5;JF.base=c;
  // hood with folds and lank hair
  {const g=x.createRadialGradient(cx,cy-S*.1,S*.2,cx,cy,S*1.05);g.addColorStop(0,'#1a141c');g.addColorStop(.7,'#0b080c');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.beginPath();x.ellipse(cx,cy-S*.06,S*.98,S*1.02,0,0,7);x.fill();
    x.lineCap='round';for(let i=0;i<60;i++){const sx=cx+(rnd()-.5)*S*1.6,l=S*(.4+rnd()*.7);x.strokeStyle=`rgba(${rnd()<.5?40:5},${rnd()<.5?32:4},${rnd()<.5?44:6},${.3+rnd()*.4})`;x.lineWidth=2+rnd()*10;
      x.beginPath();x.moveTo(sx,cy-S*.95);x.bezierCurveTo(sx+(rnd()-.5)*80,cy-S*.5,sx+(rnd()-.5)*120,cy,sx+(rnd()-.5)*60,cy-S*.95+l*1.6);x.stroke();}}
  // mask shape
  x.save();x.beginPath();x.ellipse(cx,cy,S*.52,S*.74,0,0,7);x.clip();
  {const g=x.createRadialGradient(cx-S*.12,cy-S*.3,S*.05,cx,cy,S*.85);g.addColorStop(0,'#f3ecdd');g.addColorStop(.55,'#c9c0ad');g.addColorStop(1,'#5f584c');x.fillStyle=g;x.fillRect(0,0,N,N);}
  // cheek hollows, brow ridge, temples
  for(const [px,py,r,a] of [[-.3,.12,.3,.35],[.3,.12,.3,.35],[-.45,-.35,.25,.3],[.45,-.35,.25,.3],[0,.62,.35,.4]]){const g=x.createRadialGradient(cx+px*S,cy+py*S,0,cx+px*S,cy+py*S,r*S);g.addColorStop(0,`rgba(40,30,22,${a})`);g.addColorStop(1,'rgba(40,30,22,0)');x.fillStyle=g;x.fillRect(0,0,N,N);}
  {const g=x.createLinearGradient(0,cy-S*.42,0,cy-S*.2);g.addColorStop(0,'rgba(255,250,240,.0)');g.addColorStop(.5,'rgba(255,250,240,.35)');g.addColorStop(1,'rgba(60,45,30,.35)');x.fillStyle=g;x.fillRect(cx-S*.45,cy-S*.42,S*.9,S*.22);}
  // grime, pits and stains
  for(let i=0;i<5000;i++){const v=rnd()<.5;x.fillStyle=v?`rgba(30,22,15,${rnd()*.25})`:`rgba(255,250,235,${rnd()*.12})`;const r=rnd()*3+.5;x.fillRect(cx+(rnd()-.5)*S*1.1,cy+(rnd()-.5)*S*1.5,r,r);}
  for(let i=0;i<14;i++){const px=cx+(rnd()-.5)*S*.9,py=cy+(rnd()-.5)*S*1.3,r=S*(.04+rnd()*.12),g=x.createRadialGradient(px,py,0,px,py,r);g.addColorStop(0,`rgba(${90+rnd()*40},${45+rnd()*20},${25},${.25+rnd()*.25})`);g.addColorStop(1,'rgba(90,50,25,0)');x.fillStyle=g;x.fillRect(px-r,py-r,r*2,r*2);}
  // cracks: dark line with a pale edge, branching
  const crack=(px,py,ang,len,w,depth)=>{for(let i=0;i<len;i+=8){const nx=px+Math.cos(ang)*8,ny=py+Math.sin(ang)*8;
      x.strokeStyle='rgba(20,14,10,.9)';x.lineWidth=w;x.beginPath();x.moveTo(px,py);x.lineTo(nx,ny);x.stroke();
      x.strokeStyle='rgba(255,252,240,.5)';x.lineWidth=w*.6;x.beginPath();x.moveTo(px+w,py+w*.5);x.lineTo(nx+w,ny+w*.5);x.stroke();
      px=nx;py=ny;ang+=(rnd()-.5)*.7;w*=.985;if(depth<3&&rnd()<.06)crack(px,py,ang+(rnd()<.5?-1:1)*(.6+rnd()*.6),len*.45,w*.7,depth+1);}};
  crack(cx+S*.18,cy-S*.74,1.75,S*.75,5,0);crack(cx-S*.4,cy-S*.5,.9,S*.4,4,0);crack(cx+S*.46,cy+S*.1,2.4,S*.35,3.5,0);crack(cx-S*.1,cy+S*.72,-1.5,S*.3,3,0);
  // eye sockets: deep, soft-edged, veined
  for(const d of [-1,1]){const ex=cx+d*S*.2,ey=cy-S*.2;
    const g=x.createRadialGradient(ex,ey,S*.05,ex,ey,S*.2);g.addColorStop(0,'rgba(0,0,0,1)');g.addColorStop(.55,'rgba(10,5,5,.95)');g.addColorStop(1,'rgba(40,20,15,0)');x.fillStyle=g;x.beginPath();x.ellipse(ex,ey,S*.2,S*.24,d*.25,0,7);x.fill();
    for(let i=0;i<22;i++){let px=ex+Math.cos(i)*S*.12,py=ey+Math.sin(i*1.7)*S*.15,an=Math.atan2(py-ey,px-ex);x.strokeStyle=`rgba(${110+rnd()*60},20,20,${.35+rnd()*.3})`;x.lineWidth=1+rnd()*2;x.beginPath();x.moveTo(px,py);
      for(let k=0;k<6;k++){px+=Math.cos(an)*S*.025;py+=Math.sin(an)*S*.025;an+=(rnd()-.5)*.9;x.lineTo(px,py);}x.stroke();}}
  // nose slits
  x.fillStyle='#0a0606';for(const d of [-1,1]){x.beginPath();x.ellipse(cx+d*S*.04,cy+S*.07,S*.018,S*.05,d*.3,0,7);x.fill();}
  x.restore();
  // rim shading so it reads as round
  {const g=x.createRadialGradient(cx,cy,S*.45,cx,cy,S*.78);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.7)');x.fillStyle=g;x.beginPath();x.ellipse(cx,cy,S*.53,S*.75,0,0,7);x.fill();}
  // the teeth, generated once
  JF.teeth={top:[],bot:[]};for(let i=0;i<15;i++){JF.teeth.top.push([rnd(),.5+rnd()*.7,.6+rnd()*.6]);JF.teeth.bot.push([rnd(),.4+rnd()*.6,.6+rnd()*.6]);}
  JF.frame=document.createElement('canvas');
}
function drawJump(k){
  jumpAssets();
  const e=x=>1-Math.pow(1-Math.min(1,x),3),W=Math.round(CW),H=Math.round(CH);
  const F=JF.frame;if(F.width!==W||F.height!==H){F.width=W;F.height=H;}const x=F.getContext('2d');
  const S=Math.min(W,H)*(0.16+1.05*e(k/0.34))*(1+0.025*Math.sin(k*47)),shake=(k<1?26:10)*Math.min(1,k/0.08);
  const cx=W/2+(Math.random()-.5)*shake,cy=H*0.5+(Math.random()-.5)*shake,open=e(k/0.3);
  x.fillStyle='#000';x.fillRect(0,0,W,H);
  {const g=x.createRadialGradient(cx,cy,S*0.3,cx,cy,Math.max(W,H)*0.75);g.addColorStop(0,`rgba(${110+Math.random()*40},0,0,.6)`);g.addColorStop(1,'rgba(0,0,0,1)');x.fillStyle=g;x.fillRect(0,0,W,H);}
  // face (2 units = the full base image)
  x.drawImage(JF.base,cx-S,cy-S*1.08,S*2,S*2);
  const U=S,fy=cy-S*.08+S*0.08; // face centre in frame coords
  // mouth: a torn opening, gums, needle teeth, strings of spit
  const mw=U*(0.17+0.07*open),mh=U*(0.05+0.42*open),my=fy+U*0.36+mh*0.3;
  x.save();x.beginPath();for(let i=0;i<=40;i++){const a=i/40*Math.PI*2,j=1+0.07*Math.sin(i*7.3)+0.05*Math.sin(i*3.1);x.lineTo(cx+Math.cos(a)*mw*j,my+Math.sin(a)*mh*j);}x.closePath();
  {const g=x.createRadialGradient(cx,my,0,cx,my,Math.max(mw,mh));g.addColorStop(0,'#000');g.addColorStop(.55,'#1a0204');g.addColorStop(.85,'#4a0a0c');g.addColorStop(1,'#6b1416');x.fillStyle=g;}x.fill();x.clip();
  for(const [row,sgn] of [[JF.teeth.top,1],[JF.teeth.bot,-1]])row.forEach(([p,l,w],i)=>{const tx=cx+(i/(row.length-1)-.5)*mw*1.75,edge=my-sgn*mh*Math.sqrt(Math.max(0,1-Math.pow((tx-cx)/(mw*1.05),2))),len=mh*0.42*l,tw=mw*0.06*w;
    const g=x.createLinearGradient(0,edge,0,edge+sgn*len);g.addColorStop(0,'#8a7a55');g.addColorStop(.35,'#e6dcc0');g.addColorStop(1,'#fffbe8');x.fillStyle=g;
    x.beginPath();x.moveTo(tx-tw,edge-sgn*4);x.quadraticCurveTo(tx-tw*.3,edge+sgn*len*.6,tx+(p-.5)*tw,edge+sgn*len);x.quadraticCurveTo(tx+tw*.3,edge+sgn*len*.6,tx+tw,edge-sgn*4);x.fill();});
  if(open>0.4){x.strokeStyle='rgba(230,225,210,.45)';x.lineWidth=Math.max(1,U*0.004);for(let i=0;i<4;i++){const sx2=cx+(i-1.5)*mw*.45;x.beginPath();x.moveTo(sx2,my-mh*.7);x.quadraticCurveTo(sx2+mw*.1*Math.sin(k*9+i),my+mh*.1,sx2+mw*.05,my+mh*.7);x.stroke();}}
  x.restore();
  // eyes: white-hot pinpoints in red fire, with blood running down
  const flare=k>0.85&&k<1.05?1.6:1;
  for(const d of [-1,1]){const ex=cx+d*U*.2,ey=fy-U*.2,fl=(0.8+0.2*Math.random())*flare,R=U*0.16*fl;
    const g=x.createRadialGradient(ex,ey,0,ex,ey,R);g.addColorStop(0,'rgba(255,255,245,1)');g.addColorStop(.12,'rgba(255,230,200,1)');g.addColorStop(.3,'rgba(255,60,25,.95)');g.addColorStop(.65,'rgba(150,0,0,.5)');g.addColorStop(1,'rgba(80,0,0,0)');
    x.fillStyle=g;x.beginPath();x.arc(ex,ey,R,0,7);x.fill();
    const run=U*0.55*Math.min(1,k/1.3);for(const off of [-.04,.02]){const bx=ex+off*U*d;x.strokeStyle='rgba(110,0,4,.85)';x.lineWidth=U*0.014;x.lineCap='round';x.beginPath();x.moveTo(bx,ey+U*.12);x.quadraticCurveTo(bx+d*U*.02,ey+U*.12+run*.5,bx-d*U*.01,ey+U*.12+run);x.stroke();
      x.fillStyle='rgba(110,0,4,.9)';x.beginPath();x.arc(bx-d*U*.01,ey+U*.12+run,U*0.016,0,7);x.fill();}}
  // put it on screen: a red/cyan double image, grain, torn scanlines, and a negative flash
  ctx.save();ctx.fillStyle='#000';ctx.fillRect(0,0,CW,CH);
  const ab=(k<0.4?14:5)*Math.random();
  ctx.globalAlpha=1;ctx.drawImage(F,0,0,CW,CH);
  ctx.globalCompositeOperation='lighter';ctx.globalAlpha=0.22;ctx.drawImage(F,ab,0,CW,CH);ctx.globalAlpha=0.12;ctx.drawImage(F,-ab,ab*.4,CW,CH);
  ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
  for(let i=0;i<5;i++)if(Math.random()<0.45){const y=Math.random()*CH,h=4+Math.random()*CH*0.06,dx=(Math.random()-.5)*CW*0.08;ctx.drawImage(F,0,y*H/CH,W,h*H/CH,dx,y,CW,h);}
  ctx.globalCompositeOperation='multiply';ctx.globalAlpha=1;ctx.fillStyle='rgb(255,190,180)';ctx.fillRect(0,0,CW,CH);
  ctx.globalCompositeOperation='source-over';
  ctx.globalAlpha=0.13;ctx.globalCompositeOperation='overlay';const ox=-Math.random()*256,oy=-Math.random()*256;
  for(let gx=ox;gx<CW;gx+=256)for(let gy=oy;gy<CH;gy+=256)ctx.drawImage(JF.grain,gx,gy);
  ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
  {const g=ctx.createRadialGradient(CW/2,CH/2,Math.min(CW,CH)*0.3,CW/2,CH/2,Math.max(CW,CH)*0.75);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.85)');ctx.fillStyle=g;ctx.fillRect(0,0,CW,CH);}
  if(k<0.06){ctx.fillStyle=`rgba(255,255,255,${1-k/0.06})`;ctx.fillRect(0,0,CW,CH);}
  if((k>0.52&&k<0.56)||(k>0.95&&k<0.98)){ctx.globalCompositeOperation='difference';ctx.fillStyle='#fff';ctx.fillRect(0,0,CW,CH);ctx.globalCompositeOperation='source-over';}
  if(k>1.45){ctx.fillStyle=`rgba(0,0,0,${Math.min(1,(k-1.45)/0.3)})`;ctx.fillRect(0,0,CW,CH);}
  ctx.restore();
}

/* ---------- clip recorder: keeps the last 10-20 seconds of play, saved with C or the Clip button ----------
   Two recorders take turns restarting every 20 s, 10 s apart, so one of them always holds a complete,
   playable recording of at least the last 10 seconds. Off by default (it costs a little speed). */
const CLIP={on:false,cv:null,cx:null,recs:[],mime:'',stream:null};
function clipMime(){for(const m of ['video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm','video/mp4'])if(window.MediaRecorder&&MediaRecorder.isTypeSupported&&MediaRecorder.isTypeSupported(m))return m;return '';}
function clipStart(){
  if(CLIP.on||!window.MediaRecorder)return;CLIP.mime=clipMime();if(!CLIP.mime){toast('This browser can\'t record clips.');return;}
  CLIP.cv=document.createElement('canvas');CLIP.cv.width=960;CLIP.cv.height=540;CLIP.cx=CLIP.cv.getContext('2d');
  const st=CLIP.cv.captureStream(30);
  try{auInit();if(AU.ctx){if(!AU.recDest){AU.recDest=AU.ctx.createMediaStreamDestination();AU.master.connect(AU.recDest);}for(const t of AU.recDest.stream.getAudioTracks())st.addTrack(t);}}catch(e){}
  CLIP.stream=st;CLIP.on=true;CLIP.recs=[];
  const mk=()=>{const r={chunks:[],t0:performance.now(),mr:new MediaRecorder(st,{mimeType:CLIP.mime,videoBitsPerSecond:2500000})};r.mr.ondataavailable=e=>{if(e.data&&e.data.size)r.chunks.push(e.data);};r.mr.start(500);return r;};
  CLIP.recs=[mk()];
  CLIP.iv=setInterval(()=>{if(!CLIP.on)return;const t=performance.now();
    if(CLIP.recs.length<2&&t-CLIP.recs[0].t0>10000)CLIP.recs.push(mk());
    for(let i=0;i<CLIP.recs.length;i++)if(t-CLIP.recs[i].t0>20000){try{CLIP.recs[i].mr.stop();}catch(e){}CLIP.recs[i]=mk();}},500);
  $('btnClip').classList.remove('hidden');
}
function clipStop(){if(!CLIP.on)return;CLIP.on=false;clearInterval(CLIP.iv);for(const r of CLIP.recs)try{r.mr.stop();}catch(e){}CLIP.recs=[];$('btnClip').classList.add('hidden');}
function clipFrame(){ // copy what's on screen (3D layer + overlay) into the recording canvas
  if(!CLIP.on)return;const c=CLIP.cx,W=CLIP.cv.width,H=CLIP.cv.height;c.fillStyle='#000';c.fillRect(0,0,W,H);
  const sc=Math.max(W/CW,H/CH),w=CW*sc,h=CH*sc,x=(W-w)/2,y=(H-h)/2;
  if(R3.cv&&R3.cv.style.display==='block')c.drawImage(R3.cv,x,y,w,h);c.drawImage(cv,x,y,w,h);
  c.font='600 18px Inter,sans-serif';c.fillStyle='rgba(255,255,255,.55)';c.textAlign='right';c.fillText('HOLLOW MANOR',W-14,H-14);
}
function clipSave(){
  if(!CLIP.on){toast('Turn on the clip recorder in Settings first.');return;}
  const r=CLIP.recs.slice().sort((a,b)=>a.t0-b.t0)[0];if(!r)return;
  const save=()=>{const blob=new Blob(r.chunks,{type:CLIP.mime.split(';')[0]}),a=document.createElement('a'),ext=CLIP.mime.includes('mp4')?'mp4':'webm';
    a.href=URL.createObjectURL(blob);a.download=`hollow-manor-${new Date().toISOString().slice(0,19).replace(/[:T]/g,'-')}.${ext}`;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},4000);};
  try{r.mr.requestData();}catch(e){}setTimeout(save,250);toast(`Clip saved (last ${Math.round((performance.now()-r.t0)/1000)} s).`);SFX.click();
}

/* ---------- main loop ---------- */
let lastFrame=performance.now(),hudCache={},FT_EMA=0.016,RS_T=0;
function setHud(id,html){if(hudCache[id]!==html){hudCache[id]=html;$(id).innerHTML=html;}}
function frame(){
  requestAnimationFrame(frame);
  const tnow=performance.now(),dt=Math.min(0.1,(tnow-lastFrame)/1000);lastFrame=tnow;
  voiceTick();voiceTalkUI();
  if(screen!=='game'||!V||!M){hide3D();return;}
  R3.used=false;
  if(SET.clip&&!CLIP.on)clipStart();
  audioFrame();
  if(TOUCH)touchFrame();
  // adaptive quality: the 3D view is drawn at a lower internal resolution, lowered further if frames get slow
  FT_EMA=FT_EMA*0.95+dt*0.05;
  // automatic quality: shrink the 3D picture's resolution when frames are slow, grow it back when there's headroom
  if(tnow-RS_T>900){RS_T=tnow;if(FT_EMA>0.022&&QW>QMIN)QW=Math.max(QMIN,Math.round(QW*0.85));else if(FT_EMA<0.0152&&QW<QMAX)QW=Math.min(QMAX,QW+40);}
  const insideNow=(myRole()==='hider'||myRole()==='seeker')&&V.ph!=='result';
  dpr=Math.min(window.devicePixelRatio||1,insideNow?1.25:1.5);
  if(CW!==innerWidth||CH!==innerHeight||cv.width!==Math.round(innerWidth*dpr)){CW=innerWidth;CH=innerHeight;cv.width=Math.round(CW*dpr);cv.height=Math.round(CH*dpr);}
  {const Tn=now();for(const id in V.ents){
    const e=V.ents[id];
    if(id!==NET.me){const p=smoothPos(id,Tn);if(p){RP[id]=p;continue;}}
    const r=RP[id];
    if(!r||Math.hypot(r.x-e.x,r.y-e.y)>2)RP[id]={x:e.x,y:e.y};
    else{const k=Math.min(1,dt*20);r.x+=(e.x-r.x)*k;r.y+=(e.y-r.y)*k;}
  }}
  const role=myRole(),result=V.ph==='result',inside=(role==='hider'||role==='seeker')&&!result;
  const myE=V.ents[NET.me];moving=false;
  if(inside&&myE){
    const TM=SET.ctl==='tormey'&&!TOUCH; // Tormey Special: mouse only, the keyboard doesn't move or turn you
    if(!TM)myAng+=(K.tr-K.tl)*2.4*dt*SET.sens;
    const frozen=amStone()||(role==='seeker'&&V.ph==='hide')||(V.ph!=='hide'&&V.ph!=='seek')||(role==='seeker'&&myE.stun>0);
    if(!PRED||frozen)PRED={x:myE.x,y:myE.y,pz:myE.pz};
    else{
      const fwd=TM?K.rf:Math.min(1,K.u+K.rf)-K.d-JOY.y,str=TM?0:K.r-K.l+JOY.x,vx=fwd*Math.cos(myAng)-str*Math.sin(myAng),vy=fwd*Math.sin(myAng)+str*Math.cos(myAng),L=Math.hypot(vx,vy),amt=Math.min(1,L);
      if(isPhantomMode()&&role==='seeker'){moving=phMove(dt,vx,vy,L,amt);if(moving)bobT+=dt*3;}
      else if(L>0.12){const run=myE.su>0||now()<NET.runUntil;let sp=role==='seeker'?CFG.sSpeed:CFG.hSpeed;if(run)sp*=CFG.sprintMul;
        const ox=PRED.x,oy=PRED.y;moveEnt(PRED,vx/L*sp*dt*amt,vy/L*sp*dt*amt);moving=Math.hypot(PRED.x-ox,PRED.y-oy)>0.0005;if(moving)bobT+=dt*sp*2.6;
        {const sj=stairJump(PRED);if(sj){TPU=now()+0.5;if(sj==='lift'){toast(`You ride the dumbwaiter ${isUp(PRED.x)?'up':'down'}.`);noise(0.7,{type:'lowpass',freq:400,vol:.25});tone(110,0.6,{type:'square',vol:.04});}}}}
      const err=isPhantomMode()&&role==='seeker'?(isUp(myE.x)===isUp(PRED.x)||PRED.phase?Math.hypot(toGround(myE.x)-toGround(PRED.x),myE.y-PRED.y):0):flatDist(myE,PRED);if(NET.host?(err>2.5||(err>1&&!moving)):err>4.5)PRED={x:myE.x,y:myE.y};
    }
    const fx=Math.floor(PRED.x),fy=Math.floor(PRED.y);
    for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const tx=fx+dx,ty=fy+dy;if(tx>=0&&ty>=0&&tx<M.W&&ty<M.H)SEEN[ty*M.W+tx]=1;}
  }
  else if(result&&CW>820){cam.s=Math.min((CW-420)/(MAPW()+1),(CH-120)/(M.H+2));cam.x=MAPW()/2+200/cam.s;cam.y=M.H/2;}
  else if(TOUCH){cam.s=Math.min((CW-150)/(MAPW()+0.6),(CH-80)/(M.H+2));cam.x=MAPW()/2+50/cam.s;cam.y=M.H/2-6/cam.s;}
  else{cam.s=Math.min(CW/(MAPW()+1),(CH-170)/(M.H+2));cam.x=MAPW()/2;cam.y=M.H/2+4/cam.s;}
  sendInput();
  ctx.setTransform(dpr,0,0,dpr,0,0);
  if(inside){if(role==='seeker'&&V.ph==='hide'){
      // eyes shut: plan the hunt on the house map (the hider isn't on it)
      if(TOUCH){cam.s=Math.min((CW-40)/(MAPW()+0.6),(CH-185)/(M.H+2));cam.x=MAPW()/2;cam.y=M.H/2-(CH<520?62:30)/cam.s;}
      else{cam.s=Math.min(CW/(MAPW()+1),(CH-230)/(M.H+2));cam.x=MAPW()/2;cam.y=M.H/2-20/cam.s;}
      drawMap(role,false,true);}
    else if(PRED)draw3D(role,myE);}
  else if(V.jump&&now()-V.jump.start<1.75)(V.jump.statue?drawStatueJump:drawJump)(now()-V.jump.start);
  else drawMap(role,result);
  if(!R3.used)hide3D();
  clipFrame();
  // HUD
  const R0=ROLE[role]||{n:'Spectator',c:'#aaa',keys:''},T=now();
  setHud('hRole',`<span style="color:${R0.c}">${R0.n}</span>`);
  setHud('hTimer',result?'<small>ROUND OVER</small>–':`<small>${V.ph==='hide'?'HIDING':'HUNT'}</small>${fmt(Math.ceil(V.tl))}`);
  // players connected to someone else's game see their ping to the host
  const pg=!NET.host&&!NET.local&&NET.rtt>0?`<span class="ping ${pingCls(NET.rtt)}">${NET.rtt} ms${NET.path==='relay'?' · relay':''}</span>`:'';
  setHud('hRound',M.faces?`<small>ROUND ${V.round+1}/${V.rounds}</small>Walls ${facesDone()}/2${(V.ph==='hide'||V.ph==='seek')?`<div class="cl">${facesList()}</div>`:''}${pg}`:M.rite?`<small>ROUND ${V.round+1}/${V.rounds}</small>Relics ${ritePlaced()}/3${(V.ph==='hide'||V.ph==='seek')?`<div class="cl">${riteList(role)}</div>`:''}${pg}`:`<small>ROUND ${V.round+1}/${V.rounds}</small>Snuffed ${litCount()}/${CFG.candlesNeed}${(V.ph==='hide'||V.ph==='seek')?`<div class="cl">${candleList()}</div>`:''}${pg}`);
  {const g=goalShow(role,myE,result);setHud('hGoal',g.html);const el=$('hGoal');el.classList.toggle('gone',!g.on);el.classList.toggle('low',g.low);}setHud('hLegend',result||TOUCH?'':legendHTML(role,myE));
  $('hLegend').classList.toggle('hidden',!!result||TOUCH);
  if(0)setHud('hKeys',result?'':esc(role==='seeker'&&isPhantomMode()?'WASD move · Mouse look · Space rise (hold at the ceiling to pass up through it) · Shift sink · Click or E: check from the floor, or drop down · Esc frees mouse':role==='seeker'?R0.keys.split(' · ').filter(k=>!/^[FQ] /.test(k)||INTRO.has(k[0])).join(' · '):R0.keys));
  let banner='',status='';
  if(V.ph==='hide'){
    const c=Math.ceil(V.tl);
    // one countdown only: the timer pill at the top
    banner=role==='seeker'?(CH<520?'':`Eyes shut<small>The hider is hiding. Plan your route: the candles are marked.${V.seekers.length>1?' You hunt as a pair this time.':''}</small>`)
      :V.hold?'':`Hide<small>Look at an object and ${TOUCH?'tap Become':'press E'} to turn into it.</small>`;
  }
  const cdTxt=(v,name,key,col)=>v>0?`<span style="color:#8f95a5">${name} ${Math.ceil(v)}s</span>`:`<span style="color:${col}">${name} ready${TOUCH?'':' ('+key+')'}</span>`;
  if(result){}
  else if(role==='hider'&&myE){
    status=V.lk>0&&!myE.p?'<b style="color:#ff6a6a">RUN! Or hide right away</b>':myE.p?`You are a <b style="color:#5ee6a8">${PT[myE.p].n}</b>`:'<span style="color:#ffc857">Not disguised: anyone can see you</span>';
  }else if(role==='seeker'&&V.ph==='seek'&&myE){
    status=isPhantomMode()?(V.chk>0?`<span style="color:#8f95a5">Check again in ${Math.ceil(V.chk)}s</span>`:'<span style="color:#ff8a8a">Check ready</span>')+' · '+
      // abilities appear here once they've been introduced
      (isPhantomMode()?(()=>{const st=PRED?phState(PRED.x,PRED.y,PRED.pz,PRED.phase):'floor';
        return `<b style="color:#d9c6ff">${{floor:'Crawling',wall:'On the wall',ceil:'On the ceiling',air:'Drifting',in:'Inside the walls'}[st]}</b>`+(st!=='floor'&&st!=='in'?' · drop down to strike':'');})():
      (INTRO.has('F')?cdTxt(V.hc,'Hound','F','#ff8a8a')+' · ':'')+(INTRO.has('Q')?(CFG.seekPower==='mimic'?(myE.p?`<b style="color:#c9e08a">Mimicking a ${PT[myE.p].n}</b> <span style="color:#8f95a5">(${Math.ceil(myE.mi||0)}s · move or strike to break)</span>`:cdTxt(myE.ckc,'Mimic','Q','#c9e08a')):myE.ck>0?`<b style="color:#b9c3ff">Cloaked ${myE.ck.toFixed(1)}s</b>`:cdTxt(myE.ckc,'Cloak','Q','#b9c3ff'))+' · ':'')+sprintTxt(myE)):(myE.p?`<b style="color:#c9e08a">Mimicking a ${PT[myE.p].n}</b> <span style="color:#8f95a5">(${Math.ceil(myE.mi||0)}s left)</span>`:'');
    status=status.replace(/ · $/,'');const pre=s=>status=s+(status?' · '+status:'');
    // kept out of the middle of the screen: the minimap label and the arrow carry the rest
    if(V.flashW&&now()-V.flashW<CFG.flash)pre('<b style="color:#fff">Dazzled!</b>');
    else if(myE.stun>0)pre('<b style="color:#fff">Knocked back!</b>');
    else if(V.lk>0)pre(`<b style="color:#ff6a6a">After them! Tag the hider (${Math.ceil(V.lk)}s)</b>`);
  }
  setHud('banner',isPhantomMode()?banner:'');setHud('hStatus',isPhantomMode()?status:'');
}
requestAnimationFrame(frame);
if(FAST)window.__dbg={run:src=>eval(src),H,getM:()=>M,hostAction,NET,get V(){return V;},setP:(x,y,a,p)=>{PRED={x,y};myAng=a;if(p!=null)pitch=p;const e=H.game&&H.game.ents[NET.me];if(e){e.x=x;e.y=y;}},get P(){return PRED;}};
// every player sees which rooms the candles are in, and which are lit (no distances, no arrows)
function candleList(){
  return (M.candles||[]).filter(c=>M.secretOpen||!isSecretTile(tileOf(c.x,c.y))).map(c=>{const ri=roomAt(c.x,c.y),n=ri>=0?THEMES[M.rooms[ri].t].n.replace(/^(Grand|Master) /,''):'?';
    return `<span class="${c.lit?'out':'on'}">${c.lit?'✕ ':''}${n}${(c.w||1)>1?' ×2':''}</span>`;}).join('');
}
// ---- the on-screen guide: one line saying what to aim for, and a box of what you can do right now ----
function goalText(role,me){
  if(!V||!me)return '';const need=CFG.candlesNeed,left=Math.max(0,need-litCount());
  if(M.faces&&!(role==='hider'&&V.lk>0&&!me.p)&&!(role==='seeker'&&(V.lk>0||me.p||(V.flashW&&now()-V.flashW<CFG.flash))))return facesGoal(role,me);
  if(M.rite&&!(role==='hider'&&V.lk>0&&!me.p)&&!(role==='seeker'&&(V.lk>0||me.p||(V.flashW&&now()-V.flashW<CFG.flash))))return riteGoal(role,me);
  if(isStatue())return statueGoal(role,me);
  if(role==='hider'){
    if(V.ph==='hide')return me.p?`Good. You're a ${PT[me.p].n}. When the hunt starts, go snuff the candles.`:'Hide! Look at an object and become it before the hunt starts.';
    if(V.lk>0&&!me.p)return 'You were caught once! Run, or turn into something right now.';
    if(V.lighting)return 'Snuffing… stay next to the candle until it goes out (5 s).';
    return `Snuff out ${left} more candle${left===1?'':'s'}: hold ${TOUCH?'Become':'E'} on a burning one for 5 s.${V.broke?' One more catch and you lose.':' Two catches and you lose.'}`;
  }
  if(role==='seeker'){
    if(V.flashW&&now()-V.flashW<CFG.flash)return 'Dazzled! They burst out: get after them.';
    if(V.ph==='hide')return 'Eyes shut while the hider hides. Study the map: the burning candles are marked.';
    if(V.lk>0)return `Chase! Tag the hider before they hide again (${Math.ceil(V.lk)}s).`;
    if(me.p)return `You're mimicking a ${PT[me.p].n} (${Math.ceil(me.mi||0)}s). Keep still; strike when the hider comes close.`;
    if(V.strikeAt&&now()<V.strikeAt.until)return 'Someone is snuffing a candle: check your map!';
    return `Find the hider before they snuff ${left} more candle${left===1?'':'s'}. Check anything that looks out of place.${V.broke?' They\'ve been caught once: one more tag wins.':''}`;
  }
  return '';
}
function legendHTML(role,me){
  if(!V||!me||(role!=='hider'&&role!=='seeker')||isPhantomMode())return '';
  const hunt=V.ph==='seek',chip=(key,act,st,cls)=>`<div class="ck${cls?' '+cls:''}"><kbd>${key}</kbd><span><b>${act}</b>${st?`<em>${st}</em>`:''}</span></div>`;
  const cd=v=>v>0?`${Math.ceil(v)}s`:'ready',spr=me.su>0?'on':me.sc>0?`${Math.ceil(me.sc)}s`:'ready';
  let h=SET.ctl==='tormey'?`<div class="ck"><kbd>Hold right click</kbd><span><b>Walk</b></span><kbd>Mouse</kbd><span><b>Steer</b></span></div>`:`<div class="ck"><kbd>W A S D</kbd><span><b>Move</b></span><kbd>Mouse</kbd><span><b>Look</b></span></div>`;
  const TMY=SET.ctl==='tormey';
  if(role==='hider'){
    if(M.faces){h+=chip(TMY?'Left click':'E','Become / press face','');h+=chip('Q','Random','');}
    else if(M.rite){const carry=V.rc>=0;
      h+=chip(TMY?'Left click':'E',carry?'Lay on altar':'Become / take relic',carry?'at the altar':'');
      h+=chip('Q',carry?'Drop relic':'Random',carry?'then you can hide':'');}
    else if(isStatue()){h+=chip(TMY?'Hold left click':'Hold E','Snuff candle','');}
    else{h+=chip(TMY?'Left click':'E','Become object','');
    h+=chip(TMY?'Hold left click':'Hold E','Snuff candle',hunt?'':'after hiding',hunt?'':'off');
    h+=chip('Q','Random','');}
    h+=chip(TMY?'Double right click':'Space','Sprint',spr,me.sc>0&&!me.su?'off':'');
  }else{
    h+=chip(TMY?'Left click':'Click / E','Check object',hunt?cd(V.chk):'after hiding',V.chk>0||!hunt?'off':'');
    if(isDark())h+=chip(TMY?'Middle click':'T',V.to?'Light off':'Light on',`${Math.round(V.bt/CFG.battery*LOUT.bat)}s`,V.to?'on':V.bt<CFG.battery*LOUT.minOn?'off':'');
    h+=chip('F','Hound',hunt?cd(V.hc):'after hiding',V.hc>0||!hunt?'off':'');
    h+=chip('Q',me.p?'Stop mimic':'Mimic',me.p?`${Math.ceil(me.mi||0)}s`:hunt?cd(me.ckc):'after hiding',me.p?'on':me.ckc>0||!hunt?'off':'');
    h+=chip(TMY?'Double right click':'Space','Sprint',spr,me.sc>0&&!me.su?'off':'');
  }
  if(VOICE.on&&VOICE.stream)h+=chip('V',VOICE.muted?'Mic muted':'Mic on','',VOICE.muted?'off':'on');
  return h;
}
// the small line under the goal: what you are right now
function goalSub(role,me){
  if(!V||!me||V.ph!=='seek'&&!(role==='hider'&&V.ph==='hide'))return '';
  if(isStatue())return '';
  if(role==='hider')return me.p?`<small>You are a <b style="color:#5ee6a8">${PT[me.p].n}</b></small>`:'<small style="color:#ffc857">Not disguised: anyone can see you</small>';
  return '';
}
// shown on computers unless hidden with H; on phones it opens during hiding and shuts itself once the hunt is under way
let LEG=null;
function legendShown(){if(LEG!==null)return LEG;if(!TOUCH){try{return localStorage.getItem('hm-legend')!=='0';}catch(e){return true;}}
  return !!V&&(V.ph==='hide'||(V.ph==='seek'&&V.tl>CFG.seek-10));}
function toggleLegend(){LEG=!legendShown();if(!TOUCH)try{localStorage.setItem('hm-legend',LEG?'1':'0');}catch(e){}}

// who is talking right now: names light up in the lobby; in game, a seeker sees when their partner talks (never the hider)
let VTK=0;
function voiceTalkUI(){
  if(!VOICE.on){return;}const T=now();if(T-VTK<0.12)return;VTK=T;
  if(screen==='lobby')document.querySelectorAll('#lobPlayers li[data-pid]').forEach(li=>{const id=li.dataset.pid;li.classList.toggle('talk',voiceTalking(id));
    li.classList.toggle('vno',id!==NET.me&&!/^bot/.test(id)&&![...VOICE.peers.values()].some(p=>p.pid===id));});
  const mic=$('btnMic');if(mic)mic.classList.toggle('live',VOICE.lvl>6&&!VOICE.muted);
  let t='';if(screen==='game'&&V&&V.roles&&V.roles[NET.me]==='seeker'){const ps=(V.seekers||[]).filter(id=>id!==NET.me&&voiceTalking(id));if(ps.length)t='🔊 '+ps.map(id=>esc(V.names[id]||'Partner')).join(', ');}
  else if(screen==='game'&&V&&(V.ph==='result'||V.res)){const ps=Object.keys(V.roles||{}).filter(id=>id!==NET.me&&voiceTalking(id));if(ps.length)t='🔊 '+ps.map(id=>esc(V.names[id]||'')).join(', ');}
  setHud('hTalk',t);
}
// when the goal line is on screen: 8 s at the top as each phase starts, then gone; every 45 s it comes back
// for 6 s low down, out of the way. Urgent moments (a chase, being dazzled, mimicking, snuffing) show low at once.
const GOAL={key:'',until:0,next:0,top:false,html:''};
function goalUrgent(role,me){
  if(!V||!me)return '';
  if(M.faces){const u=facesUrgent(role);if(u&&!(V.lk>0))return u;}
  if(M.rite){const u=riteUrgent(role,me);if(u&&!(V.lk>0))return u;}
  if(isStatue())return amStone()||SQ.st.length?statueGoal(role,me):'';
  if(role==='hider'){if(V.lk>0&&!me.p)return 'You were caught once! Run, or turn into something right now.';if(V.lighting)return 'Snuffing… stay next to the candle until it goes out (5 s).';return '';}
  if(role==='seeker'){if(V.flashW&&now()-V.flashW<CFG.flash)return 'Dazzled! They burst out: get after them.';if(V.lk>0)return `Chase! Tag the hider before they hide again (${Math.ceil(V.lk)}s).`;
    if(me.p)return `You're mimicking a ${PT[me.p].n} (${Math.ceil(me.mi||0)}s). Keep still; strike when the hider comes close.`;
    if(V.strikeAt&&now()<V.strikeAt.until)return 'Someone is snuffing a candle: check your map!';}
  return '';
}
function goalShow(role,me,result){
  if(result||!V||!me||(V.ph!=='hide'&&V.ph!=='seek'))return {html:GOAL.html,on:false,low:GOAL.top===false};
  const T=now(),key=role+V.ph,u=goalUrgent(role,me);
  if(key!==GOAL.key){GOAL.key=key;GOAL.until=T+8;GOAL.top=true;GOAL.next=T+45;}
  if(u){GOAL.html=u;return {html:u,on:true,low:true};}
  if(T>=GOAL.next){GOAL.until=T+6;GOAL.top=false;GOAL.next=T+45;}
  const on=T<GOAL.until;if(on)GOAL.html=goalText(role,me)+goalSub(role,me);
  return {html:GOAL.html,on,low:!GOAL.top};
}
}

