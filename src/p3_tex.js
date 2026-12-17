/* ---------- textures (all drawn in code) ---------- */
const TX={};
function mkCanvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return [c,c.getContext('2d')];}
function mkFigure(col,dark,seeker){
  const [c,x]=mkCanvas(40,64);
  x.fillStyle='rgba(0,0,0,.35)';x.beginPath();x.ellipse(20,62,13,2.5,0,0,Math.PI*2);x.fill();
  x.fillStyle=dark;x.beginPath();x.moveTo(8,62);x.lineTo(11,30);x.quadraticCurveTo(20,24,29,30);x.lineTo(32,62);x.fill();
  x.fillStyle=col;x.beginPath();x.moveTo(11,62);x.lineTo(13.5,32);x.quadraticCurveTo(20,27.5,26.5,32);x.lineTo(29,62);x.fill();
  x.fillStyle=seeker?dark:col;x.beginPath();x.arc(20,19,9,0,Math.PI*2);x.fill();
  x.fillStyle='#0a0b0f';x.beginPath();x.ellipse(20,21,6,5,0,0,Math.PI*2);x.fill();
  x.fillStyle=seeker?'#ffd0d0':'#eafff4';x.fillRect(16,20,2.5,2);x.fillRect(21.5,20,2.5,2);
  x.fillStyle='#222';x.fillRect(28,38,4,9);x.fillStyle='rgba(255,232,170,.95)';x.fillRect(28,38,4,3);
  return c;
}
// the seeker: a towering antlered shape in a black, smoking cloak, with a cracked skull mask and long claws. f = walking frame
function mkSeeker(f){
  const [c,x]=mkCanvas(56,128),sw=f?2:-2,cx=28;
  x.fillStyle='rgba(0,0,0,.55)';x.beginPath();x.ellipse(cx,126,19,3,0,0,7);x.fill();
  // antlers, branching out of the hood
  x.strokeStyle='#0d0a0d';x.lineCap='round';
  for(const d of [-1,1]){x.lineWidth=2.6;x.beginPath();x.moveTo(cx+d*5,15);x.quadraticCurveTo(cx+d*13,9,cx+d*15,1);x.stroke();
    x.lineWidth=1.6;x.beginPath();x.moveTo(cx+d*9,11);x.lineTo(cx+d*19,7);x.moveTo(cx+d*13,6);x.lineTo(cx+d*11,1);x.moveTo(cx+d*7,13);x.lineTo(cx+d*14,15);x.moveTo(cx+d*16,8);x.lineTo(cx+d*21,3);x.stroke();}
  // cloak with a long, shredded hem
  const g=x.createLinearGradient(0,20,0,126);g.addColorStop(0,'#0e0b10');g.addColorStop(.6,'#060508');g.addColorStop(1,'#020203');x.fillStyle=g;
  x.beginPath();x.moveTo(17,28);x.quadraticCurveTo(cx,16,39,28);x.lineTo(44+sw*.5,74);x.lineTo(49+sw,121);
  for(let i=0;i<13;i++){const px=49+sw-i*(42/12),py=i%2?106+((i*7)%9):125-((i*3)%4);x.lineTo(px,py);}
  x.lineTo(7+sw,121);x.lineTo(12+sw*.5,74);x.closePath();x.fill();
  x.strokeStyle='rgba(80,8,14,.5)';x.lineWidth=1;for(const lx of [21,27,33]){x.beginPath();x.moveTo(lx,38);x.lineTo(lx+sw*.6,112);x.stroke();}
  // smoke curling off the hem
  for(let i=0;i<7;i++){x.fillStyle=`rgba(8,6,10,${.35+(i%2)*.2})`;x.beginPath();x.ellipse(8+i*6.5+sw,117+(i%3)*2.5,3.2,5.5,(i%2-.5)*.6,0,7);x.fill();}
  // long arms, bony hands, hooked claws
  x.fillStyle='#08070a';x.beginPath();x.moveTo(16,34);x.lineTo(5-sw,92);x.lineTo(11-sw,93);x.lineTo(21,40);x.fill();
  x.beginPath();x.moveTo(40,34);x.lineTo(51+sw,92);x.lineTo(45+sw,93);x.lineTo(35,40);x.fill();
  x.strokeStyle='#c4bcac';x.lineWidth=1.1;for(const [hx,d] of [[8-sw,-1],[48+sw,1]])for(let k=0;k<4;k++){x.beginPath();x.moveTo(hx+k*d*1.3,92);x.quadraticCurveTo(hx+k*d*1.6+d*2.5,99+k,hx+k*d*1.3+d*1.2,106+k*1.4);x.stroke();}
  // hood
  x.fillStyle='#050406';x.beginPath();x.moveTo(15,34);x.quadraticCurveTo(13,6,cx,5);x.quadraticCurveTo(43,6,41,34);x.quadraticCurveTo(cx,28,15,34);x.fill();
  // skull mask: long, cracked, a slit of teeth, a dark drip
  const mg=x.createLinearGradient(0,10,0,36);mg.addColorStop(0,'#d9d2c2');mg.addColorStop(1,'#857e70');x.fillStyle=mg;
  x.beginPath();x.moveTo(cx-7,14);x.quadraticCurveTo(cx,7,cx+7,14);x.lineTo(cx+6,28);x.quadraticCurveTo(cx,38,cx-6,28);x.closePath();x.fill();
  x.fillStyle='#000';x.beginPath();x.ellipse(cx-3.4,18,2.7,3.7,-.25,0,7);x.fill();x.beginPath();x.ellipse(cx+3.4,18,2.7,3.7,.25,0,7);x.fill();
  x.beginPath();x.moveTo(cx,22.5);x.lineTo(cx-1.3,25.5);x.lineTo(cx+1.3,25.5);x.fill();
  x.fillStyle='#140606';x.fillRect(cx-5,28,10,3.2);x.fillStyle='#d8d0bc';for(let k=0;k<5;k++){x.fillRect(cx-4.6+k*2,28,1.1,1.7);x.fillRect(cx-3.6+k*2,29.6,1.1,1.5);}
  x.strokeStyle='#2a2520';x.lineWidth=.8;x.beginPath();x.moveTo(cx+2,9);x.lineTo(cx+.6,14);x.lineTo(cx+2.6,19.5);x.lineTo(cx+1,26);x.stroke();
  x.beginPath();x.moveTo(cx-5,13);x.lineTo(cx-3,15.5);x.stroke();
  x.fillStyle='#5a080c';x.fillRect(cx-4,21.5,1,4.5);x.fillRect(cx+3.6,31,1,3.5);
  return c;
}
// the eyes are drawn separately, unlit, so they glow in the dark
function mkSeekerEyes(){
  const [c,x]=mkCanvas(56,128);
  for(const ex of [24.6,31.4]){const g=x.createRadialGradient(ex,18,0,ex,18,6);g.addColorStop(0,'rgba(255,235,210,1)');g.addColorStop(.22,'rgba(255,40,24,.95)');g.addColorStop(1,'rgba(255,0,0,0)');
    x.fillStyle=g;x.fillRect(ex-6,12,12,12);}
  return c;
}
// the Phantom, crawling: a long, pale, starved body on all fours, limbs bent too far, its head hanging forward under
// a curtain of black hair. f = limb frame, flip = upside down (hanging from a ceiling)
function mkCrawler(f,flip){
  const [c,x]=mkCanvas(96,48),s=f?1:-1;
  if(flip){x.translate(0,48);x.scale(1,-1);}
  x.fillStyle='rgba(0,0,0,.4)';x.beginPath();x.ellipse(48,46,38,2.2,0,0,7);x.fill();
  const skin='#b3ad9e',shade='#6f6a5f';x.lineCap='round';x.lineJoin='round';
  const limb=(sx,sy,kx,ky,ex,ey,w,col)=>{x.strokeStyle=col;x.lineWidth=w;x.beginPath();x.moveTo(sx,sy);x.lineTo(kx,ky);x.lineTo(ex,ey);x.stroke();};
  limb(28,25,20+s*3,7,12+s*5,45,3.6,shade);limb(66,24,74-s*3,6,82-s*5,45,3.2,shade);
  const g=x.createLinearGradient(0,16,0,34);g.addColorStop(0,'#c9c3b4');g.addColorStop(1,'#8a8478');x.fillStyle=g;
  x.beginPath();x.moveTo(22,24);x.quadraticCurveTo(30,14,48,16);x.quadraticCurveTo(64,15,72,22);x.quadraticCurveTo(66,32,48,32);x.quadraticCurveTo(30,33,22,24);x.fill();
  x.strokeStyle='rgba(60,55,48,.7)';x.lineWidth=1;for(let k=0;k<6;k++){x.beginPath();x.moveTo(36+k*4,19);x.quadraticCurveTo(38+k*4,25,36+k*4,31);x.stroke();}
  x.fillStyle='#d8d2c4';for(let k=0;k<7;k++){x.beginPath();x.arc(28+k*6,16.5+Math.abs(k-3)*0.4,1.3,0,7);x.fill();}
  limb(30,27,24-s*3,9,19-s*5,46,4.4,skin);limb(62,26,68+s*3,9,73+s*5,46,4,skin);
  x.strokeStyle=skin;x.lineWidth=1.2;for(const [hx,d] of [[19-s*5,-1],[73+s*5,1],[12+s*5,-1],[82-s*5,1]])for(let k=0;k<3;k++){x.beginPath();x.moveTo(hx,45.5);x.lineTo(hx+d*(2+k*2),47.5);x.stroke();}
  x.fillStyle='#bdb7a8';x.beginPath();x.ellipse(79,27,6,7,0.3,0,7);x.fill();
  x.fillStyle='#0b0909';x.beginPath();x.moveTo(72,21);x.quadraticCurveTo(80,17,86,23);x.lineTo(88,44);x.lineTo(84,40);x.lineTo(81,45);x.lineTo(78,39);x.lineTo(75,44);x.lineTo(73,36);x.closePath();x.fill();
  x.fillStyle='#120606';x.beginPath();x.ellipse(80,33,2.2,3.4,0,0,7);x.fill();
  return c;
}
function mkCrawlerEyes(flip){
  const [c,x]=mkCanvas(96,48);if(flip){x.translate(0,48);x.scale(1,-1);}
  for(const [ex,ey] of [[77.5,27.5],[81.5,28.5]]){const g=x.createRadialGradient(ex,ey,0,ex,ey,4);g.addColorStop(0,'rgba(255,240,220,1)');g.addColorStop(.3,'rgba(255,40,24,.95)');g.addColorStop(1,'rgba(255,0,0,0)');x.fillStyle=g;x.fillRect(ex-4,ey-4,8,8);}
  return c;
}
// the Phantom in flight: a vast shadow, ragged at the edges, long arms trailing, two coals for eyes
function mkShade(){
  const [c,x]=mkCanvas(96,128);
  const g=x.createRadialGradient(48,52,6,48,60,60);g.addColorStop(0,'rgba(4,2,6,.95)');g.addColorStop(.55,'rgba(6,3,9,.8)');g.addColorStop(1,'rgba(6,3,9,0)');
  x.fillStyle=g;x.beginPath();x.moveTo(48,6);x.quadraticCurveTo(74,10,78,40);x.quadraticCurveTo(94,70,86,100);
  for(let i=0;i<9;i++)x.lineTo(86-i*9.5,110+((i*7)%11)+(i%2?8:0));x.quadraticCurveTo(2,70,18,40);x.quadraticCurveTo(22,10,48,6);x.fill();
  x.strokeStyle='rgba(5,3,8,.7)';x.lineCap='round';for(const d of [-1,1]){x.lineWidth=5;x.beginPath();x.moveTo(48+d*20,44);x.quadraticCurveTo(48+d*42,70,48+d*38,104);x.stroke();
    x.lineWidth=1.6;for(let k=0;k<4;k++){x.beginPath();x.moveTo(48+d*38,104);x.lineTo(48+d*(36+k*2.5),116+k);x.stroke();}}
  for(let i=0;i<14;i++){x.fillStyle=`rgba(8,4,12,${.12+(i%3)*.06})`;x.beginPath();x.ellipse(12+i*5.5,100+((i*13)%20),4,9,(i%2-.5)*.5,0,7);x.fill();}
  return c;
}
function mkShadeEyes(){
  const [c,x]=mkCanvas(96,128);
  for(const ex of [41,55]){const g=x.createRadialGradient(ex,28,0,ex,28,7);g.addColorStop(0,'rgba(255,230,210,1)');g.addColorStop(.25,'rgba(255,30,20,.9)');g.addColorStop(1,'rgba(255,0,0,0)');x.fillStyle=g;x.fillRect(ex-7,21,14,14);}
  return c;
}
// the hound: a lean black shape with a ridged spine, showing its ribs, eyes burning. f = running frame, flip = facing left
function mkHound(f,flip){
  const [c,x]=mkCanvas(64,40),s=f?1:-1;
  if(flip){x.translate(64,0);x.scale(-1,1);}
  x.fillStyle='rgba(0,0,0,.45)';x.beginPath();x.ellipse(32,38,22,2,0,0,7);x.fill();
  for(let i=0;i<5;i++){x.fillStyle=`rgba(10,8,12,${.18+i*.05})`;x.beginPath();x.ellipse(6+i*3,18+(i%2)*3,4,3,0,0,7);x.fill();}
  x.strokeStyle='#0a090b';x.lineWidth=3;x.lineCap='round';
  for(const [lx,ph] of [[18,1],[24,-1],[42,-1],[48,1]]){const o=ph*s*4;x.beginPath();x.moveTo(lx,22);x.lineTo(lx+o*.5,30);x.lineTo(lx+o,37);x.stroke();}
  x.fillStyle='#0b0a0d';x.beginPath();x.moveTo(12,20);x.quadraticCurveTo(28,10,46,15);x.quadraticCurveTo(52,18,50,24);x.quadraticCurveTo(32,28,16,26);x.closePath();x.fill();
  x.strokeStyle='rgba(130,118,104,.5)';x.lineWidth=1;for(let r=0;r<4;r++){x.beginPath();x.moveTo(26+r*4,15);x.quadraticCurveTo(28+r*4,20,26+r*4,25);x.stroke();}
  x.fillStyle='#0b0a0d';for(let k=0;k<6;k++){x.beginPath();x.moveTo(18+k*5,15-k*.2);x.lineTo(20+k*5,9+(k%2)*2);x.lineTo(22+k*5,14);x.fill();}
  x.strokeStyle='#0b0a0d';x.lineWidth=2.5;x.beginPath();x.moveTo(13,20);x.quadraticCurveTo(4,14+s*3,2,22);x.stroke();
  x.fillStyle='#0d0b0e';x.beginPath();x.moveTo(46,14);x.lineTo(56,13);x.lineTo(63,19);x.lineTo(58,23);x.lineTo(48,24);x.closePath();x.fill();
  x.beginPath();x.moveTo(48,14);x.lineTo(50,5);x.lineTo(53,13);x.fill();
  x.fillStyle='#e8dcc8';for(let k=0;k<4;k++)x.fillRect(55+k*2,20.5,1,2);
  const eg=x.createRadialGradient(56,16,0,56,16,4);eg.addColorStop(0,'rgba(255,220,200,1)');eg.addColorStop(.35,'rgba(255,40,20,.95)');eg.addColorStop(1,'rgba(255,0,0,0)');x.fillStyle=eg;x.fillRect(52,12,8,8);
  return c;
}
function rr(x,a,b,w,h,r){x.beginPath();if(x.roundRect)x.roundRect(a,b,w,h,r);else x.rect(a,b,w,h);x.fill();}
const PD={
  wheelchair:x=>{x.strokeStyle='#2a2c2e';x.lineWidth=3;x.beginPath();x.arc(26,30,12,0,7);x.stroke();x.lineWidth=1.5;for(let a=0;a<6.28;a+=1.05){x.beginPath();x.moveTo(26,30);x.lineTo(26+Math.cos(a)*11,30+Math.sin(a)*11);x.stroke();}
    x.fillStyle='#4a3a2a';x.fillRect(10,18,22,4);x.fillRect(10,4,4,18);x.fillStyle='#6a5a44';x.fillRect(11,5,3,13);x.fillStyle='#2a2c2e';x.fillRect(32,20,8,2);x.fillRect(38,20,2,14);x.beginPath();x.arc(39,38,3,0,7);x.fill();x.fillRect(8,2,8,2);},
  gurney:x=>{x.fillStyle='#8a8e88';x.fillRect(4,12,54,4);x.fillStyle='#d8d8cc';x.fillRect(4,6,54,7);x.fillStyle='#c8c8bc';x.fillRect(4,4,16,4);x.fillStyle='rgba(140,90,60,.35)';x.fillRect(28,7,10,4);
    x.fillStyle='#5a5e58';x.fillRect(8,16,2,12);x.fillRect(52,16,2,12);x.fillRect(8,20,46,2);x.fillStyle='#222';for(const a of [9,53]){x.beginPath();x.arc(a,30,2.5,0,7);x.fill();}},
  ivstand:x=>{x.fillStyle='#9aa09a';x.fillRect(11,6,2,58);x.fillRect(4,6,16,2);x.fillStyle='rgba(200,220,210,.75)';x.fillRect(4,8,8,14);x.fillStyle='rgba(160,40,40,.6)';x.fillRect(5,16,6,6);
    x.strokeStyle='rgba(200,210,200,.6)';x.lineWidth=1;x.beginPath();x.moveTo(8,22);x.quadraticCurveTo(10,40,16,44);x.stroke();x.fillStyle='#5a5e58';x.fillRect(4,64,16,2);x.fillStyle='#222';x.fillRect(4,66,2,2);x.fillRect(18,66,2,2);},
  filing:x=>{x.fillStyle='#5a6058';x.fillRect(2,2,26,52);x.fillStyle='#6e756c';for(let i=0;i<4;i++){x.fillRect(4,4+i*12.5,22,11);x.fillStyle='#c8c0a0';x.fillRect(12,8+i*12.5,6,2);x.fillStyle='#6e756c';}
    x.fillStyle='rgba(0,0,0,.25)';x.fillRect(2,52,26,2);x.fillStyle='#e8e0c8';x.fillRect(20,16,5,3);},
  stool:x=>{x.fillStyle='#6b4a2a';x.fillRect(3,4,18,5);x.fillStyle='#4a3018';x.fillRect(5,9,3,17);x.fillRect(16,9,3,17);x.fillRect(5,18,14,2);},
  // the Field
  haybale:x=>{x.fillStyle='#b8943e';x.beginPath();x.moveTo(4,10);x.lineTo(52,10);x.lineTo(54,38);x.lineTo(2,38);x.closePath();x.fill();x.fillStyle='#d4ae52';x.fillRect(4,8,48,6);
    x.strokeStyle='rgba(120,90,30,.6)';x.lineWidth=1;for(let i=0;i<26;i++){x.beginPath();const xx=4+Math.random()*48;x.moveTo(xx,12);x.lineTo(xx+(Math.random()-.5)*6,38);x.stroke();}x.fillStyle='#6a4a1e';x.fillRect(16,8,2,30);x.fillRect(38,8,2,30);},
  scarecrow:x=>{x.fillStyle='#4a3420';x.fillRect(20,20,4,72);x.fillRect(2,30,40,3);x.fillStyle='#5a3a2a';x.beginPath();x.moveTo(8,30);x.lineTo(36,30);x.lineTo(32,62);x.lineTo(12,62);x.closePath();x.fill();
    x.fillStyle='#d4b060';for(const [a,b] of [[2,30],[40,30],[14,62],[28,62]])for(let k=0;k<4;k++)x.fillRect(a+k*1.2,b,1,4+k%2*3);
    x.fillStyle='#c8b48a';x.beginPath();x.arc(22,16,8,0,7);x.fill();x.fillStyle='#1a1008';x.fillRect(18,13,2.5,2.5);x.fillRect(24,13,2.5,2.5);x.fillRect(18,19,9,1.2);
    x.fillStyle='#2a1e14';x.beginPath();x.moveTo(10,10);x.lineTo(34,10);x.lineTo(28,2);x.lineTo(16,2);x.closePath();x.fill();x.fillRect(8,9,28,3);},
  rock:x=>{x.fillStyle='#6e6c64';x.beginPath();x.moveTo(3,28);x.quadraticCurveTo(2,10,16,6);x.quadraticCurveTo(30,2,40,14);x.quadraticCurveTo(44,24,41,28);x.closePath();x.fill();x.fillStyle='rgba(255,255,255,.12)';x.beginPath();x.ellipse(18,11,8,3,-.3,0,7);x.fill();x.fillStyle='rgba(60,90,40,.6)';x.fillRect(8,24,20,3);},
  stump:x=>{x.fillStyle='#4a3420';x.fillRect(8,8,24,20);x.fillStyle='#8a6a40';x.beginPath();x.ellipse(20,8,12,4,0,0,7);x.fill();x.strokeStyle='#6a4a28';x.beginPath();x.ellipse(20,8,6,2,0,0,7);x.stroke();x.fillStyle='#3a2818';x.fillRect(4,24,8,4);x.fillRect(28,24,9,4);},
  crow:x=>{x.fillStyle='#14121a';x.beginPath();x.ellipse(15,11,11,5,0.15,0,7);x.fill();x.beginPath();x.moveTo(24,9);x.lineTo(30,8);x.lineTo(25,12);x.fill();x.fillStyle='#2a2832';x.beginPath();x.moveTo(6,10);x.lineTo(1,4);x.lineTo(10,8);x.fill();x.strokeStyle='#4a4038';x.beginPath();x.moveTo(13,15);x.lineTo(12,17);x.moveTo(17,15);x.lineTo(18,17);x.stroke();},
  churn:x=>{const g=x.createLinearGradient(3,0,19,0);g.addColorStop(0,'#7a7e80');g.addColorStop(.5,'#c8cccc');g.addColorStop(1,'#6a6e70');x.fillStyle=g;x.fillRect(3,14,16,25);x.beginPath();x.moveTo(3,14);x.lineTo(7,6);x.lineTo(15,6);x.lineTo(19,14);x.fill();x.fillRect(6,1,10,6);x.fillStyle='rgba(0,0,0,.25)';x.fillRect(3,24,16,2);x.fillRect(3,34,16,2);},
  cart:x=>{x.fillStyle='#5a4028';x.fillRect(4,10,46,16);x.fillStyle='#6e5034';x.fillRect(4,10,46,4);x.strokeStyle='#3a2818';x.lineWidth=3;x.beginPath();x.arc(14,30,10,0,7);x.stroke();x.lineWidth=1.5;for(let a=0;a<6;a++){x.beginPath();x.moveTo(14,30);x.lineTo(14+Math.cos(a)*10,30+Math.sin(a)*10);x.stroke();}
    x.fillStyle='#4a3420';x.save();x.translate(46,30);x.rotate(.5);x.fillRect(-10,-2,20,4);x.restore();x.fillRect(48,16,14,3);},
  fencepost:x=>{x.fillStyle='#5a4630';x.fillRect(4,4,8,48);x.fillStyle='#6e5a40';x.fillRect(4,4,3,48);x.beginPath();x.moveTo(4,4);x.lineTo(8,0);x.lineTo(12,4);x.fill();x.strokeStyle='#7a7a74';x.lineWidth=1;x.beginPath();x.moveTo(0,16);x.lineTo(16,15);x.moveTo(0,30);x.lineTo(16,31);x.stroke();},
  wheelbarrow:x=>{x.fillStyle='#4e5a3e';x.beginPath();x.moveTo(2,6);x.lineTo(38,6);x.lineTo(32,20);x.lineTo(8,20);x.closePath();x.fill();x.fillStyle='rgba(0,0,0,.2)';x.fillRect(4,8,32,3);x.strokeStyle='#2a2018';x.lineWidth=3;x.beginPath();x.arc(10,23,6,0,7);x.stroke();x.fillStyle='#5a4028';x.fillRect(32,8,18,2.5);x.fillRect(28,18,2,10);},
  sheaf:x=>{x.strokeStyle='#c8a450';x.lineWidth=1.3;for(let k=0;k<16;k++){const a=-.5+k/15;x.beginPath();x.moveTo(15,30);x.lineTo(15+Math.sin(a)*13,8-Math.cos(a)*4);x.stroke();x.beginPath();x.moveTo(15,30);x.lineTo(15+Math.sin(a)*8,47);x.stroke();}
    x.fillStyle='#e0bc60';for(let k=0;k<16;k++){const a=-.5+k/15;x.beginPath();x.ellipse(15+Math.sin(a)*13,6-Math.cos(a)*4,1.6,4,a,0,7);x.fill();}x.fillStyle='#8a6a2a';x.fillRect(10,28,10,4);},
  // the Funeral Home
  casket:x=>{x.fillStyle='#2a1a10';x.fillRect(6,22,4,12);x.fillRect(54,22,4,12);x.fillRect(6,28,52,3);
    x.fillStyle='#4a2614';x.beginPath();x.moveTo(2,10);x.lineTo(62,10);x.lineTo(60,24);x.lineTo(4,24);x.closePath();x.fill();
    x.fillStyle='#6a3a1e';x.fillRect(3,10,58,3);x.fillStyle='#c9a24a';for(const a of [12,32,52])x.fillRect(a-3,17,6,2);
    x.fillStyle='#e8e0d0';x.beginPath();x.moveTo(4,10);x.lineTo(30,10);x.lineTo(28,4);x.lineTo(6,4);x.closePath();x.fill();
    x.fillStyle='#5a2e18';x.beginPath();x.moveTo(30,10);x.lineTo(60,10);x.lineTo(62,1);x.lineTo(32,3);x.closePath();x.fill();
    x.fillStyle='#d8ccb8';x.beginPath();x.ellipse(14,7,4,3,0,0,7);x.fill();x.fillStyle='rgba(0,0,0,.35)';x.fillRect(11,6,2,1);x.fillRect(15,6,2,1);},
  shroud:x=>{x.fillStyle='#8a8e8a';x.fillRect(4,16,56,3);x.fillStyle='#5a5e5a';x.fillRect(8,19,2,10);x.fillRect(54,19,2,10);x.fillRect(8,24,48,2);
    x.fillStyle='#e6e2d6';x.beginPath();x.moveTo(3,17);x.quadraticCurveTo(4,8,12,6);x.quadraticCurveTo(18,3,22,8);x.quadraticCurveTo(30,6,40,8);x.quadraticCurveTo(50,7,56,10);x.quadraticCurveTo(60,12,61,17);x.closePath();x.fill();
    x.fillStyle='rgba(0,0,0,.12)';x.beginPath();x.ellipse(13,8,5,4,0,0,7);x.fill();x.fillRect(24,10,30,1);x.fillRect(26,13,26,1);
    x.fillStyle='#d6d2c4';x.beginPath();x.ellipse(57,10,2.5,4,0,0,7);x.fill();x.fillStyle='#c8b8a0';x.fillRect(58,15,4,3);x.fillStyle='#8a6a4a';x.fillRect(60,16,3,1);},
  urn:x=>{const g=x.createLinearGradient(2,0,20,0);g.addColorStop(0,'#2a3a3a');g.addColorStop(.5,'#5a7a76');g.addColorStop(1,'#22302e');x.fillStyle=g;
    x.beginPath();x.moveTo(7,4);x.lineTo(15,4);x.lineTo(14,8);x.quadraticCurveTo(21,14,16,26);x.lineTo(17,30);x.lineTo(5,30);x.lineTo(6,26);x.quadraticCurveTo(1,14,8,8);x.closePath();x.fill();
    x.fillStyle='#c9a24a';x.fillRect(6,3,10,2);x.fillRect(5,15,12,1.5);x.fillStyle='#1a2222';x.beginPath();x.ellipse(11,2.5,3,1.5,0,0,7);x.fill();},
  wreath:x=>{x.strokeStyle='#3a2414';x.lineWidth=2;x.beginPath();x.moveTo(18,28);x.lineTo(6,59);x.moveTo(18,28);x.lineTo(30,59);x.moveTo(18,28);x.lineTo(18,59);x.stroke();
    for(let k=0;k<26;k++){const a=k/26*6.28,r=13;x.fillStyle=k%3?'#2a4a26':'#1e3a1c';x.beginPath();x.ellipse(18+Math.cos(a)*r,20+Math.sin(a)*r,4,3,a,0,7);x.fill();}
    for(let k=0;k<9;k++){const a=k/9*6.28+.3;x.fillStyle=k%2?'#e8e4d8':'#f4f0e6';x.beginPath();x.arc(18+Math.cos(a)*13,20+Math.sin(a)*13,2.6,0,7);x.fill();}
    x.fillStyle='#3a0e14';x.fillRect(10,31,16,6);x.fillStyle='#c9a24a';x.font='bold 4px serif';x.fillText('R.I.P',12,36);},
  lilies:x=>{x.fillStyle='#d8d4c8';x.beginPath();x.moveTo(9,48);x.lineTo(19,48);x.lineTo(21,30);x.lineTo(7,30);x.closePath();x.fill();x.fillStyle='rgba(0,0,0,.15)';x.fillRect(15,30,5,18);
    x.strokeStyle='#3a5a2a';x.lineWidth=1.5;for(const [a,b] of [[14,6],[6,12],[22,10],[11,2],[19,3]]){x.beginPath();x.moveTo(14,31);x.lineTo(a,b+6);x.stroke();}
    for(const [a,b] of [[14,6],[6,12],[22,10],[11,2],[19,3]]){x.fillStyle='#f2efe6';x.beginPath();x.moveTo(a,b+6);x.lineTo(a-4,b);x.lineTo(a,b+2);x.lineTo(a+4,b);x.closePath();x.fill();x.fillStyle='#c89a3a';x.fillRect(a-.5,b+2,1,2);}
    x.fillStyle='rgba(90,70,40,.5)';x.fillRect(4,44,3,2);x.fillRect(22,46,2,2);},
  mirror:x=>{x.fillStyle='#4a3216';x.fillRect(2,2,26,54);x.fillStyle='#8a6a2a';x.fillRect(4,4,22,50);
    x.fillStyle='#0c0a0e';x.beginPath();x.moveTo(3,3);x.lineTo(27,3);x.lineTo(28,40);x.quadraticCurveTo(22,46,24,56);x.lineTo(6,56);x.quadraticCurveTo(8,44,2,40);x.closePath();x.fill();
    x.fillStyle='rgba(255,255,255,.05)';for(let i=6;i<26;i+=5)x.fillRect(i,4,1.5,44);x.fillStyle='#1a1418';x.fillRect(2,56,26,4);},
  jar:x=>{for(const [a,h,c] of [[2,22,'rgba(170,190,140,.55)'],[12,26,'rgba(200,170,130,.5)'],[22,18,'rgba(150,170,160,.55)']]){x.fillStyle=c;x.fillRect(a,28-h,8,h);
      x.fillStyle='rgba(90,60,50,.7)';x.beginPath();x.ellipse(a+4,28-h*.45,2.6,h*.18,0,0,7);x.fill();x.fillStyle='#4a4a44';x.fillRect(a-.5,27-h,9,2);x.fillStyle='rgba(255,255,255,.25)';x.fillRect(a+1,29-h,1,h-3);}},
  typewriter:x=>{x.fillStyle='#1e1e20';x.fillRect(3,8,24,12);x.fillStyle='#2e2e32';x.fillRect(5,4,20,6);x.fillStyle='#e8e0c8';x.fillRect(9,0,12,6);x.fillStyle='#9a9a90';for(let i=6;i<25;i+=3)x.fillRect(i,13,2,2);for(let i=7;i<24;i+=3)x.fillRect(i,16,2,2);},
  pew:x=>{x.fillStyle='#3e2614';x.fillRect(2,4,60,14);x.fillStyle='#5a3a20';x.fillRect(2,4,60,3);x.fillRect(2,18,60,5);x.fillStyle='#2a180c';x.fillRect(4,23,4,11);x.fillRect(56,23,4,11);x.fillRect(30,23,4,11);x.fillStyle='rgba(255,230,180,.08)';x.fillRect(2,8,60,1);},
  trolley:x=>{x.fillStyle='#8a8e88';x.fillRect(4,6,36,3);x.fillRect(4,22,36,3);x.fillRect(5,6,2,28);x.fillRect(37,6,2,28);x.fillStyle='#d8d0b8';x.fillRect(8,1,8,5);x.fillStyle='#4a6a8a';x.fillRect(20,2,6,4);x.fillStyle='#e8e0c8';x.fillRect(10,17,12,5);
    x.fillStyle='#222';for(const a of [6,38]){x.beginPath();x.arc(a,36,2.5,0,7);x.fill();}},
  mop:x=>{x.fillStyle='#6a7a8a';x.beginPath();x.moveTo(4,34);x.lineTo(24,34);x.lineTo(22,52);x.lineTo(6,52);x.fill();x.fillStyle='#3a4a5a';x.fillRect(4,34,20,3);x.fillStyle='#8a6a3a';x.fillRect(15,2,2,40);
    x.fillStyle='#c8c0a8';for(let i=0;i<6;i++)x.fillRect(10+i*2,30+(i%2),2,8);},
  chair:x=>{const D='#4a2c17';x.fillStyle=D;x.fillRect(6,2,4,44);x.fillRect(22,2,4,44);x.fillStyle='#6b4426';x.fillRect(6,4,20,4);x.fillRect(6,12,20,3);x.fillStyle='#7d5130';x.fillRect(3,24,26,5);x.fillStyle=D;x.fillRect(4,29,3,19);x.fillRect(25,29,3,19);},
  armchair:x=>{x.fillStyle='#5e1a22';rr(x,8,2,32,30,8);x.fillStyle='#7a2430';rr(x,11,6,26,22,6);x.fillStyle='#6b1e28';rr(x,2,16,12,22,5);rr(x,34,16,12,22,5);x.fillStyle='#8a2c38';x.fillRect(12,26,24,10);x.fillStyle='#2a160c';x.fillRect(6,38,4,6);x.fillRect(38,38,4,6);},
  table:x=>{x.fillStyle='#3a2212';x.fillRect(8,14,4,22);x.fillRect(44,14,4,22);x.fillStyle='#5a3820';x.fillRect(2,5,52,6);x.fillStyle='#4a2c18';x.fillRect(6,11,44,5);x.fillStyle='#e8e0d0';x.fillRect(4,3,48,3);x.fillStyle='#d8d0bc';x.fillRect(4,6,6,8);x.fillRect(46,6,6,8);},
  clock:x=>{x.fillStyle='#3e2412';x.fillRect(5,12,16,60);x.fillStyle='#4e2e18';x.fillRect(2,2,22,16);x.fillRect(2,70,22,10);x.fillStyle='#e9dfc4';x.beginPath();x.arc(13,10,6,0,7);x.fill();x.strokeStyle='#222';x.lineWidth=1;x.beginPath();x.moveTo(13,10);x.lineTo(13,6);x.moveTo(13,10);x.lineTo(16,11);x.stroke();x.fillStyle='#1a0e06';x.fillRect(9,26,8,28);x.fillStyle='#c9a24a';x.fillRect(12,28,2,18);x.beginPath();x.arc(13,48,3,0,7);x.fill();},
  lamp:x=>{x.fillStyle='#3a2a1a';x.fillRect(11,20,2,46);x.fillRect(5,66,14,6);const g=x.createLinearGradient(0,4,0,20);g.addColorStop(0,'#f6d28a');g.addColorStop(1,'#c9883a');x.fillStyle=g;x.beginPath();x.moveTo(6,4);x.lineTo(18,4);x.lineTo(23,20);x.lineTo(1,20);x.fill();},
  candelabra:x=>{x.fillStyle='#b8902e';x.fillRect(12,42,8,6);x.fillRect(15,18,2,26);x.fillRect(4,20,24,3);x.fillRect(4,14,3,8);x.fillRect(25,14,3,8);x.fillStyle='#efe6cf';x.fillRect(4,6,3,9);x.fillRect(14.5,4,3,14);x.fillRect(25,6,3,9);x.fillStyle='#ffcf5a';for(const [a,b] of [[5.5,3],[16,1],[26.5,3]]){x.beginPath();x.ellipse(a,b+1,1.6,3,0,0,7);x.fill();}},
  vase:x=>{x.fillStyle='#2c4e7a';x.beginPath();x.ellipse(12,26,10,13,0,0,7);x.fill();x.fillRect(8,4,8,12);x.fillStyle='#d8dbe8';x.fillRect(4,22,16,3);x.fillRect(9,6,6,2);},
  plant:x=>{x.fillStyle='#9a4f2c';x.beginPath();x.moveTo(8,38);x.lineTo(28,38);x.lineTo(25,56);x.lineTo(11,56);x.fill();x.fillStyle='#2f6b34';for(const [a,b,r] of [[18,20,9],[10,26,7],[26,26,7],[14,12,6],[22,10,6],[18,30,8]]){x.beginPath();x.ellipse(a,b,r*.7,r,0,0,7);x.fill();}x.fillStyle='#3f8a44';x.beginPath();x.ellipse(18,18,4,8,0,0,7);x.fill();},
  barrel:x=>{x.fillStyle='#6b4220';rr(x,4,2,28,42,10);x.fillStyle='#7d5028';x.fillRect(10,4,16,38);x.fillStyle='#2b2b2b';x.fillRect(4,9,28,3);x.fillRect(4,33,28,3);},
  crate:x=>{x.fillStyle='#8a6638';x.fillRect(2,2,36,36);x.strokeStyle='#5a3f1e';x.lineWidth=3;x.strokeRect(3.5,3.5,33,33);x.beginPath();x.moveTo(4,4);x.lineTo(36,36);x.moveTo(36,4);x.lineTo(4,36);x.stroke();},
  bucket:x=>{x.fillStyle='#7d858c';x.beginPath();x.moveTo(3,10);x.lineTo(25,10);x.lineTo(21,28);x.lineTo(7,28);x.fill();x.fillStyle='#5d656c';x.fillRect(3,10,22,3);x.strokeStyle='#5d656c';x.lineWidth=1.5;x.beginPath();x.arc(14,11,9,Math.PI,0);x.stroke();},
  teddy:x=>{x.fillStyle='#8a5a32';x.beginPath();x.arc(9,6,4,0,7);x.arc(23,6,4,0,7);x.fill();x.beginPath();x.arc(16,12,8,0,7);x.fill();x.beginPath();x.ellipse(16,27,10,9,0,0,7);x.fill();x.fillStyle='#b07a4a';x.beginPath();x.ellipse(16,15,4,3,0,0,7);x.fill();x.beginPath();x.ellipse(16,28,6,5,0,0,7);x.fill();x.fillStyle='#111';x.fillRect(12,9,2,2);x.fillRect(18,9,2,2);x.fillRect(15,14,2,1.5);},
  books:x=>{[['#7a2a2a',2,22],['#2a4a7a',4,15],['#3a6a3a',1,8],['#8a6a2a',5,1]].forEach(([c,o,y])=>{x.fillStyle=c;x.fillRect(o,y+2,26,6);x.fillStyle='#e6dcc0';x.fillRect(o+24,y+3,2,4);});},
  bookshelf:x=>{x.fillStyle='#3a2212';x.fillRect(0,0,56,80);const cols=['#7a2a2a','#2a4a7a','#3a6a3a','#8a6a2a','#5a3a6a','#a08a5a'];for(let sh=0;sh<4;sh++){const y=4+sh*19;x.fillStyle='#140a04';x.fillRect(4,y,48,15);let bx=5;while(bx<50){const w=3+(Math.random()*3|0),h=10+(Math.random()*5|0);x.fillStyle=cols[Math.random()*cols.length|0];x.fillRect(bx,y+15-h,Math.min(w,51-bx),h);bx+=w+1;}}},
  pot:x=>{x.fillStyle='#1e1e22';x.beginPath();x.ellipse(20,20,17,13,0,0,7);x.fill();x.fillStyle='#2e2e34';x.fillRect(2,6,36,5);x.fillStyle='#111';x.fillRect(8,30,4,6);x.fillRect(28,30,4,6);x.fillStyle='#4a7a2a';x.fillRect(6,7,28,2);},
  horse:x=>{x.strokeStyle='#5a3418';x.lineWidth=3;x.beginPath();x.arc(22,8,30,Math.PI*.3,Math.PI*.7);x.stroke();x.fillStyle='#e8e0d0';x.fillRect(10,16,22,10);x.fillRect(12,24,3,10);x.fillRect(27,24,3,10);x.beginPath();x.moveTo(30,16);x.lineTo(40,4);x.lineTo(42,12);x.lineTo(34,20);x.fill();x.fillStyle='#8a2a2a';x.fillRect(16,14,8,3);x.fillStyle='#4a2a1a';x.fillRect(32,3,6,4);x.fillStyle='#111';x.fillRect(38,7,2,2);},
  armour:x=>{const m='#8a8f98',d='#5a5f68';x.fillStyle=d;x.fillRect(9,66,4,12);x.fillRect(15,66,4,12);x.fillStyle=m;x.beginPath();x.arc(14,9,7,0,7);x.fill();x.fillStyle='#111';x.fillRect(9,8,10,2);x.fillStyle=m;x.fillRect(6,17,16,26);x.fillRect(2,18,4,22);x.fillRect(22,18,4,22);x.fillStyle=d;x.fillRect(8,43,12,24);x.fillStyle='#b8bec8';x.fillRect(9,19,3,20);x.fillStyle='#6b4a2a';x.fillRect(25,0,2,78);x.fillStyle='#b8bec8';x.beginPath();x.moveTo(26,0);x.lineTo(29,6);x.lineTo(23,6);x.fill();},
  gramophone:x=>{x.fillStyle='#5a3418';x.fillRect(6,28,24,14);x.fillStyle='#7a4a24';x.fillRect(6,28,24,3);x.fillStyle='#2a1a0c';x.fillRect(8,33,20,7);x.fillStyle='#111';x.fillRect(8,25,18,3);
    x.strokeStyle='#8a6a2a';x.lineWidth=2;x.beginPath();x.moveTo(24,26);x.lineTo(20,18);x.stroke();
    const g=x.createLinearGradient(14,0,36,20);g.addColorStop(0,'#d8b058');g.addColorStop(1,'#7a5a1e');x.fillStyle=g;
    x.beginPath();x.moveTo(19,19);x.lineTo(22,16);x.quadraticCurveTo(26,6,35,1);x.lineTo(35,21);x.quadraticCurveTo(26,16,21,21);x.closePath();x.fill();
    x.fillStyle='#3a2a10';x.beginPath();x.ellipse(33.5,11,2.2,9.5,0,0,7);x.fill();},
  birdcage:x=>{x.fillStyle='#4a3a22';x.fillRect(13,30,2,30);x.fillRect(6,60,16,3);
    x.strokeStyle='#c9a24a';x.lineWidth=1;for(let i=0;i<7;i++){const bx=5+i*3;x.beginPath();x.moveTo(bx,28);x.lineTo(bx,12);x.quadraticCurveTo(bx,4,14,3);x.stroke();}
    x.fillStyle='#c9a24a';x.fillRect(3,27,22,3);x.fillRect(4,12,20,1.5);x.beginPath();x.arc(14,2.5,2,0,7);x.fill();
    x.fillStyle='#e0c050';x.beginPath();x.ellipse(13,22,3,2.4,0,0,7);x.fill();x.fillRect(14,20,3,1.5);x.fillStyle='#111';x.fillRect(15,20.5,1,1);x.fillStyle='#6a5a3a';x.fillRect(8,25,12,1);},
  mannequin:x=>{x.strokeStyle='#3a2414';x.lineWidth=2;x.beginPath();x.moveTo(14,44);x.lineTo(14,61);x.moveTo(14,60);x.lineTo(6,67);x.moveTo(14,60);x.lineTo(22,67);x.stroke();
    x.fillStyle='#d4c6aa';x.beginPath();x.moveTo(10,5);x.quadraticCurveTo(14,2,18,5);x.lineTo(24,10);x.quadraticCurveTo(22,20,20,26);x.quadraticCurveTo(25,36,23,45);x.lineTo(5,45);x.quadraticCurveTo(3,36,8,26);x.quadraticCurveTo(6,20,4,10);x.closePath();x.fill();
    x.fillStyle='#3a3530';x.fillRect(12,0,4,5);x.strokeStyle='#8a7a60';x.lineWidth=1;x.beginPath();x.moveTo(14,6);x.lineTo(14,45);x.stroke();
    x.fillStyle='#a8463a';x.fillRect(5,24,18,2);x.fillStyle='#c9c0a8';for(const p of [[9,30],[18,34],[12,38]])x.fillRect(p[0],p[1],1.5,1.5);},
  doll:x=>{x.fillStyle='#6a1e2e';x.beginPath();x.moveTo(10,12);x.lineTo(18,29);x.lineTo(2,29);x.fill();x.fillStyle='#e8e0d0';x.fillRect(4,26,12,2);
    x.fillStyle='#efe4d6';x.beginPath();x.arc(10,8,5.5,0,7);x.fill();x.fillStyle='#4a2a14';x.beginPath();x.arc(10,6,6,Math.PI,0);x.fill();x.fillRect(4,6,2,9);x.fillRect(14,6,2,9);
    x.fillStyle='#000';x.fillRect(7,8,2,2.4);x.fillRect(11,8,2,2.4);x.fillStyle='#a22';x.fillRect(9,11.5,2,1);x.strokeStyle='#8a8070';x.lineWidth=.6;x.beginPath();x.moveTo(12,3);x.lineTo(11,7);x.lineTo(12.5,9);x.stroke();
    x.fillStyle='#efe4d6';x.fillRect(3,16,2,6);x.fillRect(15,16,2,6);},
  piano:x=>{x.fillStyle='#1c120c';x.fillRect(4,2,56,46);x.fillStyle='#2c1c12';x.fillRect(6,4,52,20);x.fillStyle='#3a2616';x.fillRect(2,24,60,4);
    x.fillStyle='#efe9da';x.fillRect(4,28,56,6);x.fillStyle='#111';for(let k=0;k<13;k++)if(k%7!==2&&k%7!==6)x.fillRect(7.5+k*4,28,2,3.4);
    x.fillStyle='#2c1c12';x.fillRect(4,34,56,10);x.fillStyle='#140c06';x.fillRect(6,44,4,7);x.fillRect(54,44,4,7);
    x.fillStyle='#d8cfb4';x.fillRect(24,8,16,12);x.fillStyle='#555';for(let l=0;l<4;l++)x.fillRect(26,10+l*3,12,.8);
    x.fillStyle='#b8902e';x.fillRect(8,6,3,8);x.fillRect(53,6,3,8);x.fillStyle='#efe6cf';x.fillRect(8.5,2,2,5);x.fillRect(53.5,2,2,5);},
  bathtub:x=>{x.fillStyle='#c9a24a';for(const fx of [10,50]){x.beginPath();x.moveTo(fx,24);x.lineTo(fx-3,31);x.lineTo(fx+5,31);x.lineTo(fx+3,24);x.fill();}
    const g=x.createLinearGradient(0,4,0,26);g.addColorStop(0,'#f4f1ea');g.addColorStop(1,'#9e9a90');x.fillStyle=g;
    x.beginPath();x.moveTo(2,6);x.lineTo(62,6);x.quadraticCurveTo(60,26,48,26);x.lineTo(16,26);x.quadraticCurveTo(4,26,2,6);x.fill();
    x.fillStyle='#e0dcd2';x.fillRect(1,4,62,3);x.fillStyle='#c9a24a';x.fillRect(52,0,2,5);x.fillRect(50,0,6,1.6);
    x.fillStyle='rgba(110,70,40,.45)';x.fillRect(20,9,2,9);x.fillRect(40,8,1.5,6);},
  coffin:x=>{x.fillStyle='#24140c';x.beginPath();x.moveTo(9,1);x.lineTo(21,1);x.lineTo(28,18);x.lineTo(22,75);x.lineTo(8,75);x.lineTo(2,18);x.closePath();x.fill();
    x.fillStyle='#3e2418';x.beginPath();x.moveTo(10,4);x.lineTo(20,4);x.lineTo(25,18);x.lineTo(20,72);x.lineTo(10,72);x.lineTo(5,18);x.closePath();x.fill();
    x.fillStyle='#b8902e';x.fillRect(14,13,2,24);x.fillRect(9.5,19,11,2);x.fillStyle='#6a5a4a';for(const [a,b] of [[3,30],[25,30],[5,55],[23,55]])x.fillRect(a,b,2,4);},
  harp:x=>{x.fillStyle='#c9a24a';x.fillRect(5,7,4,57);
    x.fillStyle='#8a5a2a';x.beginPath();x.moveTo(9,64);x.lineTo(31,58);x.lineTo(33,14);x.lineTo(29,12);x.lineTo(27,56);x.lineTo(9,60);x.fill();
    x.strokeStyle='#c9a24a';x.lineWidth=3;x.beginPath();x.moveTo(7,8);x.quadraticCurveTo(18,0,22,8);x.quadraticCurveTo(26,14,31,12);x.stroke();
    x.strokeStyle='rgba(240,230,200,.85)';x.lineWidth=.7;for(let i=0;i<8;i++){const sx=11+i*2.4;x.beginPath();x.moveTo(sx,8+i*.6);x.lineTo(sx,60.5-i*.6);x.stroke();}
    x.fillStyle='#6a4a1a';x.fillRect(3,63,30,4);},
  skeleton:x=>{const B='#e8e2cf';x.strokeStyle='#4a3a2a';x.lineWidth=1.5;x.beginPath();x.moveTo(15,40);x.lineTo(15,72);x.moveTo(8,72.5);x.lineTo(22,72.5);x.stroke();
    x.fillStyle=B;x.beginPath();x.ellipse(15,7,5.5,6.5,0,0,7);x.fill();x.fillRect(12,11,6,4);
    x.fillStyle='#111';x.beginPath();x.ellipse(13,7,1.6,2,0,0,7);x.fill();x.beginPath();x.ellipse(17,7,1.6,2,0,0,7);x.fill();x.fillRect(14.3,10,1.4,1.5);x.fillRect(12.5,13,5,.8);
    x.fillStyle=B;x.fillRect(14,15,2,24);for(let r=0;r<5;r++)x.fillRect(9,18+r*3,12,1.4);x.fillRect(7,16,16,1.6);
    x.strokeStyle=B;x.lineWidth=1.6;x.beginPath();x.moveTo(8,17);x.lineTo(5,30);x.lineTo(6,42);x.moveTo(22,17);x.lineTo(25,30);x.lineTo(24,42);x.stroke();
    x.fillStyle=B;x.beginPath();x.ellipse(15,40,6,3,0,0,7);x.fill();x.beginPath();x.moveTo(11,42);x.lineTo(10,56);x.lineTo(10,69);x.moveTo(19,42);x.lineTo(20,56);x.lineTo(20,69);x.stroke();},
  pram:x=>{x.strokeStyle='#1a1a1a';x.lineWidth=2;for(const cx of [10,34]){x.beginPath();x.arc(cx,31,7,0,7);x.stroke();x.lineWidth=1;x.beginPath();x.moveTo(cx-7,31);x.lineTo(cx+7,31);x.moveTo(cx,24);x.lineTo(cx,38);x.stroke();x.lineWidth=2;}
    x.fillStyle='#1e1a22';x.beginPath();x.moveTo(4,14);x.lineTo(38,14);x.quadraticCurveTo(38,26,30,26);x.lineTo(12,26);x.quadraticCurveTo(4,26,4,14);x.fill();
    x.fillStyle='#2e2832';x.beginPath();x.moveTo(24,14);x.quadraticCurveTo(26,1,40,3);x.lineTo(40,14);x.fill();
    x.strokeStyle='#3e3844';x.lineWidth=1;for(const a of [28,32,36]){x.beginPath();x.moveTo(a,14);x.lineTo(a+2,3);x.stroke();}
    x.strokeStyle='#6a5a4a';x.lineWidth=1.5;x.beginPath();x.moveTo(5,15);x.lineTo(1,6);x.stroke();x.fillStyle='#e8e0d0';x.fillRect(8,13,14,2);},
  globe:x=>{x.fillStyle='#5a3820';x.fillRect(14,30,4,14);x.fillRect(8,42,16,4);x.strokeStyle='#b8902e';x.lineWidth=2;x.beginPath();x.arc(16,16,13,0,7);x.stroke();x.fillStyle='#2a5a8a';x.beginPath();x.arc(16,16,11,0,7);x.fill();x.fillStyle='#4a8a4a';x.beginPath();x.ellipse(12,12,4,5,0.4,0,7);x.fill();x.beginPath();x.ellipse(20,20,5,3,0,0,7);x.fill();}
};
function shaded(tex,lv){
  tex._s=tex._s||[];if(tex._s[lv])return tex._s[lv];
  const [c,x]=mkCanvas(tex.width,tex.height);x.drawImage(tex,0,0);
  if(lv<10){x.globalCompositeOperation='source-atop';x.fillStyle=`rgba(7,4,2,${1-lv/10})`;x.fillRect(0,0,c.width,c.height);}
  return tex._s[lv]=c;
}
const grime=(x,w,h,n,a)=>{for(let i=0;i<n;i++){x.fillStyle=`rgba(0,0,0,${Math.random()*a})`;x.fillRect(Math.random()*w|0,Math.random()*h|0,1+Math.random()*2|0,1);}};
// walls are 64x96: crown moulding, wallpaper, chair rail, wood panelling
function mkWall(t,variant){
  const T=THEMES[t],[c,x]=mkCanvas(64,96),[a,b]=T.w;
  x.fillStyle=a;x.fillRect(0,0,64,96);
  if(T.p==='stripe'){x.fillStyle=b;for(let i=0;i<64;i+=8)x.fillRect(i,0,3,62);}
  else if(T.p==='damask'){x.fillStyle=b;for(let yy=8;yy<60;yy+=12)for(let xx=((yy/12|0)%2)?8:0;xx<64;xx+=16){x.beginPath();x.moveTo(xx+4,yy);x.lineTo(xx+8,yy+4);x.lineTo(xx+4,yy+8);x.lineTo(xx,yy+4);x.fill();}}
  else if(T.p==='asy'){x.fillStyle=b;x.fillRect(0,50,64,46);x.fillStyle='rgba(0,0,0,.2)';for(let yy=50;yy<96;yy+=8){x.fillRect(0,yy,64,1);for(let xx=(yy/8%2)*4;xx<64;xx+=8)x.fillRect(xx,yy,1,8);}
    x.fillStyle='#2a2a22';x.fillRect(0,48,64,3);for(let i=0;i<5;i++){x.fillStyle=`rgba(60,50,20,${.1+Math.random()*.12})`;x.fillRect(Math.random()*60|0,8+Math.random()*30|0,2+Math.random()*3|0,10+Math.random()*30|0);}}
  else if(T.p==='hedge'){x.fillStyle='#152a12';x.fillRect(0,0,64,96);
    for(let i=0;i<5;i++){const tx=(i*13+(variant||0)*5)%60+2;x.fillStyle=i%2?'#3a2a1a':'#2e2014';x.fillRect(tx,46,4+i%2*2,50);}
    for(let k=0;k<240;k++){const yy=Math.random()*70,xx=Math.random()*64,r=2+Math.random()*4;x.fillStyle=['#1e3a18','#28481e','#2e5222','#183014','#335a26'][k%5];x.beginPath();x.arc(xx,yy,r,0,7);x.fill();}
    x.fillStyle='rgba(0,0,0,.25)';x.fillRect(0,70,64,26);for(let k=0;k<30;k++){x.fillStyle='#2a4a1c';x.fillRect(Math.random()*64,84+Math.random()*12,1.5,-4-Math.random()*8);}}
  else if(T.p==='pad'){x.fillStyle=b;for(let yy=0;yy<96;yy+=16)for(let xx=(yy/16%2)*8;xx<64;xx+=16){x.beginPath();x.arc(xx,yy,1.6,0,7);x.fill();}
    x.strokeStyle='rgba(0,0,0,.1)';x.lineWidth=1;for(let yy=0;yy<96;yy+=16)for(let xx=(yy/16%2)*8;xx<64;xx+=16){x.beginPath();x.moveTo(xx-8,yy+8);x.lineTo(xx,yy);x.lineTo(xx+8,yy+8);x.stroke();}}
  else{x.fillStyle=b;for(let yy=0;yy<96;yy+=8)for(let xx=0;xx<64;xx+=8)if(((xx+yy)/8)%2)x.fillRect(xx,yy,8,8);
    x.fillStyle='rgba(0,0,0,.22)';for(let i=0;i<96;i+=8){x.fillRect(0,i,64,1);if(i<64)x.fillRect(i,0,1,96);}}
  if(variant===4){ // thin wooden partition: boards you can hear through
    x.fillStyle='#5e4a32';x.fillRect(0,0,64,96);for(let i=0;i<64;i+=8){x.fillStyle=i%16?'#6b553a':'#57442d';x.fillRect(i,0,7,96);x.fillStyle='rgba(0,0,0,.45)';x.fillRect(i+7,0,1,96);}
    x.fillStyle='rgba(255,240,200,.06)';for(let i=0;i<64;i+=8)x.fillRect(i,0,1,96);x.fillStyle='#3e2e1c';x.fillRect(0,46,64,4);x.fillStyle='rgba(0,0,0,.2)';x.fillRect(0,88,64,8);
  }else if(T.p!=='tile'&&T.p!=='asy'&&T.p!=='pad'&&T.p!=='hedge'){x.fillStyle='#2a1a10';x.fillRect(0,64,64,32);x.fillStyle='#4a2f1b';x.fillRect(0,62,64,3);
    x.strokeStyle='#45301c';x.lineWidth=1;for(let i=2;i<64;i+=16)x.strokeRect(i+.5,69.5,12,21);}
  x.fillStyle='#2e1d12';x.fillRect(0,0,64,5);x.fillStyle='#5a3d24';x.fillRect(0,4,64,2);
  if(variant===2){ // moonlit window
    x.fillStyle='#2a1a10';x.fillRect(14,10,36,52);
    const g=x.createLinearGradient(0,12,0,60);g.addColorStop(0,'#1a2a4a');g.addColorStop(1,'#0a1224');x.fillStyle=g;
    x.beginPath();x.moveTo(18,60);x.lineTo(18,24);x.arc(32,24,14,Math.PI,0);x.lineTo(46,60);x.fill();
    x.fillStyle='rgba(220,230,255,.9)';x.beginPath();x.arc(39,22,4,0,7);x.fill();x.fillStyle='rgba(180,200,255,.18)';x.beginPath();x.arc(39,22,9,0,7);x.fill();
    x.fillStyle='#2a1a10';x.fillRect(31,12,2,48);x.fillRect(18,36,28,2);x.fillStyle='#4a2f1b';x.fillRect(12,60,40,4);
  }else if(variant===3){ // painting
    x.fillStyle='#8a6a2a';x.fillRect(16,14,32,38);x.fillStyle='#c9a24a';x.fillRect(17,15,30,36);x.fillStyle='#1a1410';x.fillRect(20,18,24,30);
    const r=(t.length*7+variant)%3;
    if(r===0){x.fillStyle='#3a2a20';x.beginPath();x.arc(32,30,6,0,7);x.fill();x.fillRect(24,37,16,11);x.fillStyle='#d8c8a8';x.fillRect(30,29,1.5,1.5);x.fillRect(33,29,1.5,1.5);}
    else if(r===1){x.fillStyle='#1e2a3a';x.fillRect(20,18,24,18);x.fillStyle='#2a3a24';x.beginPath();x.moveTo(20,48);x.lineTo(28,34);x.lineTo(36,42);x.lineTo(44,32);x.lineTo(44,48);x.fill();x.fillStyle='#e8e0c0';x.beginPath();x.arc(38,24,2.5,0,7);x.fill();}
    else{x.fillStyle='#5a1a1a';x.beginPath();x.ellipse(32,36,7,9,0,0,7);x.fill();x.fillStyle='#2a4a2a';x.fillRect(31,22,2,8);}
  }else if(variant===1){ // fireplace
    x.fillStyle='#6a6458';x.fillRect(8,40,48,56);x.fillStyle='#3e2414';x.fillRect(4,36,56,6);
    x.fillStyle='#0a0604';x.fillRect(16,54,32,42);
    const g=x.createRadialGradient(32,92,2,32,86,20);g.addColorStop(0,'#ffe08a');g.addColorStop(.4,'#ff8a2a');g.addColorStop(1,'rgba(120,30,0,0)');x.fillStyle=g;x.fillRect(16,60,32,36);
    x.fillStyle='#ffcf5a';for(const [fx,fh] of [[24,14],[31,20],[38,12]]){x.beginPath();x.moveTo(fx-4,92);x.quadraticCurveTo(fx,92-fh*1.4,fx+4,92);x.fill();}
    x.fillStyle='#2a1a10';x.fillRect(14,90,36,4);
  }
  grime(x,64,96,320,.2);
  const gr=x.createLinearGradient(0,0,0,96);gr.addColorStop(0,'rgba(0,0,0,.35)');gr.addColorStop(.3,'rgba(0,0,0,0)');x.fillStyle=gr;x.fillRect(0,0,64,96);
  return c;
}
// tall furniture 64x96, low furniture 64x32
const OBDRAW={
  pillar:x=>{x.fillStyle='#8c8678';x.fillRect(0,0,64,96);for(let i=6;i<60;i+=9){x.fillStyle='#6e695d';x.fillRect(i,12,3,72);x.fillStyle='#aaa493';x.fillRect(i+3,12,2,72);}
    x.fillStyle='#5e594f';x.fillRect(0,0,64,12);x.fillRect(0,84,64,12);x.fillStyle='#b5ae9c';x.fillRect(0,10,64,2);x.fillRect(0,84,64,2);grime(x,64,96,200,.15);},
  bookcase:x=>{x.save();x.scale(64/56,96/80);PD.bookshelf(x);x.restore();x.fillStyle='#2a180c';x.fillRect(0,0,64,4);},
  cabinet:x=>{x.fillStyle='#3a2414';x.fillRect(0,0,64,96);x.fillStyle='#4e3019';x.fillRect(0,0,64,8);x.fillStyle='#5a3a20';x.fillRect(4,12,27,80);x.fillRect(33,12,27,80);
    x.strokeStyle='#2a180c';x.lineWidth=2;for(const a of [9,38])for(const b of [18,52])x.strokeRect(a,b,17,28);x.fillStyle='#d4ad5a';x.fillRect(28,48,2,6);x.fillRect(34,48,2,6);},
  panel:x=>{const g=x.createLinearGradient(0,0,0,50);g.addColorStop(0,'#000');g.addColorStop(1,'#1a0f08');x.fillStyle=g;x.fillRect(0,0,64,50);
    x.fillStyle='#4a2c17';x.fillRect(0,22,64,4);for(let i=3;i<64;i+=8){x.fillStyle='#5a3a20';x.fillRect(i,26,3,22);}x.fillStyle='#4a2c17';x.fillRect(0,48,64,4);
    x.fillStyle='#2a180c';x.fillRect(0,52,64,44);x.strokeStyle='#3e2614';x.lineWidth=2;for(let i=4;i<64;i+=20)x.strokeRect(i,58,16,32);},
  table:x=>{x.fillStyle='#e8e0d0';x.fillRect(0,0,64,20);x.fillStyle='#d0c6b0';for(let i=0;i<64;i+=8)x.fillRect(i,16,4,6);x.fillStyle='#3a2212';x.fillRect(6,20,5,12);x.fillRect(53,20,5,12);},
  island:x=>{x.fillStyle='#5a3a20';x.fillRect(0,0,64,32);x.fillStyle='#7a6a5a';x.fillRect(0,0,64,5);x.strokeStyle='#3a2212';x.lineWidth=2;for(let i=3;i<64;i+=20)x.strokeRect(i,9,17,19);x.fillStyle='#c9a24a';for(let i=10;i<64;i+=20)x.fillRect(i,14,4,2);},
  bed:x=>{x.fillStyle='#3a2212';x.fillRect(0,0,64,32);x.fillStyle='#7a2a36';x.fillRect(2,2,60,20);x.fillStyle='#9a3a46';for(let i=0;i<64;i+=8)x.fillRect(i,6,4,14);x.fillStyle='#e8e0d0';x.fillRect(2,0,60,4);},
  toybox:x=>{x.fillStyle='#8a5a2e';x.fillRect(4,2,56,30);x.fillStyle='#c94a3a';x.fillRect(8,10,48,4);x.fillStyle='#3a6aa0';x.fillRect(8,18,48,4);x.fillStyle='#e8c84a';x.beginPath();x.arc(32,16,5,0,7);x.fill();},
  pedestal:x=>{x.fillStyle='#bdb6a6';x.fillRect(0,0,64,32);x.fillStyle='#d8d2c4';x.fillRect(0,0,64,5);x.fillRect(0,27,64,5);x.fillStyle='rgba(0,0,0,.18)';x.fillRect(8,8,48,16);x.fillStyle='rgba(255,255,255,.08)';x.fillRect(10,10,44,2);},
  stringer:x=>{x.fillStyle='#3a2212';x.fillRect(0,0,64,32);x.fillStyle='#2a180c';x.fillRect(0,0,64,3);x.fillRect(0,29,64,3);x.fillStyle='rgba(255,255,255,.04)';for(let i=0;i<64;i+=16)x.fillRect(i,3,1,26);},
  banister:x=>{x.fillStyle='#4a2c17';x.fillRect(0,0,64,5);x.fillRect(0,28,64,4);for(let i=3;i<64;i+=8){x.fillStyle='#6b4426';x.fillRect(i,5,3,23);}},
  railing:x=>{x.fillStyle='#4a2c17';x.fillRect(0,0,64,5);x.fillRect(0,28,64,4);for(let i=3;i<64;i+=8){x.fillStyle='#5a3a20';x.fillRect(i,5,3,23);}},
  cot:x=>{x.fillStyle='#5a5c58';x.fillRect(0,0,64,32);x.fillStyle='#d7d9cf';x.fillRect(2,0,60,16);x.fillStyle='#c4c6bc';x.fillRect(2,12,60,4);x.fillStyle='#e8e9e0';x.fillRect(4,1,14,8);
    x.fillStyle='#3a3c38';x.fillRect(0,16,64,3);for(let i=4;i<64;i+=10)x.fillRect(i,19,2,13);x.fillStyle='rgba(120,90,40,.25)';x.fillRect(30,6,12,5);},
  // a standing stone, cut to its outline: nothing painted around it (it's drawn as cut-out faces, not a block)
  fence:x=>{x.fillStyle='#4a3622';x.fillRect(0,0,64,32);for(let r=0;r<3;r++){x.fillStyle=['#7a5a38','#6e5032','#86643e'][r];x.fillRect(0,2+r*10,64,8);x.fillStyle='rgba(0,0,0,.18)';x.fillRect(0,9+r*10,64,1);}
    for(const px of [2,30,58]){x.fillStyle='#3e2c1a';x.fillRect(px,0,5,32);x.fillStyle='rgba(255,255,255,.08)';x.fillRect(px,0,1.5,32);}
    x.fillStyle='rgba(30,20,10,.35)';for(let k=0;k<40;k++)x.fillRect(Math.random()*64,Math.random()*32,2,1);},
  stone:x=>{const g=x.createLinearGradient(6,0,58,0);g.addColorStop(0,'#5e5c54');g.addColorStop(.45,'#8a877c');g.addColorStop(1,'#4a4842');x.fillStyle=g;
    x.beginPath();x.moveTo(8,96);x.lineTo(5,40);x.quadraticCurveTo(10,4,32,2);x.quadraticCurveTo(56,6,58,38);x.lineTo(56,96);x.closePath();x.fill();
    x.globalCompositeOperation='source-atop';
    x.strokeStyle='rgba(30,28,24,.55)';x.lineWidth=1.6;x.beginPath();x.arc(32,30,9,0,6);x.stroke();x.beginPath();x.arc(32,30,5,0,5);x.stroke();
    x.fillStyle='rgba(40,60,30,.45)';for(let k=0;k<40;k++)x.fillRect(6+Math.random()*50,50+Math.random()*44,2,2);
    x.fillStyle='#14100c';x.beginPath();x.moveTo(22,92);x.lineTo(22,66);x.quadraticCurveTo(32,56,42,66);x.lineTo(42,92);x.closePath();x.fill(); // the hollow
    x.fillStyle='rgba(255,170,80,.18)';x.fillRect(24,70,16,22);grime(x,64,96,160,.2);
    x.globalCompositeOperation='source-over';
    // a hard edge: any half-see-through pixel at the outline becomes fully solid or fully clear
    const im=x.getImageData(0,0,64,96),d=im.data;for(let i=3;i<d.length;i+=4)d[i]=d[i]>110?255:0;x.putImageData(im,0,0);},
  drywall:x=>{x.fillStyle='#3e3c34';x.fillRect(0,0,64,32);for(let r=0;r<4;r++)for(let k=0;k<6;k++){const w=9+((r*7+k*5)%6),xx=k*11+(r%2)*5-3,yy=r*8;x.fillStyle=['#7a786e','#6a685e','#8a887c','#5e5c52'][(r+k)%4];x.beginPath();x.ellipse(xx+w/2,yy+4,w/2,3.6,0,0,7);x.fill();}
    x.fillStyle='rgba(60,90,40,.5)';for(let k=0;k<20;k++)x.fillRect(Math.random()*64,Math.random()*32,2,1);},
  well:x=>{x.fillStyle='#3e3c34';x.fillRect(0,0,64,32);for(let r=0;r<4;r++)for(let k=0;k<7;k++){x.fillStyle=['#6e6c62','#5a584e','#7e7c70'][(r+k)%3];x.fillRect(k*9+(r%2)*4,r*8,8,7);}
    x.fillStyle='rgba(0,0,0,.3)';for(let r=0;r<4;r++)x.fillRect(0,r*8+7,64,1);},
  slab:x=>{x.fillStyle='#4a4e4a';x.fillRect(0,0,64,32);x.fillStyle='#b8bcb8';x.fillRect(0,0,64,18);x.fillStyle='#9a9e9a';x.fillRect(0,14,64,4);
    x.fillStyle='#d0d4d0';x.fillRect(2,1,60,2);x.fillStyle='#5a5e5a';x.beginPath();x.arc(32,9,2,0,7);x.fill();x.fillStyle='rgba(90,30,30,.3)';x.fillRect(20,6,10,4);
    x.fillStyle='#3a3c3a';for(let i=4;i<64;i+=14)x.fillRect(i,18,3,14);},
  drawers:x=>{x.fillStyle='#8a8e8a';x.fillRect(0,0,64,96);for(let r=0;r<3;r++)for(let c=0;c<2;c++){const a=3+c*31,b=6+r*30;x.fillStyle='#b8bcb6';x.fillRect(a,b,27,26);x.strokeStyle='#5a5e5a';x.lineWidth=1.5;x.strokeRect(a+.5,b+.5,26,25);
      x.fillStyle='#4a4e4a';x.fillRect(a+9,b+11,10,3);x.fillStyle='#e8e0c8';x.fillRect(a+4,b+3,9,5);x.fillStyle='rgba(0,0,0,.4)';x.fillRect(a+5,b+5,7,1);}
    grime(x,64,96,180,.18);},
  stair:x=>{x.fillStyle='#5a1418';x.fillRect(0,0,64,32);x.fillStyle='#7f2228';x.fillRect(0,0,64,26);x.fillStyle='#c9a24a';x.fillRect(0,0,64,5);x.fillStyle='rgba(0,0,0,.35)';x.fillRect(0,26,64,6);}
};
// floor textures (32x32): 0 boards, 1 dark boards, 2 kitchen tiles, 3 nursery carpet, 4 red rug, 5 green rug, 6 stair carpet, 7 dark stairwell
function floorTex(k){
  const [c,x]=mkCanvas(32,32);
  if(k<=1){const base=k?['#3a2616','#33200f','#2e1c0e']:['#6b4a2c','#5e4026','#73502f'];for(let i=0;i<4;i++){x.fillStyle=base[i%3];x.fillRect(0,i*8,32,8);x.fillStyle='rgba(0,0,0,.35)';x.fillRect(0,i*8+7,32,1);x.fillRect((i*13)%32,i*8,1,7);}grime(x,32,32,40,.15);}
  else if(k===2){for(let yy=0;yy<32;yy+=8)for(let xx=0;xx<32;xx+=8){x.fillStyle=((xx+yy)/8)%2?'#2a2826':'#b8b0a0';x.fillRect(xx,yy,8,8);}grime(x,32,32,40,.2);}
  else if(k===3){x.fillStyle='#2e3a5a';x.fillRect(0,0,32,32);x.fillStyle='#3e4a6e';for(let i=0;i<32;i+=8)for(let j=0;j<32;j+=8)x.fillRect(i+2,j+2,2,2);}
  else if(k===4||k===5){x.fillStyle=k===4?'#5e1a20':'#1f4229';x.fillRect(0,0,32,32);x.fillStyle=k===4?'#6e2228':'#284f32';for(let i=0;i<32;i+=8)for(let j=(i/8)%2*4;j<32;j+=8)x.fillRect(j,i,4,4);grime(x,32,32,50,.15);}
  else if(k===8){for(let yy=0;yy<32;yy+=8)for(let xx=0;xx<32;xx+=8){x.fillStyle=((xx+yy)/8)%2?'#3e4a3a':'#8a8a70';x.fillRect(xx,yy,8,8);}grime(x,32,32,70,.22);}
  else if(k===9){x.fillStyle='#8a8470';x.fillRect(0,0,32,32);x.fillStyle='#7a7462';for(let i=0;i<32;i+=8)for(let j=(i/8%2)*4;j<32;j+=8)x.fillRect(j,i,2,2);grime(x,32,32,30,.12);}
  else if(k===10){x.fillStyle='#14110e';x.fillRect(0,0,32,32);x.fillStyle='#4a4540';x.fillRect(0,0,32,3);x.fillRect(0,29,32,3);x.fillRect(0,0,3,32);x.fillRect(29,0,3,32);for(let i=6;i<28;i+=5)x.fillRect(i,3,1.5,26);x.fillStyle='#8a7a40';x.fillRect(14,14,4,4);}
  else if(k===11){x.fillStyle='#3e5a22';x.fillRect(0,0,32,32);for(let i=0;i<90;i++){x.fillStyle=['#4e6e2a','#35501c','#5a7a30','#2e4618'][i%4];x.fillRect(Math.random()*32|0,Math.random()*32|0,1,2+Math.random()*3|0);}}
  else if(k===12){x.fillStyle='#6a5438';x.fillRect(0,0,32,32);for(let i=0;i<60;i++){x.fillStyle=['#5a4630','#7a6244','#4e3c28'][i%3];x.fillRect(Math.random()*32|0,Math.random()*32|0,1+Math.random()*2|0,1);}
    x.fillStyle='rgba(0,0,0,.12)';x.fillRect(9,0,3,32);x.fillRect(21,0,3,32);}
  else if(k===6){x.fillStyle='#7a1f24';x.fillRect(0,0,32,32);x.fillStyle='#5a1418';for(let i=0;i<32;i+=8)x.fillRect(0,i,32,2);}
  else{x.fillStyle='#050403';x.fillRect(0,0,32,32);}
  return new Uint32Array(x.getImageData(0,0,32,32).data.buffer);
}
function ceilTex(){
  const [c,x]=mkCanvas(32,32);x.fillStyle='#2a1c12';x.fillRect(0,0,32,32);x.fillStyle='#1a100a';x.fillRect(0,0,32,5);x.fillRect(0,16,32,5);
  x.fillStyle='rgba(255,255,255,.04)';x.fillRect(0,5,32,1);x.fillRect(0,21,32,1);grime(x,32,32,30,.2);
  return new Uint32Array(x.getImageData(0,0,32,32).data.buffer);
}
function initTextures(){
  if(TX.walls)return;
  TX.walls={};for(const t in THEMES)TX.walls[t]=[0,1,2,3,4].map(v=>mkWall(t,v));
  TX.ob={};for(const k in OBDRAW){const low=LOWH[k]||k==='stair'||k==='stringer',[c,x]=mkCanvas(64,low?32:96);OBDRAW[k](x);TX.ob[k]=c;}
  let [c,x]=mkCanvas(64,64);x.fillStyle='#24160c';x.fillRect(0,0,64,64);x.fillStyle='#5a3920';x.fillRect(6,3,52,61);
  x.strokeStyle='#3e2614';x.lineWidth=2;x.strokeRect(12,8,40,22);x.strokeRect(12,36,40,24);x.fillStyle='#d4ad5a';x.fillRect(48,33,4,4);TX.door=c;
  TX.prop={};for(const k in PT){const [w,h]=PT[k].s;[c,x]=mkCanvas(w,h);x.fillStyle='rgba(0,0,0,.35)';x.beginPath();x.ellipse(w/2,h-1.5,w*.42,2,0,0,7);x.fill();PD[k](x);TX.prop[k]=c;}
  TX.fig={hider:mkFigure('#5ee6a8','#2c8f63'),seeker:mkFigure('#ff5a5a','#8e2626',true)};
  {const [c,x]=mkCanvas(64,8);for(let i=0;i<260;i++){x.fillStyle=`rgba(255,255,255,${.5+Math.random()*.5})`;x.fillRect(Math.random()*64,1+Math.random()*6,1.5,1.5);}TX.salt=c;}
  // the hider's goal: a tall brass candlestick, dark or burning
  for(const black of [0,1])for(const lit of [0,1]){const [c,x]=mkCanvas(40,96);
    if(lit){const g=x.createRadialGradient(20,22,0,20,22,20);g.addColorStop(0,'rgba(255,220,140,.9)');g.addColorStop(1,'rgba(255,160,60,0)');x.fillStyle=g;x.fillRect(0,0,40,44);}
    x.fillStyle='#8a6a2a';x.beginPath();x.ellipse(20,92,12,3.5,0,0,7);x.fill();x.fillStyle='#b08a3a';x.fillRect(18,44,4,48);x.beginPath();x.ellipse(20,46,9,3,0,0,7);x.fill();
    x.fillStyle=black?'#1c1618':'#e8e0c8';x.fillRect(16,26,8,19);x.fillStyle='rgba(0,0,0,.15)';x.fillRect(21,26,3,19);
    x.strokeStyle='#222';x.lineWidth=1;x.beginPath();x.moveTo(20,26);x.lineTo(20,21);x.stroke();
    if(lit){x.fillStyle='#ffd27a';x.beginPath();x.ellipse(20,17,3.2,6,0,0,7);x.fill();x.fillStyle='#fff6d8';x.beginPath();x.ellipse(20,19,1.5,3,0,0,7);x.fill();}
    TX[(black?'black':'')+(lit?'candleLit':'candle')]=c;}
  // the puzzle: three marble busts, each marked with a symbol, and the torn note that gives their order
  TX.bust=[];TX.bustLit=[];
  for(let s=0;s<3;s++)for(const lit of [0,1]){const [c,x]=mkCanvas(40,48);
    const g=x.createLinearGradient(0,0,40,0);g.addColorStop(0,'#9c968a');g.addColorStop(.45,'#e6e0d2');g.addColorStop(1,'#8a8478');x.fillStyle=g;
    x.beginPath();x.ellipse(20,15,9,11,0,0,7);x.fill();x.fillRect(16,24,8,6);x.beginPath();x.moveTo(6,46);x.quadraticCurveTo(8,30,20,29);x.quadraticCurveTo(32,30,34,46);x.fill();
    x.fillStyle='rgba(0,0,0,.35)';x.fillRect(15,14,3,2);x.fillRect(22,14,3,2);x.fillRect(18,20,4,1);
    x.fillStyle=lit?'#ffd27a':'#5a4a2a';x.strokeStyle=x.fillStyle;x.lineWidth=2;const cx=20,cy=39;
    if(s===0){x.beginPath();x.arc(cx,cy,5,0.6,5.7);x.arc(cx+2.5,cy,4,5.4,0.9,true);x.fill();}
    else if(s===1){x.beginPath();x.arc(cx,cy,3,0,7);x.fill();for(let k=0;k<8;k++){const a=k*Math.PI/4;x.beginPath();x.moveTo(cx+Math.cos(a)*4.5,cy+Math.sin(a)*4.5);x.lineTo(cx+Math.cos(a)*7,cy+Math.sin(a)*7);x.stroke();}}
    else{x.beginPath();for(let k=0;k<10;k++){const a=-Math.PI/2+k*Math.PI/5,r=k%2?2.6:6.5;x.lineTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r);}x.fill();}
    if(lit){const gl=x.createRadialGradient(cx,cy,0,cx,cy,12);gl.addColorStop(0,'rgba(255,210,120,.6)');gl.addColorStop(1,'rgba(255,210,120,0)');x.fillStyle=gl;x.fillRect(cx-12,cy-12,24,24);}
    (lit?TX.bustLit:TX.bust)[s]=c;}
  {const [c,x]=mkCanvas(36,56);x.fillStyle='#3a2414';x.fillRect(16,26,4,30);x.fillRect(8,52,20,4);
    x.fillStyle='#d9ccaa';x.beginPath();x.moveTo(4,4);x.lineTo(32,2);x.lineTo(33,28);x.lineTo(24,26);x.lineTo(18,30);x.lineTo(5,27);x.closePath();x.fill();
    x.strokeStyle='#5a3a20';x.lineWidth=1;for(let k=0;k<4;k++){x.beginPath();x.moveTo(8,9+k*5);x.lineTo(28,8+k*5);x.stroke();}TX.note=c;}
  TX.seek=[mkSeeker(0),mkSeeker(1)];{const ey=mkSeekerEyes();TX.seekEyes=[ey,ey];}
  TX.crawl=[mkCrawler(0,0),mkCrawler(1,0)];TX.crawlUp=[mkCrawler(0,1),mkCrawler(1,1)];TX.crawlEyes=mkCrawlerEyes(0);TX.crawlUpEyes=mkCrawlerEyes(1);
  TX.rot={};
// the Asylum's bare bulb and the dumbwaiter hatch
{const [c,x]=mkCanvas(24,40);x.fillStyle='#1a1a1a';x.fillRect(11,0,2,22);x.fillStyle='#3a3a36';x.fillRect(8,20,8,5);const g=x.createRadialGradient(12,31,1,12,31,10);g.addColorStop(0,'#fff8d8');g.addColorStop(.45,'#f0d890');g.addColorStop(1,'rgba(240,200,120,0)');x.fillStyle=g;x.fillRect(0,20,24,20);x.fillStyle='#fff6d8';x.beginPath();x.ellipse(12,31,5,6.5,0,0,7);x.fill();TX.bulb=c;}
{const [c,x]=mkCanvas(48,64);x.fillStyle='#3a3530';x.fillRect(2,0,44,64);x.fillStyle='#0c0a08';x.fillRect(8,8,32,40);x.fillStyle='#5a544c';for(let i=10;i<40;i+=5)x.fillRect(i,8,1.5,40);
  x.fillStyle='#6a5a3a';x.fillRect(8,48,32,4);x.fillStyle='#c8b070';x.font='bold 7px sans-serif';x.fillText('LIFT',14,60);x.fillStyle='rgba(0,0,0,.4)';x.fillRect(2,0,44,3);TX.lift=c;}
TX.shade=mkShade();TX.shadeEyes=mkShadeEyes();
  {const [fc,fx]=mkCanvas(64,64),fg=fx.createRadialGradient(32,32,0,32,32,32);fg.addColorStop(0,'rgba(255,255,240,1)');fg.addColorStop(.2,'rgba(255,240,190,.75)');fg.addColorStop(1,'rgba(255,220,150,0)');fx.fillStyle=fg;fx.fillRect(0,0,64,64);TX.flare=fc;}
  [c,x]=mkCanvas(32,32);const g=x.createRadialGradient(16,16,0,16,16,16);g.addColorStop(0,'rgba(111,214,255,.9)');g.addColorStop(1,'rgba(111,214,255,0)');
  x.fillStyle=g;x.fillRect(0,0,32,32);x.fillStyle='#d6f6ff';x.beginPath();x.moveTo(16,4);x.lineTo(24,16);x.lineTo(16,28);x.lineTo(8,16);x.fill();TX.ping=c;
  TX.houndR=[mkHound(0,0),mkHound(1,0)];TX.houndL=[mkHound(0,1),mkHound(1,1)];
  {const [mc,mx2]=mkCanvas(64,32),mg2=mx2.createRadialGradient(32,26,0,32,26,30);mg2.addColorStop(0,'rgba(4,3,6,.85)');mg2.addColorStop(.6,'rgba(4,3,6,.4)');mg2.addColorStop(1,'rgba(4,3,6,0)');mx2.fillStyle=mg2;mx2.fillRect(0,0,64,32);TX.mist=mc;}
  [c,x]=mkCanvas(48,34);x.fillStyle='rgba(170,235,255,.9)';x.beginPath();x.ellipse(22,18,14,7,0,0,7);x.fill();x.beginPath();x.ellipse(36,10,7,6,0,0,7);x.fill();
  x.beginPath();x.moveTo(40,4);x.lineTo(44,0);x.lineTo(44,8);x.fill();x.fillRect(10,22,4,10);x.fillRect(28,22,4,10);x.beginPath();x.moveTo(8,16);x.lineTo(0,8);x.lineTo(4,18);x.fill();
  x.fillStyle='#1a3a4a';x.fillRect(38,8,2,2);TX.hound=c;
  [c,x]=mkCanvas(48,40);x.strokeStyle='#b8902e';x.lineWidth=2;x.beginPath();x.moveTo(24,0);x.lineTo(24,14);x.stroke();x.beginPath();x.ellipse(24,22,20,6,0,0,Math.PI);x.stroke();
  x.fillStyle='#b8902e';x.fillRect(20,14,8,10);for(const a of [6,15,24,33,42]){x.fillStyle='#efe6cf';x.fillRect(a-1.5,14,3,8);x.fillStyle='#ffd27a';x.beginPath();x.ellipse(a,11,2,3.5,0,0,7);x.fill();}TX.chand=c;
  TX.floor=[0,1,2,3,4,5,6,7,8,9,10,11,12].map(floorTex);TX.ceil=ceilTex();
  mkRiteTex();
}

// the seeker's mimicry: the same object, but rotten, and anything with a face is not quite right
const FACE={
  teddy:x=>{x.fillStyle='#000';x.fillRect(11,8,4,4);x.fillStyle='#e01818';x.fillRect(12.4,9.4,1.3,1.3);x.fillStyle='#000';x.fillRect(18,9.6,2,0.9);
    x.strokeStyle='#1a0808';x.lineWidth=.8;x.beginPath();x.moveTo(11,16.5);x.quadraticCurveTo(16,19.5,21,16);x.stroke();for(let s=12;s<=20;s+=2){x.beginPath();x.moveTo(s,16.4);x.lineTo(s,18.3);x.stroke();}
    x.fillStyle='#e8dcc0';x.fillRect(22,22,3,1);x.fillRect(23,20.5,1,4);},
  doll:x=>{x.fillStyle='#efe4d6';x.fillRect(6.5,7.5,7,3.4);x.fillStyle='#f6f1e6';x.fillRect(7,8,2,2.4);x.fillRect(11,8,2,2.4);x.fillStyle='#b01010';x.fillRect(8.3,8.9,.9,.9);x.fillRect(12.3,8.9,.9,.9);
    x.fillStyle='#5a0808';x.fillRect(9,11.5,2,1);x.fillRect(9.6,12.5,.8,3.5);x.strokeStyle='#3a3028';x.lineWidth=.7;x.beginPath();x.moveTo(12,3);x.lineTo(10.5,7.5);x.lineTo(12.5,9.5);x.lineTo(11,13);x.stroke();},
  skeleton:x=>{x.fillStyle='#ff2a1a';x.fillRect(12.6,6.8,1,1);x.fillRect(16.6,6.8,1,1);x.fillStyle='#111';x.fillRect(12.5,13.4,5,2.2);},
  horse:x=>{x.fillStyle='#e01818';x.fillRect(38.2,7.2,1.3,1.3);x.fillStyle='#e8e0d0';x.fillRect(40,13,1,3);},
  mannequin:x=>{x.fillStyle='rgba(60,36,28,.6)';x.beginPath();x.ellipse(11,15,1.6,2.2,0,0,7);x.ellipse(17,15,1.6,2.2,0,0,7);x.fill();x.fillStyle='rgba(70,26,22,.55)';x.beginPath();x.ellipse(14,20.5,2.2,1.5,0,0,7);x.fill();},
};
function rotTex(k){
  if(TX.rot[k])return TX.rot[k];const src=TX.prop[k];if(!src)return null;
  const w=src.width,h=src.height,[c,x]=mkCanvas(w,h);x.drawImage(src,0,0);
  const d=x.getImageData(0,0,w,h),p=d.data;
  for(let i=0;i<p.length;i+=4){if(p[i+3]<20)continue;const l=(p[i]+p[i+1]+p[i+2])/3;p[i]=(p[i]*.7+l*.3)*.8;p[i+1]=(p[i+1]*.7+l*.3)*.79;p[i+2]=(p[i+2]*.7+l*.3)*.64;}
  x.putImageData(d,0,0);
  let s=7;for(const ch of k)s=(s*31+ch.charCodeAt(0))&0x7fffffff;const rnd=()=>{s=(s*1103515245+12345)&0x7fffffff;return s/0x7fffffff;};
  x.globalCompositeOperation='source-atop';
  const n=3+Math.floor(w*h/450);for(let j=0;j<n;j++){x.fillStyle=`rgba(${34+rnd()*20|0},${36+rnd()*18|0},${16+rnd()*10|0},${.3+rnd()*.3})`;x.beginPath();x.ellipse(rnd()*w,rnd()*h,1+rnd()*w*.09,1+rnd()*h*.06,rnd()*3,0,7);x.fill();}
  for(let j=0;j<3;j++){x.fillStyle='rgba(22,18,8,.55)';x.fillRect(rnd()*w,rnd()*h*.6,1,3+rnd()*h*.3);}
  x.globalCompositeOperation='source-over';
  if(FACE[k])FACE[k](x);
  return TX.rot[k]=c;
}
