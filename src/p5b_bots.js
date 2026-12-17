/* ---------- bots: computer players for solo practice or a missing third player ----------
   They run on the host, inside the normal game: same rules, same actions, same collisions.
   Seekers patrol and guard candles, react to clues (match strikes, lit candles, salt, reveals)
   and chase what they see. The hider hops between disguises and candles, and runs when spotted. */
const BOTNAMES=['Wraith','Moth','Hollow','Grimsby','Nell','Crow'];
// bot skill, picked in the lobby. react: seconds to react to seeing the hider; walk: patrol speed (x seeker speed);
// checkP: chance of checking something on arriving; hear: how far they hear the hider's footsteps (0 = deaf);
// sus: how much more likely a disguised hider is to be picked than a real object nearby (they notice what's new);
// cold: seconds without a clue before sending the hound; know: follow the chase arrow like a person would;
// safe: how far seekers must be before the bot hider goes for a candle
// spot: chance per second of noticing that an object in view wasn't there before (the hider), when it's lit by
// the torch and close; sweep: objects checked per room visit
const BOTLV={easy:{react:.55,walk:.85,checkP:.35,hear:0,sus:1,cold:30,know:false,cloakP:.2,safe:4.5,relocate:false,spot:0,sweep:1},
  normal:{react:.3,walk:1,checkP:.6,hear:0,sus:2.5,cold:18,know:true,cloakP:.4,safe:6,relocate:true,spot:.09,sweep:2},
  hard:{react:.18,walk:1.05,checkP:.75,hear:0,sus:5,cold:12,know:true,cloakP:.6,safe:8,relocate:true,spot:.14,sweep:3}};
const botLv=()=>BOTLV[HOSTSET.bots]||BOTLV.normal;
const B={};
function addBot(){
  if(H.players.length>=3||H.game)return;
  const used=new Set(H.players.map(p=>p.name)),nm=BOTNAMES.find(n=>!used.has('Bot '+n))||'Ghost';
  H.players.push({id:'bot'+Math.random().toString(36).slice(2,8),name:'Bot '+nm,bot:true});sendLobby();
}
function removeBot(id){const p=H.players.find(x=>x.id===id);if(!p||!p.bot||H.game)return;H.players=H.players.filter(x=>x.id!==id);sendLobby();}
const isBot=id=>!!(H.players.find(p=>p.id===id)||{}).bot;
const rndOf=a=>a[Math.random()*a.length|0];
function walkable(){const out=[];for(let i=0;i<M.W*M.H;i++)if(!M.g[i]&&!M.hole[i]&&!M.stair[i]&&M.room[i]>=0&&!THEMES[M.rooms[M.room[i]].t].out)out.push(i);return out;}
function botPath(b,e,x,y){const p=bfsPath(tileOf(e.x,e.y),tileOf(x,y));b.path=p||[];b.wp=1;b.goal={x,y};b.stuckT=0;return !!p;}
// walk along the path; returns true while still walking
function botWalk(b,e,dt,speed,t){
  if(!b.path||b.wp>=b.path.length)return false;
  let [wx,wy]=b.path[b.wp];
  if(b.wp===b.path.length-1&&b.goal&&isUp(b.goal.x)===isUp(wx)){wx=b.goal.x;wy=b.goal.y;}
  if(flatDist(e,{x:wx,y:wy})<0.32){b.wp++;return b.wp<b.path.length;}
  const dx=toGround(wx)-toGround(e.x),dy=wy-e.y,d=Math.hypot(dx,dy),step=Math.min(d,speed*dt),ox=e.x,oy=e.y;
  moveEnt(e,dx/d*step,dy/d*step);stairJump(e);
  const want=Math.atan2(dy,dx);e.a+=Math.atan2(Math.sin(want-e.a),Math.cos(want-e.a))*Math.min(1,dt*8);
  if(Math.hypot(e.x-ox,e.y-oy)<step*0.3){b.stuckT+=dt;if(b.stuckT>0.8){b.stuckT=0;
    // nudge around a corner, then re-plan
    e.x+=(Math.random()-.5)*0.2;e.y+=(Math.random()-.5)*0.2;if(!canOccupy(e.x,e.y,CFG.R)){e.x=ox;e.y=oy;}if(b.goal)botPath(b,e,b.goal.x,b.goal.y);}}
  else b.stuckT=0;
  e.m=2;e.lu=t;return true;
}
const sees=(a,b2,range)=>{if(isUp(a.x)!==isUp(b2.x))return false;if(grassHides(b2,a))return false;const d=Math.hypot(b2.x-a.x,b2.y-a.y);if(d>range)return false;
  const ang=Math.atan2(b2.y-a.y,b2.x-a.x),off=Math.abs(Math.atan2(Math.sin(ang-a.a),Math.cos(ang-a.a)));if(off>1.0&&d>1.6)return false;
  return castRay(a.x,a.y,ang,d)>=d-0.3;};
function botTick(g,t){
  const dt=Math.min(0.1,t-(g.botT||t));g.botT=t;
  const h=g.ents[g.hiderId];
  for(const id in g.ents){if(!isBot(id))continue;const e=g.ents[id],role=g.roles[id];
    let b=B[id];if(!b||b.round!==g.round){b=B[id]={round:g.round,mode:'start',think:0,until:0,path:[],wp:0};}
    e.m=0;e.lu=t;
    if(role==='seeker')botSeeker(g,t,dt,id,e,b,h);else{botHider(g,t,dt,id,e,b);
      if(e.m>0&&g.phase==='seek'&&t-g.lastNoise>(t<e.su?0.22:0.45)){g.lastNoise=t;g.noise.push({x:e.x+(Math.random()-.5)*.8,y:e.y+(Math.random()-.5)*.8,t});}}}
}
// a free floor spot close to (x,y) on the same floor, the one nearest the bot: where to stand to reach something
function approach(e,x,y,within){
  let best=null,bd=1e9;const cx=Math.floor(x),cy=Math.floor(y);
  for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){const tx=cx+dx,ty=cy+dy;if(tx<0||ty<0||tx>=M.W||ty>=M.H)continue;const i=ty*M.W+tx;
    if(M.g[i]||M.hole[i]||M.stair[i]||isUp(tx)!==isUp(x))continue;const px=tx+.5,py=ty+.5;
    if(Math.hypot(px-x,py-y)>within||!canOccupy(px,py,CFG.R))continue;const d=Math.hypot(px-e.x,py-e.y);if(d<bd){bd=d;best=[px,py];}}
  return best;
}
function botSeeker(g,t,dt,id,e,b,h){
  if(g.phase!=='seek'){b.seenT=0;return;}
  if(t<(e.stun||0)){b.seenT=0;return;} // knocked back by a hider bursting out
  if(isPhantomMode()&&phantomBot(g,t,dt,id,e,b,h))return;
  if(CFG.seekPower==='mimic'&&mimicBot(g,t,id,e,b,h))return;
  if(!b.started){b.started=t;b.until=t+1.5+Math.random()*2;b.mode='look';b.spin=(Math.random()<.5?-1:1)*0.8;b.lastClue=t;}
  const hd=Math.hypot(h.x-e.x,h.y-e.y),lv=botLv();
  if(t>=(b.riteT||0)){b.riteT=t+0.5;riteBotSeeker(g,t,id,e,b);facesBotSeeker(g,t,id,e,b);}
  // what a person could actually notice: the hider out in the open (in the torch's reach), or a piece of furniture moving close by
  const visible=!h.p?sees(e,h,CFG.torch):(h.m>0&&sees(e,h,5.5));
  b.seenT=visible?(b.seenT||t):0;const noticed=visible&&t-b.seenT>lv.react; // a moment to react
  if(t>=b.think){b.think=t+Math.min(0.35,lv.react+0.1);
    // the hider just burst free: people get an arrow to them, so do the bots
    const bolting=lv.know&&t<g.chaseUntil&&!h.p;
    if(bolting){b.lastClue=t;b.mode='chase';b.lastSeen=t;botPath(b,e,h.x,h.y);if(t>=e.sc)hostAction(id,{a:'sprint'});}
    else if(noticed||(b.mode==='chase'&&t-(b.lastSeen||0)<1.2)){
      if(noticed)b.lastSeen=t;b.lastClue=t;
      b.mode='chase';botPath(b,e,h.x,h.y);
      if(t>=e.sc&&hd<7)hostAction(id,{a:'sprint'});
      if(h.p&&hd<=CFG.reach&&noticed)hostAction(id,{a:'check',k:'h'});
    }else if(g.clue&&t-g.clue.t<12&&(!b.clueT||b.clueT<g.clue.t)){
      b.clueT=g.clue.t;b.lastClue=t;b.mode='clue';const sp=approach(e,g.clue.x+(Math.random()-.5)*2,g.clue.y+(Math.random()-.5)*2,2.5);if(sp)botPath(b,e,sp[0],sp[1]);
      // sometimes creep up on it invisibly
      if(CFG.seekPower==='cloak'&&t>=(e.ckCd||Infinity)&&g.clue.kind!=='break'&&Math.random()<lv.cloakP)hostAction(id,{a:'cloak'});
    }else if(lv.spot&&h.p&&b.mode!=='clue'&&sees(e,h,5)&&Math.random()<lv.spot*0.35){
      // that wasn't there before... go and look
      b.lastClue=t;b.mode='clue';b.odd=t;const sp=approach(e,h.x,h.y,CFG.reach-0.3);if(sp)botPath(b,e,sp[0],sp[1]);
    }else if(lv.hear&&b.mode!=='clue'&&(()=>{const n=g.noise.filter(n=>t-n.t<1.2&&isUp(n.x)===isUp(e.x)&&Math.hypot(n.x-e.x,n.y-e.y)<lv.hear).pop();
      if(!n||(b.heardT&&t-b.heardT<3))return false;b.heardT=t;b.lastClue=t;b.mode='clue';const sp=approach(e,n.x,n.y,2);if(sp)botPath(b,e,sp[0],sp[1]);return true;})()){
      // heard footsteps nearby: went to look
    }else if(b.mode==='chase'){b.mode='look';b.until=t+2;}
    // lie in wait as an object near a candle that's still dark
    if(CFG.seekPower==='mimic'&&!e.p&&t>=(e.ckCd||Infinity)&&b.mode!=='chase'&&t>=(g.chaseUntil||0)&&Math.random()<lv.cloakP*0.35){
      const c=M.candles.find(c=>!c.lit&&isUp(c.x)===isUp(e.x)&&Math.hypot(c.x-e.x,c.y-e.y)<3.5);
      if(c){const ri=roomAt(e.x,e.y),pool=ri>=0?THEMES[M.rooms[ri].t].props:Object.keys(PT);b.path=null;b.mimEnd=t+10+Math.random()*12;hostAction(id,{a:'mimic',k:rndOf(pool)});if(e.p)return;}}
    // the hound: only when the trail has gone cold. It runs to the hider's room and howls; the clue arrives when it gets there
    if(t>=g.houndCdUntil&&t-b.lastClue>lv.cold&&Math.random()<0.08)hostAction(id,{a:'hound'});
  }
  const walking=botWalk(b,e,dt,CFG.sSpeed*(t<e.su?CFG.sprintMul:lv.walk),t);
  if(walking)return;
  // arrived: look around, and sometimes check one of the objects in reach. The bot doesn't know which one
  // is the hider: a disguised hider is just one more object on the list
  if(b.mode==='look'&&b.sweep>0&&t>=b.sweepT&&t>=e.checkCd){b.sweep--;b.sweepT=t+0.9;b.checkNow=true;}
  if(b.mode!=='look'||b.checkNow){const fresh=b.mode!=='look';b.checkNow=false;
    if(fresh){b.mode='look';b.until=t+1.5+Math.random()*2.5+(lv.sweep-1)*0.9;b.spin=(Math.random()<.5?-1:1)*(0.6+Math.random()*0.8);b.sweep=lv.sweep-1;b.sweepT=t+0.9;
      // the Phantom sometimes climbs up and watches the room from the ceiling before dropping
      if(isPhantomMode()&&Math.random()<0.3){b.ceil=t+2.5+Math.random()*2.5;e.pz=phCeil(e.x);e.ps=phState(e.x,e.y,e.pz,0);b.until=Math.max(b.until,b.ceil+0.8);return;}}
    const inReach=(x,y)=>isUp(x)===isUp(e.x)&&Math.hypot(x-e.x,y-e.y)<=CFG.reach&&castRay(e.x,e.y,Math.atan2(y-e.y,x-e.x),Math.hypot(x-e.x,y-e.y))>=Math.hypot(x-e.x,y-e.y)-0.3;
    // each object nearby is a candidate. The hider is one more, but weighted: a thing that wasn't there before stands out
    // more the sharper the bot is, and curiosities look odd anyway
    const cands=M.props.map((p,i)=>({x:p.x,y:p.y,i,w:PT[p.k].cur&&lv.sus>1?1.5:1})).filter(o=>inReach(o.x,o.y));
    if(h.p&&inReach(h.x,h.y))cands.push({x:h.x,y:h.y,i:-1,w:lv.sus*(b.odd&&t-b.odd<8?3:1)});
    if(b.checked)for(const c of cands)if(b.checked.has(c.i))c.w*=0.15; // don't keep re-checking the same thing
    if(cands.length&&Math.random()<lv.checkP&&t>=e.checkCd){let r=Math.random()*cands.reduce((a,o)=>a+o.w,0),o=cands[0];for(const c of cands){r-=c.w;if(r<=0){o=c;break;}}e.a=Math.atan2(o.y-e.y,o.x-e.x);hostAction(id,o.i<0?{a:'check',k:'h'}:{a:'check',k:'p',i:o.i});(b.checked=b.checked||new Set()).add(o.i);}
  }
  e.a+=b.spin*dt;
  if(t<b.until)return;
  // next patrol spot: guard an unlit candle (or a plinth, or the altar) for a while, or wander to a random room
  if(isFaces()&&M.faces&&Math.random()<0.45){const s=facesPatrol(),sp=approach(e,s[0]+(Math.random()-.5)*2,s[1]+(Math.random()-.5)*2,2);if(sp){botPath(b,e,sp[0],sp[1]);b.mode='patrol';return;}}
  if(isRite()&&M.rite&&Math.random()<0.45){const s=ritePatrol(),sp=approach(e,s[0]+(Math.random()-.5)*3,s[1]+(Math.random()-.5)*3,2.5);if(sp){botPath(b,e,sp[0],sp[1]);b.mode='patrol';return;}}
  const unlit=M.candles.filter(c=>!c.lit);
  const mate=g.seekers.filter(s=>s!==id).map(s=>g.ents[s])[0],farFromMate=(x,y)=>!mate||isUp(x)!==isUp(mate.x)||Math.hypot(x-mate.x,y-mate.y)>6;
  const unlitF=unlit.filter(c=>farFromMate(c.x,c.y));
  if(unlitF.length&&Math.random()<0.4){const c=rndOf(unlitF),sp=approach(e,c.x+(Math.random()-.5)*3,c.y+(Math.random()-.5)*3,2.5);if(sp)botPath(b,e,sp[0],sp[1]);}
  else{const w=walkable(),wf=w.filter(i=>farFromMate(i%M.W+.5,Math.floor(i/M.W)+.5)),i=rndOf(wf.length?wf:w);botPath(b,e,i%M.W+.5,Math.floor(i/M.W)+.5);}
  b.mode='patrol';
  // the Phantom often skips the corridors: straight through the walls as a shadow (same floor only)
  if(isPhantomMode()&&b.goal&&isUp(b.goal.x)===isUp(e.x)&&Math.hypot(b.goal.x-e.x,b.goal.y-e.y)>6&&Math.random()<0.5){b.fly={x:b.goal.x,y:b.goal.y};b.path=[];}
}
function botHider(g,t,dt,id,e,b){
  const seekers=g.seekers.map(s=>g.ents[s]).filter(s=>!s.p), // a mimicking seeker gives nothing away
    near=r=>seekers.some(s=>dist3(s,e)<r),spotted=seekers.some(s=>sees(s,e,7)),lv=botLv();
  const speed=CFG.hSpeed*(t<e.su?CFG.sprintMul:1);
  // the Thing is charging at it: run, the other way
  if(g.thing&&g.thing.mode==='chase'&&g.thing.tgt===id&&b.mode!=='bolt'){if(b.mode!=='flee'||t>b.until){b.mode='flee';b.until=t+3;const T2=g.thing,far=walkable().filter(i=>{const x=i%M.W+.5,y=Math.floor(i/M.W)+.5;return Math.hypot(x-T2.x,y-T2.y)>8;});if(far.length){const i=rndOf(far);botPath(b,e,i%M.W+.5,Math.floor(i/M.W)+.5);}hostAction(id,{a:'become',i:-1});if(t>=e.sc)hostAction(id,{a:'sprint'});}}
  // just burst out of a disguise: run for it, away from the seekers, until hiding is possible again
  if(t<(e.lock||0)){
    if(b.mode!=='bolt'){b.mode='bolt';g.lightI=-1;const far=walkable().filter(i=>{const x=i%M.W+.5,y=Math.floor(i/M.W)+.5;return seekers.every(s=>Math.hypot(x-s.x,y-s.y)>8||isUp(x)!==isUp(s.x));});
      if(far.length){const i=rndOf(far);botPath(b,e,i%M.W+.5,Math.floor(i/M.W)+.5);}}
    botWalk(b,e,dt,speed,t);return;}
  if(b.mode==='bolt'){b.mode='wait';b.until=t;}
  // pick an object to turn into: near (r) or anywhere, on this floor, not one that failed before; walk to a spot beside it
  const goDisguise=(r,anywhere)=>{
    b.bad=b.bad||new Set();
    // now and then, turn into a curiosity right here: out of place, but no walking needed
    if(!anywhere&&!near(4)&&Math.random()<0.2){hostAction(id,{a:'become',k:rndOf(CURIO)});if(e.p){b.mode='wait';b.until=t+(g.phase==='hide'?99:8+Math.random()*10);return true;}}
    const opts=M.props.map((p,i)=>({p,i,d:Math.hypot(p.x-e.x,p.y-e.y)})).filter(o=>!b.bad.has(o.i)&&(anywhere?o.d>4:(isUp(o.p.x)===isUp(e.x)&&o.d<r)));
    if(!opts.length)return false;
    const o=anywhere?rndOf(opts):opts.sort((a,b2)=>a.d-b2.d)[Math.random()<0.6?0:Math.min(opts.length-1,Math.floor(Math.random()*3))];
    const sp=approach(e,o.p.x,o.p.y,CFG.reach);if(!sp){b.bad.add(o.i);return goDisguise(r,anywhere);}
    b.prop=o.i;b.spot=sp;botPath(b,e,sp[0],sp[1]);b.mode='toProp';b.giveUp=t+20;return true;};
  const tryBecome=()=>{const p=M.props[b.prop];hostAction(id,{a:'become',i:b.prop});
    if(e.p){b.mode='wait';b.until=t+(g.phase==='hide'?99:8+Math.random()*10);return true;}
    b.bad.add(b.prop);return false;};
  if(g.phase==='hide'&&b.mode==='start')goDisguise(0,true);
  if(g.phase!=='hide'&&g.phase!=='seek')return;
  if(g.phase==='seek'&&b.mode==='start'){if(!e.p)goDisguise(4)||(b.mode='wait',b.until=t+3);else{b.mode='wait';b.until=t+4;}}
  if(b.mode==='wait'&&b.until>t+30&&g.phase==='seek')b.until=t+5+Math.random()*8;
  if(b.mode==='toProp'){
    const p=M.props[b.prop],close=isUp(p.x)===isUp(e.x)&&Math.hypot(p.x-e.x,p.y-e.y)<=CFG.reach+0.5;
    // out of hiding time: become whatever is closest
    if(g.phase==='hide'&&g.phaseEnd-t<2&&!close){const o=M.props.map((q,i)=>({i,d:Math.hypot(q.x-e.x,q.y-e.y),u:isUp(q.x)===isUp(e.x)})).filter(o=>o.u&&o.d<=CFG.reach+0.5).sort((a,b2)=>a.d-b2.d)[0];
      if(o){b.prop=o.i;if(tryBecome())return;}}
    if(close&&(!botWalk(b,e,dt,speed,t)||Math.hypot(b.spot[0]-e.x,b.spot[1]-e.y)<0.5)){if(tryBecome())return;goDisguise(5)||goDisguise(0,true);return;}
    if(!close&&!botWalk(b,e,dt,speed,t)){b.bad.add(b.prop);goDisguise(6)||goDisguise(0,true);return;}
    if(t>b.giveUp){b.bad.add(b.prop);goDisguise(5)||goDisguise(0,true);}
    return;}
  if(riteBotHider(g,t,dt,id,e,b,speed,seekers,spotted,near))return;
  if(facesBotHider(g,t,dt,id,e,b,speed,seekers,spotted,near))return;
  if(b.mode==='wait'){
    if(!e.p&&g.phase==='seek'){goDisguise(5)||goDisguise(0,true);return;}
    if(near(lv.safe))b.until=Math.max(b.until,t+3);
    if(t<b.until||g.phase!=='seek')return;
    // head for an unlit candle
    const cs=M.candles.map((c,i)=>({c,i,d:walkDist(e,c)})).filter(o=>!o.c.lit&&o.d>=0).sort((a,b2)=>a.d-b2.d);if(!cs.length)return;
    const o=cs[Math.random()<0.7?0:Math.min(cs.length-1,1)],sp=approach(e,o.c.x,o.c.y,1.25);if(!sp){b.until=t+3;return;}
    b.candle=o.i;botPath(b,e,sp[0],sp[1]);hostAction(id,{a:'become',i:-1});b.mode='toCandle';return;}
  if(b.mode==='toCandle'||b.mode==='light'){
    if(spotted&&near(5)){b.mode='flee';b.until=t+3;const far=walkable().filter(i=>{const x=i%M.W+.5,y=Math.floor(i/M.W)+.5;return seekers.every(s=>Math.hypot(x-s.x,y-s.y)>7);});
      if(far.length){const i=rndOf(far);botPath(b,e,i%M.W+.5,Math.floor(i/M.W)+.5);}hostAction(id,{a:'sprint'});g.lightI=-1;return;}
    const c=M.candles[b.candle];
    // candle done: sharper bots get well away from it before hiding, since that's where the seekers will come
    if(!c||c.lit){if(c&&lv.relocate){b.mode='flee';b.until=t+2.5;const far=walkable().filter(i=>{const x=i%M.W+.5,y=Math.floor(i/M.W)+.5;return Math.hypot(x-c.x,y-c.y)>7&&seekers.every(s=>Math.hypot(x-s.x,y-s.y)>6||isUp(x)!==isUp(s.x));});
      if(far.length){const i=rndOf(far);botPath(b,e,i%M.W+.5,Math.floor(i/M.W)+.5);return;}}
      goDisguise(5)||goDisguise(0,true);return;}
    const d=Math.hypot(c.x-e.x,c.y-e.y);
    if(b.mode==='toCandle'){if(!botWalk(b,e,dt,speed,t)||d<1.1){if(d<1.35&&isUp(c.x)===isUp(e.x)){e.a=Math.atan2(c.y-e.y,c.x-e.x);hostAction(id,{a:'light',i:b.candle});b.mode='light';}
      else{const sp=approach(e,c.x,c.y,1.25);if(sp)botPath(b,e,sp[0],sp[1]);else{b.mode='wait';b.until=t+2;}}}return;}
    if(b.mode==='light'&&g.lightI<0&&!c.lit)hostAction(id,{a:'light',i:b.candle});
    return;}
  if(b.mode==='flee'){botWalk(b,e,dt,speed,t);if(t>b.until)goDisguise(4)||goDisguise(8)||(b.mode='wait',b.until=t+2);return;}
}

// Phantom bots: hanging on the ceiling, flying through walls, and otherwise crawling along the floor.
// Returns true when it handled this tick itself.
function phantomBot(g,t,dt,id,e,b,h){
  if(b.ceil){
    e.pz=phCeil(e.x);e.ps=phState(e.x,e.y,e.pz,0);e.a+=(b.spin||0.6)*dt*0.6;
    // it saw the hider move, or got bored: let go
    const saw=!h.p&&isUp(h.x)===isUp(e.x)&&Math.hypot(h.x-e.x,h.y-e.y)<5&&castRay(e.x,e.y,Math.atan2(h.y-e.y,h.x-e.x),Math.hypot(h.x-e.x,h.y-e.y))>=Math.hypot(h.x-e.x,h.y-e.y)-0.3;
    if(t>=b.ceil||saw){b.ceil=0;hostAction(id,{a:'drop'});if(saw){b.mode='chase';b.lastSeen=t;botPath(b,e,h.x,h.y);}}
    return true;
  }
  if(b.fly){
    const dx=b.fly.x-e.x,dy=b.fly.y-e.y,d=Math.hypot(dx,dy),st=Math.min(d,PH.fly*dt);
    if(d<0.35){e.pz=phFloor(e.x,e.y);e.ps='floor';b.fly=null;b.mode='look';b.until=t;return true;}
    e.x+=dx/d*st;e.y+=dy/d*st;e.a=Math.atan2(dy,dx);e.m=2;e.pz=phFloor(e.x,e.y)+0.75;e.ps=phState(e.x,e.y,e.pz,0);
    return true;
  }
  e.pz=phFloor(e.x,e.y);e.ps='floor';
  return false;
}

// a mimicking bot keeps still and watches; it strikes when the hider comes close
function mimicBot(g,t,id,e,b,h){
  if(!e.p)return false;
  const lv=botLv(),d=dist3(h,e),same=isUp(h.x)===isUp(e.x);
  if(same&&d<6)e.a=Math.atan2(h.y-e.y,h.x-e.x);
  const seen=same&&d<CFG.reach&&sees(e,h,CFG.reach+0.5);
  if(seen&&(!h.p||h.m>0)){b.seenM=b.seenM||t;if(t-b.seenM>lv.react){b.seenM=0;
      if(h.p)hostAction(id,{a:'check',k:'h'});else{hostAction(id,{a:'unmimic'});b.mode='chase';b.lastSeen=t;botPath(b,e,h.x,h.y);}}}
  else b.seenM=0;
  if(t>=(b.mimEnd||0))hostAction(id,{a:'unmimic'});
  return true;
}
