/* ---------- first-person renderer: a real two-storey house ----------
   Both floors are drawn stacked: the ground floor from z=0 to FH, upstairs from FH to 2*FH.
   Every screen column walks across the house once; each tile it crosses can hold solid pieces on
   either floor (walls, doors, furniture, stair treads, the floor between the storeys). Pieces are
   drawn front to back into whatever part of the column is still open, so you can see the landing
   from the hall through the stairwell, look down over the railing, and watch people on the stairs. */
let FLK=1,AIM=null;
// lighting: house lights (light map), a glow around you, and seekers' torches
const LT={R:0,beam:null,me:false,k:1,amb:3,base:0.02,ambK:0.6};
function light(d,cx,l,bm){
  const amb=Math.max(0,1-d/LT.amb)*LT.ambK,torch=LT.me&&LT.R>0?Math.pow(Math.max(0,1-d/LT.R),1.0)*(1-cx*cx*0.25)*LT.k:0;
  return Math.min(1,Math.max(amb,torch,(l||0)*0.95,bm||0)*FLK+LT.base);
}
const lmAt=(x,y)=>M&&M.lm?M.lm[tileOf(x,y)]||0:0;
const torchR=bt=>{const p=Math.max(0,bt)/CFG.battery;return bt>0?CFG.torch*(p>0.4?1:0.45+0.55*p/0.4):0;};
// other seekers' beams: which tiles their torches are lighting right now
function buildBeam(list){
  const W=M.W,bm=LT.beam&&LT.beam.length===W*M.H?LT.beam:new Float32Array(W*M.H);bm.fill(0);LT.beam=bm;
  for(const s of list){const R=s.R;if(R<=0)continue;
    for(let k=0;k<41;k++){const off=(k/40-0.5)*1.1,ang=s.a+off,hit=castRay(s.x,s.y,ang,R),cf=1-Math.abs(off)/0.6;
      const dx=Math.cos(ang),dy=Math.sin(ang);
      for(let t=0.3;t<=hit+0.35;t+=0.35){const tx=Math.floor(s.x+dx*t),ty=Math.floor(s.y+dy*t);if(tx<0||ty<0||tx>=W||ty>=M.H)break;
        const i=ty*W+tx,v=Math.max(0,1-t/R)*cf*0.95*s.k;if(v>bm[i])bm[i]=v;}}}
}
const wallTexFor=(r,sp)=>{const t=TX.walls[(M.rooms[r]||{t:'hall'}).t][sp||0];return sp===1&&isDark()?coldHearth(t):t;};
// Lights Out: the fireplaces have gone cold (the same wall, the firebox black with a little grey ash)
function coldHearth(t){if(t._cold)return t._cold;const [c,x]=mkCanvas(t.width,t.height);x.drawImage(t,0,0);const k=t.width/64,h=t.height/96;
  x.fillStyle='#0a0604';x.fillRect(16*k,54*h,32*k,36*h);x.fillStyle='#3a3632';for(let i=0;i<14;i++)x.fillRect((19+Math.random()*24)*k,(86+Math.random()*3)*h,2*k,1.5*h);
  x.fillStyle='#2a1a10';x.fillRect(14*k,90*h,36*k,4*h);return t._cold=c;}
const LV=b=>Math.max(0,Math.min(10,Math.round(b*10)));
function shadeHex(hex,b){const n=parseInt(hex.slice(1),16);return `rgb(${Math.round(((n>>16)&255)*b+7*(1-b))},${Math.round(((n>>8)&255)*b+4*(1-b))},${Math.round((n&255)*b+2*(1-b))})`;}
// colours as packed pixels (A B G R in memory order), darkened toward near-black
const DARK=0xff020407;
function pix(r,g,b,k){const ik=1-k;return (0xff000000|(((b*k+2*ik)|0)<<16)|(((g*k+4*ik)|0)<<8)|((r*k+7*ik)|0))>>>0;}
function hexPix(hex,k){const n=parseInt(hex.slice(1),16);return pix((n>>16)&255,(n>>8)&255,n&255,k);}
// a texture's pixels at one of 11 light levels (cached); transparent pixels are 0
function texPx(tex,lv){
  let c=tex._px;if(!c){const d=tex.getContext('2d').getImageData(0,0,tex.width,tex.height).data;c=tex._px={src:new Uint32Array(d.buffer.slice(0)),lv:[]};}
  let o=c.lv[lv];if(o)return o;const src=c.src,k=lv/10;o=new Uint32Array(src.length);
  for(let i=0;i<src.length;i++){const p=src[i];if((p>>>24)<128){o[i]=0;continue;}o[i]=lv===10?(p|0xff000000)>>>0:pix(p&255,(p>>8)&255,(p>>16)&255,k);}
  c.lv[lv]=o;return o;
}
// per-column bookkeeping: which parts of the column are still open, and what covers the rest (for sprites)
const MAXS=64;let SEG=new Float32Array(0),SEGN=new Int16Array(0),OPEN=[],DEF=[];
// the picture is drawn pixel by pixel into a small buffer, then scaled up smoothly
let RB=null,RBX=null,RBI=null,R32=null,QW=TOUCH?480:720;
const QMAX=TOUCH?640:1100,QMIN=320;
// field of view. Wide screens (phones on their side) used to get a very short, zoomed-in view: now the view always
// shows at least this much vertically, widening sideways to match. "View width" in Settings picks the amount.
// v = the least vertical view in degrees, max = the widest it may get sideways (0.84 ≈ 80°, 0.95 ≈ 87°, 1.1 ≈ 95°)
const FOVV={normal:{v:40,max:.84},wide:{v:48,max:.95},widest:{v:56,max:1.1}};
function viewPlane(){const o=FOVV[SET.fov]||FOVV[TOUCH?'wide':'normal'],v=o.v*Math.PI/360;return Math.min(o.max,Math.max(0.66,(CW/2)/Math.min((CW/2)/0.66,(CH/2)/Math.tan(v))));}
function render3D(P,ang,feetZ,horOffC,role){
  initTextures();AIM=null;
  const T=now();FLK=0.95+0.05*Math.sin(T*13)*Math.sin(T*7.3);if(isOutdoor()&&!isNight())FLK=1;
  const W=Math.max(160,Math.min(QW,CW)|0),Hh=Math.max(90,Math.round(W*CH/CW)),SC=CW/W;
  if(!RB||RB.width!==W||RB.height!==Hh){RB=document.createElement('canvas');RB.width=W;RB.height=Hh;RBX=RB.getContext('2d');RBI=RBX.createImageData(W,Hh);R32=new Uint32Array(RBI.data.buffer);}
  const buf=R32;if(isOutdoor())fillSky(buf,W,Hh,Hh/2+horOffC/SC,ang,viewPlane());else buf.fill(DARK);
  const hor=Hh/2+horOffC/SC,cols=W,cc=Math.floor(cols/2);
  const PL=viewPlane(),VS=Hh*0.66/PL,dirX=Math.cos(ang),dirY=Math.sin(ang),plX=-dirY*PL,plY=dirX*PL,E=CFG.EYE+feetZ,F2=2*FH,MW=M.W,MH=M.H;
  const gx=toGround(P.x),gy=P.y,maxD=isOutdoor()?48:16,lm=M.lm,bmA=LT.beam,hole=M.hole,ftA=M.ft,FT=TX.floor,CT=TX.ceil;
  const BM=i=>bmA?bmA[i]:0;
  if(SEGN.length<cols){SEGN=new Int16Array(cols);SEG=new Float32Array(cols*MAXS*4);}
  const Yz=(z,t)=>{const v=hor+(E-z)*VS/Math.max(0.01,t);return v<-1e5?-1e5:v>1e5?1e5:v;};
  let c=0,camX=0,rdx=0,rdy=0;
  function close(y0,y1,depth,zp,draw){
    if(y1<=y0)return;const o=OPEN,n=o.length,nw=[];
    for(let k=0;k<n;k+=2){const a=o[k],b=o[k+1],p=Math.max(a,y0),q=Math.min(b,y1);
      if(q<=p){nw.push(a,b);continue;}
      if(draw)draw(p,q);
      const si=SEGN[c];if(si<MAXS){const j=(c*MAXS+si)*4;SEG[j]=p;SEG[j+1]=q;SEG[j+2]=depth;SEG[j+3]=zp;SEGN[c]=si+1;}
      if(p>a)nw.push(a,p);if(b>q)nw.push(q,b);}
    OPEN=nw;
  }
  // paint rows [p,q) of this column from a texture column
  function paint(px,tw,tx,v0,top,sc,p,q,skip0){
    const y0=Math.max(0,Math.ceil(p-0.5)),y1=Math.min(Hh,Math.ceil(q-0.5)),th=(px.length/tw)|0;
    for(let y=y0;y<y1;y++){let v=(v0+(y+0.5-top)*sc)|0;if(v<0)v=0;else if(v>=th)v=th-1;const col=px[v*tw+tx];
      if(col)buf[y*W+c]=col;else if(!skip0)buf[y*W+c]=DARK;}
  }
  function face(z0,z1,t,tex,u,v0,v1,lv,see){
    const top=Yz(z1,t),bot=Yz(z0,t);if(bot<=top)return;
    const px=texPx(tex,lv),tw=tex.width,tx=Math.min(tw-1,Math.floor(u*tw)),sc=(v1-v0)/(bot-top);
    if(!see){close(top,bot,t,-99,(p,q)=>paint(px,tw,tx,v0,top,sc,p,q,false));return;}
    // see-through (balusters): painted after the column, over whatever is behind, without blocking it
    for(let k=0;k<OPEN.length;k+=2){const p=Math.max(OPEN[k],top),q=Math.min(OPEN[k+1],bot);if(q>p)DEF.push([px,tw,tx,v0,top,sc,p,q]);}
  }
  // a flat surface between distances ta and tb: a plain colour (furniture tops), or a textured floor/ceiling (plane = true)
  function flat(z,ta,tb,fill,plane){
    if(Math.abs(z-E)<1e-4)return;
    const y0=E>z?Yz(z,tb):Yz(z,ta),y1=E>z?Yz(z,ta):Yz(z,tb);
    close(y0,y1,ta,z,(p,q)=>{
      const a=Math.max(0,Math.ceil(p-0.5)),b=Math.min(Hh,Math.ceil(q-0.5));
      if(!plane){for(let y=a;y<b;y++)buf[y*W+c]=fill;return;}
      const dz=Math.abs(E-z)*VS,down=E>z,upF=z===F2||(z===FH&&down),isF=down,tR=LT.me?LT.R:0,cxx=1-camX*camX*0.25;
      for(let y=a;y<b;y++){
        const dist=dz/Math.max(0.5,Math.abs(y+0.5-hor));
        const fx=gx+rdx*dist,fy=gy+rdy*dist,tx=Math.floor(fx),ty=Math.floor(fy);
        if(tx<0||ty<0||tx>=FW||ty>=MH){buf[y*W+c]=DARK;continue;}
        const ti=ty*MW+tx+(upF?OX:0),tex=isF?FT[ftA[ti]]:CT,col=tex[((((fy-ty)*32)|0)<<5)|(((fx-tx)*32)|0)];
        const tb2=tR>0?Math.max(0,1-dist/tR)*cxx*LT.k:0,ab=Math.max(0,1-dist/LT.amb)*LT.ambK;
        let bb=(Math.max(ab,tb2,lm[ti]*0.95,bmA?bmA[ti]:0)*FLK+LT.base)*(isF?1:0.78);if(bb>1)bb=1;const ib=1-bb;
        buf[y*W+c]=(0xff000000|(((((col>>16)&255)*bb+2*ib)|0)<<16)|(((((col>>8)&255)*bb+4*ib)|0)<<8)|(((col&255)*bb+7*ib)|0))>>>0;
      }
    });
  }
  // the solid pieces of one storey of a tile (lvl 0 = ground, 1 = upstairs)
  function pieces(lvl,gi,ta,tb,u,sd,prevG,stairTop){
    const i=gi+lvl*OX,z0=lvl*FH,pi=prevG+lvl*OX,L=light(ta,camX,lm[pi],BM(pi))*sd,lv=LV(L);
    if(lvl===0&&stairTop>=0){ // a stair tread: the riser in front, the tread on top
      if(ta>0.02){const rs=Math.max(0,stairTop-FH/12);face(rs,stairTop,ta,TX.ob.stair,u,0,32,lv);if(rs>0)face(0,rs,ta,TX.ob.stringer,u,0,32,lv);}
      flat(stairTop,ta,tb,hexPix(LOWTOP.stair,light((ta+tb)/2,camX,lm[pi],BM(pi))));
      return;
    }
    const g=M.g[i]&&!isCutout(i),ob=M.ob[i],low=M.lowH[i],di=doorAt[i];
    if(g&&!low){ // full-height wall or tall furniture
      if(ta>0.02){const r=M.room[pi]>=0?M.room[pi]:RM[lvl];const tex=ob?TX.ob[OBK[ob-1]]:wallTexFor(r,M.sp[i]);face(z0,z0+FH,ta,tex,u,0,tex.height,lv);}
    }else if(di>=0){ // doorway: a lintel above, maybe a closed door
      const r=M.room[pi]>=0?M.room[pi]:RM[lvl],wt=wallTexFor(r,0);
      if(ta>0.02)face(z0+CFG.DOORH,z0+FH,ta,wt,u,0,30,lv);
      flat(z0+CFG.DOORH,ta,tb,0xff060b12);
    }else if(g&&low){ // low furniture, banisters and railings
      const kind=OBK[ob-1],h=low,tex=TX.ob[kind],see=kind==='banister'||kind==='railing';
      if(ta>0.02){
        if(see&&h>0.6){face(z0+h-0.55,z0+h,ta,tex,u,0,tex.height,lv,1);face(z0,z0+h-0.55,ta,TX.ob.stringer,u,0,32,lv);}
        else face(z0,z0+h,ta,tex,u,0,tex.height,lv,see);
      }
      if(!see)flat(z0+h,ta,tb,hexPix(LOWTOP[kind],light((ta+tb)/2,camX,lm[pi],BM(pi))*0.9)); // banisters are thin: no top surface
    }
  }
  // one slice of a tile column along the ray, nearest things first
  function slice(gi,ta,tb,u,side,p0,p1,stairTop){
    const sd=side?0.82:1,hl=hole[gi+OX];
    if(M.outdoor){pieces(0,gi,ta,tb,u,sd,p0,stairTop);flat(0,ta,tb,0,1);return;} // outdoors: the ground, and sky above
    if(E>FH){
      if(!hl)pieces(1,gi,ta,tb,u,sd,p1,-1);
      flat(F2,ta,tb,0,1);if(!hl)flat(FH,ta,tb,0,1);if(!OPEN.length)return;
      pieces(0,gi,ta,tb,u,sd,p0,stairTop);flat(0,ta,tb,0,1);
    }else{
      pieces(0,gi,ta,tb,u,sd,p0,stairTop);flat(0,ta,tb,0,1);if(!hl)flat(FH,ta,tb,0,1);if(!OPEN.length)return;
      if(!hl)pieces(1,gi,ta,tb,u,sd,p1,-1);flat(F2,ta,tb,0,1);
    }
  }
  const RM=[M.room[Math.floor(gy)*MW+Math.floor(gx)],M.room[Math.floor(gy)*MW+Math.floor(gx)+OX]];
  for(let k=0;k<2;k++)if(RM[k]==null||RM[k]<0)RM[k]=k?4:1;
  for(c=0;c<cols;c++){
    camX=2*(c+0.5)/W-1;SEGN[c]=0;OPEN=[0,Hh];DEF.length=0;
    rdx=dirX+plX*camX;rdy=dirY+plY*camX;
    let mx=Math.floor(gx),my=Math.floor(gy);
    const ddx=Math.abs(1/(rdx||1e-9)),ddy=Math.abs(1/(rdy||1e-9)),stx=rdx<0?-1:1,sty=rdy<0?-1:1;
    let sdx=rdx<0?(gx-mx)*ddx:(mx+1-gx)*ddx,sdy=rdy<0?(gy-my)*ddy:(my+1-gy)*ddy;
    let ta=0,side=1,u=0,p0=my*MW+mx,p1=p0;
    for(let k=0;k<80&&OPEN.length;k++){
      if(mx<0||my<0||mx>=FW||my>=MH||ta>maxD)break;
      const gi=my*MW+mx,tb=Math.min(sdx,sdy);
      if(M.stair[gi]){ // the staircase: split the tile into its three treads
        let t=ta,uu=u,sd=side;
        while(t<tb-1e-6&&OPEN.length){
          const yy=gy+rdy*(t+1e-4);let tn=tb;
          if(Math.abs(rdy)>1e-9){const fr=(10-yy)*3,next=rdy<0?(10-(Math.floor(fr+1e-6)+1)/3):(10-Math.floor(fr-1e-6)/3);const tt=(next-gy)/rdy;if(tt>t+1e-6&&tt<tn)tn=tt;}
          slice(gi,t,tn,uu,sd,p0,p1,stairH(gy+rdy*((t+tn)/2)));
          if(tn<tb){const xx=gx+rdx*tn;uu=xx-Math.floor(xx);sd=1;}
          t=tn;
        }
      }else slice(gi,ta,tb,u,side,p0,p1,-1);
      const o0=!M.g[gi]||M.lowH[gi]||doorAt[gi]>=0||isCutout(gi),j=gi+OX,o1=!M.g[j]||M.lowH[j]||doorAt[j]>=0;
      if(o0)p0=gi;if(o1&&!hole[j])p1=gi;if(!o0&&!o1)break;
      if(sdx<sdy){sdx+=ddx;mx+=stx;side=0;ta=sdx-ddx;u=gy+ta*rdy;}else{sdy+=ddy;my+=sty;side=1;ta=sdy-ddy;u=gx+ta*rdx;}
      u-=Math.floor(u);
    }
    for(let k=DEF.length-1;k>=0;k--){const d=DEF[k];paint(d[0],d[1],d[2],d[3],d[4],d[5],d[6],d[7],true);}
  }
  /* sprites: people, furniture, chandeliers, the hound, on both floors */
  const spr=[];
  for(const id in V.ents){if(id===NET.me)continue;const e=V.ents[id],r=RP[id]||e,rl=V.roles[id];
    if(rl==='hider'&&e.p)spr.push(asPanel({x:r.x,y:r.y,z:ezAt(r.x,r.y),tex:TX.prop[e.p],hgt:PT[e.p].h,glow:lampGlow(e.p),aim:{kind:'h',name:PT[e.p].n}},e.p));
    else if(rl==='seeker'&&e.p&&PT[e.p]){const mm=mimicLook(id,e,r,role,T);spr.push(asPanel({x:r.x+mm.dx,y:r.y,z:ezAt(r.x,r.y),tex:mm.tex,hgt:PT[e.p].h,glow:lampGlow(e.p),aim:mm.aim},e.p));}
    else if(rl==='seeker'&&isPhantomMode()){for(const s of phantomSprites(e,r,T))spr.push({x:r.x,y:r.y,z:s.z,tex:s.tex,over:s.eyes,hgt:s.hgt,alpha:s.alpha||1,name:role==='hider'?null:V.names[id],col:ROLE[rl].c,aim:null});}
    else if(rl==='seeker'){if(cloakedFor(id,role))continue;const gh=ghostFor(id,role),mv=e.m>0,fr=mv&&Math.floor(T*3.6)%2?1:0,tw=mv?Math.sin(T*9.3)*0.03+(Math.sin(T*2.1)>0.93?0.06:0):Math.sin(T*1.3)*0.008;
      spr.push({x:r.x+Math.cos(e.a+1.57)*tw,y:r.y+Math.sin(e.a+1.57)*tw,z:ezAt(r.x,r.y),tex:TX.seek[fr],over:TX.seekEyes[fr],hgt:1.35,name:role==='hider'?null:V.names[id],col:ROLE[rl].c,aim:null,alpha:gh?0.3:1});
      if(!gh)spr.push({x:r.x-Math.cos(ang)*0.05,y:r.y-Math.sin(ang)*0.05,z:ezAt(r.x,r.y)-0.02,tex:TX.mist,hgt:.32+0.04*Math.sin(T*2+r.x),alpha:.75});
      if(V.ph==='seek'&&e.to&&e.bt>0&&!gh){const back=Math.atan2(P.y-r.y,P.x-r.x),off=angDiff(back,e.a);
        if(off<0.6){const hx=r.x+Math.cos(e.a)*0.3+Math.cos(e.a+1.57)*0.17,hy=r.y+Math.sin(e.a)*0.3+Math.sin(e.a+1.57)*0.17,k=1-off/0.6;
          spr.push({x:hx,y:hy,z:ezAt(r.x,r.y)+0.5-0.12*k,tex:TX.flare,hgt:0.12+0.26*k,noFog:true,add:true,alpha:Math.min(1,k*1.3)*(e.bt<CFG.battery*0.25?0.5:1)});}}}
    else spr.push({x:r.x,y:r.y,z:ezAt(r.x,r.y),tex:figFor(id,rl),hgt:rl==='hider'&&isOutdoor()?(e.m>0?1.15:0.5):0.85,name:rl==='hider'&&!isStatue()?null:V.names[id],col:ROLE[rl]?ROLE[rl].c:'#fff',aim:rl==='hider'?{kind:'h',name:V.names[id]}:null});}
  M.props.forEach((p,i)=>{let x=p.x;if(V.wob[i]>T)x+=Math.sin(T*48)*0.05;
    spr.push(asPanel({x,y:p.y,z:isUp(p.x)?FH:0,tex:TX.prop[p.k],hgt:PT[p.k].h,glow:lampGlow(p.k),aim:{kind:'p',i,name:PT[p.k].n}},p.k));});
  facePanels(role,T,spr);stonePanels(spr);grassSprites(T,gx,gy,ang,spr);
  // beyond the grass that's drawn clump by clump, anything standing in grass shows only above it
  if(isOutdoor())for(const o of spr){if(o.grass||o.panel)continue;if(Math.hypot(o.x-gx,o.y-gy)>GRASS_R-0.3&&inGrass(o.x,o.y))o.clipZ=GRASS_H;}
  {const pz=M.puzzle;if(pz){M.busts.forEach((b,i)=>{const s=pz.sym[i],on=pz.open||pz.order.slice(0,pz.prog).includes(i);
      spr.push({x:b[0],y:b[1],z:(isUp(b[0])?FH:0)+0.55,tex:(on?TX.bustLit:TX.bust)[s],hgt:.5,glow:on,aim:{kind:'z',i,name:`bust marked with a ${SYMN[s]}`}});});
    if(pz.note)spr.push({x:pz.note[0],y:pz.note[1],z:isUp(pz.note[0])?FH:0,tex:TX.note,hgt:.55,aim:{kind:'n',name:noteText()}});}}
  // objective candles: always clearly visible, with a pulsing golden halo until they're lit (decorative candelabras have none)
  (M.candles||[]).forEach((cd,i)=>{if(!cd.lit&&!isSecretTile(tileOf(cd.x,cd.y)))spr.push({x:cd.x,y:cd.y,z:(isUp(cd.x)?FH:0)+0.02,tex:TX.flare,hgt:.95,noFog:true,add:true,noZ:false,alpha:(0.32+0.18*Math.sin(T*3+i))*(isDark()?0.35:1)});});
  (M.candles||[]).forEach((cd,i)=>spr.push({x:cd.x,y:cd.y,z:isUp(cd.x)?FH:0,tex:(cd.w>1?(cd.lit?TX.blackcandle:TX.blackcandleLit):(cd.lit?TX.candle:TX.candle)),hgt:.62,glow:true,
    aim:role==='hider'&&!cd.lit?{kind:'c',i,name:'candle (hold to snuff)'}:null}));
  for(const [x,y] of M.chand)spr.push({x,y,z:(isUp(x)?F2:FH)-0.42,tex:TX[M.lamp]||TX.chand,hgt:.36,noFog:!isDark()});
  for(const i of (M.lifts||[]))spr.push({x:i%M.W+.5,y:Math.floor(i/M.W)+.5,z:isUp(i%M.W)?FH:0,tex:TX.lift,hgt:1.05});
  for(const o of extraSprites(role,T))spr.push(Object.assign({x:o.x,y:o.y,z:o.z,tex:o.tex,hgt:o.hgt},o.opt));
  for(const di of (V.sl||[])){const d=M.doors[di];if(d)spr.push({x:d.x+.5,y:d.y+.5,z:isUp(d.x)?FH:0,tex:TX.salt,hgt:.07,noFog:true,flatOnFloor:true});}
  const hp=houndPos();if(hp){const rt=(hp.vx*Math.cos(ang+1.5708)+hp.vy*Math.sin(ang+1.5708))>=0,fr=hp.howl?0:Math.floor(T*9)%2;
    spr.push({x:hp.x,y:hp.y,z:ezAt(hp.x,hp.y)+(hp.howl?0:Math.abs(Math.sin(T*14))*.05),tex:(rt?TX.houndR:TX.houndL)[fr],hgt:.62,noFog:true,alpha:.95});
    spr.push({x:hp.x,y:hp.y,z:ezAt(hp.x,hp.y)-0.02,tex:TX.mist,hgt:.3,alpha:.6});}
  const inv=1/(plX*dirY-dirX*plY),labels=[];
  for(const o of spr){const dx=toGround(o.x)-gx,dy=o.y-gy;o.tx=inv*(dirY*dx-dirX*dy);o.ty=inv*(-plY*dx+plX*dy);}
  spr.filter(o=>(o.ty>0.15||o.panel&&o.ty>-1.5)&&o.ty<maxD).sort((a,b)=>b.ty-a.ty).forEach(o=>{
    // a panel fixed flat to a wall: drawn column by column, like a thin slice of wall
    if(o.panel){const P0x=toGround(o.x0)-gx,P0y=o.y0-gy,Dx=o.x1-o.x0,Dy=o.y1-o.y0;if(o.nx*(-P0x)+o.ny*(-P0y)<=0)return; // seen from behind
      const lit=light(Math.max(0.15,o.ty),Math.max(-1,Math.min(1,o.tx/Math.max(0.15,o.ty))),lmAt(o.x,o.y),bmA?bmA[tileOf(o.x,o.y)]:0);
      const lv=o.noFog||o.glow?10:Math.round(lit*10);if(lv<=0)return;const px=texPx(o.tex,lv),tw=o.tex.width,th=o.tex.height;
      for(let cI=0;cI<cols;cI++){const cx=2*(cI+0.5)/W-1,rdx=dirX+plX*cx,rdy=dirY+plY*cx,det=Dx*rdy-rdx*Dy;if(Math.abs(det)<1e-9)continue;
        const t=(Dx*P0y-P0x*Dy)/det,s=(rdx*P0y-rdy*P0x)/det;if(s<0||s>=1||t<0.12||t>=maxD)continue;
        const unit=VS/t,bottom=hor+(E-o.z)*unit,top=bottom-o.hgt*unit;if(bottom<0||top>Hh)continue;
        const txx=Math.floor(s*tw);let vis=[top,bottom];
        for(let q=0,n=SEGN[cI];q<n&&vis.length;q++){const j=(cI*MAXS+q)*4,p=SEG[j],qq=SEG[j+1],dep=SEG[j+2],zp=SEG[j+3];let a,b;
          if(zp===-99){if(dep>=t-0.02)continue;a=p;b=qq;}else{if(dep>=t)continue;const yc=Yz(zp,t);if(E>zp){a=Math.max(p,yc);b=qq;}else{a=p;b=Math.min(qq,yc);}}
          if(b<=a)continue;const nv=[];for(let m=0;m<vis.length;m+=2){const v0=vis[m],v1=vis[m+1];if(b<=v0||a>=v1){nv.push(v0,v1);continue;}if(a>v0)nv.push(v0,a);if(b<v1)nv.push(b,v1);}vis=nv;}
        const ky=th/(bottom-top);
        for(let m=0;m<vis.length;m+=2){const y0=Math.max(0,Math.ceil(vis[m]-0.5)),y1=Math.min(Hh,Math.ceil(vis[m+1]-0.5));
          for(let y=y0;y<y1;y++){let v=((y+0.5-top)*ky)|0;if(v<0)v=0;else if(v>=th)v=th-1;const col=px[v*tw+txx];if(col)buf[y*W+cI]=col;}
          if(cI===cc&&t<=CFG.reach+0.3&&Hh/2>=vis[m]&&Hh/2<vis[m+1]){const a=o.aimFn?o.aimFn(s,(Hh/2-top)/(bottom-top)):o.aim;if(a)AIM=Object.assign({d:t},a);}}}
      return;}
    const scrX=W/2*(1+o.tx/o.ty),unit=VS/o.ty,sh=unit*o.hgt,tw=o.tex.width,th=o.tex.height,sw=sh*tw/th;
    const bottom=hor+(E-(o.z||0))*unit,top=bottom-sh,left=scrX-sw/2;
    if(left>W||left+sw<0||bottom<0||top>Hh)return;
    const lit=light(o.ty,Math.max(-1,Math.min(1,o.tx/o.ty)),lmAt(o.x,o.y),bmA?bmA[tileOf(o.x,o.y)]:0);
    const lv=o.noFog||o.glow?10:Math.round(lit*10);if(lv<=0&&!o.over)return;
    const vb=o.clipZ!=null?Math.min(bottom,hor+(E-(o.z||0)-o.clipZ)*unit):bottom;if(vb<=top)return;
    const px=texPx(o.tex,lv),ov=o.over?texPx(o.over,10):null,ky=th/sh,al=o.alpha==null?1:o.alpha;
    let any=false,mid=false;
    for(let cI=Math.max(0,Math.floor(left));cI<=Math.min(cols-1,Math.floor(left+sw));cI++){
      const tx=Math.floor((cI+0.5-left)/sw*tw);if(tx<0||tx>=tw)continue;
      let vis=[top,vb];
      for(let s=0,n=SEGN[cI];s<n&&vis.length;s++){const j=(cI*MAXS+s)*4,p=SEG[j],q=SEG[j+1],dep=SEG[j+2],zp=SEG[j+3];
        let a,b;
        if(zp===-99){if(dep>=o.ty-0.02)continue;a=p;b=q;}
        else{if(dep>=o.ty)continue;const yc=Yz(zp,o.ty);if(E>zp){a=Math.max(p,yc);b=q;}else{a=p;b=Math.min(q,yc);}}
        if(b<=a)continue;const nv=[];for(let m=0;m<vis.length;m+=2){const v0=vis[m],v1=vis[m+1];if(b<=v0||a>=v1){nv.push(v0,v1);continue;}if(a>v0)nv.push(v0,a);if(b<v1)nv.push(b,v1);}vis=nv;}
      for(let m=0;m<vis.length;m+=2){
        const y0=Math.max(0,Math.ceil(vis[m]-0.5)),y1=Math.min(Hh,Math.ceil(vis[m+1]-0.5));if(y1<=y0)continue;
        for(let y=y0;y<y1;y++){let v=((y+0.5-top)*ky)|0;if(v<0)v=0;else if(v>=th)v=th-1;
          let col=lv>0?px[v*tw+tx]:0;if(ov&&ov[v*tw+tx])col=ov[v*tw+tx];
          if(!col)continue;const bi=y*W+cI;
          if(o.add){const d=buf[bi],k=al;buf[bi]=(0xff000000|(Math.min(255,((d>>16)&255)+((col>>16)&255)*k)<<16)|(Math.min(255,((d>>8)&255)+((col>>8)&255)*k)<<8)|Math.min(255,(d&255)+(col&255)*k))>>>0;}
          else if(al<1){const d=buf[bi],k=al,ik=1-al;buf[bi]=(0xff000000|((((d>>16)&255)*ik+((col>>16)&255)*k)<<16)|((((d>>8)&255)*ik+((col>>8)&255)*k)<<8)|(((d&255)*ik+(col&255)*k)|0))>>>0;}
          else buf[bi]=col;
        }
        any=true;if(cI===cc&&y0<=Hh/2+unit*0.3&&y1>=Math.min(Hh/2,bottom-2))mid=true;}
    }
    if(o.aim&&mid&&o.ty<=CFG.reach&&Math.abs(scrX-W/2)<=sw/2+unit*.06)AIM=Object.assign({d:o.ty},o.aim);
    if(o.name&&any&&lv>=4)labels.push([o.name,scrX*SC,(top-6/SC)*SC,Math.max(11,Math.min(18,unit*SC*.09)),o.col]);
  });
  RBX.putImageData(RBI,0,0);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='medium';ctx.drawImage(RB,0,0,CW,CH);
  for(const [n,x,y,fs,col] of labels){ctx.font=`600 ${fs}px Inter,sans-serif`;ctx.textAlign='center';ctx.fillStyle=col;ctx.fillText(n,x,y);}
}
function chevron(rel,rgb,alpha,size,R){
  const cx=CW/2+Math.sin(rel)*R,cy=CH/2-Math.cos(rel)*R;
  ctx.save();ctx.translate(cx,cy);ctx.rotate(rel);ctx.fillStyle=`rgba(${rgb},${alpha})`;
  ctx.beginPath();ctx.moveTo(0,-size);ctx.lineTo(size*0.8,size*0.4);ctx.lineTo(0,0);ctx.lineTo(-size*0.8,size*0.4);ctx.fill();ctx.restore();
}
// what the Phantom looks like to everyone else, by where it is: crawling on a floor or wall, hanging from a ceiling,
// or drifting as a great shadow. Inside a wall or floor it isn't drawn at all.
function phantomSprites(e,r,T){
  const st=e.ps||'floor';if(st==='in')return [];
  const fr=e.m>0&&Math.floor(T*6)%2?1:0;
  if(st==='air')return [{tex:TX.shade,eyes:TX.shadeEyes,z:(e.pz||0)-0.7,hgt:1.5,alpha:.7}];
  if(st==='ceil')return [{tex:TX.crawlUp[fr],eyes:TX.crawlUpEyes,z:phCeil(r.x)-0.8,hgt:.8}];
  if(st==='wall')return [{tex:TX.crawl[fr],eyes:TX.crawlEyes,z:Math.max(phFloor(r.x,r.y),(e.pz||0)-0.4),hgt:.8}];
  return [{tex:TX.crawl[fr],eyes:TX.crawlEyes,z:phFloor(r.x,r.y),hgt:.8}];
}
// direction of (x,y) relative to where you're looking: 0 = straight ahead, +90° = to your right
const relAng=(x,y,P,ang)=>{const r=Math.atan2(y-P.y,x-P.x)-ang;return Math.atan2(Math.sin(r),Math.cos(r));};
