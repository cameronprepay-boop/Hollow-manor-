/* ---------- The Rite: an objective in place of the candles ----------
   Three relics (a bone, a bell, a book) wait on stone plinths around the house. The hider carries them, one at a
   time and undisguised, to the altar, in the order a torn note gives. A wrong one rings the bell through the whole
   house and the relic goes back to its plinth. With all three laid down a way out opens somewhere far off: reach it
   in time to win. Seekers see the plinths, so an empty one tells them what's on the move; a relic left lying about
   can be put back.
   ---------- The Thing: an optional monster ----------
   It wanders the house and goes for whatever it hears: footsteps, running, the bell, and voices on the mic.
   If it reaches the hider it screams and everyone knows where they are; a seeker it reaches is knocked down. */
const RELN=['bone','bell','book'];
const isRite=()=>CFG.obj==='rite';
const riteNoteText=()=>M&&M.rite?`A torn note: "Lay them on the altar in this order: the ${M.rite.order.map(k=>RELN[k]).join(', then the ')}."`:'';
const riteRoom=(x,y)=>{const ri=roomAt(x,y);return ri>=0?THEMES[M.rooms[ri].t].n:'?';};
const riteAt=p=>M&&M.outdoor?riteRoom(p[0],p[1]):`${isUp(p[0])?'upstairs':'downstairs'}, ${riteRoom(p[0],p[1])}`;
const ritePlaced=()=>M&&M.rite?M.rite.relics.filter(r=>r.st===3).length:0;
// host: where the relics start (three rooms, at least one on the other floor from the altar)
function placeRite(m,taken){
  const MP=curMap(),al=MP.altar,W=m.W,N=W*m.H,ar=m.room[Math.floor(al[1])*W+Math.floor(al[0])];
  const isDoor=new Uint8Array(N);m.doors.forEach(d=>isDoor[d.y*W+d.x]=1);
  const by={};
  for(let i=0;i<N;i++){const r=m.room[i];if(r<0||r===ar||r===1||r===4||m.g[i]||m.lowH[i]||m.hole[i]||m.stair[i]||taken.has(i))continue;
    const t=m.rooms[r].t;if(THEMES[t].secret||THEMES[t].out)continue;
    const x=i%W,y=Math.floor(i/W);let bad=false;for(let dy=-1;dy<=1&&!bad;dy++)for(let dx=-1;dx<=1;dx++)if(isDoor[(y+dy)*W+x+dx])bad=true;if(bad)continue;
    if(Math.hypot(x+.5-m.spawn.x,y+.5-m.spawn.y)<5)continue;
    if(isUp(x)===isUp(al[0])&&Math.hypot(x+.5-al[0],y+.5-al[1])<6)continue;
    (by[r]=by[r]||[]).push([x+.5,y+.5]);}
  const keys=shuffle(Object.keys(by)),fl=k=>isUp(by[k][0][0]),homes=[];
  const pick=[...keys.filter(k=>fl(k)!==isUp(al[0])).slice(0,1),...keys];
  for(const k of pick){if(homes.length>=3)break;if(homes.some(h=>h.k===k))continue;homes.push({k,p:rndOf(by[k])});}
  return {order:shuffle([0,1,2]),homes:homes.map(h=>h.p),al:al.slice()};
}
function setRite(r){
  if(!M)return;if(!r){M.rite=null;return;}
  M.rite={order:r.order,al:r.al,ex:r.ex||null,known:!!r.known,relics:r.homes.map(([x,y],i)=>{const s=r.s&&r.s[i];return {hx:x,hy:y,x:s?s[1]:x,y:s?s[2]:y,st:s?s[0]:0};})};
}
const riteInfo=()=>M&&M.rite?{order:M.rite.order,al:M.rite.al,ex:M.rite.ex,known:M.rite.known,homes:M.rite.relics.map(r=>[r.hx,r.hy]),s:M.rite.relics.map(r=>[r.st,r.x,r.y])}:null;
function riteDrop(g,e){
  if(!M.rite||e.r==null||e.r<0)return;const i=e.r,r=M.rite.relics[i];e.r=-1;if(!r)return;
  r.st=2;r.x=Math.round(e.x*100)/100;r.y=Math.round(e.y*100)/100;hostBroadcast({t:'rite',ev:'drop',i});
}
function riteOpen(g,t){
  const MP=curMap(),R=M.rite,a={x:R.al[0],y:R.al[1]};
  const ex=(MP.exits||[]).map(p=>({p,d:walkDist(a,{x:p[0],y:p[1]})})).filter(o=>o.d>0).sort((u,v)=>v.d-u.d);
  const o=ex.length?ex[Math.random()<0.6?0:Math.min(1,ex.length-1)]:{p:[M.spawn.x,M.spawn.y]};
  R.ex=o.p.slice();g.escEnd=t+CFG.riteEsc;g.phaseEnd=g.escEnd;
  hostBroadcast({t:'rite',ev:'exit',ex:R.ex,s:CFG.riteEsc});
}
// the hider's and seekers' rite actions; true when the action was about the rite
function riteAction(g,id,role,e,a,t){
  if(!isRite()||!M.rite)return false;const R=M.rite;
  if(a.a==='become'&&role==='hider'&&e.r>=0)return true; // hands full: no disguises while carrying
  const near=(x,y,r)=>isUp(x)===isUp(e.x)&&Math.hypot(x-e.x,y-e.y)<=r;
  if(a.a==='take'){if(role!=='hider'||g.phase!=='seek')return true;const i=a.i|0,r=R.relics[i];
    if(!r||(r.st!==0&&r.st!==2)||e.r>=0||!near(r.x,r.y,CFG.reach+0.6))return true;
    const home=r.st===0;r.st=1;e.r=i;e.p=null;if(home)g.clue={x:r.hx,y:r.hy,t,kind:'relic'};
    hostBroadcast({t:'rite',ev:'take',i,home:home?1:0});return true;}
  if(a.a==='drop'){if(role==='hider')riteDrop(g,e);return true;}
  if(a.a==='place'){if(role!=='hider'||g.phase!=='seek'||!(e.r>=0)||!near(R.al[0],R.al[1],2.1))return true;
    const i=e.r,r=R.relics[i],n=ritePlaced();e.r=-1;if(g.st)(g.st.lay=g.st.lay||[]).push([Math.round(t-g.st.t0),i,R.order[n]===i?1:0]);
    R.known=true; // the chime or the bell gives the altar away
    if(R.order[n]===i){r.st=3;r.x=R.al[0];r.y=R.al[1];hostBroadcast({t:'rite',ev:'place',i,n:n+1});if(n+1>=3)riteOpen(g,t);}
    else{r.st=0;r.x=r.hx;r.y=r.hy;g.clue={x:R.al[0],y:R.al[1],t,kind:'bell'};hostBroadcast({t:'rite',ev:'wrong',i});}
    return true;}
  if(a.a==='found'){if(role==='seeker'&&!R.known&&near(R.al[0],R.al[1],CFG.reach+1)){R.known=true;hostBroadcast({t:'rite',ev:'found',by:id});}return true;}
  if(a.a==='ret'){if(role!=='seeker'||g.phase!=='seek')return true;const i=a.i|0,r=R.relics[i];
    if(!r||r.st!==2||!near(r.x,r.y,CFG.reach+0.8))return true;
    r.st=0;r.x=r.hx;r.y=r.hy;hostBroadcast({t:'rite',ev:'ret',i,by:id});return true;}
  return false;
}
// escaping: reach the way out once it's open
function riteTick(g,t){
  if(!isRite()||!M.rite||g.phase!=='seek')return false;const h=g.ents[g.hiderId],ex=M.rite.ex;
  if(ex&&isUp(ex[0])===isUp(h.x)&&Math.hypot(ex[0]-h.x,ex[1]-h.y)<0.95){endRound('hider','escape');return true;}
  return false;
}
const riteSnap=g=>M&&M.rite?{s:M.rite.relics.map(r=>[r.st,Math.round(r.x*100)/100,Math.round(r.y*100)/100]),c:g.ents[g.hiderId].r>=0?g.ents[g.hiderId].r:-1,ex:M.rite.ex,k:M.rite.known?1:0}:0;
function riteSnapIn(m){
  if(!V)return;V.rc=m.rt?m.rt.c:-1;
  if(NET.host||!m.rt||!M.rite)return;
  m.rt.s.forEach(([st,x,y],i)=>{const r=M.rite.relics[i];if(r){r.st=st;r.x=x;r.y=y;}});M.rite.ex=m.rt.ex||null;M.rite.known=!!m.rt.k;
}

/* ---------- The Thing (host) ---------- */
const TH={walk:1.6,hunt:2.9,chase:3.5,hear:9,voice:10,sight:8,stun:5,rest:10,lose:2.5};
function thingStart(g,t){
  g.thing=null;if(!CFG.thing)return;
  // it appears wherever is furthest from everyone
  const w=walkable();let best=null,bd=-1;
  for(let k=0;k<60;k++){const i=rndOf(w),x=i%M.W+.5,y=Math.floor(i/M.W)+.5;let d=1e9;
    for(const id in g.ents){const e=g.ents[id];d=Math.min(d,isUp(e.x)===isUp(x)?Math.hypot(e.x-x,e.y-y):14);}if(d>bd){bd=d;best=[x,y];}}
  if(best)g.thing={x:best[0],y:best[1],a:0,m:0,mode:'wander',until:t+3,rest:t+4,cool:0,roarT:-99,b:{path:[],wp:0}};
}
// can it see this person? A disguised hider keeping still, or a mimicking seeker, is just furniture to it
function thingSees(T,e,role){
  if(isUp(e.x)!==isUp(T.x))return false;if(e.p&&(role==='seeker'||!(e.m>0)))return false;if(grassHides(e,T))return false;
  const d=Math.hypot(e.x-T.x,e.y-T.y);if(d>TH.sight)return false;const ang=Math.atan2(e.y-T.y,e.x-T.x);
  if(d>2.5&&Math.abs(Math.atan2(Math.sin(ang-T.a),Math.cos(ang-T.a)))>1.3)return false;
  return castRay(T.x,T.y,ang,d)>=d-0.3;
}
function thingTick(g,t){
  const T=g.thing;if(!T)return;const dt=Math.min(0.1,t-(T.lt||t));T.lt=t;const b=T.b;T.m=0;
  // eyes first: someone in sight gets charged
  if(t>=T.rest&&t>=(T.lookT||0)){T.lookT=t+0.2;let tgt=null,bd=1e9;
    for(const id in g.ents){const e=g.ents[id];if(thingSees(T,e,g.roles[id])){const d=Math.hypot(e.x-T.x,e.y-T.y);if(d<bd){bd=d;tgt=id;}}}
    if(tgt){if(T.mode!=='chase'&&t-T.roarT>6){T.roarT=t;hostBroadcast({t:'thing',ev:'roar',x:Math.round(T.x*10)/10,y:Math.round(T.y*10)/10});}
      T.mode='chase';T.tgt=tgt;T.seenT=t;}}
  if(T.mode==='chase'){const e=g.ents[T.tgt];
    if(!e||t-T.seenT>TH.lose){T.mode='hunt';if(e)botPath(b,T,e.x,e.y);}
    else if(t>=(T.pathT||0)){T.pathT=t+0.35;botPath(b,T,e.x,e.y);}}
  // ears: the hider's footsteps, anyone sprinting, anyone talking on the mic, the altar bell
  if(T.mode!=='chase'&&t>=T.rest){let src=null,best=1e9;
    const hear=(x,y,r,w)=>{if(isUp(x)!==isUp(T.x))return;const d=Math.hypot(x-T.x,y-T.y);if(d>r)return;if(d/w<best){best=d/w;src={x,y};}};
    for(const n of g.noise)if(t-n.t<0.6)hear(n.x,n.y,TH.hear,1);
    for(const id in g.ents){const e=g.ents[id],inp=H.inputs[id]||{};if(inp.vo&&!isBot(id))hear(e.x,e.y,TH.voice,1.4);if(t<e.su&&e.m>0)hear(e.x,e.y,TH.hear,1.1);}
    if(g.clue&&t-g.clue.t<0.5&&g.clue.kind==='bell')hear(g.clue.x,g.clue.y,40,3);
    if(src&&(T.mode!=='hunt'||t-(T.heardT||0)>0.8)){T.heardT=t;T.mode='hunt';botPath(b,T,src.x,src.y);}}
  const sp=(T.mode==='chase'?TH.chase:T.mode==='hunt'?TH.hunt:TH.walk)*(isOutdoor()?1.1:1); // the crawler is quicker through the grass
  if(!botWalk(b,T,dt,sp,t)){
    if(T.mode==='hunt'){T.mode='linger';T.until=t+1.5+Math.random()*2;}
    else if(T.mode!=='chase'&&t>=T.until){T.mode='wander';T.until=t+2+Math.random()*3;const w=walkable(),same=w.filter(i=>isUp(i%M.W)===isUp(T.x)),pool=Math.random()<0.75&&same.length?same:w,i=rndOf(pool);botPath(b,T,i%M.W+.5,Math.floor(i/M.W)+.5);}
    T.a+=dt*0.9;}
  // reaching someone
  if(t<T.cool)return;
  for(const id in g.ents){const e=g.ents[id],role=g.roles[id];if(dist3(e,T)>0.85)continue;
    if(role==='hider'){if(e.p&&!(e.m>0))continue;
      // it tears them out of hiding: no disguise for a few seconds, the seekers get the chase arrow and their room
      if(g.st)g.st.th=(g.st.th||0)+1;e.p=null;e.lock=t+4;g.chaseUntil=Math.max(g.chaseUntil||0,t+4);if(isRite())riteDrop(g,e);
      T.cool=t+TH.rest;T.rest=t+TH.rest;T.mode='wander';T.until=t;g.clue={x:e.x,y:e.y,t,kind:'thing'};
      hostBroadcast({t:'thing',ev:'hider',x:Math.round(e.x*10)/10,y:Math.round(e.y*10)/10,room:roomAt(e.x,e.y)});return;}
    if(e.p)continue;
    if(g.st)g.st.ts=(g.st.ts||0)+1;e.stun=t+TH.stun;T.cool=t+9;T.rest=t+9;T.mode='wander';T.until=t;hostBroadcast({t:'thing',ev:'seeker',by:id});return;}
}
const thingSnap=g=>g.thing?[Math.round(g.thing.x*100)/100,Math.round(g.thing.y*100)/100,Math.round(g.thing.a*100)/100,g.thing.mode==='chase'?2:g.thing.mode==='hunt'?1:0,g.thing.m>0?1:0]:0;

/* ---------- bots and the rite ---------- */
// the hider bot: fetch the relics in the note's order, lay them on the altar, then run for the way out.
// Returns true when it handled this tick.
function riteBotHider(g,t,dt,id,e,b,speed,seekers,spotted,near){
  if(!isRite()||!M.rite||g.phase!=='seek')return false;const R=M.rite;
  if(b.mode==='bolt'||b.mode==='flee')return false;
  if(R.ex){if(b.mode!=='exit'){b.mode='exit';hostAction(id,{a:'become',i:-1});const sp=approach(e,R.ex[0],R.ex[1],0.8)||R.ex;botPath(b,e,sp[0],sp[1]);}
    if(t>=e.sc)hostAction(id,{a:'sprint'});botWalk(b,e,dt,speed,t);return true;}
  if(e.r>=0){
    if(spotted&&near(3)&&Math.random()<0.02){hostAction(id,{a:'drop'});b.mode='flee';b.until=t+3;return false;}
    if(b.mode!=='toAltar'){b.mode='toAltar';const sp=approach(e,R.al[0],R.al[1],1.6);if(sp)botPath(b,e,sp[0],sp[1]);}
    if(!botWalk(b,e,dt,speed,t)||(isUp(R.al[0])===isUp(e.x)&&Math.hypot(R.al[0]-e.x,R.al[1]-e.y)<1.8)){hostAction(id,{a:'place'});b.mode='wait';b.until=t+2+Math.random()*4;}
    return true;}
  if(b.mode==='toRelic'){const r=R.relics[b.relic];
    if(!r||(r.st!==0&&r.st!==2)){b.mode='wait';b.until=t+1;return true;}
    const d=isUp(r.x)===isUp(e.x)?Math.hypot(r.x-e.x,r.y-e.y):99;
    if(d<=CFG.reach+0.4){e.a=Math.atan2(r.y-e.y,r.x-e.x);hostAction(id,{a:'take',i:b.relic});b.mode='toAltar0';return true;}
    if(!botWalk(b,e,dt,speed,t)){const sp=approach(e,r.x,r.y,1.3);if(sp)botPath(b,e,sp[0],sp[1]);else{b.mode='wait';b.until=t+2;}}
    return true;}
  if(b.mode==='wait'&&t>=b.until&&!near(botLv().safe)){
    const n=ritePlaced(),k=R.order[n],r=R.relics[k];if(!r||(r.st!==0&&r.st!==2))return false;
    const sp=approach(e,r.x,r.y,1.3);if(!sp){b.until=t+3;return true;}
    b.relic=k;botPath(b,e,sp[0],sp[1]);hostAction(id,{a:'become',i:-1});b.mode='toRelic';return true;}
  return false;
}
// seekers: guard the plinths and the altar, put back a relic they come across, and rush the way out
function riteBotSeeker(g,t,id,e,b){
  if(!isRite()||!M.rite)return false;const R=M.rite;
  if(!R.known&&isUp(R.al[0])===isUp(e.x)&&Math.hypot(R.al[0]-e.x,R.al[1]-e.y)<CFG.reach+0.8&&sees(e,{x:R.al[0],y:R.al[1]},4))hostAction(id,{a:'found'});
  const loose=R.relics.findIndex(r=>r.st===2&&isUp(r.x)===isUp(e.x)&&Math.hypot(r.x-e.x,r.y-e.y)<5&&sees(e,{x:r.x,y:r.y},5));
  if(loose>=0){const r=R.relics[loose];if(Math.hypot(r.x-e.x,r.y-e.y)<=CFG.reach)hostAction(id,{a:'ret',i:loose});else{const sp=approach(e,r.x,r.y,1.2);if(sp)botPath(b,e,sp[0],sp[1]);b.mode='clue';}return true;}
  if(R.ex&&b.mode!=='chase'&&(!b.exGo||t-b.exGo>6)){b.exGo=t;const sp=approach(e,R.ex[0]+(Math.random()-.5)*2,R.ex[1]+(Math.random()-.5)*2,2);if(sp){botPath(b,e,sp[0],sp[1]);b.mode='clue';}return true;}
  return false;
}
// a patrol spot for a seeker bot in the rite: a plinth that still holds its relic, or the altar
function ritePatrol(){const R=M.rite;const spots=R.relics.filter(r=>r.st===0).map(r=>[r.hx,r.hy]);if(R.known)spots.push(R.al,R.al);return rndOf(spots);}

/* ---------- drawing and sound (client) ---------- */
function mkRiteTex(){
  TX.relic=[];
  {const [c,x]=mkCanvas(32,20);x.fillStyle='#e8e0c8';x.beginPath();x.ellipse(5,6,4,4,0,0,7);x.ellipse(5,13,4,4,0,0,7);x.ellipse(27,6,4,4,0,0,7);x.ellipse(27,13,4,4,0,0,7);x.fill();x.fillRect(5,7,22,6);
    x.fillStyle='rgba(120,100,70,.4)';x.fillRect(8,11,18,2);TX.relic[0]=c;}
  {const [c,x]=mkCanvas(24,30);x.fillStyle='#3a2414';x.fillRect(10,0,4,10);const g=x.createLinearGradient(2,0,22,0);g.addColorStop(0,'#8a6a2a');g.addColorStop(.5,'#f0d27a');g.addColorStop(1,'#7a5a1e');x.fillStyle=g;
    x.beginPath();x.moveTo(7,10);x.quadraticCurveTo(12,7,17,10);x.lineTo(21,26);x.lineTo(3,26);x.closePath();x.fill();x.fillStyle='#5a4010';x.beginPath();x.arc(12,27,2.5,0,7);x.fill();TX.relic[1]=c;}
  {const [c,x]=mkCanvas(30,22);x.fillStyle='#1a1210';x.fillRect(2,3,26,17);x.fillStyle='#e8e0c8';x.fillRect(4,16,23,3);x.fillStyle='#2e1e18';x.fillRect(2,3,26,13);
    x.strokeStyle='#c9a24a';x.lineWidth=1.2;x.beginPath();x.moveTo(15,5);x.lineTo(15,14);x.moveTo(11,8);x.lineTo(19,8);x.stroke();TX.relic[2]=c;}
  {const [c,x]=mkCanvas(32,48);const g=x.createLinearGradient(4,0,28,0);g.addColorStop(0,'#6a665e');g.addColorStop(.5,'#a8a296');g.addColorStop(1,'#5e5a52');x.fillStyle=g;
    x.fillRect(9,10,14,34);x.fillRect(5,4,22,7);x.fillRect(4,42,24,6);x.fillStyle='rgba(0,0,0,.25)';x.fillRect(9,14,14,2);x.fillRect(5,10,22,1);TX.plinth=c;}
  {const [c,x]=mkCanvas(72,52);x.fillStyle='#4a4440';x.fillRect(4,18,64,34);x.fillStyle='#6a645c';x.fillRect(0,12,72,8);x.fillStyle='#2a0a10';x.fillRect(10,24,52,22);
    x.strokeStyle='#8a1a20';x.lineWidth=1.5;x.beginPath();x.arc(36,35,9,0,7);x.stroke();for(let k=0;k<5;k++){const a=-Math.PI/2+k*Math.PI*4/5,b=-Math.PI/2+(k+2)*Math.PI*4/5;x.beginPath();x.moveTo(36+Math.cos(a)*9,35+Math.sin(a)*9);x.lineTo(36+Math.cos(b)*9,35+Math.sin(b)*9);x.stroke();}
    for(const a of [4,66]){x.fillStyle='#e8e0c8';x.fillRect(a-1,2,4,10);x.fillStyle='#ffd27a';x.beginPath();x.ellipse(a+1,0,2,3,0,0,7);x.fill();}TX.altar=c;}
  {const [c,x]=mkCanvas(48,80);const g=x.createRadialGradient(24,40,2,24,40,38);g.addColorStop(0,'rgba(210,255,230,.95)');g.addColorStop(.45,'rgba(140,230,190,.55)');g.addColorStop(1,'rgba(80,200,150,0)');x.fillStyle=g;x.fillRect(0,0,48,80);
    x.fillStyle='rgba(235,255,245,.9)';x.beginPath();x.moveTo(12,78);x.lineTo(12,22);x.arc(24,22,12,Math.PI,0);x.lineTo(36,78);x.closePath();x.fill();TX.exitDoor=c;}
  // the Thing: very tall and thin, arms to its knees, a long pale face with nothing in it but a mouth.
  // The face is drawn twice: once on the body, once alone as a faint glow, so it shows in a dark room
  const thingFig=(f,glowOnly,red)=>{const [c,x]=mkCanvas(56,128);const sw=f?4:-4;x.lineCap='round';x.lineJoin='round';
    if(!glowOnly){
      x.strokeStyle='#1c181a';x.lineWidth=6;x.beginPath();x.moveTo(23,66);x.lineTo(20+sw,96);x.lineTo(18-sw*.5,126);x.moveTo(33,66);x.lineTo(36-sw,96);x.lineTo(38+sw*.5,126);x.stroke();
      x.strokeStyle='#4a4246';x.lineWidth=1.5;x.beginPath();x.moveTo(22,68);x.lineTo(19+sw,96);x.moveTo(34,68);x.lineTo(37-sw,96);x.stroke();
      x.fillStyle='#1e1a1c';x.beginPath();x.moveTo(15,26);x.quadraticCurveTo(28,19,41,26);x.lineTo(37,68);x.lineTo(19,68);x.closePath();x.fill();
      x.strokeStyle='#4e464a';x.lineWidth=1.2;for(let k=0;k<5;k++){x.beginPath();x.moveTo(20,33+k*5);x.quadraticCurveTo(28,36+k*5,36,33+k*5);x.stroke();}
      x.strokeStyle='#1c181a';x.lineWidth=4.5;x.beginPath();x.moveTo(16,28);x.lineTo(9+sw*.4,56);x.lineTo(7,84);x.lineTo(5,100);x.moveTo(40,28);x.lineTo(47-sw*.4,56);x.lineTo(49,84);x.lineTo(51,100);x.stroke();
      x.strokeStyle='#2a2427';x.lineWidth=1.6;for(const [a,b] of [[5,100],[51,100]])for(let k=-2;k<=2;k++){x.beginPath();x.moveTo(a,b);x.lineTo(a+k*2.2,b+10);x.stroke();}}
    x.fillStyle=glowOnly?(red?'rgba(255,70,50,.5)':'rgba(230,220,205,.55)'):'#d6cdbf';x.beginPath();x.ellipse(28,13,8.5,12.5,0,0,7);x.fill();
    if(red){x.fillStyle='rgba(255,40,20,.95)';x.beginPath();x.ellipse(24,9,1.6,2,0,0,7);x.ellipse(32,9,1.6,2,0,0,7);x.ellipse(28,18,2.4,5,0,0,7);x.fill();return c;}
    x.fillStyle='rgba(0,0,0,.55)';x.beginPath();x.ellipse(24,9,2.8,3.8,0,0,7);x.ellipse(32,9,2.8,3.8,0,0,7);x.fill();
    x.fillStyle='#1a0406';x.beginPath();x.ellipse(28,18,3.6,6.5,0,0,7);x.fill();
    if(!glowOnly){x.fillStyle='#e8e0cc';for(let k=-2;k<=2;k++){x.fillRect(27.3+k*1.3,12.2,0.8,2.2);x.fillRect(27.3+k*1.3,22.3,0.8,2);}}
    return c;};
  TX.thing=[0,1].map(f=>thingFig(f,false));TX.thingGlow=thingFig(0,true);TX.thingRed=thingFig(0,true,true);
}
// extra things in the view, for both renderers: plinths, relics, the altar, the way out, the Thing
function extraSprites(role,T){
  const out=[];if(!M)return out;if(!TX.relic)mkRiteTex();
  const R=M.rite;
  if(R){const z=x=>isUp(x)?FH:0,hider=role==='hider',carrying=V&&V.rc>=0;
    R.relics.forEach((r,i)=>{out.push({k:'pl'+i,tex:TX.plinth,x:r.hx,y:r.hy,z:z(r.hx),hgt:.55,opt:{}});
      if(r.st===0)out.push({k:'rl'+i,tex:TX.relic[i],x:r.hx,y:r.hy,z:z(r.hx)+0.56,hgt:.18,opt:{glow:true,aim:hider&&!carrying&&V.ph==='seek'?{kind:'r',i,name:`the ${RELN[i]} (take it)`}:{kind:'r',i,name:`the ${RELN[i]}`}}});
      else if(r.st===2)out.push({k:'rl'+i,tex:TX.relic[i],x:r.x,y:r.y,z:z(r.x)+0.01,hgt:.18,opt:{glow:true,aim:{kind:'r',i,name:hider?`the ${RELN[i]} (take it)`:`the ${RELN[i]} (put it back)`}}});
      else if(r.st===3)out.push({k:'rl'+i,tex:TX.relic[i],x:R.al[0]+(i-1)*0.22,y:R.al[1],z:z(R.al[0])+0.5,hgt:.16,opt:{glow:true}});
      else if(r.st===1&&V){const h=V.ents[V.hiderId],p=h&&(V.hiderId===NET.me?PRED:(RP[V.hiderId]||h));if(p&&V.hiderId!==NET.me)out.push({k:'rl'+i,tex:TX.relic[i],x:p.x,y:p.y,z:ezAt(p.x,p.y)+0.42,hgt:.16,opt:{glow:true}});}});
    out.push({k:'alt',tex:TX.altar,x:R.al[0],y:R.al[1],z:z(R.al[0]),hgt:.5,opt:{aim:hider&&carrying?{kind:'al',name:'the altar'}:{kind:'al',name:'the altar'}}});
    if(R.ex)out.push({k:'exd',tex:TX.exitDoor,x:R.ex[0],y:R.ex[1],z:z(R.ex[0]),hgt:1.15,opt:{noFog:true,add:true,alpha:0.75+0.25*Math.sin(T*3)}});}
  const th=V&&V.thing;if(th&&isOutdoor()){if(!TX.crawl)mkFieldTex();const fr=th[4]&&Math.floor(T*(th[3]===2?10:6))%2?1:0,tw=th[3]===2?(Math.random()-.5)*0.06:0;
    out.push({k:'thing',tex:TX.crawl[fr],x:th[0]+tw,y:th[1],z:ezAt(th[0],th[1]),hgt:0.42,opt:{}});}
  else if(th){const ch=th[3]===2,fr=th[4]&&Math.floor(T*(ch?6:th[3]?4:2.6))%2?1:0,z=ezAt(th[0],th[1]);
    // charging: it rears up taller, twitches, and its face burns red
    const tw=ch?(Math.random()-.5)*0.09:Math.sin(T*1.7)*0.01,h=ch?1.66:1.5,tx=th[0]+Math.cos(th[2]+1.57)*tw,ty=th[1]+Math.sin(th[2]+1.57)*tw;
    out.push({k:'thing',tex:TX.thing[fr],x:tx,y:ty,z,hgt:h,opt:{}});
    out.push({k:'thingG',tex:ch?TX.thingRed:TX.thingGlow,x:tx,y:ty,z:z+0.002,hgt:h,opt:{add:true,alpha:ch?0.8+0.2*Math.random():0.55+0.15*Math.sin(T*2)}});}
  statueSprites(out);
  return out;
}
// relics and the altar through walls on your floor. The hider gets distances and arrows; seekers only see full plinths
function riteMarks(fl,T,role){
  const R=M&&M.rite;if(!R||!PRED)return;const seeker=role==='seeker',carrying=V.rc>=0;
  const mark=(x,y,z,rgb,txt,dist,arrow)=>{if(isUp(x)!==fl)return;const d=Math.hypot(x-PRED.x,y-PRED.y);if(d<1.6)return;
    const p=projPt(x,y,(isUp(x)?FH:0)+z),on=p&&p.x>30&&p.x<CW-30&&p.y>70&&p.y<CH-60;
    if(on){const a=0.75+0.25*Math.sin(T*3+x);ctx.fillStyle=`rgba(${rgb},${a*0.25})`;ctx.beginPath();ctx.arc(p.x,p.y,15,0,7);ctx.fill();
      ctx.fillStyle=`rgba(${rgb},${a})`;ctx.font="700 13px Inter,sans-serif";ctx.textAlign='center';ctx.fillText(txt,p.x,p.y+5);
      if(dist){ctx.font="600 11px Inter,sans-serif";ctx.fillStyle=`rgba(${rgb},.85)`;ctx.fillText(Math.round(d)+'m',p.x,p.y+24);}}
    else if(arrow)chevron(relAng(x,y,PRED,myAng),rgb,0.55,13,Math.min(CW,CH)*0.2*0.9);};
  const sym=['🦴','🔔','📕'];
  R.relics.forEach((r,i)=>{if(r.st===0)mark(r.hx,r.hy,0.9,'255,215,140',sym[i],!seeker,!seeker&&!carrying);else if(r.st===2&&!seeker)mark(r.x,r.y,0.4,'255,215,140',sym[i],true,!carrying);});
  if(!seeker||R.known)mark(R.al[0],R.al[1],0.9,'230,120,140','✠',!seeker,!seeker&&carrying);
  if(R.ex)mark(R.ex[0],R.ex[1],1,'150,255,200','⇧',true,true);
}
function riteMinimap(ox,oy,x0,ts,fl,role){
  const R=M&&M.rite;if(!R)return;
  R.relics.forEach(r=>{if(isUp(r.hx)!==fl)return;ctx.fillStyle=r.st===0?'#ffd27a':'#5a5048';ctx.fillRect(ox+(r.hx-x0)*ts-ts*.4,oy+r.hy*ts-ts*.4,ts*.8,ts*.8);});
  if(role==='hider')R.relics.forEach(r=>{if(r.st!==2||isUp(r.x)!==fl)return;ctx.fillStyle='#ffd27a';ctx.beginPath();ctx.arc(ox+(r.x-x0)*ts,oy+r.y*ts,ts*.4,0,7);ctx.fill();});
  if(isUp(R.al[0])===fl&&(role==='hider'||R.known)){ctx.fillStyle='#e0708a';ctx.fillRect(ox+(R.al[0]-x0)*ts-ts*.55,oy+R.al[1]*ts-ts*.55,ts*1.1,ts*1.1);}
  if(R.ex&&isUp(R.ex[0])===fl){const k=0.6+0.4*Math.sin(now()*6);ctx.fillStyle=`rgba(150,255,200,${k})`;ctx.beginPath();ctx.arc(ox+(R.ex[0]-x0)*ts,oy+R.ex[1]*ts,ts*.8,0,7);ctx.fill();}
}
// the rite in the corner of the HUD: each relic and where it is (the hider knows exactly; seekers only see the plinths)
function riteList(role){
  const R=M&&M.rite;if(!R)return '';
  return R.relics.map((r,i)=>{const where=r.st===3?'on the altar':r.st===0?'on its plinth':role==='hider'?(r.st===1?'in your hands':'put down'):'missing';
    const n=V&&V.noteRead?R.order.indexOf(i)+1+'. ':'';return `<span class="${r.st===3?'out':'on'}">${r.st===3?'✓ ':''}${n}${RELN[i]}: ${where}</span>`;}).join('');
}
function riteGoal(role,me){
  const R=M&&M.rite;if(!R)return '';const n=ritePlaced(),E=TOUCH?'Become':'E',al=riteRoom(R.al[0],R.al[1]);
  if(role==='hider'){
    if(V.ph==='hide')return me.p?`Good. You're a ${PT[me.p].n}. When the hunt starts, carry the three relics to the altar (${al}).`:'Hide! Look at an object and become it before the hunt starts.';
    if(R.ex)return `The way out is open, ${riteAt(R.ex)}. Get there before the time runs out!`;
    if(V.rc>=0)return `You're carrying the ${RELN[V.rc]}. Take it to the altar (${al}) and press ${E}. You can't disguise while holding it: ${TOUCH?'tap Drop':'Q'} puts it down.`;
    const nx=V.noteRead?` Next: the ${RELN[R.order[n]]}.`:' A torn note somewhere in the house gives the order; a wrong relic rings the bell.';
    return `Carry the relics to the altar, one at a time (${n}/3 laid).${nx}${V.broke?' One more catch and you lose.':''}`;}
  if(role==='seeker'){
    if(V.ph==='hide')return `Eyes shut while the hider hides. The relics sit on plinths${R.known?`; the altar is in the ${al}`:'. Nobody has told you where the altar is'}.`;
    if(R.ex)return `The way out has opened, ${riteAt(R.ex)}. Stop them reaching it!`;
    return `Watch the plinths: an empty one means a relic is on the move. ${R.known?`The altar is in the ${al} (${n}/3 laid).`:'Find the altar: it chimes when a relic is laid.'} Catch the hider before the rite is done.${V.broke?' One more tag wins.':''}`;}
  return '';
}
function riteUrgent(role,me){const R=M&&M.rite;if(!R||V.ph!=='seek')return '';
  if(R.ex)return role==='hider'?`Run! The way out is open, ${riteAt(R.ex)}.`:`The way out is open, ${riteAt(R.ex)}. Stop them!`;
  if(role==='hider'&&V.rc>=0&&V.bellAt&&now()<V.bellAt)return '';return '';}
// the hider's E / Become with the rite on. true when handled
function riteUse(){
  if(!isRite()||!M||!M.rite||!V||V.ph!=='seek')return false;const R=M.rite;
  if(V.rc>=0){const near=PRED&&isUp(R.al[0])===isUp(PRED.x)&&Math.hypot(R.al[0]-PRED.x,R.al[1]-PRED.y)<2.1;
    if(near||(AIM&&AIM.kind==='al')){if(!near){toast('Get closer to the altar.');return true;}act({a:'place'});SFX.click();return true;}
    if(AIM&&AIM.kind==='r'){toast('Your hands are full.');return true;}
    if(AIM&&(AIM.kind==='p'||AIM.kind==='m')){toast(`Put the relic down first (${TOUCH?'tap Drop':'Q'}): you can't disguise while carrying it.`);return true;}
    return false;}
  if(AIM&&AIM.kind==='r'){const r=R.relics[AIM.i];if(r&&(r.st===0||r.st===2)){act({a:'take',i:AIM.i});SFX.click();}return true;}
  if(AIM&&AIM.kind==='al'){toast('Bring a relic here.');return true;}
  return false;
}
// the seeker's check on a relic lying about: put it back on its plinth
function riteCheck(){
  if(!isRite()||!M||!M.rite||!AIM)return false;
  if(AIM.kind==='r'){const r=M.rite.relics[AIM.i];if(r&&r.st===2){act({a:'ret',i:AIM.i});SFX.click();}else toast(`That's the ${RELN[AIM.i]}, safe on its plinth.`);return true;}
  if(AIM.kind==='al'){if(!M.rite.known&&myRole()==='seeker')act({a:'found'});toast(`The altar. ${ritePlaced()} of 3 relics laid.`);return true;}
  return false;
}
SFX.bell=(v,pan)=>{for(const [f,d,vol] of [[392,3.2,.22],[784,2.4,.1],[1175,1.6,.06],[523,2.8,.08]])tone(f,d,{type:'sine',vol:vol*v,pan,att:.005});noise(0.2,{type:'bandpass',freq:2400,q:3,vol:.2*v,pan});};
SFX.chime=()=>{[523,659,784].forEach((f,i)=>tone(f,1.1,{type:'sine',vol:.1,at:i*.12}));};
SFX.doorOpen=()=>{tone(90,1.4,{type:'sawtooth',vol:.12,slide:60,att:.2});noise(1.2,{type:'bandpass',freq:400,to:1400,q:2,vol:.25});[392,494,587].forEach((f,i)=>tone(f,1.6,{type:'triangle',vol:.08,at:.4+i*.15}));};
function riteMsg(m){
  if(!V||!M||!M.rite)return;const R=M.rite,r=myRole(),i=m.i,nm=i!=null?RELN[i]:'';
  if(m.ev==='take'){const rl=R.relics[i];if(rl){rl.st=1;}
    if(r==='hider'){SFX.chime();brief(`You have the <b>${nm}</b>. Take it to the altar (${riteRoom(R.al[0],R.al[1])}). No disguises while you carry it.`,4,'#ffd27a');}
    else if(m.home)toast(`The ${nm} has gone from its plinth · ${roomLabel(roomAt(rl.hx,rl.hy))}`);}
  else if(m.ev==='drop'){if(r==='hider')toast(`You put the ${nm} down. ${TOUCH?'Tap':'Press'} ${TOUCH?'Become':'E'} on it to pick it up again.`);}
  if(m.ev==='place'){SFX.chime();if(r==='hider')brief(`The ${nm} is on the altar: ${m.n} of 3.${m.n<3?(V.noteRead?` Next: the ${RELN[R.order[m.n]]}.`:''):''}`,3.5,'#ffd27a');else toast(`The ${nm} has been laid on the altar (${m.n} of 3)`);}
  if(m.ev==='wrong'){const [v,p]=spatial(R.al[0],R.al[1]);SFX.bell(Math.max(0.6,v),p);V.bellAt=now()+4;
    if(r==='hider')brief(`Wrong order! The bell rang through the house and the ${nm} went back to its plinth.`,4.5,'#ff9a9a');else toast(`The altar bell! The ${nm} was laid out of order and is back on its plinth.`);}
  else if(m.ev==='ret'){if(r==='hider')toast(`A seeker put the ${nm} back on its plinth.`);else toast(m.by===NET.me?`You put the ${nm} back.`:`${V.names[m.by]||'Your partner'} put the ${nm} back.`);}
  else if(m.ev==='found'){R.known=true;if(r==='seeker')toast(m.by===NET.me?'You found the altar. It\'s marked for both of you now.':`${V.names[m.by]||'Your partner'} found the altar: ${riteRoom(R.al[0],R.al[1])}.`);}
  else if(m.ev==='place'||m.ev==='wrong')R.known=true;
  if(m.ev==='exit'){R.ex=m.ex;SFX.doorOpen();brief(r==='hider'?`The rite is done. A way out has opened, <b>${riteAt(m.ex)}</b>. You have ${m.s} seconds!`:`The rite is done! A way out has opened, <b>${riteAt(m.ex)}</b>. Stop the hider reaching it!`,5,'#a8ffd0');}
}
function thingMsg(m){
  if(!V)return;const r=myRole();
  if(m.ev==='roar'){const [v,p]=spatial(m.x,m.y);(isOutdoor()?SFX.shriek:SFX.roar)(Math.max(0.25,v),p);if(PRED&&isUp(m.x)===isUp(PRED.x)){V.shake=now()+0.7;V.shakeK=0.6*v;buzz([60,40,60]);}}
  if(m.ev==='hider'){const [v,p]=spatial(m.x,m.y);SFX.roar(Math.max(0.5,v),p);scream(Math.max(0.45,v),p,false);
    if(r==='hider'){buzz([100,50,200]);V.shake=now()+0.8;V.shakeK=1;V.thingHit=now();brief('The Thing tore you out of hiding! You screamed: the seekers know where you are. Run!',4.5,'#ff8a8a');}
    else{toast(`A scream! The Thing found the hider · ${roomLabel(m.room)}`);V.reveal={room:m.room,until:now()+5};}}
  else if(m.ev==='seeker'){if(m.by===NET.me){buzz([200,80,200]);V.shake=now()+0.5;V.shakeK=0.9;V.thingHit=now();SFX.slam(1,0);brief('The Thing knocked you down!',3,'#ff8a8a');}
    else{const e=V.ents[m.by];if(e){const [v,p]=spatial(e.x,e.y);SFX.slam(v,p);}if(r==='seeker')toast(`The Thing knocked ${V.names[m.by]||'your partner'} down!`);}}
}
SFX.roar=(v,pan)=>{tone(58,1.7,{type:'sawtooth',vol:.42*v,slide:-20,att:.12,pan});tone(87,1.5,{type:'square',vol:.16*v,slide:-32,att:.1,pan});tone(176,1.2,{type:'sawtooth',vol:.12*v,slide:-70,att:.06,pan});
  noise(1.6,{type:'bandpass',freq:750,to:220,q:1.4,vol:.55*v,pan});noise(0.6,{type:'lowpass',freq:320,vol:.7*v,pan});noise(1.2,{type:'highpass',freq:2600,vol:.08*v,at:.2,pan});};
// close to it: the picture darkens at the edges, red creeps in, static flickers, and your heart pounds
function thingDread(T){
  const th=V&&V.thing;if(V.thingHit&&T-V.thingHit<0.5){ctx.fillStyle=`rgba(160,0,0,${0.6*(1-(T-V.thingHit)/0.5)})`;ctx.fillRect(0,0,CW,CH);}
  if(!th||!PRED||isUp(th[0])!==isUp(PRED.x)){V.dread=Math.max(0,(V.dread||0)-0.03);}
  else{const d=Math.hypot(th[0]-PRED.x,th[1]-PRED.y),want=d<10?Math.min(1,(1-d/10)*(th[3]===2?1.4:th[3]===1?1.1:0.8)):0;V.dread=(V.dread||0)+(want-(V.dread||0))*0.08;}
  const k=V.dread||0;if(k<0.02)return;
  const g=ctx.createRadialGradient(CW/2,CH/2,Math.min(CW,CH)*(0.45-0.25*k),CW/2,CH/2,Math.max(CW,CH)*0.72);
  g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(0.6,`rgba(40,0,0,${0.35*k})`);g.addColorStop(1,`rgba(0,0,0,${0.85*k})`);ctx.fillStyle=g;ctx.fillRect(0,0,CW,CH);
  if(Math.random()<0.25*k){ctx.fillStyle=`rgba(255,255,255,${0.05*k})`;for(let i=0;i<6;i++)ctx.fillRect(0,Math.random()*CH|0,CW,1+Math.random()*2|0);}
  if(Math.random()<0.04*k){ctx.fillStyle=`rgba(0,0,0,${0.5*k})`;ctx.fillRect(0,0,CW,CH);} // the lights stutter
  const gap=1.15-0.75*k;if(T-(V.dreadBeat||0)>gap){V.dreadBeat=T;SFX.beat(0.35+0.65*k);if(k>0.5)buzz(25);}
}
// its footsteps and breathing, heard from the same floor
function thingAudio(T){
  const th=V&&V.thing;if(!th||!PRED||!th[4])return;if(T-(V.thStep||0)<(th[3]?0.5:0.8))return;V.thStep=T;
  if(isUp(th[0])!==isUp(PRED.x))return;const d=Math.hypot(th[0]-PRED.x,th[1]-PRED.y);if(d>16)return;
  const v=Math.max(0.08,1-d/16),p=Math.sin(relAng(th[0],th[1],PRED,myAng))*0.8;if(isOutdoor())SFX.rustle(v,p);else SFX.stomp(v*0.8,p);
  if(Math.random()<0.35)noise(0.6,{type:'bandpass',freq:th[3]?320:220,q:2,vol:.12*v,pan:p,at:.1});
  if(d<5){V.shake=T+0.1;V.shakeK=0.2*(1-d/5);}
}
