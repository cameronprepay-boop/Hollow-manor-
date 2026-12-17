/* ---------- 3D renderer (beta): the same house, built as real 3D geometry with three.js ----------
   Walls, floors, ceilings, stairs and furniture are real meshes, lit by the house's light map (baked into the
   vertices) plus real spotlights for torches, with shadows from your own torch. People, props and candles are
   still the hand-drawn sprites. The game logic is untouched: this only replaces how the first-person view is drawn. */
const R3={ok:null,ren:null,scene:null,cam:null,forM:null,world:null,aimables:[],solid:[],spr:{},torch:null,others:[],glow:null,ray:null,labels:[]};
function r3Supported(){
  if(R3.ok!==null)return R3.ok;
  try{const c=document.createElement('canvas');R3.ok=!!(window.THREE&&(c.getContext('webgl2')||c.getContext('webgl')));}catch(e){R3.ok=false;}
  return R3.ok;
}
const use3D=()=>SET.gfx==='3d'&&r3Supported();
function r3Init(){
  if(R3.ren)return;const T3=THREE;
  const cv=document.createElement('canvas');cv.id='cv3';cv.style.cssText='position:fixed;inset:0;width:100%;height:100%;display:none;z-index:0';
  $('cv').parentNode.insertBefore(cv,$('cv'));R3.cv=cv;
  const ren=new T3.WebGLRenderer({canvas:cv,antialias:!TOUCH,powerPreference:'high-performance'});
  ren.shadowMap.enabled=true;ren.shadowMap.type=T3.PCFShadowMap;ren.setClearColor(0x020304,1);R3.ren=ren;
  R3.scene=new T3.Scene();R3.scene.fog=new T3.Fog(0x020304,8,19);
  R3.cam=new T3.PerspectiveCamera(60,1,0.04,40);R3.cam.rotation.order='YXZ';R3.scene.add(R3.cam);
  // your torch: a real spotlight that casts shadows
  const sl=new T3.SpotLight(0xfff0d0,0,10,0.52,0.55,1);sl.castShadow=true;sl.shadow.mapSize.set(TOUCH?512:1024,TOUCH?512:1024);sl.shadow.camera.near=0.1;sl.shadow.bias=-0.002;
  R3.scene.add(sl);R3.scene.add(sl.target);R3.torch=sl;
  // other seekers' torches (no shadows)
  for(let k=0;k<2;k++){const o=new T3.SpotLight(0xfff0d0,0,9,0.5,0.6,1);R3.scene.add(o);R3.scene.add(o.target);R3.others.push(o);}
  // a faint glow around you, so you never stand in total black
  R3.glow=new T3.PointLight(0xc8c0b0,0,3,1);R3.scene.add(R3.glow);
  R3.ray=new T3.Raycaster();R3.ray.far=CFG.reach+0.4;
}
const T3TEX=new Map();
function texFromCanvas(c,rep){
  let t=c._t3;if(t)return t;const T3=THREE;t=new T3.CanvasTexture(c);t.colorSpace=T3.SRGBColorSpace;t.anisotropy=4;
  if(rep){t.wrapS=t.wrapT=T3.RepeatWrapping;}c._t3=t;return t;
}
function texFromPixels(arr,key){
  if(T3TEX.has(key))return T3TEX.get(key);const T3=THREE;
  const t=new T3.DataTexture(new Uint8Array(arr.buffer,arr.byteOffset,arr.byteLength).slice(),32,32,T3.RGBAFormat,T3.UnsignedByteType);
  t.wrapS=t.wrapT=T3.RepeatWrapping;t.magFilter=T3.LinearFilter;t.minFilter=T3.LinearMipmapLinearFilter;t.generateMipmaps=true;t.colorSpace=T3.SRGBColorSpace;t.anisotropy=4;t.flipY=false;t.needsUpdate=true;
  T3TEX.set(key,t);return t;
}
// materials: baked light comes in through the vertex colours and is added on top of the real lights
function bakedMat(opts){
  const m=new THREE.MeshLambertMaterial(Object.assign({vertexColors:true,shadowSide:THREE.DoubleSide},opts));
  m.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <color_fragment>','').replace('#include <lights_fragment_end>','#include <lights_fragment_end>\n#ifdef USE_COLOR\nreflectedLight.indirectDiffuse += diffuseColor.rgb * vColor.rgb;\n#endif');};
  m.customProgramCacheKey=()=>'baked';return m;
}
// geometry is collected per material, then merged into one mesh each
function r3Build(){
  const T3=THREE,scene=R3.scene;
  if(R3.world){scene.remove(R3.world);R3.world.traverse(o=>{if(o.geometry)o.geometry.dispose();});}
  for(const id in R3.spr){scene.remove(R3.spr[id]);}R3.spr={};
  const world=new T3.Group();R3.world=world;scene.add(world);R3.forM=M;R3.solid=[];R3.aimables=[];
  const B={},W=M.W,H=M.H,lm=M.lm,F2=2*FH;
  const bucket=(key,mk)=>B[key]||(B[key]={mk,p:[],u:[],c:[],n:[]});
  const L=i=>{if(M.outdoor)return isNight()?Math.max(0.16,(i>=0&&lm[i]||0)*0.95):0.95;const v=Math.min(1,(i>=0&&lm[i]||0)*0.95+(isDark()?0.006:0.035));return v;};
  // a quad from 4 corners (counter-clockwise seen from the front), uv rect and light at each corner
  function quad(key,mk,a,b,c,d,uv,l,n){const q=bucket(key,mk);const [u0,v0,u1,v1]=uv;
    for(const [P,U] of [[a,[u0,v0]],[b,[u1,v0]],[c,[u1,v1]],[a,[u0,v0]],[c,[u1,v1]],[d,[u0,v1]]]){q.p.push(P[0],P[1],P[2]);q.u.push(U[0],U[1]);q.c.push(l,l,l);q.n.push(n[0],n[1],n[2]);}}
  // a vertical face on the boundary of a tile: centre (cx,cz), outward normal (nx,nz), from y0 to y1
  function wallFace(key,mk,cx,cz,nx,nz,y0,y1,l,v0=0,v1=1,half=0.5){
    const rx=nz,rz=-nx,A=[cx-rx*half,y0,cz-rz*half],Bp=[cx+rx*half,y0,cz+rz*half];
    quad(key,mk,A,Bp,[Bp[0],y1,Bp[2]],[A[0],y1,A[2]],[0,v0,1,v1],l,[nx,0,nz]);}
  const isWall=i=>M.g[i]&&!M.lowH[i]&&!isCutout(i),open=i=>i>=0&&!isWall(i);
  const roomNear=(j)=>{if(M.room[j]>=0)return M.room[j];const x=j%W,y=Math.floor(j/W);return roomAt(x+.5,y+.5);};
  const wallMat=tex=>()=>bakedMat({map:texFromCanvas(tex)});
  for(let lvl=0;lvl<2;lvl++){const off=lvl*OX,y0=lvl*FH;
    for(let y=0;y<H;y++)for(let x=0;x<FW;x++){const i=y*W+x+off,X=x,Z=y;
      if(isWall(i)){
        // faces toward open neighbours
        for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=FW||ny>=H)continue;const j=ny*W+nx+off;if(!open(j))continue;
          let tex;if(M.ob[i])tex=TX.ob[OBK[M.ob[i]-1]];else{const r=roomNear(j);tex=wallTexFor(r>=0?r:(lvl?4:1),M.sp[i]);}
          const key='w'+(tex._id||(tex._id=Math.random().toString(36).slice(2)));
          wallFace(key,wallMat(tex),X+.5+dx*.5,Z+.5+dy*.5,dx,dy,y0,y0+FH,L(j));}
        continue;}
      if(lvl===1&&M.hole[i])continue;
      // floor, ceiling
      if(!(lvl===0&&M.stair[i])){const ft=M.ft[i];
        quad('f'+ft,()=>bakedMat({map:texFromPixels(TX.floor[ft],'f'+ft)}),[X,y0,Z+1],[X+1,y0,Z+1],[X+1,y0,Z],[X,y0,Z],[0,0,1,1],L(i),[0,1,0]);}
      const ceilY=y0+FH,holeAbove=lvl===0&&M.hole[i+OX];
      if(!holeAbove&&!M.outdoor)quad('c',()=>bakedMat({map:texFromPixels(TX.ceil,'c'),color:0xbbbbbb}),[X,ceilY,Z],[X+1,ceilY,Z],[X+1,ceilY,Z+1],[X,ceilY,Z+1],[0,0,1,1],L(i)*0.8,[0,-1,0]);
      // doorway lintel
      if(doorAt[i]>=0){const r=roomNear(i),tex=wallTexFor(r>=0?r:1,0),key='l'+(tex._id||(tex._id=Math.random().toString(36).slice(2)));
        for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const j=(y+dy)*W+x+dx+off;if(!isWall(j))wallFace(key,wallMat(tex),X+.5+dx*.5,Z+.5+dy*.5,dx,dy,y0+CFG.DOORH,y0+FH,L(j),0.69,1);}
        quad('lb',()=>bakedMat({color:0x2a1a0e}),[X,y0+CFG.DOORH,Z],[X+1,y0+CFG.DOORH,Z],[X+1,y0+CFG.DOORH,Z+1],[X,y0+CFG.DOORH,Z+1],[0,0,1,1],L(i)*0.6,[0,-1,0]);}
      // low furniture, banisters and railings
      if(M.g[i]&&M.lowH[i]){const kind=OBK[M.ob[i]-1],h=M.lowH[i],tex=TX.ob[kind];
        if(kind==='banister'||kind==='railing'){
          // a thin see-through balustrade on the edge facing the stairwell
          for(const [dx] of [[1],[-1]]){const j=y*W+x+dx;if(!(M.stair[j]||(lvl===1&&M.hole[j+OX])||(lvl===1&&M.hole[i+dx])))continue;
            const ex=X+.5+dx*.45;
            wallFace('bal',()=>bakedMat({map:texFromCanvas(TX.ob.banister),transparent:false,alphaTest:0.5,side:T3.DoubleSide}),ex,Z+.5,dx,0,y0+Math.max(0,h-0.55),y0+h,L(i));
            if(h>0.6)wallFace('str',()=>bakedMat({map:texFromCanvas(TX.ob.stringer),side:T3.DoubleSide}),ex,Z+.5,dx,0,y0,y0+h-0.55,L(i)*0.8);}
          continue;}
        const key='o'+kind;
        for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]])wallFace(key,()=>bakedMat({map:texFromCanvas(tex)}),X+.5+dx*.5,Z+.5+dy*.5,dx,dy,y0,y0+h,L(i));
        quad('t'+kind,()=>bakedMat({color:new T3.Color(LOWTOP[kind])}),[X,y0+h,Z+1],[X+1,y0+h,Z+1],[X+1,y0+h,Z],[X,y0+h,Z],[0,0,1,1],L(i),[0,1,0]);}
    }}
  // the grand staircase: 12 solid treads with red runners
  if(!M.outdoor)for(let k=1;k<=12;k++){const z0=10-k/3,z1=z0+1/3,h=k*FH/12,li=Math.floor(z0)*W+14,l=L(li);
    quad('st',()=>bakedMat({map:texFromPixels(TX.floor[6],'f6')}),[12,h,z1],[17,h,z1],[17,h,z0],[12,h,z0],[0,0,5,1/3],l,[0,1,0]);
    wallFace('sr',()=>bakedMat({map:texFromCanvas(TX.ob.stair)}),14.5,z1,0,1,h-FH/12,h,l,0,1,2.5);
    for(const dx of [-1,1])quad('ss',()=>bakedMat({map:texFromCanvas(TX.ob.stringer)}),...(dx<0?[[12,0,z0],[12,0,z1],[12,h,z1],[12,h,z0]]:[[17,0,z1],[17,0,z0],[17,h,z0],[17,h,z1]]),[0,0,1,1],l*0.8,[dx,0,0]);}
  // merge each bucket into a mesh
  for(const k in B){const q=B[k],g=new T3.BufferGeometry();
    g.setAttribute('position',new T3.Float32BufferAttribute(q.p,3));g.setAttribute('uv',new T3.Float32BufferAttribute(q.u,2));
    g.setAttribute('color',new T3.Float32BufferAttribute(q.c,3));g.setAttribute('normal',new T3.Float32BufferAttribute(q.n,3));
    const mesh=new T3.Mesh(g,q.mk());mesh.castShadow=!/^[fc]/.test(k);mesh.receiveShadow=true;world.add(mesh);R3.solid.push(mesh);}
  R3.gU=null;r3Grass(world);r3Stones(world);
}
// light baked into the vertices only changes when a candle is lit: rebuild then
let R3_LIT=-1;
// blend: false (solid cut-out), 'add' (glows), 'alpha' (see-through)
function r3Sprite(key,tex,blend){
  blend=blend===true?'add':blend||'';
  let s=R3.spr[key];
  if(s&&s.userData.blend===blend){if(s.userData.tex!==tex){s.material.map=texFromCanvas(tex);s.userData.tex=tex;}return s;}
  if(s)R3.scene.remove(s);
  const m=new THREE.SpriteMaterial({map:texFromCanvas(tex),alphaTest:blend?0.01:0.5,transparent:!!blend,depthWrite:!blend,fog:blend!=='add'});
  if(blend==='add')m.blending=THREE.AdditiveBlending;
  s=new THREE.Sprite(m);s.userData.tex=tex;s.userData.blend=blend;R3.spr[key]=s;R3.scene.add(s);return s;
}
// a flat panel fixed to a wall (face boards, mirrors, clocks...): a plane facing out of the wall, not a billboard
function r3Panel(key,tex){
  let s=R3.spr[key];
  if(s&&s.userData.panel&&!s.userData.rock){if(s.userData.tex!==tex){s.material.map=texFromCanvas(tex);s.material.needsUpdate=true;s.userData.tex=tex;}}
  else{if(s)R3.scene.remove(s);const m=new THREE.MeshBasicMaterial({map:texFromCanvas(tex),alphaTest:0.5,side:THREE.FrontSide});
    if(!R3.planeG){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-.5,-.5,0,.5,-.5,0,.5,.5,0,-.5,.5,0],3));
      g.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,1,1,0,1],2));g.setIndex([0,1,2,0,2,3]);g.computeBoundingSphere();R3.planeG=g;}
    s=new THREE.Mesh(R3.planeG,m);s.userData.panel=true;s.userData.tex=tex;R3.spr[key]=s;R3.scene.add(s);}
  if(tex._dirty){texFromCanvas(tex).needsUpdate=true;tex._dirty=false;}
  return s;
}
function render3Dgl(P,ang,feetZ,horOffC,role){
  initTextures();r3Init();AIM=null;R3.used=true;
  const T=now(),T3=THREE;FLK=0.95+0.05*Math.sin(T*13)*Math.sin(T*7.3);if(isOutdoor()&&!isNight())FLK=1;
  // outdoors: sky colour and a long haze by day, a short dark one by night
  {const f=R3.scene.fog,o=isOutdoor(),n=isNight(),c=o?(n?0x080b16:0xbfd4e2):0x020304;f.color.setHex(c);f.near=o?(n?5:18):8;f.far=o?(n?17:62):19;R3.ren.setClearColor(o?(n?0x070a14:0x8ab6dc):0x020304,1);}
  const lit=M.candles?litCount():0;
  if(R3.forM!==M||lit!==R3_LIT||R3.ver!==M.ver){R3_LIT=lit;R3.ver=M.ver;r3Build();}
  // size
  const ren=R3.ren,dpr=Math.max(0.35,Math.min(window.devicePixelRatio||1,1.5,QW/CW));
  if(R3.cv.style.display!=='block')R3.cv.style.display='block';
  if(R3.w!==CW||R3.h!==CH||R3.dpr!==dpr){R3.w=CW;R3.h=CH;R3.dpr=dpr;ren.setPixelRatio(dpr);ren.setSize(CW,CH,false);}
  // camera: same field of view as the classic view
  const cam=R3.cam,aspect=CW/CH,f=(CW/2)/viewPlane();cam.aspect=aspect;cam.fov=2*Math.atan((CH/2)/f)*180/Math.PI;cam.updateProjectionMatrix();
  const E=CFG.EYE+feetZ,gx=toGround(P.x),gy=P.y;
  cam.position.set(gx,E,gy);cam.rotation.y=-ang-Math.PI/2;cam.rotation.x=Math.atan2(horOffC,f);cam.updateMatrixWorld();
  // lights
  const fwd=new T3.Vector3(0,0,-1).applyQuaternion(cam.quaternion);
  const tl=R3.torch;
  if(LT.me&&LT.R>0){tl.intensity=4.2*LT.k*FLK;tl.distance=LT.R*1.25;tl.position.set(gx+Math.cos(ang+1.57)*0.12,E-0.12,gy+Math.sin(ang+1.57)*0.12);
    tl.target.position.copy(cam.position).addScaledVector(fwd,4);tl.target.updateMatrixWorld();tl.castShadow=true;}
  else{tl.intensity=0;tl.castShadow=false;}
  let k=0;
  if(V.ph==='seek')for(const id of (V.seekers||[])){if(id===NET.me||k>=R3.others.length)continue;const e=V.ents[id],r=RP[id]||e;if(!e||!e.to||e.bt<=0||cloakedFor(id,role)||ghostFor(id,role))continue;
    const o=R3.others[k++],R=torchR(e.bt),ex=toGround(r.x),ez=ezAt(r.x,r.y);o.intensity=4*(e.bt<CFG.battery*0.25&&Math.sin(T*23)*Math.sin(T*7.7)>0.6?0.5:1);o.distance=R*1.2;
    o.position.set(ex+Math.cos(e.a)*0.3,ez+0.62,r.y+Math.sin(e.a)*0.3);o.target.position.set(ex+Math.cos(e.a)*4,ez+0.2,r.y+Math.sin(e.a)*4);o.target.updateMatrixWorld();}
  for(;k<R3.others.length;k++)R3.others[k].intensity=0;
  R3.glow.position.copy(cam.position);R3.glow.distance=LT.amb*1.2;R3.glow.intensity=LT.ambK*(role==='seeker'?1.4:0.9)*(isDark()?0.6:1);
  /* sprites: the same list as the classic view */
  const seen=new Set(),labels=[];
  const putPanel=(key,o)=>{const s=r3Panel(key,o.tex);seen.add(key);const w=Math.hypot(o.x1-o.x0,o.y1-o.y0);
    s.position.set(toGround(o.x),o.z+o.hgt/2,o.y);s.rotation.set(0,Math.atan2(o.nx,o.ny),0);s.scale.set(w,o.hgt,1);s.visible=true;
    s.userData.aim=o.aim||null;s.userData.aimFn=o.aimFn||null;
    const dx=toGround(o.x)-gx,dy=o.y-gy,fw=dx*Math.cos(ang)+dy*Math.sin(ang),sd=-dx*Math.sin(ang)+dy*Math.cos(ang);
    const b=light(Math.max(0.1,fw),Math.max(-1,Math.min(1,sd/(Math.max(0.1,fw)*0.66))),lmAt(o.x,o.y),LT.beam&&!LT.me?LT.beam[tileOf(o.x,o.y)]:0);
    s.material.color.setScalar(o.glow?1:Math.min(1,b*1.05));return s;};
  const put=(key,tex,x,y,z,hgt,opt={})=>{if(opt.wk==='rock'){const s=r3Rock(key,[...key].reduce((a,ch)=>(a*31+ch.charCodeAt(0))%997,7)+1);seen.add(key);
      s.position.set(toGround(x),z,y);s.visible=true;s.userData.aim=opt.aim||null;
      const dx=toGround(x)-gx,dy=y-gy,fw=dx*Math.cos(ang)+dy*Math.sin(ang),sd=-dx*Math.sin(ang)+dy*Math.cos(ang);
      s.material.color.setScalar(Math.min(1,light(Math.max(0.1,fw),Math.max(-1,Math.min(1,sd/(Math.max(0.1,fw)*0.66))),lmAt(x,y),LT.beam&&!LT.me?LT.beam[tileOf(x,y)]:0)*1.05));return s;}
    if(opt.wk){const pn=asPanel({x,y,z,hgt,tex,glow:opt.glow,aim:opt.aim},opt.wk);if(pn.panel)return putPanel(key,pn);}
    const s=r3Sprite(key,tex,opt.add?'add':opt.trans?'alpha':'');seen.add(key);const w=hgt*tex.width/tex.height;
    s.position.set(toGround(x),z+hgt/2,y);s.scale.set(w,hgt,1);s.visible=true;s.userData.aim=opt.aim||null;
    if(!opt.noFog&&!opt.add&&!opt.raw){const dx=toGround(x)-gx,dy=y-gy,d=Math.hypot(dx,dy),fw=dx*Math.cos(ang)+dy*Math.sin(ang),sd=-dx*Math.sin(ang)+dy*Math.cos(ang);
      const b=light(Math.max(0.1,fw),Math.max(-1,Math.min(1,sd/(Math.max(0.1,fw)*0.66))),lmAt(x,y),LT.beam&&!LT.me?LT.beam[tileOf(x,y)]:0);s.material.color.setScalar(opt.glow?1:Math.min(1,b*1.05));}
    else s.material.color.setScalar(1);
    s.material.opacity=opt.alpha==null?1:opt.alpha;
    if(opt.name)labels.push([opt.name,s,hgt,opt.col]);return s;};
  for(const id in V.ents){if(id===NET.me)continue;const e=V.ents[id],r=RP[id]||e,rl=V.roles[id];
    if(rl==='hider'&&e.p)put('e'+id,TX.prop[e.p],r.x,r.y,ezAt(r.x,r.y),PT[e.p].h,{aim:{kind:'h',name:PT[e.p].n},glow:lampGlow(e.p),wk:e.p});
    else if(rl==='seeker'&&e.p&&PT[e.p]){const mm=mimicLook(id,e,r,role,T);put('e'+id,mm.tex,r.x+mm.dx,r.y,ezAt(r.x,r.y),PT[e.p].h,{aim:mm.aim,glow:lampGlow(e.p),wk:e.p});}
    else if(rl==='seeker'&&isPhantomMode()){let k=0;for(const s of phantomSprites(e,r,T)){
        put('e'+id+'_'+k,s.tex,r.x,r.y,s.z,s.hgt,{name:role==='hider'?null:V.names[id],col:ROLE[rl].c,trans:(s.alpha||1)<1,alpha:s.alpha||1});
        put('x'+id+'_'+k,s.eyes,r.x,r.y,s.z+0.001,s.hgt,{add:true}).position.addScaledVector(fwd,-0.01);k++;}}
    else if(rl==='seeker'){if(cloakedFor(id,role))continue;const gh=ghostFor(id,role),mv=e.m>0,fr=mv&&Math.floor(T*3.6)%2?1:0,tw=mv?Math.sin(T*9.3)*0.03+(Math.sin(T*2.1)>0.93?0.06:0):Math.sin(T*1.3)*0.008;
      const sx=r.x+Math.cos(e.a+1.57)*tw,sy=r.y+Math.sin(e.a+1.57)*tw;
      put('e'+id,TX.seek[fr],sx,sy,ezAt(r.x,r.y),1.35,{name:role==='hider'?null:V.names[id],col:ROLE[rl].c,trans:gh,alpha:gh?0.3:1});
      put('x'+id,TX.seekEyes[fr],sx,sy,ezAt(r.x,r.y)+0.001,1.35,{add:true,alpha:gh?0.4:1}).position.addScaledVector(fwd,-0.01);
      if(!gh)put('m'+id,TX.mist,r.x,r.y,ezAt(r.x,r.y)-0.02,.32+0.04*Math.sin(T*2+r.x),{trans:true,raw:true,alpha:.8}).position.addScaledVector(fwd,0.02);
      if(V.ph==='seek'&&e.to&&e.bt>0&&!gh){const back=Math.atan2(P.y-r.y,P.x-r.x),off=angDiff(back,e.a);
        if(off<0.6){const kk=1-off/0.6;put('f'+id,TX.flare,r.x+Math.cos(e.a)*0.3+Math.cos(e.a+1.57)*0.17,r.y+Math.sin(e.a)*0.3+Math.sin(e.a+1.57)*0.17,ezAt(r.x,r.y)+0.5-0.12*kk-0.06,0.12+0.26*kk,{add:true,alpha:Math.min(1,kk*1.3)});}}}
    else put('e'+id,figFor(id,rl),r.x,r.y,ezAt(r.x,r.y),rl==='hider'&&isOutdoor()?(e.m>0?1.15:0.5):0.85,{name:rl==='hider'&&!isStatue()?null:V.names[id],col:ROLE[rl]?ROLE[rl].c:'#fff',aim:rl==='hider'?{kind:'h',name:V.names[id]}:null});}
  M.props.forEach((p,i)=>{let x=p.x;if(V.wob[i]>T)x+=Math.sin(T*48)*0.05;put('p'+i,TX.prop[p.k],x,p.y,isUp(p.x)?FH:0,PT[p.k].h,{glow:lampGlow(p.k),aim:{kind:'p',i,name:PT[p.k].n},wk:p.k});});
  {const fp=[];facePanels(role,T,fp);for(const o of fp)putPanel(o.k,o);}
  {const pz=M.puzzle;if(pz){M.busts.forEach((b,i)=>{const s=pz.sym[i],on=pz.open||pz.order.slice(0,pz.prog).includes(i);
      put('z'+i,(on?TX.bustLit:TX.bust)[s],b[0],b[1],(isUp(b[0])?FH:0)+0.55,.5,{glow:on,aim:{kind:'z',i,name:`bust marked with a ${SYMN[s]}`}});});
    if(pz.note)put('n0',TX.note,pz.note[0],pz.note[1],isUp(pz.note[0])?FH:0,.55,{aim:{kind:'n',name:noteText()}});}}
  (M.candles||[]).forEach((cd,i)=>{if(!cd.lit&&!isSecretTile(tileOf(cd.x,cd.y)))put('ch'+i,TX.flare,cd.x,cd.y,(isUp(cd.x)?FH:0)+0.02,.95,{add:true,alpha:(0.32+0.18*Math.sin(T*3+i))*(isDark()?0.35:1)});});
  (M.candles||[]).forEach((cd,i)=>put('c'+i,cd.w>1?(cd.lit?TX.blackcandle:TX.blackcandleLit):(cd.lit?TX.candle:TX.candleLit),cd.x,cd.y,isUp(cd.x)?FH:0,.62,{glow:true,aim:role==='hider'&&!cd.lit?{kind:'c',i,name:'candle (hold to light)'}:null}));
  M.chand.forEach(([x,y],i)=>put('h'+i,TX[M.lamp]||TX.chand,x,y,(isUp(x)?2*FH:FH)-0.42,.36,{noFog:!isDark()}));
  (M.lifts||[]).forEach((i,k)=>put('lift'+k,TX.lift,i%M.W+.5,Math.floor(i/M.W)+.5,isUp(i%M.W)?FH:0,1.05,{}));
  for(const o of extraSprites(role,T))put(o.k,o.tex,o.x,o.y,o.z,o.hgt,o.opt);
  {const hp=houndPos();if(hp){const rt=(hp.vx*Math.cos(ang+1.5708)+hp.vy*Math.sin(ang+1.5708))>=0,fr=hp.howl?0:Math.floor(T*9)%2;
    put('hd',(rt?TX.houndR:TX.houndL)[fr],hp.x,hp.y,ezAt(hp.x,hp.y)+(hp.howl?0:Math.abs(Math.sin(T*14))*.05),.62,{noFog:true});
    put('hm',TX.mist,hp.x,hp.y,ezAt(hp.x,hp.y)-0.02,.3,{trans:true,raw:true,alpha:.65});}}
  for(const di of (V.sl||[])){const d=M.doors[di];if(d)put('s'+di,TX.salt,d.x+.5,d.y+.5,(isUp(d.x)?FH:0)+0.005,.07,{noFog:true});}
  for(const key in R3.spr)if(!seen.has(key))R3.spr[key].visible=false;
  r3GrassTick(T);
  ren.render(R3.scene,cam);
  // what you're aiming at: the first thing the centre of the screen hits
  {const ray=R3.ray;ray.setFromCamera(new T3.Vector2(0,0),cam);ray.far=CFG.reach+0.4;
    const cand=[...R3.solid];for(const key in R3.spr){const s=R3.spr[key];if(s.visible&&(s.userData.aim||s.userData.aimFn))cand.push(s);}
    const hits=ray.intersectObjects(cand,false);
    for(const h of hits){const u=h.object.userData;if(h.object.isSprite||u.panel||u.rock){const a=u.aimFn?(h.uv?u.aimFn(h.uv.x,1-h.uv.y):null):u.aim;if(a&&h.distance<=CFG.reach+0.2)AIM=Object.assign({d:h.distance},a);break;}else break;}}
  // name tags, drawn on the 2D layer
  const v=new T3.Vector3();
  for(const [n,s,hgt,col] of labels){v.copy(s.position);v.y+=hgt/2+0.08;const d=v.distanceTo(cam.position);v.project(cam);
    if(v.z>1||v.z<-1||d>12)continue;const x=(v.x+1)/2*CW,y=(1-v.y)/2*CH;ctx.font=`600 ${Math.max(11,Math.min(18,140/d))}px Inter,sans-serif`;ctx.textAlign='center';ctx.fillStyle=col;ctx.fillText(n,x,y);}
}
function hide3D(){if(R3.cv&&R3.cv.style.display!=='none')R3.cv.style.display='none';}
