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
// screen point of a ground-cell corner in the 5x3 block that skill vignettes stand on
const vip=(i,j)=>[187+((i-2.5)-(j-1.5))*32,66+((i-2.5)+(j-1.5))*16];
const swingHit=t=>{const ph=(t*9/(Math.PI*2))%1;return ph<.2?.25*(1-ph/.2):0};
function vigSpray(g,x,y,col,t,n,sz,up){for(let k=0;k<n;k++){const p=(t*1.4+k/n)%1;const a=k*1.7+.4;g.globalAlpha=1-p;g.fillStyle=col;g.fillRect(x+Math.cos(a)*18*p-sz/2,y-Math.sin(a*.7+1)*(up||16)*p+p*p*18,sz,sz)}g.globalAlpha=1}
function vigPuffs(g,x,y,t,n,col,rise){for(let k=0;k<n;k++){const p=(t*.45+k/n)%1;g.fillStyle=`rgba(${col},${.35*(1-p)})`;g.beginPath();g.arc(x+Math.sin(p*5+k)*4+p*6,y-p*(rise||30),2.5+p*6,0,7);g.fill()}}
function vigEmoji(g,ch,x,y,sz,a){g.save();g.globalAlpha=a==null?1:a;g.font=sz+'px "Segoe UI Emoji","Apple Color Emoji",system-ui';g.textAlign='center';g.textBaseline='middle';g.fillText(ch,x,y);g.restore()}
function vigFlies(g,t,n,w,h){if(S.set.lite)return;for(let k=0;k<n;k++){const x=(k*71+t*7*(k%2?1:-1)+w*4)%w,y=14+(k*37)%(h*.5)+Math.sin(t*1.3+k)*5;g.fillStyle=`rgba(255,240,160,${.35+.3*Math.sin(t*3+k*2)})`;g.beginPath();g.arc(x,y,1.3,0,7);g.fill()}}
const SCENE={woodcut:{tile:'forest',alt:'grass',back:'trees'},mining:{tile:'stone',alt:'dirt',back:'rocks'},fishing:{tile:'meadow',alt:'grass',back:'reeds'},forage:{tile:'meadow',alt:'grass',back:'bushes'}};
const ORE_COL={copperrock:'#e0823f',ironrock:'#c9d3df',glimrock:'#b48cff',moonrock:'#bcd6ff'};
// the skill's building in the backdrop: a broken hut, a rebuilt one with a lit window, or upgraded with a flag (H3)
const skBuild=sk=>{const b=BUILDS.find(b=>b.sk===sk);return b?b.tier(S):0};
function skillBack(g,sk,deep,bt=0){const s=g.createLinearGradient(0,0,0,VH);s.addColorStop(0,deep?'#1c2c33':REFINE.has(sk)?'#3a3326':'#2b4d4a');s.addColorStop(1,deep?'#0b1214':'#11201b');g.fillStyle=s;g.fillRect(0,0,VW,VH);
  const sc=SCENE[sk],back=sc?sc.back:sk==='summon'?'stones':'huts';g.fillStyle=deep?'rgba(6,14,12,.75)':'rgba(10,22,16,.6)';
  for(let k=0;k<14;k++){const x=k*29-6+vh(k,3)*10,y=58+vh(k,8)*10;g.beginPath();
    if(back==='trees'||deep){const hh=34+vh(k,1)*26;g.moveTo(x-12,y);g.lineTo(x,y-hh);g.lineTo(x+12,y)}
    else if(back==='rocks'){g.ellipse(x,y,14+vh(k,2)*8,10+vh(k,5)*8,0,Math.PI,0)}
    else if(back==='reeds'){for(let r=0;r<3;r++){g.rect(x+r*4,y-14-vh(k,r)*14,1.6,30)}}
    else if(back==='bushes'){g.arc(x,y,9+vh(k,4)*7,Math.PI,0)}
    else if(back==='stones'){g.rect(x-3,y-14-vh(k,6)*10,7,30)}
    else{if(k%3)continue;g.moveTo(x-18,y+4);g.lineTo(x-18,y-12);g.lineTo(x,y-30);g.lineTo(x+18,y-12);g.lineTo(x+18,y+4)}
    g.closePath();g.fill()}
  if(deep||sk==='summon')return;const hx=sc?40:58,hy=62;g.fillStyle='rgba(10,22,16,.85)';g.beginPath();g.moveTo(hx-20,hy+4);g.lineTo(hx-20,hy-12);g.lineTo(hx,hy-32);g.lineTo(hx+20,hy-12);g.lineTo(hx+20,hy+4);g.closePath();g.fill();
  if(!bt){g.fillStyle='rgba(0,0,0,.5)';g.beginPath();g.moveTo(hx+2,hy-28);g.lineTo(hx+14,hy-16);g.lineTo(hx+6,hy-12);g.closePath();g.fill();return}
  g.fillStyle='rgba(255,207,122,.8)';g.fillRect(hx-5,hy-10,10,9);g.fillStyle='rgba(10,22,16,.9)';g.fillRect(hx-.6,hy-10,1.2,9);
  if(bt>=2){g.fillStyle='rgba(10,22,16,.9)';g.fillRect(hx+12,hy-44,2,26);g.fillStyle='rgba(241,234,210,.75)';g.beginPath();g.moveTo(hx+14,hy-44);g.lineTo(hx+26,hy-40);g.lineTo(hx+14,hy-36);g.closePath();g.fill()}}
function skillGround(g,sk,deep){const sc=SCENE[sk];const base=sc?sc.tile:'dirt',alt=deep?'deepforest':sc?sc.alt:'stone';
  for(let j=0;j<3;j++)for(let i=0;i<5;i++){const wet=sk==='fishing'&&(i<=1||(i===2&&j>=1));const k=wet?'water':vh(i+3,j+7)<.3?alt:(deep&&base!=='stone'?'deepmoss':base);
    const A=vip(i,j),Bp=vip(i+1,j),C=vip(i+1,j+1),D_=vip(i,j+1);
    if(j===2)vPoly(g,[D_,C,[C[0],C[1]+24],[D_[0],D_[1]+24]],'#5f4a32');if(i===4)vPoly(g,[C,Bp,[Bp[0],Bp[1]+24],[C[0],C[1]+24]],'#4a3a28');
    vPoly(g,[A,Bp,C,D_],wet?(deep?'#1f4455':'#2f6f88'):shadeHex(TOP[k]||'#5f9a46',(vh(i,j)-.5)*.12))}
  if(sk==='fishing'){g.strokeStyle='rgba(230,250,255,.18)';g.lineWidth=1;for(let k=0;k<6;k++){const[x,y]=vip(.4+vh(k,1)*2,.3+vh(1,k)*2.4);g.beginPath();g.moveTo(x-6,y);g.lineTo(x+6,y);g.stroke()}}
  for(let k=0;k<10;k++){if(sk==='fishing'&&k%2)continue;const[x,y]=vip(.3+vh(k,4)*4.4,.3+vh(4,k)*2.4);if(sk==='fishing'&&x<190)continue;g.strokeStyle='rgba(30,60,25,.55)';g.lineWidth=1.2;g.beginPath();g.moveTo(x,y);g.lineTo(x-2,y-5);g.moveTo(x,y);g.lineTo(x+2,y-6);g.stroke()}}
const meLook=work=>({skin:'#7fbf4d',body:robeCol(),player:1,dir:-1,moving:false,work,seed:0});
function skillVig(g,sk,d){const pick=vigPick(sk);const deep=GATHER.has(sk)&&nodePlace(pick)==='deep';const work=vigWorking(sk),t=time,calm=calmFx();
  const bt=skBuild(sk);g.drawImage(vigLayer('sk|'+sk+'|'+deep+'|'+bt,VW,VH,d,b=>{skillBack(b,sk,deep,bt);skillGround(b,sk,deep)}),0,0,VW,VH);
  vigFlies(g,t,calm?3:6,VW,VH);
  const L=[];const at=(x,y,fn)=>L.push([y,()=>fn(x,y+6)]);const me=[sk==='woodcut'||sk==='fishing'||REFINE.has(sk)?222:206,96];const my=me[1]+6;
  if(sk==='fishing'){const spot=vip(1.2,1.6),sx=spot[0],sy=spot[1];const N_=NODES[pick];const cyc=work?(t/N_.t)%1:.5;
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
      if(rec)at(112,74,(x,y)=>{const ins=Object.keys(rec.in);ell(g,x,y+2,22,7,'rgba(0,0,0,.25)');g.strokeStyle=OUT;g.lineWidth=1.2;ins.forEach((it,k)=>{for(const[a,b]of[[-6,0],[5,1],[0,-6]]){g.fillStyle=shadeHex(ITEMS[it].c,(a+b)*.015);g.beginPath();g.ellipse(x-8+k*16+a,y-3+b,6,4,0,0,7);g.fill();g.stroke()}})});
      at(sx,sy,(x,y)=>{g.save();g.translate(x,y);g.scale(1.15,1.15);drawObj(g,{kind:st,type:'station',shake:0},0,0,t);g.restore();
        if(st==='smelter'){const f=.6+.4*Math.sin(t*(work?14:4));const rg=g.createRadialGradient(x,y-12,1,x,y-12,26);rg.addColorStop(0,`rgba(255,150,60,${(work?.5:.22)*f})`);rg.addColorStop(1,'rgba(255,150,60,0)');g.fillStyle=rg;g.beginPath();g.arc(x,y-12,26,0,7);g.fill();vigPuffs(g,x-4,y-40,t,work?4:2,'210,210,200',34)}
        if(st==='cookpot')vigPuffs(g,x,y-22,t,work?5:2,'235,235,230',26);
        if(work&&st==='sawbench')for(let k=0;k<(calm?3:7);k++){const p=(t*1.8+k/7)%1;g.fillStyle=`rgba(225,190,130,${1-p})`;g.fillRect(x-4+Math.sin(k*3.1)*10,y-14+p*16,2.2,2.2)}
        if(work&&(st==='tinker'||st==='smelter'))vigSpray(g,x+10,y-18,'#ffd24a',t*1.6,calm?2:6,2.2,20);
        // what's being made pops out once a cycle
        if(work&&rec){const p=(task.prog/rec.t)%1;if(p>.75)vigEmoji(g,ITEMS[Object.keys(rec.out)[0]].i,x,y-40-(p-.75)*40,14,1-(p-.75)*3)}})}}
  // your Gruglin, working (or waiting beside the chosen node)
  at(me[0],me[1],(x,y)=>drawGruglin(g,x,y,1.05,meLook(work&&sk!=='fishing'),work?t:t*.4));
  const sp=spiritFor(sk);if(sp&&S.grubs.includes(sp))at(sk==='fishing'?262:284,sk==='fishing'?96:84,(x,y)=>vigSpirit(g,sp,x,y,t,-1));
  L.sort((a,b)=>a[0]-b[0]).forEach(e=>e[1]());
  // the caption: what this page is doing, with a progress ring (the ring and the words carry it, not a colour)
  const N_=NODES[pick],rec=!N_&&(RECIPES[STATION_OF[sk]]||[]).find(r=>r.id===pick);const nm=N_?N_.n:rec?ITEMS[Object.keys(rec.out)[0]].n:'';
  const txt=work?'Training: '+nm:sk==='summon'&&!work?'The Circle hums, waiting':nm?'Waiting: '+nm:'';if(!txt)return;
  g.font='800 11px system-ui';const tw=g.measureText(txt).width+(work?40:18);g.fillStyle='rgba(16,23,15,.88)';g.strokeStyle='rgba(241,234,210,.5)';g.lineWidth=1;g.beginPath();g.roundRect(8,VH-32,tw,24,9);g.fill();g.stroke();
  if(work){g.strokeStyle='rgba(255,255,255,.2)';g.lineWidth=2.6;g.beginPath();g.arc(22,VH-20,7,0,7);g.stroke();g.strokeStyle='#f1ead2';g.beginPath();g.arc(22,VH-20,7,-Math.PI/2,-Math.PI/2+clamp(taskProg(),0,1)*Math.PI*2);g.stroke()}
  g.fillStyle=work?'#f1ead2':'#a9b79e';g.textBaseline='middle';g.textAlign='left';g.fillText(txt,work?36:17,VH-19.5)}
// a spirit floating at its work (in vignettes)
function vigSpirit(g,id,x,y,t,dir){const G=GRUBS[id];const fl=7+Math.sin(t*2.4+id.length)*3;ell(g,x,y,8,3,'rgba(0,0,0,.16)');spiritAura(g,x,y-24,24);g.save();g.globalAlpha=.85;drawGruglin(g,x,y-fl,.75,{...G.look,spirit:1,dir,moving:false,work:1,seed:1.3},t);g.restore()}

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
  const G=GRUBS[q];ell(g,px,py,8,3.2,'rgba(0,0,0,.16)');spiritAura(g,px,py-20-fl,26);
  g.save();g.globalAlpha=.85;drawGruglin(g,px,py-fl,.78,{...G.look,spirit:1,dir:d,moving:q==='brakka',work:q==='brakka'?0:1,seed:q.length*1.3},time);g.restore();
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
  ell(g,x,y,8*.9,3.2*.9,'rgba(0,0,0,.16)');spiritAura(g,x,y-(20+fl)*.9,26*.9);
  g.save();g.globalAlpha=.85;drawGruglin(g,x,y-fl*.9,.9*.78,{...G.look,spirit:1,dir,moving:false,work,seed,jump},t);g.restore()}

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
