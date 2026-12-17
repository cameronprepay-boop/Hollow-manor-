/* ---------- Outdoors: the Field ----------
   An outdoor map has no ceiling and no upper level: sky above, daylight or moonlight. Tall feather grass covers it.
   The grass sways in the wind and parts around anyone (or anything) moving through it. Standing still in it hides you:
   from a distance only what's above the grass shows. Day or night is the host's choice. The Thing becomes a crawler
   that moves low through the grass: mostly you see the grass part as it comes. */
const isOutdoor=()=>!!(M&&M.outdoor);
const isNight=()=>CFG.tod==='night';
const GRASS_H=0.78,GRASS_R=7.5; // grass height; classic mode draws each clump within this range, and trims beyond it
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
    out.push({x:c.x+ox,y:c.y+oy,z:0,tex:TX.grass[c.v],hgt:c.h,grass:1});}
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
  R3.gU={uTime:{value:0},uMov:{value:[0,1,2,3,4,5].map(()=>new T3.Vector3(0,0,0))}};
  const prev=mat.onBeforeCompile;mat.onBeforeCompile=sh=>{prev(sh);sh.uniforms.uTime=R3.gU.uTime;sh.uniforms.uMov=R3.gU.uMov;
    sh.vertexShader='attribute float aH;\nuniform float uTime;\nuniform vec3 uMov[6];\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      vec2 gp=position.xz;
      transformed.x+=sin(uTime*1.7+gp.x*0.9+gp.y*0.6)*0.06*aH;
      transformed.z+=cos(uTime*1.3+gp.x*0.5+gp.y*0.8)*0.04*aH;
      for(int k=0;k<6;k++){vec2 d=gp-uMov[k].xy;float dd=length(d);
        if(uMov[k].z>0.0&&dd<0.95){transformed.xz+=normalize(d+vec2(0.0012))*(0.95-dd)*0.55*aH*uMov[k].z;transformed.y-=(0.95-dd)*0.22*aH*uMov[k].z;}}`);};
  mat.customProgramCacheKey=()=>'grass';
  const mesh=new T3.Mesh(geo,mat);mesh.receiveShadow=true;world.add(mesh);
}
function r3GrassTick(T){
  if(!R3.gU)return;R3.gU.uTime.value=T;const mv=grassMovers();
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
function stonePanels(out){
  if(!M||!M.outdoor)return;
  if(!M._stones){M._stones=[];for(let i=0;i<M.W*M.H;i++)if(isCutout(i)){const x=i%M.W,y=Math.floor(i/M.W);
    // the slab faces its candle
    let dir=[0,1];for(const c of M.candles||[]){const ddx=Math.floor(c.x)-x,ddy=Math.floor(c.y)-y;if(Math.abs(ddx)+Math.abs(ddy)===1)dir=[ddx,ddy];}
    M._stones.push({i,x:x+.5,y:y+.5,d:dir});}}
  if(!TX.stoneSide){const [c,x]=mkCanvas(40,96);const g=x.createLinearGradient(3,0,37,0);g.addColorStop(0,'#55534b');g.addColorStop(.5,'#7a776c');g.addColorStop(1,'#46443e');x.fillStyle=g;
    // the slab's side: only as tall as the stone's shoulders, where the front face's outline is at its edges
    x.beginPath();x.moveTo(3,96);x.lineTo(3,46);x.quadraticCurveTo(4,39,12,38);x.lineTo(28,38);x.quadraticCurveTo(36,39,37,46);x.lineTo(37,96);x.closePath();x.fill();
    x.globalCompositeOperation='source-atop';x.fillStyle='rgba(40,60,30,.45)';for(let k=0;k<20;k++)x.fillRect(4+Math.random()*32,50+Math.random()*44,2,2);grime(x,40,96,80,.2);x.globalCompositeOperation='source-over';
    const im=x.getImageData(0,0,40,96),d=im.data;for(let k=3;k<d.length;k+=4)d[k]=d[k]>110?255:0;x.putImageData(im,0,0);TX.stoneSide=c;}
  const T_=0.62,Wf=0.98; // the slab: thickness and width
  for(const s of M._stones){const [fx,fy]=s.d,[px,py]=[-fy,fx];
    const face=(nx,ny,off,w,tex,k)=>{const ex=s.x+nx*off,ey=s.y+ny*off,rx=ny,ry=-nx;
      out.push({panel:1,k:'st'+s.i+k,tex,x:ex,y:ey,x0:ex-rx*w/2,y0:ey-ry*w/2,x1:ex+rx*w/2,y1:ey+ry*w/2,nx,ny,z:0,hgt:FH});};
    face(fx,fy,T_/2,Wf,TX.ob.stone,'f');face(-fx,-fy,T_/2,Wf,TX.ob.stone,'b');
    face(px,py,Wf/2-0.03,T_,TX.stoneSide,'l');face(-px,-py,Wf/2-0.03,T_,TX.stoneSide,'r');}
}
