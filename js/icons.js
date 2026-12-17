// Gruglin Summongineering: our drawn icons (PLAN_polish.md G4a, notes/ui.md "Drawn icons").
// One function per icon in the mockup C language: a chunky dark ink outline (Andy's pick B, 2.4), warm fills, light from
// the top left and shade at the bottom right, on a round wooden token (Andy's pick B). Every item has its own silhouette,
// so no two read alike by colour alone: the metal tiers carry a stamped badge (copper a round one, iron a square one,
// moonsilver a crescent, burrowglass a diamond, chitin a point, wisp a four-point star).
// The canvas calls drawIcon(g,id,x,y,s) directly. HTML writes icoHTML(id,s) (an <i class="ico" data-i data-s>, with the
// emoji inside as the fallback); a MutationObserver fills each one with a cached dataURL drawn at devicePixelRatio, so
// a sheet that opens never redraws what it has drawn before. Icons exist only for what the code already shows: the
// table is a lookup, never a visible catalogue. ITEMS[].i and SKILLS[].i stay as the text form (changelog, floaters).
// Classic script; all js/ files share one top-level scope (notes/code.md).
'use strict';
const ICO_INK='#24160c',ICO_LW=2.6; // the outline, in the 32-unit box inside the token (2.4 on the finished icon)
/* ---- drawing helpers (a 32-unit box centred on 0,0) ---- */
function icoMat(g,path,c,l,b){g.save();path();g.fillStyle=c;g.fill();g.clip();const[x0,y0,x1,y1]=b||[-16,-16,16,16];
  const gr=g.createLinearGradient(x0,y0,x1,y1);gr.addColorStop(0,'rgba(255,250,230,.42)');gr.addColorStop(.45,'rgba(255,255,255,0)');gr.addColorStop(1,'rgba(0,0,0,.32)');
  g.fillStyle=gr;g.fillRect(x0-4,y0-4,x1-x0+8,y1-y0+8);g.restore();path();g.lineJoin='round';g.lineCap='round';g.strokeStyle=ICO_INK;g.lineWidth=l;g.stroke()}
const iP=(g,pts)=>()=>{g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath()};
const iC=(g,x,y,r)=>()=>{g.beginPath();g.arc(x,y,r,0,Math.PI*2)};
const iE=(g,x,y,rx,ry,a)=>()=>{g.beginPath();g.ellipse(x,y,rx,ry,a||0,0,Math.PI*2)};
const iR=(g,x,y,w,h,r)=>()=>{g.beginPath();g.roundRect(x,y,w,h,r)};
function iLn(g,col,w,pts){g.strokeStyle=col;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.stroke()}
function iDot(g,x,y,r,c){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()}
// a tube: an open path stroked thick in ink, then in colour, then a thin light line on its upper left
function iTube(g,l,col,w,path){g.lineCap='round';g.lineJoin='round';path();g.strokeStyle=ICO_INK;g.lineWidth=w+l*2;g.stroke();path();g.strokeStyle=col;g.lineWidth=w;g.stroke();
  g.save();g.translate(-w*.18,-w*.18);path();g.strokeStyle='rgba(255,250,230,.38)';g.lineWidth=Math.max(.8,w*.3);g.stroke();g.restore()}
function iRot(g,a,fn){g.save();g.rotate(a);fn();g.restore()}
function iStar(g,x,y,r,n,k){g.beginPath();for(let i=0;i<n*2;i++){const a=i/(n*2)*Math.PI*2-Math.PI/2,q=i%2?r*k:r;g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}g.closePath()}
function iGear(g,x,y,r,n){g.beginPath();for(let i=0;i<n*4;i++){const a=(i-.5)/(n*4)*Math.PI*2,q=(i>>1)%2?r*.74:r;g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}g.closePath()}
function iCrescent(g,x,y,r){g.beginPath();g.arc(x,y,r,Math.PI*.25,Math.PI*1.75);g.arc(x+r*.5,y-r*.05,r*.78,Math.PI*1.62,Math.PI*.38,true);g.closePath()}
function iHalo(g,x,y,r,c){const h=g.createRadialGradient(x,y,1,x,y,r);h.addColorStop(0,c);h.addColorStop(1,'rgba(190,255,220,0)');g.fillStyle=h;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()}
function iSpores(g,l,pts,c){for(const[x,y,r]of pts)icoMat(g,iC(g,x,y,r),c,l*.5,[x-r,y-r,x+r,y+r])}
function iSteam(g,xs,y0){for(const x of xs)iLn(g,'rgba(235,235,240,.9)',1.8,[[x,y0],[x-1.6,y0-2.4],[x+.4,y0-4.6],[x-1,y0-7]])}
/* ---- the material badge: a stamped shape at the bottom right that tells tiers apart by shape ---- */
const ICO_MET={copper:'#d6844a',iron:'#9aa6b4',moon:'#c9d3f0',glass:'#62cfc6',chitin:'#c65a3a',wisp:'#a8d4f0',steel:'#cfd6dc',heart:'#5a4430'};
function iBadge(g,l,k){const x=10,y=10,c=ICO_MET[k],b=[x-6,y-6,x+6,y+6];
  if(k==='copper')icoMat(g,iC(g,x,y,5.2),c,l*.75,b);
  else if(k==='iron')icoMat(g,iR(g,x-5.2,y-5.2,10.4,10.4,1),c,l*.75,b);
  else if(k==='moon')icoMat(g,()=>iCrescent(g,x,y,6),c,l*.75,b);
  else if(k==='glass')icoMat(g,iP(g,[[x,y-6.5],[x+5.5,y],[x,y+6.5],[x-5.5,y]]),c,l*.75,b);
  else if(k==='chitin')icoMat(g,iP(g,[[x-6,y+4.5],[x,y-6.5],[x+6,y+4.5]]),c,l*.75,b);
  else if(k==='wisp')icoMat(g,()=>iStar(g,x,y,6.5,4,.38),c,l*.75,b)}
/* ---- shared shapes ---- */
function iLog(g,l,body,end,ring,big){const h=big?8:6.5;icoMat(g,iR(g,-14,-h,24,h*2,5),body,l);iLn(g,'rgba(40,20,5,.45)',1,[[-10,-1.5],[4,-1.5]]);iLn(g,'rgba(40,20,5,.45)',1,[[-7,2.5],[6,2.5]]);
  icoMat(g,iE(g,10,0,5.5,h+.5),end,l,[5,-h,16,h]);g.strokeStyle=ring;g.lineWidth=1.1;g.beginPath();g.ellipse(10,0,3,h*.58,0,0,Math.PI*2);g.stroke();iDot(g,10,0,1.1,ring)}
function iMoss(g,l,pts){for(const[x,y,r]of pts){icoMat(g,()=>{g.beginPath();g.arc(x,y,r,Math.PI,0);g.closePath()},'#6fae45',l*.6,[x-r,y-r,x+r,y])}}
function iPlank(g,l,col,notch){iRot(g,-.38,()=>{icoMat(g,notch?iP(g,[[-15,-4.5],[15,-4.5],[11.5,0],[15,4.5],[-15,4.5],[-11.5,0]]):iR(g,-15,-4.5,30,9,1.5),col,l);
  iLn(g,'rgba(40,20,5,.4)',.9,[[-10,-1.5],[9,-1.5]]);iLn(g,'rgba(40,20,5,.4)',.9,[[-6,1.8],[11,1.8]]);iDot(g,notch?-8.5:-11.5,0,1,ICO_INK);iDot(g,notch?8.5:11.5,0,1,ICO_INK)})}
function iIngot(g,l,dy,col,top,w){const k=w||1;icoMat(g,iP(g,[[-7*k,-5+dy],[7*k,-5+dy],[10*k,dy],[-10*k,dy]]),top,l*.85,[-10,-5+dy,10,dy]);icoMat(g,iP(g,[[-10*k,dy],[10*k,dy],[13*k,6+dy],[-13*k,6+dy]]),col,l,[-13,dy,13,6+dy])}
function iFish(g,l,col,fat){const f=fat||1;icoMat(g,()=>{g.beginPath();g.moveTo(-12,0);g.quadraticCurveTo(-2,-10*f,8,-2);g.lineTo(14,-8);g.lineTo(13,0);g.lineTo(14,8);g.lineTo(8,2);g.quadraticCurveTo(-2,10*f,-12,0);g.closePath()},col,l);
  iLn(g,'rgba(36,22,12,.5)',1,[[2,-5*f],[3.5,0],[2,5*f]]);iDot(g,-6.5,-1.8,1.8,ICO_INK);iDot(g,-7,-2.4,.6,'#fff')}
function iHatchet(g,l,metal){iRot(g,.5,()=>{icoMat(g,iR(g,-2,-14,4,28,2),'#9a6a3a',l,[-2,-14,2,14]);icoMat(g,()=>{g.beginPath();g.moveTo(1,-12);g.quadraticCurveTo(13,-14,13,-2);g.quadraticCurveTo(8,-5,1,-3);g.closePath()},ICO_MET[metal],l,[1,-14,13,-2])})}
function iPick(g,l,metal){iRot(g,-.785,()=>{icoMat(g,iR(g,-2,-9,4,24,2),'#9a6a3a',l,[-2,-9,2,15]);icoMat(g,()=>{g.beginPath();g.moveTo(-14,-7);g.quadraticCurveTo(0,-17,14,-7);g.lineTo(13,-4.5);g.quadraticCurveTo(0,-11,-13,-4.5);g.closePath()},ICO_MET[metal],l,[-14,-14,14,-4])})}
function iRod(g,l,metal){iTube(g,l,'#9a6a3a',2.2,()=>{g.beginPath();g.moveTo(-13,13);g.lineTo(10,-13)});icoMat(g,iC(g,-7,6,3.4),ICO_MET[metal],l*.7,[-10,3,-4,9]);
  iLn(g,ICO_INK,1.1,[[10,-13],[13,-5],[13,1]]);g.beginPath();g.arc(11,1,2,0,Math.PI);g.stroke()}
function iGlove(g,l,col){for(const[x,y,h]of[[-7.5,-10,12],[-3.6,-13,14],[.3,-13,14],[4.2,-10.5,12]])icoMat(g,iR(g,x,y,3.6,h,1.8),col,l*.8,[x,y,x+4,y+h]);
  icoMat(g,iE(g,-9.5,2,3,6,-.6),col,l*.8);icoMat(g,iR(g,-8,-3,16,13,4),col,l);icoMat(g,iR(g,-8.5,9,17,4.5,1.5),'#7a5028',l*.8,[-8,9,8,13])}
function iSword(g,l,blade){icoMat(g,iP(g,[[-2.6,-15],[0,-17],[2.6,-15],[2.6,4],[-2.6,4]]),blade,l,[-3,-16,3,4]);icoMat(g,iR(g,-7.5,3.5,15,3.6,1.8),'#8a5e34',l*.8);icoMat(g,iR(g,-1.8,7,3.6,8,1.8),'#6a4422',l*.8)}
function iHeart(g,l,c,dy){const y=dy||0;icoMat(g,()=>{g.beginPath();g.moveTo(0,12+y);g.bezierCurveTo(-16,0+y,-12,-14+y,0,-6+y);g.bezierCurveTo(12,-14+y,16,0+y,0,12+y);g.closePath()},c,l)}
function iFlame(g,l,c,inner){icoMat(g,()=>{g.beginPath();g.moveTo(0,-14);g.bezierCurveTo(7,-6,12,0,9,7);g.quadraticCurveTo(6,13,0,13);g.quadraticCurveTo(-6,13,-9,7);g.bezierCurveTo(-11,1,-6,-2,-5,-7);g.quadraticCurveTo(-2,-4,-1,-6);g.quadraticCurveTo(1,-10,0,-14);g.closePath()},c,l);
  icoMat(g,()=>{g.beginPath();g.moveTo(0,-2);g.bezierCurveTo(4,2,6,6,4,9);g.quadraticCurveTo(0,12,-4,9);g.bezierCurveTo(-5,5,-2,3,0,-2);g.closePath()},inner,l*.5,[-5,-2,6,12])}
/* ---- the icons ---- */
const ICON={
  /* the bottom bar */
  bag(g,l){icoMat(g,()=>{g.beginPath();g.moveTo(-7,-7);g.quadraticCurveTo(-15,2,-12,10);g.quadraticCurveTo(0,15,12,10);g.quadraticCurveTo(15,2,7,-7);g.closePath()},'#a87444',l);
    icoMat(g,iP(g,[[-8,-8],[-4,-13],[0,-9],[4,-13],[8,-8]]),'#c89660',l*.8,[-8,-13,8,-8]);iLn(g,'#5a3a1a',2,[[-8,-6],[8,-6]]);icoMat(g,iC(g,0,2,3.2),'#f2c14e',l*.5,[-3,-1,3,5])},
  gruglins(g,l){g.globalAlpha=.97;icoMat(g,()=>{g.beginPath();g.moveTo(-10,10);g.quadraticCurveTo(-13,-12,0,-13);g.quadraticCurveTo(13,-12,10,10);g.quadraticCurveTo(6,6,3,11);g.quadraticCurveTo(0,7,-3,11);g.quadraticCurveTo(-6,6,-10,10);g.closePath()},'#cbb5f5',l);
    g.globalAlpha=1;for(const x of[-4,4]){g.fillStyle=ICO_INK;g.beginPath();g.ellipse(x,-3,2,2.8,0,0,Math.PI*2);g.fill();iDot(g,x+.6,-4,.7,'#fff')}iLn(g,ICO_INK,1.2,[[-2,3],[0,4.5],[2,3]])},
  hunt(g,l){iRot(g,-.7,()=>iSword(g,l,'#cfd6dc'))},
  map(g,l){icoMat(g,iP(g,[[-13,-9],[-4,-12],[4,-9],[13,-12],[13,9],[4,12],[-4,9],[-13,12]]),'#e8d6a8',l);iLn(g,'rgba(36,22,12,.25)',1,[[-4,-12],[-4,9]]);iLn(g,'rgba(36,22,12,.25)',1,[[4,-9],[4,12]]);
    g.setLineDash([2,2]);iLn(g,'#8a5e34',1.4,[[-9,6],[-5,1],[0,-2],[6,-4]]);g.setLineDash([]);iLn(g,ICO_INK,1.8,[[5,-7],[9,-2]]);iLn(g,ICO_INK,1.8,[[9,-7],[5,-2]])},
  play(g,l){icoMat(g,iR(g,-13,-13,26,26,5),'#8a5e34',l);const s=l*.55;
    icoMat(g,iC(g,-6,-6,4.2),'#c58a4c',s,[-10,-10,-2,-2]);icoMat(g,iP(g,[[6,-11],[11,-6],[6,-1],[1,-6]]),'#a9b2bc',s,[1,-11,11,-1]);
    icoMat(g,iR(g,-10,2,8,8,1.5),'#5cc0f0',s,[-10,2,-2,10]);icoMat(g,iP(g,[[6,1.5],[10.5,10],[1.5,10]]),'#86dc5e',s,[1,1,11,10])},
  /* skills */
  summon(g,l){icoMat(g,iP(g,[[-7,7],[7,7],[11,13],[-11,13]]),'#8a5e34',l,[-11,7,11,13]);icoMat(g,iC(g,0,-3,10),'#9a6ad8',l);iDot(g,-3.5,-7,2.6,'rgba(255,255,255,.7)');
    g.strokeStyle='rgba(240,220,255,.7)';g.lineWidth=1.2;g.beginPath();g.arc(0,-3,5.5,.4,2.4);g.stroke()},
  attack(g,l){iRot(g,-.75,()=>iSword(g,l,'#cfd6dc'));iRot(g,.75,()=>iSword(g,l,'#cfd6dc'))},
  strength(g,l){icoMat(g,iR(g,-6,7,12,7,2),'#7a5028',l*.85,[-6,7,6,14]);icoMat(g,iR(g,-11,-9,20,17,6),'#e0a878',l);for(const x of[-5.5,-.5,4.5])iLn(g,'rgba(36,22,12,.55)',1.2,[[x,-9],[x,-3]]);
    icoMat(g,iR(g,-13,-3,12,6,3),'#e8b488',l*.85,[-13,-3,-1,3])},
  defense(g,l){icoMat(g,()=>{g.beginPath();g.moveTo(-11,-12);g.lineTo(11,-12);g.lineTo(11,0);g.quadraticCurveTo(11,10,0,14);g.quadraticCurveTo(-11,10,-11,0);g.closePath()},'#8f9aa8',l);
    iLn(g,'#5c3a1c',3,[[0,-11],[0,12]]);iLn(g,'#5c3a1c',3,[[-10,-2],[10,-2]])},
  vitality(g,l){iHeart(g,l,'#e8604a');iDot(g,-5,-5,2,'rgba(255,255,255,.55)')},
  woodcut(g,l){iHatchet(g,l,'steel')},
  mining(g,l){iPick(g,l,'steel')},
  fishing(g,l){iLn(g,ICO_INK,1.2,[[3,-16],[3,-13]]);iTube(g,l,'#cfd6dc',2.6,()=>{g.beginPath();g.moveTo(3,-11);g.lineTo(3,4);g.quadraticCurveTo(3,12,-3,12);g.quadraticCurveTo(-9,12,-9,5);g.lineTo(-6,8)});
    g.strokeStyle=ICO_INK;g.lineWidth=l*.8;g.beginPath();g.arc(3,-12.5,2.2,0,Math.PI*2);g.stroke();icoMat(g,iE(g,8,2,3.5,5,.3),'#d86a5a',l*.7,[5,-3,11,7])},
  forage(g,l){iTube(g,l,'#5a8a3a',1.8,()=>{g.beginPath();g.moveTo(-2,14);g.quadraticCurveTo(-1,2,3,-8)});icoMat(g,iE(g,-6,-2,6,3,-.6),'#6fae45',l*.8);icoMat(g,iE(g,7,-6,6,3,.5),'#6fae45',l*.8);
    for(const[x,y]of[[-7,7],[-3,10],[-8,11.5]])icoMat(g,iC(g,x,y,2.6),'#c04a6a',l*.55,[x-3,y-3,x+3,y+3])},
  smelt(g,l){iFlame(g,l,'#f08a3a','#ffe08a')},
  carpentry(g,l){iRot(g,-.35,()=>{icoMat(g,()=>{g.beginPath();g.moveTo(-15,-4);g.lineTo(6,-4);g.lineTo(6,4);for(let x=6;x>-15;x-=3){g.lineTo(x-1.5,7);g.lineTo(x-3,4)}g.closePath()},'#cfd6dc',l,[-15,-4,6,7]);
    icoMat(g,()=>{g.beginPath();g.roundRect(5,-7,10,13,4);g.moveTo(12,-2);g.arc(10,-1,2.2,0,Math.PI*2,true)},'#9a6a3a',l,[5,-7,15,6])})},
  cooking(g,l){iSteam(g,[-4,1,6],-9);icoMat(g,iE(g,-13,1,3,2.2),'#4a4a52',l*.7);icoMat(g,iE(g,13,1,3,2.2),'#4a4a52',l*.7);
    icoMat(g,()=>{g.beginPath();g.moveTo(-12,-3);g.lineTo(12,-3);g.quadraticCurveTo(13,13,0,13);g.quadraticCurveTo(-13,13,-12,-3);g.closePath()},'#5a5a64',l);icoMat(g,iR(g,-13,-5,26,4,2),'#7a7a84',l*.8)},
  tinker(g,l){iRot(g,-.785,()=>icoMat(g,()=>{g.beginPath();g.moveTo(-2.5,13);g.lineTo(-2.5,-4);g.lineTo(-6.5,-7);g.lineTo(-6.5,-12);g.lineTo(-3.5,-15.5);g.lineTo(-2,-10.5);g.lineTo(2,-10.5);g.lineTo(3.5,-15.5);g.lineTo(6.5,-12);g.lineTo(6.5,-7);g.lineTo(2.5,-4);g.lineTo(2.5,13);g.arc(0,13,2.5,0,Math.PI);g.closePath()},'#cfd6dc',l))},
  /* wood */
  twiglog(g,l){iTube(g,l,'#9a6a3a',2,()=>{g.beginPath();g.moveTo(-5,-5);g.lineTo(-8,-12)});icoMat(g,iE(g,-4.5,-12.5,3.6,2,-.5),'#6fae45',l*.6);iLog(g,l,'#9a6a3a','#e2b77c','#a2723e')},
  mosslog(g,l){iLog(g,l,'#7a6040','#d9b47c','#9a7040');iMoss(g,l,[[-9,-6,4.2],[-2,-6.5,3.2],[4,-6,3.4]])},
  glowlog(g,l){iHalo(g,10,0,14,'rgba(190,255,220,.9)');iLog(g,l,'#3f7f78','#bff5dc','#3a9a8a');iDot(g,10,0,2.2,'#eaffd8');iSpores(g,l,[[-8,-11,2],[-1,-13,1.6],[5,-11,1.8]],'#c8ffd8')},
  elderlog(g,l){for(const x of[-10,-3,4])icoMat(g,iP(g,[[x-3,6],[x+3,6],[x-1,14]]),'#4a2e4a',l*.7,[x-3,6,x+3,14]);iLog(g,l,'#5a3a5a','#c79ac0','#7a4a72',true)},
  heartwood(g,l){icoMat(g,iP(g,[[-11,13],[-11,-4],[-8,-10],[-4,-5],[0,-12],[4,-6],[8,-10],[11,-3],[11,13]]),'#5a4430',l);icoMat(g,iE(g,0,3,4,6.5),'#2a1c10',l*.6);
    iLn(g,'rgba(20,10,4,.6)',1,[[-7,-2],[-6,10]]);iLn(g,'rgba(20,10,4,.6)',1,[[7,-2],[6,10]]);iDot(g,-1.5,0,1.1,'#7a9a4a')},
  twigplank(g,l){iPlank(g,l,'#c09060')},
  mossplank(g,l){iPlank(g,l,'#7f9a5a');iRot(g,-.38,()=>iMoss(g,l,[[-9,-4.5,3.6],[-2,-4.5,2.8],[5,-4.5,3]]))},
  glowplank(g,l){iHalo(g,0,0,15,'rgba(190,255,220,.75)');iPlank(g,l,'#3a9a95');iSpores(g,l,[[-9,-9,1.8],[5,-12,1.6]],'#c8ffd8')},
  elderplank(g,l){iPlank(g,l,'#7a5a7a',true);iRot(g,-.38,()=>{g.strokeStyle='rgba(36,22,12,.6)';g.lineWidth=1;g.beginPath();g.ellipse(2,0,2.2,1.4,0,0,Math.PI*2);g.stroke()})},
  /* stone and metal */
  copper(g,l){icoMat(g,iP(g,[[-13,6],[-11,-5],[-3,-11],[8,-9],[13,-1],[11,8],[0,11]]),'#8b8576',l);for(const[x,y]of[[-4,-3],[5,2],[-6,5]])icoMat(g,iC(g,x,y,2.6),'#e08a4a',l*.5,[x-3,y-3,x+3,y+3])},
  iron(g,l){icoMat(g,iP(g,[[-13,9],[-12,-4],[-6,-10],[6,-11],[12,-5],[13,7],[4,11]]),'#6f747c',l);for(const[x,y]of[[-5,-4],[5,-3],[0,5]])icoMat(g,iR(g,x-2.4,y-2.4,4.8,4.8,.6),'#c0ccdc',l*.5,[x-3,y-3,x+3,y+3])},
  glimmer(g,l){icoMat(g,iP(g,[[-12,13],[-13,1],[-9,-7],[-5,1],[-5,13]]),'#7a50b8',l);icoMat(g,iP(g,[[5,13],[5,2],[9,-5],[13,2],[12,13]]),'#7a50b8',l);
    icoMat(g,iP(g,[[-5,13],[-6,-4],[0,-15],[6,-4],[5,13]]),'#a47ae8',l);iLn(g,'rgba(255,255,255,.5)',1,[[0,-13],[0,11]])},
  moonstone(g,l){icoMat(g,iE(g,0,1,13,11),'#a9b4d6',l);icoMat(g,()=>iCrescent(g,-1,1,6),'#f3f6ff',l*.5,[-7,-5,5,7]);iDot(g,7,-5,1.2,'#fff')},
  burrowglass(g,l){icoMat(g,iP(g,[[-5,-15],[5,-15],[9,-7],[9,8],[0,15],[-9,8],[-9,-7]]),'#5fc9c2',l);iLn(g,'rgba(255,255,255,.55)',1,[[-5,-15],[-3,8],[0,15]]);iLn(g,'rgba(20,60,60,.5)',1,[[5,-15],[3,8],[0,15]]);iLn(g,'rgba(20,60,60,.4)',1,[[-9,-7],[9,-7]])},
  copperbar(g,l){iIngot(g,l,2,'#c27a40','#e8a46a');icoMat(g,iC(g,0,5,2),'#8a4a1a',l*.4,[-2,3,2,7])},
  ironbar(g,l){iIngot(g,l,7,'#7d8796','#aab4c2');iIngot(g,l,-4,'#7d8796','#aab4c2',.85);icoMat(g,iR(g,-2,-2,4,4,.5),'#4a5260',l*.4,[-2,-2,2,2])},
  moonbar(g,l){iIngot(g,l,3,'#8a9ac8','#c4d0f0');icoMat(g,()=>iCrescent(g,0,6,2.6),'#eef2ff',l*.4,[-3,3,3,9]);icoMat(g,()=>iStar(g,9,-9,5.5,4,.38),'#f3f6ff',l*.6,[4,-14,14,-4])},
  /* fish and food */
  mudfish(g,l){iLn(g,ICO_INK,1.3,[[-11,1],[-15,5]]);iLn(g,ICO_INK,1.3,[[-11,0],[-15,-3]]);iFish(g,l,'#8a7a58',1.25)},
  pondeel(g,l){iTube(g,l,'#4f8a80',5.5,()=>{g.beginPath();g.moveTo(-13,9);g.bezierCurveTo(-4,16,-4,-8,4,-6);g.quadraticCurveTo(9,-5,12,-11)});iDot(g,11.4,-10.6,1.2,ICO_INK);
    icoMat(g,iP(g,[[-2,0],[1,-5],[2,1]]),'#3a6a60',l*.5,[-2,-5,2,1])},
  gloomtrout(g,l){iRot(g,-.4,()=>{icoMat(g,iP(g,[[-4,-5],[1,-11],[4,-5]]),'#3a4a60',l*.7,[-4,-11,4,-5]);icoMat(g,()=>{g.beginPath();g.moveTo(-14,0);g.quadraticCurveTo(-3,-8,9,-1);g.lineTo(15,-7);g.lineTo(13,0);g.lineTo(15,7);g.lineTo(9,1);g.quadraticCurveTo(-3,8,-14,0);g.closePath()},'#4a5f78',l);
    for(const[x,y]of[[-1,-2],[3,1],[6,-1.5]])iDot(g,x,y,.9,'#d0dcf0');iDot(g,-9,-1,1.6,ICO_INK)})},
  roastfish(g,l){iTube(g,l,'#c8a070',1.8,()=>{g.beginPath();g.moveTo(-14,13);g.lineTo(14,-13)});iRot(g,-.75,()=>{g.scale(.8,.8);iFish(g,l*1.2,'#b8743a');for(const x of[-3,1,5])iLn(g,'rgba(36,22,12,.6)',1.3,[[x,-4],[x-2,4]])})},
  grubhash(g,l){iSteam(g,[-8,-3,2],-8);icoMat(g,iR(g,7,-1,10,4.4,2.2),'#4a3a30',l*.8,[7,-1,17,3]);icoMat(g,iE(g,-3,3,12.5,8.5),'#3e3834',l);
    icoMat(g,iE(g,-3,1.6,9.8,6),'#a8642e',l*.55,[-13,-5,7,8]);for(const[x,y,c]of[[-9,0,'#e8a050'],[-4.5,-2.5,'#d07a3a'],[0,0,'#e8a050'],[-6,3.2,'#d07a3a'],[1.6,-3.4,'#f0dcb0'],[-1.5,3.4,'#f0dcb0']])icoMat(g,iR(g,x-1.9,y-1.9,3.8,3.8,.9),c,l*.42,[x-2,y-2,x+2,y+2]);
    for(const[x,y]of[[-11,-1.5],[3,2.2]])icoMat(g,iE(g,x,y,1.6,2.8,.5),'#6fae45',l*.4)},
  grilledeel(g,l){iTube(g,l,'#9a5a32',5,()=>{g.beginPath();for(let i=0;i<=40;i++){const t=i/40,a=t*Math.PI*2.6,r=11-t*7;g.lineTo(Math.cos(a)*r,1+Math.sin(a)*r)}});
    for(const[x,y]of[[9,-4],[-6,-8],[-10,5]])iLn(g,'rgba(36,22,12,.7)',1.2,[[x-1,y-1.4],[x+1,y+1.4]])},
  smokedtrout(g,l){iSteam(g,[-3,3,9],-7);icoMat(g,()=>{g.beginPath();g.moveTo(-14,7);g.quadraticCurveTo(-2,-8,14,-1);g.quadraticCurveTo(3,13,-14,7);g.closePath()},'#d88a4a',l);for(const x of[-6,-1,4,9])iLn(g,'rgba(255,240,220,.75)',1.1,[[x,-1+Math.abs(x)*.05],[x-2,6]])},
  rootstew(g,l){iSteam(g,[-5,1,7],-5);icoMat(g,()=>{g.beginPath();g.moveTo(-14,-1);g.lineTo(14,-1);g.quadraticCurveTo(13,13,0,13);g.quadraticCurveTo(-13,13,-14,-1);g.closePath()},'#8a5e34',l);
    icoMat(g,iE(g,0,-1,13,3.4),'#c0702a',l*.7,[-13,-4,13,2]);for(const[x,c]of[[-5,'#e8a050'],[2,'#86b84a'],[7,'#e8a050']])iDot(g,x,-1.4,1.6,c)},
  /* foraged and dropped */
  grubroot(g,l){for(const[x,a]of[[-4,-.5],[0,0],[4,.5]])icoMat(g,iE(g,x,-10,2.4,5,a),'#6fae45',l*.6);icoMat(g,()=>{g.beginPath();g.moveTo(-7,-6);g.quadraticCurveTo(-8,4,0,14);g.quadraticCurveTo(8,4,7,-6);g.closePath()},'#c8743a',l);
    for(const y of[-1,4])iLn(g,'rgba(60,24,6,.55)',1,[[-4,y],[-1,y+1]])},
  spinefern(g,l){for(let i=0;i<5;i++){const y=9-i*5,w=7-i*.9;icoMat(g,iP(g,[[0,y],[-w-3,y-4],[-1,y-3]]),'#4f9a55',l*.55,[-w,y-4,0,y]);icoMat(g,iP(g,[[0,y],[w+3,y-4],[1,y-3]]),'#4f9a55',l*.55,[0,y-4,w,y])}
    iTube(g,l*.6,'#3a7a3f',1.6,()=>{g.beginPath();g.moveTo(0,14);g.quadraticCurveTo(1,0,-1,-14)})},
  sporecap(g,l){icoMat(g,iR(g,-4,0,8,13,3),'#e8dcc0',l);icoMat(g,()=>{g.beginPath();g.moveTo(-14,2);g.quadraticCurveTo(-13,-13,0,-13);g.quadraticCurveTo(13,-13,14,2);g.closePath()},'#b44f7c',l);
    for(const[x,y,r]of[[-6,-5,2.2],[3,-8,1.8],[7,-3,1.6]])iDot(g,x,y,r,'#f6e8f0')},
  wispbloom(g,l){iTube(g,l*.7,'#4a8a4a',1.6,()=>{g.beginPath();g.moveTo(0,2);g.lineTo(0,14)});icoMat(g,iE(g,4,10,3.6,1.8,-.5),'#6fae45',l*.55);
    for(let i=0;i<5;i++){const a=i/5*Math.PI*2-Math.PI/2;icoMat(g,iE(g,Math.cos(a)*6.5,-4+Math.sin(a)*6.5,4.4,3.2,a),'#8ec0e0',l*.65)}icoMat(g,iC(g,0,-4,3),'#fff2a0',l*.5,[-3,-7,3,-1])},
  goo(g,l){icoMat(g,()=>{g.beginPath();g.moveTo(-14,10);g.quadraticCurveTo(-14,3,-6,4);g.quadraticCurveTo(-4,-6,0,-13);g.quadraticCurveTo(4,-6,6,4);g.quadraticCurveTo(14,3,14,10);g.quadraticCurveTo(0,14,-14,10);g.closePath()},'#9a8a4a',l);
    iDot(g,-1.5,-3,1.6,'rgba(255,255,230,.7)')},
  thorn(g,l){icoMat(g,()=>{g.beginPath();g.moveTo(-12,12);g.quadraticCurveTo(-8,-2,13,-14);g.quadraticCurveTo(0,2,3,12);g.closePath()},'#8a9a4a',l);for(const t of[[-6,6],[-2,2],[2,-2]])iLn(g,'rgba(36,40,12,.6)',1,[[t[0],t[1]],[t[0]+3,t[1]+3]])},
  chitin(g,l){icoMat(g,()=>{g.beginPath();g.moveTo(-15,-1);g.lineTo(-10,-10);g.quadraticCurveTo(0,-14,10,-10);g.lineTo(15,-1);g.lineTo(10,1);g.quadraticCurveTo(0,13,-10,1);g.closePath()},'#c65a3a',l);
    for(const r of[4,8])iLn(g,'rgba(60,16,6,.55)',1.1,[[-r,-8+r*.6],[0,-6+r],[r,-8+r*.6]])},
  ember(g,l){iFlame(g,l,'#a066e0','#e8c8ff');icoMat(g,()=>iStar(g,10,-10,5,4,.38),'#f0e0ff',l*.55,[5,-15,15,-5])},
  pelt(g,l){icoMat(g,iP(g,[[-6,-13],[-3,-9],[3,-9],[6,-13],[8,-7],[7,-3],[14,-4],[11,2],[8,4],[9,11],[4,12],[0,9],[-4,12],[-9,11],[-8,4],[-11,2],[-14,-4],[-7,-3],[-8,-7]]),'#7a8a5a',l);
    for(const y of[-4,1,6])iLn(g,'rgba(36,30,12,.5)',1.1,[[-3,y],[3,y]])},
  gnarlheart(g,l){for(const x of[-4,0,4])iTube(g,l*.6,'#5a4430',1.4,()=>{g.beginPath();g.moveTo(x*.4,8);g.quadraticCurveTo(x,12,x*1.8,15)});iHeart(g,l,'#3f8a4f',-1);
    iLn(g,'rgba(20,40,20,.55)',1,[[-6,-6],[-2,2],[0,7]]);iLn(g,'rgba(20,40,20,.55)',1,[[6,-5],[2,1]]);icoMat(g,iE(g,3,-11,3.4,1.8,-.6),'#6fae45',l*.55)},
  /* made things */
  grubcharm(g,l){iLn(g,ICO_INK,1.4,[[-6,-15],[0,-8],[6,-15]]);icoMat(g,iC(g,0,3,10),'#7a5ab0',l);icoMat(g,iE(g,0,3,5.5,3.4),'#f3ead2',l*.5,[-5,0,5,6]);iDot(g,0,3,2,'#2a6aa8');iDot(g,0,3,.9,ICO_INK)},
  thornsigil(g,l){iTube(g,l,'#6a4422',2.2,()=>{g.beginPath();g.moveTo(0,0);g.lineTo(0,14)});
    icoMat(g,()=>{g.beginPath();g.moveTo(-11,-13);g.lineTo(-8,-4);g.quadraticCurveTo(0,3,8,-4);g.lineTo(11,-13);g.lineTo(5,-6);g.lineTo(2,-6);g.lineTo(0,-15);g.lineTo(-2,-6);g.lineTo(-5,-6);g.closePath()},'#6a5ab8',l)},
  embercore(g,l){icoMat(g,iR(g,-4,-15,8,5,1.5),'#7a5028',l*.7,[-4,-15,4,-10]);const o=[];for(let i=0;i<8;i++){const a=(i+.5)/8*Math.PI*2;o.push([Math.cos(a)*11.5,2+Math.sin(a)*11.5])}icoMat(g,iP(g,o),'#8c3f7a',l);
    icoMat(g,()=>{g.beginPath();g.moveTo(0,-5);g.bezierCurveTo(5,0,6,5,4,8);g.quadraticCurveTo(0,11,-4,8);g.bezierCurveTo(-6,4,-2,1,0,-5);g.closePath()},'#ffb86a',l*.5,[-5,-5,6,11])},
  cogs(g,l){icoMat(g,()=>iGear(g,8,-8,6.5,6),'#c09050',l*.8,[2,-14,14,-2]);icoMat(g,()=>{iGear(g,-3,3,11,8);g.moveTo(1,3);g.arc(-3,3,4,0,Math.PI*2,true)},'#a8783a',l)},
  scrap(g,l){iRot(g,-.6,()=>{icoMat(g,iR(g,-2.4,-6,4.8,20,1),'#8a8a92',l,[-2.4,-6,2.4,14]);icoMat(g,iR(g,-6,-12,12,6,1.5),'#a0a0a8',l);for(let y=-3;y<13;y+=3)iLn(g,'rgba(30,30,36,.5)',.9,[[-2.4,y],[2.4,y+1.4]])});
    const h=[];for(let i=0;i<6;i++){const a=i/6*Math.PI*2;h.push([8+Math.cos(a)*6,6+Math.sin(a)*6])}icoMat(g,()=>{iP(g,h)();g.moveTo(10.5,6);g.arc(8,6,2.5,0,Math.PI*2,true)},'#9a9aa2',l*.85,[2,0,14,12])},
  shiny(g,l){for(const y of[9,5,1])icoMat(g,()=>{g.beginPath();g.ellipse(-3,y,9,3.4,0,0,Math.PI);g.lineTo(-12,y-2);g.ellipse(-3,y-2,9,3.4,0,Math.PI,0);g.closePath()},'#d8a838',l*.85,[-12,y-5,6,y+3]);
    icoMat(g,iE(g,-3,-1,9,3.4),'#f2c14e',l*.6);icoMat(g,iC(g,8,-7,6.5),'#f2c14e',l);iLn(g,'rgba(120,80,10,.6)',1,[[8,-10],[8,-4]])},
  wispcharm(g,l){g.strokeStyle=ICO_INK;g.lineWidth=l*.6;g.beginPath();g.arc(0,-13,2.4,0,Math.PI*2);g.stroke();
    icoMat(g,()=>{g.beginPath();g.moveTo(0,-11);g.bezierCurveTo(9,-2,11,4,8,8);g.quadraticCurveTo(0,15,-8,8);g.bezierCurveTo(-11,4,-9,-2,0,-11);g.closePath()},'#4f7ab0',l);
    g.strokeStyle='#d8ecff';g.lineWidth=1.4;g.beginPath();g.arc(0,4,4,Math.PI*.9,Math.PI*2.4);g.stroke()},
  /* gear */
  chatchet(g,l){iHatchet(g,l,'copper');iBadge(g,l,'copper')},
  ihatchet(g,l){iHatchet(g,l,'iron');iBadge(g,l,'iron')},
  moonhatchet(g,l){iHatchet(g,l,'moon');iBadge(g,l,'moon')},
  cpick(g,l){iPick(g,l,'copper');iBadge(g,l,'copper')},
  ipick(g,l){iPick(g,l,'iron');iBadge(g,l,'iron')},
  moonpick(g,l){iPick(g,l,'moon');iBadge(g,l,'moon')},
  crod(g,l){iRod(g,l,'copper');iBadge(g,l,'copper')},
  irod(g,l){iRod(g,l,'iron');iBadge(g,l,'iron')},
  moonrod(g,l){iRod(g,l,'moon');iBadge(g,l,'moon')},
  twiggloves(g,l){iGlove(g,l,'#a8845a');for(const y of[1,5])iLn(g,'rgba(60,36,12,.55)',1,[[-6,y],[6,y]])},
  chitgloves(g,l){iGlove(g,l,'#b86048');iBadge(g,l,'chitin')},
  wispgloves(g,l){iGlove(g,l,'#8ec0e0');iBadge(g,l,'wisp')},
  shiv(g,l){iRot(g,-.8,()=>{icoMat(g,iP(g,[[0,-13],[3,-5],[3,3],[-3,3],[-3,-5]]),'#d89060',l,[-3,-13,3,3]);icoMat(g,iR(g,-6,3,12,3,1.5),'#8a5e34',l*.8);icoMat(g,iR(g,-1.8,6,3.6,7,1.5),'#6a4422',l*.8)})},
  cleaver(g,l){iRot(g,-.5,()=>{icoMat(g,()=>{g.beginPath();g.roundRect(-7,-14,14,17,2);g.moveTo(5,-10);g.arc(3,-10,2,0,Math.PI*2,true)},'#9aa6b4',l,[-7,-14,7,3]);icoMat(g,iR(g,-2,3,4,11,2),'#6a4422',l*.85)})},
  glassfang(g,l){iRot(g,-.45,()=>{icoMat(g,()=>{g.beginPath();g.moveTo(-3,4);g.quadraticCurveTo(-7,-8,6,-16);g.quadraticCurveTo(1,-5,4,4);g.closePath()},'#62cfc6',l);icoMat(g,iR(g,-6,3.5,12,3,1.5),'#3a6a68',l*.8);icoMat(g,iR(g,-1.8,6.5,3.6,8,1.5),'#2a4a48',l*.8)})},
  gnarlstaff(g,l){iRot(g,-.6,()=>{icoMat(g,iR(g,-2,-4,4,19,2),'#5a4430',l,[-2,-4,2,15]);icoMat(g,iR(g,-11,-14,22,11,3),'#6a5038',l);iLn(g,'rgba(20,10,4,.55)',1.2,[[-6,-14],[-6,-3]]);iLn(g,'rgba(20,10,4,.55)',1.2,[[6,-14],[6,-3]])})},
  buckler(g,l){icoMat(g,iC(g,0,0,13.5),'#a87444',l);for(const x of[-5,0,5])iLn(g,'rgba(40,20,5,.45)',1,[[x,-12],[x,12]]);icoMat(g,iC(g,0,0,4),'#9aa6b4',l*.7,[-4,-4,4,4])},
  heartshield(g,l){icoMat(g,()=>{g.beginPath();g.moveTo(-12,-12);g.lineTo(12,-12);g.lineTo(12,-2);g.quadraticCurveTo(10,9,0,14);g.quadraticCurveTo(-10,9,-12,-2);g.closePath()},'#5a4430',l);
    icoMat(g,iE(g,0,-1,3.6,6.5,.5),'#6fae45',l*.55,[-4,-7,4,5]);iLn(g,'rgba(20,10,4,.5)',1,[[-8,-10],[-8,2]]);iLn(g,'rgba(20,10,4,.5)',1,[[8,-10],[8,2]])},
  glassward(g,l){icoMat(g,iP(g,[[0,-15],[12,-8],[11,5],[0,15],[-11,5],[-12,-8]]),'#5fc9c2',l);iLn(g,'rgba(255,255,255,.5)',1,[[0,-15],[0,15]]);iLn(g,'rgba(20,60,60,.45)',1,[[-12,-8],[0,0],[12,-8]])},
  chitvest(g,l){icoMat(g,iP(g,[[-6,-13],[-2,-6],[2,-6],[6,-13],[12,-9],[11,0],[12,13],[-12,13],[-11,0],[-12,-9]]),'#c65a3a',l);for(const y of[2,7])iLn(g,'rgba(60,16,6,.55)',1.1,[[-10,y],[-2,y+1.5]]);for(const y of[2,7])iLn(g,'rgba(60,16,6,.55)',1.1,[[10,y],[2,y+1.5]])},
  glassmail(g,l){icoMat(g,iP(g,[[-5,-13],[0,-9],[5,-13],[13,-9],[15.5,-1],[10,1],[10,13],[-10,13],[-10,1],[-15.5,-1],[-13,-9]]),'#4fb8b0',l);
    g.strokeStyle='rgba(20,60,60,.55)';g.lineWidth=1;for(const y of[-3,2,7])for(const x of[-6,-1,4]){g.beginPath();g.arc(x+2,y,2.5,0,Math.PI);g.stroke()}},
  bramblecloak(g,l){icoMat(g,iP(g,[[-6,-8],[6,-8],[13,12],[9,10],[6,14],[3,10],[0,14],[-3,10],[-6,14],[-9,10],[-13,12]]),'#5a6a4a',l);icoMat(g,iE(g,0,-9,7,6),'#6a7a5a',l);icoMat(g,iE(g,0,-8,3.6,3.4),'#1a1c12',l*.4)},
  /* tags (G4b): what a row or button is doing; each its own silhouette */
  lock(g,l){iTube(g,l,'#b9c2cc',3,()=>{g.beginPath();g.moveTo(-6.5,-2);g.lineTo(-6.5,-7);g.arc(0,-7,6.5,Math.PI,0);g.lineTo(6.5,-2)});
    icoMat(g,iR(g,-11,-3,22,17,3.5),'#e0a83c',l);g.fillStyle=ICO_INK;g.beginPath();g.arc(0,3.5,2.6,0,Math.PI*2);g.fill();g.beginPath();g.moveTo(-1.3,4);g.lineTo(1.3,4);g.lineTo(2,10);g.lineTo(-2,10);g.closePath();g.fill()},
  goal(g,l){iTube(g,l,'#8a5e34',2.4,()=>{g.beginPath();g.moveTo(-9,15);g.lineTo(-9,-14)});
    icoMat(g,iP(g,[[-8,-14],[13,-14],[7,-7.5],[13,-1],[-8,-1]]),'#e0603e',l,[-8,-14,13,-1]);iLn(g,'rgba(255,240,220,.55)',1.2,[[-5,-11],[7,-11]]);icoMat(g,iE(g,-9,15,6,2.4),'#6a4422',l*.6,[-15,13,-3,17])},
  focus(g,l){icoMat(g,()=>iStar(g,-2,1,13.5,4,.3),'#ffd84f',l,[-15,-12,11,14]);icoMat(g,()=>iStar(g,10,-10,5.5,4,.34),'#fff2b0',l*.7,[5,-15,15,-5]);iDot(g,-2,1,3,'rgba(255,255,240,.9)')},
  stop(g,l){icoMat(g,iR(g,-11,-11,22,22,4),'#e0644a',l);iLn(g,'rgba(255,240,230,.5)',1.6,[[-7,-6.5],[-7,-7],[-3,-7]])},
  auto(g,l){const arc=(a0,a1)=>()=>{g.beginPath();g.arc(0,0,10,a0,a1)};iTube(g,l,'#7fc8e8',3.4,arc(Math.PI*1.12,Math.PI*1.92));iTube(g,l,'#7fc8e8',3.4,arc(Math.PI*.12,Math.PI*.92));
    for(const s of[1,-1])icoMat(g,iP(g,[[9.5*s,-6.5*s],[15.5*s,-1*s],[5*s,1.5*s]]),'#7fc8e8',l*.8,[-16,-8,16,8])},
  tough(g,l){icoMat(g,iP(g,[[0,-14],[14,11],[-14,11]]),'#f2c14e',l);g.fillStyle=ICO_INK;g.beginPath();g.roundRect(-1.8,-6,3.6,10,1.6);g.fill();g.beginPath();g.arc(0,7.3,2.1,0,Math.PI*2);g.fill()},
  boss(g,l){icoMat(g,iP(g,[[-13,9],[-14,-8],[-6,-1],[0,-13],[6,-1],[14,-8],[13,9]]),'#f2c14e',l,[-14,-13,14,9]);icoMat(g,iR(g,-13,8,26,5,1.5),'#d99a2a',l*.8,[-13,8,13,13]);
    for(const[x,y]of[[-14,-8],[0,-13],[14,-8]])icoMat(g,iC(g,x,y,2.4),'#fff2b0',l*.5,[x-2,y-2,x+2,y+2]);icoMat(g,()=>{g.beginPath();g.moveTo(0,-1);g.lineTo(3,3);g.lineTo(0,7);g.lineTo(-3,3);g.closePath()},'#8a6ad8',l*.5,[-3,-1,3,7])},
  rebuilt(g,l){iRot(g,.62,()=>{icoMat(g,iR(g,-2.2,-4,4.4,19,2),'#a8763e',l,[-2,-4,2,15]);icoMat(g,iR(g,-11,-13,22,9,2),'#9aa6b4',l,[-11,-13,11,-4]);icoMat(g,iR(g,7,-14.5,5,12,1.5),'#7a8694',l*.8,[7,-14,12,-3])})},
  /* spirit abilities (G4b): drawn only where the code already names that ability */
  timber(g,l){iRot(g,-.5,()=>{icoMat(g,iR(g,-3,-2,6,17,2),'#9a6a3a',l,[-3,-2,3,15]);icoMat(g,()=>{g.beginPath();g.moveTo(0,-15);g.quadraticCurveTo(11,-10,9,0);g.quadraticCurveTo(0,4,-9,0);g.quadraticCurveTo(-11,-10,0,-15);g.closePath()},'#5fae4a',l,[-10,-15,10,2])});
    g.strokeStyle='rgba(255,250,230,.85)';g.lineWidth=1.6;g.lineCap='round';for(const r of[13,16]){g.beginPath();g.arc(-2,12,r,-1.95,-1.35);g.stroke()}},
  rocktoss(g,l){icoMat(g,iP(g,[[-3,-8],[6,-11],[13,-4],[12,6],[4,11],[-5,8],[-7,0]]),'#a9b2bc',l,[-7,-11,13,11]);iLn(g,'rgba(36,22,12,.4)',1.1,[[2,-3],[7,1],[5,6]]);
    for(const[y,w]of[[-5,8],[1,10],[7,6]])iLn(g,'rgba(255,250,230,.9)',2,[[-10-w,y],[-10,y]])},
  bubble(g,l){g.save();g.globalAlpha=.9;icoMat(g,iC(g,0,0,12.5),'#8fd8f0',l);g.restore();g.strokeStyle='rgba(255,255,255,.85)';g.lineWidth=2;g.lineCap='round';g.beginPath();g.arc(0,0,8,Math.PI*1.08,Math.PI*1.45);g.stroke();
    iDot(g,4,4,1.6,'rgba(255,255,255,.6)');icoMat(g,iC(g,11,11,3.2),'#8fd8f0',l*.5,[8,8,14,14])},
  mend(g,l){icoMat(g,()=>{g.beginPath();g.moveTo(-12,12);g.quadraticCurveTo(-15,-10,13,-13);g.quadraticCurveTo(14,11,-12,12);g.closePath()},'#86dc5e',l);
    icoMat(g,()=>{g.beginPath();g.moveTo(-1.8,-7);g.lineTo(1.8,-7);g.lineTo(1.8,-1.8);g.lineTo(7,-1.8);g.lineTo(7,1.8);g.lineTo(1.8,1.8);g.lineTo(1.8,7);g.lineTo(-1.8,7);g.lineTo(-1.8,1.8);g.lineTo(-7,1.8);g.lineTo(-7,-1.8);g.lineTo(-1.8,-1.8);g.closePath()},'#fff8e8',l*.6,[-7,-7,7,7])},
  barrage(g,l){for(const[x,y,r]of[[-7,5,7.5],[7,7,6],[4,-8,6.5]]){icoMat(g,()=>iGear(g,x,y,r,6),'#b393ec',l*.75,[x-r,y-r,x+r,y+r]);iDot(g,x,y,r*.32,ICO_INK)}},
  slam(g,l){icoMat(g,()=>iStar(g,0,0,15,8,.55),'#ffb24a',l);icoMat(g,()=>iStar(g,0,0,7.5,8,.55),'#fff2b0',l*.5,[-7,-7,7,7])},
  overclock(g,l){icoMat(g,()=>{g.beginPath();g.arc(0,4,13,Math.PI,0);g.lineTo(13,7);g.lineTo(-13,7);g.closePath()},'#e8d6a8',l,[-13,-9,13,7]);
    for(let k=0;k<5;k++){const a=Math.PI+k/4*Math.PI;iLn(g,ICO_INK,1.2,[[Math.cos(a)*10,4+Math.sin(a)*10],[Math.cos(a)*7.5,4+Math.sin(a)*7.5]])}iLn(g,'#c0392b',2,[[0,4],[8,-3]]);iDot(g,0,4,2,ICO_INK);
    icoMat(g,iP(g,[[-2,8],[4,8],[1,11.5],[5,11.5],[-3,16.5],[-1,12.5],[-4,12.5]]),'#ffd84f',l*.55,[-4,8,5,16])},
  wildcall(g,l){icoMat(g,()=>{g.beginPath();g.moveTo(-13,-3);g.quadraticCurveTo(-2,-2,10,-12);g.lineTo(13,-1);g.quadraticCurveTo(0,5,-12,4);g.closePath()},'#c89660',l,[-13,-12,13,5]);
    icoMat(g,iE(g,11.5,-6.5,2.8,6,-.6),'#7a5028',l*.6,[9,-12,15,0]);icoMat(g,()=>{g.beginPath();g.moveTo(-6,13);g.quadraticCurveTo(-8,5,0,4);g.quadraticCurveTo(1,11,-6,13);g.closePath()},'#86dc5e',l*.6,[-8,4,1,13]);
    for(const r of[4,7])iLn(g,'rgba(255,250,230,.85)',1.4,[[14+r*.3,-10-r],[16+r*.6,-6-r*.2]])},
};
const ICO_BAR={bag:'🎒',gruglins:'🧌',hunt:'⚔️',map:'🗺️',play:'🎲'};
// tags and spirit abilities (G4b), with their text forms; GRUB_AB names each spirit's ability icon
const ICO_TAG={lock:'🔒',goal:'🎯',focus:'✨',stop:'■',auto:'🔁',tough:'⚠',boss:'👑',rebuilt:'🔨',
  timber:'🪓',rocktoss:'🪨',bubble:'🫧',mend:'🌿',barrage:'⚙️',slam:'💥',overclock:'⚡',wildcall:'🌿'};
const GRUB_AB={chopsy:'timber',clonk:'rocktoss',gloop:'bubble',mendle:'mend',pip:'barrage',brakka:'slam',sparkwick:'overclock',fernwhisk:'wildcall'};
function hasIcon(id){return!!ICON[id]}
function icoText(id){return(ITEMS[id]&&ITEMS[id].i)||(SKILLS[id]&&SKILLS[id].i)||ICO_BAR[id]||ICO_TAG[id]||''}
/* ---- the round wooden token (Andy's pick B) ---- */
function icoToken(g,l){icoMat(g,iC(g,0,0,15.4),'#7a5028',l*.8);const r=g.createRadialGradient(-4,-5,1,0,0,13);r.addColorStop(0,'#dcbc88');r.addColorStop(1,'#b08454');g.fillStyle=r;g.beginPath();g.arc(0,0,12.6,0,Math.PI*2);g.fill();
  g.strokeStyle='rgba(36,22,12,.28)';g.lineWidth=.9;for(const q of[9,5])g.beginPath(),g.arc(.6,.6,q,0,Math.PI*2),g.stroke();g.strokeStyle='rgba(255,236,200,.35)';g.lineWidth=1;g.beginPath();g.arc(0,0,12.6,Math.PI*1.05,Math.PI*1.6);g.stroke()}
// draw an icon centred on (x,y) in a box s px wide; o.bare skips the token. Returns false (and draws nothing) for an unknown id.
function drawIcon(g,id,x,y,s,o){const f=ICON[id];if(!f)return false;g.save();g.translate(x,y);g.scale(s/32,s/32);
  if(!(o&&o.bare)){icoToken(g,ICO_LW);g.scale(.82,.82)}else g.scale(.94,.94);f(g,ICO_LW);g.restore();return true}
/* ---- the cache: one dataURL per icon, size and backing, drawn at devicePixelRatio (sharp at 3x) ---- */
const ICO_URL={},ICO_WARNED={};
const icoDPR=()=>clamp(Math.ceil((window.devicePixelRatio||1)*2)/2,1,3);
function icoURL(id,s,bare){const d=icoDPR(),px=Math.ceil(s*d),k=id+'@'+px+(bare?'b':'');if(ICO_URL[k])return ICO_URL[k];if(!ICON[id])return'';
  const c=document.createElement('canvas');c.width=c.height=px;drawIcon(c.getContext('2d'),id,px/2,px/2,px,{bare});return ICO_URL[k]=c.toDataURL('image/png')}
// the HTML form: the emoji stays inside as the fallback (and for copy/paste); the fill pass hides it under the picture
// the canvas form for per-frame drawing (board gear badges, floaters): one canvas per id, pixel size and backing
const ICO_CV={};
function icoCanvas(id,px,bare){px=Math.max(8,Math.ceil(px));const k=id+'@'+px+(bare?'b':'');if(ICO_CV[k])return ICO_CV[k];if(!ICON[id])return null;
  const c=document.createElement('canvas');c.width=c.height=px;drawIcon(c.getContext('2d'),id,px/2,px/2,px,{bare});return ICO_CV[k]=c}
function icoHTML(id,s,cls){return`<i class="ico${cls?' '+cls:''}" data-i="${id}" data-s="${s}" style="width:${s}px;height:${s}px" aria-hidden="true">${icoText(id)}</i>`}
function icoFillEl(el){const id=el.dataset.i,u=icoURL(id,+el.dataset.s||24,el.classList.contains('bare'));
  if(!u){if(!ICO_WARNED[id]){ICO_WARNED[id]=1;console.warn('icon missing: '+id)}el.classList.add('miss');return}el.style.backgroundImage=`url(${u})`;el.classList.add('on')}
function icoFill(root){if(!root||!root.querySelectorAll)return;if(root.matches&&root.matches('i.ico:not(.on):not(.miss)'))icoFillEl(root);for(const el of root.querySelectorAll('i.ico:not(.on):not(.miss)'))icoFillEl(el)}
// every render that adds an <i class="ico"> gets filled before the frame paints (a microtask after the innerHTML)
new MutationObserver(recs=>{for(const r of recs)for(const n of r.addedNodes)if(n.nodeType===1)icoFill(n)}).observe(document.body,{childList:true,subtree:true});
// warm the cache in idle moments (bar, skills, what the Bag holds), so opening a sheet doesn't stall on drawing
function icoWarm(){const q=[];for(const k of Object.keys(ICO_BAR))q.push([k,30]);for(const k of Object.keys(SKILLS))q.push([k,22],[k,40],[k,24]);
  for(const k of Object.keys(S.bag||{}))if(ITEMS[k]&&S.bag[k]>0)q.push([k,40],[k,22]);
  const step=dl=>{const t=performance.now();while(q.length&&performance.now()-t<6){const[k,s]=q.shift();icoURL(k,s)}if(q.length)idle(step)};
  const idle=f=>window.requestIdleCallback?requestIdleCallback(f,{timeout:500}):setTimeout(f,30);idle(step)}

icoFill(document.body); // the bottom bar is in index.html, so it is filled once here
