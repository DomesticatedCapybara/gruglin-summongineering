// Gruglin Summongineering: the living village (PLAN_hub.md H2): animated vignettes on the skill and Hunt pages
// (your Gruglin at work in the old overworld setting, each foe in its habitat), the spirits' jobs in Hollowburrow,
// and the now-training chip and card. Classic script; all js/ files share one top-level scope (notes/code.md).
'use strict';
/* =================== VIGNETTES =================== */
// Each vignette is a <canvas data-vig="sk:woodcut"> or "foe:mudslug" on a page. vigTick() redraws only those on the
// open page that are scrolled into view, at most 30 times a second (12 with Lite graphics), and nothing at all while
// no page is open, a board or delve covers the screen, or the app is hidden: what nobody sees doesn't animate.
const VW=374,VH=150,FW=96,FH=64;
const calmFx=()=>S.set.fx==='calm';
let vigDraws=0,vigLast=-1;// vigDraws: frames drawn, a test hook
const vigBG={};
// the node (gathering) or recipe id (refining) a skill page shows: the one training, else the last one you picked,
// else the best one you can do
function vigPick(sk){
  if(task&&task.type==='gather'&&NODES[task.obj.kind].skill===sk)return task.obj.kind;
  if(task&&task.type==='refine'&&task.rec.skill===sk)return task.rec.id;
  const p=S.pick&&S.pick[sk];
  if(GATHER.has(sk)){const ok=k=>NODES[k]&&NODES[k].skill===sk&&!nodeHidden(k)&&lv(sk)>=NODES[k].lvl;if(p&&ok(p))return p;
    const ks=Object.keys(NODES).filter(k=>NODES[k].skill===sk&&k!=='junkpile'&&!nodeHidden(k)).sort((a,b)=>NODES[a].lvl-NODES[b].lvl);return ks.filter(ok).pop()||ks[0]}
  const list=RECIPES[STATION_OF[sk]]||[];const ok=r=>r&&!recHidden(r)&&lv(sk)>=r.lvl;const r=list.find(r=>r.id===p);if(ok(r))return r.id;
  const best=list.filter(ok).pop();return best?best.id:list[0]&&list[0].id}
const vigWorking=sk=>!!(task&&task.arrived&&((task.type==='gather'&&NODES[task.obj.kind].skill===sk)||(task.type==='refine'&&task.rec.skill===sk)));
function vigTick(force){if(document.hidden||!sheetMode||$('#sheet').hidden||B||D)return 0;
  const els=document.querySelectorAll('#shBody canvas[data-vig]');if(!els.length)return 0;
  const due=force||vigLast<0||time-vigLast>=1/(S.set.lite?12:30)||time<vigLast;const box=$('#shBody').getBoundingClientRect();let n=0;
  for(const c of els){if(c._d&&(!due||c._static))continue;const r=c.getBoundingClientRect();if(!r.width||r.bottom<box.top||r.top>box.bottom)continue;drawVig(c);n++}
  if(due)vigLast=time;vigDraws+=n;return n}
function drawVig(c){const[kind,arg]=c.dataset.vig.split(':');const w=kind==='foe'?FW:kind==='map'?MW:VW,h=kind==='foe'?FH:kind==='map'?MH:VH;const d=Math.min(3,Math.max(2,DPR));
  if(c.width!==w*d){c.width=w*d;c.height=h*d}const g=c.getContext('2d');g.setTransform(d,0,0,d,0,0);g.lineJoin='round';
  if(kind==='map'){mapVig(g);c._static=1}else if(kind==='foe')foeVig(g,arg,d);else skillVig(g,arg,d);c._d=1}
// the cached still layer of a vignette (sky, backdrop, ground), drawn once per scene
function vigLayer(key,w,h,d,fn){const k=key+'|'+d;if(vigBG[k])return vigBG[k];const c=document.createElement('canvas');c.width=w*d;c.height=h*d;const g=c.getContext('2d');g.scale(d,d);g.lineJoin='round';fn(g);return vigBG[k]=c}
const swingHit=t=>{const ph=(t*9/(Math.PI*2))%1;return ph<.2?.25*(1-ph/.2):0};
function vigSpray(g,x,y,col,t,n,sz,up){for(let k=0;k<n;k++){const p=(t*1.4+k/n)%1;const a=k*1.7+.4;g.globalAlpha=1-p;g.fillStyle=col;g.fillRect(x+Math.cos(a)*18*p-sz/2,y-Math.sin(a*.7+1)*(up||16)*p+p*p*18,sz,sz)}g.globalAlpha=1}
function vigPuffs(g,x,y,t,n,col,rise){for(let k=0;k<n;k++){const p=(t*.45+k/n)%1;g.fillStyle=`rgba(${col},${.35*(1-p)})`;g.beginPath();g.arc(x+Math.sin(p*5+k)*4+p*6,y-p*(rise||30),2.5+p*6,0,7);g.fill()}}
function vigEmoji(g,ch,x,y,sz,a){g.save();g.globalAlpha=a==null?1:a;g.font=sz+'px "Segoe UI Emoji","Apple Color Emoji",system-ui';g.textAlign='center';g.textBaseline='middle';g.fillText(ch,x,y);g.restore()}
function vigFlies(g,t,n,w,h){if(S.set.lite)return;for(let k=0;k<n;k++){const x=(k*71+t*7*(k%2?1:-1)+w*4)%w,y=14+(k*37)%(h*.5)+Math.sin(t*1.3+k)*5;g.fillStyle=`rgba(255,240,160,${.35+.3*Math.sin(t*3+k*2)})`;g.beginPath();g.arc(x,y,1.3,0,7);g.fill()}}
const ORE_COL={copperrock:'#e0823f',ironrock:'#c9d3df',glimrock:'#b48cff',moonrock:'#bcd6ff'};
// the skill's building in the backdrop: a broken hut, a rebuilt one with a lit window, or upgraded with a flag (H3)
const skBuild=sk=>{const b=BUILDS.find(b=>b.sk===sk);return b?b.tier(S):0};
/* ---- per-skill scenery (after H4): each skill page has its own place, running past every edge ---- */
// Gathering skills stand outdoors (the grove, the quarry, the pond, the meadow; darker and mossier in the Deepwood),
// the workshops are interiors and Summoning is the stone ring at dusk. The still layer is drawn once per scene and
// cached (vigBG); a few live touches (falling leaves, dust in the window light) skip Lite and thin out with Calm.
// The skill's H3 building shows in every scene: a broken, rebuilt (lit window, brightness) or upgraded (flag) hut
// on the skyline outdoors; indoors, a hole in the wall, a lit window, or a hanging banner with the skill's icon.
const VSCENE={woodcut:'grove',mining:'quarry',fishing:'pond',forage:'meadow',smelt:'forge',carpentry:'sawmill',cooking:'kitchen',tinker:'tinkery',summon:'ring'};
const sceneOf=sk=>VSCENE[sk]||'forge';
const INDOOR=new Set(['forge','sawmill','kitchen','tinkery']);
// where the skill's hut stands on the skyline (outdoors)
const VHUTAT={grove:[44,58],quarry:[40,62],pond:[336,40],meadow:[46,58]};
function vSky(g,a,b,h){const s=g.createLinearGradient(0,0,0,h||VH);s.addColorStop(0,a);s.addColorStop(1,b);g.fillStyle=s;g.fillRect(0,0,VW,VH)}
// the ground from y0 to the bottom edge: a gradient, then speckles so it reads as a surface, not a fill
function vFloor(g,y0,a,b,dots,dc){const s=g.createLinearGradient(0,y0,0,VH);s.addColorStop(0,a);s.addColorStop(1,b);g.fillStyle=s;g.fillRect(0,y0,VW,VH-y0);
  for(let k=0;k<(dots||0);k++){const y=y0+4+vh(k,31)*(VH-y0-4),x=vh(31,k)*VW,r=.6+vh(k,k+2)*1.6*(.6+(y-y0)/(VH-y0));g.fillStyle=dc[k%dc.length];g.beginPath();g.ellipse(x,y,r*1.6,r,0,0,7);g.fill()}}
// a soft band where the ground meets the backdrop, so the land fades into the distance
function vHaze(g,y,h,col){const s=g.createLinearGradient(0,y-h,0,y+h);s.addColorStop(0,`rgba(${col},0)`);s.addColorStop(.5,`rgba(${col},.35)`);s.addColorStop(1,`rgba(${col},0)`);g.fillStyle=s;g.fillRect(0,y-h,VW,h*2)}
// the skill's building on the skyline: broken, rebuilt with a lit window, or upgraded with a flag (H3)
function vigHut(g,hx,hy,bt){g.fillStyle='rgba(10,22,16,.85)';g.beginPath();g.moveTo(hx-20,hy+4);g.lineTo(hx-20,hy-12);g.lineTo(hx,hy-32);g.lineTo(hx+20,hy-12);g.lineTo(hx+20,hy+4);g.closePath();g.fill();
  if(!bt){g.fillStyle='rgba(0,0,0,.5)';g.beginPath();g.moveTo(hx+2,hy-28);g.lineTo(hx+14,hy-16);g.lineTo(hx+6,hy-12);g.closePath();g.fill();return}
  g.fillStyle='rgba(255,207,122,.8)';g.fillRect(hx-5,hy-10,10,9);g.fillStyle='rgba(10,22,16,.9)';g.fillRect(hx-.6,hy-10,1.2,9);
  if(bt>=2){g.fillStyle='rgba(10,22,16,.9)';g.fillRect(hx+12,hy-44,2,26);g.fillStyle='rgba(241,234,210,.75)';g.beginPath();g.moveTo(hx+14,hy-44);g.lineTo(hx+26,hy-40);g.lineTo(hx+14,hy-36);g.closePath();g.fill()}}
function vRock(g,x,y,r,col){g.fillStyle=col;g.strokeStyle=OUT;g.lineWidth=1.2;g.beginPath();g.moveTo(x-r,y);g.lineTo(x-r*.8,y-r*.55);g.lineTo(x-r*.2,y-r*.8);g.lineTo(x+r*.6,y-r*.6);g.lineTo(x+r,y);g.closePath();g.fill();g.stroke();
  g.fillStyle='rgba(255,255,255,.12)';g.beginPath();g.moveTo(x-r*.6,y-r*.5);g.lineTo(x-r*.15,y-r*.72);g.lineTo(x,y-r*.3);g.closePath();g.fill()}
function vTuft(g,x,y,s,col){g.strokeStyle=col;g.lineWidth=1.2;g.beginPath();for(const a of[-.5,-.15,.2,.5]){g.moveTo(x,y);g.quadraticCurveTo(x+a*6*s,y-5*s,x+a*10*s,y-9*s*(1-Math.abs(a)*.6))}g.stroke()}
function vFern(g,x,y,s,col){g.strokeStyle=col;g.lineWidth=1.3;for(const a of[-1,-.45,.1,.6,1.05]){g.beginPath();g.moveTo(x,y);const ex=x+Math.sin(a)*18*s,ey=y-Math.cos(a)*14*s;g.quadraticCurveTo(x+Math.sin(a)*6*s,y-12*s,ex,ey);g.stroke();
  for(let k=1;k<4;k++){const p=k/4,px=x+(ex-x)*p,py=y+(ey-y)*p-4*s*Math.sin(p*Math.PI);g.beginPath();g.moveTo(px,py);g.lineTo(px-3*s,py-2.5*s);g.moveTo(px,py);g.lineTo(px+3*s,py-2*s);g.stroke()}}}
function vStump(g,x,y,r){g.lineWidth=1.3;g.strokeStyle=OUT;g.fillStyle='#6b4a2a';g.beginPath();g.moveTo(x-r,y-r*.9);g.lineTo(x-r*1.15,y);g.lineTo(x+r*1.15,y);g.lineTo(x+r,y-r*.9);g.closePath();g.fill();g.stroke();
  ell(g,x,y-r*.9,r,r*.4,'#c79a5a');g.beginPath();g.ellipse(x,y-r*.9,r,r*.4,0,0,7);g.stroke();g.strokeStyle='rgba(90,60,30,.7)';g.lineWidth=.8;g.beginPath();g.ellipse(x,y-r*.9,r*.55,r*.22,0,0,7);g.stroke()}
function vLogDown(g,x,y,len,r){g.lineWidth=1.3;g.strokeStyle=OUT;g.fillStyle='#6b4a2a';g.beginPath();g.roundRect(x,y-r*2,len,r*2,r);g.fill();g.stroke();g.strokeStyle='rgba(30,20,10,.45)';g.lineWidth=.8;
  for(let k=1;k<4;k++){g.beginPath();g.moveTo(x+len*k/4-6,y-r*1.6);g.lineTo(x+len*k/4+6,y-r*1.4);g.stroke()}ell(g,x+len,y-r,r*.55,r,'#c79a5a');g.strokeStyle=OUT;g.lineWidth=1.2;g.beginPath();g.ellipse(x+len,y-r,r*.55,r,0,0,7);g.stroke()}
function vFlower(g,x,y,col){g.strokeStyle='rgba(40,70,30,.8)';g.lineWidth=1;g.beginPath();g.moveTo(x,y);g.lineTo(x,y-6);g.stroke();g.fillStyle=col;for(let k=0;k<5;k++){const a=k/5*Math.PI*2;g.beginPath();g.arc(x+Math.cos(a)*2,y-6+Math.sin(a)*2,1.4,0,7);g.fill()}ell(g,x,y-6,1,1,'#ffd24a')}

function sceneGrove(g,deep,bt){vSky(g,deep?'#14232a':'#2b4d4a',deep?'#0b1214':'#16302a',70);
  // far canopy, then trunks whose crowns run off the top edge
  for(let k=0;k<16;k++){const x=k*25-8+vh(k,3)*10,h=26+vh(k,1)*22;g.fillStyle=deep?'rgba(8,18,16,.8)':'rgba(16,36,26,.75)';g.beginPath();if(deep){g.moveTo(x-11,56);g.lineTo(x,56-h-10);g.lineTo(x+11,56)}else g.arc(x,50-h*.4,12+vh(k,2)*7,0,7);g.fill()}
  for(let k=0;k<9;k++){const x=k*44+vh(k,6)*20-10,w=7+vh(k,7)*6;g.fillStyle=deep?'#1d2620':'#3a2e20';g.fillRect(x-w/2,0,w,60+vh(k,8)*6);g.fillStyle='rgba(0,0,0,.25)';g.fillRect(x+w*.15,0,w*.35,60);
    g.fillStyle=deep?'#173a2c':'#2f5a34';g.beginPath();g.arc(x,-4,22+vh(k,9)*10,0,7);g.fill()}
  if(!deep&&bt!=null)vigHut(g,...VHUTAT.grove,bt);
  vFloor(g,54,deep?'#2c4a38':'#466e36',deep?'#172a20':'#2c4524',140,deep?['rgba(90,140,120,.25)','rgba(10,20,14,.35)']:['rgba(150,110,60,.35)','rgba(20,40,16,.3)','rgba(190,140,70,.25)']);
  vHaze(g,56,8,deep?'120,170,160':'190,210,160');
  // light falling through the canopy
  if(!deep){g.fillStyle='rgba(255,240,180,.06)';for(const x of[120,250]){g.beginPath();g.moveTo(x,0);g.lineTo(x+18,0);g.lineTo(x+60,VH);g.lineTo(x+20,VH);g.closePath();g.fill()}}
  // a worn patch where you work, ferns, a stump and a fallen log at the edges
  ell(g,200,100,70,16,deep?'rgba(40,30,20,.35)':'rgba(120,90,50,.35)');
  for(const[x,y,s]of[[14,84,1],[350,72,.8],[330,140,1.2],[96,146,1]])vFern(g,x,y,s,deep?'#3f8a6a':'#5f9a46');
  vStump(g,40,124,10);vLogDown(g,250,146,110,6);
  if(deep)for(const[x,y]of[[60,100],[66,104],[300,118],[150,132]]){ell(g,x,y-3,3,2,'#bfe8ff');g.fillStyle='#d8eadf';g.fillRect(x-.6,y-3,1.2,3)}
  for(let k=0;k<12;k++)vTuft(g,vh(k,51)*VW,60+vh(51,k)*86,.8,deep?'rgba(60,120,100,.7)':'rgba(30,60,25,.6)')}

function sceneQuarry(g,deep,bt){vSky(g,deep?'#162026':'#2f4a4e',deep?'#0b1214':'#1b2a26',60);
  // the quarry face: a jagged cliff with layers and cracks, running off both edges
  const top=x=>14+vh(Math.floor(x/18),2)*14;g.fillStyle=deep?'#3c4450':'#6d665a';g.beginPath();g.moveTo(-4,66);for(let x=-4;x<=VW+18;x+=18)g.lineTo(x,top(x));g.lineTo(VW+4,66);g.closePath();g.fill();
  g.strokeStyle=OUT;g.lineWidth=1.3;g.beginPath();for(let x=-4;x<=VW+18;x+=18)x<0?g.moveTo(x,top(x)):g.lineTo(x,top(x));g.stroke();
  for(let b=0;b<4;b++){g.fillStyle=b%2?'rgba(0,0,0,.12)':'rgba(255,255,255,.06)';g.beginPath();g.moveTo(0,30+b*9);for(let x=0;x<=VW;x+=24)g.lineTo(x,30+b*9+Math.sin(x*.05+b)*2.5);g.lineTo(VW,36+b*9);g.lineTo(0,36+b*9);g.closePath();g.fill()}
  g.strokeStyle='rgba(20,18,14,.55)';g.lineWidth=1;for(let k=0;k<9;k++){const x=vh(k,4)*VW,y=26+vh(4,k)*20;g.beginPath();g.moveTo(x,y);g.lineTo(x+4,y+8);g.lineTo(x+1,y+15);g.stroke()}
  // pick scars, a ladder and a rope on the face
  g.strokeStyle='rgba(255,255,255,.18)';for(let k=0;k<7;k++){const x=60+vh(k,9)*260,y=34+vh(9,k)*24;g.beginPath();g.moveTo(x,y);g.lineTo(x+5,y-2);g.stroke()}
  g.strokeStyle='#6b4a2a';g.lineWidth=2;g.beginPath();g.moveTo(318,64);g.lineTo(326,20);g.moveTo(330,64);g.lineTo(338,20);g.stroke();g.lineWidth=1.4;for(let k=0;k<6;k++){const y=58-k*7.5;g.beginPath();g.moveTo(319+k*1.4,y);g.lineTo(331+k*1.4,y);g.stroke()}
  if(deep)for(const[x,y]of[[90,40],[210,30],[280,46]]){g.fillStyle='#bcd6ff';g.strokeStyle=OUT;g.lineWidth=1;g.beginPath();g.moveTo(x,y);g.lineTo(x+3,y-8);g.lineTo(x+6,y);g.closePath();g.fill();g.stroke()}
  if(!deep&&bt!=null)vigHut(g,...VHUTAT.quarry,bt);
  vFloor(g,62,deep?'#3a3f44':'#8a7c63',deep?'#1c2024':'#4f4636',200,['rgba(40,34,26,.35)','rgba(255,255,255,.12)','rgba(110,100,85,.5)']);
  vHaze(g,63,5,'40,34,26');
  // boulders, rubble and chips at the edges, and a wheelbarrow's worth of spoil
  for(const[x,y,r]of[[22,100,14],[352,92,12],[340,140,18],[70,146,11],[120,70,6],[300,74,7]])vRock(g,x,y,r,deep?'#55606a':'#8b8576');
  for(let k=0;k<16;k++){const x=vh(k,71)*VW,y=70+vh(71,k)*76;g.fillStyle=deep?'#6a7480':'#a39a86';g.beginPath();g.moveTo(x,y);g.lineTo(x+3,y-2);g.lineTo(x+5,y+1);g.closePath();g.fill()}}

function scenePond(g,deep,bt){vSky(g,deep?'#14222a':'#2b4d4a',deep?'#0b1416':'#1a3a36',50);
  // the far bank: trees and bushes, then the water out to the left edge, a near bank on the right
  for(let k=0;k<15;k++){const x=k*26+vh(k,5)*10,h=14+vh(k,2)*16;g.fillStyle=deep?'rgba(8,18,16,.85)':'rgba(16,36,26,.8)';g.beginPath();if(deep){g.moveTo(x-10,40);g.lineTo(x,40-h-8);g.lineTo(x+10,40)}else g.arc(x,38-h*.3,10+vh(k,3)*6,Math.PI,0);g.fill()}
  if(!deep&&bt!=null)vigHut(g,...VHUTAT.pond,bt);
  g.fillStyle=deep?'#2c4a38':'#4f7a3c';g.fillRect(0,36,VW,10);
  vFloor(g,44,deep?'#2c4a38':'#5f9a46',deep?'#172a20':'#335a28',90,['rgba(20,40,16,.3)','rgba(150,190,90,.25)']);
  const W_=g.createLinearGradient(0,42,0,VH);W_.addColorStop(0,deep?'#2a4e5c':'#4f8fa6');W_.addColorStop(1,deep?'#10242c':'#1f5468');g.fillStyle=W_;
  g.beginPath();g.moveTo(-4,44);g.bezierCurveTo(120,40,230,44,262,62);g.bezierCurveTo(286,78,240,104,206,112);g.bezierCurveTo(160,124,120,150,90,154);g.lineTo(-4,154);g.closePath();g.fill();
  g.strokeStyle='rgba(30,40,20,.6)';g.lineWidth=2;g.stroke();
  // reflections, lily pads (a notch, not just a colour) and reeds with cattails
  g.strokeStyle='rgba(230,250,255,.16)';g.lineWidth=1;for(let k=0;k<12;k++){const x=10+vh(k,1)*200,y=50+vh(1,k)*80;if(x>230-(y-50)*.4)continue;g.beginPath();g.moveTo(x-7,y);g.lineTo(x+7,y);g.stroke()}
  for(const[x,y,r]of[[40,66,6],[56,72,4],[180,108,5],[24,118,7]]){g.fillStyle=deep?'#2f6a4a':'#4f9a46';g.strokeStyle=OUT;g.lineWidth=1;g.beginPath();g.ellipse(x,y,r,r*.45,0,.35,Math.PI*2-.05);g.lineTo(x,y);g.closePath();g.fill();g.stroke()}
  for(const[x,y,n]of[[246,64,5],[214,108,4],[96,150,6],[8,52,3]])for(let r=0;r<n;r++){const rx=x+r*3-n*1.5,h=18+vh(r,x)*14;g.strokeStyle=deep?'#3f6a4a':'#6a8a3a';g.lineWidth=1.4;g.beginPath();g.moveTo(rx,y);g.quadraticCurveTo(rx+1,y-h*.6,rx+(r%2?2:-1),y-h);g.stroke();if(r%2){g.fillStyle='#6b4a2a';g.beginPath();g.ellipse(rx+1,y-h+4,1.8,4,0,0,7);g.fill()}}
  // stepping stones out from the bank, and tufts on it
  for(const[x,y,r]of[[230,124,7],[204,134,6],[176,142,6]])vRock(g,x,y,r,deep?'#55606a':'#8b8576');
  for(let k=0;k<9;k++)vTuft(g,250+vh(k,61)*120,70+vh(61,k)*76,.8,'rgba(30,60,25,.6)')}

function sceneMeadow(g,deep,bt){vSky(g,deep?'#16242a':'#35605a',deep?'#0b1214':'#1e3a2e',60);
  // rolling hills, a hedge line, then open grass to every edge
  for(const[c,y,a]of[[deep?'#16302a':'#2e5236',44,.025],[deep?'#1c3a30':'#3a6a3a',52,.034]]){g.fillStyle=c;g.beginPath();g.moveTo(0,VH);for(let x=0;x<=VW;x+=8)g.lineTo(x,y-Math.sin(x*a+y)*7);g.lineTo(VW,VH);g.closePath();g.fill()}
  for(let k=0;k<14;k++){const x=k*28+vh(k,4)*12;g.fillStyle=deep?'rgba(10,24,18,.8)':'rgba(24,50,28,.85)';g.beginPath();g.arc(x,56,8+vh(k,3)*6,Math.PI,0);g.fill()}
  if(!deep&&bt!=null)vigHut(g,...VHUTAT.meadow,bt);
  vFloor(g,56,deep?'#2c5040':'#6ea84a',deep?'#16281e':'#3e6e2e',110,['rgba(20,50,16,.3)','rgba(200,230,120,.25)']);
  vHaze(g,57,6,deep?'120,170,160':'220,235,170');
  // a mown path, tall grass, flowers (round heads) and berry bushes at the edges
  g.fillStyle=deep?'rgba(40,30,20,.3)':'rgba(150,120,70,.3)';g.beginPath();g.moveTo(380,80);g.quadraticCurveTo(260,90,200,104);g.quadraticCurveTo(120,124,90,154);g.lineTo(150,154);g.quadraticCurveTo(170,128,214,114);g.quadraticCurveTo(280,98,380,94);g.closePath();g.fill();
  for(let k=0;k<22;k++)vTuft(g,vh(k,81)*VW,64+vh(81,k)*86,1+vh(k,3)*.4,deep?'rgba(60,120,100,.75)':'rgba(40,80,30,.7)');
  const fl=deep?['#bfe8ff','#d9c2ff']:['#f1ead2','#ffd24a','#d9c2ff'];for(let k=0;k<18;k++){const x=vh(k,91)*VW,y=66+vh(91,k)*80;if(x>150&&x<300&&y>80&&y<112)continue;vFlower(g,x,y,fl[k%fl.length])}
  for(const[x,y,r]of[[18,110,16],[356,124,18],[330,74,10]]){g.fillStyle=deep?'#1f4a36':'#3f6a2e';g.strokeStyle=OUT;g.lineWidth=1.2;g.beginPath();g.arc(x,y,r,Math.PI,0);g.closePath();g.fill();g.stroke();
    for(let k=0;k<5;k++)ell(g,x-r*.6+vh(k,x)*r*1.2,y-3-vh(x,k)*r*.6,1.8,1.8,deep?'#bfe8ff':'#7a4a8c')}}

// workshops: a back wall with the building's state in it, side posts, a ceiling beam and a floor
const ROOM={forge:{wall:'brick',wc:'#5a3f30',floor:'flag',fc:'#6a5a48'},sawmill:{wall:'plank',wc:'#6b4a2a',floor:'plank',fc:'#8a6a42'},kitchen:{wall:'stone',wc:'#5f574a',floor:'flag',fc:'#7a6a52'},tinkery:{wall:'plank',wc:'#584434',floor:'plank',fc:'#7a5e40'}};
function sceneRoom(g,sc,sk,bt){const R=ROOM[sc],WY=60;vSky(g,'#2a2218','#1a140e');
  g.fillStyle=R.wc;g.fillRect(0,0,VW,WY);
  if(R.wall==='plank'){g.strokeStyle='rgba(20,14,8,.5)';g.lineWidth=1;for(let x=0;x<VW;x+=17+vh(x,1)*6){g.beginPath();g.moveTo(x,0);g.lineTo(x,WY);g.stroke()}for(let k=0;k<20;k++){ell(g,vh(k,2)*VW,vh(2,k)*WY,1,1,'rgba(20,14,8,.6)')}}
  else{const bw=R.wall==='brick'?22:28,bh=R.wall==='brick'?9:13;for(let r=0;r*bh<WY;r++)for(let c=-1;c*bw<VW;c++){const x=c*bw+(r%2?bw/2:0),y=r*bh;g.fillStyle=shadeHex(R.wc,(vh(c,r)-.5)*.16);g.fillRect(x+1,y+1,bw-2,bh-2)}}
  // soot above a forge, a shelf of jars in the kitchen, tools and cogs on the walls
  if(sc==='forge'){const s=g.createRadialGradient(176,40,4,176,30,60);s.addColorStop(0,'rgba(0,0,0,.5)');s.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=s;g.fillRect(110,0,140,WY)}
  // the building's state: a broken wall open to the dusk, a lit window, or a banner with the skill's icon
  const wx=sc==='sawmill'||sc==='tinkery'?92:286,wy=14;
  if(!bt){g.fillStyle='#1c2c33';g.beginPath();g.moveTo(wx-26,0);g.lineTo(wx+30,0);g.lineTo(wx+20,18);g.lineTo(wx+6,26);g.lineTo(wx-8,20);g.lineTo(wx-20,30);g.closePath();g.fill();g.strokeStyle=OUT;g.lineWidth=1.3;g.stroke();
    for(const[x,y]of[[wx-8,6],[wx+12,10],[wx+2,16]]){g.fillStyle='#f1ead2';g.fillRect(x,y,1.4,1.4)}
    g.save();g.translate(wx-34,WY+2);g.rotate(-.5);g.fillStyle='#4a3622';g.strokeStyle=OUT;g.lineWidth=1.2;g.fillRect(0,-4,70,6);g.strokeRect(0,-4,70,6);g.restore()}
  else{g.fillStyle='rgba(255,207,122,.85)';g.fillRect(wx-14,wy,28,22);g.fillStyle='rgba(255,240,200,.35)';g.fillRect(wx-14,wy,28,8);g.strokeStyle='#3a2a1a';g.lineWidth=3;g.strokeRect(wx-14,wy,28,22);g.lineWidth=1.6;g.beginPath();g.moveTo(wx,wy);g.lineTo(wx,wy+22);g.moveTo(wx-14,wy+11);g.lineTo(wx+14,wy+11);g.stroke();
    g.fillStyle='rgba(255,207,122,.07)';g.beginPath();g.moveTo(wx-14,wy+22);g.lineTo(wx+14,wy+22);g.lineTo(wx+44,VH);g.lineTo(wx-6,VH);g.closePath();g.fill();
    if(bt>=2){const bx=wx<187?wx+48:wx-48;g.fillStyle='#2a3a4a';g.strokeStyle=OUT;g.lineWidth=1.2;g.fillRect(bx-12,4,24,2);g.beginPath();g.moveTo(bx-10,6);g.lineTo(bx+10,6);g.lineTo(bx+10,32);g.lineTo(bx,26);g.lineTo(bx-10,32);g.closePath();g.fillStyle='#d8c69a';g.fill();g.stroke();vigEmoji(g,SKILLS[sk].i,bx,16,12)}}
  const hang=(x,fn)=>{g.save();g.translate(x,8);g.strokeStyle=OUT;g.lineWidth=1.2;fn();g.restore()};
  if(sc==='forge'){hang(40,()=>{g.fillStyle='#55534e';g.fillRect(-1,0,2,26);g.strokeRect(-1,0,2,26);g.fillRect(-6,22,12,6);g.strokeRect(-6,22,12,6)});hang(56,()=>{g.strokeStyle='#3a3a38';g.lineWidth=2;g.beginPath();g.moveTo(0,0);g.lineTo(-4,30);g.moveTo(0,0);g.lineTo(4,30);g.stroke()})}
  if(sc==='sawmill')for(const x of[180,214]){hang(x,()=>{g.fillStyle='#9aa3ad';g.beginPath();g.moveTo(-12,6);g.lineTo(14,6);g.lineTo(14,14);for(let k=14;k>=-12;k-=3){g.lineTo(k,16+(k%2?0:2))}g.closePath();g.fill();g.stroke();g.fillStyle='#6b4a2a';g.fillRect(12,2,8,14);g.strokeRect(12,2,8,14)})}
  if(sc==='kitchen'){g.fillStyle='#6b4a2a';g.fillRect(150,24,90,4);g.strokeStyle=OUT;g.lineWidth=1;g.strokeRect(150,24,90,4);for(let k=0;k<6;k++){g.fillStyle=['#c9d3df','#a39a86','#d8b27a'][k%3];g.beginPath();g.roundRect(154+k*14,12,9,12,3);g.fill();g.stroke()}
    for(const x of[60,74,328]){g.strokeStyle='#6a8a3a';g.lineWidth=1;g.beginPath();g.moveTo(x,0);g.lineTo(x,10);g.stroke();for(let k=0;k<4;k++){g.beginPath();g.moveTo(x,10);g.lineTo(x-4+k*2.6,22);g.stroke()}}}
  if(sc==='tinkery'){g.fillStyle='#8a6a42';g.fillRect(150,6,110,40);g.strokeStyle=OUT;g.lineWidth=1.2;g.strokeRect(150,6,110,40);for(let k=0;k<16;k++)ell(g,156+(k%8)*13,14+Math.floor(k/8)*16,1,1,'rgba(20,14,8,.7)');
    for(const[x,y,r]of[[170,20,7],[196,30,5],[236,22,8]]){g.fillStyle='#9aa3ad';g.beginPath();for(let k=0;k<16;k++){const a=k/16*Math.PI*2,rr=k%2?r:r+2.2;g.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr)}g.closePath();g.fill();g.stroke();ell(g,x,y,r*.35,r*.35,'#584434')}
    g.strokeStyle='#c9d3df';g.lineWidth=2.4;g.beginPath();g.moveTo(214,12);g.lineTo(220,40);g.stroke()}
  // the floor: flagstones or boards, in perspective
  const s=g.createLinearGradient(0,WY,0,VH);s.addColorStop(0,shadeHex(R.fc,-.25));s.addColorStop(1,R.fc);g.fillStyle=s;g.fillRect(0,WY,VW,VH-WY);
  g.strokeStyle='rgba(20,14,8,.35)';g.lineWidth=1;
  if(R.floor==='plank'){for(let k=-8;k<=8;k++){g.beginPath();g.moveTo(187+k*22,WY);g.lineTo(187+k*60,VH);g.stroke()}}
  else{for(const y of[68,80,96,118,146]){g.beginPath();g.moveTo(0,y);g.lineTo(VW,y);g.stroke()}let r=0;for(const[y0,y1]of[[60,68],[68,80],[80,96],[96,118],[118,146],[146,150]]){const w=20+r*10;for(let x=(r%2?w/2:0)+vh(r,1)*8;x<VW;x+=w){g.beginPath();g.moveTo(x,y0);g.lineTo(x,y1);g.stroke()}r++}}
  g.fillStyle='rgba(0,0,0,.35)';g.fillRect(0,WY,VW,3);
  // posts and a beam frame the room, so it carries on past the edges
  g.fillStyle='#3a2a1a';g.strokeStyle=OUT;g.lineWidth=1.3;for(const x of[0,VW-12]){g.fillRect(x,0,12,VH);g.strokeRect(x,0,12,VH)}g.fillRect(0,0,VW,7);g.strokeRect(-2,0,VW+4,7);
  // the room's clutter: ore bins and a water bucket, a plank stack and sawdust, sacks, a crate of junk
  if(sc==='forge'){for(const[x,c]of[[30,'#e0823f'],[56,'#c9d3df']]){g.fillStyle='#5a4028';g.strokeStyle=OUT;g.fillRect(x-11,118,22,14);g.strokeRect(x-11,118,22,14);for(let k=0;k<4;k++)ell(g,x-6+k*4,117-(k%2)*2,3.2,2.4,c)}
    g.fillStyle='#6b4a2a';g.beginPath();g.moveTo(330,128);g.lineTo(350,128);g.lineTo(347,144);g.lineTo(333,144);g.closePath();g.fill();g.stroke();ell(g,340,128,10,3,'#4f8fa6')}
  if(sc==='sawmill'){for(let k=0;k<5;k++){g.save();g.translate(340+k*3,140);g.rotate(-.18);g.fillStyle=shadeHex('#d8b27a',-k*.05);g.strokeStyle=OUT;g.lineWidth=1;g.fillRect(-4,-70,7,70);g.strokeRect(-4,-70,7,70);g.restore()}
    for(const[x,y]of[[60,130],[150,112],[290,138]])ell(g,x,y,14,4,'rgba(225,190,130,.55)')}
  if(sc==='kitchen')for(const[x,y]of[[32,132],[54,138]]){g.fillStyle='#a39a86';g.strokeStyle=OUT;g.lineWidth=1.2;g.beginPath();g.moveTo(x-10,y);g.quadraticCurveTo(x-12,y-20,x,y-22);g.quadraticCurveTo(x+12,y-20,x+10,y);g.closePath();g.fill();g.stroke();g.beginPath();g.moveTo(x-4,y-20);g.lineTo(x+4,y-20);g.stroke()}
  if(sc==='tinkery'){g.fillStyle='#6b4a2a';g.strokeStyle=OUT;g.lineWidth=1.2;g.fillRect(322,116,34,24);g.strokeRect(322,116,34,24);g.beginPath();g.moveTo(322,124);g.lineTo(356,124);g.stroke();
    for(const[x,y,c]of[[328,113,'#9aa3ad'],[338,111,'#8b8576'],[348,113,'#c9a04a']])ell(g,x,y,5,3.4,c);for(const[x,y]of[[80,140],[120,128],[270,134]]){g.fillStyle='#9aa3ad';g.fillRect(x,y,4,2)}}}

function sceneRing(g){const up=Math.min(9,1+((typeof S!=='undefined'&&S.grubs)?S.grubs.length:0));vSky(g,'#2a2240','#121620',70);
  for(let k=0;k<26;k++){const x=vh(k,11)*VW,y=vh(11,k)*44,r=k%3?.7:1.2;g.fillStyle=`rgba(241,234,210,${.4+vh(k,5)*.5})`;g.fillRect(x-r,y-r,r*2,r*2)}
  for(const[c,y,a]of[['#1a2230',48,.02],['#202c30',54,.03]]){g.fillStyle=c;g.beginPath();g.moveTo(0,VH);for(let x=0;x<=VW;x+=8)g.lineTo(x,y-Math.sin(x*a+y)*6);g.lineTo(VW,VH);g.closePath();g.fill()}
  // the standing stones on the skyline: one stands for each spirit called (as in the village), the rest lie toppled
  for(let k=0;k<9;k++){const x=24+k*41+vh(k,2)*8,y=58;g.fillStyle='#3a3f44';g.strokeStyle=OUT;g.lineWidth=1.2;g.beginPath();
    if(k<up){g.moveTo(x-5,y);g.lineTo(x-4,y-20-vh(k,3)*8);g.lineTo(x+3,y-22-vh(k,3)*8);g.lineTo(x+5,y)}else{g.moveTo(x-12,y);g.lineTo(x-11,y-6);g.lineTo(x+10,y-7);g.lineTo(x+12,y)}g.closePath();g.fill();g.stroke()}
  vFloor(g,58,'#2f4a3a','#18281e',120,['rgba(120,170,120,.2)','rgba(10,20,14,.35)']);vHaze(g,59,6,'160,140,210');
  ell(g,187,74,110,26,'rgba(160,130,220,.08)');
  for(let k=0;k<14;k++)vTuft(g,vh(k,21)*VW,66+vh(21,k)*80,.9,'rgba(60,110,80,.7)');
  for(const[x,y,r]of[[24,124,10],[350,130,12],[300,82,6]])vRock(g,x,y,r,'#4a5058')}

function skillScene(g,sk,deep,bt){const sc=sceneOf(sk);
  if(sc==='grove')sceneGrove(g,deep,bt);else if(sc==='quarry')sceneQuarry(g,deep,bt);else if(sc==='pond')scenePond(g,deep,bt);else if(sc==='meadow')sceneMeadow(g,deep,bt);
  else if(sc==='ring')sceneRing(g);else sceneRoom(g,sc,sk,bt)}
// live touches on top of the still layer: leaves drift in the grove, dust turns in a workshop's window light,
// fireflies elsewhere. None with Lite; fewer with Calm.
function sceneLive(g,sk,deep,bt,t,calm){if(S.set.lite)return;const sc=sceneOf(sk);
  if(sc==='grove'&&!deep){const n=calm?2:5;for(let k=0;k<n;k++){const p=(t*.08+k/n)%1;const x=(k*83+40)%VW+Math.sin(t*1.2+k)*10,y=p*(VH+10)-6;g.save();g.translate(x,y);g.rotate(Math.sin(t*2+k)*.8);g.fillStyle=k%2?'#c79a5a':'#9fd46a';g.beginPath();g.ellipse(0,0,3,1.5,0,0,7);g.fill();g.restore()}return}
  if(INDOOR.has(sc)){if(!bt)return;const wx=sc==='sawmill'||sc==='tinkery'?92:286;const n=calm?4:9;for(let k=0;k<n;k++){const p=(t*.05+k/n)%1;const y=40+p*100,x=wx-8+(y-36)*.35+Math.sin(t*.7+k*2)*8+vh(k,3)*24;g.fillStyle=`rgba(255,230,170,${.5*Math.sin(p*Math.PI)})`;g.fillRect(x,y,1.4,1.4)}return}
  vigFlies(g,t,calm?3:6,VW,VH)}
function skillVig(g,sk,d){const pick=vigPick(sk);const deep=GATHER.has(sk)&&nodePlace(pick)==='deep';const work=vigWorking(sk),t=time,calm=calmFx();
  const bt=skBuild(sk);g.drawImage(vigLayer('sk|'+sk+'|'+deep+'|'+bt+(sk==='summon'?'|'+S.grubs.length:''),VW,VH,d,b=>skillScene(b,sk,deep,bt)),0,0,VW,VH);
  sceneLive(g,sk,deep,bt,t,calm);
  const L=[];const at=(x,y,fn)=>L.push([y,()=>fn(x,y+6)]);const me=[sk==='woodcut'||sk==='fishing'||REFINE.has(sk)?222:206,96];const my=me[1]+6;
  if(sk==='fishing'){const sx=118,sy=82;const N_=NODES[pick];const cyc=work?(t/N_.t)%1:.5;
    at(sx,sy-30,()=>{const rip=pick==='troutspot'?'rgba(170,210,255,':pick==='eelspot'?'rgba(200,255,235,':'rgba(220,205,170,';
      for(let r=0;r<3;r++){const p=(t*.5+r/3)%1;g.strokeStyle=rip+(.45*(1-p))+')';g.lineWidth=1.3;g.beginPath();g.ellipse(sx,sy,6+p*26,3+p*13,0,0,7);g.stroke()}
      if(pick==='eelspot'){const a=t*1.6;g.strokeStyle='rgba(25,55,45,.85)';g.lineWidth=3;g.beginPath();for(let k=0;k<6;k++){const b=a-k*.35;g.lineTo(sx+Math.cos(b)*16,sy+Math.sin(b)*7+Math.sin(b*3)*1.5)}g.stroke()}
      if(pick==='troutspot'||pick==='mudspot'){const a=t*.7;ell(g,sx+Math.cos(a)*14,sy+Math.sin(a)*6,7,2.4,pick==='troutspot'?'rgba(10,20,30,.55)':'rgba(40,30,15,.45)')}
      if(work&&cyc<.22&&!calm){const p=cyc/.22;g.strokeStyle=`rgba(255,255,255,${.7*(1-p)})`;g.lineWidth=1.5;g.beginPath();g.ellipse(sx,sy,8+p*14,4+p*7,0,0,7);g.stroke()}
      // the catch arcs to your feet
      if(work&&cyc<.3){const p=cyc/.3;const fx=sx+(me[0]-sx)*p,fy=sy+(my-8-sy)*p-Math.sin(p*Math.PI)*34;g.save();g.translate(fx,fy);g.rotate(p*6);ell(g,0,0,6,2.6,ITEMS[N_.item].c);g.restore()}
      // line and float: the float bobs, and dips just before a bite
      const dip=work&&cyc>.82?3:0;const by=sy-2+Math.sin(t*3)*1.2+dip;const hx=me[0]-16,hy=my-44;
      g.strokeStyle='#6b4a2a';g.lineWidth=2;g.beginPath();g.moveTo(me[0]-8,my-22);g.lineTo(hx,hy);g.stroke();
      g.strokeStyle='rgba(241,234,210,.7)';g.lineWidth=1;g.beginPath();g.moveTo(hx,hy);g.quadraticCurveTo((hx+sx)/2,hy-10,sx,by);g.stroke();
      ell(g,sx,by,2.6,2.6,'#f1ead2');ell(g,sx,by-1.4,2.6,1.4,'#e0823f')})}
  else if(GATHER.has(sk)){const kinds=Object.keys(NODES).filter(k=>NODES[k].skill===sk&&!nodeHidden(k)&&k!=='junkpile');const other=kinds.find(k=>k!==pick&&nodePlace(k)===nodePlace(pick))||kinds[0];
    at(236,42,(x,y)=>{g.save();g.translate(x,y);g.scale(.72,.72);drawObj(g,{kind:other,type:'node',id:2,shake:0},0,0,t);g.restore()});
    if(sk==='woodcut')at(104,70,(x,y)=>{g.save();g.translate(x,y);g.scale(.8,.8);drawObj(g,{kind:deep?'pine':'twigtree',type:'node',id:3,shake:0},0,0,t);g.restore()});
    const nx=178,ny=86,big=/glowcap|elderroot|mossoak/.test(pick)?.82:sk==='forage'?1.45:sk==='mining'?1.25:1;
    at(nx,ny,(x,y)=>{g.save();g.translate(x,y);g.scale(big,big);drawObj(g,{kind:pick,type:'node',id:1,shake:work&&!calm?swingHit(t):0},0,0,t);g.restore();
      if(work){const col=sk==='woodcut'?'#c79a5a':sk==='mining'?ORE_COL[pick]||'#b48cff':ITEMS[NODES[pick].item].c;vigSpray(g,x+14,y-(sk==='woodcut'?22:10),col,t,calm?2:5,sk==='forage'?3:3.4,sk==='forage'?24:16)}})}
  else{const st=STATION_OF[sk],rec=(RECIPES[st]||[]).find(r=>r.id===pick);
    if(st==='circle'){at(187,70,(x,y)=>{vCircle(g,x,y,true);for(let k=0;k<(calm?3:7);k++){const p=(t*.35+k/7)%1;g.fillStyle=`rgba(217,194,255,${.7*(1-p)})`;g.beginPath();g.arc(x+Math.cos(k*2.3)*40*(1-p*.4),y-p*60+Math.sin(k*2.3)*12,1.8,0,7);g.fill()}})}
    else{const sx=176,sy=82;
      if(rec)at(112,74,(x,y)=>{const ins=Object.keys(rec.in);cShadow(g,x,y+2,22,7,.25);g.strokeStyle=OUT;g.lineWidth=1.2;ins.forEach((it,k)=>{for(const[a,b]of[[-6,0],[5,1],[0,-6]]){g.fillStyle=shadeHex(ITEMS[it].c,(a+b)*.015);g.beginPath();g.ellipse(x-8+k*16+a,y-3+b,6,4,0,0,7);g.fill();g.stroke()}})});
      at(sx,sy,(x,y)=>{g.save();g.translate(x,y);g.scale(1.15,1.15);drawObj(g,{kind:st,type:'station',shake:0},0,0,t);g.restore();
        if(st==='smelter'){const f=.6+.4*Math.sin(t*(work?14:4));const rg=g.createRadialGradient(x,y-12,1,x,y-12,26);rg.addColorStop(0,`rgba(255,150,60,${(work?.5:.22)*f})`);rg.addColorStop(1,'rgba(255,150,60,0)');g.fillStyle=rg;g.beginPath();g.arc(x,y-12,26,0,7);g.fill();vigPuffs(g,x-4,y-40,t,work?4:2,'210,210,200',34)}
        if(st==='cookpot')vigPuffs(g,x,y-22,t,work?5:2,'235,235,230',26);
        if(work&&st==='sawbench')for(let k=0;k<(calm?3:7);k++){const p=(t*1.8+k/7)%1;g.fillStyle=`rgba(225,190,130,${1-p})`;g.fillRect(x-4+Math.sin(k*3.1)*10,y-14+p*16,2.2,2.2)}
        if(work&&(st==='tinker'||st==='smelter'))vigSpray(g,x+10,y-18,'#ffd24a',t*1.6,calm?2:6,2.2,20);
        // what's being made pops out once a cycle
        if(work&&rec){const p=(task.prog/rec.t)%1;if(p>.75)vigEmoji(g,ITEMS[Object.keys(rec.out)[0]].i,x,y-40-(p-.75)*40,14,1-(p-.75)*3)}})}}
  // your Gruglin, working (or waiting beside the chosen node)
  at(me[0],me[1],(x,y)=>drawGruglin(g,x,y,1.05,meLook({dir:-1,moving:false,work:work&&sk!=='fishing',seed:0}),work?t:t*.4));
  const sp=spiritFor(sk);if(sp&&S.grubs.includes(sp))at(sk==='fishing'?262:284,sk==='fishing'?96:84,(x,y)=>vigSpirit(g,sp,x,y,t,-1));
  L.sort((a,b)=>a[0]-b[0]).forEach(e=>e[1]());
  vigGrade(g); // G5: the hub's dusk, softer, under the caption
  // the caption: what this page is doing, with a progress ring (the ring and the words carry it, not a colour)
  const N_=NODES[pick],rec=!N_&&(RECIPES[STATION_OF[sk]]||[]).find(r=>r.id===pick);const nm=N_?N_.n:rec?ITEMS[Object.keys(rec.out)[0]].n:'';
  const txt=work?'Training: '+nm:sk==='summon'&&!work?'The Circle hums, waiting':nm?'Waiting: '+nm:'';if(!txt)return;
  g.font='800 11px system-ui';const tw=g.measureText(txt).width+(work?40:18);g.fillStyle='rgba(16,23,15,.88)';g.strokeStyle='rgba(241,234,210,.5)';g.lineWidth=1;g.beginPath();g.roundRect(8,VH-32,tw,24,9);g.fill();g.stroke();
  if(work){g.strokeStyle='rgba(255,255,255,.2)';g.lineWidth=2.6;g.beginPath();g.arc(22,VH-20,7,0,7);g.stroke();g.strokeStyle='#f1ead2';g.beginPath();g.arc(22,VH-20,7,-Math.PI/2,-Math.PI/2+clamp(taskProg(),0,1)*Math.PI*2);g.stroke()}
  g.fillStyle=work?'#f1ead2':'#a9b79e';g.textBaseline='middle';g.textAlign='left';g.fillText(txt,work?36:17,VH-19.5)}
// G5: skill-page vignettes share the hub's grade (at half strength, so the page reads) and a soft edge vignette.
// The colour string changes only with the dusk; the edge is drawn once. Nothing allocated per frame.
const VGR={dk:-1,s:'',v:null};
function vigGrade(g){const dk=hubDusk()*.5;if(dk!==VGR.dk){VGR.dk=dk;VGR.s=`rgb(${255-dk*120|0},${255-dk*110|0},${255-dk*60|0})`}
  g.globalCompositeOperation='multiply';g.fillStyle=VGR.s;g.fillRect(0,0,VW,VH);g.globalCompositeOperation='source-over';
  if(!VGR.v){const c=VGR.v=document.createElement('canvas');c.width=Math.ceil(VW/4);c.height=Math.ceil(VH/4);const x=c.getContext('2d'),rg=x.createRadialGradient(VW/8,VH/8,VH*.18,VW/8,VH/8,VW*.16);
    rg.addColorStop(0,'rgba(8,12,14,0)');rg.addColorStop(1,'rgba(8,12,14,.42)');x.fillStyle=rg;x.fillRect(0,0,c.width,c.height)}
  g.drawImage(VGR.v,0,0,VW,VH)}
// a spirit floating at its work (in vignettes)
function vigSpirit(g,id,x,y,t,dir){const G=GRUBS[id];const fl=7+Math.sin(t*2.4+id.length)*3;cShadow(g,x,y,8,3,.16);spiritAura(g,x,y-24,24);g.save();g.globalAlpha=.85;drawGruglin(g,x,y-fl,.75,{...G.look,spirit:1,dir,moving:false,work:1,seed:1.3},t);g.restore()}

/* ---- Hunt: each foe in its habitat ---- */
const HABITAT={mudslug:['gloom','puddle'],thornback:['gloom','bramble'],grubcrab:['gloom','rocks'],bramblewolf:['deepforest','pines'],rotstump:['deepmoss','dead'],oldgnarl:['deepforest','elder']};
function foeBack(g,k){const[tile,prop]=HABITAT[k]||['gloom','puddle'];const deep=foePlace(k)==='deep';const s=g.createLinearGradient(0,0,0,FH);s.addColorStop(0,deep?'#1a2a2c':'#26302a');s.addColorStop(1,deep?'#0a1210':'#121a14');g.fillStyle=s;g.fillRect(0,0,FW,FH);
  g.fillStyle='rgba(6,12,10,.7)';for(let k2=0;k2<6;k2++){const x=k2*19+vh(k2,k.length)*8,y=26;g.beginPath();g.moveTo(x-8,y);g.lineTo(x,y-14-vh(k2,2)*10);g.lineTo(x+8,y);g.fill()}
  g.fillStyle=shadeHex(TOP[tile]||'#3f4a3e',.05);g.beginPath();g.ellipse(FW/2,50,46,13,0,0,7);g.fill();g.fillStyle='rgba(0,0,0,.18)';g.beginPath();g.ellipse(FW/2,52,40,9,0,0,7);g.fill();
  if(prop==='puddle')ell(g,24,52,12,4,'#4a3f2a');
  if(prop==='rocks')for(const[x,y,r]of[[18,48,6],[76,50,5],[70,45,3.5]]){g.fillStyle='#77736a';g.strokeStyle=OUT;g.lineWidth=1;g.beginPath();g.ellipse(x,y,r,r*.7,0,Math.PI,0);g.closePath();g.fill();g.stroke()}
  if(prop==='bramble'){g.strokeStyle='#3d4a2a';g.lineWidth=1.6;for(let k2=0;k2<5;k2++){g.beginPath();g.moveTo(14+k2*3,50);g.quadraticCurveTo(8+k2*5,38,16+k2*4,34-k2);g.stroke()}}
  if(prop==='pines'||prop==='dead'||prop==='elder'){g.save();g.translate(prop==='elder'?16:80,44);g.scale(.42,.42);drawObj(g,{kind:prop==='pines'?'pine':prop==='dead'?'deadtree':'elderroot',type:'node',id:1,shake:0},0,0,0);g.restore()}}
function foeVig(g,k,d){const t=time,calm=calmFx(),seed=k.length*1.7;g.drawImage(vigLayer('foe|'+k,FW,FH,d,b=>foeBack(b,k)),0,0,FW,FH);
  if(k==='oldgnarl'||foePlace(k)==='deep'){for(let m=0;m<2;m++){const x=(t*4+m*50)%(FW+40)-20;g.fillStyle='rgba(200,220,210,.07)';g.beginPath();g.ellipse(x,46+m*4,26,4,0,0,7);g.fill()}}
  const sz={grubcrab:1,bramblewolf:1.05,rotstump:.95,oldgnarl:.72}[k]||1.15;const pace=Math.sin(t*.45+seed);const ph=(t*.33+seed)%1;
  const f={kind:k,dir:Math.cos(t*.45+seed)>0?1:-1,seed,bump:!calm&&ph<.25?.25-ph:0,flash:0,cnt:0,eng:false};
  g.save();g.translate(FW/2+pace*10,52);g.scale(sz,sz);drawFoe(g,f,0,0,t);g.restore()}

/* =================== SPIRITS AT WORK IN THE VILLAGE =================== */
// Each summoned spirit (not in your party) works at its VJOB spot with its own props and motion; a job's haul pops
// up over the spirit that made it. vJob returns where the spirit is, for its tap circle.
let JOBPOP=[];
function jobPop(g,id,n){if(OFF||!ITEMS[id])return;JOBPOP.push({g,txt:'+'+n+' '+ITEMS[id].i,b:time});if(JOBPOP.length>12)JOBPOP.shift()}
function vJob(g,q,x,y,dir){const t=time,calm=calmFx();let px=x,py=y,d=dir,fl=6+Math.sin(t*2.4+q.length)*3;
  if(q==='brakka'){const p=Math.sin(t*.35),v=Math.cos(t*.35);px=x-p*36;py=y+p*18;d=v>0?-1:1}
  if(q==='gloop'){const[wx,wy]=VP(3.7,4.0);const bx=wx+Math.sin(t*.8)*3,by=wy-9+Math.sin(t*3)*1;const hx=px-14,hy=py-fl-40;
    g.strokeStyle='#6b4a2a';g.lineWidth=2;g.beginPath();g.moveTo(px-6,py-fl-20);g.lineTo(hx,hy);g.stroke();g.strokeStyle='rgba(241,234,210,.6)';g.lineWidth=1;g.beginPath();g.moveTo(hx,hy);g.quadraticCurveTo((hx+bx)/2,hy-8,bx,by);g.stroke();ell(g,bx,by,2.2,2.2,'#f1ead2');
    const c=(t/6)%1;if(c<.25){const p=c/.25;g.save();g.translate(bx+(px-bx)*p,by+(py-10-by)*p-Math.sin(p*Math.PI)*30);g.rotate(p*6);ell(g,0,0,5,2.2,'#7b6a4f');g.restore()}}
  if(q==='pip'){const jx=px+22,jy=py+4;g.strokeStyle=OUT;g.lineWidth=1.2;for(const[a,b,c]of[[-5,0,'#8b8576'],[4,1,'#9aa3ad'],[0,-4,'#6d6759']]){g.fillStyle=c;g.beginPath();g.ellipse(jx+a,jy+b,5,3.4,0,0,7);g.fill();g.stroke()}
    vChips(g,jx,jy-4,'#9aa3ad',.6);if(!calm)vChips(g,jx+4,jy-2,'#c9a04a',.15)}
  if(q==='fernwhisk'){g.save();g.translate(px+16,py+2);g.fillStyle='#8a6a3a';g.strokeStyle=OUT;g.lineWidth=1.2;g.beginPath();g.moveTo(-7,-8);g.lineTo(7,-8);g.lineTo(5,0);g.lineTo(-5,0);g.closePath();g.fill();g.stroke();ell(g,-2,-9,3,1.6,'#8ed65a');ell(g,3,-9,2.6,1.4,'#6fb64a');g.restore();
    const sx=px-24,sy=py+2;g.fillStyle='#3f6a2e';g.beginPath();g.arc(sx,sy-6,7,Math.PI,0);g.fill();for(let k=0;k<(calm?2:4);k++){const p=(t*.6+k/4)%1;g.fillStyle=`rgba(142,214,90,${1-p})`;g.save();g.translate(sx+(px+16-sx)*p,sy-14+(py-6-(sy-14))*p-Math.sin(p*Math.PI)*16);g.rotate(p*4+k);g.fillRect(-2,-1,4,2);g.restore()}}
  if(q==='sparkwick'){g.save();g.translate(px-16,py+2);g.fillStyle='#55534e';g.strokeStyle=OUT;g.lineWidth=1.2;g.beginPath();g.moveTo(-8,-10);g.lineTo(9,-10);g.lineTo(6,-6);g.lineTo(3,-6);g.lineTo(4,0);g.lineTo(-4,0);g.lineTo(-3,-6);g.lineTo(-8,-6);g.closePath();g.fill();g.stroke();g.restore();
    if(swingHit(t)>.1)vigSpray(g,px-16,py-10,'#ffd24a',t*2.2,calm?2:5,2,14)}
  // G3 (js/hub.js): a tap makes it twirl, pause and look at you; it waves when you come back to the hub
  const G=GRUBS[q],lk=spLook(q),tw=spTw(q);if(lk)d=VMEX>px?1:-1;cShadow(g,px,py,8,3.2,.16);spiritAura(g,px,py-20-fl,26);
  g.save();g.globalAlpha=.85;if(tw!==1){g.translate(px,0);g.scale(tw,1);g.translate(-px,0)}drawGruglin(g,px,py-fl,.78,{...G.look,spirit:1,dir:d,moving:q==='brakka'&&!lk,work:q==='brakka'||lk?0:1,wave:spWave(q),seed:q.length*1.3},time);g.restore();spRing(g,q,px,py-fl-22);
  if(q==='brakka'){const lx=px+d*10,ly=py-fl-12;const rg=g.createRadialGradient(lx,ly,1,lx,ly,16);rg.addColorStop(0,`rgba(255,207,122,${.55+.15*Math.sin(t*9)})`);rg.addColorStop(1,'rgba(255,207,122,0)');g.fillStyle=rg;g.beginPath();g.arc(lx,ly,16,0,7);g.fill();ell(g,lx,ly,2.4,3,'#ffcf7a')}
  if(q==='mendle'){const cx=px-10,cy=py-fl-14;g.save();g.translate(cx,cy);g.rotate(-.5+Math.sin(t*1.5)*.15);g.fillStyle='#8b8576';g.strokeStyle=OUT;g.lineWidth=1.2;g.beginPath();g.roundRect(-5,-4,10,8,2);g.fill();g.stroke();g.beginPath();g.moveTo(-5,-1);g.lineTo(-11,-4);g.stroke();g.restore();
    for(let k=0;k<(calm?2:4);k++){const p=(t*1.2+k/4)%1;g.fillStyle=`rgba(160,220,255,${.9*(1-p)})`;g.fillRect(cx-12-k*2,cy-3+p*20,1.8,2.6)}}
  if(q==='chopsy')vChips(g,x-20,y-6,'#c79a5a',0);if(q==='clonk')vChips(g,x-4,y-4,'#e0823f',.3);
  vJobPop(g,q,px,py,fl);return[px,py]}
// the haul from the last job rises over the spirit (working at home or drifting by the Circle)
function vJobPop(g,q,px,py,fl){for(const p of JOBPOP){if(p.g!==q)continue;const a=time-p.b;if(a<0||a>1.6)continue;g.save();g.globalAlpha=clamp(1.6-a,0,1);g.font='bold 11px "Segoe UI Emoji",system-ui';g.textAlign='center';g.lineWidth=3;g.strokeStyle='rgba(0,0,0,.7)';g.strokeText(p.txt,px,py-fl-44-a*18);g.fillStyle='#fff';g.fillText(p.txt,px,py-fl-44-a*18);g.restore()}}

// Spirits in your party (H4): they join in instead of standing still. While you work they face you and bob along
// in time, now and then sending a mote of the skill's material arcing to your task (a shape per skill, not just a
// colour); at rest they look about and hop now and then. Calm: no hops, fewer motes.
const PARTY_MOTE={woodcut:['#c79a5a','chip'],mining:['#c9d3df','chip'],fishing:['#bfe8ff','drop'],forage:['#9fd46a','leaf'],smelt:['#ffb24a','spark'],carpentry:['#d8b27a','chip'],cooking:['#f1ead2','drop'],tinker:['#ffd24a','spark'],summon:['#d9c2ff','spark'],attack:['#f1ead2','spark']};
function vPartyMote(g,x,y,col,sh){g.fillStyle=col;g.strokeStyle=OUT;g.lineWidth=.8;g.beginPath();
  if(sh==='drop'){g.moveTo(x,y-3.5);g.quadraticCurveTo(x+3,y,x,y+2.5);g.quadraticCurveTo(x-3,y,x,y-3.5)}else if(sh==='leaf'){g.ellipse(x,y,3.6,1.8,.6,0,7)}
  else if(sh==='spark'){for(let k=0;k<8;k++){const r=k%2?1.4:3.6,a=k/8*Math.PI*2;g.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r)}g.closePath()}else g.rect(x-2,y-2,4,4);g.fill();g.stroke()}
function vParty(g,q,k,x,y,work,mx,my){const t=time,calm=calmFx(),G=GRUBS[q],seed=q.length*1.3+k*.7;const fl=6+Math.sin(t*2.4+seed)*3;
  let dir,jump=0;
  if(work){dir=mx>x?1:-1;const ph=(t*1.15+k*.37)%1;if(!calm&&ph<.42)jump=.5+ph/.42*.5;
    const sk=taskSkill(),M=PARTY_MOTE[sk]||PARTY_MOTE.summon,c=(t*.55+k*.5)%(calm?2:1);
    if(c<1&&c>.15){const p=(c-.15)/.85,sx=x,sy=y-fl*.9-26,ex=mx,ey=my-34;g.globalAlpha=Math.min(1,(1-p)*3);vPartyMote(g,sx+(ex-sx)*p,sy+(ey-sy)*p-Math.sin(p*Math.PI)*26,M[0],M[1]);g.globalAlpha=1}}
  else{dir=Math.sin(t*.45+seed*2.1)>0?1:-1;const ph=(t*.3+k*.29)%1;if(!calm&&ph<.08)jump=.5+ph/.08*.5}
  const lk=spLook(q),tw=spTw(q);if(lk){dir=VMEX>x?1:-1;jump=0}cShadow(g,x,y,8*.9,3.2*.9,.16);spiritAura(g,x,y-(20+fl)*.9,26*.9);
  g.save();g.globalAlpha=.85;if(tw!==1){g.translate(x,0);g.scale(tw,1);g.translate(-x,0)}drawGruglin(g,x,y-fl*.9,.9*.78,{...G.look,spirit:1,dir,moving:false,work:work&&!lk,wave:spWave(q),seed,jump},t);g.restore();spRing(g,q,x,y-fl-22)}

/* =================== THE NOW-TRAINING CHIP AND CARD =================== */
// which skill page the current task belongs to, and a short name for it
function taskSkill(){if(!task)return null;if(task.type==='gather')return NODES[task.obj.kind].skill;if(task.type==='refine')return task.rec.skill;if(task.type==='fight')return'attack';if(task.type==='summon')return'summon';return null}
function taskName(){if(!task)return'';if(task.type==='gather')return NODES[task.obj.kind].n;if(task.type==='refine')return ITEMS[Object.keys(task.rec.out)[0]].n;if(task.type==='fight')return task.foe.F.n;if(task.type==='summon')return GRUBS[task.g].n;if(task.type==='restore')return RESTORE[task.obj.rid].n;return''}
// the chip over your Gruglin in the village: icon in a progress ring, plus the name
function nowChip(g,x,y){const ic=taskIcon();if(!ic)return null;const nm=taskName();g.save();g.font='800 10px system-ui';const tw=Math.min(110,g.measureText(nm).width);const w=tw+40;const x0=x-w/2;
  g.fillStyle='rgba(16,23,15,.92)';g.strokeStyle='rgba(241,234,210,.4)';g.lineWidth=1;g.beginPath();g.roundRect(x0,y-14,w,28,14);g.fill();g.stroke();
  const rx=x0+14;g.strokeStyle='rgba(255,255,255,.22)';g.lineWidth=3;g.beginPath();g.arc(rx,y,10,0,7);g.stroke();g.strokeStyle='#f1ead2';g.beginPath();g.arc(rx,y,10,-Math.PI/2,-Math.PI/2+clamp(taskProg(),0,1)*Math.PI*2);g.stroke();
  g.font='11px "Segoe UI Emoji",system-ui';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff';g.fillText(ic,rx,y+1);
  g.font='800 10px system-ui';g.textAlign='left';g.fillStyle='#f1ead2';g.fillText(nm,x0+28,y+.5,tw);g.restore();return{x,y,r:Math.max(18,w/2)}}
// the folded tray becomes the now-training card (mockup C); the ring follows progress at HUD speed
let ntcKey='';
function renderNow(){const el=$('#ntc');if(!el)return;el.hidden=trayOpen;if(trayOpen)return;const sk=taskSkill();const key=(task?task.type+':'+taskName()+':'+(sk&&lv(sk)):'rest');
  if(key!==ntcKey){ntcKey=key;
    el.innerHTML=task?`<button class="nowtr" data-act="openSk" data-a="${sk}" aria-label="Open ${SKILLS[sk].n}"><span class="rg"><span>${taskIcon()}</span></span><span class="nt">Training: ${esc(taskName())}<small>${SKILLS[sk].n} ${lv(sk)}</small></span></button><button class="btn alt" data-act="stopT" aria-label="Stop">■</button>`
      :`<button class="nowtr" data-act="trayOpen"><span class="rg"><span>💤</span></span><span class="nt">Resting<small>Open Skills to pick one</small></span></button>`}
  const rg=el.querySelector('.rg');if(rg)rg.style.setProperty('--p',(task?clamp(taskProg(),0,1)*100:0)+'%')}
