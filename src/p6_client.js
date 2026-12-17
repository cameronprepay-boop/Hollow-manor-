/* ---------- shared client state ---------- */
let V=null,RP={},screen='menu',joinTimer=null;
function show(name){
  if(name!=='menu')hideLoad();
  document.body.classList.toggle('ears',name==='menu'||name==='lobby');
  screen=name;musicFor(name);if(name==='menu')voiceStop();
  $('menu').classList.toggle('hidden',name!=='menu');$('lobby').classList.toggle('hidden',name!=='lobby');
  $('cv').classList.toggle('hidden',name!=='game');if(name!=='game')$('hud').style.opacity='';$('hud').classList.toggle('hidden',name!=='game');
  $('touch').classList.toggle('hidden',!(TOUCH&&name==='game'));if(name!=='game'){$('roleCard').classList.add('hidden');$('tutBox').classList.add('hidden');}
  if(name!=='game')$('overlay').classList.add('hidden');
}
let toastT=0;
function toast(s){const el=$('toast');if(el.classList.contains('big')&&now()<(el._keep||0))return;clearTimeout(briefT);el.classList.remove('big');el.style.color='';el.textContent=s;el.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>el.classList.remove('on'),2400);}
const myRole=()=>V&&V.roles[NET.me];
const floorWord=(a,b)=>isUp(a)===isUp(b)?'':isUp(a)?' (above you)':' (below you)';
function handleMsg(m){
  if(!m||typeof m!=='object')return;
  NET.lastHost=now();
  if(m.t==='lobby'){
    clearTimeout(joinTimer);NET.me=m.you;V=null;VOICE.roster=(m.players||[]).map(p=>p.id).filter(id=>!/^bot/.test(id));voiceAuto();voiceDial();
    {const MN={classic:'Classic',phantom:'Phantom',mimic:'Mimic'};$('lobGameMode').innerHTML=NET.host?'':m.mode==='statue'?`<b>The Statue (co-op)</b> · House: <b>${(MAPS[STATUE_MAPS.includes(m.map)?m.map:'manor']).name}</b> · Everyone hides; snuff the candles together`:`House: <b>${(MAPS[m.map]||MAPS.manor).name}</b> · Goal: <b>${m.obj==='rite'?'The Rite':m.map==='field'&&(m.obj==='faces'||m.obj==='faces3')?'Candles (no face walls outdoors)':m.obj==='faces'?'The Faces':m.obj==='faces3'?'The Faces (hard)':'Candles'}</b>${m.map==='field'?` · <b>${m.tod==='night'?'Night':'Day'}</b>`:''}${m.thing?' · <b>The Thing is loose</b>':''}`;}
    $('lobCode').textContent=m.code;$('lobCode2').textContent=m.code;$('lobWarn').classList.toggle('hidden',!m.local||!!NET.solo);$('lobby').classList.toggle('solo',!!NET.solo);$('soloHead').classList.toggle('hidden',!NET.solo);
    if(m.local)$('lobMode').textContent='Practice mode: this device only';else if(NET.host)netUpd();else $('lobMode').textContent=`Connected${NET.via?' (route '+(NET.via==='peer'?'A':'B')+')':''}. Waiting for the host to start`;
    $('lobPlayers').innerHTML=m.players.map((p,i)=>`<li data-pid="${esc(p.id)}"><b>${esc(p.name)}${p.id===m.you?' (you)':''}</b><span class="small">${i===0?'Host':p.bot?'Computer player'+(NET.host?` <button class="botx" data-bot="${esc(p.id)}" title="Remove bot">×</button>`:''):'Player '+(i+1)}${!p.bot&&i>0&&p.rt?` <span class="ping ${pingCls(p.rt)}">${p.rt} ms${p.via==='relay'?' · relay':''}</span>`:''}</span></li>`).join('')
      +(m.players.length<3?`<li><span class="small">Waiting for ${3-m.players.length} more player${m.players.length===2?'':'s'}…</span></li>`:'');
    $('lobHint').textContent=m.players.length<2?'You need at least 2 players to start (3 is best: one hider against two seekers).':m.players.length===2?'You can start now (one hider, one seeker) or wait for a third to make it two seekers.':'One hider against two seekers. The hider role rotates, so everyone hides once.';
    $('btnStart').classList.toggle('hidden',!NET.host);$('btnStart').disabled=m.players.length<2;$('lobWait').classList.toggle('hidden',NET.host);
    $('hostSet').classList.toggle('hidden',!NET.host);
    $('btnAddBot').classList.toggle('hidden',!NET.host||m.players.length>=3);$('optPublic').parentElement.classList.toggle('hidden',!!m.local);
    for(const b of document.querySelectorAll('[data-bot]'))b.onclick=()=>removeBot(b.dataset.bot);
    const link=`${location.origin}${location.pathname}?join=${m.code}`,tp=turnParam();$('inviteRow').classList.toggle('hidden',!!m.local);$('inviteLink').textContent=link+(tp?'  (+ relay)':'');$('inviteLink').dataset.full=link+(tp?'&turn='+tp:'');
    show('lobby');$('lobby').scrollTop=0;
  }else if(m.t==='full'){
    clearTimeout(joinTimer);$('menuErr').textContent='That game is already full (3 players) or a round is being played. Ask the host to finish the match, then try again.';
  }else if(m.t==='rnd'){
    if(m.you)NET.me=m.you;pitch=0;if(m.set)Object.assign(CFG,m.set);
    $('lobNote').classList.add('hidden');
    setMaze(m.props,m.cn);M.puzzle=m.pz||null;if(m.pz&&m.pz.open)openSecret(M);(m.cl||[]).forEach((l,i)=>{if(l&&M.candles[i])M.candles[i].lit=1;});if((m.cl||[]).some(x=>x))buildLight(M);RP={};PRED=null;SEEN=new Uint8Array(M.W*M.H);
    V={round:m.round,rounds:m.rounds,roles:m.roles,names:m.names,scores:m.scores,ents:{},ph:'hide',tl:CFG.hide,n:[],
      res:null,bt:CFG.battery,to:1,wob:{},taunt:null,hc:99,xc:99,yc:99,sl:[],saltAlert:null,hound:null,reveal:null,tpFx:0};
    V.seekers=Object.keys(m.roles).filter(id=>m.roles[id]==='seeker');
    setRite(m.rt);setFaces(m.fz);V.rc=-1;V.thing=0;V.noteRead=false;
    for(const id in m.roles)if(m.roles[id]==='hider')V.hiderId=id;
    V.seekerId=V.seekers.includes(NET.me)?NET.me:V.seekers[0];
    myAng=-Math.PI/2;$('hud').style.opacity='';$('overlay').classList.remove('result');$('overlay').classList.add('hidden');show('game');showRoleCard();
  }else if(m.t==='po'){
    const r=performance.now()-m.c;NET.rtt=NET.rtt?Math.round(NET.rtt*0.7+r*0.3):Math.round(r);
  }else if(m.t==='s'){
    if(!V)return;
    // the fast lane can deliver out of order: an older snapshot than one we've already used is thrown away
    if(typeof m.q==='number'){if(V.lastQ!=null&&m.q<=V.lastQ&&V.lastQ-m.q<600)return;V.lastQ=m.q;}
    {const T=now();
      // place each update on the host's own clock, so a burst of late updates doesn't squash together
      let st=T;if(typeof m.ht==='number'){const lat=T-m.ht/1000;const L=V.lats||(V.lats=[]);L.push(lat);if(L.length>80)L.shift();
        const base=Math.min(...L),srt=L.map(x=>x-base).sort((a,b)=>a-b);V.snapJit=srt[Math.floor(srt.length*0.95)]||0;st=m.ht/1000+base;}
      else if(V.lastSnapT){V.snapJit=(V.snapJit||0)*0.9+Math.abs(T-V.lastSnapT-0.05)*0.1;}
      V.lastSnapT=T;
      V.hist=V.hist||{};for(const id in m.e){const q=m.e[id],h=V.hist[id]||(V.hist[id]=[]);if(h.length&&st<=h[h.length-1].t)continue;h.push({t:st,x:q[0],y:q[1]});if(h.length>30)h.shift();}
      // my own position: compare the host's answer with where I was when I sent that same input
      // (answers to inputs sent before my last correction are ignored: they still carry the old positions)
      if(!NET.host&&PRED&&m.ak&&typeof m.ak[NET.me]==='number'&&m.ak[NET.me]>NET.corrQ&&m.e[NET.me]){const s=NET.sent[m.ak[NET.me]],me=m.e[NET.me];
        if(s){const dx=me[0]-s.x,dy=me[1]-s.y,err=Math.hypot(dx,dy);
          const ph=isPhantomMode()&&myRole()==='seeker';
          if(err>3||isUp(me[0])!==isUp(s.x)){PRED={x:me[0],y:me[1],pz:me[13]};NET.corrQ=NET.inSeq;}
          else if(err>0.25){const nx=PRED.x+dx,ny=PRED.y+dy;if(ph||canOccupy(nx,ny,CFG.R*0.9)){PRED.x=nx;PRED.y=ny;}else PRED={x:me[0],y:me[1]};NET.corrQ=NET.inSeq;}}}}
    try{sfxDiff(m);}catch(e){}
    const mine=m.e[NET.me];
    V.chk=mine&&mine.length>7?mine[7]:0;if(mine&&mine.length>9){V.bt=mine[8];V.to=mine[9];}
    Object.assign(V,{ph:m.ph,tl:m.tl,n:m.n,hc:m.hc,xc:m.xc,yc:m.yc,sl:m.sl,hold:m.hold,lk:m.lk||0});riteSnapIn(m);facesSnapIn(m);statueSnapIn(m);V.thing=m.th||0;
    for(const id in m.e){const [x,y,a,mv,su,sc,pp,bt,to]=m.e[id],prev=V.ents[id];if(id===NET.me&&prev&&pp&&prev.p!==pp&&myRole()==='hider'){if(now()-(V.poofT||0)>0.8)SFX.poof();const nm=PT[pp]?PT[pp].n:pp;
        if(PT[pp]&&PT[pp].cur)brief(`You're ${/^[aeiou]/.test(nm)?'an':'a'} ${nm}. Odd for this room, so pick your spot. ${TOUCH?'Tap Random':'Press Q'} again for something else.`,4);
        else{brief(`You're ${/^[aeiou]/.test(nm)?'an':'a'} ${nm}.`+(V.hold?'':' Stay still and blend in.'),3);
          if(!V.hold&&!INTRO.has('Qh')){INTRO.add('Qh');try{localStorage.setItem('hm-intro',JSON.stringify([...INTRO]));}catch(e){}setTimeout(()=>{if(V&&myRole()==='hider')brief(`Tip: ${TOUCH?'tap Random':'press Q'} to turn into something random wherever you stand (sometimes something odd, like a coffin).`,6,'#ffd9a8');},3500);}}}
      const q=m.e[id];V.ents[id]={x,y,a,m:mv,su,sc,p:PT[pp]?pp:null,chk:q.length>7?q[7]:0,bt:q[8]||0,to:q[9]||0,scr:0,ck:q[10]||0,ckc:q[11]||0,stun:q[12]||0,pz:q[13]||0,ps:q[14]||'floor',mi:q[15]||0};}
    // for the hider, "the seeker" means whichever seeker is closest right now
    if(myRole()==='hider'&&PRED){let bd=1e9;for(const id of V.seekers){const e=V.ents[id];if(!e)continue;const d=dist3(e,PRED);if(d<bd){bd=d;V.seekerId=id;}}}
  }else if(m.t==='res'){
    if(!V)return;V.ph='result';V.scores=m.scores;V.res=m;
    if(document.pointerLockElement)document.exitPointerLock();
    if(m.statue){statueResult(m);return;}
    if(V.ents[V.hiderId])Object.assign(V.ents[V.hiderId],{x:m.hp[0],y:m.hp[1]});
    (m.sps||[]).forEach((p,k)=>{const e=V.ents[V.seekers[k]];if(e)Object.assign(e,{x:p[0],y:p[1]});});
    const hn=esc(V.names[V.hiderId]),sn=esc(V.names[m.sid]),dis=PT[m.p]?` disguised as a ${PT[m.p].n}`:'',where=roomLabel(m.hr);
    const rite=m.obj==='rite',faces=m.obj==='faces'||m.obj==='faces3';
    const title=m.why==='escape'?`${hn} escaped!`:m.why==='candles'?`${hn} snuffed out the candles!`:m.why==='time'?(rite?'The rite failed':faces?'The faces still frown':'The candles still burn'):m.chase?'Caught after a chase!':'Found!';
    const sub=faces?(m.why==='escape'?`Two walls smiling and out through the door, ${fmt(m.at)} into the hunt: ${hn} wins.`:m.why==='time'?`Time's up with ${m.fd} of 2 walls smiling. ${hn} was${dis}, in ${where}.`:`${sn} found ${hn}${dis} (${where}) after ${fmt(m.at)}, with ${m.fd} of 2 walls smiling.`):rite?(m.why==='escape'?`All three relics laid and out through the door, ${fmt(m.at)} into the hunt: ${hn} wins.`
        :m.why==='time'?`Time's up with ${m.rp} of 3 relics on the altar. ${hn} was${dis}, in ${where}.${m.walk!=null?` ${sn} was a ${m.walk} m walk away.`:''}`
        :`${sn} found ${hn}${dis} (${where}) after ${fmt(m.at)}, with ${m.rp} of 3 relics on the altar.`)
      :m.why==='candles'?`${m.lit} candles snuffed out: ${hn} wins, ${fmt(m.at)} into the hunt. Last seen ${dis?dis.slice(1)+', ':''}${where}.`
      :m.why==='time'?`Time's up. ${hn} only snuffed ${m.lit} of the ${CFG.candlesNeed} candles needed${dis}, hiding in ${where}.${m.walk!=null?` ${sn} was a ${m.walk} m walk away.`:''}`
      :`${sn} found ${hn}${dis} (${where}) after ${fmt(m.at)}, with ${m.lit} of ${CFG.candlesNeed} candles snuffed.`;
    const showRes=()=>{if(!V||V.res!==m)return;$('hud').style.opacity='';
      overlay(`<h2 style="color:${m.w==='seeker'?ROLE.seeker.c:ROLE.hider.c}">${title}</h2><p class="sub">${sub}</p>${roundSummary(m)}${scoreList(m.scores,m.gain)}<p class="small">${m.last?'Final scores coming up…':'Next round starting soon. Roles rotate.'}</p>`);
      $('overlay').classList.add('result');};
    const r=myRole();
    if(m.w==='seeker'&&r==='hider'){ // caught: the seeker's face fills your screen, screaming
      V.jump={start:now()};buzz([120,60,300]);$('hud').style.opacity='0';scream(1,0,true);noise(0.5,{type:'lowpass',freq:900,vol:.5});setTimeout(showRes,1750);
    }else{showRes();if(r)((m.w==='seeker')===(r==='seeker')?SFX.win:SFX.lose)();}
  }else if(m.t==='fin'){
    if(document.pointerLockElement)document.exitPointerLock();
    $('overlay').classList.remove('result');
    const best=Math.max(...Object.values(m.scores)),win=Object.keys(m.scores).filter(id=>m.scores[id]===best).map(id=>esc(m.names[id]));
    overlay(`<h2>${win.length>1?'Tie: '+win.join(' & '):win[0]+' wins'}</h2><p class="sub">Final scores after every role rotation.</p>${scoreList(m.scores,{},m.names)}
      <div class="lobfoot">${NET.host?'<button class="primary" id="ovAgain">Play again</button>':'<p class="small" style="flex:1;margin:0">Waiting for the host…</p>'}<button class="ghost" id="ovLobby">${NET.host?'Back to lobby':'Leave'}</button></div>`);
    if(NET.host){$('ovAgain').onclick=()=>startGame();$('ovLobby').onclick=()=>{H.game=null;sendLobby();};}
    else $('ovLobby').onclick=()=>location.reload();
  }else if(m.t==='miss'){
    if(!V)return;V.wob[m.i]=now()+0.7;const pr=M.props[m.i],[v,pn]=spatial(pr.x,pr.y);SFX.miss(v,pn);
    const r=myRole(),who=esc(V.names[m.by]||'A seeker');
    if(m.by===NET.me){toast(`Just a ${PT[pr.k].n}. You can check again in ${m.cd}s.`);buzz(40);}
    else if(r==='seeker')toast(`${who} checked a ${PT[pr.k].n}. Not the hider.`);
    else if(r==='hider')toast(`${who} checked a ${PT[pr.k].n}. Phew.`);
  }else if(m.t==='rite'){riteMsg(m);
  }else if(m.t==='faces'){facesMsg(m);
  }else if(statueMsg(m)){
  }else if(m.t==='thing'){thingMsg(m);
  }else if(m.t==='strike'){
    // breath on a flame: heard only nearby
    if(!V||!PRED)return;const d=dist3({x:m.x,y:m.y},PRED),v=Math.max(0,1-d/CFG.strikeR);
    if(myRole()==='seeker')V.strikeAt={x:m.x,y:m.y,until:now()+5}; // and it pulses on the seekers' map, wherever they are
    if(m.x===V.lighting?.x&&m.y===V.lighting?.y)return;
    if(v>0){const[,pn]=spatial(m.x,m.y);noise(0.9,{type:'bandpass',freq:1400,vol:.28*v,pan:pn});noise(0.6,{type:'lowpass',freq:500,vol:.14*v,pan:pn,at:.1});
      if(myRole()==='seeker')toast(v>0.5?'Someone is blowing on a candle, very close!':'A candle flame gutters nearby…');}
  }else if(m.t==='pz'){
    if(!V||!M.puzzle)return;M.puzzle.prog=m.prog;const b=M.busts[m.i];
    if(b&&PRED){const d=dist3({x:b[0],y:b[1]},PRED),v=Math.max(0,1-d/10);const[,pn]=spatial(b[0],b[1]);
      if(v>0){if(m.wrong){tone(98,0.5,{vol:.25*v,pan:pn});noise(0.3,{type:'lowpass',freq:300,vol:.3*v,pan:pn});}else{tone(392+m.prog*130,0.5,{vol:.18*v,pan:pn});noise(0.15,{type:'lowpass',freq:800,vol:.25*v,pan:pn});}}
      if(m.wrong&&d<3)toast('The busts click back into place. Wrong order.');}
  }else if(m.t==='secret'){
    if(!V)return;openSecret(M);V.secretAt={until:now()+5};
    noise(2.2,{type:'lowpass',freq:180,vol:.6});tone(55,2,{vol:.2});
    toast(m.by===NET.me?'The bookcase swings open… a hidden study!':'Stone grinds on stone… something opened upstairs in the Library.');
  }else if(m.t==='candle'){
    if(!V)return;const c=M.candles[m.i];if(!c)return;c.lit=1;if(V.lighting&&V.lighting.i===m.i)V.lighting=null;buildLight(M);const r=myRole(),need=CFG.candlesNeed;
    noise(0.5,{type:'lowpass',freq:700,vol:.16});tone(196,1.2,{type:'triangle',vol:.07,at:.1});tone(147,1.6,{type:'triangle',vol:.06,at:.3});
    if(r==='hider'){buzz(35);brief(`${(c.w||1)>1?'Black candle snuffed, worth two!':'Candle snuffed!'}  ${m.n} of ${need}${m.n<need?'. Still disguised.':''}`,3.5,'#c9c2b4');}
    else{toast(`A candle went out · ${roomLabel(roomAt(c.x,c.y))}${(c.w||1)>1?' (black candle, worth two)':''}`);if(r==='seeker')hint('F');}
    V.candleAt={x:c.x,y:c.y,until:now()+4};
  }else if(m.t==='scream'){
    if(!V)return;const r=myRole();
    if(m.by===NET.me){scream(0.4,0);V.shake=now()+0.35;V.shakeK=0.4;}
    else if(PRED){ // only heard close by: fades to nothing a few rooms away, muffled through walls, barely through a floor
      const same=isUp(m.x)===isUp(PRED.x),d=dist3({x:m.x,y:m.y},PRED),flat=Math.hypot(m.x-PRED.x,m.y-PRED.y);
      const clear=same&&castRay(m.x,m.y,Math.atan2(PRED.y-m.y,PRED.x-m.x),flat)>=flat-0.3,R=same?CFG.screamR*(clear?1:0.6):2.5,v=Math.pow(Math.max(0,1-d/R),1.5);
      if(v<=0.02)return;
      scream(v,same?Math.sin(relAng(m.x,m.y,PRED,myAng))*0.8:0);buzz(Math.round(40+120*v));
      if(r==='hider'){V.shake=now()+0.4+v*0.8;V.shakeK=v;V.screamAt={x:m.x,y:m.y,until:now()+2.5};toast(v>0.55?'A scream, right on top of you!':'A scream, somewhere close…');}}
  }else if(m.t==='salted'){
    if(!V)return;const d=M.doors[m.i];V.saltAlert={x:d.x+.5,y:d.y+.5,until:now()+5};SFX.salt();V.sl=V.sl.filter(x=>x!==m.i);
    const r=myRole();if(r==='hider')toast('You stepped through salt! The seekers know which doorway.');else toast(`The hider crossed your salt line: ${roomLabel(roomAt(d.x+.5,d.y+.5))} doorway!`);
  }else if(m.t==='wob'){
    if(!V)return;V.wob[m.i]=now()+1.2;const pr=M.props[m.i],[v]=spatial(pr.x,pr.y);SFX.creak(v);
  }else if(m.t==='taunt'){
    if(!V)return;V.taunt={x:m.x,y:m.y,room:m.room,until:now()+4};const r=myRole(),me=V.ents[NET.me],[v,pn]=r==='hider'?[0.8,0]:spatial(m.x,m.y);SFX.taunt(m.k,v,pn);
    if(r==='hider')toast('You let out a taunt! The seeker heard which room you are in.');
    else toast(`Taunt heard: ${roomLabel(m.room)}${r==='seeker'&&me?floorWord(m.x,me.x):''}`);
  }else if(m.t==='hound'){
    if(!V)return;V.hound={path:m.path,room:m.room,start:now(),howled:false,pantT:0};const s0=m.path[0],[v0,p0]=spatial(s0[0],s0[1]);SFX.snarl(v0,p0);
    const r=myRole();if(r==='hider')toast('Something is loose in the house… a hound, coming for your room.');else if(r==='seeker')toast(m.by===NET.me?'The hound is on the scent. It will howl in the hider\'s room.':'The hound is on the scent…');
  }else if(m.t==='break'){
    if(!V)return;const r=myRole(),me=V.ents[NET.me];SFX.burst();V.broke=1;V.chaseAt={x:m.x,y:m.y,until:now()+CFG.chaseLock};
    if(r==='hider'){buzz([60,40,140]);V.shake=now()+0.6;V.shakeK=0.8;if(V.lighting)V.lighting=null;brief('<b style="color:#ff6a6a">You burst free!</b> Run, or turn into something straight away.',4,'#fff');}
    else{const near=PRED&&dist3({x:m.x,y:m.y},PRED)<5;if(near){buzz(70);V.shake=now()+0.5;V.shakeK=0.7;}
      const lit=(m.fl||[]).includes(NET.me);if(lit)V.flashW=now();
      brief(lit?'<b>It burst out in a blinding flash!</b> Get after them before they hide again.':m.by===NET.me?'<b>It burst out of hiding!</b> Get after them before they hide again.':`<b>${esc(V.names[m.by]||'A seeker')} flushed out the hider!</b> Get after them.`,4,'#ffd9a8');}
  }else if(m.t==='mimic'){
    if(!V)return;const r=myRole(),nm=PT[m.k]?PT[m.k].n:'thing',an=/^[aeiou]/.test(nm)?'an':'a';
    if(m.by===NET.me){if(m.on){SFX.poof();buzz(12);V.poofT=now();brief(`You're ${an} <b style="color:#c9e08a">${nm}</b>… almost. The hider can't tell. Keep still and strike when they come near.`,5);}
      else toast('You shrug off the disguise.');}
    else if(r==='seeker'&&m.on)toast(`${esc(V.names[m.by]||'Your partner')} is lying in wait as ${an} ${nm}.`);
  }else if(m.t==='drop'){
    if(!V)return;const [v,pn]=PRED?hearFar(m.x,m.y):[0.6,0];SFX.shriek(Math.max(0.25,v),pn);
    if(m.by===NET.me){V.shake=now()+0.25;V.shakeK=0.5;}
    else if(myRole()==='hider'&&PRED&&isUp(m.x)===isUp(PRED.x)&&Math.hypot(m.x-PRED.x,m.y-PRED.y)<6){V.shake=now()+0.4;V.shakeK=0.7;buzz([60,30,90]);}
  }else if(m.t==='cloak'){
    if(!V)return;const r=myRole();
    if(m.by===NET.me){SFX.cloak();brief('Cloaked. The hider can\'t see you, but your footsteps are thunderous.',4,'#b9c3ff');}
    else if(r==='seeker')toast(`${esc(V.names[m.by]||'Your partner')} vanished under the cloak.`);
  }else if(m.t==='reveal'){
    if(!V)return;V.reveal={room:m.room,until:now()+m.dur};const r=myRole();
    if(r==='seeker'){SFX.reveal();toast(`Revealed: ${roomLabel(m.room)}`);}else if(r==='hider')toast('You feel watched… the seeker knows which room you are in.');else toast(`The seeker revealed: ${roomLabel(m.room)}`);
  }else if(m.t==='toast'){toast(m.s);}
  else if(m.t==='ended'){
    if(document.pointerLockElement)document.exitPointerLock();$('overlay').classList.add('hidden');V=null;show('lobby');
    $('lobNote').textContent=`${m.who} left, so the match ended. ${NET.host?'Press Start game to play again with everyone still here.':'The host can start a new match.'}`;$('lobNote').classList.remove('hidden');}
  else if(m.t==='bye'){NET.bye=true;alertMenu('The host closed the game.');}
}
function houndPos(){
  const H2=V&&V.hound;if(!H2)return null;const t=now()-H2.start,n=H2.path.length,dist=t*CFG.houndSpeed;
  if(dist>=n-1){const e=H2.path[n-1],ht=t-(n-1)/CFG.houndSpeed;
    if(!H2.howled){H2.howled=true;const [v,pn]=hearFar(e[0],e[1]);SFX.howl(Math.max(0.35,v),pn);const r=myRole();
      if(r==='seeker'){toast(`The hound is howling: ${roomLabel(H2.room)}`);V.reveal={room:H2.room,until:now()+CFG.howl+2};}
      else if(r==='hider'&&PRED&&roomAt(PRED.x,PRED.y)===H2.room&&(buzz([80,60,80])||1))toast('The hound is howling right here. They know which room you\'re in!');
      else if(r==='hider'&&PRED)toast(`The hound is howling in the ${THEMES[M.rooms[H2.room].t].n}. Good thing you left.`);}
    if(ht>CFG.howl){V.hound=null;return null;}return {x:e[0],y:e[1],howl:true,vx:H2.vx||1,vy:H2.vy||0};}
  const k=Math.floor(dist),f=dist-k,a=H2.path[k],b=H2.path[k+1];
  if(t-H2.pantT>0.3){H2.pantT=t;const [v,pn]=spatial(a[0],a[1]);if(v>0.15)SFX.pant(v,pn);}
  if(Math.abs(a[0]-b[0])>2)return {x:b[0],y:b[1],vx:H2.vx||1,vy:H2.vy||0};
  H2.vx=b[0]-a[0];H2.vy=b[1]-a[1];
  return {x:a[0]+(b[0]-a[0])*f,y:a[1]+(b[1]-a[1])*f,vx:H2.vx,vy:H2.vy};
}
// a loud sound: carries further than footsteps, muffled through a floor
function hearFar(x,y){
  if(!PRED)return [0.5,0];if(isUp(x)!==isUp(PRED.x))return [0.3,0];
  return [Math.max(0.2,1-Math.hypot(x-PRED.x,y-PRED.y)/20),Math.sin(relAng(x,y,PRED,myAng))];
}
// cloaked seekers: invisible to the hider, but every step booms through the floorboards
function cloakSteps(){
  if(!V||V.ph!=='seek'||!PRED)return;const T=now();V.stT=V.stT||{};
  for(const id of V.seekers){const e=V.ents[id];if(!e||!(e.ck>0)||!(e.m>0))continue;if(T-(V.stT[id]||0)<0.36)continue;V.stT[id]=T;
    if(id===NET.me){SFX.stomp(0.35,0);continue;}
    const r=RP[id]||e,same=isUp(r.x)===isUp(PRED.x),d=Math.hypot(r.x-PRED.x,r.y-PRED.y),v=same?Math.max(0.15,1-d/18):0.3;
    SFX.stomp(v,same?Math.sin(relAng(r.x,r.y,PRED,myAng))*0.8:0);if(myRole()==='hider'&&same&&d<6){buzz(18);V.shake=T+0.12;V.shakeK=0.25*(1-d/6);}}
}
// a cloaked seeker is invisible to the hider and see-through to the other seeker; their torch beam goes too
const cloakedFor=(id,role)=>{const e=V.ents[id];return !!(e&&e.ck>0&&id!==NET.me&&role==='hider');};
const ghostFor=(id,role)=>{const e=V.ents[id];return !!(e&&e.ck>0&&id!==NET.me&&role==='seeker');};
function spatial(x,y){
  const role=myRole(),me=V&&V.ents[NET.me],inM=(role==='hider'||role==='seeker')&&me&&PRED;
  if(!inM)return [0.55,0];if(isUp(x)!==isUp(PRED.x))return [0.3,0];
  return [Math.max(0.1,1-Math.hypot(x-PRED.x,y-PRED.y)/12),Math.sin(relAng(x,y,PRED,myAng))];
}
function sprintTxt(e){return e.su>0?`<span style="color:#fff">Sprinting ${e.su.toFixed(1)}s</span>`:e.sc>0?`<span style="color:#8f95a5">Sprint ${Math.ceil(e.sc)}s</span>`:(TOUCH?'Sprint ready':'Sprint: Space');}
function sfxDiff(m){
  if(!AU.ctx||!V||!M)return;
  const role=myRole();
  const keys=new Set(m.n.map(n=>n[0]+','+n[1]));
  AU.heard=keys;
  for(const id in m.e){const su=m.e[id][4]||0,prev=V.ents[id];if(su>0&&prev&&!(prev.su>0))SFX.whoosh(id===NET.me?1:spatial(m.e[id][0],m.e[id][1])[0]);}
  if(V.ph==='hide'&&m.ph==='seek'){SFX.horn();if(role==='seeker')brief(isPhantomMode()?`<b style="color:#ff6a6a">Hunt!</b> Crawl walls and ceilings, ${TOUCH?'Rise and Sink':'Space and Shift'} to climb and pass through floors. You can only strike from the floor: ${TOUCH?'tap Drop':'click'} to drop down.`:`<b style="color:#ff6a6a">Hunt!</b> Aim at anything suspicious and ${TOUCH?'tap it (or Check)':'click'} to check it.`,isPhantomMode()?9:6);}
  if(m.ph==='hide'&&Math.ceil(m.tl)!==Math.ceil(V.tl)&&Math.ceil(m.tl)<=3&&Math.ceil(m.tl)>0)SFX.beep();
}
// a low drone that swells as the seeker gets close (hider only)
function droneTo(v){
  if(!AU.ctx)return;const c=AU.ctx;
  if(!AU.drone){const g=c.createGain();g.gain.value=0;const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=240;lp.connect(g);g.connect(AU.sfx);
    for(const [f,dt] of [[41,0],[41.6,0],[61.7,0]]){const o=c.createOscillator();o.type='sawtooth';o.frequency.value=f;o.connect(lp);o.start();}
    AU.drone=g;AU.droneLp=lp;}
  AU.drone.gain.setTargetAtTime(v*v*0.22,c.currentTime,0.25);AU.droneLp.frequency.setTargetAtTime(160+v*500,c.currentTime,0.3);
}
function audioFrame(){
  if(!AU.ctx||screen!=='game'||!V)return;
  const t=AU.ctx.currentTime,role=myRole(),me=V.ents[NET.me];
  if(t>AU.nextNote){AU.nextNote=t+1.6+Math.random()*2.6;const sc=[220,261.6,293.7,329.6,392,440,523.3];tone(sc[Math.random()*sc.length|0],2.2,{vol:.05,att:.4,dest:AU.mel});}
  if(V.ph!=='seek'||!me||!PRED||role!=='hider'){if(AU.drone)droneTo(0);if(V.ph!=='seek'||!me||!PRED)return;}
  if(role==='hider'&&V.ents[V.seekerId]){
    const sk=V.ents[V.seekerId],d=dist3(sk,PRED);
    if(d<8&&t>AU.nextBeat){AU.nextBeat=t+0.35+(d/8)*1.0;SFX.beat(Math.min(1,1.15-d/8));}
    droneTo(Math.max(0,1-d/11));
  }
  if((role==='hider'||role==='seeker')&&moving&&t>AU.nextStep){AU.nextStep=t+(me.su>0?0.2:0.32);SFX.step(0.18);}
}
const fmt=s=>`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`;
function scoreList(scores,gain,names){
  names=names||V.names;
  return '<ul class="scores">'+Object.keys(scores).sort((a,b)=>scores[b]-scores[a]).map(id=>{
    const role=V&&V.roles[id];
    return `<li><span>${esc(names[id])}${id===NET.me?' (you)':''}${role?` <span class="small" style="color:${ROLE[role].c}">${ROLE[role].n}</span>`:''}</span><span><span class="pts">${scores[id]}</span>${gain[id]?`<span class="gain">+${gain[id]}</span>`:''}</span></li>`;}).join('')+'</ul>';
}
function overlay(html){$('ovCard').innerHTML=html;$('overlay').classList.remove('hidden');}
function bindHost(c,code,local){
  NET.hostConn=c;NET.code=code;NET.local=local;NET.lastHost=now();
  c.onData(handleMsg);c.onClose(()=>{if(NET.hostConn===c)connLost('connection closed');});
  c.send({t:'hello',name:NET.myName||'Player',tok:TOK});
}
let RC=null;
function connLost(why){
  if(NET.host||RC||!NET.code)return;
  if(screen==='menu'){NET.hostConn=null;return;}
  if(NET.bye){alertMenu('The host closed the game.');return;}
  NET.hostConn=null;try{NET.peer&&NET.peer.destroy();}catch(e){}try{NET.room&&NET.room.leave();}catch(e){}
  RC={start:now(),why};$('recon').classList.remove('hidden');$('recon').textContent=`Connection lost (${why}). Reconnecting…`;
  for(const k in K)K[k]=0;
  const attempt=()=>{
    if(!RC)return;
    if(now()-RC.start>45){RC=null;$('recon').classList.add('hidden');alertMenu(`Lost connection to the host (${why}) and couldn't get back in. Check your signal, then join again with the same code to get your spot back.`);return;}
    clientOpen(NET.code,NET.local,c=>{RC=null;$('recon').classList.add('hidden');bindHost(c,NET.code,NET.local);toast('Reconnected!');},()=>setTimeout(attempt,1000));
  };
  attempt();
}
function alertMenu(why){show('menu');hideLoad();$('menuErr').textContent=why;NET.hostConn=null;$('recon').classList.add('hidden');$('btnJoin').disabled=false;if(NET.code)$('code').value=NET.code;}

/* ---------- menu, lobby, settings ---------- */
try{$('name').value=localStorage.getItem('shutters-name')||'';}catch(e){}
$('local').checked=false;
const myName=()=>{const n=$('name').value.trim().slice(0,12)||'Player';try{localStorage.setItem('shutters-name',n);}catch(e){}return n;};
{const j=(URLP.get('join')||'').toUpperCase();if(/^[A-Z]{4}$/.test(j)){$('code').value=j;$('menuErr').innerHTML=`<span style="color:var(--dim)">You've been invited to game <b>${j}</b>. Enter your name and tap Join.</span>`;}}
$('btnCreate').onclick=()=>{
  $('menuErr').textContent='';const name=myName(),local=$('local').checked,code=randCode();NET.solo=false;
  $('btnCreate').disabled=true;showLoad('Opening the house…','Setting up your game. This takes a few seconds.');
  hostOpen(code,local,()=>{NET.host=true;NET.me='host';NET.code=code;NET.local=local;H.players=[{id:'host',name}];sendLobby();netUpd();},
    e=>{$('btnCreate').disabled=false;hideLoad();$('menuErr').textContent=e;});
};
$('btnJoin').onclick=()=>{
  $('menuErr').textContent='';const code=$('code').value.trim().toUpperCase();
  if(!/^[A-Z]{4}$/.test(code)){$('menuErr').textContent='Enter the 4-letter code from the host\'s screen.';return;}
  const name=myName(),local=$('local').checked;showLoad(`Knocking on game ${code}…`,'Looking for the host. This can take up to 20 seconds.');
  $('btnJoin').disabled=true;NET.myName=name;NET.solo=false;
  clientOpen(code,local,c=>{$('btnJoin').disabled=false;bindHost(c,code,local);
    joinTimer=setTimeout(()=>{if(screen==='menu')hideLoad(),$('menuErr').textContent=local?'No game with that code in another window. Is Practice mode ticked there too?':'Reached the host, but their game didn\'t answer. Ask them to check they\'re still in the lobby, then tap Join again.';},4000);
  },e=>{$('btnJoin').disabled=false;hideLoad();$('menuErr').textContent=e;});
};
$('btnAddBot').onclick=()=>addBot();
$('optPublic').onchange=()=>pubSet($('optPublic').checked);
// solo: a practice game on this device with two bots
$('btnSolo').onclick=()=>{
  $('menuErr').textContent='';const name=myName(),code=randCode();
  hostOpen(code,true,()=>{NET.host=true;NET.me='host';NET.code=code;NET.local=true;NET.solo=true;H.players=[{id:'host',name}];addBot();addBot();},e=>{$('menuErr').textContent=e;});
};
// public games list
let FIND=null;const FOUND=new Map();
function drawFound(){
  const open=[...FOUND.values()].filter(a=>a.open&&now()-a.at<60);
  $('findList').innerHTML=open.map(a=>`<li><div><b>${esc(a.host)}'s game</b><br><span>${a.n}/3 players · code ${esc(a.code)}</span></div><button data-code="${esc(a.code)}">Join</button></li>`).join('');
  for(const b of $('findList').querySelectorAll('button'))b.onclick=()=>{closeFind();$('code').value=b.dataset.code;$('btnJoin').click();};
  $('findStatus').textContent=open.length?'Tap Join on a game. Games appear here when their host ticks "List publicly".':(now()-FIND.start<8?'Looking for open games…':'No public games right now. Create one and tick "List publicly" in the lobby, or play solo vs bots.');
}
function openFind(){
  closeFind();$('findModal').classList.remove('hidden');FOUND.clear();
  FIND={start:now(),room:null,iv:setInterval(drawFound,1000)};
  try{FIND.room=pubBrowse((ad,pid)=>{if(!ad)FOUND.delete(pid);else if(/^[A-Z]{4}$/.test(String(ad.code)))FOUND.set(pid,Object.assign({},ad,{at:now()}));drawFound();});}catch(e){console.warn(e);}
  if(!FIND.room)$('findStatus').textContent='Couldn\'t reach the relays. Check your internet connection.';else drawFound();
}
function closeFind(){if(FIND){clearInterval(FIND.iv);try{FIND.room&&FIND.room.leave();}catch(e){}FIND=null;}$('findModal').classList.add('hidden');}
$('btnFind').onclick=openFind;$('btnFindAgain').onclick=openFind;$('btnFindClose').onclick=closeFind;
// how to play: shown once on the first visit, and from the menu
const HOW=[
  ['🕯️','The hider snuffs candles','One player hides. To win they must snuff out 4 of the 5 candles burning around the house before time runs out. Hold E (or hold Become) on a candle for 5 seconds. You stay disguised while you light it, but the match strike can be heard, and it flashes on the seekers\' map.'],
  ['🪑','…disguised as furniture','Between candles the hider turns into any object in the house: look at it and press E. Standing still as a vase in a room full of vases is the whole trick. Q (or Random on a phone) turns you into something random wherever you stand, sometimes something odd like a coffin or a harp: a few real ones turn up in odd rooms every round, so a coffin in the kitchen might be furniture, or might be you.'],
  ['👁','The seekers hunt in the dark','Everyone else hunts. Check suspicious objects (click, or tap them on a phone); a wrong guess makes you wait a moment before checking again. Send the hound to the hider\'s room (F), become an object and lie in wait (Q): the hider can\'t tell a mimic from the real thing. The first catch turns into a chase: the hider bursts free in a blinding flash and can hide again straight away, so keep your eyes on them. Catch the hider or guard the candles until the clock runs out.'],
  ['🕷','Phantom mode','Everything is the same for the hider, but the seekers are Phantoms. A Phantom crawls along floors, walls and ceilings, drifts through the air as a vast shadow, and passes through walls, and through floors and ceilings by pushing on for a moment. Inside a wall it can\'t see; listen for the scraping. It can only check or catch from the floor, so it has to drop down first, with a shriek.']];
{const i=HOW.findIndex(h=>h[1]==='Phantom mode');if(i>=0)HOW.splice(i,1);} // Phantom mode is paused for now
let howI=0;
// the full guide: what each side is trying to do, step by step, and every control on both devices
function guideRules(){
  const R=(k,c,ph)=>`<tr><td>${k}</td><td><kbd>${c}</kbd></td><td><span class="tb">${ph}</span></td></tr>`;
  return `<h2 class="gtitle">How to play</h2>
  <p class="glead">One player is the <b class="gh">Hider</b>. Everyone else is a <b class="gs">Seeker</b>. Roles swap every round.</p>
  <div class="gcols">
   <div class="gcol hider"><h3>🕯️ Hider</h3><ol>
    <li><b>Hide.</b> Look at any object and press <kbd>E</kbd> to turn into it. <kbd>Q</kbd> turns you into something random.</li>
    <li><b>Snuff the candles.</b> 5 candles are burning around the house. Hold <kbd>E</kbd> on one for 5 seconds to blow it out; do 4 to win. You stay disguised, but your breath on the flame flashes on the seekers' map, and that room goes dark.</li>
    <li><b>Don't get caught twice.</b> The first catch makes you burst free in a blinding flash. Run, or turn into something straight away.</li></ol>
    <p class="gwin">You win if you snuff out 4 candles.</p></div>
   <div class="gcol seeker"><h3>👁 Seeker</h3><ol>
    <li><b>Eyes shut.</b> While the hider hides, study the map. The burning candles are marked.</li>
    <li><b>Hunt.</b> Aim at anything out of place and click (or tap it on a phone) to check it. A wrong guess locks you out for a few seconds.</li>
    <li><b>Use your tricks.</b> <kbd>F</kbd> sends the hound to the hider's room. <kbd>Q</kbd> turns you into an object to wait in ambush. The hider can't tell.</li>
    <li><b>Catch them twice.</b> The first catch only breaks their disguise. Tag them again before they hide.</li></ol>
    <p class="gwin">You win if you catch them, or if time runs out first.</p></div>
  </div>
  <p class="glead" style="margin-top:12px">✠ <b>The Rite</b> (a goal the host can pick instead of candles): three relics, a bone, a bell and a book, sit on stone plinths. The hider carries them one at a time to the altar and presses <kbd>E</kbd> there. You can't disguise while holding one (<kbd>Q</kbd> puts it down). A torn note somewhere gives the order: lay one out of order and the bell rings through the house and it goes back to its plinth. Once all three are laid, a way out opens far away; reach it within 60 seconds to win. Seekers see the plinths, so an empty one tells them what's on the move, and they can put back a relic left lying about.</p>
  <p class="glead">☺ <b>The Faces</b> (another goal the host can pick): three walls of nine painted faces, in three rooms. Pressing a face flips it, and the faces directly above, below and beside it. Get every face smiling on two of the walls and they all start laughing: a way out opens far away, and you have 60 seconds to reach it. Walls keep your progress. Seekers can press faces too, to undo your work, and the faces' eyes follow any seeker who comes close. Hard mode gives each face three moods: smile, blank, frown.</p>
  <p class="glead">👹 <b>The Thing</b> (the host can switch it on): a tall, thin monster walks the house and goes for any noise: footsteps, sprinting, the altar bell, and your voice on the mic. If it reaches the hider, they scream and the seekers learn the room. If it reaches a seeker, they're knocked down for a few seconds. Keep still and quiet when you hear it coming.</p>
  <p class="glead">🎙 <b>Voice chat:</b> seekers always hear each other. The hider and the seekers only hear each other when they are close, so talking gives you away, and staying quiet can win you the round.</p>`;
}
function guideControls(){
  const R=(k,c,ph)=>`<tr><td>${k}</td><td><kbd>${c}</kbd></td><td><span class="tb">${ph}</span></td></tr>`;
  return `<h2 class="gtitle">Controls</h2>
  <table class="gkeys"><tr><th></th><th>Computer</th><th>Phone</th></tr>
   ${R('Move','W A S D','left thumb')}${R('Look around','mouse (click the game first)','drag right thumb')}
   ${R('Become an object / snuff a candle (hider)','E','Become / Snuff')}${R('Random object (hider)','Q','Random')}
   ${R('Check an object (seeker)','click or E','Check, or tap the object')}${R('Hound (seeker)','F','Hound')}${R('Mimic an object (seeker)','Q','Mimic')}
   ${R('Sprint','Space','Sprint')}</table>
  <p class="gtip">During a game, the line under the timer tells you what to aim for, and the bar along the bottom shows every control and whether it's ready. Press <kbd>H</kbd> (or tap <b>Help</b>) to see this guide again.</p>`;
}
function guideHTML(){return guideRules()+guideControls().replace('<h2 class="gtitle">Controls</h2>','');}
function showHow(part){$('howBody').innerHTML=part==='rules'?guideRules():part==='controls'?guideControls():guideHTML();$('howStep').classList.add('hidden');$('btnHowBack').classList.add('hidden');$('btnHowNext').textContent='Got it';$('howModal').classList.remove('hidden');}

function showHowOld(i){howI=i;const [ic,h,p]=HOW[i];$('howBody').innerHTML=`<div class="big">${ic}</div><h3>${h}</h3><p>${p}</p>`;$('howStep').textContent=`${i+1} / ${HOW.length}`;
  $('btnHowBack').style.visibility=i?'visible':'hidden';$('btnHowNext').textContent=i<HOW.length-1?'Next':'Let\'s play';$('howModal').classList.remove('hidden');}
$('btnHowNext').onclick=()=>{$('howModal').classList.add('hidden');try{localStorage.setItem('hm-howto','1');}catch(e){}};
$('earHow').onclick=()=>showHow('rules');$('earCtl').onclick=()=>showHow('controls');

$('code').addEventListener('keydown',e=>{if(e.key==='Enter')$('btnJoin').click();});
$('btnInvite').onclick=()=>{const t=$('inviteLink').dataset.full||$('inviteLink').textContent;
  const done=()=>{$('btnInvite').textContent='Copied!';setTimeout(()=>$('btnInvite').textContent='Copy invite link',1600);};
  try{navigator.clipboard.writeText(t).then(done,()=>{const r=document.createRange();r.selectNodeContents($('inviteLink'));getSelection().removeAllRanges();getSelection().addRange(r);});}catch(e){}};
for(const [id,key] of [['optSeek','seek'],['optHide','hide'],['optBat','battery']]){$(id).value=String(HOSTSET[key]);$(id).onchange=()=>{HOSTSET[key]=+$(id).value;};}
// which house: picked on the main menu (for games you host) and changeable in the lobby
function setMap(k){if(!MAPS[k])return;HOSTSET.map=k;try{localStorage.setItem('hm-map',k);}catch(e){}document.querySelectorAll('.hp').forEach(b=>{b.classList.toggle('on',b.dataset.map===k);b.setAttribute('aria-pressed',b.dataset.map===k);});$('optMap').value=k;if(NET.host&&screen==='lobby')sendLobby();}
document.querySelectorAll('.hp').forEach(b=>b.onclick=()=>setMap(b.dataset.map));$('optMap').onchange=()=>setMap($('optMap').value);setMap(HOSTSET.map);
$('optObj').value=HOSTSET.obj;$('optObj').onchange=()=>{HOSTSET.obj=$('optObj').value;try{localStorage.setItem('hm-obj',HOSTSET.obj);}catch(e){}if(NET.host&&screen==='lobby')sendLobby();};
$('optTod').value=HOSTSET.tod;$('optTod').onchange=()=>{HOSTSET.tod=$('optTod').value;try{localStorage.setItem('hm-tod',HOSTSET.tod);}catch(e){}if(NET.host&&screen==='lobby')sendLobby();};
$('optThing').value=String(HOSTSET.thing);$('optThing').onchange=()=>{HOSTSET.thing=+$('optThing').value;try{localStorage.setItem('hm-thing',String(HOSTSET.thing));}catch(e){}if(NET.host&&screen==='lobby')sendLobby();};
$('optMode').value=HOSTSET.mode;$('optMode').onchange=()=>{HOSTSET.mode=$('optMode').value;try{localStorage.setItem('hm-mode',HOSTSET.mode);}catch(e){}sendLobby();};
$('optBots').value=HOSTSET.bots;$('optBots').onchange=()=>{HOSTSET.bots=$('optBots').value;try{localStorage.setItem('hm-bots',HOSTSET.bots);}catch(e){}};
if(FAST)Object.assign(HOSTSET,{seek:CFG.seek,hide:CFG.hide});
let quitArm=0,quitT=0;
function doQuit(){if(NET.host){H.game=null;sendLobby();hostBroadcast({t:'toast',s:'The host ended the game.'});}else location.reload();}
function armQuit(){
  if(performance.now()-quitArm<3000){clearTimeout(quitT);$('btnQuit').textContent='Quit';$('btnQuit').classList.remove('armed');quitArm=0;doQuit();return;}
  quitArm=performance.now();$('btnQuit').textContent=NET.host?'Click again: end game for all':'Click again to quit';$('btnQuit').classList.add('armed');
  clearTimeout(quitT);quitT=setTimeout(()=>{$('btnQuit').textContent='Quit';$('btnQuit').classList.remove('armed');},3000);
}
$('btnQuit').onclick=armQuit;
function setMute(m){AU.muted=m;try{localStorage.setItem('shutters-muted',m?'1':'0');}catch(e){}if(AU.master)AU.master.gain.value=m?0:0.9;toast(m?'Sound off (M to turn on)':'Sound on');}
function openSettings(){if(document.pointerLockElement)document.exitPointerLock();
  $('setGfx').value=SET.gfx||'3d';if(!r3Supported())$('setGfx').disabled=true;$('setSens').value=SET.sens;$('setInv').checked=!!SET.invert;$('setMusic').value=SET.music;$('setSfx').value=SET.sfx;$('setCtl').value=SET.ctl||'std';$('setModal').classList.remove('hidden');}
$('btnSet').onclick=openSettings;$('btnMic').onclick=()=>voiceMute(!VOICE.muted);$('btnVoice').onclick=()=>{if(VOICE.on)voiceMute(!VOICE.muted);else{try{localStorage.setItem('hm-voice','1');}catch(e){}voiceStart();}};$('btnHelp').onclick=()=>{if(document.pointerLockElement)document.exitPointerLock();showHow();};$('btnMenuSet').onclick=openSettings;
$('btnSetClose').onclick=()=>{$('setModal').classList.add('hidden');if(document.activeElement)document.activeElement.blur();};
$('setCtl').onchange=()=>{SET.ctl=$('setCtl').value;saveSet();$('setCtl').blur(); // keep the movement keys away from this dropdown
toast(SET.ctl==='tormey'?'Tormey Special: mouse only. Hold right click to walk, double right click to run, mouse steers, left click does everything E did.':'Standard controls.');};
// relay settings
$('turnUrls').value=TURN.urls||'';$('turnUser').value=TURN.user||'';$('turnPass').value=TURN.pass||'';
for(const [id,k] of [['turnUrls','urls'],['turnUser','user'],['turnPass','pass']])$(id).oninput=()=>{TURN[k]=$(id).value.trim();try{localStorage.setItem('shutters-turn',JSON.stringify(TURN));}catch(e){}};
// connection check
function openNetCheck(){
  $('setModal').classList.add('hidden');$('netModal').classList.remove('hidden');
  const st={},L={a:'Matchmaking route A',b:'Matchmaking route B',d:'Direct connections',r:'Relay'};
  st.upd=()=>{
    const w=v=>v==='ok'?'<b class="ok">✓ works</b>':v==='fail'?'<b class="fail">✗ blocked</b>':v==='none'?'<b class="none">not set up</b>':'<b class="none">checking…</b>';
    $('netRows').innerHTML=['a','b','d','r'].map(k=>`<div class="netrow"><span>${L[k]}</span>${w(st[k])}</div>`).join('');
    const done=['a','b','d','r'].every(k=>st[k]&&st[k]!=='…');if(!done){$('netVerdict').textContent='';return;}
    const mm=st.a==='ok'||st.b==='ok',ok=mm&&(st.d==='ok'||st.r==='ok');
    $('netVerdict').innerHTML=!mm?'<span style="color:var(--seeker)">This network can\'t reach the matchmaking servers.</span> Switch to mobile data or another Wi-Fi.'
      :st.r==='ok'?'<span style="color:var(--hider)">Good to go.</span> The relay works, so this device should connect from almost any network.'
      :st.d==='ok'?'<span style="color:var(--hider)">Should work.</span> If a friend on another network still can\'t join, set up the relay in Settings.'
      :st.r==='fail'&&st.d==='fail'?'<span style="color:var(--seeker)">This network blocks both direct connections and the relay.</span> Switch to mobile data or another Wi-Fi.'
      :'<span style="color:var(--seeker)">This network blocks direct connections.</span> Switch to mobile data, or set up the relay in Settings.';
  };
  netCheck(st);
}
$('btnNetCheck').onclick=openNetCheck;$('btnNetCheck2').onclick=openNetCheck;$('btnNetAgain').onclick=openNetCheck;
$('btnNetClose').onclick=()=>$('netModal').classList.add('hidden');
$('setClip').checked=!!SET.clip;$('setClip').onchange=()=>{SET.clip=$('setClip').checked;saveSet();if(SET.clip)clipStart();else clipStop();};
$('btnClip').onclick=()=>clipSave();
$('setGfx').onchange=()=>{SET.gfx=$('setGfx').value;saveSet();};
$('setFov').value=SET.fov||(TOUCH?'wide':'normal');$('setFov').onchange=()=>{SET.fov=$('setFov').value;saveSet();};
$('setBuzz').checked=SET.buzz!==false;$('setBuzz').onchange=()=>{SET.buzz=$('setBuzz').checked;saveSet();buzz(20);};
if(!navigator.vibrate)$('rowBuzz').style.display='none';
$('setSens').oninput=()=>{SET.sens=+$('setSens').value;saveSet();};
$('setInv').onchange=()=>{SET.invert=$('setInv').checked;saveSet();};
$('setMusic').oninput=()=>{SET.music=+$('setMusic').value;saveSet();musicFor(screen);};
$('setSfx').oninput=()=>{SET.sfx=+$('setSfx').value;saveSet();if(AU.sfx)AU.sfx.gain.value=SET.sfx;SFX.click();};
$('btnStart').onclick=()=>{if(NET.host&&H.players.length>=2)startGame();};
$('btnLeave').onclick=()=>{if(NET.host)for(const c of NET.conns.values())c.send({t:'bye'});location.reload();};
addEventListener('beforeunload',()=>{if(NET.host)for(const c of NET.conns.values())c.send({t:'bye'});});
let rcT=0;
// short instructions in a strip near the top: never covers the centre, never holds up the countdown
let briefT=null;
function brief(html,secs=6,col){const el=$('toast');secs=Math.min(secs,5);el._keep=now()+secs*0.6;clearTimeout(toastT);clearTimeout(briefT);el.innerHTML=html;el.style.color=col||'';el.classList.add('on','big');briefT=setTimeout(()=>el.classList.remove('on','big'),secs*1000);}
// abilities are introduced one at a time, when they become useful (remembered on this device)
const INTRO=new Set((()=>{try{return JSON.parse(localStorage.getItem('hm-intro')||'["T"]');}catch(e){return ['T'];}})());
const HINTS={G:()=>`${TOUCH?'Tap Salt':'Press G'} to pour salt across this doorway. You'll know if the hider crosses it.`,
  F:()=>`${TOUCH?'Tap Hound':'Press F'} to release the hound. It runs to the hider's room and howls there.`,
  Q:()=>CFG.seekPower==='mimic'?`${TOUCH?'Tap Mimic':'Press Q'} to become the object you're looking at and lie in wait. Keep still: moving breaks it. The hider can't tell you from the real thing; only your partner sees you rotten.`:`${TOUCH?'Tap Cloak':'Press Q'} to turn invisible for ${CFG.cloakDur} seconds. The hider will hear your footsteps, though.`,
  R:()=>`${TOUCH?'Tap Scream':'Press R'} to scream. A hider close by will hear it and panic.`,
  B:()=>`Torch battery low. ${TOUCH?'Tap Torch':'Press T'} to switch it off when you don't need it.`};
function hint(k){return; // abilities are always shown in the control bar now, so no pop-up introductions
  if(myRole()!=='seeker'||INTRO.has(k)||V.ph!=='seek')return;INTRO.add(k);try{localStorage.setItem('hm-intro',JSON.stringify([...INTRO]));}catch(e){}brief(HINTS[k](),7,'#ffd9a8');}
function showRoleCard(){
  const r=myRole();if(!ROLE[r])return;
  if(r==='hider'){if(!V.hold)brief(`You're the <b style="color:#5ee6a8">hider</b>. Turn into furniture: look at an object and ${TOUCH?'tap Become':'press E'}.`,6)}
  else if(isPhantomMode())brief(`You're the <b style="color:#ff6a6a">Phantom</b>. Eyes shut: plan your route. Glowing rings are candles.`,7);
  else brief(`You're a <b style="color:#ff6a6a">seeker</b>. Eyes shut: plan your route. Glowing rings are candles.`,7);
  return;
  const R0=ROLE[r];
  $('roleCard').innerHTML=`<div class="small">Round ${V.round+1} of ${V.rounds}</div><h2 style="color:${R0.c}">You are the ${R0.n}</h2><ul>${R0.card.map(l=>`<li>${esc(TOUCH?l.replace(/press E \(or tap Become\)/,'tap Become').replace(/click \(or tap Check\)/,'tap Check').replace(/Q: /,'Hound: ').replace(/F: /,'Reveal: ').replace(/Right-click \(or Ping\)/,'Tap Ping, then the map,'):l)}</li>`).join('')}</ul><div class="small">${TOUCH?'Tap':'Click'} to close</div>`;
  $('roleCard').classList.remove('hidden');clearTimeout(rcT);rcT=setTimeout(()=>$('roleCard').classList.add('hidden'),8000);
}
$('tutSkip').onclick=()=>{act({a:'skipTut'});$('tutBox').classList.add('hidden');};

/* heartbeat + host simulation */
let beat=0;
ticker(()=>{
  hostTick();
  if(++beat%30)return;
  const t=now();
  if(NET.host){
    if(!H.game||H.game.phase==='final')for(const c of NET.conns.values())c.send({t:'hb'});
    for(const id of [...NET.conns.keys()])if(t-(NET.seen[id]||t)>12)playerGone(id,'no signal');
  }else if(NET.hostConn){
    NET.hostConn.send({t:'hb'});
    if(screen!=='menu'&&t-NET.lastHost>10)connLost('no signal from the host');
  }
},30);

/* ---------- input ---------- */
const K={u:0,d:0,l:0,r:0,sn:0,tl:0,tr:0,ri:0,si:0,rf:0};let PRED=null,SEEN=null,bobT=0,moving=false,pitch=0,TPU=0;
const clampPitch=()=>{pitch=Math.max(-0.42,Math.min(0.42,pitch));};let mx=0,my=0,myAng=0,lastSent='',lastSentT=0,hoverDoor=-1;
const KEYMAP={KeyW:'u',ArrowUp:'u',KeyS:'d',ArrowDown:'d',KeyA:'l',ArrowLeft:'tl',KeyD:'r',ArrowRight:'tr'};
function act(a){if(NET.host)hostAction(NET.me,a);else if(NET.hostConn)NET.hostConn.send(Object.assign({t:'act'},a));}
function doBecome(){
  if(!V||(V.ph!=='hide'&&V.ph!=='seek'))return;
  if(riteUse()||facesUse())return;
  if(AIM&&AIM.kind==='c'){startLight(AIM.i);return;}
  if(AIM&&AIM.kind==='z'){pressBust(AIM.i);return;}
  if(AIM&&AIM.kind==='n'){toast(AIM.name);return;}
  if(darkStill())return;
  if(isStatue()){toast('No disguises here. Keep your eyes on the statue.');return;}
  if(AIM&&AIM.kind==='m'){V.flashT=now();V.poofT=now();SFX.poof();buzz(12);act({a:'become',k:AIM.k});return;}
  if(!AIM||AIM.kind!=='p'){toast(TOUCH?'Look at an object up close, then tap Become':'Look at an object up close, then press E');return;}
  V.flashT=now();V.poofT=now();SFX.poof();buzz(12);
  act({a:'become',i:AIM.i});
}
// lighting a candle: hold E (or hold Become) while aiming at it
function startLight(i){
  const c=M.candles[i];if(!c||c.lit)return;
  if(V.ph!=='seek'){toast('Candles can be lit once the hunt starts.');return;}
  if(V.lighting)return;V.lighting={i,t0:now(),x:c.x,y:c.y};act({a:'light',i});noise(0.9,{type:'bandpass',freq:1400,vol:.22});
}
function stopLight(){if(V&&V.lighting){V.lighting=null;act({a:'unlight'});}}
// the puzzle busts: press them in the order the torn note shows
function pressBust(i){if(!M.puzzle||M.puzzle.open)return;if(V.ph!=='seek'&&!(V.ph==='hide'&&myRole()==='hider'))return;act({a:'pz',i});}
const SYMN=['moon','sun','star'];
const noteText=()=>isRite()&&M.rite?riteNoteText():M.puzzle?`A torn note: "Wake them in order: ${M.puzzle.order.map(b=>SYMN[M.puzzle.sym[b]]).join(', then ')}."`:'';
function doDrop(){
  const st=phState(PRED.x,PRED.y,PRED.pz,PRED.phase);
  if(st==='in'){toast('You can\'t strike from inside the walls. Come out first.');return;}
  if(st==='floor')return;
  PRED.pz=phFloor(PRED.x,PRED.y);PRED.phase=null;act({a:'drop'});
}
function doCheck(){
  if(V&&isPhantomMode()&&myRole()==='seeker'&&PRED&&phState(PRED.x,PRED.y,PRED.pz,PRED.phase)!=='floor'){if(V.ph==='seek')doDrop();return;}
  if(!V)return;if(V.ph!=='seek'){toast('Wait until the hunt starts.');return;}
  if(!AIM){toast('Get close and aim at something to check it.');return;}
  if(riteCheck()||facesUse())return;
  if(AIM.kind==='z'){pressBust(AIM.i);return;}
  if(AIM.kind==='n'){toast(AIM.name);return;}
  if(AIM.kind==='c')return;
  if(V.chk>0){toast(`You can check again in ${Math.ceil(V.chk)}s.`);return;}
  if(now()-(V.flashT||0)<0.35)return; // one press at a time
  V.flashT=now();SFX.click();buzz(12);
  act({a:'check',k:AIM.kind,i:AIM.i==null?-1:AIM.i});
}
function doSprint(){
  const rl=myRole(),me=V&&V.ents[NET.me];if(!me||(V.ph!=='hide'&&V.ph!=='seek'))return;
  if(rl==='seeker'&&V.ph==='hide')return;
  if(me.sc>0&&me.su<=0){toast(`Sprint recharging: ${Math.ceil(me.sc)}s`);return;}
  if(me.su<=0&&me.sc<=0)NET.runUntil=now()+CFG.sprint[rl];
  act({a:'sprint'});
}
function doHound(){if(V.ph!=='seek')toast('The hound waits until the hunt starts.');else if(V.hc>0)toast(`Hound resting: ${Math.ceil(V.hc)}s`);else act({a:'hound'});}
addEventListener('keyup',e=>{if(e.code==='KeyE')stopLight();});
function doTorch(){if(!isDark())return;if(!V.to&&V.bt<CFG.battery*LOUT.minOn)toast(V.bt<=0?'Battery dead. It recharges while the light is off.':'Still charging…');else{SFX.click&&SFX.click();act({a:'torch'});}}
function doScream(){
  const me=V&&V.ents[NET.me];if(!me)return;
  if(V.ph!=='seek'){toast('Save your scream for the hunt.');return;}
  if(me.scr>0){toast(`Your throat needs ${Math.ceil(me.scr)}s`);return;}
  act({a:'scream'});
}
function doSalt(){
  if(V.ph!=='seek'){toast('Salt works once the hunt starts.');return;}
  if(V.sl.length>=CFG.saltMax){toast(`Only ${CFG.saltMax} salt lines at once. One disappears when the hider crosses it.`);return;}
  if(V.yc>0){toast(`Salt ready in ${Math.ceil(V.yc)}s`);return;}
  const me=PRED;if(!me||!M.doors.some((d,i)=>isUp(d.x)===isUp(me.x)&&Math.hypot(d.x+.5-me.x,d.y+.5-me.y)<1.7&&!V.sl.includes(i))){toast('Stand in a doorway to pour salt across it.');return;}
  act({a:'salt'});toast('Salt poured across the doorway.');
}
function doReveal(){doHound();}
// hider: become a curiosity wherever you stand (each press, the next one)
function doCurio(){
  if(!V||(V.ph!=='hide'&&V.ph!=='seek'))return;
  // anything at all, the odd stuff included; never the same thing twice in a row
  if(isRite()&&V.rc>=0){act({a:'drop'});return;} // Q puts the relic down
  const me=V.ents[NET.me],FIELD=['haybale','scarecrow','rock','stump','crow','churn','cart','fencepost','wheelbarrow','sheaf'],all=(isOutdoor()?FIELD:Object.keys(PT).filter(k=>!FIELD.includes(k))).filter(k=>!(me&&me.p===k));
  if(darkStill())return;
  if(isStatue()){toast('No disguises here. Keep your eyes on the statue.');return;}
  if(V.lighting)stopLight();V.poofT=now();SFX.poof();buzz(12);act({a:'become',k:rndOf(all)});
}
function doMimic(){
  const me=V&&V.ents[NET.me];if(!me)return;
  if(V.ph!=='seek'){toast('You can mimic once the hunt starts.');return;}
  if(me.p){act({a:'unmimic'});return;}
  if(me.ckc>0){toast(`Mimic ready in ${Math.ceil(me.ckc)}s`);return;}
  if(AIM&&AIM.kind==='p'){act({a:'mimic',i:AIM.i});return;}
  // nothing in your sights: become something that belongs in this room
  const ri=roomAt(PRED.x,PRED.y),pool=ri>=0?THEMES[M.rooms[ri].t].props:Object.keys(PT).filter(k=>!PT[k].cur);act({a:'mimic',k:rndOf(pool)});
}
// how a mimicking seeker looks: exactly the real thing to the hider, rotten and twitching to its partner
function mimicLook(id,e,r,role,T){
  // the hider gets no tell at all: it looks exactly like the real thing. Only the other seeker sees the rot
  const near=role==='seeker';
  const tw=near&&Math.sin(T*1.7+r.x*3)>0.95?Math.sin(T*55)*0.025:0;
  return {tex:near?(rotTex(e.p)||TX.prop[e.p]):TX.prop[e.p],dx:tw,aim:role==='hider'?{kind:'m',k:e.p,name:PT[e.p].n}:null};
}
function doCloak(){
  const me=V&&V.ents[NET.me];if(!me)return;
  if(V.ph!=='seek'){toast('The cloak works once the hunt starts.');return;}
  if(me.ck>0)return;if(me.ckc>0){toast(`Cloak ready in ${Math.ceil(me.ckc)}s`);return;}
  act({a:'cloak'});
}
function onKey(e){
  if(screen!=='game')return;
  if(e.code==='Escape'){armQuit();return;}
  if(e.code==='KeyM'&&!e.repeat){setMute(!AU.muted);return;}
  if(e.code==='KeyV'&&!e.repeat&&VOICE.on){voiceMute(!VOICE.muted);return;}
  if(KEYMAP[e.code]){K[KEYMAP[e.code]]=1;e.preventDefault();}
  if(e.repeat)return;
  const r=myRole();
  if(e.code==='KeyE'){if(r==='hider')doBecome();else if(r==='seeker')doCheck();}
  if(e.code==='KeyF'&&r==='seeker')doHound();
  if(e.code==='KeyT'&&r==='seeker')doTorch();
  if(e.code==='KeyH'){showHow();return;}
  if(e.code==='KeyQ'){if(r==='seeker')(CFG.seekPower==='mimic'?doMimic:doCloak)();else if(r==='hider')doCurio();}
  if(e.code==='KeyC')clipSave();
  if(e.code==='Space'){e.preventDefault();if(isPhantomMode()&&r==='seeker')K.ri=1;else doSprint();}
  if((e.code==='ShiftLeft'||e.code==='ShiftRight')&&isPhantomMode()&&r==='seeker')K.si=1;
}
addEventListener('keydown',onKey);
addEventListener('keyup',e=>{if(KEYMAP[e.code])K[KEYMAP[e.code]]=0;if(e.code==='Space')K.ri=0;if(e.code==='ShiftLeft'||e.code==='ShiftRight')K.si=0;});
addEventListener('blur',()=>{for(const k in K)K[k]=0;});
addEventListener('pointerup',e=>{if(e.button===2)K.rf=0;if(e.button===0&&V)stopLight();});addEventListener('mouseup',e=>{if(e.button===2)K.rf=0;if(e.button===0&&V)stopLight();});
const cv=$('cv'),ctx=cv.getContext('2d');
let cam={x:0,y:0,s:40},CW=0,CH=0,dpr=1;
addEventListener('mousemove',e=>{mx=e.clientX;my=e.clientY;if(document.pointerLockElement===cv){myAng+=e.movementX*0.0026*SET.sens;pitch+=(SET.invert?1:-1)*e.movementY*0.0018*SET.sens;clampPitch();}});
const toWorld=(sx,sy)=>({x:(sx-CW/2)/cam.s+cam.x,y:(sy-CH/2)/cam.s+cam.y});
const toScreen=(x,y)=>[(x-cam.x)*cam.s+CW/2,(y-cam.y)*cam.s+CH/2];
function doorUnder(sx,sy){
  const w=toWorld(sx,sy);let best=-1,bd=TOUCH?1.4:0.8;
  M.doors.forEach((d,i)=>{const dd=Math.hypot(d.x+.5-w.x,d.y+.5-w.y);if(dd<bd){bd=dd;best=i;}});return best;
}
cv.addEventListener('contextmenu',e=>e.preventDefault());
cv.addEventListener('pointerdown',e=>{
  const rl=myRole();if(!V)return;
  // the Tormey Special: hold right click to walk forward; a double right click (hold the second) runs (sprint)
  if(e.button===1&&SET.ctl==='tormey'&&rl==='seeker'){e.preventDefault();doTorch();return;}
  if(e.button===2&&SET.ctl==='tormey'&&!TOUCH&&(rl==='hider'||rl==='seeker')&&(V.ph==='seek'||V.ph==='hide')){e.preventDefault();K.rf=1;const t=performance.now();if(t-(K.rt||0)<350){K.rt=0;doSprint();}else K.rt=t;return;}
  if((rl==='hider'||rl==='seeker')&&e.button===0&&(V.ph==='hide'||V.ph==='seek')){
    if(TOUCH)return;
    if(document.pointerLockElement!==cv){try{const p=cv.requestPointerLock();if(p&&p.catch)p.catch(()=>{});}catch(err){}return;}
    if(rl==='hider')doBecome();else doCheck();return;
  }
});
function sendInput(){
  if(!V||screen!=='game')return;
  const inp={sn:0,mv:moving?1:0,a:Math.round(myAng*100)/100};if(isStatue())inp.ob=statueObs();if(VOICE.on&&!VOICE.muted&&VOICE.lvl>6)inp.vo=1;
  if(PRED){inp.x=Math.round(PRED.x*1000)/1000;inp.y=Math.round(PRED.y*1000)/1000;if(now()<TPU)inp.tp=1;
    if(isPhantomMode()&&myRole()==='seeker'&&PRED.pz!=null){inp.pz=Math.round(PRED.pz*1000)/1000;inp.pf=PRED.phase?1:0;}}
  if(NET.host){H.inputs[NET.me]=inp;return;}
  const s=JSON.stringify(inp),t=performance.now();
  if(NET.hostConn&&((s!==lastSent&&t-lastSentT>33)||t-lastSentT>250)){const q=++NET.inSeq;NET.sent[q]={x:inp.x,y:inp.y};delete NET.sent[q-300];NET.hostConn.sendFast(Object.assign({t:'in',q},inp));lastSent=s;lastSentT=t;}
}

/* ---------- first-person view: overlays and minimap ---------- */
function draw3D(role,myE){
  const bob=moving?Math.sin(bobT)*CH*0.007:0,T=now();
  // a scream shakes the picture
  const shk=V.shake&&T<V.shake?(V.shakeK||0.5)*Math.min(1,(V.shake-T)*2)*Math.min(CW,CH)*0.025:0;
  if(shk){ctx.save();ctx.translate((Math.random()-.5)*shk*2,(Math.random()-.5)*shk*2);}
  if(R3.cv)R3.cv.style.transform=shk?`translate(${((Math.random()-.5)*shk*2)|0}px,${((Math.random()-.5)*shk*2)|0}px)`:'';
  // lighting for this view: seekers carry torches (yours lights your view, the others light up the rooms they point at)
  // no torches: seekers see by a soft glow that reaches a little further than the hider's
  LT.me=role==='seeker';LT.amb=role==='seeker'?CFG.amb:CFG.hAmb;LT.ambK=role==='seeker'?0.8:0.6;LT.base=role==='seeker'?0.09:0.03;LT.R=0;LT.k=1;outdoorLight(role);
  buildBeam(darkLight(role));
  const feet=camFeet(role);
  if(use3D()){ctx.clearRect(0,0,CW,CH);render3Dgl(PRED,myAng,feet,pitch*CH+bob,role);}
  else render3D(PRED,myAng,feet,pitch*CH+bob,role);
  // the Phantom inside a wall or floor: it can't see a thing
  if(isPhantomMode()&&role==='seeker'&&phState(PRED.x,PRED.y,PRED.pz,PRED.phase)==='in'){AIM=null;const T2=now();
    ctx.fillStyle='rgba(5,2,7,.95)';ctx.fillRect(0,0,CW,CH);
    for(let i=0;i<40;i++){ctx.fillStyle=`rgba(90,20,30,${Math.random()*0.08})`;ctx.fillRect(Math.random()*CW,Math.random()*CH,2+Math.random()*30,1+Math.random()*3);}
    ctx.font="600 16px 'Chakra Petch',sans-serif";ctx.textAlign='center';ctx.fillStyle=`rgba(220,190,200,${0.55+0.2*Math.sin(T2*3)})`;
    ctx.fillText(PRED.phase?(PRED.phase.dir>0?'Rising through the floor…':'Sinking through the floor…'):'Inside the walls. You can\'t see a thing.',CW/2,CH/2-10);
    ctx.font="500 13px Inter,sans-serif";ctx.fillStyle='rgba(200,180,190,.6)';ctx.fillText(roomLabel(roomAt(PRED.x,PRED.y))||'',CW/2,CH/2+14);}
  aimAssist(role);
  statueAimFix();
  statueHUD(role,T);
  camcorderHUD(role,T);
  // first solo round as hider: point at a nearby object until they've tried a disguise
  {const on=role==='hider'&&V.ph==='hide'&&V.hold&&myE&&!myE.p;$('tutBox').classList.toggle('hidden',!on);$('toast').classList.toggle('mute',on);
    if(on){if(!V.tutT||T-V.tutT>0.5){V.tutT=T;let best=null,bd=1e9;M.props.forEach((p,i)=>{if(isUp(p.x)!==isUp(PRED.x))return;const d=Math.hypot(p.x-PRED.x,p.y-PRED.y);
        if(d<8&&d<bd&&castRay(PRED.x,PRED.y,Math.atan2(p.y-PRED.y,p.x-PRED.x),d)>=d-0.3){bd=d;best=i;}});V.tutProp=best;}
      const p=M.props[V.tutProp];
      if(p){const nm=PT[p.k].n,aimed=AIM&&AIM.kind==='p'&&AIM.i===V.tutProp,near=Math.hypot(p.x-PRED.x,p.y-PRED.y)<=CFG.reach;
        chevron(relAng(p.x,p.y,PRED,myAng),'255,210,120',0.9,20,Math.min(CW,CH)*0.22);
        $('tutText').textContent=aimed?`${TOUCH?'Tap Become':'Press E'} to become the ${nm}.`:near?`Look at the ${nm} and ${TOUCH?'tap Become':'press E'}.`:`Walk to the ${nm} (follow the arrow), look at it and ${TOUCH?'tap Become':'press E'}.`;}
      else $('tutText').textContent=`Look at any object and ${TOUCH?'tap Become':'press E'} to turn into it.`;}}
  // seekers: introduce each ability when it becomes useful
  if(role==='seeker'&&V.ph==='seek'&&myE){
    if(!V.huntT)V.huntT=T;
    if(T-V.huntT>20&&myE.ckc<=0)hint('Q');
    if(T-V.huntT>60&&V.hc<=0)hint('F');}
  // the busts sit on pedestals: looking at the pedestal counts as looking at the bust
  if((!AIM||AIM.kind==='p')&&M.puzzle&&!M.puzzle.open)M.busts.forEach((b,i)=>{if(isUp(b[0])!==isUp(PRED.x))return;const d=Math.hypot(b[0]-PRED.x,b[1]-PRED.y);
    if(d>CFG.reach+0.3||angDiff(Math.atan2(b[1]-PRED.y,b[0]-PRED.x),myAng)>0.3/Math.max(0.6,d))return;if(castRay(PRED.x,PRED.y,Math.atan2(b[1]-PRED.y,b[0]-PRED.x),d)<d-0.7)return;
    if(!AIM||AIM.d>d-0.5)AIM={kind:'z',i,d,name:`bust marked with a ${SYMN[M.puzzle.sym[i]]}`};});
  cloakSteps();phSounds();
  if(role==='seeker'&&myE&&myE.ck>0){const a=0.35+0.08*Math.sin(T*5);const g=ctx.createRadialGradient(CW/2,CH/2,Math.min(CW,CH)*0.25,CW/2,CH/2,Math.max(CW,CH)*0.7);
    g.addColorStop(0,'rgba(40,50,120,0)');g.addColorStop(1,`rgba(20,24,70,${a+0.25})`);ctx.fillStyle=g;ctx.fillRect(0,0,CW,CH);ctx.fillStyle=`rgba(60,70,160,${a*0.25})`;ctx.fillRect(0,0,CW,CH);}
  if(role==='seeker'&&myE&&myE.stun>0){ctx.fillStyle=`rgba(255,255,255,${Math.min(0.35,myE.stun*0.25)})`;ctx.fillRect(0,0,CW,CH);}
  if(shk){ctx.restore();if(role==='hider'){ctx.fillStyle=`rgba(120,0,0,${Math.min(0.35,shk/40)})`;ctx.fillRect(0,0,CW,CH);}}
  // the seeker's gaze: if it is looking right at you, the picture flickers
  if(role==='hider'&&V.ph==='seek'){const sk0=V.ents[V.seekerId],sk=sk0&&!sk0.p?sk0:null;
    if(sk){const d=dist3(sk,PRED),same=isUp(sk.x)===isUp(PRED.x),look=angDiff(sk.a,Math.atan2(PRED.y-sk.y,PRED.x-sk.x));
      const sees=d<9&&look<0.45&&(same?castRay(sk.x,sk.y,Math.atan2(PRED.y-sk.y,PRED.x-sk.x),Math.hypot(PRED.x-sk.x,PRED.y-sk.y))>=Math.hypot(PRED.x-sk.x,PRED.y-sk.y)-0.3:d<4);
      V.gaze=sees?Math.min(1,(V.gaze||0)+0.08):Math.max(0,(V.gaze||0)-0.05);
      if(V.gaze>0){const fl2=Math.random();ctx.fillStyle=`rgba(0,0,0,${V.gaze*(fl2<0.25?0.55:fl2<0.5?0.2:0.05)})`;ctx.fillRect(0,0,CW,CH);
        if(fl2<0.08){ctx.fillStyle=`rgba(120,0,0,${V.gaze*0.25})`;ctx.fillRect(0,(Math.random()*CH)|0,CW,(4+Math.random()*30)|0);}}}}
  // dazzled by the hider bursting free
  if(V.flashW){const k=1-(T-V.flashW)/CFG.flash;if(k>0){ctx.fillStyle=`rgba(255,250,235,${Math.min(0.92,k*1.15)})`;ctx.fillRect(0,0,CW,CH);}else V.flashW=0;}
  const R=Math.min(CW,CH)*0.2,fl=isUp(PRED.x);
  if(V.screamAt&&T<V.screamAt.until&&isUp(V.screamAt.x)===fl&&role==='hider')chevron(relAng(V.screamAt.x,V.screamAt.y,PRED,myAng),'255,60,60',Math.min(1,V.screamAt.until-T),26,R*1.3);
  if(M.rite&&(role==='hider'||V.ph==='seek'))fieldAmbience(T);riteMarks(fl,T,role);if(M.faces&&(role==='hider'||V.ph==='seek'))facesMarks(fl,T,role);thingAudio(T);thingDread(T);
  if(role==='hider'&&!V.hold)candleMarks(fl,T);
  else if(role==='seeker'&&V.ph==='seek'&&!isPhantomMode())candleMarks(fl,T,true);
  // the chase: seekers get an arrow to the hider until they can hide again
  if(role==='seeker'&&V.lk>0){const h=V.ents[V.hiderId],r=h&&(RP[V.hiderId]||h);if(r&&isUp(r.x)===fl)chevron(relAng(r.x,r.y,PRED,myAng),'255,70,70',0.6+0.4*Math.sin(T*10),26,R*1.2);}
  if(role==='seeker'&&V.candleAt&&T<V.candleAt.until&&isUp(V.candleAt.x)===fl)chevron(relAng(V.candleAt.x,V.candleAt.y,PRED,myAng),'255,210,120',Math.min(1,V.candleAt.until-T),22,R*1.25);
  // lighting progress around the crosshair
  if(V.lighting){const c=M.candles[V.lighting.i],far=!c||Math.hypot(c.x-PRED.x,c.y-PRED.y)>1.5||isUp(c.x)!==fl;
    if(far||T-V.lighting.t0>CFG.lightTime+1.5)stopLight();
    else{const f=Math.min(1,(T-V.lighting.t0)/CFG.lightTime);ctx.strokeStyle='rgba(255,210,120,.25)';ctx.lineWidth=6;ctx.beginPath();ctx.arc(CW/2,CH/2,26,0,7);ctx.stroke();
      ctx.strokeStyle='#ffd27a';ctx.beginPath();ctx.arc(CW/2,CH/2,26,-Math.PI/2,-Math.PI/2+f*Math.PI*2);ctx.stroke();
      ctx.font='600 14px Inter,sans-serif';ctx.textAlign='center';ctx.fillStyle='#ffd27a';ctx.fillText('Snuffing… keep holding',CW/2,CH/2+50);}}
  if(V.saltAlert&&T<V.saltAlert.until&&isUp(V.saltAlert.x)===fl)chevron(relAng(V.saltAlert.x,V.saltAlert.y,PRED,myAng),'255,255,255',Math.min(1,V.saltAlert.until-T),22,R*1.25);
  if(role==='seeker'){
    if(V.taunt&&T<V.taunt.until&&isUp(V.taunt.x)===fl)chevron(relAng(V.taunt.x,V.taunt.y,PRED,myAng),'210,160,255',Math.min(1,V.taunt.until-T),24,R*1.15);
  }
  if(role==='hider'){
    const sk=V.ents[V.seekerId];
    if(sk&&V.ph==='seek'&&isUp(sk.x)===fl){const d=Math.hypot(sk.x-PRED.x,sk.y-PRED.y);if(d<7){
      const a=(1-d/7)*0.45*(0.75+0.25*Math.sin(T*(4+(7-d))));
      const g=ctx.createRadialGradient(CW/2,CH/2,Math.min(CW,CH)*0.35,CW/2,CH/2,Math.max(CW,CH)*0.75);
      g.addColorStop(0,'rgba(140,0,0,0)');g.addColorStop(1,`rgba(140,0,0,${a})`);ctx.fillStyle=g;ctx.fillRect(0,0,CW,CH);}}
  }
  const te=(performance.now()-V.tpFx)/1000;if(V.tpFx&&te<0.35){ctx.fillStyle=`rgba(0,0,0,${1-te/0.35})`;ctx.fillRect(0,0,CW,CH);}
  ctx.fillStyle='rgba(255,255,255,.6)';ctx.beginPath();ctx.arc(CW/2,CH/2,2.2,0,Math.PI*2);ctx.fill();
  if(V.lighting){}
  else if(AIM&&(AIM.kind==='z'||AIM.kind==='n'||AIM.kind==='c'||AIM.kind==='r'||AIM.kind==='al'||AIM.kind==='fc')&&(V.ph==='hide'||V.ph==='seek')){
    if(AIM.kind==='n'&&isRite())V.noteRead=true;
    const K=TOUCH?(role==='seeker'?'Tap Check':'Tap Become'):(role==='seeker'?'Click':(SET.ctl==='tormey'?'Click':'Press E'));
    const txt=AIM.kind==='fc'?(V.ph!=='seek'?'A painted face':role==='seeker'?`${K}: press a face to undo the hider's work`:`${K}: press this face`):AIM.kind==='r'?(role==='hider'?(V.rc>=0?'Your hands are full':`${K}: take the ${RELN[AIM.i]}`):(M.rite.relics[AIM.i].st===2?`${K}: put the ${RELN[AIM.i]} back on its plinth`:`The ${RELN[AIM.i]}, on its plinth`))
      :AIM.kind==='al'?(role==='hider'&&V.rc>=0?`${K}: lay the ${RELN[V.rc]} on the altar`:`The altar: ${ritePlaced()} of 3 relics laid`):AIM.kind==='n'?AIM.name:AIM.kind==='z'?`${TOUCH?(role==='seeker'?'Tap Check':'Tap Become'):(role==='seeker'?'Click':'Press E')}: press the ${AIM.name}`:(TOUCH?'Hold Become to snuff it':'Hold E to snuff it');
    ctx.font=`600 ${TOUCH?13:15}px Inter,sans-serif`;ctx.textAlign='center';const w=ctx.measureText(txt).width+24;ctx.fillStyle='rgba(0,0,0,.6)';ctx.fillRect(CW/2-w/2,CH/2+34,w,28);ctx.fillStyle='#ffd27a';ctx.fillText(txt,CW/2,CH/2+53);
  }else if(AIM&&(V.ph==='hide'||V.ph==='seek')&&(role==='seeker'?V.ph==='seek':AIM.kind==='p')){
    const col=role==='seeker'?(V.chk>0?'150,150,160':'255,90,90'):'94,230,168',hid=V.ents[V.hiderId];
    const txt=role==='seeker'&&isPhantomMode()&&phState(PRED.x,PRED.y,PRED.pz,PRED.phase)!=='floor'?`${TOUCH?'Tap Drop':'Click'}: drop down to strike`:role==='seeker'?(V.chk>0?`Check again in ${Math.ceil(V.chk)}s`:`${TOUCH?'Tap it or tap Check':'Click'}: check the ${AIM.kind==='h'&&hid&&!hid.p?'hider':AIM.name}`):`${TOUCH?'Tap it or tap Become':'Press E'}: become the ${AIM.name}`;
    const bx=targetBox(AIM);
    const fl=Math.max(0,1-(now()-(V.flashT||0))/0.3);
    if(bx){const L=Math.max(8,Math.min(bx.w,bx.h)*0.28);ctx.strokeStyle=fl>0?`rgba(255,255,255,${0.6+0.4*fl})`:`rgba(${col},.95)`;ctx.lineWidth=3+fl*3;ctx.beginPath();
      for(const [cx,cy,dx,dy] of [[bx.x0,bx.y0,1,1],[bx.x1,bx.y0,-1,1],[bx.x0,bx.y1,1,-1],[bx.x1,bx.y1,-1,-1]]){ctx.moveTo(cx+dx*L,cy);ctx.lineTo(cx,cy);ctx.lineTo(cx,cy+dy*L);}ctx.stroke();}
    else{ctx.strokeStyle=`rgba(${col},.9)`;ctx.lineWidth=2;ctx.beginPath();ctx.arc(CW/2,CH/2,12,0,Math.PI*2);ctx.stroke();}
    const ty=bx?Math.min(CH-90,bx.y1+22):CH/2+40;
    ctx.font="600 15px Inter,sans-serif";ctx.textAlign='center';const tw=ctx.measureText(txt).width+20;ctx.fillStyle='#000a';ctx.fillRect(CW/2-tw/2,ty-18,tw,26);ctx.fillStyle=V.chk>0&&role==='seeker'?'#aab':'#fff';ctx.fillText(txt,CW/2,ty);
  }
  const ri=roomAt(PRED.x,PRED.y);
  // walking into the children's ward: a music box starts, slightly out of tune
  if(ri!==V.lastRi){V.lastRi=ri;if(ri>=0&&M.rooms[ri].t==='childward'&&now()-(V.mbT||0)>12){V.mbT=now();[659,587,523,587,659,659,659,0,587,587,587].forEach((f,k)=>{if(f)tone(f*(1-k*.003),0.5,{type:'triangle',vol:.05,at:k*.36});});}}
  if(ri>=0&&!(CH<520&&V.ph==='hide')){ctx.font="600 14px 'Chakra Petch',sans-serif";ctx.textAlign='center';ctx.fillStyle='#e8d9b8cc';ctx.fillText(roomLabel(ri).toUpperCase(),CW/2,CH<520?78:96);}
  // minimap of the floor you are on (only places you've been, plus a revealed room)
  const x0=fl?OX:0,ts=Math.max(isOutdoor()?2:4,Math.min(7,Math.floor((TOUCH?150:200)/FW))),mw=FW*ts,mh=M.H*ts,ox=TOUCH?16+SAFE.l:16,oy=TOUCH?(CH<520?102:130):CH-mh-30;
  ctx.fillStyle='rgba(0,0,0,.55)';ctx.fillRect(ox-6,oy-20,mw+12,mh+26);
  ctx.font="600 11px 'Chakra Petch',sans-serif";ctx.textAlign='left';ctx.fillStyle='#e8d9b8aa';ctx.fillText(isOutdoor()?'THE FIELD':fl?'UPSTAIRS':'DOWNSTAIRS',ox,oy-7);
  const rev=V.reveal&&T<V.reveal.until?V.reveal.room:-1,pulse=0.5+0.5*Math.sin(T*8);
  for(let y=0;y<M.H;y++)for(let lx=0;lx<FW;lx++){
    const i=y*M.W+lx+x0;const isRev=rev>=0&&M.room[i]===rev&&!M.g[i];if(!SEEN[i]&&!isRev)continue;
    const di=doorAt[i];ctx.fillStyle=M.g[i]?(M.ob[i]?'#8a6a48':'#6a5a48'):di>=0?(V.sl.includes(di)?'#f4f1ea':'#2a2018'):(M.room[i]>=0?THEMES[M.rooms[M.room[i]].t].f:'#2a2018');
    ctx.fillRect(ox+lx*ts,oy+y*ts,ts,ts);if(isRev){ctx.fillStyle=`rgba(255,90,90,${0.35+0.35*pulse})`;ctx.fillRect(ox+lx*ts,oy+y*ts,ts,ts);}
  }
  if(rev>=0&&role==='seeker'){ctx.font="700 12px 'Chakra Petch',sans-serif";ctx.textAlign='left';const lbl='HIDER: '+roomLabel(rev).toUpperCase(),lw=ctx.measureText(lbl).width;ctx.fillStyle='#000c';ctx.fillRect(ox-6,oy-40,Math.max(mw+12,lw+12),20);ctx.fillStyle='#ff8a8a';ctx.fillText(lbl,ox,oy-26);}
  {const hp=houndPos();if(hp&&isUp(hp.x)===fl&&(role==='seeker'||SEEN[tileOf(hp.x,hp.y)])){ctx.fillStyle='#aaeaff';ctx.beginPath();ctx.arc(ox+(hp.x-x0)*ts,oy+hp.y*ts,ts*.55,0,7);ctx.fill();}}
  for(const i of (M.lifts||[])){const lx=i%M.W;if(isUp(lx)!==fl)continue;ctx.fillStyle='#8fd0e0';ctx.fillRect(ox+(lx+.5-x0)*ts-ts*.35,oy+(Math.floor(i/M.W)+.5)*ts-ts*.35,ts*.7,ts*.7);}
  riteMinimap(ox,oy,x0,ts,fl,role);facesMinimap(ox,oy,x0,ts,fl);
  for(const cd of M.candles){if(isUp(cd.x)!==fl||(isSecretTile(tileOf(cd.x,cd.y))&&!M.secretOpen))continue;ctx.fillStyle=cd.lit?'#5a5048':'#ffd27a';ctx.beginPath();ctx.arc(ox+(cd.x-x0)*ts,oy+cd.y*ts,ts*(cd.lit?.55:.4),0,7);ctx.fill();}
  if(role==='seeker'&&V.strikeAt&&T<V.strikeAt.until){const s=V.strikeAt,k=(V.strikeAt.until-T)/5,ph=(T*1.6)%1;
    if(isUp(s.x)===fl){const sx=ox+(s.x-x0)*ts,sy=oy+s.y*ts;ctx.strokeStyle=`rgba(255,200,90,${(1-ph)*Math.min(1,k*2)})`;ctx.lineWidth=2;ctx.beginPath();ctx.arc(sx,sy,ts*(0.8+ph*3.2),0,7);ctx.stroke();
      ctx.fillStyle=`rgba(255,200,90,${0.6+0.4*Math.sin(T*12)})`;ctx.beginPath();ctx.arc(sx,sy,ts*.6,0,7);ctx.fill();}
    else{ctx.font="700 11px 'Chakra Petch',sans-serif";ctx.textAlign='left';ctx.fillStyle='#ffc85a';ctx.fillText(`🕯 A candle is being snuffed ${isUp(s.x)?'upstairs':'downstairs'}`,ox,oy+mh+14);}}
  if(role==='seeker'&&V.lk>0){const h=V.ents[V.hiderId];if(h&&isUp(h.x)===fl){ctx.fillStyle=`rgba(255,70,70,${0.6+0.4*Math.sin(T*10)})`;ctx.beginPath();ctx.arc(ox+(h.x-x0)*ts,oy+h.y*ts,ts*.7,0,7);ctx.fill();}}
  if(role==='seeker')for(const id of V.seekers){if(id===NET.me)continue;const e=V.ents[id];if(e&&isUp(e.x)===fl){ctx.fillStyle='#ff9a9a';ctx.beginPath();ctx.arc(ox+(e.x-x0)*ts,oy+e.y*ts,ts*.5,0,7);ctx.fill();}}
  if(role==='hider'&&V.candleOther){ctx.font="600 11px 'Chakra Petch',sans-serif";ctx.textAlign='left';ctx.fillStyle='#ffd27a';ctx.fillText('🕯 '+V.candleOther,ox,oy+mh+14);}
  const px=ox+(PRED.x-x0)*ts,py=oy+PRED.y*ts;ctx.fillStyle=ROLE[role].c;ctx.beginPath();ctx.arc(px,py,ts*0.6,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle=ROLE[role].c;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(px+Math.cos(myAng)*ts*2,py+Math.sin(myAng)*ts*2);ctx.stroke();
  if(!TOUCH&&document.pointerLockElement!==cv&&(V.ph==='hide'||V.ph==='seek')&&$('setModal').classList.contains('hidden')){
    ctx.font="600 18px Inter,sans-serif";ctx.textAlign='center';const tw=250;
    ctx.fillStyle='#000b';ctx.fillRect(CW/2-tw/2,CH*0.74-24,tw,40);ctx.fillStyle='#fff';ctx.fillText('Click to look around',CW/2,CH*0.74+2);
  }
}

/* ---------- phones: landscape only, fullscreen where allowed, notch-safe layout ---------- */
const SAFE={l:0,r:0,b:0};
function readSafe(){const p=$('safeProbe');if(!p)return;const cs=getComputedStyle(p);SAFE.l=parseFloat(cs.paddingLeft)||0;SAFE.r=parseFloat(cs.paddingRight)||0;SAFE.b=parseFloat(cs.paddingBottom)||0;}
const IOS=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
function checkRotate(){
  const port=TOUCH&&innerHeight>innerWidth*1.05;
  $('rotHint').classList.toggle('hidden',!port);
  $('rotIOS').classList.toggle('hidden',!IOS);$('rotAnd').classList.toggle('hidden',IOS);
  readSafe();
  const canFull=TOUCH&&!IOS&&!!document.documentElement.requestFullscreen;
  $('btnFull').classList.toggle('hidden',!canFull||!!document.fullscreenElement);
}
// Android: going fullscreen hides the browser bars, and only then can the page lock itself sideways
function goLandscape(){
  if(!TOUCH)return;const d=document.documentElement;
  const lock=()=>{try{if(screen.orientation&&screen.orientation.lock)screen.orientation.lock('landscape').catch(()=>{});}catch(e){}};
  if(!document.fullscreenElement&&d.requestFullscreen&&!IOS){try{d.requestFullscreen({navigationUI:'hide'}).then(lock).catch(lock);}catch(e){lock();}}else lock();
}
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#btnSolo,#btnCreate,#btnJoin,#btnStart,#ovAgain,#btnFull'))goLandscape();},true);
addEventListener('resize',checkRotate);addEventListener('orientationchange',()=>setTimeout(checkRotate,150));
document.addEventListener('fullscreenchange',checkRotate);
checkRotate();setInterval(checkRotate,1000);

/* ---------- targeting: the aim snaps to the nearest object near the middle of the view, and an object can be tapped ---------- */
// where (x,y,z) lands on screen; null if behind you
function projPt(x,y,z){
  const dx=toGround(x)-toGround(PRED.x),dy=y-PRED.y,ca=Math.cos(myAng),sa=Math.sin(myAng),fw=dx*ca+dy*sa,lat=-dx*sa+dy*ca;if(fw<0.15)return null;
  const PL=viewPlane(),fh=(CW/2)/PL,fv=use3D()?fh:CH*0.66/PL,E=CFG.EYE+camFeet(myRole());
  return {x:CW/2+lat/fw*fh,y:CH/2+pitch*CH+(E-z)/fw*fv,d:fw};
}
// everything you could check (seeker) or become (hider) within reach and in sight
function targets(role){
  if(!PRED||!V)return [];
  const out=[],fl=isUp(PRED.x),R=CFG.reach;
  const ok=(x,y)=>{if(isUp(x)!==fl)return false;const d=Math.hypot(x-PRED.x,y-PRED.y);return d<=R&&castRay(PRED.x,PRED.y,Math.atan2(y-PRED.y,x-PRED.x),d)>=d-0.35;};
  M.props.forEach((p,i)=>{if(isSecretTile(tileOf(p.x,p.y))&&!(M.puzzle&&M.puzzle.open))return;if(ok(p.x,p.y))out.push({kind:'p',i,name:PT[p.k].n,x:p.x,y:p.y,z:isUp(p.x)?FH:0,h:PT[p.k].h,tex:TX.prop[p.k]});});
  if(role==='seeker'){const id=V.hiderId,e=V.ents[id],r=e&&(RP[id]||e);
    if(r&&ok(r.x,r.y))out.push({kind:'h',name:e.p?PT[e.p].n:V.names[id],x:r.x,y:r.y,z:ezAt(r.x,r.y),h:e.p?PT[e.p].h:0.85,tex:e.p?TX.prop[e.p]:TX.fig.hider});}
  if(M.faces&&V.ph==='seek')M.faces.w.forEach((w,k)=>{if(w.done)return;for(let i=0;i<9;i++){const p=facePos(w,i);if(ok(p.x,p.y))out.push({kind:'fc',i:k*9+i,name:'a painted face',x:p.x,y:p.y,z:p.z-FACE_H/2,h:FACE_H,tex:TX.face?TX.face[0]:TX.relic[0]});}});
  if(M.rite)M.rite.relics.forEach((r,i)=>{if(!((role==='hider'&&(r.st===0||r.st===2))||(role==='seeker'&&r.st===2)))return;const x=r.st===0?r.hx:r.x,y=r.st===0?r.hy:r.y;
    if(ok(x,y))out.push({kind:'r',i,name:RELN[i],x,y,z:(isUp(x)?FH:0)+(r.st===0?0.56:0.01),h:.18,tex:TX.relic[i]});});
  // to the hider, a mimicking seeker is just another object (one it could copy)
  if(role==='hider')for(const id of (V.seekers||[])){const e=V.ents[id],r=e&&(RP[id]||e);if(e&&e.p&&PT[e.p]&&ok(r.x,r.y))out.push({kind:'m',k:e.p,name:PT[e.p].n,x:r.x,y:r.y,z:ezAt(r.x,r.y),h:PT[e.p].h,tex:mimicLook(id,e,r,role,now()).tex});}
  return out;
}
const TGT={last:null};
function aimAssist(role){
  TGT.last=null;
  // the Phantom can only check from the floor: nothing to aim at anywhere else
  if(role==='seeker'&&isPhantomMode()&&PRED&&phState(PRED.x,PRED.y,PRED.pz,PRED.phase)!=='floor'){AIM=null;return;}
  if(!(role==='seeker'&&V.ph==='seek')&&!(role==='hider'&&(V.ph==='hide'||V.ph==='seek')))return;
  if(AIM&&!(AIM.kind==='p'||AIM.kind==='h'||AIM.kind==='m'))return; // candles, busts and notes keep priority
  if(AIM&&AIM.d!=null&&AIM.d<=CFG.reach)return;   // already dead centre on something in reach
  let best=null,bs=1e9;
  for(const o of targets(role)){const a=Math.abs(relAng(o.x,o.y,PRED,myAng));if(a>0.42)continue;const s=a*Math.hypot(o.x-PRED.x,o.y-PRED.y);if(s<bs){bs=s;best=o;}}
  AIM=best?{kind:best.kind,i:best.i,name:best.name,d:Math.hypot(best.x-PRED.x,best.y-PRED.y)}:AIM&&AIM.d<=CFG.reach?AIM:null;
}
// the on-screen box of the current target
function targetBox(A){
  let o=null;
  if(A.kind==='p'){const p=M.props[A.i];if(p)o={x:p.x,y:p.y,z:isUp(p.x)?FH:0,h:PT[p.k].h,tex:TX.prop[p.k]};}
  else if(A.kind==='h'){const id=V.hiderId,e=V.ents[id],r=e&&(RP[id]||e);if(r)o={x:r.x,y:r.y,z:ezAt(r.x,r.y),h:e.p?PT[e.p].h:0.85,tex:e.p?TX.prop[e.p]:TX.fig.hider};}
  if(!o)return null;
  const b=projPt(o.x,o.y,o.z),t=projPt(o.x,o.y,o.z+o.h);if(!b||!t)return null;
  const hh=b.y-t.y,w=hh*o.tex.width/o.tex.height,pad=6;
  return {x0:b.x-w/2-pad,x1:b.x+w/2+pad,y0:t.y-pad,y1:b.y+pad,w:w+pad*2,h:hh+pad*2};
}
// a quick tap on the view: check (seeker) or become (hider) the object under your finger
function tapTarget(px,py){
  if(!V||!PRED)return false;const role=myRole();
  if(!(role==='seeker'&&V.ph==='seek')&&!(role==='hider'&&(V.ph==='hide'||V.ph==='seek')))return false;
  let best=null,bd=1e9;
  for(const o of targets(role)){const b=projPt(o.x,o.y,o.z),t=projPt(o.x,o.y,o.z+o.h);if(!b||!t)continue;
    const hh=b.y-t.y,w=hh*o.tex.width/o.tex.height,pad=22;
    if(px<b.x-w/2-pad||px>b.x+w/2+pad||py<t.y-pad||py>b.y+pad)continue;
    const d=Math.hypot(px-b.x,py-(t.y+b.y)/2)-b.d*0.01;if(d<bd){bd=d;best=o;}}
  if(!best)return false;
  AIM={kind:best.kind,i:best.i,name:best.name,d:Math.hypot(best.x-PRED.x,best.y-PRED.y)};
  if(role==='seeker')doCheck();else doBecome();
  return true;
}
/* ---------- the hider always knows where the candles are ---------- */
// burning candles on your floor, shown through walls. Seekers get the flames only: no distance, no edge arrows
function candleMarks(fl,T,seeker){
  const unlit=M.candles.filter(c=>!c.lit&&!isSecretTile(tileOf(c.x,c.y)));
  for(const c of unlit){if(isUp(c.x)!==fl)continue;
    const d=Math.hypot(c.x-PRED.x,c.y-PRED.y);if(d<1.6)continue;
    const p=projPt(c.x,c.y,(isUp(c.x)?FH:0)+0.9),on=p&&p.x>30&&p.x<CW-30&&p.y>70&&p.y<CH-60;
    if(on){const a=0.75+0.25*Math.sin(T*3+c.x),r=7;
      ctx.fillStyle=`rgba(255,200,110,${a*0.25})`;ctx.beginPath();ctx.arc(p.x,p.y,r*2.2,0,7);ctx.fill();
      ctx.fillStyle=`rgba(255,215,130,${a})`;ctx.beginPath();ctx.moveTo(p.x,p.y-r*1.4);ctx.quadraticCurveTo(p.x+r,p.y,p.x,p.y+r*0.8);ctx.quadraticCurveTo(p.x-r,p.y,p.x,p.y-r*1.4);ctx.fill();
      if(!seeker){ctx.font="600 11px Inter,sans-serif";ctx.textAlign='center';ctx.fillStyle='rgba(255,225,170,.85)';ctx.fillText(Math.round(d)+'m',p.x,p.y+r*2.6);}}
    else if(!seeker)chevron(relAng(c.x,c.y,PRED,myAng),'255,210,120',0.55,13,Math.min(CW,CH)*0.2*0.9);}
  const other=unlit.filter(c=>isUp(c.x)!==fl).length;
  V.candleOther=other?`${other} burning ${fl?'downstairs':'upstairs'}`:'';
}

/* ---------- smooth movement for everyone else ----------
   Other players are drawn a fraction of a second in the past, gliding between the positions the host sent.
   The delay follows how steadily updates are arriving: a close, steady connection gets a tiny delay,
   a far, jittery one a bit more, so nobody stutters. */
function smoothPos(id,T){
  const h=V.hist&&V.hist[id];if(!h||!h.length)return null;
  const D=Math.max(0.06,Math.min(0.45,0.055+(V.snapJit||0))),tt=T-D;
  if(tt<=h[0].t)return {x:h[0].x,y:h[0].y};
  for(let i=h.length-1;i>0;i--){const a=h[i-1],b=h[i];
    if(a.t<=tt&&tt<=b.t){if(Math.abs(b.x-a.x)>2.5||Math.abs(b.y-a.y)>2.5)return {x:b.x,y:b.y}; // stairs and teleports: no gliding through walls
      const k=(tt-a.t)/Math.max(1e-3,b.t-a.t);return {x:a.x+(b.x-a.x)*k,y:a.y+(b.y-a.y)*k};}}
  // updates are late: keep them moving a little way along their last heading, then hold
  const b=h[h.length-1],a=h.length>1?h[h.length-2]:b,over=Math.min(0.15,tt-b.t),dt=Math.max(1e-3,b.t-a.t);
  if(Math.abs(b.x-a.x)>2.5||dt>0.4)return {x:b.x,y:b.y};
  let nx=b.x+(b.x-a.x)/dt*over,ny=b.y+(b.y-a.y)/dt*over;if(!canOccupy(nx,ny,0.05)){nx=b.x;ny=b.y;}
  return {x:nx,y:ny};
}
/* ---------- ping ---------- */
NET.inSeq=0;NET.rtt=0;NET.path='';NET.sent={};NET.runUntil=0;NET.corrQ=0;
const pingCls=ms=>ms<120?'good':ms<220?'ok':'bad';
setInterval(()=>{
  const c=NET.hostConn;if(!c||NET.host)return;
  c.sendFast({t:'pg',c:performance.now(),r:NET.rtt|0,v:NET.path});
},2000);
setInterval(async()=>{const c=NET.hostConn;if(!c||NET.host||!c.pc)return;const r=await relayed(c.pc);if(r!=null)NET.path=r?'relay':'direct';},5000);

/* ---------- playing the Phantom ---------- */
// where its eyes are: low when crawling, just under the ceiling when hanging there
// the monster is tall: a seeker sees the house from well above the hider's eye line
// in the field the hider stands up to walk (head above the grass, so you can see where you're going)
// and sinks down into it when you stop (hidden). Smoothed over about a third of a second
function hiderStand(){
  if(!isOutdoor()||!V||!PRED)return 0;const me=V.ents[NET.me],T=now();
  if(V._stT===T)return V._st||0;const dt=Math.min(0.1,T-(V._stT||T));V._stT=T;
  const mv=V._sp&&Math.hypot(PRED.x-V._sp[0],PRED.y-V._sp[1])>0.002;V._sp=[PRED.x,PRED.y];
  if(mv)V._mvT=T;const want=me&&!me.p&&T-(V._mvT||0)<0.35?1:0;
  V._st=(V._st||0)+(want-(V._st||0))*Math.min(1,dt*7);return V._st;
}
const eyeLift=role=>role==='seeker'&&!isPhantomMode()?CFG.seekEye-CFG.EYE:role==='hider'?(isOutdoor()?0.1:0)+hiderStand()*0.35:0;
function camFeet(role){
  if(!(isPhantomMode()&&role==='seeker')||PRED.pz==null)return ezAt(PRED.x,PRED.y)+eyeLift(role);
  const st=phState(PRED.x,PRED.y,PRED.pz,PRED.phase);
  const cz=st==='ceil'?PRED.pz-0.42:st==='floor'?PRED.pz+0.36:PRED.pz+0.15;
  return Math.max(0.05,cz)-CFG.EYE;
}
// moving: no walls, up and down freely; push on at a floor or ceiling to pass through to the other storey
function phMove(dt,vx,vy,L,amt){
  const P=PRED;if(P.pz==null)P.pz=phFloor(P.x,P.y);
  const before=phState(P.x,P.y,P.pz,P.phase),up=(K.ri?1:0)-(K.si?1:0);
  if(P.phase){P.phase.t+=dt;
    if(P.phase.t>=PH.phase){if(P.phase.dir>0){P.x+=OX;P.pz=FH;}else{P.x-=OX;P.pz=FH;}P.phase=null;}}
  else{
    const fz=phFloor(P.x,P.y),cz=phCeil(P.x);
    if(up>0&&P.pz>=cz-0.001&&!isUp(P.x)){P.hold=(P.hold||0)+dt;if(P.hold>PH.hold){P.phase={dir:1,t:0};P.hold=0;SFX.phase();}}
    else if(up<0&&P.pz<=fz+0.001&&isUp(P.x)){P.hold=(P.hold||0)+dt;if(P.hold>PH.hold){P.phase={dir:-1,t:0};P.hold=0;SFX.phase();}}
    else P.hold=0;
    P.pz=Math.max(fz,Math.min(cz,P.pz+up*PH.vz*dt));
  }
  let mv=false;
  if(L>0.12){const sp=(before==='air'||before==='in')?PH.fly:PH.crawl,ox=P.x,oy=P.y;
    P.x+=vx/L*sp*dt*amt;P.y+=vy/L*sp*dt*amt;phClamp(P);mv=Math.hypot(P.x-ox,P.y-oy)>0.0005;}
  // clinging: on a floor it follows the floor (stairs too); on a ceiling it stays on the ceiling
  if(!P.phase&&!up){if(before==='floor')P.pz=phFloor(P.x,P.y);else if(before==='ceil')P.pz=phCeil(P.x);}
  // hanging from a ceiling: look down at the room
  const now2=phState(P.x,P.y,P.pz,P.phase);if(now2==='ceil'&&before!=='ceil'&&pitch>-0.3)pitch=-0.42;
  return mv;
}
// what the hider hears of a Phantom on the move: scraping inside the walls, whispering in the air, ticking limbs on surfaces
function phSounds(){
  if(!V||V.ph!=='seek'||!PRED||!isPhantomMode())return;const T=now();V.phT=V.phT||{};
  for(const id of V.seekers){if(id===NET.me)continue;const e=V.ents[id];if(!e||!(e.m>0))continue;
    const r=RP[id]||e,st=e.ps||'floor',gap=st==='in'?0.5:st==='air'?0.9:0.28;if(T-(V.phT[id]||0)<gap)continue;V.phT[id]=T;
    const same=isUp(r.x)===isUp(PRED.x),d=Math.hypot(toGround(r.x)-toGround(PRED.x),r.y-PRED.y);
    const R=st==='in'?10:st==='air'?9:6,v=Math.max(0,1-d/R)*(same?1:0.55);if(v<0.05)continue;
    const pan=Math.sin(relAng(r.x,r.y,PRED,myAng))*0.8;
    if(st==='in')SFX.scrape(v,pan);else if(st==='air')SFX.whisper(v,pan);else SFX.tick(v,pan);}
}

/* ---------------- Voice chat ----------------
   Everyone in a game joins a voice room of its own (the same matchmaking network the game uses, so it works across
   countries and through the relay). Each player shares their microphone with everyone, and every listener decides
   locally how loud each voice is:
   - in the lobby and between rounds, everyone hears everyone;
   - seekers always hear each other clearly (their own channel);
   - the hider and the seekers only hear each other up close: quieter with distance, muffled through walls,
     silent across floors, and panned left/right by where the voice is coming from. */
const VOICE={on:false,muted:false,room:null,stream:null,peers:new Map(),pid:new Map(),err:'',lvl:0,an:null,pj:null,calls:new Map(),roster:[],silent:null};
function voicePref(){try{return localStorage.getItem('hm-voice')==='1';}catch(e){return false;}}
function voiceAuto(){if(!VOICE.on&&voicePref()&&!NET.local&&!NET.solo)voiceStart();voiceUI();}
async function voiceStart(){
  if(VOICE.on||NET.local||NET.solo||!NET.code)return;
  VOICE.on=true;auInit();voiceUI();
  try{VOICE.stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}});VOICE.err='';}
  catch(e){VOICE.stream=null;VOICE.err='mic';toast('Microphone blocked, so you can listen but not talk. Allow the mic in your browser settings to talk.');}
  if(!VOICE.on){voiceStop();return;}
  if(VOICE.stream){voiceMute(VOICE.muted,true);
    if(AU.ctx){try{const s=AU.ctx.createMediaStreamSource(VOICE.stream),an=AU.ctx.createAnalyser();an.fftSize=512;s.connect(an);VOICE.an=an;}catch(e){}}}
  voicePeerStart(); // route A: direct calls (works wherever the game's Route A works)
  let room;try{if(typeof Trystero==='undefined')throw 0;room=Trystero.joinRoom(nostrCfg(),'voice-'+NET.code);}catch(e){voiceUI();return;}
  VOICE.room=room;
  const share=target=>{if(!VOICE.stream)return;try{const o={metadata:{pid:NET.me}};if(target)o.target=target;const r=room.addStream(VOICE.stream,o);if(r&&r.catch)r.catch(()=>{});}catch(e){}};
  room.onPeerJoin(({peerId})=>share(peerId));
  room.onPeerStream((stream,info)=>voiceAttach(info.peerId,(info.metadata||{}).pid,stream));
  room.onPeerLeave(({peerId})=>voiceDetach(peerId));
  share();voiceUI();
}
function voiceStop(){
  if(!VOICE.on&&!VOICE.room)return;VOICE.on=false;
  for(const id of [...VOICE.peers.keys()])voiceDetach(id);
  try{VOICE.room&&VOICE.room.leave();}catch(e){}VOICE.room=null;
  for(const c of VOICE.calls.values())try{c.close();}catch(e){}VOICE.calls.clear();try{VOICE.pj&&VOICE.pj.destroy();}catch(e){}VOICE.pj=null;clearInterval(VOICE.dialT);
  if(VOICE.stream)VOICE.stream.getTracks().forEach(t=>t.stop());VOICE.stream=null;VOICE.an=null;voiceUI();
}
function voiceMute(m,quiet){VOICE.muted=!!m;if(VOICE.stream)VOICE.stream.getAudioTracks().forEach(t=>t.enabled=!VOICE.muted);if(!quiet)toast(VOICE.muted?'Mic muted (V to unmute)':'Mic on');voiceUI();}
function voiceAttach(peerId,pid,stream){
  voiceDetach(peerId);if(!AU.ctx)auInit();const c=AU.ctx;if(!c)return;
  // Chrome only plays a remote stream through Web Audio while a (muted) media element holds it too
  const el=new Audio();el.srcObject=stream;el.muted=true;el.play().catch(()=>{});
  const src=c.createMediaStreamSource(stream),lp=c.createBiquadFilter(),g=c.createGain(),pan=c.createStereoPanner?c.createStereoPanner():null,an=c.createAnalyser();
  lp.type='lowpass';lp.frequency.value=12000;g.gain.value=0;an.fftSize=512;
  src.connect(an);src.connect(lp);lp.connect(g);if(pan){g.connect(pan);pan.connect(c.destination);}else g.connect(c.destination);
  VOICE.peers.set(peerId,{pid,el,src,lp,g,pan,an,talk:0,buf:new Uint8Array(512)});voiceUI();
}
function voiceDetach(peerId){const p=VOICE.peers.get(peerId);if(!p)return;try{p.src.disconnect();p.g.disconnect();p.pan&&p.pan.disconnect();}catch(e){}try{p.el.srcObject=null;}catch(e){}VOICE.peers.delete(peerId);voiceUI();}
// is there a clear line between two points (walls block, low furniture doesn't)?
// 0 = clear line, 1 = through a thin wall (muffled), 2 = through stone (silent; the manor has no stone inside)
function voiceWall(a,b){const d=Math.hypot(b.x-a.x,b.y-a.y),n=Math.ceil(d/0.25);let r=0;for(let i=1;i<n;i++){const x=a.x+(b.x-a.x)*i/n,y=a.y+(b.y-a.y)*i/n,tx=Math.floor(x),ty=Math.floor(y);
  if(solidSight(tx,ty)){const j=ty*M.W+tx;if(M.walls==='thick'&&M.sp[j]!==4&&!M.ob[j])return 2;r=1;}}return r;}
const voiceLOS=(a,b)=>voiceWall(a,b)===0;
// how loud a player's voice is to me right now: {g: 0..1, f: low-pass Hz, p: pan -1..1}
function voiceMix(pid){
  const full={g:1,f:12000,p:0};
  if(!V||!V.roles||V.ph==='result'||V.res)return full;
  const me=NET.me,ra=V.roles[me],rb=V.roles[pid];
  if(!ra||!rb)return full;
  if(ra==='seeker'&&rb==='seeker')return full; // the seekers' own channel
  const A=PRED,B=RP[pid]||V.ents[pid];if(!A||!B)return {g:0,f:12000,p:0};
  if(isUp(A.x)!==isUp(B.x))return {g:0,f:12000,p:0};
  const d=Math.hypot(B.x-A.x,B.y-A.y);if(d>=CFG.voiceR)return {g:0,f:12000,p:0};
  let g=Math.pow(1-d/CFG.voiceR,1.2),f=11000;
  const wl=voiceWall(A,B);if(wl===2)return {g:0,f:12000,p:0};if(wl===1){g*=0.5;f=650;}
  const rel=Math.atan2(B.y-A.y,B.x-A.x)-myAng;
  return {g:Math.min(1,g*1.15),f,p:Math.max(-0.85,Math.min(0.85,Math.sin(rel)))};
}
function voiceTick(){
  if(!VOICE.on)return;const c=AU.ctx,T=now();
  // one route per player: keep the chosen one unless it has gone quiet while the other carries sound
  VOICE.pick=VOICE.pick||new Map();const best=new Map();
  for(const [k,p] of VOICE.peers)if(p.pid){const cur=VOICE.pick.get(p.pid),cp=cur&&VOICE.peers.get(cur);
    if(!cp){VOICE.pick.set(p.pid,k);best.set(p.pid,p);continue;}
    if(cp!==p&&(cp.recent||0)<1&&(p.recent||0)>5)VOICE.pick.set(p.pid,k);
    best.set(p.pid,VOICE.peers.get(VOICE.pick.get(p.pid)));}
  for(const p of VOICE.peers.values()){
    const m=p.pid&&best.get(p.pid)===p?voiceMix(p.pid):{g:0,f:12000,p:0};
    if(c){const t=c.currentTime;p.g.gain.setTargetAtTime(m.g,t,0.08);p.lp.frequency.setTargetAtTime(m.f,t,0.08);if(p.pan)p.pan.pan.setTargetAtTime(m.p,t,0.1);}
    p.an.getByteTimeDomainData(p.buf);let s=0;for(let i=0;i<p.buf.length;i+=4){const v=p.buf[i]-128;s+=v*v;}
    p.level=Math.sqrt(s/(p.buf.length/4));p.recent=Math.max(p.level,(p.recent||0)*0.995);if(p.level>6)p.talk=T;p.heard=m.g;
  }
  if(VOICE.an&&!VOICE.muted){const b=new Uint8Array(512);VOICE.an.getByteTimeDomainData(b);let s=0;for(let i=0;i<b.length;i+=4){const v=b[i]-128;s+=v*v;}VOICE.lvl=Math.sqrt(s/128);}else VOICE.lvl=0;
}
// who is talking: lobby list for everyone; in game a seeker sees their partner, nobody sees the hider's mouth move
function voiceTalking(pid){for(const p of VOICE.peers.values())if(p.pid===pid&&now()-p.talk<0.35)return true;return pid===NET.me&&VOICE.lvl>6&&!VOICE.muted;}
function voiceUI(){
  const b=$('btnVoice'),st=$('voiceSt'),mic=$('btnMic');if(!b)return;
  const n=new Set([...VOICE.peers.values()].map(p=>p.pid).filter(Boolean)).size;
  b.textContent=!VOICE.on?'🎙 Join voice chat':VOICE.err==='mic'?'🎧 Listening only':VOICE.muted?'🔇 Mic muted (tap to unmute)':'🎙 Mic on (tap to mute)';
  b.classList.toggle('on',VOICE.on&&!VOICE.muted);
  st.textContent=!VOICE.on?(NET.local||NET.solo?'Voice chat needs friends on their own devices.':'Talk to each other while you play. Seekers always hear each other; the hider only hears seekers up close.')
    :`Voice on · ${n} other${n===1?'':'s'} connected${VOICE.err==='mic'?' · no microphone':''}`;
  if(mic){mic.classList.toggle('hidden',!VOICE.on||!VOICE.stream);mic.textContent=VOICE.muted?'🔇 Muted':'🎙 Mic';}
}

// the loading screen: one candle, a plain line saying what's happening, and a way back
function showLoad(t,sub){$('ldTitle').textContent=t;$('ldSub').textContent=sub||'';const el=$('loadScreen');el.classList.remove('hidden','snuff');}
function hideLoad(){$('loadScreen').classList.add('hidden');}
$('ldCancel').onclick=()=>{hideLoad();try{location.href=location.pathname+location.search.replace(/([?&])join=[^&]*&?/,'$1');}catch(e){location.reload();}};
// any error shown on the menu means the attempt is over: take the loading screen down
try{new MutationObserver(()=>{if($('menuErr').textContent.trim())hideLoad();}).observe($('menuErr'),{childList:true,characterData:true,subtree:true});}catch(e){}
document.body.classList.toggle('ears',typeof screen==='string'?(screen==='menu'||screen==='lobby'):true);

// the round in numbers: when each candle went out, and how the seekers' checks went
function roundSummary(m){
  const st=m.st;if(!st)return '';
  const sn=st.snuff.length?st.snuff.map(([t,ri,w])=>`${esc(M&&M.rooms[ri]?THEMES[M.rooms[ri].t].n:'?')}${w>1?' (×2)':''} <b>${fmt(t)}</b>`).join(' · '):'none';
  const ck=Object.keys(st.ck).map(id=>{const [n,miss]=st.ck[id];return `${esc((V&&V.names[id])||'Seeker')}: <b>${n}</b> check${n===1?'':'s'}, ${miss} wrong`;}).join(' · ')||'no checks';
  const lay=(st.lay||[]).length?st.lay.map(([t,i,ok])=>`${RELN[i]}${ok?'':' (wrong, bell)'} <b>${fmt(t)}</b>`).join(' · '):'none';
  const th=m.obj&&CFG.thing?`<div><span>The Thing</span>found the hider ${st.th||0}×, knocked down seekers ${st.ts||0}×</div>`:'';
  const walls=(st.walls||[]).length?st.walls.map(([t,r])=>`${M&&M.rooms[r]?THEMES[M.rooms[r].t].n:'a wall'} <b>${fmt(t)}</b>`).join(' · '):'none';
  return `<div class="rsum">${m.obj==='faces'||m.obj==='faces3'?`<div><span>Walls smiling</span>${walls}</div>`:m.obj==='rite'?`<div><span>Relics laid</span>${lay}</div>`:`<div><span>Candles out</span>${sn}</div>`}<div><span>Seekers</span>${ck}</div>${th}</div>`;
}

/* The second voice route: direct calls through the same server the game's Route A uses. Some networks block
   Route B (the one voice used to rely on), so a player could play but not talk. Now everyone also calls everyone
   this way; whichever route actually carries sound is the one you hear. */
const vpid=id=>PREFIX+NET.code+'-v-'+String(id).replace(/[^a-z0-9_-]/gi,'');
function voiceOut(){if(VOICE.stream)return VOICE.stream;if(!VOICE.silent&&AU.ctx){try{VOICE.silent=AU.ctx.createMediaStreamDestination().stream;}catch(e){}}return VOICE.silent;}
function voicePeerStart(tries=0){
  if(!VOICE.on||VOICE.pj||!window.Peer||NET.local||NET.solo)return;
  let p;try{p=new Peer(vpid(NET.me),peerOpts());}catch(e){return;}
  VOICE.pj=p;
  p.on('open',()=>voiceDial());
  p.on('call',call=>{const out=voiceOut();try{out?call.answer(out):call.answer();}catch(e){}voiceHook(call,(call.metadata||{}).pid);});
  p.on('disconnected',()=>{try{p.reconnect();}catch(e){}});
  p.on('error',e=>{if(e.type==='unavailable-id'&&tries<4){try{p.destroy();}catch(_){}VOICE.pj=null;setTimeout(()=>voicePeerStart(tries+1),2500);}});
  clearInterval(VOICE.dialT);VOICE.dialT=setInterval(voiceDial,4000);
}
// the player whose id sorts first places the call; unanswered calls are dropped and tried again
function voiceDial(){
  const p=VOICE.pj;if(!VOICE.on||!p||!p.open)return;const T=now();
  for(const pid of VOICE.roster){if(pid===NET.me||!(NET.me<pid))continue;
    const c=VOICE.calls.get(pid);if(c&&(c._got||T-c._t<9))continue;
    if(c){try{c.close();}catch(e){}VOICE.calls.delete(pid);}
    const out=voiceOut();if(!out)continue;
    let call;try{call=p.call(vpid(pid),out,{metadata:{pid:NET.me}});}catch(e){continue;}
    if(call)voiceHook(call,pid);}
}
function voiceHook(call,pid){
  if(!pid)return;call._t=now();VOICE.calls.set(pid,call);
  call.on('stream',s=>{call._got=1;voiceAttach('pj:'+pid,pid,s);});
  const gone=()=>{if(VOICE.calls.get(pid)===call)VOICE.calls.delete(pid);voiceDetach('pj:'+pid);};
  call.on('close',gone);call.on('error',gone);
}
