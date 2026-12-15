// Gruglin Summongineering: Drawing the island: ground, sprites (Gruglins, foes, objects), particles, floaters and the main render.
// Classic script; all js/ files share one top-level scope (notes/code.md).
'use strict';
/* =================== RENDER =================== */
const cv=$('#cv'),ctx=cv.getContext('2d');
let W=0,H=0,DPR=1,Z=1,userZ=1,cam={x:0,y:0},ground=null,GB=null,CS=2;
const iso=(x,y,z=0)=>[(x-y)*TW/2,(x+y)*TH/2-z*HZ];
const appEl=$('#app');
function resize(){
  const VW=innerWidth,VH=innerHeight,fr=S.set.frame;let w=VW,h=VH,fx=0,fy=0;
  if(fr!=='off'){const ar=fr==='duo'?1.41:2.16;const avW=VW-24,avH=VH-40;w=Math.min(avW,avH/ar);h=w*ar;w=Math.floor(w);h=Math.floor(h);fx=Math.round((VW-w)/2);fy=Math.round((VH-h)/2-8)}
  Object.assign(appEl.style,{left:fx+'px',top:fy+'px',width:w+'px',height:h+'px'});document.body.classList.toggle('framed',fr!=='off');
  $('#frameTag').hidden=fr==='off';$('#frameTag').textContent=fr==='duo'?'Previewing the iPhone Duo (open) screen':fr==='max'?'Previewing the iPhone 13 Pro Max screen':'';
  W=w;H=h;DPR=Math.min(devicePixelRatio||1,S.set.lite?1.5:2);cv.width=Math.round(W*DPR);cv.height=Math.round(H*DPR);
  Z=clamp(Math.min(W,H)/430,.7,1.5)*userZ}
const TOP={deepmoss:'#3f7552',deepforest:'#2f5d43',ridge:'#727b74',arena:'#6a5a44',bridge:'#8a6a42',grass:'#5f9a46',forest:'#4b8040',meadow:'#6ea84a',dirt:'#a98456',stone:'#8b8576',gloom:'#3f4a3e',water:'#2f6f88',cobble:'#8d7f6a',rune:'#6f6a80'};
function shadeHex(h,f){const n=parseInt(h.slice(1),16);let r=n>>16,g=n>>8&255,b=n&255;const m=f<0?0:255,a=Math.abs(f);r=Math.round(r+(m-r)*a);g=Math.round(g+(m-g)*a);b=Math.round(b+(m-b)*a);return`rgb(${r},${g},${b})`}
function buildGround(){
  CS=S.set.lite?1.2:2;
  const minX=-N*TW/2-10,maxX=N*TW/2+10,minY=-3*HZ-10,maxY=N*TH+6*HZ+10;GB={minX,minY,w:maxX-minX,h:maxY-minY};
  ground=document.createElement('canvas');ground.width=Math.ceil(GB.w*CS);ground.height=Math.ceil(GB.h*CS);
  const g=ground.getContext('2d');g.setTransform(CS,0,0,CS,-minX*CS,-minY*CS);g.lineJoin='round';
  const order=tiles.filter(t=>t.k!=='void').sort((a,b)=>(a.i+a.j)-(b.i+b.j)||a.i-b.i);
  for(const t of order){const{i,j,h}=t;const c=TOP[t.k];
    const A=iso(i,j,h),B=iso(i+1,j,h),C=iso(i+1,j+1,h),D=iso(i,j+1,h);
    const nl=T(i,j+1),nr=T(i+1,j);const bl=nl&&nl.k!=='void'?nl.h:-5,br=nr&&nr.k!=='void'?nr.h:-5;
    const side=(p1,p2,to,col)=>{if(to>=h)return;const d=(h-to)*HZ;g.fillStyle=col;g.beginPath();g.moveTo(p1[0],p1[1]);g.lineTo(p2[0],p2[1]);g.lineTo(p2[0],p2[1]+d);g.lineTo(p1[0],p1[1]+d);g.closePath();g.fill();
      if(to<=-4){g.fillStyle='rgba(0,0,0,.12)';for(let s=1;s<4;s++){g.fillRect(Math.min(p1[0],p2[0]),0,0,0)}
        g.strokeStyle='rgba(0,0,0,.18)';g.lineWidth=1;for(let s=1;s<=3;s++){const yy=s*HZ*1.4+(t.n*6);g.beginPath();g.moveTo(p1[0],p1[1]+yy);g.lineTo(p2[0],p2[1]+yy);g.stroke()}}};
    const earth=t.k==='water'?'#24576b':(t.k==='stone'||t.k==='cobble'||t.k==='rune'||t.k==='ridge')?'#6d6759':(t.k==='gloom'||t.k==='deepforest'||t.k==='deepmoss')?'#3a3a2c':'#7a5a3a';
    side(D,C,bl,shadeHex(earth,-.08));side(C,B,br,shadeHex(earth,-.3));
    if(bl<=-4||br<=-4){g.fillStyle=shadeHex(c,-.15);if(bl<=-4){g.beginPath();g.moveTo(D[0],D[1]);g.lineTo(C[0],C[1]);g.lineTo(C[0],C[1]+4);g.lineTo(D[0],D[1]+4);g.fill()}if(br<=-4){g.beginPath();g.moveTo(C[0],C[1]);g.lineTo(B[0],B[1]);g.lineTo(B[0],B[1]+4);g.lineTo(C[0],C[1]+4);g.fill()}}
    const v=(t.n-.5)*.08;g.fillStyle=shadeHex(c,v);g.beginPath();g.moveTo(A[0],A[1]);g.lineTo(B[0],B[1]);g.lineTo(C[0],C[1]);g.lineTo(D[0],D[1]);g.closePath();g.fill();
    g.strokeStyle='rgba(0,0,0,.07)';g.lineWidth=1;g.stroke();
    const cx=(A[0]+C[0])/2,cy=(A[1]+C[1])/2;
    // details
    const R=()=>srand();
    if(t.k==='bridge'){g.strokeStyle='rgba(40,25,10,.45)';g.lineWidth=1.2;for(let q=-2;q<=2;q++){g.beginPath();g.moveTo(cx-14+q*6,cy-6+q*3+6);g.lineTo(cx+2+q*6,cy+2+q*3-2);g.stroke()}}
    if(t.k==='arena'&&R()<.5){g.strokeStyle='rgba(30,20,10,.25)';g.lineWidth=1;g.beginPath();g.ellipse(cx,cy,10+R()*8,4+R()*3,0,0,7);g.stroke()}
    if(t.k==='ridge'){g.strokeStyle='rgba(0,0,0,.15)';g.lineWidth=1;g.beginPath();g.moveTo(cx-9,cy-2);g.lineTo(cx+5,cy+3);g.stroke();if(R()<.5){g.fillStyle='rgba(120,170,110,.5)';g.beginPath();g.ellipse(cx+(R()-.5)*20,cy,5,2,0,0,7);g.fill()}}
    if(t.k==='grass'||t.k==='forest'||t.k==='meadow'||t.k==='deepmoss'||t.k==='deepforest'){const n=S.set.lite?2:5;for(let s=0;s<n;s++){const px=cx+(R()-.5)*40,py=cy+(R()-.5)*18;g.strokeStyle=shadeHex(c,R()<.5?.18:-.18);g.lineWidth=1.2;g.beginPath();g.moveTo(px,py);g.lineTo(px-1.5,py-4);g.moveTo(px,py);g.lineTo(px+1.5,py-4);g.stroke()}
      if(t.k==='meadow'&&R()<.6){g.fillStyle=['#ffd35a','#ff9ad5','#fff'][Math.floor(R()*3)];g.beginPath();g.arc(cx+(R()-.5)*30,cy+(R()-.5)*12,1.8,0,7);g.fill()}
      if(t.k==='deepmoss'&&R()<.25){g.fillStyle='rgba(150,220,255,.6)';g.beginPath();g.arc(cx+(R()-.5)*30,cy+(R()-.5)*12,1.4,0,7);g.fill()}
      if(t.k==='grass'&&R()<.18){g.fillStyle=['#ffe27a','#f6f0ff','#ff8fb0'][Math.floor(R()*3)];g.beginPath();g.arc(cx+(R()-.5)*30,cy+(R()-.5)*12,1.6,0,7);g.fill()}}
    if(t.k==='dirt'){for(let s=0;s<3;s++){g.fillStyle='rgba(60,40,20,.25)';g.beginPath();g.ellipse(cx+(R()-.5)*34,cy+(R()-.5)*14,2.5,1.2,0,0,7);g.fill()}}
    if(t.k==='stone'){g.strokeStyle='rgba(0,0,0,.18)';g.lineWidth=1;g.beginPath();g.moveTo(cx-10+R()*6,cy-3);g.lineTo(cx+R()*8,cy+2);g.lineTo(cx+8,cy-1+R()*3);g.stroke()}
    if(t.k==='cobble'){g.strokeStyle='rgba(0,0,0,.2)';g.lineWidth=1;for(let s=-1;s<=1;s++){g.beginPath();g.moveTo(cx-16+s*8,cy-4-s*4);g.lineTo(cx+0+s*8,cy+4-s*4);g.stroke()}}
    if(t.k==='gloom'){if(R()<.4){g.fillStyle='rgba(140,90,160,.35)';g.beginPath();g.arc(cx+(R()-.5)*30,cy+(R()-.5)*12,1.8,0,7);g.fill()}
      g.strokeStyle='rgba(20,30,20,.5)';g.lineWidth=1;g.beginPath();g.moveTo(cx-8,cy+(R()-.5)*8);g.lineTo(cx-4,cy-4);g.stroke()}
  }
  // shore foam
  for(const t of order)if(t.k==='water'){const{i,j}=t;for(const[di,dj,a,b]of[[0,-1,[i,j],[i+1,j]],[-1,0,[i,j],[i,j+1]],[1,0,[i+1,j],[i+1,j+1]],[0,1,[i,j+1],[i+1,j+1]]]){const n=T(i+di,j+dj);if(n&&n.k!=='water'){const p=iso(a[0],a[1],t.h),q=iso(b[0],b[1],t.h);g.strokeStyle='rgba(220,240,230,.35)';g.lineWidth=2;g.beginPath();g.moveTo(p[0],p[1]+1);g.lineTo(q[0],q[1]+1);g.stroke()}}}
}
/* ---- sprite drawing ---- */
function ell(g,x,y,rx,ry,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,0,0,7);g.fill()}
const OUT='#1b1a14';
function drawGruglin(g,x,y,s,o,t){
  // o: {skin,body,hat,acc,dir,moving,work,seed,player,big,jump}
  const sc=s*(o.big?1.25:1);g.save();g.translate(x,y);
  if(!o.spirit)ell(g,0,0,13*sc,5.5*sc,'rgba(0,0,0,.28)');
  const bob=o.spirit?0:o.moving?Math.abs(Math.sin(t*11+o.seed))*3.2:Math.sin(t*2.2+o.seed)*.9;const jy=o.jump?-Math.sin(o.jump*Math.PI*2)*8:0;
  g.translate(0,-(bob+jy)*sc);g.scale(o.dir*sc,sc);g.lineWidth=1.6;g.strokeStyle=OUT;
  const sk=o.skin,sd=shadeHex(sk,-.25);
  // feet
  if(o.spirit){const w=Math.sin(t*5+o.seed)*3;g.fillStyle='rgba(170,230,255,.75)';g.beginPath();g.moveTo(-8,-4);g.quadraticCurveTo(-6,7,-10+w,11);g.quadraticCurveTo(0,6,8,-4);g.closePath();g.fill()}
  else{const fw=o.moving?Math.sin(t*11+o.seed)*3:0;ell(g,-5+fw,-1,4,2.6,sd);ell(g,5-fw,-1,4,2.6,sd)}
  // body/robe
  g.fillStyle=o.body;g.beginPath();g.moveTo(-9,-2);g.quadraticCurveTo(-11,-16,-6,-19);g.lineTo(6,-19);g.quadraticCurveTo(11,-16,9,-2);g.quadraticCurveTo(0,1,-9,-2);g.closePath();g.fill();g.stroke();
  if(o.player){g.strokeStyle='#f2c14e';g.lineWidth=1.4;g.beginPath();g.moveTo(-8.5,-4);g.quadraticCurveTo(0,-1.5,8.5,-4);g.stroke();
    g.fillStyle='#6b4a2a';g.fillRect(-8,-11,16,3);g.fillStyle='#f2c14e';g.fillRect(-1.5,-11.3,3,3.6);g.lineWidth=1.6;g.strokeStyle=OUT}
  if(o.hat==='bandana'){g.fillStyle='#e8d9b0';g.beginPath();g.arc(0,-10,3,0,7);g.fill()}
  // arms
  const sw=o.work?Math.sin(t*9)*.6:0;
  g.save();g.translate(7,-14);g.rotate(.5+sw);ell(g,3,0,4,2.6,sk);g.restore();
  // head
  const hy=-27;
  // ears
  g.fillStyle=sk;g.beginPath();g.moveTo(-7,hy-2);g.quadraticCurveTo(-19,hy-8,-21,hy-1);g.quadraticCurveTo(-14,hy+2,-7,hy+3);g.closePath();g.fill();g.stroke();
  g.beginPath();g.moveTo(7,hy-2);g.quadraticCurveTo(19,hy-8,21,hy-1);g.quadraticCurveTo(14,hy+2,7,hy+3);g.closePath();g.fill();g.stroke();
  g.fillStyle='rgba(255,150,150,.35)';g.beginPath();g.moveTo(-9,hy-1);g.quadraticCurveTo(-16,hy-4,-18,hy-1);g.quadraticCurveTo(-13,hy+1,-9,hy+1.5);g.fill();g.beginPath();g.moveTo(9,hy-1);g.quadraticCurveTo(16,hy-4,18,hy-1);g.quadraticCurveTo(13,hy+1,9,hy+1.5);g.fill();
  g.fillStyle=sk;g.beginPath();g.ellipse(0,hy,10.5,9.5,0,0,7);g.fill();g.stroke();
  ell(g,0,hy+5,6,2.5,shadeHex(sk,.12));
  // eyes
  const blink=(Math.sin(t*.9+o.seed*3)>.985)?.2:1;
  ell(g,-3.6+2,hy,2.8,3.2*blink,'#fffbe8');ell(g,3.6+2,hy,2.8,3.2*blink,'#fffbe8');
  ell(g,-3+2.6,hy+.4,1.4,1.8*blink,'#1b1a14');ell(g,4.2+2.6,hy+.4,1.4,1.8*blink,'#1b1a14');
  // mouth & tooth
  g.strokeStyle=OUT;g.lineWidth=1.3;g.beginPath();g.moveTo(-1,hy+5);g.quadraticCurveTo(3,hy+7.5,7,hy+4.5);g.stroke();
  g.fillStyle='#fffbe8';g.fillRect(4.2,hy+4.6,1.8,2.2);
  g.lineWidth=1.6;
  // hats
  if(o.player){g.fillStyle='#4a3375';g.beginPath();g.moveTo(-10,hy-5);g.quadraticCurveTo(-2,hy-22,8,hy-24);g.quadraticCurveTo(6,hy-14,10,hy-5);g.quadraticCurveTo(0,hy-8,-10,hy-5);g.fill();g.stroke();
    ell(g,9,hy-24,2.4,2.4,'#f2c14e');
    // goggles on brow
    g.fillStyle='#8a6a3a';g.fillRect(-9,hy-6.5,18,3);ell(g,-3,hy-5,3.6,3.2,'#c9a04a');ell(g,4.5,hy-5,3.6,3.2,'#c9a04a');ell(g,-3,hy-5,2.2,2,'#7fd3ff');ell(g,4.5,hy-5,2.2,2,'#7fd3ff')}
  else if(o.hat==='lumber'){g.fillStyle='#c0392b';g.beginPath();g.ellipse(0,hy-6,10,5,0,Math.PI,0);g.fill();g.stroke();g.fillStyle='#7a2418';g.fillRect(-11,hy-6.5,22,2.5)}
  else if(o.hat==='helmet'){g.fillStyle='#d9a72e';g.beginPath();g.ellipse(0,hy-4,11,8,0,Math.PI,0);g.fill();g.stroke();g.fillStyle='#fff3a0';g.beginPath();g.arc(0,hy-9,2.6,0,7);g.fill();g.stroke()}
  else if(o.hat==='snorkel'){g.strokeStyle='#ff9a3a';g.lineWidth=2.6;g.beginPath();g.moveTo(9,hy-2);g.lineTo(11,hy-14);g.stroke();g.lineWidth=1.6;g.strokeStyle=OUT;ell(g,4,hy-1,6,4,'rgba(160,230,255,.35)');g.beginPath();g.ellipse(4,hy-1,6,4,0,0,7);g.stroke()}
  else if(o.hat==='sprout'){g.strokeStyle='#3f7a2a';g.lineWidth=1.6;g.beginPath();g.moveTo(0,hy-9);g.lineTo(0,hy-15);g.stroke();g.fillStyle='#8ed65a';g.beginPath();g.ellipse(-4,hy-16,4.5,2.4,-.4,0,7);g.fill();g.stroke();g.beginPath();g.ellipse(4,hy-17,4.5,2.4,.4,0,7);g.fill();g.stroke();ell(g,-6,hy+1,2,2,'#ffb3c7')}
  else if(o.hat==='bandana'){g.fillStyle='#c0392b';g.beginPath();g.ellipse(0,hy-5,10.5,4.5,0,Math.PI,0);g.fill();g.stroke();g.beginPath();g.moveTo(-9,hy-5);g.lineTo(-15,hy-2);g.lineTo(-13,hy-7);g.fill()}
  else if(o.hat==='cap'){g.fillStyle='#d9a72e';g.beginPath();g.ellipse(0,hy-5,10.5,6,0,Math.PI,0);g.fill();g.stroke();ell(g,0,hy-11,2.4,2.4,'#c0392b');g.fillStyle='#b88a1e';g.fillRect(2,hy-6,12,2.5)}
  else if(o.hat==='hood'){g.fillStyle='#3f7a4a';g.beginPath();g.moveTo(-11,hy+2);g.quadraticCurveTo(-12,hy-14,0,hy-15);g.quadraticCurveTo(12,hy-14,11,hy+2);g.quadraticCurveTo(0,hy-8,-11,hy+2);g.fill();g.stroke();ell(g,-8,hy-12,3.5,1.8,'#8ed65a');ell(g,7,hy-13,3,1.6,'#8ed65a')}
  else if(o.hat==='goggles'){g.fillStyle='#5a3a1a';g.fillRect(-10,hy-2,20,3);ell(g,-1,hy-.5,4,3.6,'#c9a04a');ell(g,6,hy-.5,4,3.6,'#c9a04a');ell(g,-1,hy-.5,2.6,2.3,'#ffb24a');ell(g,6,hy-.5,2.6,2.3,'#ffb24a')}
  // accessories
  if(o.player){ // staff wrench with crystal
    const a=-.15+sw*.6;g.save();g.translate(11,-12);g.rotate(a);g.strokeStyle='#6b4a2a';g.lineWidth=2.6;g.beginPath();g.moveTo(0,10);g.lineTo(0,-24);g.stroke();
    g.strokeStyle='#9aa3ad';g.lineWidth=2.4;g.beginPath();g.arc(0,-27,4.5,.6,Math.PI*2-.6+Math.PI);g.stroke();
    const gl=.6+.4*Math.sin(t*4);g.fillStyle=`rgba(185,140,255,${.35*gl})`;g.beginPath();g.arc(0,-27,8,0,7);g.fill();ell(g,0,-27,2.6,3.4,'#d9c2ff');g.restore()}
  else if(o.acc==='axe'){g.save();g.translate(11,-12);g.rotate(.2+sw);g.strokeStyle='#6b4a2a';g.lineWidth=2;g.beginPath();g.moveTo(0,4);g.lineTo(0,-10);g.stroke();g.fillStyle='#c0c7cf';g.beginPath();g.moveTo(0,-10);g.lineTo(5,-12);g.lineTo(5,-5);g.lineTo(0,-6);g.fill();g.stroke();g.restore()}
  else if(o.acc==='pick'){g.save();g.translate(11,-12);g.rotate(.2+sw);g.strokeStyle='#6b4a2a';g.lineWidth=2;g.beginPath();g.moveTo(0,4);g.lineTo(0,-10);g.stroke();g.strokeStyle='#9aa3ad';g.lineWidth=2.2;g.beginPath();g.moveTo(-5,-8);g.quadraticCurveTo(0,-13,5,-8);g.stroke();g.restore()}
  else if(o.acc==='spark'){const k=Math.sin(t*12+o.seed);if(k>.2){g.strokeStyle='#ffd24a';g.lineWidth=1.4;g.beginPath();g.moveTo(12,-16);g.lineTo(15,-19);g.moveTo(13,-14);g.lineTo(17,-14);g.stroke()}}
  g.restore()}
function spiritAura(g,x,y,r){const rg=g.createRadialGradient(x,y,2,x,y,r);const c=auraRGB();rg.addColorStop(0,`rgba(${c},.38)`);rg.addColorStop(1,`rgba(${c},0)`);g.fillStyle=rg;g.beginPath();g.arc(x,y,r,0,7);g.fill()}
function drawFoe(g,f,x,y,t){const s={grubcrab:1.25,thornback:1.05,bramblewolf:1.15,rotstump:1.2,oldgnarl:1.7}[f.kind]||.95;g.save();g.translate(x,y);ell(g,0,0,14*s,5.5*s,'rgba(0,0,0,.3)');
  const bump=f.bump>0?Math.sin(f.bump/.25*Math.PI)*6:0;g.translate(f.dir*bump*.6,-bump*.3);g.scale(f.dir*s,s);g.lineWidth=1.6;g.strokeStyle=OUT;
  const fl=f.flash>0;const w=Math.sin(t*3+f.seed);
  if(f.kind==='mudslug'){g.fillStyle=fl?'#fff':'#7a6440';g.beginPath();g.moveTo(-14,0);g.quadraticCurveTo(-12,-12-w,0,-13);g.quadraticCurveTo(12,-12+w,14,0);g.closePath();g.fill();g.stroke();
    ell(g,-4,-9,4,2,'rgba(255,255,255,.25)');
    for(const e of[-1,1]){g.strokeStyle='#5a4a30';g.lineWidth=2;g.beginPath();g.moveTo(4+e*3,-11);g.lineTo(6+e*4+w,-20);g.stroke();ell(g,6+e*4+w,-21,2.6,2.6,'#fffbe8');ell(g,6.6+e*4+w,-21,1.2,1.2,'#111')}}
  else if(f.kind==='thornback'){g.fillStyle=fl?'#fff':'#5b5233';for(let k=0;k<9;k++){const a=Math.PI+k/8*Math.PI;g.beginPath();g.moveTo(Math.cos(a-.2)*11,-6+Math.sin(a-.2)*10);g.lineTo(Math.cos(a)*19,-6+Math.sin(a)*17);g.lineTo(Math.cos(a+.2)*11,-6+Math.sin(a+.2)*10);g.fill();g.stroke()}
    g.fillStyle=fl?'#fff':'#7a6a40';g.beginPath();g.ellipse(0,-6,12,9,0,0,7);g.fill();g.stroke();ell(g,8,-4,5,4,'#c9b07a');ell(g,9,-6,1.5,1.5,'#111');ell(g,12.5,-3.5,1.4,1.2,'#311')}
  else if(f.kind==='grubcrab'){g.fillStyle=fl?'#fff':'#c0502f';for(const e of[-1,1]){for(let k=0;k<3;k++){g.strokeStyle='#7a2a18';g.lineWidth=2;g.beginPath();g.moveTo(e*6+k*3-3,-4);g.lineTo(e*14+k*3-3,1+Math.sin(t*8+k)*1);g.stroke()}}
    g.strokeStyle=OUT;g.lineWidth=1.6;g.beginPath();g.ellipse(0,-8,13,8,0,0,7);g.fill();g.stroke();
    for(const e of[-1,1]){g.beginPath();g.ellipse(e*14,-14-(e>0?w*2:0),5,4,e*.4,0,7);g.fill();g.stroke()}
    ell(g,-3,-16,2.4,2.4,'#fffbe8');ell(g,3,-16,2.4,2.4,'#fffbe8');ell(g,-3,-16,1.1,1.1,'#111');ell(g,3,-16,1.1,1.1,'#111')}
  else if(f.kind==='bramblewolf'){const leg=f.eng||f.bump>0?Math.sin(t*9+f.seed)*2:Math.sin(t*3+f.seed)*.6;
    for(const lx of[-8,-3,4,9]){g.strokeStyle='#3a4434';g.lineWidth=3;g.beginPath();g.moveTo(lx,-6);g.lineTo(lx+((lx+20)%2?leg:-leg),0);g.stroke()}
    g.lineWidth=1.6;g.strokeStyle=OUT;g.fillStyle=fl?'#fff':'#5a6a52';g.beginPath();g.moveTo(-13,-11);g.quadraticCurveTo(-20,-16+w*2,-23,-10);g.quadraticCurveTo(-18,-12,-12,-8);g.fill();g.stroke();
    g.beginPath();g.ellipse(-1,-10,13,6.5,0,0,7);g.fill();g.stroke();
    g.beginPath();g.moveTo(7,-15);g.lineTo(19,-11);g.lineTo(18,-7);g.lineTo(7,-6);g.closePath();g.fill();g.stroke();
    g.beginPath();g.moveTo(8,-14);g.lineTo(10,-21);g.lineTo(13,-14);g.closePath();g.fill();g.stroke();
    ell(g,13,-11,1.5,1.2,'#ffcc4a');ell(g,19,-9.3,1.3,1.1,'#1a140e');
    g.fillStyle='#7a9a3a';for(let k=0;k<5;k++){const xx=-10+k*4;g.beginPath();g.moveTo(xx-2,-15.5);g.lineTo(xx,-21-(k%2)*2);g.lineTo(xx+2,-15.5);g.fill();g.stroke()}}
  else if(f.kind==='rotstump'){const st=Math.sin(t*4+f.seed)*1.5;g.strokeStyle='#3a2a1a';g.lineWidth=3;for(const lx of[-7,0,7]){g.beginPath();g.moveTo(lx,-4);g.quadraticCurveTo(lx*1.6,-1,lx*1.8+st,1);g.stroke()}
    g.lineWidth=1.6;g.strokeStyle=OUT;g.fillStyle=fl?'#fff':'#5a4430';g.beginPath();g.moveTo(-10,-3);g.lineTo(-9,-26);g.lineTo(9,-26);g.lineTo(10,-3);g.closePath();g.fill();g.stroke();
    ell(g,0,-26,9,3.5,'#8a6a4a');g.beginPath();g.ellipse(0,-26,9,3.5,0,0,7);g.stroke();
    ell(g,-3.5,-17,2,2.2,'#b8ff7a');ell(g,3.5,-17,2,2.2,'#b8ff7a');g.strokeStyle='#1a140e';g.beginPath();g.moveTo(-4,-10);g.quadraticCurveTo(0,-12.5,4,-10);g.stroke();
    g.fillStyle='#c0395a';g.beginPath();g.ellipse(5,-28,3.5,2.4,0,Math.PI,0);g.fill();g.fillStyle='#e0a040';g.beginPath();g.ellipse(-4,-27.5,2.6,1.7,0,Math.PI,0);g.fill()}
  else if(f.kind==='oldgnarl'){const sw=Math.sin(t*1.2+f.seed)*2+(f.bump>0?-6:0);g.strokeStyle='#2a1e12';g.lineWidth=4;for(const lx of[-10,-3,4,11]){g.beginPath();g.moveTo(lx,-6);g.quadraticCurveTo(lx*1.8,-2,lx*2.1,1);g.stroke()}
    g.lineWidth=1.8;g.strokeStyle=OUT;g.fillStyle=fl?'#fff':'#4a3a28';g.beginPath();g.moveTo(-13,-4);g.quadraticCurveTo(-16,-24,-11,-40);g.lineTo(11,-40);g.quadraticCurveTo(16,-24,13,-4);g.closePath();g.fill();g.stroke();
    g.strokeStyle='#4a3a28';g.lineWidth=5;g.beginPath();g.moveTo(-11,-30);g.quadraticCurveTo(-22,-26+sw,-24,-14+sw);g.moveTo(11,-30);g.quadraticCurveTo(22,-28-sw,25,-16-sw);g.stroke();
    g.lineWidth=3;g.strokeStyle='#3a2a1a';g.beginPath();g.moveTo(-6,-40);g.lineTo(-12,-54);g.lineTo(-17,-58);g.moveTo(-12,-54);g.lineTo(-10,-62);g.moveTo(6,-40);g.lineTo(13,-55);g.lineTo(19,-57);g.moveTo(13,-55);g.lineTo(11,-63);g.stroke();
    ell(g,-8,-40,7,3,'#4f7a3a');ell(g,7,-41,6,2.6,'#4f7a3a');ell(g,-14,-56,4,2.4,'#5f8a46');ell(g,15,-56,4,2.4,'#5f8a46');ell(g,-6,-22,3,1.6,'#4f7a3a');
    const gl=.6+.4*Math.sin(t*3)+(f.cnt%4===3?.4:0);g.fillStyle=`rgba(190,255,140,${.25*gl})`;g.beginPath();g.arc(0,-28,12,0,7);g.fill();ell(g,-4.5,-28,2.6,2.2,`rgba(200,255,150,${Math.min(1,gl)})`);ell(g,4.5,-28,2.6,2.2,`rgba(200,255,150,${Math.min(1,gl)})`);
    g.fillStyle='#1a120a';g.beginPath();g.ellipse(0,-19,5,3+(f.bump>0?2:0),0,0,7);g.fill()}
  g.restore()}
function drawObj(g,o,x,y,t){const sh=o.shake>0?Math.sin(o.shake*60)*2*o.shake/.3:0;g.save();g.translate(x+sh,y);g.lineWidth=1.6;g.strokeStyle=OUT;
  const k=o.kind;
  if(k==='twigtree'||k==='mossoak'||k==='pine'||k==='glowcap'||k==='deadtree'||k==='elderroot'){
    ell(g,0,0,18,7,'rgba(0,0,0,.25)');
    if(k==='glowcap'){g.fillStyle='#d9e6d0';g.beginPath();g.moveTo(-5,0);g.quadraticCurveTo(-3,-30,-4,-44);g.lineTo(4,-44);g.quadraticCurveTo(3,-30,5,0);g.fill();g.stroke();
      const gl=.5+.5*Math.sin(t*2+o.id);g.fillStyle=`rgba(90,230,220,${.18+.12*gl})`;g.beginPath();g.arc(0,-52,34,0,7);g.fill();
      g.fillStyle='#2f9a95';g.beginPath();g.ellipse(0,-50,26,15,0,Math.PI,0);g.quadraticCurveTo(0,-40,-26,-50);g.fill();g.stroke();
      for(const[a,b,r]of[[-12,-56,3],[4,-60,2.6],[14,-53,2.2],[-2,-52,2]])ell(g,a,b,r,r*.8,`rgba(190,255,250,${.7+.3*gl})`)}
    else if(k==='elderroot'){g.fillStyle='#4a3048';g.beginPath();g.moveTo(-8,0);g.quadraticCurveTo(-4,-20,-6,-34);g.lineTo(6,-34);g.quadraticCurveTo(4,-20,8,0);g.fill();g.stroke();
      g.strokeStyle='#4a3048';g.lineWidth=3;g.beginPath();g.moveTo(-8,0);g.lineTo(-14,3);g.moveTo(8,0);g.lineTo(14,2);g.stroke();g.lineWidth=1.6;g.strokeStyle=OUT;
      for(const[a,b,rr,c]of[[-14,-38,13,'#3a4a5a'],[14,-38,13,'#3a4a5a'],[0,-50,16,'#46586a'],[-7,-42,11,'#46586a'],[8,-45,11,'#46586a']]){g.fillStyle=c;g.beginPath();g.arc(a,b,rr,0,7);g.fill();g.stroke()}
      g.fillStyle='#4f6276';for(const[a,b,rr]of[[-14,-38,12],[14,-38,12],[0,-50,15],[-7,-42,10],[8,-45,10]]){g.beginPath();g.arc(a,b,rr,0,7);g.fill()}
      const gl=.6+.4*Math.sin(t*2+o.id);for(const[a,b]of[[-12,-30],[3,-36],[13,-31],[-3,-44]]){g.strokeStyle='#2a3a3a';g.lineWidth=1;g.beginPath();g.moveTo(a,b-5);g.lineTo(a,b);g.stroke();ell(g,a,b+1.5,2,2.6,`rgba(210,240,255,${.6+.4*gl})`)}g.lineWidth=1.6;g.strokeStyle=OUT}
    else if(k==='deadtree'){g.strokeStyle='#2a241c';g.lineWidth=4;g.beginPath();g.moveTo(0,0);g.lineTo(0,-30);g.moveTo(0,-18);g.lineTo(-10,-30);g.moveTo(0,-24);g.lineTo(9,-36);g.stroke()}
    else if(k==='pine'){g.fillStyle='#5a3d22';g.fillRect(-3,-12,6,12);for(let s=0;s<3;s++){g.fillStyle=shadeHex('#2f6a3a',s*.06);g.beginPath();g.moveTo(-17+s*4,-8-s*13);g.lineTo(0,-34-s*13);g.lineTo(17-s*4,-8-s*13);g.closePath();g.fill();g.stroke()}}
    else{const big=k==='mossoak';g.fillStyle='#6b4a2a';g.beginPath();g.moveTo(-5,0);g.lineTo(-4,-22);g.lineTo(4,-22);g.lineTo(5,0);g.fill();g.stroke();
      const c1=big?'#3f7a35':'#7cb84a',c2=big?'#4f8f3f':'#94cc5a';const r=big?1.25:1;
      for(const[a,b,rr,c]of[[-11,-28,12,c1],[11,-28,12,c1],[0,-38,14,c2],[-6,-30,10,c2],[7,-33,10,c2]]){g.fillStyle=c;g.beginPath();g.arc(a*r,b*r,rr*r,0,7);g.fill();g.stroke()}
      g.fillStyle=c2;for(const[a,b,rr]of[[-11,-28,11],[11,-28,11],[0,-38,13],[-6,-30,9],[7,-33,9]]){g.beginPath();g.arc(a*r,b*r,rr*r,0,7);g.fill()}
      if(big){ell(g,-8,-40,5,2,'#a6d26a');ell(g,9,-30,4,1.6,'#a6d26a')}else{ell(g,-5,-42,3,2,'#c6ee8a');ell(g,6,-36,2,1.4,'#ff7a6a');ell(g,-10,-30,2,1.4,'#ff7a6a')}}}
  else if(k==='shrub'){ell(g,0,0,12,5,'rgba(0,0,0,.22)');for(const[a,b,r]of[[-6,-6,7],[6,-6,7],[0,-11,8]]){g.fillStyle='#4f8a3c';g.beginPath();g.arc(a,b,r,0,7);g.fill();g.stroke()}for(const[a,b,r]of[[-6,-6,6],[6,-6,6],[0,-11,7]]){g.fillStyle='#5e9c46';g.beginPath();g.arc(a,b,r,0,7);g.fill()}}
  else if(k.endsWith('rock')){const ore=k==='copperrock'?'#e0823f':k==='ironrock'?'#c9d3df':k==='moonrock'?'#bcd6ff':'#b48cff';ell(g,0,0,18,7,'rgba(0,0,0,.28)');
    g.fillStyle='#8f8a7c';g.beginPath();g.moveTo(-17,0);g.lineTo(-14,-14);g.lineTo(-4,-22);g.lineTo(9,-19);g.lineTo(17,-6);g.lineTo(14,1);g.closePath();g.fill();g.stroke();
    g.fillStyle='#a9a495';g.beginPath();g.moveTo(-14,-14);g.lineTo(-4,-22);g.lineTo(9,-19);g.lineTo(0,-12);g.closePath();g.fill();
    for(const[a,b]of[[-8,-10],[5,-8],[-2,-16],[10,-13]]){ell(g,a,b,2.8,2.2,ore);if(k==='glimrock'||k==='moonrock'){g.fillStyle=`rgba(200,170,255,${.3+.3*Math.sin(t*3+a)})`;g.beginPath();g.arc(a,b,5,0,7);g.fill()}}}
  else if(k==='rootpatch'||k==='fernpatch'||k==='sporepatch'||k==='wisppatch'){ell(g,0,0,14,5.5,'rgba(0,0,0,.2)');
    if(k==='wisppatch'){const gl=.6+.4*Math.sin(t*2+o.id);g.fillStyle=`rgba(170,230,255,${.2*gl})`;g.beginPath();g.arc(0,-8,16,0,7);g.fill();for(const[a,b]of[[-7,-2],[0,0],[7,-3],[-3,-6],[4,-7]]){g.strokeStyle='#3f7a5a';g.lineWidth=1.4;g.beginPath();g.moveTo(a,b);g.lineTo(a,b-9);g.stroke();for(let q=0;q<5;q++){const an=q/5*6.28+t*.5;ell(g,a+Math.cos(an)*2.4,b-10+Math.sin(an)*2.4,1.6,1.6,`rgba(200,240,255,${.7+.3*gl})`)}ell(g,a,b-10,1.2,1.2,'#fff7c0')}g.lineWidth=1.6;g.strokeStyle=OUT}
    else 
    if(k==='rootpatch'){for(const[a,b]of[[-7,-2],[0,1],[7,-2]]){g.fillStyle='#e07a3a';g.beginPath();g.moveTo(a-3,b-3);g.lineTo(a+3,b-3);g.lineTo(a,b+2);g.fill();g.strokeStyle='#4f8a2a';g.lineWidth=2;g.beginPath();g.moveTo(a,b-3);g.lineTo(a-3,b-11);g.moveTo(a,b-3);g.lineTo(a+3,b-12);g.moveTo(a,b-3);g.lineTo(a,b-13);g.stroke()}}
    else if(k==='fernpatch'){g.strokeStyle='#2f7a3a';g.lineWidth=2.2;for(let s=-3;s<=3;s++){g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(s*4,-14,s*7,-18+Math.abs(s)*2);g.stroke()}g.fillStyle='#d0e07a';for(let s=-2;s<=2;s++){g.beginPath();g.arc(s*6,-15+Math.abs(s)*2,1.4,0,7);g.fill()}}
    else{for(const[a,b,r]of[[-8,-1,5],[3,1,6],[9,-3,4],[-1,-4,3.5]]){g.fillStyle='#e8dcc4';g.fillRect(a-1,b-r*1.2,2,r*1.2);g.fillStyle='#c0395a';g.beginPath();g.ellipse(a,b-r*1.2,r,r*.6,0,Math.PI,0);g.fill();g.stroke();ell(g,a-r*.3,b-r*1.45,.9,.7,'#fff')}}}
  else if(k==='smelter'){ell(g,0,2,22,8,'rgba(0,0,0,.3)');g.fillStyle='#7d6f60';g.beginPath();g.moveTo(-18,0);g.lineTo(-16,-30);g.lineTo(16,-30);g.lineTo(18,0);g.closePath();g.fill();g.stroke();
    g.fillStyle='#5e5348';g.fillRect(-6,-46,12,17);g.strokeRect(-6,-46,12,17);const gl=.7+.3*Math.sin(t*7);g.fillStyle=`rgb(255,${130+60*gl|0},40)`;g.beginPath();g.ellipse(0,-10,8,7,0,Math.PI,0);g.lineTo(8,-4);g.lineTo(-8,-4);g.fill();
    g.fillStyle=`rgba(255,150,50,${.18*gl})`;g.beginPath();g.arc(0,-8,22,0,7);g.fill();
    for(let s=0;s<3;s++){const p=(t*.5+s/3)%1;ell(g,Math.sin(p*6+s)*4,-50-p*30,4+p*6,3+p*5,`rgba(200,200,200,${.35*(1-p)})`)}}
  else if(k==='sawbench'){ell(g,0,2,22,8,'rgba(0,0,0,.3)');g.strokeStyle='#5a3d22';g.lineWidth=3;g.beginPath();g.moveTo(-14,0);g.lineTo(-10,-14);g.moveTo(-6,2);g.lineTo(-10,-14);g.moveTo(14,0);g.lineTo(10,-14);g.moveTo(6,2);g.lineTo(10,-14);g.stroke();g.lineWidth=1.6;g.strokeStyle=OUT;
    g.fillStyle='#a87a48';g.beginPath();g.ellipse(0,-17,18,6,0,0,7);g.fill();g.stroke();ell(g,17,-17,2.5,5,'#d9b27a');
    g.fillStyle='#c0c7cf';g.beginPath();g.moveTo(-2,-34);g.lineTo(6,-34);g.lineTo(4,-18);g.lineTo(-1,-18);g.fill();g.stroke();g.fillStyle='#7a4a2a';g.fillRect(-4,-40,12,6)}
  else if(k==='cookpot'){ell(g,0,2,20,7,'rgba(0,0,0,.3)');const gl=.6+.4*Math.sin(t*9);g.fillStyle=`rgba(255,${120+80*gl|0},40,.9)`;g.beginPath();g.moveTo(-8,0);g.lineTo(0,-10-gl*3);g.lineTo(8,0);g.fill();
    g.fillStyle='#2d2a26';g.beginPath();g.ellipse(0,-14,15,12,0,0,Math.PI);g.lineTo(-15,-16);g.lineTo(15,-16);g.fill();g.stroke();ell(g,0,-16,15,5,'#3a3530');g.beginPath();g.ellipse(0,-16,15,5,0,0,7);g.stroke();ell(g,0,-16,12,3.6,'#b8783a');
    for(let s=0;s<3;s++){const p=(t*.6+s/3)%1;ell(g,Math.sin(p*5+s*2)*6,-22-p*26,3+p*5,2.4+p*4,`rgba(235,235,225,${.4*(1-p)})`)}}
  else if(k==='tinker'){ell(g,0,2,22,8,'rgba(0,0,0,.3)');g.fillStyle='#6b4a2a';g.fillRect(-15,-16,4,16);g.fillRect(11,-16,4,16);g.strokeRect(-15,-16,4,16);g.strokeRect(11,-16,4,16);
    g.fillStyle='#9a6e40';g.beginPath();g.moveTo(-19,-16);g.lineTo(19,-16);g.lineTo(17,-22);g.lineTo(-17,-22);g.closePath();g.fill();g.stroke();
    g.save();g.translate(-6,-28);g.rotate(t*1.5);g.fillStyle='#c9a04a';for(let s=0;s<8;s++){g.rotate(Math.PI/4);g.fillRect(-1.6,-8,3.2,3)}g.beginPath();g.arc(0,0,5.5,0,7);g.fill();g.stroke();ell(g,0,0,2,2,'#6b4a2a');g.restore();
    g.fillStyle='#9aa3ad';g.fillRect(4,-27,10,4);g.strokeRect(4,-27,10,4)}
  else if(k==='burrow'&&o.rid&&S.restored[o.rid]){ell(g,0,3,25,9,'rgba(0,0,0,.28)');g.fillStyle='#7a5a38';g.beginPath();g.ellipse(0,-1,23,21,0,Math.PI,0);g.closePath();g.fill();g.stroke();
    g.fillStyle='#6fae4a';g.beginPath();g.ellipse(0,-13,19,10,0,Math.PI,0);g.quadraticCurveTo(0,-7,-19,-13);g.fill();ell(g,-7,-19,3,1.4,'#ffd35a');ell(g,6,-20,2.4,1.2,'#ff9ad5');
    g.fillStyle='#8a5a2a';g.beginPath();g.moveTo(-7,0);g.lineTo(-7,-8);g.arc(0,-8,7,Math.PI,0);g.lineTo(7,0);g.closePath();g.fill();g.stroke();ell(g,4,-6,1.2,1.2,'#f2c14e');
    const gl=.7+.3*Math.sin(t*3+o.id);g.fillStyle=`rgba(255,200,90,${.25*gl})`;g.beginPath();g.arc(-14,-9,9,0,7);g.fill();ell(g,-14,-9,3.4,3,`rgb(255,${190+40*gl|0},90)`);g.beginPath();g.ellipse(-14,-9,3.4,3,0,0,7);g.stroke();
    g.fillStyle='#6b4a2a';g.fillRect(9,-24,5,9);g.strokeRect(9,-24,5,9);for(let q=0;q<2;q++){const pp=(t*.5+q/2)%1;ell(g,11.5+Math.sin(pp*5)*3,-27-pp*22,2.5+pp*4,2+pp*3,`rgba(220,220,210,${.35*(1-pp)})`)}
    const RB=RESTORE[o.rid];if(RB){g.font='bold 7px system-ui';g.textAlign='center';g.fillStyle='rgba(0,0,0,.55)';g.fillText(RB.n,0.5,-33.5);g.fillStyle='#ffe9a8';g.fillText(RB.n,0,-34)}}
  else if(k==='burrow'||k==='waystation'){ell(g,0,3,25,9,'rgba(0,0,0,.28)');if(k==='waystation'){g.fillStyle='#6a5236';g.beginPath();g.moveTo(-16,0);g.lineTo(0,-24);g.lineTo(16,0);g.closePath();g.fill();g.stroke();g.fillStyle='#16110c';g.beginPath();g.moveTo(-6,0);g.lineTo(0,-12);g.lineTo(6,0);g.fill();g.fillStyle='#e8dcc4';g.fillRect(-12,-8,5,4);g.fillRect(8,-10,4,5);const gl=.5+.5*Math.sin(t*2);ell(g,0,-4,2,2,`rgba(170,230,255,${gl})`)}else{g.fillStyle='#6a5236';g.beginPath();g.ellipse(0,-1,23,21,0,Math.PI,0);g.closePath();g.fill();g.stroke();
    g.fillStyle='#5f9a46';g.beginPath();g.ellipse(0,-13,19,10,0,Math.PI,0);g.quadraticCurveTo(0,-7,-19,-13);g.fill();ell(g,-6,-19,3,1.4,'#7cb84a');
    g.fillStyle='#16110c';g.beginPath();g.moveTo(-7,0);g.lineTo(-7,-8);g.arc(0,-8,7,Math.PI,0);g.lineTo(7,0);g.closePath();g.fill();g.stroke();
    g.save();g.translate(12,1);g.rotate(-.4);g.fillStyle='#8a6a42';g.fillRect(-4,-10,8,11);g.strokeRect(-4,-10,8,11);g.restore();
    ell(g,-14,-9,3.4,3,'#16110c');g.strokeStyle='#8a6a42';g.lineWidth=1.6;g.beginPath();g.moveTo(-17,-12);g.lineTo(-11,-6);g.moveTo(-11,-12);g.lineTo(-17,-6);g.stroke()}}
  else if(k==='bigshroom'){ell(g,0,0,12,5,'rgba(0,0,0,.22)');g.fillStyle='#e8dcc4';g.fillRect(-3,-22,6,22);g.strokeRect(-3,-22,6,22);const gl=.5+.5*Math.sin(t*1.7+o.id);g.fillStyle=`rgba(140,220,255,${.2*gl})`;g.beginPath();g.arc(0,-26,20,0,7);g.fill();g.fillStyle='#3f8aa8';g.beginPath();g.ellipse(0,-24,15,9,0,Math.PI,0);g.quadraticCurveTo(0,-19,-15,-24);g.fill();g.stroke();for(const[a,b]of[[-7,-28],[3,-31],[8,-26]])ell(g,a,b,1.8,1.4,`rgba(210,250,255,${.6+.4*gl})`)}
  else if(k==='junk'||k==='junkpile'){ell(g,0,1,16,6,'rgba(0,0,0,.25)');g.fillStyle='#7a6a55';g.beginPath();g.moveTo(-14,0);g.quadraticCurveTo(-6,-12,2,-10);g.quadraticCurveTo(10,-12,14,0);g.closePath();g.fill();g.stroke();
    g.save();g.translate(-4,-10);g.rotate(-.5);g.fillStyle='#9a6a3a';g.fillRect(-9,-2,18,4);g.strokeRect(-9,-2,18,4);g.restore();
    g.fillStyle='#4a4a52';g.beginPath();g.ellipse(6,-11,5,4,0,0,7);g.fill();g.stroke();g.fillStyle='#c9a04a';g.beginPath();g.arc(-6,-4,3.5,0,7);g.fill();g.stroke();
    ell(g,9,-4,1.6,1.6,`rgba(255,243,160,${.5+.5*Math.sin(t*3+o.id)})`)}
  else if(k==='fetish'){ell(g,0,0,9,3.5,'rgba(0,0,0,.25)');g.strokeStyle='#5a3d22';g.lineWidth=2.4;g.beginPath();g.moveTo(0,0);g.lineTo(0,-30);g.moveTo(-9,-22);g.lineTo(9,-24);g.stroke();
    g.lineWidth=1.2;g.strokeStyle=OUT;const sw=Math.sin(t*1.5+o.id)*1.5;for(const[a,c]of[[-7,'#e8dcc4'],[7,'#b98cff']]){g.beginPath();g.moveTo(a,-23);g.lineTo(a+sw,-15);g.stroke();ell(g,a+sw,-14,2,3,c)}
    g.fillStyle='#e8dcc4';g.lineWidth=1.6;g.beginPath();g.ellipse(0,-33,5,4,0,0,7);g.fill();g.stroke();ell(g,-2,-33,1.1,1.1,'#16110c');ell(g,2,-33,1.1,1.1,'#16110c');
    g.strokeStyle='#e8dcc4';g.beginPath();g.moveTo(-4,-36);g.quadraticCurveTo(-8,-42,-5,-44);g.moveTo(4,-36);g.quadraticCurveTo(8,-42,5,-44);g.stroke()}
  else if(k==='cart'){ell(g,0,2,22,8,'rgba(0,0,0,.28)');g.fillStyle='#8a5a2a';g.beginPath();g.rect(-18,-18,36,14);g.fill();g.stroke();for(const x of[-11,11]){ell(g,x,-2,6,6,'#5a3d22');g.beginPath();g.arc(x,-2,6,0,7);g.stroke();ell(g,x,-2,1.6,1.6,'#c9a04a')}
    g.fillStyle='#c0392b';g.beginPath();g.moveTo(-21,-30);g.lineTo(21,-30);g.lineTo(18,-20);g.lineTo(-18,-20);g.closePath();g.fill();g.stroke();g.fillStyle='#f1ead2';for(let q=-15;q<=15;q+=10){g.fillRect(q,-30,4,10)}
    g.strokeStyle='#6b4a2a';g.lineWidth=2;g.beginPath();g.moveTo(-17,-20);g.lineTo(-17,-18);g.moveTo(17,-20);g.lineTo(17,-18);g.stroke();g.lineWidth=1.6;g.strokeStyle=OUT;
    for(const[a,b,c]of[[-10,-22,'#c9a04a'],[-3,-23,'#b48cff'],[5,-22,'#7fd3ff'],[11,-23,'#ffd35a']])ell(g,a,b,2.4,2.4,c);
    const fl=Math.sin(t*2.2)*2;g.save();g.globalAlpha=.85;spiritAura(g,27,-26+fl,18);drawGruglin(g,27,-6+fl,.6,{skin:'#9ac27a',body:'#7a5a8a',hat:'sprout',spirit:1,dir:-1,seed:4},t);g.restore()}
  else if(k==='bounty'){ell(g,0,1,16,6,'rgba(0,0,0,.25)');g.fillStyle='#6b4a2a';g.fillRect(-14,-26,3,26);g.fillRect(11,-26,3,26);g.strokeRect(-14,-26,3,26);g.strokeRect(11,-26,3,26);g.fillStyle='#9a6e40';g.fillRect(-17,-34,34,20);g.strokeRect(-17,-34,34,20);
    for(const[a,b,c]of[[-13,-31,'#f1ead2'],[-2,-32,'#e8dcc4'],[7,-30,'#f1ead2']]){g.fillStyle=c;g.fillRect(a,b,8,10);ell(g,a+4,b+1,1.2,1.2,'#c0392b')}
    if(bountyReady()){const p=.6+.4*Math.sin(t*4);ell(g,0,-44,5,5,`rgba(242,193,78,${p})`);g.fillStyle='#2a1d00';g.font='bold 8px system-ui';g.textAlign='center';g.fillText('!',0,-41)}}
  else if(k==='pillar'){ell(g,0,0,10,4,'rgba(0,0,0,.3)');g.fillStyle='#5f5a70';g.fillRect(-6,-26,12,26);g.strokeRect(-6,-26,12,26);g.fillStyle='#4a4558';g.fillRect(-8,-29,16,4);g.strokeRect(-8,-29,16,4);
    const gl=.6+.4*Math.sin(t*2.2+o.id);g.fillStyle=`rgba(185,140,255,${.25*gl})`;g.beginPath();g.arc(0,-40,13,0,7);g.fill();
    g.fillStyle='#cdb3ff';g.beginPath();g.moveTo(0,-49-gl*2);g.lineTo(5,-39-gl*2);g.lineTo(0,-31-gl*2);g.lineTo(-5,-39-gl*2);g.closePath();g.fill();g.stroke()}
  else if(k==='rootway'||k==='bogroad'||k==='homeway'){ell(g,0,0,14,5,'rgba(0,0,0,.25)');g.fillStyle='#6b4a2a';g.fillRect(-2,-26,4,26);g.strokeRect(-2,-26,4,26);
    g.fillStyle='#b08a58';g.beginPath();g.moveTo(-18,-34);g.lineTo(14,-34);g.lineTo(20,-27);g.lineTo(14,-20);g.lineTo(-18,-20);g.closePath();g.fill();g.stroke();
    g.fillStyle='#3a2a1a';g.font='bold 6px system-ui';g.textAlign='center';g.fillText(k==='rootway'?'ROOTWAY':k==='homeway'?'HOME':'BOGROAD',-1,-24.5);
    if(k==='rootway'&&!S.rootway){g.strokeStyle='#4a3520';g.lineWidth=3;g.beginPath();g.moveTo(-20,-4);g.bezierCurveTo(-8,-18,8,4,20,-10);g.moveTo(-16,-12);g.bezierCurveTo(-4,0,6,-20,18,-2);g.stroke()}
    else{g.fillStyle='rgba(200,220,210,.35)';ell(g,10,-4,14,5,'rgba(200,220,210,.25)')}}
  g.restore()}
/* ---- particles & floaters ---- */
let parts=[],floats=[];
function burst(x,y,z,col,n){if(OFF||S.set.lite&&n>10)n=Math.min(n,10);if(OFF)return;for(let k=0;k<n;k++)parts.push({x,y,z:z+.8,vx:rnd(-1.4,1.4),vy:rnd(-1.4,1.4),vz:rnd(1,4),life:rnd(.5,1.1),t:0,col,r:rnd(1.5,3.2)})}
function chips(o,skill){const col=skill==='woodcut'?'#c79a5a':skill==='mining'?(o.kind==='copperrock'?'#e0823f':o.kind==='ironrock'?'#c9d3df':o.kind==='moonrock'?'#bcd6ff':'#b48cff'):skill==='fishing'?'#bfe8ff':'#9fd46a';const z=(T(o.i,o.j)?.h||0)+(skill==='fishing'?0:.6);burst(o.x,o.y,Math.max(z,0),col,7)}
function floater(text,x,y,col,z){if(OFF)return;if(typeof x==='string'){[col,x,y]=[x,y,col]}floats.push({text,x,y,z:(z??P.z+1.8),col:col||'#fff',t:0})}
/* ---- main render ---- */
let lastT=performance.now(),acc=0,time=0;
function render(){
  const g=ctx;g.setTransform(1,0,0,1,0,0);
  // sky / mist
  const sky=g.createLinearGradient(0,0,0,cv.height);sky.addColorStop(0,REGION==='deep'?'#132a2a':'#1d3a3a');sky.addColorStop(1,REGION==='deep'?'#060c0a':'#0e1714');g.fillStyle=sky;g.fillRect(0,0,cv.width,cv.height);
  const[px,py]=iso(P.x,P.y,P.z);cam.x+=(px-cam.x)*.12;cam.y+=(py-12-cam.y)*.12;
  const sx=shake>0?rnd(-4,4)*shake:0,sy=shake>0?rnd(-4,4)*shake:0;
  const ox=W/2-cam.x*Z+sx,oy=H/2-cam.y*Z+sy;
  g.setTransform(DPR*Z,0,0,DPR*Z,DPR*ox,DPR*oy);
  // drifting clouds under island
  if(!S.set.lite)for(let k=0;k<6;k++){const cx=((time*6+k*260)%1800)-900,cy=N*TH*.5+k*60-40;g.fillStyle='rgba(180,220,210,.05)';g.beginPath();g.ellipse(cx,cy+200,200,40,0,0,7);g.fill()}
  g.drawImage(ground,GB.minX,GB.minY,GB.w,GB.h);
  // water shimmer
  for(const t of WATER){const[x,y]=iso(t.i+.5,t.j+.5,t.h);const p=Math.sin(time*1.6+t.i*1.3+t.j*.7);g.strokeStyle=`rgba(200,240,255,${.12+.1*p})`;g.lineWidth=1.2;g.beginPath();g.moveTo(x-10+p*4,y-2);g.lineTo(x-2+p*4,y-2);g.moveTo(x+2-p*3,y+4);g.lineTo(x+10-p*3,y+4);g.stroke()}
  // fishing spots
  for(const o of OBJ)if(o.type==='spot'){const[x,y]=iso(o.x,o.y,-.35);for(let r=0;r<3;r++){const p=(time*.6+r/3)%1;g.strokeStyle=`rgba(230,250,255,${.5*(1-p)})`;g.lineWidth=1.4;g.beginPath();g.ellipse(x,y,6+p*16,3+p*8,0,0,7);g.stroke()}
    if(o.kind==='eelspot'){g.strokeStyle='rgba(30,60,50,.7)';g.lineWidth=3;g.beginPath();const w=Math.sin(time*3+o.id);g.moveTo(x-8,y+w*2);g.quadraticCurveTo(x,y-4-w*2,x+8,y+w*2);g.stroke()}
    else{const b=(time*1.3+o.id)%1;ell(g,x+4,y-b*6,1.6,1.6,`rgba(230,250,255,${1-b})`)}}
  // summoning circle
  if(REGION==='hub'){const[x,y]=iso(14.5,14.5,0);const act=task&&task.obj&&task.obj.kind==='circle'&&task.arrived;const pulse=.6+.4*Math.sin(time*2)+(act?.6:0);
    g.save();g.translate(x,y);g.scale(1,.5);g.strokeStyle=`rgba(185,140,255,${.35+.25*pulse})`;g.lineWidth=3;g.beginPath();g.arc(0,0,74,0,7);g.stroke();g.lineWidth=1.5;g.beginPath();g.arc(0,0,62,0,7);g.stroke();
    g.rotate(time*.2*(act?4:1));g.beginPath();for(let k=0;k<=5;k++){const a=k*Math.PI*4/5-Math.PI/2;g.lineTo(Math.cos(a)*62,Math.sin(a)*62)}g.stroke();
    g.fillStyle=`rgba(217,194,255,${.5+.3*pulse})`;for(let k=0;k<10;k++){const a=k/10*Math.PI*2;g.save();g.translate(Math.cos(a)*68,Math.sin(a)*68);g.rotate(a);g.fillRect(-2,-4,4,8);g.restore()}
    const rg=g.createRadialGradient(0,0,0,0,0,70);rg.addColorStop(0,`rgba(185,140,255,${.25*pulse})`);rg.addColorStop(1,'rgba(185,140,255,0)');g.fillStyle=rg;g.beginPath();g.arc(0,0,70,0,7);g.fill();g.restore()}
  // target ring
  if(task){const o=task.obj||task.foe;if(o&&o.kind!=='circle'){const z=task.foe?task.foe.z:(T(o.i,o.j)?.h??0);const[x,y]=iso(o.x,o.y,o.type==='spot'?-.35:z);g.strokeStyle=task.foe?'rgba(255,106,77,.8)':'rgba(242,193,78,.8)';g.lineWidth=2;g.setLineDash([5,4]);g.lineDashOffset=-time*20;g.beginPath();g.ellipse(x,y,24,12,0,0,7);g.stroke();g.setLineDash([])}}
  if(P.path.length){const[tx,ty]=P.path[P.path.length-1];const th=T(Math.floor(tx),Math.floor(ty));const[x,y]=iso(tx,ty,th?th.h:0);g.strokeStyle='rgba(255,255,255,.5)';g.lineWidth=1.5;g.beginPath();g.ellipse(x,y,8+Math.sin(time*6)*2,4+Math.sin(time*6),0,0,7);g.stroke()}
  // sprites
  const list=[];
  for(const o of OBJ)if(o.type!=='spot'&&o.type!=='circle'){const z=T(o.i,o.j)?.h||0;list.push([o.x+o.y,0,o,z])}
  for(const f of foes)if(f.alive)list.push([f.x+f.y,1,f]);
  list.push([P.x+P.y,2,P]);for(const c of comps)list.push([c.x+c.y,3,c]);
  if(REGION==='hub')for(const g2 of S.grubs)if(!inParty(g2)&&JOBS[g2]){const[jx,jy]=JOBS[g2].at;list.push([jx+jy,3,{g:g2,x:jx,y:jy,z:T(Math.floor(jx),Math.floor(jy))?.h??0,dir:(g2.length%2?1:-1),moving:false,seed:g2.length*1.3,jump:0,job:1}])}
  list.sort((a,b)=>a[0]-b[0]);
  for(const[,ty,e,z]of list){
    if(ty===0){const[x,y]=iso(e.x,e.y,z);drawObj(g,e,x,y,time)}
    else if(ty===1){const[x,y]=iso(e.x,e.y,e.z);drawFoe(g,e,x,y,time);if(e.eng||e.hp<e.F.hp){const top=e.F.boss?-118:e.kind==='rotstump'?-50:-42;const w=e.F.boss?60:34;g.fillStyle='rgba(0,0,0,.6)';g.fillRect(x-w/2,y+top,w,5);g.fillStyle='#ff6a4d';g.fillRect(x-w/2+1,y+top+1,(w-2)*clamp(e.hp/e.F.hp,0,1),3)}
      if(e.eng||Z>1.05){g.font='bold 9px system-ui';g.textAlign='center';g.fillStyle='rgba(0,0,0,.5)';const ly=e.F.boss?-122:e.kind==='rotstump'?-54:-46;g.fillText(`${e.F.n} (${e.F.lvl})`,x+1,y+ly);g.fillStyle=e.F.lvl>combatLvl()+3?'#ff9d88':'#f1ead2';g.fillText(`${e.F.n} (${e.F.lvl})`,x,y+ly-1)}}
    else if(ty===2){const[x,y]=iso(P.x,P.y,P.z);const work=task&&task.arrived&&(task.type!=='fight'||task.foe.alive);const lunge=P.lungeT>0?Math.sin(P.lungeT/.25*Math.PI)*6:0;
      drawGruglin(g,x+P.dir*lunge,y,1,{skin:'#7fbf4d',body:robeCol(),player:1,dir:P.dir,moving:P.moving,work,seed:0},time)}
    else{const[x,y]=iso(e.x,e.y,e.z);const G=GRUBS[e.g];const fl=7+Math.sin(time*2.4+e.seed)*3;ell(g,x,y,8,3.2,'rgba(0,0,0,.16)');spiritAura(g,x,y-20-fl,26);
      g.save();g.globalAlpha=.8;drawGruglin(g,x,y-fl,.72,{...G.look,spirit:1,dir:e.dir,moving:e.moving,work:e.job?1:!!(task&&task.arrived),seed:e.seed,jump:e.jump},time);g.restore()}}
  // particles
  for(const p of parts){const[x,y]=iso(p.x,p.y,p.z);g.globalAlpha=clamp(1-p.t/p.life,0,1);g.fillStyle=p.col;g.fillRect(x-p.r/2,y-p.r/2,p.r,p.r)}g.globalAlpha=1;
  // gloom fireflies
  if(!S.set.lite&&REGION==='deep')for(let k=0;k<22;k++){const fx=14+Math.sin(time*.13+k*2.7)*10,fy=14+Math.cos(time*.11+k*1.9)*10;const[x,y]=iso(fx,fy,1.2+Math.sin(time*.8+k)*.5);g.fillStyle=`rgba(170,230,255,${.3+.35*Math.sin(time*2+k)})`;g.beginPath();g.arc(x,y,1.8,0,7);g.fill()}
  if(!S.set.lite&&REGION==='hub')for(let k=0;k<10;k++){const fx=19.5+Math.sin(time*.3+k*2.1)*4,fy=21.5+Math.cos(time*.25+k*1.7)*3.5;const[x,y]=iso(fx,fy,-1+1.2+Math.sin(time+k)*.4);g.fillStyle=`rgba(200,255,150,${.4+.4*Math.sin(time*3+k)})`;g.beginPath();g.arc(x,y,1.6,0,7);g.fill()}
  for(const l of LUCK){const z=(T(Math.floor(l.x),Math.floor(l.y))?.h||0);const[x,y]=iso(l.x,l.y,z);const b=Math.abs(Math.sin(time*3+l.seed))*6,fade=Math.min(1,l.t/6);g.globalAlpha=fade;
    const rg=g.createRadialGradient(x,y-18-b,1,x,y-18-b,22);rg.addColorStop(0,'rgba(255,230,140,.7)');rg.addColorStop(1,'rgba(255,230,140,0)');g.fillStyle=rg;g.beginPath();g.arc(x,y-18-b,22,0,7);g.fill();
    ell(g,x,y,8,3.5,'rgba(0,0,0,.25)');g.fillStyle='#c9a04a';g.strokeStyle=OUT;g.lineWidth=1.5;g.beginPath();g.moveTo(x-8,y-12-b);g.quadraticCurveTo(x-10,y-26-b,x,y-27-b);g.quadraticCurveTo(x+10,y-26-b,x+8,y-12-b);g.closePath();g.fill();g.stroke();ell(g,x,y-27-b,4,2,'#8a6a2a');
    for(let k=0;k<3;k++){const a=time*2+k*2.1+l.seed;ell(g,x+Math.cos(a)*14,y-20-b+Math.sin(a)*8,1.6,1.6,'#fff7c0')}g.globalAlpha=1}
  // floaters
  g.textAlign='center';for(const f of floats){const[x,y]=iso(f.x,f.y,f.z);const a=clamp(1.4-f.t,0,1);g.globalAlpha=a;g.font='bold 12px system-ui';g.lineWidth=3;g.strokeStyle='rgba(0,0,0,.7)';const yy=y-f.t*26;g.strokeText(f.text,x,yy);g.fillStyle=f.col;g.fillText(f.text,x,yy)}g.globalAlpha=1;
  // goal pointer: a bouncing arrow over the target, or an arrow at the screen edge when it's off-screen
  let edge=null;{const o=GOAL.o;const working=o&&task&&task.arrived&&(task.obj===o||task.foe===o);
    if(o&&!working&&(!o.F||o.alive||true)){const isF=!!o.F,z=isF?o.z:o.type==='spot'?-.35:o.type==='circle'?0:(T(o.i,o.j)?.h||0);const[wx,wy]=iso(o.x,o.y,z);
      const lift=isF?(o.F.boss?120:48):o.type==='circle'?20:o.type==='spot'?14:(o.kind.endsWith('tree')||o.kind==='mossoak'||o.kind==='glowcap'||o.kind==='elderroot')?64:o.type==='station'?52:o.type==='sign'?44:30;
      const sx=wx*Z+ox,sy=(wy-lift)*Z+oy,m=44;
      const bot=curTip?340:150;if(sx>m&&sx<W-m&&sy>130&&sy<H-bot){const b=Math.abs(Math.sin(time*4))*8;g.save();g.strokeStyle='rgba(242,193,78,.85)';g.lineWidth=2.5;g.beginPath();g.ellipse(wx,wy,22+Math.sin(time*4)*2,11+Math.sin(time*4),0,0,7);g.stroke();
        g.translate(wx,wy-lift-b);g.fillStyle='#f2c14e';g.strokeStyle='#2a1d00';g.lineWidth=2;g.beginPath();g.moveTo(-9,-14);g.lineTo(9,-14);g.lineTo(0,0);g.closePath();g.fill();g.stroke();g.fillRect(-3.5,-24,7,11);g.strokeRect(-3.5,-24,7,11);g.restore()}
      else edge=[sx,sy]}}
  // vignette & hurt flash
  g.setTransform(1,0,0,1,0,0);
  if(edge){const cx=W/2,cy=H/2,dx=edge[0]-cx,dy=edge[1]-cy,a=Math.atan2(dy,dx);const hw=W/2-36,hh=H/2-140;const k=Math.min(hw/Math.abs(dx||1e-6),hh/Math.abs(dy||1e-6));const ex=cx+dx*k;let ey=cy+dy*k+(dy>0?-20:10);if(curTip&&dy>0)ey=Math.min(ey,H-360);
    g.save();g.scale(DPR,DPR);g.translate(ex,ey);const pu=1+Math.sin(time*5)*.08;g.scale(pu,pu);g.fillStyle='rgba(20,32,26,.85)';g.strokeStyle='#f2c14e';g.lineWidth=2;g.beginPath();g.arc(0,0,17,0,7);g.fill();g.stroke();
    g.rotate(a);g.fillStyle='#f2c14e';g.beginPath();g.moveTo(11,0);g.lineTo(-5,-8);g.lineTo(-1,0);g.lineTo(-5,8);g.closePath();g.fill();g.restore()}
  if(hurtFlash>0){g.fillStyle=`rgba(255,40,20,${hurtFlash*.6})`;g.fillRect(0,0,cv.width,cv.height)}
}
let WATER=[];
function tickFX(dt){for(const p of parts){p.t+=dt;p.x+=p.vx*dt*.6;p.y+=p.vy*dt*.6;p.z+=p.vz*dt;p.vz-=p.float?0:9*dt;if(p.z<0)p.z=0}parts=parts.filter(p=>p.t<p.life);
  for(const f of floats)f.t+=dt;floats=floats.filter(f=>f.t<1.4);if(floats.length>30)floats.splice(0,floats.length-30);
  for(const o of OBJ)if(o.shake>0)o.shake=Math.max(0,o.shake-dt);shake=Math.max(0,shake-dt);hurtFlash=Math.max(0,hurtFlash-dt);
  if(!S.set.lite)for(const c of comps)if(Math.random()<dt*1.5)parts.push({x:c.x+rnd(-.2,.2),y:c.y+rnd(-.2,.2),z:c.z+rnd(.6,1.4),vx:0,vy:0,vz:rnd(.5,1.2),life:rnd(.6,1.2),t:0,col:'#cdf2ff',r:rnd(1.2,2.2),float:1});
  // companions follow the trail
  comps.forEach((c,k)=>{const tr=P.trail;let tx,ty;
    if(task&&task.arrived){const a=(k===0?-1:1)*(1.9+k*.3),ang=Math.atan2(P.y-14.5,P.x-14.5)+a;tx=P.x+Math.cos(ang)*.9;ty=P.y+Math.sin(ang)*.9;if(!walk(Math.floor(tx),Math.floor(ty))){tx=c.x;ty=c.y}}
    else{const idx=tr.length-4-k*3;if(idx>=0){[tx,ty]=tr[idx]}else{tx=P.x+(k?.7:-.7);ty=P.y+.6}}
    const dx=tx-c.x,dy=ty-c.y,d=Math.hypot(dx,dy);c.moving=d>.15;if(d>.05){const sp=Math.min(d,(d>3?7:3.6)*dt);c.x+=dx/d*sp;c.y+=dy/d*sp;if(Math.abs(dx-dy)>.03)c.dir=dx-dy>0?1:-1}
    else{const sx=(P.x-P.y)-(c.x-c.y);if(task&&task.arrived)c.dir=sx>0?1:-1}
    const t=T(Math.floor(c.x),Math.floor(c.y));c.z+=((t?t.h:0)-c.z)*Math.min(1,dt*10);if(c.jump>0)c.jump=Math.max(0,c.jump-dt)})}
function syncComps(){comps=S.party.map((g,k)=>comps.find(c=>c.g===g)||{g,x:P.x+(k?.6:-.6),y:P.y+.6,z:P.z,dir:1,moving:false,seed:Math.random()*9,jump:0});dirtyUI=true;actKey=''}
