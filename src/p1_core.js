{
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const now=()=>performance.now()/1000;
const PREFIX='shutters-cd-v1-';
const TOUCH=/[?&]touch\b/.test(location.search)||matchMedia('(pointer:coarse)').matches;
if(TOUCH)document.body.classList.add('touch');
const FAST=/[?&]fast\b/.test(location.search);
// game rules (the host can change hide/seek/torch battery in the lobby; they are sent to everyone each round)
const CFG={hide:25,seek:180,result:10,battery:100,drain:0.3,missCost:15,candles:4,candlesNeed:4,lightTime:5,voiceR:9,strikeR:9,screamCd:15,screamR:6,saltCd:20,saltMax:3,reach:3,taunt1:15,tauntEvery:25,wobCd:6,
  houndFirst:30,houndCd:45,houndSpeed:5,howl:4,revealFirst:30,revealCd:45,revealDur:4,
  cloakFirst:15,cloakCd:35,cloakDur:5,seekPower:'mimic',obj:'candles',thing:0,riteEsc:60,tod:'day',mimicCd:30,mimicMax:40,rotR:3,flash:1.1,chaseLock:6,chaseStun:2,chaseRun:4,curiosities:4,
  hSpeed:3.8,sneak:1.8,sSpeed:3.6,R:0.28,tag:0.62,doorT:4,doorCd:3,maxClosed:2,pingCd:1.2,pingDur:3,
  torch:8,amb:4.6,hAmb:3.2,sprintMul:1.6,sprint:{seeker:5,hider:3.5},sprintCd:{seeker:15,hider:12},M:2,
  WH:1.5,EYE:0.5,seekEye:0.94,STEP:0.18,DOORH:1.05};
if(FAST)Object.assign(CFG,{hide:3,seek:10,result:3,houndFirst:0,revealFirst:0,cloakFirst:0});
// this device's own settings
const SET={sens:1,invert:false,music:0.7,sfx:0.9,gfx:'3d'};
try{Object.assign(SET,JSON.parse(localStorage.getItem('shutters-settings')||'{}'));}catch(e){}
const saveSet=()=>{try{localStorage.setItem('shutters-settings',JSON.stringify(SET));}catch(e){}};
// phone vibration (Android; iPhones ignore it). ms, or a pattern
const buzz=p=>{try{if(SET.buzz!==false&&navigator.vibrate&&TOUCH)navigator.vibrate(p);}catch(e){}};
/* ---------- audio (all synthesised, no files) ---------- */
const AU={ctx:null,muted:false,heard:new Set(),nextNote:0,nextBeat:0,nextStep:0};
try{AU.muted=localStorage.getItem('shutters-muted')==='1';}catch(e){}
// iPhones: play as "media" so the silent switch doesn't mute the game, and wake the sound back up after the phone was locked
function audioUnlockIOS(){
  try{if(navigator.audioSession)navigator.audioSession.type='playback';}catch(e){}
  if(AU.tag)return;
  // a quiet looping media element: on iPhones this lets the game's sound play even with the silent switch on
  try{const a=document.createElement('audio');a.setAttribute('playsinline','');a.loop=true;a.volume=0.01;
    a.src='data:audio/wav;base64,UklGRmQGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YUAGAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA';
    AU.tag=a;const p=a.play();if(p&&p.catch)p.catch(()=>{});}catch(e){AU.tag=true;}
}
function auInit(){
  audioUnlockIOS();
  if(AU.ctx){if(AU.ctx.state!=='running')AU.ctx.resume().catch(()=>{});return;}
  let c;try{c=new(window.AudioContext||window.webkitAudioContext)();}catch(e){return;}
  try{c.resume().catch(()=>{});}catch(e){}
  // a tiny silent sound started inside the tap: older iPhones only unlock audio this way
  try{const o=c.createBufferSource();o.buffer=c.createBuffer(1,1,22050);o.connect(c.destination);o.start(0);}catch(e){}
  AU.ctx=c;AU.master=c.createGain();AU.master.gain.value=AU.muted?0:0.9;AU.master.connect(c.destination);
  AU.music=c.createGain();AU.music.gain.value=0;AU.music.connect(AU.master);
  AU.sfx=c.createGain();AU.sfx.gain.value=SET.sfx;AU.sfx.connect(AU.master);
  const b=c.createBuffer(1,c.sampleRate,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;AU.noiseBuf=b;
  const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=300;lp.Q.value=5;lp.connect(AU.music);
  const lfo=c.createOscillator(),lg=c.createGain();lfo.frequency.value=0.06;lg.gain.value=160;lfo.connect(lg);lg.connect(lp.frequency);lfo.start();
  for(const [f,det,v] of [[55,0,.07],[55,8,.07],[82.4,-6,.045]]){const o=c.createOscillator(),g=c.createGain();o.type='sawtooth';o.frequency.value=f;o.detune.value=det;g.gain.value=v;o.connect(g);g.connect(lp);o.start();}
  AU.delay=c.createDelay();AU.delay.delayTime.value=0.45;const fb=c.createGain();fb.gain.value=0.4;AU.delay.connect(fb);fb.connect(AU.delay);AU.delay.connect(AU.music);
  AU.mel=c.createGain();AU.mel.gain.value=1;AU.mel.connect(AU.music);AU.mel.connect(AU.delay);
  musicFor(screen);
}
function musicFor(name){if(!AU.ctx)return;AU.music.gain.setTargetAtTime((name==='game'?0.6:0.15)*SET.music,AU.ctx.currentTime,0.8);AU.sfx.gain.value=SET.sfx;}
function tone(f,dur,o={}){
  if(!AU.ctx||AU.muted)return;const c=AU.ctx,t=c.currentTime+(o.at||0),osc=c.createOscillator(),g=c.createGain();
  osc.type=o.type||'sine';osc.frequency.setValueAtTime(f,t);if(o.slide)osc.frequency.exponentialRampToValueAtTime(Math.max(20,f+o.slide),t+dur);
  g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(0.0002,o.vol||0.2),t+(o.att||0.01));g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
  osc.connect(g);
  if(o.pan&&!o.dest&&c.createStereoPanner){const pn=c.createStereoPanner();pn.pan.value=Math.max(-1,Math.min(1,o.pan));g.connect(pn);pn.connect(AU.sfx);}else g.connect(o.dest||AU.sfx);
  osc.start(t);osc.stop(t+dur+0.05);
}
function noise(dur,o={}){
  if(!AU.ctx||AU.muted)return;const c=AU.ctx,t=c.currentTime+(o.at||0),src=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();
  src.buffer=AU.noiseBuf;f.type=o.type||'lowpass';f.frequency.setValueAtTime(o.freq||1000,t);if(o.to)f.frequency.exponentialRampToValueAtTime(o.to,t+dur);f.Q.value=o.q||1;
  g.gain.setValueAtTime(Math.max(0.0002,o.vol||0.2),t);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
  src.connect(f);f.connect(g);
  if(o.pan&&c.createStereoPanner){const pn=c.createStereoPanner();pn.pan.value=Math.max(-1,Math.min(1,o.pan));g.connect(pn);pn.connect(AU.sfx);}else g.connect(AU.sfx);src.start(t,Math.random()*0.5);src.stop(t+dur+0.05);
}
// the seeker's scream: a distorted, wavering shriek over a low growl. v = loudness 0-1, big = the jumpscare version
function scream(v,pan,big){
  if(!AU.ctx||AU.muted||v<=0.01)return;const c=AU.ctx,t=c.currentTime,dur=big?1.9:1.4;
  const out=c.createGain();out.gain.setValueAtTime(0.0001,t);const pk=(big?0.5:0.38)*v;out.gain.exponentialRampToValueAtTime(pk,t+0.05);out.gain.setValueAtTime(pk,t+dur*0.6);out.gain.exponentialRampToValueAtTime(0.0001,t+dur);
  let dest=AU.sfx;if(pan&&c.createStereoPanner){const pn=c.createStereoPanner();pn.pan.value=Math.max(-1,Math.min(1,pan));pn.connect(AU.sfx);dest=pn;}
  const ws=c.createWaveShaper(),cv=new Float32Array(1024);for(let i=0;i<1024;i++){const x=i/512-1;cv[i]=Math.tanh(x*6);}ws.curve=cv;
  const bp=c.createBiquadFilter();bp.type='peaking';bp.frequency.value=2200;bp.gain.value=9;
  ws.connect(bp);bp.connect(out);out.connect(dest);
  const vib=c.createOscillator(),vg=c.createGain();vib.frequency.value=big?11:8.5;vg.gain.value=big?60:40;vib.connect(vg);vib.start(t);vib.stop(t+dur);
  for(const [f0,f1,f2,vol] of [[380,880,520,.35],[402,935,545,.3],[760,1720,1050,.12]]){
    const o=c.createOscillator(),g=c.createGain();o.type='sawtooth';
    o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+0.16);o.frequency.setValueAtTime(f1,t+dur*0.5);o.frequency.exponentialRampToValueAtTime(f2,t+dur);
    vg.connect(o.frequency);g.gain.value=vol;o.connect(g);g.connect(ws);o.start(t);o.stop(t+dur);}
  // growl underneath, with a fast flutter
  const gr=c.createGain(),trem=c.createOscillator(),tg=c.createGain();gr.gain.value=0.25;trem.frequency.value=27;tg.gain.value=0.25;trem.connect(tg);tg.connect(gr.gain);trem.start(t);trem.stop(t+dur);
  for(const f of [68,73.5]){const o=c.createOscillator();o.type='square';o.frequency.setValueAtTime(f,t);o.frequency.linearRampToValueAtTime(f*0.8,t+dur);o.connect(gr);o.start(t);o.stop(t+dur);}
  gr.connect(ws);
  // breath
  const src=c.createBufferSource(),nf=c.createBiquadFilter(),ng=c.createGain();src.buffer=AU.noiseBuf;nf.type='bandpass';nf.frequency.value=2600;nf.Q.value=1.2;ng.gain.value=0.5;
  src.connect(nf);nf.connect(ng);ng.connect(ws);src.start(t,Math.random()*0.3);src.stop(t+dur);
}
const SFX={
  salt:()=>{noise(0.25,{type:'highpass',freq:3000,vol:.25});tone(1568,0.6,{vol:.12,at:.05});tone(2093,0.9,{vol:.1,at:.18});},
  slam:(v,pan)=>{noise(0.3,{vol:.7*v,freq:2200,to:150,pan});tone(75,0.35,{type:'square',vol:.3*v,slide:-35});noise(0.45,{type:'bandpass',freq:3200,q:3,vol:.12*v,at:.04});},
  creak:v=>{tone(170,0.55,{type:'sawtooth',vol:.07*v,slide:140,att:.08});tone(260,0.35,{type:'sawtooth',vol:.05*v,slide:-90,at:.2});noise(0.07,{type:'bandpass',freq:700,vol:.35*v,at:.02});},
  step:(v,pan)=>noise(0.07,{type:'bandpass',freq:420+Math.random()*200,q:2,vol:.35*v,pan}),
  whoosh:v=>noise(0.45,{type:'bandpass',freq:350,to:2600,q:1.5,vol:.35*v}),
  ping:()=>{tone(1047,0.25,{vol:.16});tone(1568,0.4,{vol:.13,at:.12});},
  beep:()=>tone(660,0.13,{type:'square',vol:.07}),
  horn:()=>{tone(110,1.1,{type:'sawtooth',vol:.16,att:.05});tone(164.8,1.1,{type:'sawtooth',vol:.1,att:.05});noise(0.6,{freq:500,vol:.1});},
  beat:v=>{tone(62,0.16,{vol:.55*v,slide:-22});tone(56,0.16,{vol:.38*v,slide:-18,at:.19});},
  win:()=>[523,659,784,1047].forEach((f,i)=>tone(f,0.5,{type:'triangle',vol:.14,at:i*.11})),
  lose:()=>[392,330,262,196].forEach((f,i)=>tone(f,0.55,{type:'triangle',vol:.14,at:i*.14})),
  click:()=>tone(880,0.05,{type:'square',vol:.04}),
  // a real howl: the voice climbs, holds with a wavering throat, then sinks away; a second voice joins a beat later; it echoes round the house
  howl:(v,pan)=>{if(!AU.ctx||AU.muted)return;const c=AU.ctx,t0=c.currentTime,out=c.createGain();out.gain.value=0.9*v;
    let dst=AU.sfx;if(pan&&c.createStereoPanner){const p=c.createStereoPanner();p.pan.value=Math.max(-1,Math.min(1,pan));p.connect(AU.sfx);dst=p;}
    const dl=c.createDelay(1),fb=c.createGain(),wet=c.createGain();dl.delayTime.value=0.27;fb.gain.value=0.38;wet.gain.value=0.45;out.connect(dst);out.connect(dl);dl.connect(fb);fb.connect(dl);dl.connect(wet);wet.connect(dst);
    const voice=(at,base,peak,len,vol)=>{const t=t0+at,o=c.createOscillator(),o2=c.createOscillator(),vib=c.createOscillator(),vg=c.createGain(),f1=c.createBiquadFilter(),f2=c.createBiquadFilter(),g=c.createGain(),g2=c.createGain();
      o.type='triangle';o2.type='sawtooth';vib.frequency.setValueAtTime(4.2,t);vib.frequency.linearRampToValueAtTime(6,t+len);vg.gain.setValueAtTime(0,t);vg.gain.linearRampToValueAtTime(peak*0.022,t+len*0.45);
      vib.connect(vg);vg.connect(o.frequency);vg.connect(o2.frequency);
      for(const x of [o,o2]){x.frequency.setValueAtTime(base,t);x.frequency.exponentialRampToValueAtTime(peak,t+len*0.28);x.frequency.setValueAtTime(peak,t+len*0.62);x.frequency.exponentialRampToValueAtTime(base*0.82,t+len);}
      o2.detune.value=7;f1.type='bandpass';f1.frequency.value=peak*1.6;f1.Q.value=1.4;f2.type='lowpass';f2.frequency.setValueAtTime(1400,t);f2.frequency.linearRampToValueAtTime(2600,t+len*0.4);f2.frequency.linearRampToValueAtTime(900,t+len);
      g2.gain.value=0.35;o.connect(f2);o2.connect(g2);g2.connect(f1);f1.connect(f2);f2.connect(g);g.connect(out);
      g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+0.35);g.gain.setValueAtTime(vol,t+len*0.7);g.gain.exponentialRampToValueAtTime(0.0001,t+len);
      for(const x of [o,o2,vib]){x.start(t);x.stop(t+len+0.05);}};
    voice(0,300,560,3.0,0.32);voice(0.55,360,690,2.5,0.16);
    noise(0.5,{type:'bandpass',freq:900,vol:.06*v,pan});noise(2.4,{type:'bandpass',freq:1800,vol:.025*v,at:.3,pan});}, // breath
  snarl:(v,pan)=>{tone(70,0.5,{type:'sawtooth',vol:.18*v,slide:-15,pan});tone(74,0.5,{type:'square',vol:.08*v,slide:-18,pan});noise(0.45,{type:'bandpass',freq:500,q:2,vol:.25*v,pan});},
  pant:(v,pan)=>{noise(0.09,{type:'bandpass',freq:1400,q:1.5,vol:.18*v,pan});noise(0.09,{type:'bandpass',freq:1100,q:1.5,vol:.14*v,at:.14,pan});},
  stomp:(v,pan)=>{tone(48,0.22,{vol:.55*v,slide:-14,pan});noise(0.18,{type:'lowpass',freq:260,vol:.6*v,pan});noise(0.08,{type:'bandpass',freq:900,q:2,vol:.2*v,at:.02,pan});},
  // the Phantom
  scrape:(v,pan)=>{noise(0.55,{type:'bandpass',freq:260,to:140,q:3,vol:.32*v,pan});noise(0.3,{type:'bandpass',freq:900,q:6,vol:.08*v,at:.12,pan});},
  whisper:(v,pan)=>{for(let i=0;i<3;i++)noise(0.16,{type:'bandpass',freq:2600+i*700,q:4,vol:.07*v,at:i*.12,pan});tone(180,0.5,{type:'sine',vol:.04*v,slide:-40,pan});},
  tick:(v,pan)=>{noise(0.03,{type:'bandpass',freq:2800,q:5,vol:.22*v,pan});noise(0.025,{type:'bandpass',freq:1900,q:5,vol:.16*v,at:.07,pan});},
  shriek:(v,pan)=>{tone(880,0.55,{type:'sawtooth',vol:.16*v,slide:620,pan});tone(1310,0.5,{type:'square',vol:.07*v,slide:-300,at:.05,pan});noise(0.5,{type:'highpass',freq:2500,vol:.2*v,pan});tone(70,0.4,{type:'sine',vol:.35*v,slide:-30,at:.35,pan});},
  phase:()=>{noise(0.7,{type:'bandpass',freq:180,to:900,q:2,vol:.22});tone(60,0.7,{type:'sine',vol:.2,slide:30});},
  cloak:()=>{noise(0.9,{type:'bandpass',freq:2600,to:200,q:2,vol:.25});tone(160,0.9,{type:'sawtooth',vol:.08,slide:-110});tone(118,1.1,{type:'triangle',vol:.1,slide:-60,at:.1});},
  uncloak:()=>{noise(0.5,{type:'bandpass',freq:200,to:2400,q:2,vol:.2});tone(90,0.6,{type:'sawtooth',vol:.07,slide:80});},
  burst:()=>{noise(0.5,{type:'lowpass',freq:3000,to:300,vol:.7});tone(130,0.35,{type:'square',vol:.25,slide:-70});for(let i=0;i<5;i++)noise(0.07,{type:'bandpass',freq:1500+i*400,q:3,vol:.25,at:.05+i*.06});},
  stairs:()=>{for(let i=0;i<4;i++)noise(0.06,{type:'bandpass',freq:300+i*40,q:2,vol:.3,at:i*.07});},
  reveal:()=>{tone(220,1.2,{type:'triangle',vol:.12,att:.2});tone(330,1.2,{type:'triangle',vol:.1,att:.3,at:.15});tone(440,1.4,{vol:.08,att:.4,at:.3});},
  miss:(v,pan)=>{tone(110,0.25,{type:'square',vol:.2*v,slide:-40,pan});noise(0.15,{freq:600,vol:.35*v,pan});tone(196,0.4,{type:'sawtooth',vol:.07*v,at:.12,pan});},
  poof:()=>{noise(0.35,{type:'highpass',freq:1500,to:6000,vol:.25});tone(880,0.3,{slide:600,vol:.08,at:.05});},
  taunt:(k,v,pan)=>{
    if(k===0)[880,1046,988,1174,1046].forEach((f,i)=>tone(f,0.13,{type:'triangle',vol:.18*v,at:i*.09,pan}));
    else if(k===1)[1318,1568,1760,1568,1318].forEach((f,i)=>tone(f,0.55,{vol:.13*v,at:i*.22,pan}));
    else if(k===2){tone(330,1.3,{slide:170,vol:.17*v,att:.3,pan});tone(494,1.3,{slide:-130,vol:.09*v,att:.4,pan});}
    else{tone(170,0.55,{type:'sawtooth',vol:.08*v,slide:140,att:.08,pan});for(const a of [.55,.75,.95])noise(0.08,{type:'bandpass',freq:300,vol:.55*v,at:a,pan});}
  }
};
addEventListener('pointerdown',auInit,true);addEventListener('touchstart',auInit,{capture:true,passive:true});addEventListener('touchend',auInit,true);addEventListener('click',auInit,true);addEventListener('keydown',auInit,true);
// coming back to the game after locking the phone or switching apps
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&AU.ctx&&AU.ctx.state!=='running')AU.ctx.resume().catch(()=>{});});
const ROLE={
  hider:{n:'Hider',c:'#5ee6a8',keys:'WASD move · Mouse look · E: become the object you look at, or hold E on a burning candle to snuff it · Q: become something random · Space sprint · Esc frees mouse',
    card:['Your goal: snuff out 4 of the 5 burning candles around the house before time runs out. Hold E (or hold Become) on a candle for 5 seconds.','You stay disguised while you snuff it, but your breath on the flame shows on the seekers map, and every room you darken stays dark.','Between candles, turn into furniture (E on an object) and blend in. Seekers near you can hear you talk.']},
  seeker:{n:'Seeker',c:'#ff5a5a',keys:'WASD move · Mouse look · Click or E: check object · F release the hound · Q mimic an object · Space sprint · Esc frees mouse',
    card:['The hider has to snuff out 4 of the 5 burning candles. Stop them: catch them, or guard the candles until time runs out. Your partner always hears you; the hider only hears you up close.','Aim at anything suspicious (the aim snaps to objects near the middle) and click, or tap the object itself. A wrong guess means a short wait before you can check again, longer if you keep missing.','F: the hound runs to the hider\'s room and howls. Q: mimic an object and lie in wait. Keep still; the hider can\'t tell you from the real thing. With 3 players you hunt as a pair.']}};
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]];}return a;};
const randCode=()=>Array.from({length:4},()=>'ABCDEFGHJKLMNPQRSTUVWXYZ'[Math.random()*24|0]).join('');
