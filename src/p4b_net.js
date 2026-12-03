const TOK=(()=>{const mk=()=>'t'+Math.random().toString(36).slice(2,12);try{let t=sessionStorage.getItem('shutters-tok');if(!t){t=mk();sessionStorage.setItem('shutters-tok',t);}return t;}catch(e){return mk();}})();
const NET={host:false,me:null,code:null,local:false,conns:new Map(),hostConn:null,lastHost:0,seen:{}};
// messages that arrive before anyone is listening are queued, not dropped
function mkConn(id,send){const c={id,send,sendFast:x=>c.send(x),_d:null,_c:null,_q:[],closed:false,onData(f){c._d=f;while(c._q.length)f(c._q.shift());},onClose(f){c._c=f;},_data(x){if(c._d)c._d(x);else c._q.push(x);},_close(){if(c.closed)return;c.closed=true;c._c&&c._c();}};return c;}
const URLP=new URLSearchParams(location.search),VIA=URLP.get('via');
/* ---------- the fast lane ----------
   Position updates (20 a second) and player inputs go on a second channel that never waits for a lost
   packet: if one goes missing, the next one is only 50ms behind it anyway. Everything that must arrive
   (a catch, a candle lit, the round ending) stays on the normal, reliable channel. Both ends open the
   same pre-agreed channel, so no extra handshake is needed; until it's open, everything uses the reliable one. */
function attachFast(c,pc){
  try{
    if(!c||c.fast||!pc||!pc.createDataChannel||URLP.get('nofast'))return;
    const ch=pc.createDataChannel('hm-fast',{negotiated:true,id:900,ordered:false,maxRetransmits:0});
    c.fast=ch;c.pc=pc;c.fastOk=false;
    // only trust the lane once the other side has spoken on it (an older version of the game won't have it)
    const hi=()=>{if(c.fastOk||c.closed)return;if(ch.readyState==='open')try{ch.send('{"t":"_fh"}');}catch(e){}setTimeout(hi,400);};
    ch.onopen=hi;if(ch.readyState==='open')hi();
    ch.onmessage=ev=>{let d;try{d=JSON.parse(ev.data);}catch(e){return;}if(!c.fastOk){c.fastOk=true;try{ch.send('{"t":"_fh"}');}catch(e){}}if(d&&d.t==='_fh')return;c._data(d);};
    c.sendFast=x=>{if(c.fastOk&&ch.readyState==='open'){try{ch.send(JSON.stringify(x));return;}catch(e){}}c.send(x);};
  }catch(e){console.warn('fast lane',e);}
}
// is this connection going through the relay? (asks the browser which route it picked)
async function relayed(pc){
  try{const st=await pc.getStats();let pair=null;const loc={};
    st.forEach(r=>{if(r.type==='candidate-pair'&&r.nominated&&r.state==='succeeded')pair=pair&&pair.bytesReceived>r.bytesReceived?pair:r;if(r.type==='local-candidate')loc[r.id]=r;});
    return !!(pair&&loc[pair.localCandidateId]&&loc[pair.localCandidateId].candidateType==='relay');}catch(e){return null;}
}
/* testing aid: ?lag=250&loss=0.05 makes this player's link to the host behave like a long, lossy one.
   On the reliable channel a lost message holds up everything behind it (that's how it really behaves);
   on the fast lane a lost message is simply gone. */
const SIMLAG=+(URLP.get('lag')||0)/1000,SIMLOSS=+(URLP.get('loss')||0);
function simLink(c){
  if(!SIMLAG&&!SIMLOSS)return c;
  const one=()=>SIMLAG/2*(0.85+Math.random()*0.3);
  let relFree=0;const rel=(fn)=>{let t=performance.now()/1000+one();if(Math.random()<SIMLOSS)t+=SIMLAG+0.2;t=Math.max(t,relFree);relFree=t;setTimeout(fn,(t-performance.now()/1000)*1000);};
  const fast=(fn)=>{if(Math.random()<SIMLOSS)return;setTimeout(fn,one()*1000);};
  const send=c.send,sendFast=c.sendFast,data=c._data;
  c.send=x=>rel(()=>send(x));c.sendFast=x=>{const viaFast=c.fastOk&&c.fast.readyState==='open';(viaFast?fast:rel)(()=>sendFast(x));};
  c._data=x=>{(x&&(x.t==='s'||x.t==='po')&&c.fastOk?fast:rel)(()=>data(x));};
  return c;
}
const PEER_OPTS=(()=>{const h=URLP.get('peerhost');if(!h)return {};const [host,port]=h.split(':');return {host,port:+(port||443),path:'/',secure:!/^(localhost|127\.)/.test(host)};})();
const NOSTR_CFG={appId:'shutters-cd-v1',identity:'none'};if(URLP.get('relay'))NOSTR_CFG.relayConfig={urls:[URLP.get('relay')]};
/* optional relay (TURN) server: when a network blocks direct connections, traffic goes through it instead.
   Saved per device; an invite link can carry it (?turn=...), so coworkers get it by opening the link. */
const TURN={urls:'',user:'',pass:''};
try{Object.assign(TURN,JSON.parse(localStorage.getItem('shutters-turn')||'{}'));}catch(e){}
try{const t=URLP.get('turn');if(t){Object.assign(TURN,JSON.parse(decodeURIComponent(escape(atob(t)))));localStorage.setItem('shutters-turn',JSON.stringify(TURN));}}catch(e){}
// the game's own relay (Metered Open Relay), used by everyone automatically. Relay details typed into Settings take over from it.
const BUILTIN_TURN=[{urls:['turn:global.relay.metered.ca:80','turn:global.relay.metered.ca:80?transport=tcp','turn:global.relay.metered.ca:443','turns:global.relay.metered.ca:443?transport=tcp'],
  username:'6417f9a95f349ce001848cd7',credential:'1U+8vUkP+CN3ZymG'}];
const turnList=()=>{const u=String(TURN.urls||'').split(/[\s,]+/).filter(x=>/^turns?:/i.test(x));return u.length?[{urls:u,username:TURN.user||'',credential:TURN.pass||''}]:BUILTIN_TURN;};
const customTurn=()=>String(TURN.urls||'').split(/[\s,]+/).some(x=>/^turns?:/i.test(x));
const STUN=[{urls:'stun:stun.relay.metered.ca:80'},{urls:'stun:stun.l.google.com:19302'},{urls:'stun:stun.cloudflare.com:3478'}];
const iceCfg=()=>({iceServers:[...STUN,...turnList()]});
const peerOpts=()=>Object.assign({},PEER_OPTS,{config:iceCfg()});
const nostrCfg=()=>Object.assign({},NOSTR_CFG,turnList().length?{turnConfig:turnList()}:{});
const turnParam=()=>customTurn()?btoa(unescape(encodeURIComponent(JSON.stringify(TURN)))):'';
// connection check: can we reach each matchmaking route, and which kinds of connection does this network allow?
async function netCheck(out){
  const row=(k,txt)=>{out[k]=txt;out.upd&&out.upd();};
  row('a','…');row('b','…');row('d','…');row('r','…');
  // route A
  (async()=>{if(!window.Peer){row('a','fail');return;}
    try{const p=new Peer(peerOpts());const t=setTimeout(()=>{row('a','fail');try{p.destroy();}catch(e){}},9000);
      p.on('open',()=>{clearTimeout(t);row('a','ok');setTimeout(()=>{try{p.destroy();}catch(e){}},300);});p.on('error',()=>{clearTimeout(t);row('a','fail');});}catch(e){row('a','fail');}})();
  // route B
  (async()=>{if(!window.Trystero){row('b','fail');return;}
    try{const room=Trystero.joinRoom(nostrCfg(),'netcheck-'+Math.random().toString(36).slice(2,8));let n=0;
      const iv=setInterval(()=>{n++;let ok=false;try{ok=Object.values(Trystero.getRelaySockets()||{}).some(w=>w&&w.readyState===1);}catch(e){}
        if(ok||n>18){clearInterval(iv);row('b',ok?'ok':'fail');setTimeout(()=>{try{room.leave();}catch(e){}},300);}},500);}catch(e){row('b','fail');}})();
  // what this network allows: srflx = direct connections across the internet, relay = TURN works
  try{const pc=new RTCPeerConnection(iceCfg());pc.createDataChannel('x');let srflx=false,relay=false;
    pc.onicecandidate=ev=>{const c=ev.candidate&&ev.candidate.candidate||'';if(/ typ srflx/.test(c))srflx=true;if(/ typ relay/.test(c))relay=true;};
    await pc.setLocalDescription(await pc.createOffer());
    await new Promise(r=>{const t=setTimeout(r,6000);pc.onicegatheringstatechange=()=>{if(pc.iceGatheringState==='complete'){clearTimeout(t);r();}};});
    row('d',srflx?'ok':'fail');row('r',relay?'ok':'fail');pc.close();
  }catch(e){row('d','fail');}
}
const useP=!VIA||VIA==='peer',useN=!VIA||VIA==='nostr';
NET.st={};NET.why={};
function netUpd(){
  if(!NET.host||NET.local)return;
  const v=Object.values(NET.st),ok=v.includes('ok'),pend=v.includes('connecting');
  const dot=k=>NET.st[k]==='ok'?'✓':NET.st[k]==='fail'?'✗':NET.st[k]?'…':'–';
  const detail=`<span class="small" style="opacity:.7">Route A ${dot('peer')} · Route B ${dot('nostr')}</span>`;
  $('lobMode').innerHTML=ok?`<span style="color:var(--hider)">Ready</span>: friends open this page and enter the code<br>${detail}`
    :pend?`Connecting to the matchmaking servers…<br>${detail}`
    :`<span style="color:var(--seeker)">Couldn't reach the matchmaking servers.</span> Check the internet connection (try mobile data or another Wi-Fi), then Leave and create again.<br>${detail}`;
}
function hostOpen(code,local,ok,err){
  if(local){
    const bc=new BroadcastChannel('shutters-'+code),map=new Map();
    bc.onmessage=ev=>{const m=ev.data;if(!m||m.to!=='host')return;
      if(m.k==='join'){if(map.has(m.from))return;const c=mkConn(m.from,x=>bc.postMessage({k:'msg',to:m.from,m:x}));map.set(m.from,c);onClientConn(c);}
      else if(m.k==='msg'){const c=map.get(m.from);c&&c._data(m.m);}
      else if(m.k==='bye'){const c=map.get(m.from);if(c){map.delete(m.from);c._close();}}};
    ok();return;
  }
  // Route A: PeerJS cloud server
  if(useP){
    if(!window.Peer){NET.st.peer='fail';}
    else try{
      NET.st.peer='connecting';const p=new Peer(PREFIX+code,peerOpts());NET.peer=p;
      p.on('open',()=>{NET.st.peer='ok';netUpd();});
      p.on('connection',dc=>{
        const c=mkConn('p:'+dc.peer,x=>{try{dc.send(x);}catch(e){}});
        dc.on('open',()=>attachFast(c,dc.peerConnection));
        dc.on('data',d=>c._data(d));dc.on('close',()=>c._close());dc.on('error',()=>c._close());onClientConn(c);});
      p.on('disconnected',()=>{try{p.reconnect();}catch(e){}});
      p.on('error',e=>{if(e.type==='peer-unavailable')return;console.warn('PeerJS',e.type);NET.why.peer=e.type;if(NET.st.peer!=='ok'||e.type==='network')NET.st.peer='fail';netUpd();});
    }catch(e){NET.st.peer='fail';}
  }
  // Route B: Trystero over public Nostr relays
  if(useN){
    if(!window.Trystero){NET.st.nostr='fail';}
    else try{
      NET.st.nostr='connecting';const room=Trystero.joinRoom(nostrCfg(),code),act=room.makeAction('m'),map=new Map();NET.room=room;
      const iam=id=>{act.send({t:'_host'},{target:id}).catch(()=>{});};
      room.onPeerJoin(({peerId})=>{NET.st.nostr='ok';netUpd();iam(peerId);setTimeout(()=>iam(peerId),1200);});
      act.onMessage((d,{peerId})=>{
        if(!d||typeof d!=='object')return;
        if(d.t==='_who'){iam(peerId);return;}
        let c=map.get(peerId);
        if(!c){if(d.t!=='hello')return;c=mkConn('n:'+peerId,x=>{act.send(x,{target:peerId}).catch(()=>{});});
          try{const pr=(room.getPeers()||{})[peerId];attachFast(c,pr&&(pr.connection||pr));}catch(e){}
          map.set(peerId,c);onClientConn(c);}
        c._data(d);
      });
      room.onPeerLeave(({peerId})=>{const c=map.get(peerId);if(c){map.delete(peerId);c._close();}});
      if(room.onError)room.onError(e=>console.warn('Trystero',e));
      // route B counts as up once any relay socket is open
      const chk=setInterval(()=>{try{const socks=Object.values(Trystero.getRelaySockets()||{});
        if(socks.some(w=>w&&w.readyState===1)){NET.st.nostr='ok';netUpd();clearInterval(chk);}}catch(e){}},500);
      setTimeout(()=>clearInterval(chk),20000);
    }catch(e){console.warn(e);NET.st.nostr='fail';}
  }
  setTimeout(()=>{for(const k in NET.st)if(NET.st[k]==='connecting')NET.st[k]='fail';netUpd();},20000);
  ok();
}
function clientOpen(code,local,ok,err,status){
  if(local){
    const me='p'+Math.random().toString(36).slice(2,8),bc=new BroadcastChannel('shutters-'+code);
    const c=mkConn('host',x=>bc.postMessage({k:'msg',to:'host',from:me,m:x}));
    bc.onmessage=ev=>{const m=ev.data;if(m&&m.to===me&&m.k==='msg')c._data(m.m);};
    addEventListener('beforeunload',()=>bc.postMessage({k:'bye',to:'host',from:me}));
    bc.postMessage({k:'join',to:'host',from:me});ok(c);return;
  }
  let done=false,peer=null,room=null,peerErr='';
  const win=(c,via)=>{if(done)return;done=true;clearTimeout(to);NET.via=via;
    if(via!=='peer'&&peer)try{peer.destroy();}catch(e){}
    if(via!=='nostr'&&room)try{room.leave();}catch(e){}
    NET.peer=via==='peer'?peer:null;NET.room=via==='nostr'?room:null;ok(c);};
  const to=setTimeout(()=>{if(done)return;done=true;try{peer&&peer.destroy();}catch(e){}try{room&&room.leave();}catch(e){}
    err(peerErr==='peer-unavailable'||(!peerErr&&useN)?`No game found with code ${code}. Check the code is right and the host is still in the lobby.`
      :`Couldn't connect (${peerErr||'no route'}). Check the internet connection, or try mobile data / another Wi-Fi.`);},20000);
  if(useP&&window.Peer){
    try{
      peer=new Peer(peerOpts());
      peer.on('open',()=>{
        const dc=peer.connect(PREFIX+code,{serialization:'json',reliable:true}),c=mkConn('host',x=>{try{dc.send(x);}catch(e){}});
        dc.on('open',()=>{attachFast(c,dc.peerConnection);win(simLink(c),'peer');});dc.on('data',d=>c._data(d));dc.on('close',()=>c._close());
      });
      peer.on('error',e=>{peerErr=e.type;console.warn('PeerJS',e.type);});
    }catch(e){peerErr='blocked';}
  }
  if(useN&&window.Trystero){
    try{
      room=Trystero.joinRoom(nostrCfg(),code);const act=room.makeAction('m');let hostPeer=null,c=null;
      room.onPeerJoin(({peerId})=>{if(!hostPeer)act.send({t:'_who'},{target:peerId}).catch(()=>{});});
      act.onMessage((d,{peerId})=>{
        if(!d||typeof d!=='object')return;
        if(d.t==='_host'&&!hostPeer&&!done){hostPeer=peerId;c=mkConn('host',x=>{act.send(x,{target:hostPeer}).catch(()=>{});});
          try{const pr=(room.getPeers()||{})[hostPeer];attachFast(c,pr&&(pr.connection||pr));}catch(e){}
          win(simLink(c),'nostr');return;}
        if(peerId===hostPeer&&c&&d.t!=='_host')c._data(d);
      });
      room.onPeerLeave(({peerId})=>{if(peerId===hostPeer&&c)c._close();});
      if(room.onError)room.onError(e=>console.warn('Trystero',e));
    }catch(e){console.warn(e);}
  }
  if(!(useP&&window.Peer)&&!(useN&&window.Trystero)){clearTimeout(to);err('The connection code didn\'t load. Try refreshing the page.');}
}
addEventListener('beforeunload',()=>{try{NET.peer&&NET.peer.destroy();}catch(e){}try{NET.room&&NET.room.leave();}catch(e){}});

/* ---------- public games list ----------
   Hosts who tick "List publicly" sit in a shared room on the same free relays and tell anyone browsing
   their code, host name and how many players they have. No server needed. */
const PUB={room:null,act:null,on:false};
const pubAd=()=>({t:'ad',code:NET.code,host:(H.players[0]||{}).name||'Host',n:H.players.length,open:!H.game&&H.players.length<3});
function pubSet(on){
  if(on===PUB.on)return;PUB.on=on;
  if(!on){try{PUB.act&&PUB.act.send(Object.assign(pubAd(),{open:false})).catch(()=>{});}catch(e){}setTimeout(()=>{try{PUB.room&&PUB.room.leave();}catch(e){}PUB.room=null;PUB.act=null;},400);return;}
  if(!window.Trystero||NET.local)return;
  try{const room=Trystero.joinRoom(nostrCfg(),'public-lobby-v1'),act=room.makeAction('ad');PUB.room=room;PUB.act=act;
    room.onPeerJoin(({peerId})=>act.send(pubAd(),{target:peerId}).catch(()=>{}));
    act.onMessage((d,{peerId})=>{if(d&&d.t==='q')act.send(pubAd(),{target:peerId}).catch(()=>{});});}catch(e){console.warn(e);}
}
function pubUpdate(){if(PUB.on&&PUB.act)PUB.act.send(pubAd()).catch(()=>{});}
function pubBrowse(onAd){
  if(!window.Trystero)return null;
  const room=Trystero.joinRoom(nostrCfg(),'public-lobby-v1'),act=room.makeAction('ad');
  act.onMessage((d,{peerId})=>{if(d&&d.t==='ad')onAd(d,peerId);});
  room.onPeerJoin(({peerId})=>act.send({t:'q'},{target:peerId}).catch(()=>{}));
  room.onPeerLeave(({peerId})=>onAd(null,peerId));
  return room;
}
