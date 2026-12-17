/* ---------- Outdoors: the Field ----------
   An outdoor map has no ceiling and no upper level: sky above, daylight or moonlight. Tall feather grass covers it.
   The grass sways in the wind and parts around anyone (or anything) moving through it. Standing still in it hides you:
   from a distance only what's above the grass shows. Day or night is the host's choice. The Thing becomes a crawler
   that moves low through the grass: mostly you see the grass part as it comes. */
const isOutdoor=()=>!!(M&&M.outdoor);
const isNight=()=>CFG.tod==='night';
const GRASS_H=0.78,GRASS_R=7.5;
// the grass right round you is trodden down (only on your own screen), so you can see out of it while nobody sees in
const grassFlat=d=>{const k=Math.max(0,Math.min(1,(d-0.8)/2.2));return 0.3+0.7*k*k*(3-2*k);}; // grass height; classic mode draws each clump within this range, and trims beyond it
const inGrass=(x,y)=>{if(!isOutdoor())return false;const i=tileOf(x,y);return M.ft[i]===11&&!M.g[i];};
// host and bots: a still body in the grass can't be seen beyond arm's reach; a moving one, only fairly close
function grassHides(target,observer){
  if(!isOutdoor()||target.m===undefined||!inGrass(target.x,target.y))return false;
  const d=Math.hypot(target.x-observer.x,target.y-observer.y);return target.m>0?d>9:d>1.8; // walking, your head shows over the grass
}
// the clumps: three per grass tile, fixed for the map (the same on every device)
function fieldGrass(){
  if(M._grass)return M._grass;const out=[];let s=1234567;const rnd=()=>{s=(s*1103515245+12345)&0x7fffffff;return s/0x7fffffff;};
  for(let y=0;y<M.H;y++)for(let x=0;x<FW;x++){const i=y*M.W+x;const v1=rnd(),v2=rnd(),v3=rnd(),v4=rnd();if(M.g[i]||M.ft[i]!==11)continue;
    const outside=M.room[i]>=0&&THEMES[M.rooms[M.room[i]].t].out;
    for(let k=0;k<(outside?2:3);k++){const gx=x+0.18+((k*0.33+v1*0.3)%1)*0.64,gy=y+0.18+((k*0.41+v2*0.37)%1)*0.64;
      if((M.candles||[]).some(c=>Math.hypot(c.x-gx,c.y-gy)<0.45))continue;
      out.push({x:gx,y:gy,h:GRASS_H*(0.82+0.36*((v3+k*0.29)%1)),r:((v4+k*0.37)%1)*Math.PI,v:(k+x+y)%3,i});}}
  return M._grass=out;
}
function mkFieldTex(){
  // feather grass: thin blades and long soft seed plumes
  TX.grass=[0,1,2].map(v=>{const [c,x]=mkCanvas(56,64);x.lineCap='round';
    for(let k=0;k<22;k++){const bx=6+Math.random()*44,lean=(Math.random()-.5)*14,top=4+Math.random()*16;x.strokeStyle=['#5a7a2e','#6e8a36','#4a6a26','#7a9440'][k%4];x.lineWidth=1.3;
      x.beginPath();x.moveTo(bx,64);x.quadraticCurveTo(bx+lean*0.3,40,bx+lean,top);x.stroke();
      if(k%2===0){x.strokeStyle=v===2?'rgba(240,226,190,.85)':'rgba(226,214,170,.8)';x.lineWidth=2.4;x.beginPath();x.moveTo(bx+lean,top);x.quadraticCurveTo(bx+lean*1.3,top-6,bx+lean*1.6+(Math.random()-.5)*4,top-12+Math.random()*4);x.stroke();}}
    return c;});
  // the crawler: long and low, too many limbs, a pale face turned up
  TX.crawl=[0,1].map(f=>{const [c,x]=mkCanvas(96,40);const sw=f?4:-4;x.strokeStyle='#121014';x.lineCap='round';x.lineWidth=3;
    for(let k=0;k<4;k++){const bx=22+k*16;x.beginPath();x.moveTo(bx,24);x.lineTo(bx-6+(k%2?sw:-sw),14);x.lineTo(bx-12+(k%2?sw:-sw),38);x.stroke();x.beginPath();x.moveTo(bx,26);x.lineTo(bx+4-(k%2?sw:-sw),16);x.lineTo(bx+8-(k%2?sw:-sw),38);x.stroke();}
    x.fillStyle='#1a1618';x.beginPath();x.ellipse(50,26,34,7,0,0,7);x.fill();x.strokeStyle='#3a3236';x.lineWidth=1;for(let k=0;k<8;k++){x.beginPath();x.moveTo(24+k*7,21);x.lineTo(26+k*7,31);x.stroke();}
    x.fillStyle='#d6cdbf';x.beginPath();x.ellipse(86,20,7,9,0.3,0,7);x.fill();x.fillStyle='rgba(0,0,0,.6)';x.beginPath();x.ellipse(84,17,1.8,2.4,0,0,7);x.ellipse(89,18,1.8,2.4,0,0,7);x.fill();
    x.fillStyle='#1a0406';x.beginPath();x.ellipse(87,24,2.6,4,0.3,0,7);x.fill();return c;});
}
// who's moving through the grass right now (for the parting): [x, y, strength]
function grassMovers(){
  const out=[];if(!V)return out;
  // you: moving if you've moved since last frame
  const meMv=PRED&&V._gp&&Math.hypot(PRED.x-V._gp[0],PRED.y-V._gp[1])>0.003;if(PRED)V._gp=[PRED.x,PRED.y];
  for(const id in V.ents){const e=id===NET.me?null:(RP[id]||V.ents[id]),m=V.ents[id];if(id===NET.me){if(meMv)out.push([PRED.x,PRED.y,1]);continue;}
    if(e&&m.m>0)out.push([e.x,e.y,m.m>1?1.2:1]);}
  if(V.thing&&V.thing[4])out.push([V.thing[0],V.thing[1],1.4]);
  return out.slice(0,6);
}
// classic mode: each clump within range as a small sprite, swaying, pushed aside by movers
function grassSprites(T,gx,gy,ang,out){
  if(!isOutdoor())return;if(!TX.grass)mkFieldTex();const mv=grassMovers(),ca=Math.cos(ang),sa=Math.sin(ang),wind=Math.sin(T*0.6)*0.5+0.5;
  for(const c of fieldGrass()){const dx=c.x-gx,dy=c.y-gy;if(dx*dx+dy*dy>GRASS_R*GRASS_R||dx*ca+dy*sa<-0.6)continue;
    let ox=Math.sin(T*1.7+c.x*0.9+c.y*0.6)*0.05*(0.6+wind),oy=Math.cos(T*1.3+c.x*0.5+c.y*0.8)*0.035;
    for(const [mx,my,k] of mv){const ddx=c.x-mx,ddy=c.y-my,d=Math.hypot(ddx,ddy);if(d<0.95&&d>0.001){ox+=ddx/d*(0.95-d)*0.5*k;oy+=ddy/d*(0.95-d)*0.5*k;}}
    out.push({x:c.x+ox,y:c.y+oy,z:0,tex:TX.grass[c.v],hgt:c.h*grassFlat(Math.sqrt(dx*dx+dy*dy)),grass:1});}
}
// 3D: one mesh of crossed blades over the whole field, swaying and parting in the shader
function r3Grass(world){
  if(!isOutdoor())return;if(!TX.grass)mkFieldTex();const T3=THREE,p=[],u=[],c=[],n=[],a=[];
  const L=i=>isNight()?Math.max(0.16,(M.lm[i]||0)*0.95):0.95;
  for(const g of fieldGrass()){const l=L(g.i),w=g.h*0.75;
    for(const rot of [g.r,g.r+Math.PI/2]){const rx=Math.cos(rot)*w/2,rz=Math.sin(rot)*w/2;
      const A=[g.x-rx,0,g.y-rz],B=[g.x+rx,0,g.y+rz],C=[g.x+rx,g.h,g.y+rz],D=[g.x-rx,g.h,g.y-rz];
      for(const [P,U,hh] of [[A,[0,0],0],[B,[1,0],0],[C,[1,1],1],[A,[0,0],0],[C,[1,1],1],[D,[0,1],1]]){p.push(...P);u.push(...U);c.push(l,l,l);n.push(0,1,0);a.push(hh);}}}
  const geo=new T3.BufferGeometry();geo.setAttribute('position',new T3.Float32BufferAttribute(p,3));geo.setAttribute('uv',new T3.Float32BufferAttribute(u,2));
  geo.setAttribute('color',new T3.Float32BufferAttribute(c,3));geo.setAttribute('normal',new T3.Float32BufferAttribute(n,3));geo.setAttribute('aH',new T3.Float32BufferAttribute(a,1));
  const mat=bakedMat({map:texFromCanvas(TX.grass[0]),alphaTest:0.5,side:T3.DoubleSide});
  R3.gU={uCam:{value:new T3.Vector2(-99,-99)},uTime:{value:0},uMov:{value:[0,1,2,3,4,5].map(()=>new T3.Vector3(0,0,0))}};
  const prev=mat.onBeforeCompile;mat.onBeforeCompile=sh=>{prev(sh);sh.uniforms.uTime=R3.gU.uTime;sh.uniforms.uCam=R3.gU.uCam;sh.uniforms.uMov=R3.gU.uMov;
    sh.vertexShader='attribute float aH;\nuniform float uTime;\nuniform vec3 uMov[6];\nuniform vec2 uCam;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      vec2 gp=position.xz;
      transformed.y*=0.3+0.7*smoothstep(0.8,3.0,length(gp-uCam));
      transformed.x+=sin(uTime*1.7+gp.x*0.9+gp.y*0.6)*0.06*aH;
      transformed.z+=cos(uTime*1.3+gp.x*0.5+gp.y*0.8)*0.04*aH;
      for(int k=0;k<6;k++){vec2 d=gp-uMov[k].xy;float dd=length(d);
        if(uMov[k].z>0.0&&dd<0.95){transformed.xz+=normalize(d+vec2(0.0012))*(0.95-dd)*0.55*aH*uMov[k].z;transformed.y-=(0.95-dd)*0.22*aH*uMov[k].z;}}`);};
  mat.customProgramCacheKey=()=>'grass';
  const mesh=new T3.Mesh(geo,mat);mesh.receiveShadow=true;world.add(mesh);
}
function r3GrassTick(T){
  if(!R3.gU)return;R3.gU.uTime.value=T;R3.gU.uCam.value.set(R3.cam.position.x,R3.cam.position.z);const mv=grassMovers();
  R3.gU.uMov.value.forEach((v,k)=>{const m=mv[k];if(m)v.set(toGround(m[0]),m[1],m[2]);else v.set(0,0,0);});
}
// the sky for classic mode: a gradient above, and at night stars and a moon that stay put as you turn
function fillSky(buf,W,Hh,hor,ang,PL){
  const night=isNight(),top=night?[4,6,14]:[96,150,206],bot=night?[20,26,44]:[214,230,238];
  for(let y=0;y<Hh;y++){const k=Math.max(0,Math.min(1,y/Math.max(1,hor)));const r=top[0]+(bot[0]-top[0])*k,g=top[1]+(bot[1]-top[1])*k,b=top[2]+(bot[2]-top[2])*k;
    buf.fill((0xff000000|(b<<16)|(g<<8)|r)>>>0,y*W,(y+1)*W);}
  if(!night)return;
  if(!fillSky.st){fillSky.st=[];let s=99;const rnd=()=>{s=(s*16807)%2147483647;return s/2147483647;};for(let k=0;k<140;k++)fillSky.st.push([rnd()*Math.PI*2,0.08+rnd()*0.9,0.5+rnd()*0.5]);}
  const sky=(az,el,cb)=>{let d=az-ang;d=Math.atan2(Math.sin(d),Math.cos(d));if(Math.abs(d)>1.2)return;const sx=W/2*(1+Math.tan(d)/PL),sy=hor-Math.tan(el)*Hh*0.66/PL;cb(sx|0,sy|0);};
  for(const [az,el,b] of fillSky.st)sky(az,el,(x,y)=>{if(x>=0&&x<W&&y>=0&&y<Hh){const v=(180*b)|0;buf[y*W+x]=(0xff000000|(v<<16)|(v<<8)|v)>>>0;}});
  sky(0.8,0.5,(x,y)=>{const R=Math.max(3,Hh*0.035)|0;for(let dy=-R;dy<=R;dy++)for(let dx=-R;dx<=R;dx++){if(dx*dx+dy*dy>R*R)continue;const xx=x+dx,yy=y+dy;if(xx>=0&&xx<W&&yy>=0&&yy<Hh)buf[yy*W+xx]=0xffd8e4ec;}});
}
// the light outdoors: broad daylight, or moonlight with the stone candles glowing
function outdoorLight(role){
  if(!isOutdoor())return;
  if(isNight()){LT.base=role==='seeker'?0.15:0.11;}else{LT.base=0.9;FLK=1;}
}
// the crawler's sounds: rustling through the grass, and a shriek instead of a roar
SFX.rustle=(v,pan)=>noise(0.25,{type:'highpass',freq:2200,vol:.16*v,pan});
SFX.shriek=(v,pan)=>{tone(880,0.9,{type:'sawtooth',vol:.18*v,slide:-500,att:.03,pan});tone(1320,0.7,{type:'square',vol:.07*v,slide:-700,att:.02,pan});noise(0.9,{type:'bandpass',freq:3000,to:900,q:2,vol:.35*v,pan});};
// birds by day, crickets by night
function fieldAmbience(T){
  if(!isOutdoor()||!V||(V.ph!=='seek'&&V.ph!=='hide'))return;if(T<(V.ambT||0))return;V.ambT=T+(isNight()?0.9+Math.random()*1.4:5+Math.random()*9);
  const pan=(Math.random()-.5)*1.6;
  if(isNight()){for(let k=0;k<3;k++)tone(4200+Math.random()*300,0.04,{type:'sine',vol:.025,at:k*0.07,pan});}
  else{const f=Math.random()<0.5;if(f){noise(0.22,{type:'bandpass',freq:900,q:3,vol:.12,pan});noise(0.22,{type:'bandpass',freq:900,q:3,vol:.1,at:.3,pan});}
    else for(let k=0;k<4;k++)tone(2400+Math.random()*900,0.08,{type:'sine',vol:.03,at:k*0.11,slide:400,pan});}
}

// standing stones: solid to walk into and to see through, but drawn as four cut-out faces in the stone's outline
// (no square block, nothing showing round the edges)
const isCutout=i=>!!(M&&M.ob[i]&&OBK[M.ob[i]-1]==='stone');
function stoneList(){
  if(!M._stones){M._stones=[];for(let i=0;i<M.W*M.H;i++)if(isCutout(i)){const x=i%M.W,y=Math.floor(i/M.W);
    // the stone's broad face looks at its candle
    let dir=[0,1];for(const c of M.candles||[]){const ddx=Math.floor(c.x)-x,ddy=Math.floor(c.y)-y;if(Math.abs(ddx)+Math.abs(ddy)===1)dir=[ddx,ddy];}
    M._stones.push({i,x:x+.5,y:y+.5,d:dir,seed:i%97+1});}}
  return M._stones;
}
const hash2=(a,b)=>{const s=Math.sin(a*12.9898+b*78.233)*43758.5453;return s-Math.floor(s);};
const SUN=(()=>{const v=[0.55,0.75,0.35],l=Math.hypot(...v);return v.map(a=>a/l);})();
// a plain stone surface: grey grain, lichen, a few cracks (tiles)
function stoneTex(){
  if(TX.stoneGrain)return TX.stoneGrain;const [c,x]=mkCanvas(64,64);x.fillStyle='#8c897e';x.fillRect(0,0,64,64);
  let s=7;const r=()=>{s=(s*16807)%2147483647;return s/2147483647;};
  for(let k=0;k<900;k++){const v=r();x.fillStyle=v<.5?`rgba(40,38,34,${.12+r()*.18})`:`rgba(230,226,212,${.08+r()*.14})`;x.fillRect(r()*64|0,r()*64|0,1+(r()*2|0),1+(r()*2|0));}
  for(let k=0;k<7;k++){x.fillStyle=r()<.5?'rgba(170,178,110,.45)':'rgba(205,200,150,.4)';x.beginPath();x.ellipse(r()*64,r()*64,2+r()*5,1.5+r()*3,r()*3,0,7);x.fill();}
  x.strokeStyle='rgba(30,28,25,.45)';x.lineWidth=1;for(let k=0;k<4;k++){let px=r()*64,py=r()*64;x.beginPath();x.moveTo(px,py);for(let j=0;j<4;j++){px+=(r()-.5)*14;py+=r()*10;x.lineTo(px,py);}x.stroke();}
  return TX.stoneGrain=c;
}
// a lumpy rock as triangles (flat-shaded): ring outlines that narrow towards a rounded top.
// h height, ra/rb half-width across / along the facing direction, rot the facing angle. Returns arrays in world units
function rockGeo(o){
  const {seed,h,ra,rb,rot=0,cx=0,cz=0,segs=12,rings=7,light=1,dome=0,lean=0}=o,ca=Math.cos(rot),sa=Math.sin(rot);
  const ring=[];
  for(let j=0;j<=rings;j++){const t=j/rings;let pr=dome?Math.sqrt(Math.max(0.02,1-t*t*0.97)):(1-0.18*t)*(t>0.6?Math.sqrt(Math.max(0.05,1-((t-0.6)/0.4)**2*0.86)):1);
    const row=[];for(let k=0;k<segs;k++){const a=k/segs*Math.PI*2,jt=1+(hash2(j*7.1+seed,k*3.3+seed*0.7)-0.5)*(j?0.26:0.14);
      const lx=Math.cos(a)*ra*pr*jt+lean*t*t,lz=Math.sin(a)*rb*pr*jt,y=j?t*h*(1+(hash2(k+seed,j)-0.5)*0.05):-0.05;
      row.push([cx+lx*ca-lz*sa,y,cz+lx*sa+lz*ca,k/segs]);}
    ring.push(row);}
  const top=[cx+lean*ca,h*(dome?1:1.03),cz+lean*sa];
  const p=[],u=[],c=[],n=[],mid=[cx,h*0.45,cz];
  const tri=(A,B,C,t)=>{let e1=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],e2=[C[0]-A[0],C[1]-A[1],C[2]-A[2]];
    let nn=[e1[1]*e2[2]-e1[2]*e2[1],e1[2]*e2[0]-e1[0]*e2[2],e1[0]*e2[1]-e1[1]*e2[0]];const ln=Math.hypot(...nn)||1;nn=nn.map(v=>v/ln);
    const cen=[(A[0]+B[0]+C[0])/3,(A[1]+B[1]+C[1])/3,(A[2]+B[2]+C[2])/3];
    if(nn[0]*(cen[0]-mid[0])+nn[1]*(cen[1]-mid[1])+nn[2]*(cen[2]-mid[2])<0){[B,C]=[C,B];nn=nn.map(v=>-v);}
    const sh=Math.min(1.15,0.55+0.42*Math.max(0,nn[0]*SUN[0]+nn[1]*SUN[1]+nn[2]*SUN[2])+0.1*nn[1]),moss=t<0.25?[0.8,0.94,0.74]:[1,1,1];
    for(const V of [A,B,C]){p.push(V[0],V[1],V[2]);u.push((V[3]!=null?V[3]:0.5)*(ra+rb)*3,V[1]*1.6);c.push(light*sh*moss[0],light*sh*moss[1],light*sh*moss[2]);n.push(...nn);}};
  for(let j=0;j<rings;j++)for(let k=0;k<segs;k++){const k1=(k+1)%segs,a=ring[j][k],b=ring[j][k1],cc=ring[j+1][k1],d=ring[j+1][k];
    const b2=k1?b:[b[0],b[1],b[2],1],c2=k1?cc:[cc[0],cc[1],cc[2],1];tri(a,b2,c2,j/rings);tri(a,c2,d,j/rings);}
  for(let k=0;k<segs;k++){const k1=(k+1)%segs;tri(ring[rings][k],ring[rings][k1],top,1);}
  return {p,u,c,n};
}
function geoFrom(g){const T3=THREE,G=new T3.BufferGeometry();G.setAttribute('position',new T3.Float32BufferAttribute(g.p,3));G.setAttribute('uv',new T3.Float32BufferAttribute(g.u,2));
  G.setAttribute('color',new T3.Float32BufferAttribute(g.c,3));G.setAttribute('normal',new T3.Float32BufferAttribute(g.n,3));G.computeBoundingSphere();return G;}
const STONE={h:1.45,ra:0.47,rb:0.3};
// 3D: the standing stones as real solid rocks, lit like the rest of the field
function r3Stones(world){
  if(!M.outdoor)return;const night=isNight();
  for(const s of stoneList()){let lm=0;for(const d of [0,1,-1,M.W,-M.W])lm=Math.max(lm,M.lm[s.i+d]||0);
    const g=rockGeo({seed:s.seed,h:STONE.h,ra:STONE.ra,rb:STONE.rb,rot:Math.atan2(s.d[0],-s.d[1]),cx:toGround(s.x),cz:s.y,light:night?Math.max(0.16,lm*0.95):0.95,lean:(hash2(s.seed,3)-0.5)*0.12});
    const mesh=new THREE.Mesh(geoFrom(g),bakedMat({map:texFromCanvas(stoneTex(),true)}));mesh.castShadow=mesh.receiveShadow=true;world.add(mesh);R3.solid.push(mesh);}
}
// 3D: a rock prop (or a hider or mimic disguised as one) as a solid boulder
function r3Rock(key,seed){
  let s=R3.spr[key];if(s&&s.userData.rock)return s;if(s)R3.scene.remove(s);
  const g=rockGeo({seed,h:PT.rock.h,ra:0.3,rb:0.24,segs:9,rings:4,dome:1});
  s=new THREE.Mesh(geoFrom(g),bakedMat({map:texFromCanvas(stoneTex(),true)}));s.userData.rock=1;s.userData.tex=null;R3.spr[key]=s;R3.scene.add(s);return s;
}
// classic view: the standing stone as an eight-sided solid, each side shaded by where it faces
function stonePanels(out){
  if(!M||!M.outdoor)return;
  const st=stoneList();
  if(!M._stoneTex){M._stoneTex={};const base=stoneTex();
    for(const s of st){const rot=Math.atan2(s.d[0],-s.d[1]),ca=Math.cos(rot),sa=Math.sin(rot),pts=[];
      for(let k=0;k<8;k++){const a=(k+0.5)/8*Math.PI*2,lx=Math.cos(a)*STONE.ra,lz=Math.sin(a)*STONE.rb;pts.push([s.x+lx*ca-lz*sa,s.y+lx*sa+lz*ca,STONE.h*(0.86+hash2(s.seed,k)*0.14)]);}
      const faces=[];
      for(let k=0;k<8;k++){const A=pts[k],B=pts[(k+1)%8];let nx=B[1]-A[1],ny=-(B[0]-A[0]);const ln=Math.hypot(nx,ny);nx/=ln;ny/=ln;
        if(nx*((A[0]+B[0])/2-s.x)+ny*((A[1]+B[1])/2-s.y)<0){nx=-nx;ny=-ny;}
        const sh=0.55+0.42*Math.max(0,nx*SUN[0]+ny*SUN[2])+0.03,[c,x]=mkCanvas(32,96);
        // the side's outline: top edge from one corner's height to the other, a little rough
        x.beginPath();x.moveTo(0,96);for(let q=0;q<=8;q++){const t=q/8,hh=A[2]+(B[2]-A[2])*t-(Math.sin(t*Math.PI)*0)+(hash2(s.seed+k,q)-0.5)*0.05;x.lineTo(t*32,(1-hh/FH)*96);}x.lineTo(32,96);x.closePath();x.save();x.clip();
        x.drawImage(base,(k*8)%32,0,32,64,0,0,32,96);x.fillStyle=`rgba(0,0,0,${Math.max(0,1-sh)})`;x.fillRect(0,0,32,96);if(sh>1){x.fillStyle=`rgba(255,255,240,${sh-1})`;x.fillRect(0,0,32,96);}
        x.fillStyle='rgba(60,90,40,.35)';x.fillRect(0,80,32,16);x.restore();
        faces.push({A,B,nx,ny,tex:c});}
      M._stoneTex[s.i]=faces;}}
  for(const s of st)M._stoneTex[s.i].forEach((f,k)=>{const {A,B,nx,ny}=f;
    out.push({panel:1,k:'st'+s.i+'_'+k,tex:f.tex,x:(A[0]+B[0])/2,y:(A[1]+B[1])/2,x0:A[0],y0:A[1],x1:B[0],y1:B[1],nx,ny,z:0,hgt:FH});});
}
