/* ---------- The Faces: a goal in place of the candles ----------
   Three walls of nine painted faces, in three rooms (one at least upstairs). Pressing a face flips it, and the faces
   directly above, below and beside it. Get every face on two of the walls smiling and they all start laughing:
   a way out opens far off, and the hider has a minute to reach it. Walls keep their progress. Seekers can press
   faces too, to undo the hider's work, and they see each wall's progress. When a seeker comes close, every eye on
   that wall turns to follow them and the smiles drop. Hard mode: three moods (smile, blank, frown) instead of two. */
const isFaces=()=>CFG.obj==='faces'||CFG.obj==='faces3';
const facesN=()=>CFG.obj==='faces3'?3:2;
const BOARD_W=0.96,BOARD_Z=0.32,BOARD_M=0.05,FACE_H=0.25;
function facePress(g9,i,n){const r=Math.floor(i/3),c=i%3;for(const [a,b] of [[r,c],[r-1,c],[r+1,c],[r,c-1],[r,c+1]])if(a>=0&&a<3&&b>=0&&b<3){const j=a*3+b;g9[j]=(g9[j]+1)%n;}}
function faceScramble(n){for(;;){const g9=Array(9).fill(0);const k=n===3?4:3,used=new Set();while(used.size<k)used.add(Math.floor(Math.random()*9));
  // pressing face i adds one; to scramble from solved we press backwards (n-1 times) so the forward presses undo it
  used.forEach(i=>{for(let q=0;q<n-1;q++)facePress(g9,i,n);});if(g9.some(v=>v))return g9;}}
// the presses that solve a wall (for bots): every face's press count 0..n-1, least presses first
function faceSolve(g9,n){let best=null,bc=99;const tot=Math.pow(n,9);
  for(let code=0;code<tot;code++){let c=code,cnt=0;const p=[];for(let i=0;i<9;i++){p.push(c%n);cnt+=c%n;c=Math.floor(c/n);}if(cnt>=bc)continue;
    const t=g9.slice();for(let i=0;i<9;i++)for(let q=0;q<p[i];q++)facePress(t,i,n);if(t.every(v=>v===0)){best=p;bc=cnt;}}
  return best;}
// host: three walls. A 3-tile stretch of plain wall in a room, nothing in front of it, away from doors
function placeFaces(m,taken){
  const MP=curMap(),W=m.W,N=W*m.H,isDoor=new Uint8Array(N);m.doors.forEach(d=>isDoor[d.y*W+d.x]=1);
  const floorOf=(x,y,r)=>x>=0&&y>=0&&x<W&&y<m.H&&m.room[y*W+x]===r&&!m.g[y*W+x]&&!m.lowH[y*W+x]&&!m.hole[y*W+x]&&!m.stair[y*W+x];
  const solid=(x,y)=>x>=0&&y>=0&&x<W&&y<m.H&&m.g[y*W+x]&&!isDoor[y*W+x]&&m.room[y*W+x]<0;
  const byRoom={};
  for(let i=0;i<N;i++){const r=m.room[i];if(r<0||r===1||r===4)continue;const t=m.rooms[r].t;if(THEMES[t].secret)continue;
    const x=i%W,y=Math.floor(i/W);
    for(const [dx,dy] of [[0,-1],[0,1],[-1,0],[1,0]]){const px=-dy,py=dx; // along the wall
      if(!floorOf(x,y,r)||!floorOf(x+px,y+py,r)||!floorOf(x-px,y-py,r))continue;
      if(!solid(x+dx,y+dy)||!solid(x+px+dx,y+py+dy)||!solid(x-px+dx,y-py+dy))continue;
      let near=false;for(let a=-2;a<=2&&!near;a++)for(let b=-2;b<=2;b++){const j=(y+b)*W+x+a;if(j>=0&&j<N&&isDoor[j])near=true;}if(near)continue;
      (byRoom[r]=byRoom[r]||[]).push({x:x+.5+dx*0.42,y:y+.5+dy*0.42,dx,dy,px,py,r});}}
  const pref=(MP.faceRooms||[]).map(t=>Object.keys(byRoom).find(r=>m.rooms[r].t===t)).filter(r=>r!=null);
  let keys=pref.length?pref.slice(0,3):null;
  if(keys&&keys.length<3)for(const r of shuffle(Object.keys(byRoom)))if(keys.length<3&&!keys.includes(r))keys.push(r);
  if(!keys){const all=shuffle(Object.keys(byRoom)),up=all.filter(r=>isUp(byRoom[r][0].x)),dn=all.filter(r=>!isUp(byRoom[r][0].x));
    keys=[];for(const r of [up[0],dn[0],...all])if(r!=null&&keys.length<3&&!keys.includes(r))keys.push(r);}
  const n=facesN();
  return keys.map(r=>{const c=byRoom[r],s=c[Math.floor(Math.random()*c.length)];return Object.assign({},s,{g:faceScramble(n),done:0});});
}
function setFaces(f){if(!M)return;M.faces=f?{w:f.w.map(o=>Object.assign({},o,{g:o.g.slice()})),ex:f.ex||null,n:f.n||2}:null;}
const facesInfo=()=>M&&M.faces?{w:M.faces.w,ex:M.faces.ex,n:M.faces.n}:null;
const facesDone=()=>M&&M.faces?M.faces.w.filter(w=>w.done).length:0;
const faceRoom=w=>THEMES[M.rooms[w.r].t].n;
// where a face sits on its board: columns left to right as you face the wall, rows top to bottom
const faceCell=(BOARD_W-2*BOARD_M)/3;
const facePos=(w,i)=>{const row=Math.floor(i/3),col=i%3,rx=-w.dy,ry=w.dx,off=(col-1)*faceCell;
  return {x:w.x+w.dx*0.05+rx*off,y:w.y+w.dy*0.05+ry*off,z:(isUp(w.x)?FH:0)+BOARD_Z+BOARD_W-BOARD_M-(row+0.5)*faceCell};};
// host action: press a face (hider: work on it; seeker: undo it)
function facesAction(g,id,role,e,a,t){
  if(!isFaces()||!M.faces||a.a!=='face')return false;
  if(g.phase!=='seek'||t<(e.fcT||0))return true;const w=M.faces.w[a.w|0],i=a.i|0;if(!w||w.done||i<0||i>8)return true;
  if(isUp(w.x)!==isUp(e.x)||Math.hypot(w.x-e.x,w.y-e.y)>CFG.reach+0.9)return true;
  if(role==='hider'&&e.p)e.p=null; // pressing means standing there as yourself
  e.fcT=t+0.35;facePress(w.g,i,M.faces.n);g.noise.push({x:w.x,y:w.y,t});
  if(w.g.every(v=>v===0)){w.done=1;if(g.st)(g.st.walls=g.st.walls||[]).push([Math.round(t-g.st.t0),w.r]);
    const d=facesDone();hostBroadcast({t:'faces',ev:'done',w:a.w|0,d,by:role});
    if(d>=2&&!M.faces.ex)facesOpen(g,t,w);}
  else hostBroadcast({t:'faces',ev:'press',w:a.w|0,by:role});
  return true;
}
function facesOpen(g,t,from){
  const MP=curMap(),a={x:from.x,y:from.y};
  const ex=(MP.exits||[]).map(p=>({p,d:walkDist(a,{x:p[0],y:p[1]})})).filter(o=>o.d>0).sort((u,v)=>v.d-u.d);
  const o=ex.length?ex[Math.random()<0.6?0:Math.min(1,ex.length-1)]:{p:[M.spawn.x,M.spawn.y]};
  M.faces.ex=o.p.slice();g.escEnd=t+CFG.riteEsc;g.phaseEnd=g.escEnd;hostBroadcast({t:'faces',ev:'exit',ex:M.faces.ex,s:CFG.riteEsc});
}
function facesTick(g,t){
  if(!isFaces()||!M.faces||g.phase!=='seek')return false;const h=g.ents[g.hiderId],ex=M.faces.ex;
  if(ex&&isUp(ex[0])===isUp(h.x)&&Math.hypot(ex[0]-h.x,ex[1]-h.y)<0.95){endRound('hider','escape');return true;}
  return false;
}
const facesSnap=()=>M&&M.faces?{g:M.faces.w.map(w=>w.g.join('')+(w.done?'!':'')).join('|'),ex:M.faces.ex}:0;
function facesSnapIn(m){if(NET.host||!m.fz||!M||!M.faces)return;m.fz.g.split('|').forEach((s,k)=>{const w=M.faces.w[k];if(!w)return;w.done=s.endsWith('!')?1:0;for(let i=0;i<9;i++)w.g[i]=+s[i];});M.faces.ex=m.fz.ex||null;}

/* ---------- bots ---------- */
// the hider bot picks the wall with the most progress that no seeker is near, walks up, and presses its way through
function facesBotHider(g,t,dt,id,e,b,speed,seekers,spotted,near){
  if(!isFaces()||!M.faces||g.phase!=='seek')return false;const F=M.faces;
  if(b.mode==='bolt'||b.mode==='flee')return false;
  if(F.ex){if(b.mode!=='exit'){b.mode='exit';const sp=approach(e,F.ex[0],F.ex[1],0.8)||F.ex;botPath(b,e,sp[0],sp[1]);}
    if(t>=e.sc)hostAction(id,{a:'sprint'});botWalk(b,e,dt,speed,t);return true;}
  if(b.mode==='toWall'||b.mode==='atWall'){const w=F.w[b.wall];if(!w||w.done){b.mode='wait';b.until=t+1;return true;}
    if(spotted&&near(3)){b.mode='wait';b.until=t+3+Math.random()*3;return false;}
    const d=isUp(w.x)===isUp(e.x)?Math.hypot(w.x-e.x,w.y-e.y):99;
    if(d<=CFG.reach+0.5){b.mode='atWall';e.a=Math.atan2(w.y-e.y,w.x-e.x);
      if(t>=(b.pressT||0)){b.pressT=t+0.55+Math.random()*0.5;const p=faceSolve(w.g,F.n);if(p){const i=p.findIndex(v=>v>0);if(i>=0)hostAction(id,{a:'face',w:b.wall,i});}}
      return true;}
    if(!botWalk(b,e,dt,speed,t)){const sp=approach(e,w.x-w.dx*0.6,w.y-w.dy*0.6,1);if(sp)botPath(b,e,sp[0],sp[1]);else{b.mode='wait';b.until=t+2;}}
    return true;}
  if(b.mode==='wait'&&t>=b.until&&!near(botLv().safe)){
    const cand=F.w.map((w,k)=>({w,k,s:w.done?-99:w.g.filter(v=>v===0).length-Math.min(20,...seekers.map(sd=>{const s=typeof sd==='string'?g.ents[sd]:sd;if(!s)return 20;return isUp(s.x)===isUp(w.x)?Math.hypot(s.x-w.x,s.y-w.y):20;}))/4})).filter(o=>!o.w.done).sort((p,q)=>q.s-p.s);
    if(!cand.length)return false;const w=cand[0].w;const sp=approach(e,w.x-w.dx*0.6,w.y-w.dy*0.6,1);if(!sp){b.until=t+3;return true;}
    b.wall=cand[0].k;botPath(b,e,sp[0],sp[1]);hostAction(id,{a:'become',i:-1});b.mode='toWall';return true;}
  return false;
}
// seekers: undo a wall that's getting close, or keep an eye on one
function facesBotSeeker(g,t,id,e,b){
  if(!isFaces()||!M.faces)return false;const F=M.faces;
  if(F.ex&&b.mode!=='chase'&&(!b.exGo||t-b.exGo>6)){b.exGo=t;const sp=approach(e,F.ex[0]+(Math.random()-.5)*2,F.ex[1]+(Math.random()-.5)*2,2);if(sp){botPath(b,e,sp[0],sp[1]);b.mode='clue';}return true;}
  const k=F.w.findIndex(w=>!w.done&&isUp(w.x)===isUp(e.x)&&Math.hypot(w.x-e.x,w.y-e.y)<=CFG.reach+0.6&&w.g.filter(v=>v===0).length>=6);
  if(k>=0&&t>=(e.fcT||0)&&Math.random()<0.5){hostAction(id,{a:'face',w:k,i:Math.floor(Math.random()*9)});return true;}
  return false;
}
function facesPatrol(){const F=M.faces;const ws=F.w.filter(w=>!w.done).sort((p,q)=>q.g.filter(v=>v===0).length-p.g.filter(v=>v===0).length);const w=ws[0]||F.w[0];return [w.x-w.dx*1.2,w.y-w.dy*1.2];}

/* ---------- drawing and sound (client) ---------- */
function mkFaceTex(){
  const ink=['#633806','#2C2C2C','#2C2C2C','#633806','#2C2C2C'],fill=['#FAC775','#EFEFEF','#B3B3B3','#FAC775','#D9D2C2'];
  TX.face=['smile','blank','frown','laugh','watch'].map((k,v)=>{const [c,x]=mkCanvas(48,48);const s=48/40;x.scale(s,s);const I=ink[v];
    x.fillStyle=fill[v];x.strokeStyle=I;x.lineWidth=1.3;x.beginPath();x.arc(20,20,18,0,7);x.fill();x.stroke();
    x.fillStyle='rgba(0,0,0,.12)';x.beginPath();x.arc(23,24,15,0.2,2.4);x.fill();
    const px=k==='watch'?3:0;x.fillStyle='#fff';x.beginPath();x.arc(14,16,3.6,0,7);x.arc(26,16,3.6,0,7);x.fill();x.stroke();
    x.fillStyle=I;x.beginPath();x.arc(14+px,16+(k==='watch'?.6:0),1.7,0,7);x.arc(26+px,16+(k==='watch'?.6:0),1.7,0,7);x.fill();
    x.lineWidth=2.3;x.lineCap='round';x.beginPath();
    if(k==='smile'){x.moveTo(12,25);x.quadraticCurveTo(20,32,28,25);x.stroke();}
    else if(k==='frown'){x.moveTo(12,31);x.quadraticCurveTo(20,24,28,31);x.stroke();}
    else if(k==='laugh'){x.moveTo(12,26);x.quadraticCurveTo(20,38,28,26);x.closePath();x.fill();}
    else {x.moveTo(13,28);x.lineTo(27,28);x.stroke();}
    return c;});
  const [c,x]=mkCanvas(64,64);x.fillStyle='#2a1a10';x.fillRect(0,0,64,64);x.fillStyle='#4a3020';x.fillRect(3,3,58,58);x.fillStyle='#1a0e08';x.fillRect(6,6,52,52);
  x.fillStyle='rgba(201,162,74,.6)';x.fillRect(3,3,58,2);x.fillRect(3,59,58,2);TX.faceBoard=c;
}
const faceWatched=w=>{if(!V)return false;for(const id of V.seekers||[]){const e=id===NET.me?PRED:(RP[id]||V.ents[id]);if(e&&isUp(e.x)===isUp(w.x)&&Math.hypot(e.x-w.x,e.y-w.y)<4)return true;}return false;};
// each wall is one board, fixed flat to the wall: dark wood, a 3x3 grid, a face in every cell. Redrawn when it changes
function faceBoardTex(w,F,watched){
  const key=w.g.join('')+(w.done||F.ex?'L':watched?'W':'')+F.n;if(w._tex&&w._key===key)return w._tex;
  if(!TX.face)mkFaceTex();
  const S=216,[c,x]=w._tex?[w._tex,w._tex.getContext('2d')]:mkCanvas(S,S);x.clearRect(0,0,S,S);
  x.fillStyle='#1a0e08';x.fillRect(0,0,S,S);x.fillStyle='#5a3a1e';x.fillRect(4,4,S-8,S-8);x.fillStyle='#24140a';x.fillRect(10,10,S-20,S-20);
  x.fillStyle='rgba(201,162,74,.75)';x.fillRect(4,4,S-8,3);x.fillRect(4,S-7,S-8,3);x.fillRect(4,4,3,S-8);x.fillRect(S-7,4,3,S-8);
  const m=S*BOARD_M/BOARD_W,cell=(S-2*m)/3;
  for(let r=0;r<3;r++)for(let q=0;q<3;q++){const cx=m+q*cell,cy=m+r*cell;x.fillStyle='#120a06';x.fillRect(cx+3,cy+3,cell-6,cell-6);x.strokeStyle='#3a2614';x.lineWidth=2;x.strokeRect(cx+3,cy+3,cell-6,cell-6);
    const v=w.g[r*3+q],tex=w.done||F.ex?TX.face[3]:watched?TX.face[4]:TX.face[F.n===3?v:(v?2:0)];x.drawImage(tex,cx+7,cy+7,cell-14,cell-14);}
  c._px=null;c._dirty=true;w._tex=c;w._key=key;return c;
}
function facePanels(role,T,out){
  const F=M&&M.faces;if(!F)return;
  F.w.forEach((w,k)=>{const watched=faceWatched(w)&&!w.done,tex=faceBoardTex(w,F,watched);
    // the board's face sits just in front of the wall
    const cx=w.x+w.dx*0.05,cy=w.y+w.dy*0.05,rx=-w.dy,ry=w.dx,h=BOARD_W/2;
    out.push({panel:1,k:'fw'+k,tex,x:cx,y:cy,x0:cx-rx*h,y0:cy-ry*h,x1:cx+rx*h,y1:cy+ry*h,nx:-w.dx,ny:-w.dy,z:(isUp(w.x)?FH:0)+BOARD_Z,hgt:BOARD_W,glow:!!w.done,
      aimFn:(u,v)=>{if(w.done||V.ph!=='seek')return null;const uu=(u*BOARD_W-BOARD_M)/(BOARD_W-2*BOARD_M),vv=(v*BOARD_W-BOARD_M)/(BOARD_W-2*BOARD_M);
        if(uu<0||uu>=1||vv<0||vv>=1)return null;return {kind:'fc',i:k*9+Math.floor(vv*3)*3+Math.floor(uu*3),name:'a painted face'};}});});
}
// a thing that stands against a wall (mirror, clock, piano...): which wall, if it's close enough to one
function wallFace(x,y){
  const tx=Math.floor(x),ty=Math.floor(y);let best=null,bd=0.55;
  for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const j=(ty+dy)*M.W+tx+dx;if(j<0||j>=M.g.length||!M.g[j]||M.lowH[j]||doorAt[j]>=0)continue;
    const d=dx?(dx>0?tx+1-x:x-tx):(dy>0?ty+1-y:y-ty);if(d<bd){bd=d;best={dx,dy,d};}}
  return best;
}
// turn a sprite of a wall-standing thing into a flat panel on that wall (same picture, same size)
function asPanel(o,wk){
  if(!wk||!PT[wk]||!PT[wk].wall)return o;const wf=wallFace(o.x,o.y);if(!wf)return o;
  const ex=wf.dx?(wf.dx>0?Math.floor(o.x)+1:Math.floor(o.x))-wf.dx*0.03:o.x,ey=wf.dy?(wf.dy>0?Math.floor(o.y)+1:Math.floor(o.y))-wf.dy*0.03:o.y;
  const w=o.hgt*o.tex.width/o.tex.height,rx=-wf.dy,ry=wf.dx;
  return Object.assign({},o,{panel:1,x:ex,y:ey,x0:ex-rx*w/2,y0:ey-ry*w/2,x1:ex+rx*w/2,y1:ey+ry*w/2,nx:-wf.dx,ny:-wf.dy});
}
// the walls through walls: progress for everyone (the hider gets distances and arrows), and the way out
function facesMarks(fl,T,role){
  const F=M&&M.faces;if(!F||!PRED)return;
  const mark=(x,y,z,rgb,txt,dist,arrow)=>{if(isUp(x)!==fl)return;const d=Math.hypot(x-PRED.x,y-PRED.y);if(d<2.2)return;
    const p=projPt(x,y,(isUp(x)?FH:0)+z),on=p&&p.x>30&&p.x<CW-30&&p.y>70&&p.y<CH-60;
    if(on){ctx.fillStyle=`rgba(${rgb},.9)`;ctx.font="700 13px Inter,sans-serif";ctx.textAlign='center';ctx.fillText(txt,p.x,p.y+5);
      if(dist){ctx.font="600 11px Inter,sans-serif";ctx.fillText(Math.round(d)+'m',p.x,p.y+22);}}
    else if(arrow)chevron(relAng(x,y,PRED,myAng),rgb,0.55,13,Math.min(CW,CH)*0.2*0.9);};
  F.w.forEach(w=>{if(!w.done)mark(w.x,w.y,1.3,'250,199,117',`☺ ${w.g.filter(v=>v===0).length}/9`,role==='hider',role==='hider'&&!F.ex);});
  if(F.ex)mark(F.ex[0],F.ex[1],1,'150,255,200','⇧',true,true);
}
function facesMinimap(ox,oy,x0,ts,fl){
  const F=M&&M.faces;if(!F)return;
  F.w.forEach(w=>{if(isUp(w.x)!==fl)return;ctx.fillStyle=w.done?'#97C459':'#FAC775';ctx.beginPath();ctx.arc(ox+(w.x-x0)*ts,oy+w.y*ts,ts*.6,0,7);ctx.fill();});
  if(F.ex&&isUp(F.ex[0])===fl){const k=0.6+0.4*Math.sin(now()*6);ctx.fillStyle=`rgba(150,255,200,${k})`;ctx.beginPath();ctx.arc(ox+(F.ex[0]-x0)*ts,oy+F.ex[1]*ts,ts*.8,0,7);ctx.fill();}
}
function facesList(){const F=M&&M.faces;if(!F)return '';
  return F.w.map(w=>`<span class="${w.done?'out':'on'}">${w.done?'✓ ':''}${faceRoom(w)}: ${w.done?'smiling':w.g.filter(v=>v===0).length+'/9'}</span>`).join('');}
function facesGoal(role,me){
  const F=M&&M.faces;if(!F)return '';const d=facesDone(),E=TOUCH?'Become':(SET.ctl==='tormey'?'left click':'E');
  if(role==='hider'){
    if(V.ph==='hide')return me.p?`Good. You're a ${PT[me.p].n}. When the hunt starts, make the faces smile: two walls of them.`:'Hide! Look at an object and become it before the hunt starts.';
    if(F.ex)return `The faces are laughing: a way out has opened, ${riteAt(F.ex)}. Get there before the time runs out!`;
    return `Get every face smiling on two of the three walls (${d}/2 done). Press a face with ${E}: it flips, and so do the faces above, below and beside it.${V.broke?' One more catch and you lose.':''}`;}
  if(role==='seeker'){
    if(V.ph==='hide')return 'Eyes shut while the hider hides. Three walls of painted faces: if two of them end up smiling, the hider can escape.';
    if(F.ex)return `The faces are laughing: a way out has opened, ${riteAt(F.ex)}. Stop the hider reaching it!`;
    return `Guard the face walls (${d}/2 smiling). Click a face to undo the hider's work, but every second there is a second not hunting.${V.broke?' One more tag wins.':''}`;}
  return '';
}
function facesUrgent(role){const F=M&&M.faces;if(!F||!F.ex||V.ph!=='seek')return '';return role==='hider'?`Run! The way out is open, ${riteAt(F.ex)}.`:`The way out is open, ${riteAt(F.ex)}. Stop them!`;}
function facesUse(){
  if(!isFaces()||!M||!M.faces||!V||V.ph!=='seek'||!AIM||AIM.kind!=='fc')return false;
  act({a:'face',w:Math.floor(AIM.i/9),i:AIM.i%9});SFX.click();return true;
}
SFX.giggle=(v,pan)=>{const f=600+Math.random()*300;for(let k=0;k<3;k++)tone(f+k*40,0.09,{type:'triangle',vol:.05*v,at:k*.09,pan,slide:-80});};
SFX.laughWall=(v,pan)=>{for(let k=0;k<10;k++)tone(500+Math.random()*500,0.12,{type:'triangle',vol:.07*v,at:k*.11,pan,slide:-120});noise(1.2,{type:'bandpass',freq:1500,q:3,vol:.06*v,pan});};
function facesMsg(m){
  if(!V||!M||!M.faces)return;const r=myRole(),w=M.faces.w[m.w];
  if(m.ev==='press'&&w){const [v,p]=spatial(w.x,w.y);if(v>0.05)SFX.giggle(v,p);}
  else if(m.ev==='done'&&w){w.done=1;const [v,p]=spatial(w.x,w.y);SFX.laughWall(Math.max(0.3,v),p);
    if(m.d<2)(r==='hider'?brief:toast)(r==='hider'?`The ${faceRoom(w)} wall is all smiles. One more wall to go.`:`The faces in the ${faceRoom(w)} are all smiling (${m.d} of 2)`,...(r==='hider'?[3.5,'#FAC775']:[]));}
  else if(m.ev==='exit'){M.faces.ex=m.ex;SFX.doorOpen();brief(r==='hider'?`Two walls smiling: every face in the house is laughing. A way out has opened, <b>${riteAt(m.ex)}</b>. You have ${m.s} seconds!`:`The faces are laughing! A way out has opened, <b>${riteAt(m.ex)}</b>. Stop the hider reaching it!`,5,'#a8ffd0');}
}
