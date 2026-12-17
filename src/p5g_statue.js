/* ---------- The Statue: a co-op mode ----------
   Everyone plays a hider and works together to snuff the candles. Something made of stone stands in the house.
   It only moves while nobody is looking at it. Once it has seen you it keeps after you: it remembers where you
   went, guesses where you're heading, listens for footsteps and voices, and picks routes you aren't watching.
   It's quicker than walking pace, so the only way to outrun it is to sprint. If it touches you, you turn to
   stone until a teammate stands beside you for a few seconds. When everyone is stone (or time runs out) it wins.
   One statue for one or two players, two for three. Houses: Hollow Manor, Lights Out and the Asylum. */
const ST={speed:1.12,wander:0.62,sight:14,hear:8,voice:10,catchR:0.66,memory:15,freeT:3,freeR:1.35,safe:3,lurk:7,prep:8};
const STATUE_MAPS=['manor','dark','asylum'];
const isStatue=()=>CFG.mode==='statue';

/* ---------- host ---------- */
// a path that prefers tiles nobody is looking at (so it comes at you from the side or behind)
function stNbrs(c){
  const W=M.W,x=c%W,y=(c/W)|0,out=[c+1,c-1,c+W,c-W];let l=-1;
  if(!M.outdoor&&y===5&&x>=12&&x<17)l=c+OX;else if(y===5&&x>=OX+12&&x<OX+17)l=c-OX;else{const v=M.links&&M.links.get(c);if(v!=null)l=v;}
  if(l>=0)out.push(l);return out;
}
const stOpen=n=>n>=0&&n<M.W*M.H&&!M.g[n]&&!M.hole[n];
function stPath(a,b,watch){
  const N=M.W*M.H,dist=new Int32Array(N).fill(1e9),prev=new Int32Array(N).fill(-1),Bk=[[a]];dist[a]=0;
  for(let cur=0;cur<Bk.length&&cur<4000;cur++){const bk=Bk[cur];if(!bk)continue;
    for(let k=0;k<bk.length;k++){const c=bk[k];if(dist[c]!==cur)continue;
      if(c===b){const out=[];for(let p=b;;p=prev[p]){out.push([p%M.W+.5,Math.floor(p/M.W)+.5]);if(p===a)break;}return out.reverse();}
      for(const n of stNbrs(c)){if(!stOpen(n))continue;const nd=cur+1+(watch&&watch[n]?7:0);if(nd<dist[n]){dist[n]=nd;prev[n]=c;(Bk[nd]||(Bk[nd]=[])).push(n);}}}}
  return null;
}
function stDistFrom(a){
  const N=M.W*M.H,d=new Int32Array(N).fill(-1),q=[a];d[a]=0;
  for(let k=0;k<q.length;k++){const c=q[k];for(const n of stNbrs(c))if(stOpen(n)&&d[n]<0){d[n]=d[c]+1;q.push(n);}}return d;
}
const awake=g=>g.hiders.filter(id=>g.stone[id]==null);
// tiles in someone's field of view right now
function stWatched(g){
  const W=M.W,w=new Uint8Array(W*M.H);
  for(const id of awake(g)){const e=g.ents[id];
    for(let k=0;k<27;k++){const ang=e.a+(k/26-0.5)*1.5,hit=castRay(e.x,e.y,ang,12),dx=Math.cos(ang),dy=Math.sin(ang);
      for(let s=0.3;s<=hit;s+=0.4){const tx=Math.floor(e.x+dx*s),ty=Math.floor(e.y+dy*s);if(tx<0||ty<0||tx>=W||ty>=M.H)break;w[ty*W+tx]=1;}}}
  return w;
}
// can the statue see this person? (it sees perfectly well in the dark)
function stSees(s,e){
  if(isUp(s.x)!==isUp(e.x))return false;const d=Math.hypot(e.x-s.x,e.y-s.y);if(d>ST.sight)return false;
  return castRay(s.x,s.y,Math.atan2(e.y-s.y,e.x-s.x),d)>=d-0.3;
}
// is anyone looking at it? Each player's screen reports which statues are in view (lit and not behind a wall);
// a rough view-cone check stands in if a report hasn't arrived
function stObserved(g,s,k){
  for(const id of awake(g)){const inp=H.inputs[id]||{},e=g.ents[id];
    if(typeof inp.ob==='number'){if(inp.ob&(1<<k))return true;continue;}
    if(isUp(e.x)!==isUp(s.x))continue;const d=Math.hypot(s.x-e.x,s.y-e.y);if(d>14)continue;
    if(angDiff(Math.atan2(s.y-e.y,s.x-e.x),e.a)<0.6&&castRay(e.x,e.y,Math.atan2(s.y-e.y,s.x-e.x),d)>=d-0.3)return true;}
  return false;
}
function statueRound(g,t){
  g.hiders=g.order.slice();g.seekers=[];g.hiders.forEach(id=>g.roles[id]='hider');g.hiderId=g.hiders[0];g.stone={};g.free={};g.safeT={};g.hold=false;
  const sp=M.spawn,n=g.hiders.length;g.ents={};
  g.hiders.forEach((id,k)=>g.ents[id]={x:sp.x+(k-(n-1)/2)*0.8,y:sp.y,a:-Math.PI/2,m:0,su:0,sc:0,p:null,r:-1});
  // the statues start somewhere far from you, never in the same spot
  const d=stDistFrom(tileOf(sp.x,sp.y)),far=walkable().filter(i=>d[i]>=16);
  g.statues=[];const cnt=n>=3?2:1;
  for(let k=0;k<cnt;k++){const pool=far.filter(i=>g.statues.every(s=>Math.hypot(i%M.W+.5-s.x,Math.floor(i/M.W)+.5-s.y)>10));
    const i=rndOf(pool.length?pool:far.length?far:walkable());
    g.statues.push({x:i%M.W+.5,y:Math.floor(i/M.W)+.5,pose:0,tg:null,lk:null,path:[],wp:0,think:0,gig:t+ST.prep+3,poseT:0,lurk:null,rest:0,obs:0,spotT:0,vx:{}});}
  g.phaseEnd=t+ST.prep;
}
function statueAction(g,id,role,e,a,t){
  if(!isStatue())return false;
  if(g.stone[id]!=null)return true;               // stone can't do anything
  if(a.a==='become')return true;  // no disguises in this mode
  if(a.a==='light')g.lightBy=id;
  return false;
}
function stoneIt(g,s,id,t){
  g.stone[id]=t;g.free[id]=0;const e=g.ents[id];e.m=0;e.su=0;
  if(g.lightBy===id)g.lightI=-1;
  s.tg=null;s.lk=null;s.rest=t+1.6;s.pose=3; // it stops a moment to admire its work
  hostBroadcast({t:'stone',id,x:Math.round(e.x*10)/10,y:Math.round(e.y*10)/10});
  if(!awake(g).length)endRound('seeker','stone');
}
function statueTick(g,t){
  if(!isStatue()||!g.statues)return;
  const dt=Math.min(0.2,t-(g.stT||t));g.stT=t;
  // stone people are held in place; teammates free them by standing close for a few seconds
  for(const id of g.hiders){if(g.stone[id]==null)continue;const e=g.ents[id];
    const near=awake(g).some(o=>{const p=g.ents[o];return isUp(p.x)===isUp(e.x)&&Math.hypot(p.x-e.x,p.y-e.y)<=ST.freeR;});
    g.free[id]=near?g.free[id]+dt:Math.max(0,g.free[id]-dt*2);
    if(g.free[id]>=ST.freeT){delete g.stone[id];g.free[id]=0;g.safeT[id]=t+ST.safe;hostBroadcast({t:'unstone',id});}}
  if(g.phase!=='seek')return;
  if(!g.watchT||t-g.watchT>0.25){g.watchT=t;g.watch=stWatched(g);}
  g.statues.forEach((s,k)=>{
    // what it knows: who it can see (and where they're heading), footsteps, voices
    let seen=null,bd=1e9;
    for(const id of awake(g)){const e=g.ents[id],pv=s.vx[id];s.vx[id]=[e.x,e.y,t];
      if(stSees(s,e)){const d=Math.hypot(e.x-s.x,e.y-s.y);if(d<bd){bd=d;seen=id;}}}
    if(seen){const e=g.ents[seen],pv=s.vx[seen];let px=e.x,py=e.y;
      // lead the target: aim for where they'll be in a moment, if that's open floor
      if(s.lk&&s.lk.id===seen&&t-s.lk.t<0.6){const vx=(e.x-s.lk.rx)/Math.max(0.05,t-s.lk.t),vy=(e.y-s.lk.ry)/Math.max(0.05,t-s.lk.t),qx=e.x+vx*0.8,qy=e.y+vy*0.8;if(isUp(qx)===isUp(e.x)&&stOpen(tileOf(qx,qy))){px=qx;py=qy;}}
      if(!s.tg&&t-s.spotT>8){s.spotT=t;hostBroadcast({t:'stg',k,x:Math.round(s.x*10)/10,y:Math.round(s.y*10)/10,spot:1});}
      s.tg=seen;s.lk={x:px,y:py,rx:e.x,ry:e.y,t,id:seen};}
    else{
      for(const nz of g.noise)if(t-nz.t<0.6&&isUp(nz.x)===isUp(s.x)&&Math.hypot(nz.x-s.x,nz.y-s.y)<ST.hear&&(!s.lk||s.lk.t<nz.t)){s.lk={x:nz.x,y:nz.y,rx:nz.x,ry:nz.y,t:nz.t};}
      for(const id of awake(g)){const e=g.ents[id];if((H.inputs[id]||{}).vo&&isUp(e.x)===isUp(s.x)&&Math.hypot(e.x-s.x,e.y-s.y)<ST.voice)s.lk={x:e.x,y:e.y,rx:e.x,ry:e.y,t,id};}
      if(s.lk&&t-s.lk.t>ST.memory){s.lk=null;s.tg=null;}}
    // looked at: frozen solid
    s.obs=stObserved(g,s,k)?1:0;
    if(s.obs||t<s.rest)return;
    // touch
    for(const id of awake(g)){const e=g.ents[id];if(t<(g.safeT[id]||0))continue;if(dist3(e,s)<ST.catchR){stoneIt(g,s,id,t);return;}}
    // where to: what it knows about you, otherwise it waits by a burning candle (you'll have to come to it)
    let goal=null,hunt=false;
    if(s.lk){goal=s.lk;hunt=true;if(Math.hypot(s.lk.x-s.x,s.lk.y-s.y)<0.6&&isUp(s.lk.x)===isUp(s.x)&&!seen){s.lk=null;s.tg=null;}}
    if(!goal){if(!s.lurk||t>s.lurk.until){const lit=(M.candles||[]).filter(c=>!c.lit);const c=lit.length?rndOf(lit):null;
        const opts=c?walkable().filter(i=>{const x=i%M.W+.5,y=Math.floor(i/M.W)+.5;return isUp(x)===isUp(c.x)&&Math.hypot(x-c.x,y-c.y)>1.5&&Math.hypot(x-c.x,y-c.y)<4;}):walkable();
        const i=rndOf(opts.length?opts:walkable());s.lurk={x:i%M.W+.5,y:Math.floor(i/M.W)+.5,until:t+ST.lurk+Math.random()*8};}
      goal=s.lurk;}
    const gt=tileOf(goal.x,goal.y);
    if(t>s.think||s.gt!==gt){s.think=t+0.4;s.gt=gt;const p=stPath(tileOf(s.x,s.y),gt,g.watch);s.path=p||[];s.wp=1;}
    let left=(hunt?ST.speed:ST.wander)*CFG.hSpeed*dt;
    while(left>0&&s.path&&s.wp<s.path.length){const [nx,ny]=s.wp===s.path.length-1&&hunt?[goal.x,goal.y]:s.path[s.wp];
      if(isUp(nx)!==isUp(s.x)||Math.hypot(nx-s.x,ny-s.y)>2.5){s.x=nx;s.y=ny;s.wp++;continue;} // stairs and the dumbwaiter
      const dx=nx-s.x,dy=ny-s.y,d=Math.hypot(dx,dy);if(d<=left){s.x=nx;s.y=ny;s.wp++;left-=d;}else{s.x+=dx/d*left;s.y+=dy/d*left;s.a=Math.atan2(dy,dx);left=0;}}
    // a new pose each time it moves: reaching for whoever is close, otherwise weeping or cocking its head
    if(t>s.poseT){s.poseT=t+0.7;let nd=1e9;for(const id of awake(g)){const e=g.ents[id];if(isUp(e.x)===isUp(s.x))nd=Math.min(nd,Math.hypot(e.x-s.x,e.y-s.y));}
      s.pose=nd<3.2?(Math.random()<0.55?1:2):nd<7?(Math.random()<0.5?3:1):(Math.random()<0.6?0:3);}
    // it giggles while it moves, if someone's within earshot
    if(t>s.gig){let nd=1e9;for(const id of g.hiders){const e=g.ents[id];if(isUp(e.x)===isUp(s.x))nd=Math.min(nd,Math.hypot(e.x-s.x,e.y-s.y));}
      if(nd<13){s.gig=t+2.2+Math.random()*4.5;hostBroadcast({t:'stg',k,x:Math.round(s.x*10)/10,y:Math.round(s.y*10)/10});}else s.gig=t+1;}
  });
}
const statueSnap=g=>isStatue()&&g.statues?{s:g.statues.map(s=>[Math.round(s.x*100)/100,Math.round(s.y*100)/100,s.pose,s.obs]),st:Object.keys(g.stone),fr:Object.fromEntries(Object.keys(g.stone).map(id=>[id,Math.round(g.free[id]/ST.freeT*100)/100]))}:0;
function statueEnd(g,winner,why){
  const t=now(),left=Math.max(0,g.phaseEnd-t),gain={};
  if(winner==='hider')for(const id of g.hiders)gain[id]=g.stone[id]==null?4:2;
  for(const id in gain)g.scores[id]+=gain[id];
  g.phase='result';g.phaseEnd=t+CFG.result;
  hostBroadcast({t:'res',statue:1,w:winner,why:why||'',lit:litCount(),at:Math.max(0,Math.round(CFG.seek-left)),stoned:Object.keys(g.stone).length,n:g.hiders.length,gain,scores:g.scores,last:g.round+1>=g.rounds});
}

/* ---------- client ---------- */
// its giggle: a child's breathy 'hee-hee-hee', slightly off-key, with a faint echo down the hall
SFX.stGiggle=(v,pan)=>{const f=760+Math.random()*160;for(const [at,k] of [[0,1],[0.42,0.35]])for(let i=0;i<5;i++){
  tone(f*(1-i*0.045)+(Math.random()-.5)*30,0.075,{type:'triangle',vol:.11*v*k,at:at+i*0.105,pan,slide:-140,att:.01});
  noise(0.06,{type:'bandpass',freq:2600,q:2,vol:.05*v*k,at:at+i*0.105,pan});}};
const SQ={s:[],st:[],fr:{},prev:[],scrT:0};
function statueSnapIn(m){
  const q=m.sq||{s:[],st:[],fr:{}};SQ.prev=SQ.s;SQ.s=q.s;SQ.st=q.st;SQ.fr=q.fr;
  // the grinding of stone when it shifts nearby (only while you aren't looking, of course)
  if(PRED&&now()>SQ.scrT)q.s.forEach((s,k)=>{const p=SQ.prev[k];if(!p||Math.hypot(p[0]-s[0],p[1]-s[1])<0.04||isUp(s[0])!==isUp(PRED.x))return;
    const d=Math.hypot(s[0]-PRED.x,s[1]-PRED.y);if(d<7){SQ.scrT=now()+0.5+Math.random()*0.6;const [v,pan]=spatial(s[0],s[1]);noise(0.4,{type:'lowpass',freq:260+Math.random()*120,vol:.22*v,pan});}});
}
const amStone=()=>isStatue()&&V&&SQ.st.includes(NET.me);
// which statues are on my screen: in front, inside the picture (with a little margin), not behind a wall, and lit enough to see
function statueObs(){
  if(!isStatue()||!PRED||amStone())return 0;let mask=0;const PL=viewPlane(),ca=Math.cos(myAng),sa=Math.sin(myAng);
  SQ.s.forEach(([x,y],k)=>{if(isUp(x)!==isUp(PRED.x))return;const dx=x-PRED.x,dy=y-PRED.y,d=Math.hypot(dx,dy),fw=dx*ca+dy*sa,sd=-dx*sa+dy*ca;
    if(fw<0.15||Math.abs(sd/fw)>PL*1.15+0.45/fw)return;
    const b=light(Math.max(0.1,fw),Math.max(-1,Math.min(1,sd/(Math.max(0.1,fw)*0.66))),lmAt(x,y),LT.beam?LT.beam[tileOf(x,y)]:0);if(b<0.09)return;
    for(const off of [0,0.28,-0.28]){const tx=x-sa*off,ty=y+ca*off,dd=Math.hypot(tx-PRED.x,ty-PRED.y);if(castRay(PRED.x,PRED.y,Math.atan2(ty-PRED.y,tx-PRED.x),dd)>=dd-0.3){mask|=1<<k;return;}}});
  return mask;
}
function statueSprites(out){
  if(!isStatue()||!V||(V.ph!=='seek'&&V.ph!=='hide'))return;if(!TX.statue)mkStatueTex();
  SQ.s.forEach(([x,y,pose],k)=>out.push({k:'sta'+k,tex:TX.statue[pose]||TX.statue[0],x,y,z:ezAt(x,y),hgt:1.32,opt:{}}));
}
function statueMsg(m){
  if(m.t==='stg'){const [v,pan]=spatial(m.x,m.y);
    if(m.spot){for(let k=0;k<3;k++)setTimeout(()=>SFX.stGiggle(Math.min(1,v*1.3+0.2),pan),k*380);tone(98,1.6,{type:'sawtooth',vol:.06*v,slide:-30,att:.2,pan});}
    else SFX.stGiggle(Math.max(0.12,v),pan);return true;}
  if(m.t==='stone'){const me=m.id===NET.me;noise(0.6,{type:'lowpass',freq:300,vol:.5});tone(70,0.9,{type:'square',vol:.08,slide:-30});
    if(me){V.stoneT=now();buzz([200,80,200]);setTimeout(()=>SFX.stGiggle(1,0),400);}
    else toast(`${V.names[m.id]||'Your partner'} has been turned to stone! Stand right next to them for ${ST.freeT} s to bring them back.`);return true;}
  if(m.t==='unstone'){if(m.id===NET.me){toast('You can move again. Run!');V.stoneT=0;}else toast(`${V.names[m.id]||'Your partner'} is free.`);tone(660,0.4,{type:'sine',vol:.08,slide:220});return true;}
  return false;
}
// no "become" prompts on furniture in this mode
function statueAimFix(){if(isStatue()&&AIM&&(AIM.kind==='p'||AIM.kind==='m'||AIM.kind==='h'))AIM=null;}
// what you see on top of your view: stone creeping over you, and where your stoned partner is
function statueHUD(role,T){
  if(!isStatue()||!V)return;const c=ctx;
  if(amStone()){const k=Math.min(1,(T-(V.stoneT||T-1))/0.8);c.save();c.fillStyle=`rgba(120,118,112,${0.55*k})`;c.fillRect(0,0,CW,CH);
    c.strokeStyle=`rgba(40,38,34,${0.7*k})`;c.lineWidth=2;if(!SQ.cracks){SQ.cracks=[];for(let i=0;i<9;i++){const p=[[Math.random(),Math.random()]];for(let j=0;j<6;j++){const l=p[p.length-1];p.push([l[0]+(Math.random()-.5)*0.12,l[1]+(Math.random()-.5)*0.12]);}SQ.cracks.push(p);}}
    for(const p of SQ.cracks){c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x*CW,y*CH):c.moveTo(x*CW,y*CH));c.stroke();}
    const f=SQ.fr[NET.me]||0;c.font="600 20px Inter,sans-serif";c.textAlign='center';c.fillStyle='#fff';c.fillText('You\'ve been turned to stone.',CW/2,CH*0.42);
    c.font="500 15px Inter,sans-serif";c.fillText(f>0?`Your partner is freeing you… ${Math.round(f*100)}%`:'Wait for your partner to stand right next to you.',CW/2,CH*0.42+28);c.restore();return;}
  SQ.cracks=null;
  // stoned teammates: an arrow to each, and a ring while you're freeing them
  for(const id of SQ.st){const e=V.ents[id],r=e&&(RP[id]||e);if(!r)continue;const same=isUp(r.x)===isUp(PRED.x);
    if(same)chevron(relAng(r.x,r.y,PRED,myAng),'200,200,190',0.7+0.3*Math.sin(T*4),22,Math.min(CW,CH)*0.3);
    const f=SQ.fr[id]||0;if(f>0){c.save();c.strokeStyle='rgba(220,220,210,.85)';c.lineWidth=6;c.beginPath();c.arc(CW/2,CH/2,30,-Math.PI/2,-Math.PI/2+f*Math.PI*2);c.stroke();c.restore();}}
}
function statueGoal(role,me){
  if(V.ph==='hide')return 'Something made of stone stands in this house. It only moves when nobody is looking at it. Get ready.';
  if(amStone())return 'You\'re stone. Your partner can free you by standing right next to you.';
  if(V.lighting)return 'Snuffing… keep it in view if you can (5 s).';
  const left=Math.max(0,CFG.candlesNeed-litCount());
  if(SQ.st.length)return `Your partner is stone! Stand right next to them for ${ST.freeT} s.`;
  return `Snuff out ${left} more candle${left===1?'':'s'} together. Keep your eyes on the statue: it only moves when nobody is watching.`;
}
function statueResult(m){
  const title=m.w==='hider'?'You beat the statue!':m.why==='stone'?'Turned to stone':'The candles still burn';
  const sub=m.w==='hider'?`All ${m.lit} candles out, ${fmt(m.at)} into the hunt.${m.stoned?` ${m.stoned} of you went home a little greyer.`:''}`
    :m.why==='stone'?`Everyone was turned to stone after ${fmt(m.at)}, with ${m.lit} of ${CFG.candlesNeed} candles snuffed.`:`Time's up with ${m.lit} of ${CFG.candlesNeed} candles snuffed.`;
  const show=()=>{if(!V||V.res!==m)return;$('hud').style.opacity='';
    overlay(`<h2 style="color:${m.w==='hider'?ROLE.hider.c:'#c9c4b8'}">${title}</h2><p class="sub">${sub}</p>${scoreList(m.scores,m.gain)}<p class="small">${m.last?'Final scores coming up…':'Next round starting soon.'}</p>`);$('overlay').classList.add('result');};
  if(m.w==='seeker'){V.jump={start:now(),statue:1};buzz([120,60,300]);$('hud').style.opacity='0';scream(1,0,true);setTimeout(()=>SFX.stGiggle(1,0),300);setTimeout(show,1750);}
  else{show();SFX.win();}
}
// the jump: its face rushing at you
function drawStatueJump(k){
  if(!TX.statue)mkStatueTex();const c=ctx,S=Math.min(CW,CH)*(0.5+2.6*Math.min(1,Math.pow(k/0.35,2))),sh=(k<1?22:8);
  c.fillStyle='#000';c.fillRect(0,0,CW,CH);const t=TX.statue[2],w=S*t.width/t.height;
  c.drawImage(t,CW/2-w/2+(Math.random()-.5)*sh,CH*0.42-S*0.18+(Math.random()-.5)*sh,w,S);
}

/* ---------- its look: a weathered garden statue with folded wings ---------- */
function mkStatueTex(){
  TX.statue=[0,1,2,3].map(p=>drawStatue(p));
}
function drawStatue(pose){
  const [c,x]=mkCanvas(96,128),cx=48;
  const stone=(y0,y1)=>{const g=x.createLinearGradient(20,y0,76,y1);g.addColorStop(0,'#b9b4a8');g.addColorStop(.55,'#8f8a7e');g.addColorStop(1,'#5f5b52');return g;};
  // wings: folded behind (flared out in the lunge)
  const fl=pose===2?1:pose===1?0.45:0;
  x.fillStyle='#77736a';
  for(const s of [-1,1]){x.beginPath();x.moveTo(cx+s*8,40);x.quadraticCurveTo(cx+s*(30+fl*16),8-fl*6,cx+s*(36+fl*12),26-fl*8);
    x.quadraticCurveTo(cx+s*(38+fl*10),70,cx+s*(24+fl*8),104);for(let f=0;f<5;f++){const yy=104-f*12;x.quadraticCurveTo(cx+s*(20+fl*6-f),yy-2,cx+s*(26+fl*8-f*1.5),yy-8);}
    x.lineTo(cx+s*10,52);x.closePath();x.fill();
    x.strokeStyle='rgba(50,48,44,.5)';x.lineWidth=1;for(let f=0;f<4;f++){x.beginPath();x.moveTo(cx+s*12,48+f*12);x.quadraticCurveTo(cx+s*(24+fl*8),44+f*14,cx+s*(30+fl*10),40+f*16);x.stroke();}}
  // robe
  x.fillStyle=stone(40,128);x.beginPath();x.moveTo(cx-12,42);x.lineTo(cx+12,42);x.quadraticCurveTo(cx+18,80,cx+22,126);x.lineTo(cx-22,126);x.quadraticCurveTo(cx-18,80,cx-12,42);x.fill();
  x.strokeStyle='rgba(60,57,50,.55)';x.lineWidth=1.4;for(const f of [-12,-5,3,10,16]){x.beginPath();x.moveTo(cx+f*0.5,50);x.quadraticCurveTo(cx+f*0.9,90,cx+f*1.15,125);x.stroke();}
  // neck and sloping shoulders, a hood of cloth folds behind the head
  x.fillStyle=stone(28,48);x.fillRect(cx-4.5,28,9,16);
  x.beginPath();x.moveTo(cx-17,50);x.quadraticCurveTo(cx-15,41,cx-5,39);x.lineTo(cx+5,39);x.quadraticCurveTo(cx+15,41,cx+17,50);x.lineTo(cx+12,56);x.lineTo(cx-12,56);x.closePath();x.fill();
  // head (tilted in the cocked pose, dropped in the lunge)
  const hx=cx+(pose===3?4:0),hy=pose===2?32:24,tilt=pose===3?0.35:pose===2?-0.15:0;
  x.save();x.translate(hx,hy);x.rotate(tilt);
  x.fillStyle=stone(-12,12);x.beginPath();x.ellipse(0,0,9,11.5,0,0,7);x.fill();
  x.fillStyle='#8a857a';x.beginPath();x.moveTo(-10,-2);x.quadraticCurveTo(-11,-14,0,-14);x.quadraticCurveTo(11,-14,10,-2);x.quadraticCurveTo(8,-9,0,-9);x.quadraticCurveTo(-8,-9,-10,-2);x.fill(); // hair, carved
  if(pose!==0){ // the face: blank stone eyes, and a mouth that changes
    x.fillStyle='#2b2925';x.beginPath();x.ellipse(-3.6,-1,2.2,1.4,0,0,7);x.ellipse(3.6,-1,2.2,1.4,0,0,7);x.fill();
    x.fillStyle='rgba(230,226,214,.35)';x.fillRect(-4.5,-2,1,1);x.fillRect(2.7,-2,1,1);
    if(pose===2){x.fillStyle='#14120f';x.beginPath();x.ellipse(0,6,4.2,5,0,0,7);x.fill();}       // gaping
    else if(pose===3){x.strokeStyle='#2b2925';x.lineWidth=1.3;x.beginPath();x.moveTo(-5,4.5);x.quadraticCurveTo(0,9,5,4.5);x.stroke();} // a smile, too wide
    else{x.strokeStyle='#2b2925';x.lineWidth=1.2;x.beginPath();x.moveTo(-3,6);x.lineTo(3,6);x.stroke();}}
  x.restore();
  // arms and hands
  const arm=(x0,y0,x1,y1,x2,y2,w)=>{x.strokeStyle='#9a9589';x.lineCap='round';x.lineWidth=w;x.beginPath();x.moveTo(x0,y0);x.quadraticCurveTo(x1,y1,x2,y2);x.stroke();
    x.fillStyle='#a8a397';x.beginPath();x.ellipse(x2,y2,w*0.62,w*0.75,0,0,7);x.fill();};
  if(pose===0){arm(cx-11,46,cx-14,36,cx-4,26,6);arm(cx+11,46,cx+14,36,cx+4,26,6);} // hands over its eyes
  else if(pose===1){arm(cx-11,46,cx-24,58,cx-30,70,6);arm(cx+11,46,cx+24,58,cx+30,70,6); // reaching out to you
    x.strokeStyle='#8f8a7e';x.lineWidth=1.6;for(const s of [-1,1])for(let f=0;f<4;f++){x.beginPath();x.moveTo(cx+s*30,72);x.lineTo(cx+s*(28+f*2.2),79);x.stroke();}}
  else if(pose===2){arm(cx-11,46,cx-26,30,cx-22,10,6);arm(cx+11,46,cx+26,30,cx+22,10,6); // claws up
    x.strokeStyle='#8f8a7e';x.lineWidth=1.6;for(const s of [-1,1])for(let f=0;f<4;f++){x.beginPath();x.moveTo(cx+s*22,8);x.lineTo(cx+s*(19+f*2.2),1);x.stroke();}}
  else{arm(cx-11,46,cx-12,40,cx-2,33,5.5);arm(cx+11,46,cx+16,64,cx+12,78,6);} // a finger to its lips: shh
  // cracks, moss and dirt, and shadow pooling low and down the sides
  x.globalCompositeOperation='source-atop';
  {const g=x.createLinearGradient(0,0,0,128);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.6,'rgba(0,0,0,.12)');g.addColorStop(1,'rgba(0,0,0,.5)');x.fillStyle=g;x.fillRect(0,0,96,128);
   const h=x.createLinearGradient(0,0,96,0);h.addColorStop(0,'rgba(0,0,0,.35)');h.addColorStop(.35,'rgba(0,0,0,0)');h.addColorStop(.7,'rgba(0,0,0,0)');h.addColorStop(1,'rgba(0,0,0,.4)');x.fillStyle=h;x.fillRect(0,0,96,128);}
  x.strokeStyle='rgba(40,38,34,.6)';x.lineWidth=1;for(let i=0;i<6;i++){let px=28+Math.random()*40,py=30+Math.random()*90;x.beginPath();x.moveTo(px,py);for(let j=0;j<4;j++){px+=(Math.random()-.5)*8;py+=Math.random()*7;x.lineTo(px,py);}x.stroke();}
  x.fillStyle='rgba(80,96,52,.45)';for(let i=0;i<14;i++)x.fillRect(22+Math.random()*52,104+Math.random()*22,2+Math.random()*4,2);
  grime(x,96,128,500,.25);x.globalCompositeOperation='source-over';
  return c;
}
// a player turned to stone: their figure, greyed and cracked
function stoneFig(){
  if(TX.stoneFig)return TX.stoneFig;const s=TX.fig.hider,[c,x]=mkCanvas(s.width,s.height);x.drawImage(s,0,0);
  const d=x.getImageData(0,0,s.width,s.height),p=d.data;for(let i=0;i<p.length;i+=4){const v=(p[i]*0.3+p[i+1]*0.5+p[i+2]*0.2)*0.8+30;p[i]=v;p[i+1]=v*0.98;p[i+2]=v*0.92;}x.putImageData(d,0,0);
  x.globalCompositeOperation='source-atop';x.strokeStyle='rgba(30,28,25,.7)';for(let i=0;i<5;i++){let px=Math.random()*s.width,py=Math.random()*s.height;x.beginPath();x.moveTo(px,py);for(let j=0;j<4;j++){px+=(Math.random()-.5)*8;py+=Math.random()*8;x.lineTo(px,py);}x.stroke();}
  return TX.stoneFig=c;
}
const figFor=(id,rl)=>isStatue()&&SQ.st.includes(id)?stoneFig():TX.fig[rl]||TX.fig.hider;
