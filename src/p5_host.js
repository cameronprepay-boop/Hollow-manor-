/* ---------- host ---------- */
const H={players:[],inputs:{},game:null};
function sendSnap(msg){msg.q=H.game.tc;if(H.game.tc%3!==2)for(const c of NET.conns.values())c.sendFast(msg);handleMsg(msg);}
function hostBroadcast(msg){for(const c of NET.conns.values())c.send(msg);handleMsg(msg);}
function sendLobby(){
  const players=H.players.map(p=>({id:p.id,name:p.name,bot:!!p.bot,rt:p.rt||0,via:p.via||''}));
  for(const c of NET.conns.values())c.send({t:'lobby',code:NET.code,players,you:c.pid,local:NET.local,mode:HOSTSET.mode,map:HOSTSET.map,obj:HOSTSET.obj,thing:HOSTSET.thing,tod:HOSTSET.tod});
  handleMsg({t:'lobby',code:NET.code,players,you:'host',local:NET.local,mode:HOSTSET.mode,map:HOSTSET.map,obj:HOSTSET.obj,thing:HOSTSET.thing,tod:HOSTSET.tod});pubUpdate();
}
function onClientConn(c){
  c.pid=null;
  c.onData(m=>{
    if(!m||typeof m!=='object')return;
    if(m.t==='hello'){
      const pid='u'+String(m.tok||c.id).replace(/[^a-z0-9]/gi,'').slice(0,16),name=String(m.name||'Player').slice(0,12),p=H.players.find(x=>x.id===pid);
      NET.seen[pid]=now();
      if(p){ // same player coming back
        const old=NET.conns.get(pid);if(old&&old!==c)old.stale=true;
        c.pid=pid;NET.conns.set(pid,c);clearTimeout(p.dropT);const wasOff=p.off;p.off=false;
        const g=H.game;
        if(g&&g.phase==='final')c.send({t:'fin',scores:g.scores,names:g.names});
        else if(g){c.send(Object.assign(rndMsg(),{you:pid}));
          if(wasOff)hostBroadcast({t:'toast',s:p.name+' is back!'});}
        else sendLobby();
        return;
      }
      if(H.players.length>=3||(H.game&&H.game.phase!=='final')){c.send({t:'full'});return;}
      c.pid=pid;NET.conns.set(pid,c);H.players.push({id:pid,name});sendLobby();
      return;
    }
    if(!c.pid||c.stale)return;
    NET.seen[c.pid]=now();
    if(m.t==='in'){const o=H.inputs[c.pid];if(o&&typeof m.q==='number'&&typeof o.q==='number'&&m.q<=o.q&&o.q-m.q<60)return;H.inputs[c.pid]=m;}
    else if(m.t==='pg'){c.sendFast({t:'po',c:m.c});const r=m.r|0,p=H.players.find(x=>x.id===c.pid);
      if(p&&Math.abs((p.rt||0)-r)>25){p.rt=r;p.via=m.v||'';if(!H.game)sendLobby();}}
    else if(m.t==='act')hostAction(c.pid,m);
  });
  c.onClose(()=>{if(c.pid&&!c.stale&&NET.conns.get(c.pid)===c)playerGone(c.pid,'connection closed');});
}
function playerGone(pid,why){
  const p=H.players.find(x=>x.id===pid);if(!p)return;
  const c=NET.conns.get(pid);if(c)c.stale=true;NET.conns.delete(pid);delete H.inputs[pid];
  if(H.game&&H.game.phase!=='final'){
    if(p.off)return;p.off=true;
    hostBroadcast({t:'toast',s:`${p.name} lost connection (${why}). Waiting 30s for them to reconnect…`});
    clearTimeout(p.dropT);p.dropT=setTimeout(()=>{if(p.off)removePlayer(pid);},30000);
  }else removePlayer(pid);
}
function removePlayer(pid){
  const p=H.players.find(x=>x.id===pid);if(!p)return;
  const c=NET.conns.get(pid);if(c)c.stale=true;NET.conns.delete(pid);
  H.players=H.players.filter(x=>x.id!==pid);
  const wasPlaying=!!H.game&&H.game.phase!=='final';if(H.game){H.game=null;}
  sendLobby();
  if(wasPlaying)hostBroadcast({t:'ended',who:p.name});else hostBroadcast({t:'toast',s:p.name+' left the game.'});
}
let BOTSKILL='normal';try{BOTSKILL=localStorage.getItem('hm-bots')||'normal';}catch(e){}
let MODE0='classic';try{MODE0=localStorage.getItem('hm-mode')||'classic';}catch(e){}if(MODE0==='mimic'||MODE0==='phantom')MODE0='classic'; // Phantom is paused for now
let MAP0='manor';try{MAP0=localStorage.getItem('hm-map')||'manor';}catch(e){}if(!MAPS[MAP0])MAP0='manor';
let OBJ0='candles',THING0=0,TOD0='day';try{TOD0=localStorage.getItem('hm-tod')==='night'?'night':'day';}catch(e){}
try{OBJ0=['rite','faces','faces3'].includes(localStorage.getItem('hm-obj'))?localStorage.getItem('hm-obj'):'candles';THING0=localStorage.getItem('hm-thing')==='1'?1:0;}catch(e){}
const HOSTSET={seek:CFG.seek,hide:CFG.hide,battery:CFG.battery,bots:BOTSKILL,mode:MODE0,map:MAP0,obj:OBJ0,thing:THING0,tod:TOD0};
function startGame(){
  Object.assign(CFG,HOSTSET);if(MAPS[CFG.map]&&MAPS[CFG.map].outdoor&&isFaces())CFG.obj='candles'; // no walls for the faces outdoors
  if(CFG.mode==='statue'){CFG.obj='candles';CFG.thing=0;if(!STATUE_MAPS.includes(CFG.map))CFG.map='manor';}
  const order=H.players.filter(p=>!(CFG.mode==='statue'&&p.bot)).map(p=>p.id); // the statue mode is people only
  setTimeout(pubUpdate,50);
  H.game={order,round:0,rounds:CFG.mode==='statue'?3:order.length,scores:Object.fromEntries(order.map(id=>[id,0])),names:Object.fromEntries(H.players.map(p=>[p.id,p.name]))};
  startRound();
}
// the round message only carries the furniture; the house itself is the same on every device
const rndMsg=()=>{const g=H.game;return {t:'rnd',props:g.props,cn:g.candles,cl:M.candles.map(c=>c.lit),pz:g.puzzle,rt:riteInfo(),fz:facesInfo(),roles:g.roles,round:g.round,rounds:g.rounds,names:g.names,scores:g.scores,set:Object.assign({},HOSTSET,{obj:CFG.obj})};};
function startRound(){
  // one hider, everyone else seeks (up to two seekers); the hider role rotates each round
  const g=H.game,t=now(),n=g.order.length;
  g.roles={};g.order.forEach((id,i)=>g.roles[id]=(i+g.round)%n===0?'hider':'seeker');
  g.hiderId=g.order.find(id=>g.roles[id]==='hider');g.seekers=g.order.filter(id=>g.roles[id]==='seeker');
  g.props=placeProps(buildMansion());{const m0=buildMansion();m0.props=g.props;g.candles=CFG.obj==='candles'?placeCandles(m0):[];
    // nothing may stand on or right against a candle: clear any object too close to one
    g.props=g.props.filter(p=>!g.candles.some(c=>isUp(c[0])===isUp(p.x)&&Math.hypot(c[0]-p.x,c[1]-p.y)<0.85));m0.props=g.props;
    // the puzzle: a random symbol on each bust, a random order, and a note showing it somewhere else in the house
    const taken=new Set([...g.props.map(p=>Math.floor(p.y)*m0.W+Math.floor(p.x)),...g.candles.map(c=>Math.floor(c[1])*m0.W+Math.floor(c[0]))]),spots=[];
    for(let i=0;i<m0.W*m0.H;i++){const r=m0.room[i];if(r<0||m0.g[i]||m0.hole[i]||m0.stair[i]||taken.has(i))continue;const t=m0.rooms[r].t;if(THEMES[t].secret||m0.busts.some(b=>m0.room[Math.floor(b[1])*m0.W+Math.floor(b[0])]===r))continue; // never in the hidden room or beside the busts
      const x=i%m0.W,y=Math.floor(i/m0.W);if(m0.doors.some(d=>Math.abs(d.x-x)<=1&&Math.abs(d.y-y)<=1)||Math.hypot(x+.5-m0.spawn.x,y+.5-m0.spawn.y)<4)continue;spots.push([x+.5,y+.5]);}
    g.puzzle={sym:shuffle([0,1,2]),order:shuffle([0,1,2]),note:m0.busts.length||isRite()?spots[Math.random()*spots.length|0]:null,prog:0,open:false};
    // the rite: three relics on plinths, kept clear of the furniture, the candles and the note
    g.riteInit=null;if(isRite()){const tk=new Set(taken);if(g.puzzle.note)tk.add(Math.floor(g.puzzle.note[1])*m0.W+Math.floor(g.puzzle.note[0]));g.riteInit=placeRite(m0,tk);
      g.props=g.props.filter(p=>!g.riteInit.homes.concat([g.riteInit.al]).some(c=>isUp(c[0])===isUp(p.x)&&Math.hypot(c[0]-p.x,c[1]-p.y)<0.85));}
    // the faces: three walls of them, nothing standing in front
    g.facesInit=null;if(isFaces()){g.facesInit={w:placeFaces(m0,taken),n:facesN()};
      // nothing hung on the wall beside a face wall, and nothing standing close in front of it
      g.props=g.props.filter(p=>!g.facesInit.w.some(w=>isUp(w.x)===isUp(p.x)&&Math.hypot(w.x-p.x,w.y-p.y)<(PT[p.k]&&PT[p.k].wall?2.6:1.7)));}}
  setMaze(g.props,g.candles);M.puzzle=g.puzzle;setRite(g.riteInit);setFaces(g.facesInit);g.thing=null;
  g.ents={};const sp=M.spawn;
  g.ents[g.hiderId]={x:sp.x,y:sp.y,a:-Math.PI/2,m:0,su:0,sc:0,p:null,r:-1};
  g.seekers.forEach((id,k)=>g.ents[id]={x:sp.x+(g.seekers.length>1?(k?0.7:-0.7):0),y:sp.y+1.7,a:-Math.PI/2,m:0,su:0,sc:0,bat:CFG.battery,to:0,checkCd:0,misses:0,lastMiss:-99,ck:0,ckCd:Infinity,stun:0,pz:0,ps:'floor'});
  // first solo round where the player hides: wait for them to try a disguise before the clock starts
  g.hold=NET.local&&H.players.some(p=>p.bot)&&g.hiderId==='host'&&!g.tutDone;if(g.hold)g.tutDone=true;
  Object.assign(g,{noise:[],lastNoise:0,trail:{h:[],s:Object.fromEntries(g.seekers.map(id=>[id,[]]))},lastTrail:0,batT:t,salt:[],saltCdUntil:Infinity,lightI:-1,lightT:0,
    nextTaunt:Infinity,houndCdUntil:Infinity,revealCdUntil:Infinity,broke:false,chaseUntil:0,houndClue:null,phase:'hide',phaseEnd:t+CFG.hide,last:t});
  g.statues=null;if(isStatue())statueRound(g,t);
  H.inputs={};
  hostBroadcast(rndMsg());
}
function endRound(winner,why,by){
  if(isStatue())return statueEnd(H.game,winner,why);
  const g=H.game,t=now(),left=Math.max(0,g.phaseEnd-t),gain={},h=g.ents[g.hiderId];
  // the main seeker for the summary: whoever made the catch, otherwise the one closest to the hider
  let sid=by;if(!sid){let bd=1e9;for(const id of g.seekers){const w=walkDist(h,g.ents[id]),d=w<0?1e8:w;if(d<bd){bd=d;sid=id;}}}
  if(winner==='seeker')for(const id of g.seekers)gain[id]=(id===by?3:1)+Math.floor(left/20);
  else gain[g.hiderId]=g.seekers.length>1?5:4;
  for(const id in gain)g.scores[id]+=gain[id];
  g.phase='result';g.phaseEnd=t+CFG.result;
  const sk=g.ents[sid],r1=v=>Math.round(v*10)/10,wd=walkDist(h,sk),tr={h:g.trail.h.slice(-180).concat([[r1(h.x),r1(h.y)]])};
  g.seekers.forEach((id,k)=>{const e=g.ents[id];tr['s'+k]=g.trail.s[id].slice(-180).concat([[r1(e.x),r1(e.y)]]);});
  hostBroadcast({t:'res',obj:CFG.obj,rp:ritePlaced(),fd:facesDone(),st:g.st?{snuff:g.st.snuff,ck:g.st.ck,lay:g.st.lay||[],walls:g.st.walls||[],th:g.st.th||0,ts:g.st.ts||0}:null,w:winner,why:why||'',chase:g.broke?1:0,lit:litCount(),p:h.p||'',at:Math.max(0,Math.round(CFG.seek-left)),gain,scores:g.scores,last:g.round+1>=g.rounds,sid,
    hp:[r1(h.x),r1(h.y)],sps:g.seekers.map(id=>[r1(g.ents[id].x),r1(g.ents[id].y)]),hr:roomAt(h.x,h.y),sr:roomAt(sk.x,sk.y),walk:wd<0?null:wd*CFG.M,tr});
}
function hostAction(id,a){
  const g=H.game;if(!g||(g.phase!=='hide'&&g.phase!=='seek'))return;
  const role=g.roles[id],t=now(),e=g.ents[id];
  if(a.a==='skipTut'){g.hold=false;return;}
  if(riteAction(g,id,role,e,a,t))return;
  if(facesAction(g,id,role,e,a,t))return;
  if(statueAction(g,id,role,e,a,t))return;
  if(darkAction(g,id,role,e,a,t))return;
  if(a.a==='become'&&role==='hider'){
    if((a.i|0)<0&&!a.k){e.p=null;return;}
    if(a.k){if(!PT[a.k])return;e.p=a.k;if(g.hold)g.hold=false;return;} // "become random": any object, wherever you stand
    const pr=M.props[a.i|0];if(!pr||isUp(pr.x)!==isUp(e.x)||Math.hypot(pr.x-e.x,pr.y-e.y)>CFG.reach+0.6)return;
    e.p=pr.k;if(g.hold)g.hold=false;
  }else if(a.a==='pz'&&(g.phase==='seek'||g.phase==='hide')&&!g.puzzle.open){
    // pressing a bust: right one moves the puzzle on, wrong one resets it
    const i=a.i|0,b=M.busts[i];if(!b||isUp(b[0])!==isUp(e.x)||Math.hypot(b[0]-e.x,b[1]-e.y)>CFG.reach+0.6)return;
    if(role==='seeker'&&g.phase==='hide')return;
    const pz=g.puzzle;if(pz.order[pz.prog]===i){pz.prog++;hostBroadcast({t:'pz',prog:pz.prog,i});
      if(pz.prog>=3){pz.open=true;openSecret(M);g.clue={x:M.secret%M.W+.5,y:Math.floor(M.secret/M.W)+.5,t,kind:'secret'};hostBroadcast({t:'secret',by:id});}}
    else if(pz.order.slice(0,pz.prog).indexOf(i)<0){pz.prog=0;hostBroadcast({t:'pz',prog:0,i,wrong:1});}
  }else if(a.a==='light'&&role==='hider'&&g.phase==='seek'){
    // start lighting a candle: stay next to it (disguised or not); the match strike can be heard
    const c=M.candles[a.i|0];if(!c||c.lit||isUp(c.x)!==isUp(e.x)||Math.hypot(c.x-e.x,c.y-e.y)>1.4)return;
    g.lightI=a.i|0;g.lightT=t;g.clue={x:c.x,y:c.y,t,kind:'strike'};hostBroadcast({t:'strike',x:Math.round(c.x*10)/10,y:Math.round(c.y*10)/10});
  }else if(a.a==='unlight'&&role==='hider'){g.lightI=-1;
  }else if(a.a==='drop'&&role==='seeker'&&isPhantomMode()&&g.phase==='seek'&&e.ps!=='floor'&&e.ps!=='in'){
    // it lets go: falls to the floor with a shriek, and needs a moment to gather itself before it can strike
    e.pz=phFloor(e.x,e.y);e.ps='floor';e.checkCd=Math.max(e.checkCd,t+0.45);hostBroadcast({t:'drop',by:id,x:Math.round(e.x*10)/10,y:Math.round(e.y*10)/10});
  }else if(a.a==='check'&&role==='seeker'&&g.phase==='seek'&&t>=e.checkCd&&t>=(e.stun||0)&&!(isPhantomMode()&&e.ps!=='floor')){
    e.checkCd=t+0.6;const h=g.ents[g.hiderId];if(e.p)endMimic(id,t);if(g.st)(g.st.ck[id]=g.st.ck[id]||[0,0])[0]++; // striking breaks the mimicry
    if(a.k==='h'){const d=dist3(h,e),same=isUp(h.x)===isUp(e.x),onStairs=inWell(toGround(h.x),h.y)||inWell(toGround(e.x),e.y);
      e.ck=0; // checking drops the cloak
      const hit=p=>{const d=dist3(p,e),same=isUp(p.x)===isUp(e.x),onStairs=inWell(toGround(p.x),p.y)||inWell(toGround(e.x),e.y);
        return d<=CFG.reach+0.8&&(same?castRay(e.x,e.y,Math.atan2(p.y-e.y,p.x-e.x),Math.hypot(p.x-e.x,p.y-e.y))>=Math.hypot(p.x-e.x,p.y-e.y)-0.3:onStairs);};
      // what the seeker saw: the hider as they were about half a ping plus the smoothing delay ago
      const pl=H.players.find(x=>x.id===id),back=Math.min(0.45,((pl&&pl.rt)||0)/2000+0.1);
      let seen=null;if(g.hHist)for(const s of g.hHist){if(s.t<=t-back)seen=s;else break;}
      if(hit(h)||(seen&&hit({x:seen.x,y:seen.y,z:h.z})))catchHider(id);return;}
    const pr=M.props[a.i|0];if(!pr||isUp(pr.x)!==isUp(e.x)||Math.hypot(pr.x-e.x,pr.y-e.y)>CFG.reach+0.8)return;
    // a wrong guess: no checking for a moment, longer each time you keep missing; a calm spell resets it
    e.ck=0;if(g.st&&g.st.ck[id])g.st.ck[id][1]++;if(t-e.lastMiss>20)e.misses=0;e.misses++;e.lastMiss=t;const wait=[2,4,6][Math.min(2,e.misses-1)];e.checkCd=t+wait;
    hostBroadcast({t:'miss',i:a.i|0,cd:wait,by:id});
  }else if(false&&a.a==='torch'&&role==='seeker'){
    e.to=e.to?0:1;
  }else if(false&&a.a==='scream'&&role==='seeker'&&g.phase==='seek'&&t>=(e.scr||0)){
    e.scr=t+CFG.screamCd;hostBroadcast({t:'scream',by:id,x:Math.round(e.x*10)/10,y:Math.round(e.y*10)/10});
  }else if(false&&a.a==='salt'&&role==='seeker'&&g.phase==='seek'&&t>=g.saltCdUntil&&g.salt.length<CFG.saltMax){
    // pour a salt line across the nearest doorway; the hider stepping through it sets it off
    let bi=-1,bd=1.7;M.doors.forEach((d,i)=>{if(isUp(d.x)!==isUp(e.x)||(d.secret&&!M.secretOpen))return;const dd=Math.hypot(d.x+.5-e.x,d.y+.5-e.y);if(dd<bd&&!g.salt.includes(i)){bd=dd;bi=i;}});
    if(bi<0)return;g.salt.push(bi);g.saltCdUntil=t+CFG.saltCd;
  }else if(a.a==='mimic'&&role==='seeker'&&g.phase==='seek'&&CFG.seekPower==='mimic'&&!isPhantomMode()){
    // the seeker becomes an object and lies in wait: frozen in place until it strikes, moves, or holds it too long
    if(e.p){endMimic(id,t);return;}
    if(t<e.ckCd||t<(e.stun||0))return;
    let k=null;if(typeof a.i==='number'&&a.i>=0){const pr=M.props[a.i|0];if(!pr||isUp(pr.x)!==isUp(e.x)||Math.hypot(pr.x-e.x,pr.y-e.y)>CFG.reach+0.6)return;k=pr.k;}
    else if(PT[a.k])k=a.k;if(!k)return;
    e.p=k;e.mx=e.x;e.my=e.y;e.mi=t+CFG.mimicMax;e.ckCd=Infinity;hostBroadcast({t:'mimic',by:id,on:1,k});
  }else if(a.a==='unmimic'&&role==='seeker'){endMimic(id,t);
  }else if(a.a==='cloak'&&role==='seeker'&&g.phase==='seek'&&t>=e.ckCd&&!isPhantomMode()&&CFG.seekPower==='cloak'){
    e.ck=t+CFG.cloakDur;e.ckCd=t+CFG.cloakCd;hostBroadcast({t:'cloak',by:id});
  }else if(a.a==='hound'&&role==='seeker'&&g.phase==='seek'&&t>=g.houndCdUntil&&!isPhantomMode()){
    const h=g.ents[g.hiderId],ri=roomAt(h.x,h.y);if(ri<0)return;const rm=M.rooms[ri];let best=-1,bd=1e9;
    for(let i=0;i<M.W*M.H;i++)if(M.room[i]===ri&&!M.g[i]&&!M.lowH[i]){const d=Math.hypot(i%M.W+.5-rm.x,Math.floor(i/M.W)+.5-rm.y)+Math.random()*2;if(d<bd){bd=d;best=i;}}
    const path=bfsPath(tileOf(e.x,e.y),best);if(!path)return;
    g.houndCdUntil=t+CFG.houndCd;g.houndClue={t:t+(path.length-1)/CFG.houndSpeed,room:ri};hostBroadcast({t:'hound',path,room:ri});
  }else if(false&&a.a==='reveal'&&role==='seeker'&&g.phase==='seek'&&t>=g.revealCdUntil){
    const h=g.ents[g.hiderId],ri=roomAt(h.x,h.y);if(ri<0)return;
    g.revealCdUntil=t+CFG.revealCd;hostBroadcast({t:'reveal',room:ri,dur:CFG.revealDur});
  }else if(a.a==='sprint'&&(role==='hider'||role==='seeker')){
    if(role==='seeker'&&g.phase!=='seek')return;
    if(t>=e.sc){e.su=t+CFG.sprint[role];e.sc=e.su+CFG.sprintCd[role];}
  }
}
// the first catch of a round turns into a chase: the hider bursts out of hiding, the seekers right there
// reel back for a moment, and the hider has a few seconds of running before they can disguise again
function endMimic(id,t){const e=H.game&&H.game.ents[id];if(!e||!e.p)return;e.p=null;e.mi=0;e.ckCd=t+CFG.mimicCd;hostBroadcast({t:'mimic',by:id,on:0});}
function catchHider(by){
  const g=H.game,t=now(),h=g.ents[g.hiderId];
  if(t<(g.safeUntil||0))return; // nobody can grab them while the flash lasts
  if(g.broke){endRound('seeker','',by);return;}
  riteDrop(g,h); // a relic in hand goes flying
  g.broke=true;g.safeUntil=t+CFG.flash;g.chaseUntil=t+CFG.chaseLock;h.p=null;h.lock=t+CFG.chaseLock;h.su=t+CFG.chaseRun;h.sc=h.su+2;g.lightI=-1;
  // the seekers right there are dazzled by a flash: people can still move, bots reel for a moment
  const fl=[];for(const id of g.seekers){const e=g.ents[id];if(id===by||dist3(e,h)<5){e.ck=0;if(e.p)endMimic(id,t);if(isBot(id))e.stun=t+CFG.flash;fl.push(id);}}
  g.clue={x:h.x,y:h.y,t,kind:'break'};
  hostBroadcast({t:'break',by,fl,x:Math.round(h.x*10)/10,y:Math.round(h.y*10)/10});
}
function hostTick(){
  const g=H.game;if(!g||g.phase==='final')return;
  const t=now(),r1=v=>Math.round(v*10)/10,r2=v=>Math.round(v*100)/100;g.last=t;
  // solo tutorial: the hiding clock waits until the player has tried a disguise (or skipped)
  if(g.phase==='hide'&&g.hold)g.phaseEnd=t+CFG.hide;
  if(g.phase==='hide'&&t>=g.phaseEnd){g.phase='seek';g.phaseEnd=t+CFG.seek;g.st={snuff:[],ck:{},t0:t};g.nextTaunt=Infinity;g.houndCdUntil=t+CFG.houndFirst;g.revealCdUntil=t+CFG.revealFirst;g.saltCdUntil=t;for(const id of g.seekers)g.ents[id].ckCd=t+CFG.cloakFirst;thingStart(g,t);}
  else if(g.phase==='seek'&&t>=g.phaseEnd){endRound('seeker','time');}
  else if(g.phase==='result'&&t>=g.phaseEnd){
    g.round++;
    if(g.round>=g.rounds){g.phase='final';hostBroadcast({t:'fin',scores:g.scores,names:g.names});}
    else startRound();
    return;
  }
  if(g.phase==='hide'||g.phase==='seek'){
    for(const id in g.ents){
      const e=g.ents[id],role=g.roles[id],inp=H.inputs[id]||{};
      if(typeof inp.a==='number')e.a=inp.a;
      e.m=0;
      if(role==='seeker'&&g.phase==='hide')continue;
      if(g.stone&&g.stone[id]!=null&&isStatue()){e.lu=t;continue;} // stone: stays put
      if(role==='seeker'&&t<(e.stun||0)){e.lu=t;continue;}
      if(typeof inp.q==='number')e.ack=inp.q;
      if(role==='seeker'&&isPhantomMode()){
        if(t<(e.stun||0)){e.lu=t;continue;}
        if(typeof inp.x==='number'&&typeof inp.y==='number'&&typeof inp.pz==='number'){
          const d=Math.hypot(toGround(inp.x)-toGround(e.x),inp.y-e.y),maxD=PH.fly*1.5*Math.min(1.5,t-(e.lu||t))+1.2,flr=isUp(inp.x)!==isUp(e.x);
          if(d<=maxD&&(!flr||e.ps==='in'||inp.pf||Math.abs(inp.pz-FH)<0.1)){const P={x:inp.x,y:inp.y};phClamp(P);e.x=P.x;e.y=P.y;
            e.pz=Math.max(phFloor(e.x,e.y),Math.min(phCeil(e.x),inp.pz));e.pf=inp.pf?1:0;e.lu=t;}
        }
        e.ps=phState(e.x,e.y,e.pz,e.pf);if(inp.mv)e.m=2;continue;}
      if(typeof inp.x==='number'&&typeof inp.y==='number'){
        const d=flatDist(inp,e),maxD=(role==='seeker'?CFG.sSpeed:CFG.hSpeed)*CFG.sprintMul*1.4*Math.min(1.5,t-(e.lu||t))+0.9;
        if(d<0.001)e.lu=t;
        else if((d<=maxD||(M.links&&M.links.size&&[...M.links.values()].includes(tileOf(inp.x,inp.y))&&nearLift(e)))&&canOccupy(inp.x,inp.y,CFG.R*0.9)){e.x=inp.x;e.y=inp.y;e.lu=t;}
      }
      if(!inp.mv)continue;
      const run=t<e.su,quiet=inp.sn&&!run;e.m=role==='hider'&&quiet?1:2;
      if(role==='hider'&&!quiet&&t-g.lastNoise>(run?0.22:0.45)){g.lastNoise=t;g.noise.push({x:e.x+(Math.random()-.5)*.8,y:e.y+(Math.random()-.5)*.8,t});}
    }
    g.noise=g.noise.filter(n=>t-n.t<1.6);
    botTick(g,t);
    if(g.phase==='seek')thingTick(g,t);
    for(const id of g.seekers){const e=g.ents[id];if(e.p&&(t>=e.mi||g.phase!=='seek'||Math.hypot(e.x-e.mx,e.y-e.my)>0.3))endMimic(id,t);}
    const h=g.ents[g.hiderId];
    (g.hHist=g.hHist||[]).push({t,x:h.x,y:h.y});while(g.hHist.length&&t-g.hHist[0].t>1.2)g.hHist.shift();
    if(t-g.lastTrail>0.4){g.lastTrail=t;g.trail.h.push([r1(h.x),r1(h.y)]);if(g.phase==='seek')for(const id of g.seekers)g.trail.s[id].push([r1(g.ents[id].x),r1(g.ents[id].y)]);}
    if(g.phase==='seek'&&t>=g.nextTaunt){g.nextTaunt=t+CFG.tauntEvery;hostBroadcast({t:'taunt',x:r1(h.x),y:r1(h.y),room:roomAt(h.x,h.y),k:Math.random()*4|0});}
    if(g.phase==='seek'&&!h.p)for(const id of g.seekers)if(t>=(g.ents[id].stun||0)&&!(isPhantomMode()&&g.ents[id].ps!=='floor')&&dist3(h,g.ents[id])<CFG.tag){catchHider(id);if(H.game!==g||g.phase!=='seek')return;break;}
    if(g.houndClue&&t>=g.houndClue.t){const ri=g.houndClue.room;g.houndClue=null;const tiles=walkable().filter(i=>M.room[i]===ri);if(tiles.length){const i=rndOf(tiles);g.clue={x:i%M.W+.5,y:Math.floor(i/M.W)+.5,t,kind:'hound'};}}
    if(g.phase==='seek'){const dt=Math.min(0.2,t-g.batT);for(const id of g.seekers){const e=g.ents[id];if(e.to&&e.bat>0)e.bat=Math.max(0,e.bat-CFG.drain*dt);}}g.batT=t;
    // salt lines: did the hider just step through one?
    // candle being lit: cancelled if the hider walks away; done after lightTime
    if(g.phase==='seek'&&g.lightI>=0){const c=M.candles[g.lightI],lh=isStatue()&&g.ents[g.lightBy]||h;
      if(!c||c.lit||isUp(c.x)!==isUp(lh.x)||Math.hypot(c.x-lh.x,c.y-lh.y)>1.6)g.lightI=-1;
      else if(t-g.lightT>=CFG.lightTime){c.lit=1;if(g.st)g.st.snuff.push([Math.round(t-g.st.t0),roomAt(c.x,c.y),c.w||1]);const i=g.lightI;g.lightI=-1;buildLight(M);const n=litCount();
        g.clue={x:c.x,y:c.y,t,kind:'candle'};hostBroadcast({t:'candle',i,n});if(n>=CFG.candlesNeed){endRound('hider','candles');return;}}}
    darkTick(g,t);statueTick(g,t);if(H.game!==g||g.phase==='result')return;
    if(riteTick(g,t))return;
    if(facesTick(g,t))return;
    if(g.phase==='seek'&&g.salt.length){const di=doorAt[tileOf(h.x,h.y)];if(di>=0&&g.salt.includes(di)){g.salt=g.salt.filter(x=>x!==di);g.clue={x:h.x,y:h.y,t,kind:'salt'};hostBroadcast({t:'salted',i:di});}}
  }
  if(!H.game||H.game!==g)return;
  const e={},cd=v=>r2(Math.max(0,Math.min(999,v-t)));
  for(const id in g.ents){const x=g.ents[id];e[id]=[r2(x.x),r2(x.y),r2(x.a),x.m,cd(x.su),cd(x.sc),x.p||''];if(g.roles[id]==='seeker')e[id].push(cd(x.checkCd),isDark()?Math.round((x.cam||0)/LOUT.bat*CFG.battery):0,isDark()&&x.to?1:0,cd(x.ck||0),cd(x.ckCd),cd(x.stun||0),r2(x.pz||0),x.ps||'floor',cd(x.mi||0));}
  const ak={};for(const id in g.ents)if(typeof g.ents[id].ack==='number')ak[id]=g.ents[id].ack;
  g.tc=(g.tc||0)+1;sendSnap({t:'s',ht:Math.round(t*1000),ak,ph:g.phase,tl:cd(g.phaseEnd),e,n:[],
    hc:cd(g.houndCdUntil),xc:cd(g.revealCdUntil),yc:cd(g.saltCdUntil),sl:g.salt,hold:g.hold?1:0,rt:riteSnap(g),fz:facesSnap(),th:g.phase==='seek'?thingSnap(g):0,lk:g.ents[g.hiderId].p?0:cd(g.ents[g.hiderId].lock||0),sq:statueSnap(g)}); // the chase arrow lasts until the hider disguises again
}
function ticker(fn,hz){
  try{const w=new Worker(URL.createObjectURL(new Blob([`setInterval(()=>postMessage(0),${1000/hz})`],{type:'text/javascript'})));w.onmessage=fn;return;}catch(e){}
  setInterval(fn,1000/hz);
}
