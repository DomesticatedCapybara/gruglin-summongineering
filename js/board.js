// Gruglin Summongineering: All match-3 boards: tiles, matching, clearing, flights (fx), drawing, battles, crafts and Focus boards.
// Classic script; all js/ files share one top-level scope (notes/code.md).
'use strict';
/* =================== MATCH-3 BOARDS =================== */
// Played while the idle game keeps running underneath. Battles unlock auto-hunting; Focus boards raise Mastery.
const BN=7,EL=['wood','stone','water','moss','junk','spark'];
const ELN={wood:'Wood',stone:'Stone',water:'Water',moss:'Moss',junk:'Junk',spark:'Spark'};
const ELC={wood:['#c58a4c','#7a4f28'],stone:['#a9b2bc','#5d6670'],water:['#5cc0f0','#2a6f9a'],moss:['#86dc5e','#3f8a32'],junk:['#b393ec','#5e4596'],spark:['#ffd84f','#b9820c']};
const GEL={chopsy:'wood',clonk:'stone',gloop:'water',mendle:'moss',pip:'junk',brakka:'stone',sparkwick:'spark',fernwhisk:'moss'};
const SKEL={woodcut:'wood',mining:'stone',fishing:'water',forage:'moss',smelt:'stone',cooking:'water',carpentry:'wood',tinker:'junk'};
const FOCUS_MOVES=20,FOCUS_STARS=[500,900,1400];
let B=null;
const bcv=()=>$('#bcv');
const COMBAT_GEAR={weapon:'junk',shield:'water',body:'moss'},TOOL_OF={woodcut:'axe',mining:'pick',fishing:'rod',forage:'gloves'};
function bTile(t){const x={t:t??ri(0,5),sp:null,x:0,y:0,pop:0,sc:1,id:Math.random()};if(B&&B.gear)bEnchant(x);if(B&&B.theme)bThemeSpawn(x);return x}
function bThemeSpawn(x){const e=EL[x.t];if(B.theme==='mining'&&e==='stone'&&Math.random()<.22)x.ob='rich';if(B.theme==='fishing'&&e==='water')x.dir=Math.random()<.5?1:-1;if(B.theme==='forage'&&e==='moss')x.grow=0}
function bEnchant(x){for(const[sl,id]of Object.entries(B.gear)){if(EL[x.t]===B.gearEl[sl]&&Math.random()<(B.mode==='focus'?.1+.05*ITEMS[id].gear.rank:.07+.035*ITEMS[id].gear.rank)){x.en=sl;return}}}
function gearBoardText(sl,id){const r=ITEMS[id].gear.rank;
  if(COMBAT_GEAR[sl]){const e=ELN[COMBAT_GEAR[sl]];const extra={gnarlstaff:' and stuns the foe (its attack is delayed 1 move)',bramblecloak:' and lashes the foe with thorns',heartshield:', half again as strong'}[id]||'';
    const fx={weapon:`a critical hit for ${Math.round(100+50*r)}% of your max hit`,shield:`+${Math.round(6*r*(r>=2?1.5:1))} block`,body:`healing for ${6*r} + 10% max HP`}[sl];
    return`Battle boards: enchants ${e} tiles (${Math.round((.07+.035*r)*100)}%). Matching one gives ${fx}${extra}.`}
  const sk=Object.keys(TOOL_OF).find(k=>TOOL_OF[k]===sl),e=ELN[SKEL[sk]];const extra=r>=2?{axe:', plus a line blast',pick:', plus a bomb',rod:', plus 1 move (up to 4)',gloves:', plus 3 tiles turn to Moss'}[sl]:'';
  return`${SKILLS[sk].n} Focus boards: enchants ${e} tiles (${Math.round((.1+.05*r)*100)}%). Matching one gives +${2*r} haul and +${30*r} points${extra}.`}
function bGearFire(sl,r,c){const id=B.gear[sl];if(!id)return;const rk=ITEMS[id].gear.rank,ic=ITEMS[id].i;const rnd1=()=>{for(let k=0;k<20;k++){const y=ri(0,BN-1),x=ri(0,BN-1),t=B.grid[y][x];if(t&&!t.pop&&!t.sp)return t}return null};
  bBurst(r,c,'#ffe08a',10);
  if(B.mode==='battle'){
    if(sl==='weapon'){const d=Math.round(maxHit()*(1+.5*rk));B.ehp-=d;B.shake=Math.max(B.shake,.2);B.stop=Math.max(B.stop||0,.05);fxLaunch([[r,c,'']],'foe','emoji:'+ic,d,'e',{label:`CRIT -${d}`,big:1,sz:1.5,col:'#ff9a5a'});bFloat('CRIT!',c,r,'#ff9a5a');if(id==='gnarlstaff'){B.until++;bFloat('Stunned!',3,.6,'#ffe08a')}}
    else if(sl==='shield'){const b=Math.round(6*rk*(rk>=2?1.5:1));B.block+=b;fxLaunch([[r,c,'']],'block','emoji:'+ic,b,'b',{label:`+${b} 🛡`,sz:1.4,col:'#bfe0ff'})}
    else if(sl==='body'){const h=Math.round(rk*6+B.pmax*.1),h0=B.php;B.php=Math.min(B.pmax,B.php+h);if(B.php>h0)fxLaunch([[r,c,'']],'hp','emoji:'+ic,B.php-h0,'p',{label:`+${B.php-h0} ❤`,sz:1.4,col:'#9fe06a'});if(id==='bramblecloak'){B.ehp-=10;B.flash=.1;bFloat('thorns 10',3,0,'#c9ff9a')}}
    if(B.ehp<=0)bWon()}
  else{B.bonusItems=(B.bonusItems||0)+2*rk;B.score+=30*rk;fxLaunch([[r,c,'']],'score','emoji:'+ic,30*rk,'score',{label:`+${2*rk} haul`,sz:1.4});
    if(rk>=2){if(sl==='axe'){const t=rnd1();if(t){t.sp=Math.random()<.5?'h':'v';t.sc=1.6}}
      else if(sl==='pick'){const t=rnd1();if(t){t.sp='bomb';t.sc=1.6}}
      else if(sl==='rod'&&(B.bonusMoves||0)<4){B.bonusMoves=(B.bonusMoves||0)+1;B.max++;bFloat('+1 move',3,3,'#7fd3ff')}
      else if(sl==='gloves'){for(let k=0;k<3;k++){const t=rnd1();if(t){t.t=3;t.en=null;t.sc=1.5}}}}}
  sfx('special')}
function bAt(r,c){return r>=0&&c>=0&&r<BN&&c<BN?B.grid[r][c]:null}
function bType(r,c){const t=bAt(r,c);return t&&!t.pop&&t.sp!=='orb'?t.t:-9}
function bFill(){B.grid=[];for(let r=0;r<BN;r++){B.grid.push([]);for(let c=0;c<BN;c++){let t;do{t=ri(0,5)}while((c>=2&&B.grid[r][c-1].t===t&&B.grid[r][c-2].t===t)||(r>=2&&B.grid[r-1][c].t===t&&B.grid[r-2][c].t===t));
  const T_=bTile(t);T_.x=c;T_.y=r-BN-1-(BN-r)*.35;B.grid[r].push(T_)}}if(!bHasMove())bFill()}
function bFind(){const runs=[];
  for(let r=0;r<BN;r++){let c=0;while(c<BN){const t=bType(r,c);let e=c+1;while(e<BN&&bType(r,e)===t)e++;if(t>=0&&e-c>=3)runs.push({d:'h',t,cells:Array.from({length:e-c},(_,k)=>[r,c+k])});c=e}}
  for(let c=0;c<BN;c++){let r=0;while(r<BN){const t=bType(r,c);let e=r+1;while(e<BN&&bType(e,c)===t)e++;if(t>=0&&e-r>=3)runs.push({d:'v',t,cells:Array.from({length:e-r},(_,k)=>[r+k,c])});r=e}}
  return runs}
function bLocal(r,c){const t=bType(r,c);if(t<0)return false;let h=1,k=c-1;while(bType(r,k)===t){h++;k--}k=c+1;while(bType(r,k)===t){h++;k++}if(h>=3)return true;let v=1;k=r-1;while(bType(k,c)===t){v++;k--}k=r+1;while(bType(k,c)===t){v++;k++}return v>=3}
function bSwapRaw(a,b){const t=B.grid[a[0]][a[1]];B.grid[a[0]][a[1]]=B.grid[b[0]][b[1]];B.grid[b[0]][b[1]]=t}
function bFindMove(){for(let r=0;r<BN;r++)for(let c=0;c<BN;c++)for(const[dr,dc]of[[0,1],[1,0]]){const r2=r+dr,c2=c+dc;if(r2>=BN||c2>=BN)continue;const a=B.grid[r][c],b=B.grid[r2][c2];if(bLocked(a)||bLocked(b))continue;
  if(a.sp==='orb'||b.sp==='orb'||(a.sp&&b.sp))return[[r,c],[r2,c2]];bSwapRaw([r,c],[r2,c2]);const ok=bLocal(r,c)||bLocal(r2,c2);bSwapRaw([r,c],[r2,c2]);if(ok)return[[r,c],[r2,c2]]}return null}
const bHasMove=()=>!!bFindMove();
function bAllMoves(){const out=[];for(let r=0;r<BN;r++)for(let c=0;c<BN;c++)for(const[dr,dc]of[[0,1],[1,0]]){const r2=r+dr,c2=c+dc;if(r2>=BN||c2>=BN)continue;const a=B.grid[r][c],b=B.grid[r2][c2];if(bLocked(a)||bLocked(b))continue;if(a.sp==='orb'||b.sp==='orb'||(a.sp&&b.sp)){out.push([[r,c],[r2,c2]]);continue}bSwapRaw([r,c],[r2,c2]);const ok=bLocal(r,c)||bLocal(r2,c2);bSwapRaw([r,c],[r2,c2]);if(ok)out.push([[r,c],[r2,c2]])}return out}
const bLocked=t=>!t||t.ob==='root'||t.ob==='rot';
function bShuffle(){let n=0;do{for(const row of B.grid)for(const t of row)if(!t.sp&&t.ob!=='rot'){t.t=ri(0,5);t.en=null;bEnchant(t)}n++;if(n===40)for(const row of B.grid)for(const t of row)if(t.ob){if(t.ob==='rot')t.t=ri(0,5);t.ob=null}}while((bFind().length||!bHasMove())&&n<60);for(const row of B.grid)for(const t of row)t.sc=.3;bFloat('Shuffle!',3,3,'#fff')}
function bSettled(){for(let r=0;r<BN;r++)for(let c=0;c<BN;c++){const t=B.grid[r][c];if(t&&(Math.abs(t.x-c)>.01||Math.abs(t.y-r)>.01))return false}return true}
function bFloat(txt,c,r,col,big){B.texts.push({txt,x:c,y:r,col,t:0,big})}
function bBurst(r,c,col,n=7){if(S.set.lite)n=3;for(let k=0;k<n;k++)B.parts.push({x:c,y:r,vx:rnd(-3,3),vy:rnd(-4,1),t:0,life:rnd(.35,.7),col,r:rnd(.05,.11)})}
// Element pops: a white ring plus shards shaped like the material (splinters, chips, drops, leaves, bolts, stars).
function bPop(r,c,e){const col=ELC[e]||['#fff','#ccc'];B.parts.push({x:c,y:r,vx:0,vy:0,g:0,t:0,life:.26,sh:'ring',col:'#fff',r:.28});const n=S.set.lite?3:7;
  for(let k=0;k<n;k++){const p={x:c+rnd(-.15,.15),y:r+rnd(-.15,.15),vx:rnd(-3,3),vy:rnd(-4.5,.5),t:0,life:rnd(.4,.75),col:col[k%2],r:rnd(.07,.13),sh:e,rot:rnd(0,6),vr:rnd(-12,12),g:12};
    if(e==='moss'){p.g=3;p.vy=rnd(-2.5,0);p.life*=1.3}else if(e==='spark'){p.g=0;p.vx*=1.2;p.vy=rnd(-3,3)}else if(e==='water')p.g=16;B.parts.push(p)}}
/* --- flights: matched tiles fly as icons to what they power; bars update when they land --- */
function fxIconDraw(g,k,s){g.save();g.scale(s/40,s/40);g.lineJoin='round';g.lineWidth=3;g.strokeStyle='rgba(20,14,8,.9)';
  if(k==='sword'){g.fillStyle='#e8eef4';g.beginPath();g.moveTo(0,-20);g.lineTo(4.5,-13);g.lineTo(4.5,6);g.lineTo(-4.5,6);g.lineTo(-4.5,-13);g.closePath();g.fill();g.stroke();g.strokeStyle='rgba(110,130,150,.9)';g.lineWidth=1.6;g.beginPath();g.moveTo(0,-14);g.lineTo(0,4);g.stroke();
    g.strokeStyle='rgba(20,14,8,.9)';g.lineWidth=3;g.fillStyle='#d9a72e';g.beginPath();g.rect(-11,6,22,5);g.fill();g.stroke();g.fillStyle='#7a4a2a';g.beginPath();g.rect(-2.8,11,5.6,8);g.fill();g.stroke();g.fillStyle='#d9a72e';g.beginPath();g.arc(0,21.5,3.2,0,7);g.fill();g.stroke()}
  else if(k==='shield'){g.fillStyle='#7fa8d8';g.beginPath();g.moveTo(0,-18);g.quadraticCurveTo(10,-13,17,-14);g.quadraticCurveTo(18,8,0,19);g.quadraticCurveTo(-18,8,-17,-14);g.quadraticCurveTo(-10,-13,0,-18);g.closePath();g.fill();g.stroke();
    g.strokeStyle='#eef3f8';g.lineWidth=3;g.beginPath();g.moveTo(0,-12);g.lineTo(0,13);g.moveTo(-11,-4);g.lineTo(11,-4);g.stroke()}
  else if(k==='heart'){g.fillStyle='#ff6a8a';g.beginPath();g.moveTo(0,16);g.bezierCurveTo(-23,0,-15,-21,0,-8);g.bezierCurveTo(15,-21,23,0,0,16);g.closePath();g.fill();g.stroke();g.fillStyle='rgba(255,255,255,.55)';g.beginPath();g.ellipse(-8,-6,3.6,2.2,-.6,0,7);g.fill()}
  g.restore()}
const ICONS={};
function fxIconURL(k,rot){const key=k+(rot?'r':'');if(ICONS[key])return ICONS[key];const c=document.createElement('canvas');c.width=c.height=48;const g=c.getContext('2d');g.translate(24,24);if(rot)g.rotate(Math.PI/4);fxIconDraw(g,k,40);return ICONS[key]=c.toDataURL()}
function tileIconURL(e){const key='t_'+e;if(ICONS[key])return ICONS[key];const c=document.createElement('canvas');c.width=c.height=44;const g=c.getContext('2d');g.translate(22,22);g.scale(44/50,44/50);bShape(g,e);return ICONS[key]=c.toDataURL()}
function fxTargets(){const wr=$('#bwrap'),w=wr.getBoundingClientRect(),cen=(el,fx=.5,fy=.5)=>{if(!el)return null;const r=el.getBoundingClientRect();if(!r.width)return null;return[r.left-w.left+r.width*fx,r.top-w.top+r.height*fy]};
  const pb=$('#bpbar').parentNode,T={foe:cen($('#bsprite')),hp:cen(pb,.3),block:cen(pb,.85),score:cen($('#bebar').parentNode,.85)};
  for(const b of document.querySelectorAll('#bspirits .bsp'))T['sp:'+b.dataset.bsp]=cen(b.querySelector('img'));return T}
// cells: [[r,c,element]]; amt is split across the flights and taken off B.pend as each one lands
function fxLaunch(cells,to,ic,amt,kind,o={}){if(!B||!cells.length||!B.L)return false;const max=o.max||8;let cs=cells;if(cs.length>max){const st=cs.length/max;cs=Array.from({length:max},(_,i)=>cells[Math.floor(i*st)])}
  const grp={to,kind,g:o.g,n:cs.length,label:o.label,col:o.col||'#ffe9a8',big:o.big};
  if(kind==='ch')B.pend.ch[o.g]=(B.pend.ch[o.g]||0)+amt;else B.pend[kind]+=amt;
  const L=B.L,bc=$('#bcv').getBoundingClientRect(),w=$('#bwrap').getBoundingClientRect();let left=amt;const fr=o.from,cm=bCalm();
  cs.forEach(([r,c,e],i)=>{const a=i===cs.length-1?left:(kind==='ch'?amt/cs.length:Math.floor(amt/cs.length));left-=a;
    B.fl.push({sx:fr?fr[0]:bc.left-w.left+L.ox+(c+.5)*L.cs,sy:fr?fr[1]:bc.top-w.top+L.oy+(r+.5)*L.cs,to,ic,amt:a,grp,t:-i*(cm?.02:.035)-(o.delay||0),d:(.3+Math.random()*.08)*(cm?.6:1),bend:(Math.random()<.5?-1:1)*rnd(.15,.35),glow:e==='spark',col:o.col,sz:o.sz||1})});return true}
function fxSnd(k){B.sndCd=B.sndCd||{};if((B.sndCd[k]||0)>0)return;B.sndCd[k]=.06;sfx(k)}
function fxLand(f,T){const g=f.grp;if(g.kind==='ch')B.pend.ch[g.g]=Math.max(0,(B.pend.ch[g.g]||0)-f.amt);else B.pend[g.kind]=Math.max(0,B.pend[g.kind]-f.amt);g.n--;const p=T[f.to];
  if(f.to==='foe'){B.flash=.12;B.hitT=.16;fxSnd('fxhit')}else if(f.to==='hp')fxSnd('heal');else if(f.to==='block')fxSnd('clang');else if(f.to==='score'){B.flash=.1;fxSnd('tap')}else fxSnd('charge');
  if(p&&!S.set.lite)for(let k=0;k<5;k++)B.fxp.push({x:p[0],y:p[1],vx:rnd(-90,90),vy:rnd(-110,30),t:0,life:rnd(.25,.45),col:f.glow?'#ffe27a':(f.col||'#fff7d0')});
  if(g.n<=0&&g.label&&p)B.fxt.push({txt:g.label,x:p[0],y:p[1]-8,t:0,col:g.col,big:g.big});bHUD()}
function fxStep(dt){if(!B||!B.fl)return;let T=null;for(const f of B.fl){f.t+=dt;if(f.t>=f.d){f.done=1;fxLand(f,T||(T=fxTargets()))}}B.fl=B.fl.filter(f=>!f.done);
  for(const x of B.fxt)x.t+=dt;B.fxt=B.fxt.filter(x=>x.t<1);for(const p of B.fxp){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=dt*300}B.fxp=B.fxp.filter(p=>p.t<p.life);
  B.hitT=Math.max(0,(B.hitT||0)-dt);for(const k of['edge','clang','lunge'])if(B[k]>0)B[k]=Math.max(0,B[k]-dt);if(B.slash){B.slash.t+=dt;if(B.slash.t>.5)B.slash=null}if(B.ping){B.ping.t-=dt;if(B.ping.t<=0)B.ping=null}if(B.sndCd)for(const k in B.sndCd)B.sndCd[k]-=dt;
  if(B.resWait&&!B.fl.length){B.resWait=0;$('#bresult').hidden=false;rewardScan($('#bresult'))}}
function fxRender(){const cv=$('#bfx');if(!cv||!B)return;const wr=$('#bwrap'),W=wr.clientWidth,H=wr.clientHeight,dpr=Math.min(devicePixelRatio||1,2);
  if(cv.width!==Math.round(W*dpr)||cv.height!==Math.round(H*dpr)){cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr)}
  const g=cv.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,H);bAtkDraw(g,W,H);if(!B.fl.length&&!B.fxt.length&&!B.fxp.length)return;const T=fxTargets(),cs=B.L?B.L.cs:40;
  for(const f of B.fl){if(f.t<=0)continue;const p2=T[f.to];if(!p2)continue;
    const pos=k=>{const mx=(f.sx+p2[0])/2,my=(f.sy+p2[1])/2,dx=p2[0]-f.sx,dy=p2[1]-f.sy,cx=mx-dy*f.bend,cy=my+dx*f.bend,u=1-k;return[u*u*f.sx+2*u*k*cx+k*k*p2[0],u*u*f.sy+2*u*k*cy+k*k*p2[1]]};
    const k=Math.min(1,f.t/f.d),e=k*k,[x,y]=pos(e),[x2,y2]=pos(Math.min(1,e+.03));
    g.fillStyle=f.glow?'#ffe27a':(f.col||'#fff3c0');for(let j=3;j>=1;j--){const[tx,ty]=pos(Math.max(0,e-j*.06));g.globalAlpha=.22*(4-j)/3;g.beginPath();g.arc(tx,ty,cs*.06*(4-j)/3+1.5,0,7);g.fill()}g.globalAlpha=1;
    const s=cs*.52*(f.sz||1)*(1+.25*Math.sin(k*Math.PI));g.save();g.translate(x,y);
    if(f.glow){const rg=g.createRadialGradient(0,0,1,0,0,s*.9);rg.addColorStop(0,'rgba(255,230,120,.75)');rg.addColorStop(1,'rgba(255,230,120,0)');g.fillStyle=rg;g.beginPath();g.arc(0,0,s*.9,0,7);g.fill()}
    if(f.ic==='mote'){const rg=g.createRadialGradient(0,0,1,0,0,s*.45);rg.addColorStop(0,'#fff');rg.addColorStop(.35,f.col||'#cdb3ff');rg.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=rg;g.beginPath();g.arc(0,0,s*.45,0,7);g.fill()}
    else if(f.ic.startsWith('emoji:')){g.font=`${Math.round(s*1.05)}px system-ui`;g.textAlign='center';g.textBaseline='middle';g.fillText(f.ic.slice(6),0,0)}
    else{if(f.ic==='sword')g.rotate(Math.atan2(y2-y,x2-x)+Math.PI/2);fxIconDraw(g,f.ic,s)}
    g.restore()}
  for(const p of B.fxp){g.globalAlpha=Math.max(0,1-p.t/p.life);g.fillStyle=p.col;g.beginPath();g.arc(p.x,p.y,2.2,0,7);g.fill()}g.globalAlpha=1;
  g.textAlign='center';g.textBaseline='alphabetic';for(const x of B.fxt){g.globalAlpha=Math.max(0,Math.min(1,1.5-x.t*1.5));const sz=x.big?24:18;g.font=`900 ${sz}px system-ui`;g.lineWidth=4;g.strokeStyle='rgba(0,0,0,.75)';const yy=x.y-x.t*34;g.strokeText(x.txt,x.x,yy);g.fillStyle=x.col;g.fillText(x.txt,x.x,yy)}g.globalAlpha=1}
// Battle key: which tiles give which icon, plus the gear that enchants tiles.
function bLegend(){const el=$('#blegend');if(!el)return;const isB=B.mode==='battle';el.hidden=!isB;$('#bfoot .bnote').hidden=isB;if(!isB){el.innerHTML='';return}
  const T=e=>`<img src="${tileIconURL(e)}" alt="${ELN[e]}" title="${ELN[e]}">`,I=(k,rot)=>`<img src="${fxIconURL(k,rot)}" alt="${k}">`;
  const row=`<span>${T('wood')}${T('water')}${T('junk')}→${I('sword',1)}</span><span>${T('spark')}→${I('sword',1)}×2</span><span>${T('stone')}→${I('sword',1)}${I('shield')}</span><span>${T('moss')}→${I('heart')}</span>`;
  const gear=Object.entries(B.gear).map(([sl,id])=>`<span>${T(B.gearEl[sl])}→<b>${ITEMS[id].i}</b>${({weapon:'crit',shield:'block',body:'heal'})[sl]||''}</span>`).join('');
  el.innerHTML=`<div>${row}</div>${gear?`<div>${gear}</div>`:''}`}
function bHaul(pts,el,cas){if(!pts)return false;const cells=(B.clr||[]).filter(x=>x[2]===el||x[2]==='spark');return fxLaunch(cells,'score','emoji:'+ITEMS[B.N.item].i,pts,'score',{label:`+${pts}`,big:cas>0,max:6})}
/* --- player input --- */
const ezIO=k=>k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2,ezO=k=>1-(1-k)*(1-k),ezB=k=>1+2.70158*Math.pow(k-1,3)+1.70158*Math.pow(k-1,2);
// Swaps check their outcome first: a valid swap eases across (t.tw), an invalid one lunges 60% of the way and bounces home.
function bTrySwap(a,b){if(B.phase!=='idle'||B.done||B.rushing)return false;if(bLocked(bAt(...a))||bLocked(bAt(...b))){const t=bAt(...a),u=bAt(...b);for(const x of[t,u])if(x&&x.ob)x.sc=1.25;bFloat(t&&t.ob==='rot'||u&&u.ob==='rot'?'Rotted!':'Rooted!',a[1],a[0],'#c9b07a');sfx('no');return false}if(Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])!==1)return false;B.sel=null;B.drag=null;B.hintT=0;B.hint=null;
  const ta=bAt(...a),tb=bAt(...b);bSwapRaw(a,b);const ok=ta.sp==='orb'||tb.sp==='orb'||!!(ta.sp&&tb.sp)||bFind().length>0;
  if(ok){B.last=[a,b];for(const t of[ta,tb])t.tw={fx:t.x,fy:t.y,t:0,d:.12};B.phase='swap';sfx('swap')}
  else{bSwapRaw(a,b);const lunge=(t,p,q)=>t.tw={bonk:1,fx:t.x,fy:t.y,px:p[1]+(q[1]-p[1])*.6,py:p[0]+(q[0]-p[0])*.6,t:0,d:.26};lunge(ta,a,b);lunge(tb,b,a);B.phase='swapback';sfx('bonk')}
  return ok}
// Best hint: prefer swaps that make a special (Prism or bomb > line > plain), small random tie-break.
function bBestMove(){let best=null,bs=-1;for(const m of bAllMoves()){const[a,b]=m,ta=bAt(...a),tb=bAt(...b);let s;
    if((ta.sp&&tb.sp)||ta.sp==='orb'||tb.sp==='orb')s=8;
    else{bSwapRaw(a,b);const runs=bFind();bSwapRaw(a,b);s=0;const hc=new Map();for(const run of runs){s=Math.max(s,run.cells.length);for(const[r,c]of run.cells){const k=r*BN+c;hc.set(k,(hc.get(k)||0)+1)}}if([...hc.values()].some(v=>v>1))s=Math.max(s,5);s+=runs.length*.1;for(const run of runs){const m=bElMult(EL[run.t]);s+=m>1?.6:m<1?-.3:0}}
    s+=Math.random()*.05;if(s>bs){bs=s;best=m}}return best||bFindMove()}
function bLandFx(){if((B.landCd||0)>0)return;B.landCd=.05;sfx('land')}
function bCellAt(px,py){const L=B.L;const c=Math.floor((px-L.ox)/L.cs),r=Math.floor((py-L.oy)/L.cs);return r>=0&&c>=0&&r<BN&&c<BN?[r,c]:null}
/* --- clearing --- */
// o: {dl: Map cell key -> pop delay (s), boost: extra "fired" count for combos, fx: {sh,st,snd,word} combo feedback}.
// Line blasts travel: each cell pops LINE_STEP after the one before it, behind a rocket (B.rk).
const LINE_STEP=.025;
function bStartClear(runs,extra=[],o={}){const clear=new Set(),key=(r,c)=>r*BN+c,keep=new Set();const made=[];const dl=new Map(o.dl||[]);
  const piv=run=>{if(B.last){for(const p of B.last)if(run.cells.some(q=>q[0]===p[0]&&q[1]===p[1]))return p}return run.cells[run.cells.length>>1]};
  // specials born from big matches
  const hc=new Map();for(const run of runs)for(const[r,c]of run.cells){const k=key(r,c);hc.set(k,(hc.get(k)||0)|(run.d==='h'?1:2))}
  for(const[k,m]of hc)if(m===3){const r=(k/BN)|0,c=k%BN;made.push([r,c,'bomb'])}
  for(const run of runs){if(run.cells.length>=5)made.push([...piv(run),'orb']);else if(run.cells.length===4)made.push([...piv(run),run.d==='h'?'h':'v'])}
  // building a special: the other matched tiles pull into the pivot as they pop
  for(const[pr,pc]of made)for(const run of runs)if(run.cells.some(q=>q[0]===pr&&q[1]===pc))for(const[r,c]of run.cells){const t=B.grid[r][c];if(t&&(r!==pr||c!==pc))t.pull=[pr,pc]}
  for(const run of runs)for(const[r,c]of run.cells)clear.add(key(r,c));
  const runCells=new Set(clear);
  for(const k of[...clear]){const r=(k/BN)|0,c=k%BN;for(const[dr,dc]of[[1,0],[-1,0],[0,1],[0,-1]]){const t=bAt(r+dr,c+dc);if(t&&t.ob==='rot')clear.add(key(r+dr,c+dc))}}
  for(const[r,c]of extra)clear.add(key(r,c));
  const seen=new Set();for(const[r,c,sp]of made){const k=key(r,c);if(seen.has(k))continue;const t=B.grid[r][c];if(!t||t.sp)continue;seen.add(k);keep.add(k);clear.delete(k);t.newSp=sp}
  // chain existing specials
  const q=[...clear],fired=[];
  while(q.length){const k=q.pop();const r=(k/BN)|0,c=k%BN,t=B.grid[r][c];if(!t||!t.sp||t.fired)continue;t.fired=1;fired.push(t.sp);const od=dl.get(k)||0;
    const add=(rr,cc,d)=>{if(rr<0||cc<0||rr>=BN||cc>=BN)return;const kk=key(rr,cc);if(keep.has(kk)||clear.has(kk))return;clear.add(kk);dl.set(kk,d);q.push(kk)};
    if(t.sp==='h'){for(let x=0;x<BN;x++)add(r,x,od+Math.abs(x-c)*LINE_STEP);bRocket(r,c,'h',od)}else if(t.sp==='v'){for(let y=0;y<BN;y++)add(y,c,od+Math.abs(y-r)*LINE_STEP);bRocket(r,c,'v',od)}
    else if(t.sp==='bomb'){for(let y=-1;y<=1;y++)for(let x=-1;x<=1;x++)add(r+y,c+x,od+.05);B.parts.push({x:c,y:r,vx:0,vy:0,g:0,t:-od,life:.35,sh:'ring',col:'#fff3c0',r:.9})}
    else if(t.sp==='orb'){const ty=t.orbT??ri(0,5);for(let y=0;y<BN;y++)for(let x=0;x<BN;x++)if(B.grid[y][x].t===ty&&B.grid[y][x].sp!=='orb')add(y,x,od+.06+Math.hypot(y-r,x-c)*.02)}}
  for(const k of keep){const r=(k/BN)|0,c=k%BN,t=B.grid[r][c];t.sp=t.newSp;delete t.newSp;t.sc=1.6;bBurst(r,c,'#fff',10)}
  if(made.length){tip('specials');sfx('special')}
  if(B.theme==='mining')for(const k of[...clear]){const r=(k/BN)|0,c=k%BN,t=B.grid[r][c];if(t&&t.ob==='rich'){clear.delete(k);t.ob=null;t.sc=1.5;B.bonusItems=(B.bonusItems||0)+2;B.score+=25;bBurst(r,c,'#ffd84f',10);bFloat('Crack! +2',c,r,'#ffd84f')}}
  const counts={},ens=[];let spikes=0;B.clr=[];for(const k of clear){const r=(k/BN)|0,c=k%BN,t=B.grid[r][c];if(!t)continue;if(t.en)ens.push([t.en,r,c]);if(t.ob==='spike'&&runCells.has(k))spikes++;if(B.theme==='carpentry'&&r===B.saw&&EL[t.t]==='wood'){B.bonusItems=(B.bonusItems||0)+1;B.score+=20;bFloat('×3',c,r,'#ffe08a')}if(t.grow&&B.theme==='forage'&&EL[t.t]==='moss'){B.bonusItems=(B.bonusItems||0)+t.grow;B.score+=t.grow*12;bFloat('×'+(t.grow+1),c,r,'#ffd35a')}t.pop=.001;t.popD=dl.get(k)||0;if(t.ob==='rot'){bBurst(r,c,'#6a5a35',8);continue}const e=t.sp==='orb'?'spark':EL[t.t];counts[e]=(counts[e]||0)+1;B.clr.push([r,c,e]);if(t.popD>0)t.popE=e;else bPop(r,c,e)}
  if(B.phase==='idle'&&B.php<=0)bLose();
  if(fired.length&&!o.fx){B.shake=Math.min(.5,.18*fired.length);B.stop=Math.max(B.stop||0,Math.min(.09,.035+.02*fired.length));sfx(fired.includes('orb')?'rise':fired.includes('bomb')?'boom':'whoosh')}
  if(o.fx){const f=o.fx;B.shake=Math.max(B.shake,f.sh);B.stop=Math.max(B.stop||0,f.st);B.glow=Math.max(B.glow||0,f.glow||0);if(f.snd)sfx(f.snd);if(f.word)bFloat(f.word,3,BN/2-1.6,'#fff3c0',1);B.stat.combos=(B.stat.combos||0)+1}
  B.cleared+=clear.size;sfx('match',B.cascade);{let dom=null;for(const x in counts)if(!dom||counts[x]>counts[dom])dom=x;if(dom)sfx('mat',dom)}
  if(B.cascade>=3){const w=['','','','AMAZING!','INCREDIBLE!','GRUGTASTIC!'][Math.min(5,B.cascade)];bFloat(w,3,BN/2-1.3,'#ff9ad5',1);B.slow=.45;B.stop=Math.max(B.stop||0,.08);B.glow=.6;sfx('combo')}
  if(B.cascade>=1)bFloat(`Combo ×${B.cascade+1}!`,3,BN/2-.5,'#ffe08a',1);
  if(!B.rushing)B.stat.fired+=fired.length;B.stat.maxCas=Math.max(B.stat.maxCas,B.cascade+1);for(const[e,n]of Object.entries(counts))B.stat.el[e]=(B.stat.el[e]||0)+n;
  if(spikes&&B.mode==='battle'){let d=spikes*(2+Math.floor(B.F.lvl/4));const a=Math.min(B.block,d);B.block-=a;d-=a;B.php-=d;if(d>0){B.tookDmg=1;B.hurt=.3;bFloat(`spiked! -${d}`,1,BN-1.4,'#ff9a5a',1);sfx('hurt')}}
  B.onClear(counts,B.cascade,Math.min(4,fired.length+(o.boost||0)));for(const[sl,r,c]of ens)bGearFire(sl,r,c);if(ens.length)bHUD();B.phase='clear'}
function bRocket(r,c,d,delay=0,big=0){(B.rk||(B.rk=[])).push({r,c,d,t:-delay,big})}
/* --- special + special combos (PLAN_match3_feel.md Phase 3). Blasts centre on b, where the dragged tile landed. --- */
const bKind=t=>t.sp==='orb'?'orb':t.sp==='bomb'?'bomb':'line';
// feedback grows with power: shake, hit-stop, glow, sound and a word (the word carries the meaning, not the colour)
const COMBO_FX={cross:{sh:.35,st:.08,snd:'cross',word:'CROSS!'},bigcross:{sh:.45,st:.1,snd:'bigcross',word:'BIG CROSS!'},mega:{sh:.55,st:.12,snd:'mega',word:'MEGA BLAST!',glow:.4},
  lstorm:{sh:.6,st:.13,snd:'storm',glow:.5},bstorm:{sh:.65,st:.14,snd:'storm',glow:.5},wipe:{sh:.75,st:.18,snd:'wipe',word:'BOARD WIPE!',glow:1}};
const COMBO_BOOST={cross:2,bigcross:3,mega:3,wipe:4};
function bCombo(a,b,ta,tb){B.cascade=0;const ka=bKind(ta),kb=bKind(tb),[r,c]=b,dl=new Map(),key=(y,x)=>y*BN+x;
  if(ka==='orb'^kb==='orb'){const o=ka==='orb'?ta:tb;return bStorm(o===ta?a:b,o===ta?tb:ta)}
  const put=(y,x,d)=>{if(y<0||x<0||y>=BN||x>=BN)return;const k=key(y,x);if(!dl.has(k)||dl.get(k)>d)dl.set(k,d)};
  const row=y=>{if(y<0||y>=BN)return;for(let x=0;x<BN;x++)put(y,x,Math.abs(x-c)*LINE_STEP);bRocket(y,c,'h',0,1)};
  const col=x=>{if(x<0||x>=BN)return;for(let y=0;y<BN;y++)put(y,x,Math.abs(y-r)*LINE_STEP);bRocket(r,x,'v',0,1)};
  const ring=(n,col,gap)=>{for(let i=0;i<n;i++)B.parts.push({x:c,y:r,vx:0,vy:0,g:0,t:-i*gap,life:.55,sh:'ring',col,r:.6+i*.9})};
  ta.fired=tb.fired=1;put(a[0],a[1],0);put(r,c,0);let name;
  if(ka==='orb'){name='wipe';for(let y=0;y<BN;y++)for(let x=0;x<BN;x++)put(y,x,Math.hypot(y-r,x-c)*.035);ring(4,'#fff',.08);B.flash=.3}
  else if(ka==='line'&&kb==='line'){name='cross';row(r);col(c)}
  else if(ka==='bomb'&&kb==='bomb'){name='mega';for(let y=-2;y<=2;y++)for(let x=-2;x<=2;x++)put(r+y,c+x,Math.max(Math.abs(y),Math.abs(x))*.05);ring(2,'#fff3c0',.1);
    const sm=[];for(let y=-1;y<=1;y++)for(let x=-1;x<=1;x++)if(r+y>=0&&c+x>=0&&r+y<BN&&c+x<BN)sm.push([r+y,c+x]);B.after={cells:sm,o:{boost:1,fx:{sh:.4,st:.06,snd:'boom'}}}}
  else{name='bigcross';for(let d=-1;d<=1;d++){row(r+d);col(c+d)}}
  bStartClear([],[...dl.keys()].map(k=>[(k/BN)|0,k%BN]),{dl,boost:COMBO_BOOST[name],fx:COMBO_FX[name]});return name}
// Prism + line / bomb: every tile of the other special's colour turns into that special (beams show it), then they all fire one after another.
function bStorm(op,sp){const kind=bKind(sp),ty=sp.t,name=kind==='bomb'?'bstorm':'lstorm',list=[];sp.fired=0;B.grid[op[0]][op[1]].fired=1;
  for(let y=0;y<BN;y++)for(let x=0;x<BN;x++){const t=B.grid[y][x];if(t===sp){list.push([y,x]);continue}if(!t||t.sp||t.pop||t.ob==='rot'||t.t!==ty)continue;t.sp=kind==='bomb'?'bomb':(Math.random()<.5?'h':'v');t.sc=1.7;list.push([y,x])}
  list.sort((p,q)=>Math.hypot(p[0]-op[0],p[1]-op[1])-Math.hypot(q[0]-op[0],q[1]-op[1]));
  B.beams=list.map(([y,x])=>({r0:op[0],c0:op[1],r:y,c:x}));B.prime={cells:[op,...list],name};B.primeT=.5;B.phase='prime';
  bFloat(kind==='bomb'?'BOMB STORM!':'LINE STORM!',3,BN/2-1.6,'#fff3c0',1);sfx('prime');B.shake=.2;return name}
// Knockout: the final blow's icons fly in slow motion, the foe topples, then the result box opens.
function bWon(){if(B.won)return;B.won=true;B.koS=1.1;B.slow=Math.max(B.slow||0,.8);B.shake=Math.max(B.shake,.3)}
function bKO(){B.phase='ko';B.koT=0;B.flash=.3;B.hitT=.3;bFloat('K.O.!',3,BN/2-1,'#fff3c0',1);sfx('ko');bHUD()}
// Gruglin Rush: once a Focus or Workshop board reaches 3 stars, the moves left can be cashed in; each one fires a line blast on a random tile.
function bRushOn(){return!!B&&B.mode==='focus'&&!B.done&&!B.rushing&&B.score>=FOCUS_STARS[2]&&B.max-B.moves>0}
function bRush(){if(!bRushOn())return false;B.rushing=true;B.rush=-1;B.rushT=.45;B.sel=null;B.hint=null;B.drag=null;bFloat('GRUGLIN RUSH!',3,BN/2-1.2,'#ffe08a',1);sfx('rush');B.shake=.3;B.glow=.5;bHUD();return true}
function bRushFire(){B.rush--;const t=bPick(1)[0];let pos=null;if(t)for(let r=0;r<BN&&!pos;r++)for(let c=0;c<BN;c++)if(B.grid[r][c]===t){pos=[r,c];break}
  if(!pos){bEndTurn();return}t.sp=Math.random()<.5?'h':'v';t.sc=1.7;B.cascade=0;B.last=null;bStartClear([],[pos])}
function bCollapse(){for(let c=0;c<BN;c++){let w=BN-1;for(let r=BN-1;r>=0;r--){const t=B.grid[r][c];if(t&&!t.pop){B.grid[r][c]=null;B.grid[w][c]=t;w--}else B.grid[r][c]=null}
  let k=0;for(let r=w;r>=0;r--){const t=bTile();t.x=c;t.y=-1-k*1.05;k++;B.grid[r][c]=t}
  // columns start falling a beat apart, left to right, so the board ripples
  for(let r=0;r<BN;r++){const t=B.grid[r][c];if(Math.abs(t.y-r)>.01)t.wait=c*.018}}}
function bSwim(){const moved=new Set();for(let r=0;r<BN;r++)for(let c=0;c<BN;c++){const t=B.grid[r][c];if(!t||EL[t.t]!=='water'||t.sp||t.ob||moved.has(t.id))continue;
    let d=t.dir||1;if(c+d<0||c+d>=BN)d=-d;const n=B.grid[r][c+d];if(!n||EL[n.t]==='water'||bLocked(n)||n.sp==='orb'){t.dir=-d;continue}t.dir=d;moved.add(t.id);moved.add(n.id);bSwapRaw([r,c],[r,c+d])}
  B.afterSwim=true;B.phase='swim'}
function bEndTurn(){B.moves++;B.onTurn();if(!B.done&&!bHasMove())bShuffle();if(!B.done)bComboTip()}
// The first time two specials sit side by side, a one-time tip teaches combos and the pair wiggles toward each other.
function bComboTip(){if((S.tips||{}).combo||!S.set.tips)return null;for(let r=0;r<BN;r++)for(let c=0;c<BN;c++)for(const[dr,dc]of[[0,1],[1,0]]){const a=bAt(r,c),b=bAt(r+dr,c+dc);if(a&&b&&a.sp&&b.sp&&!bLocked(a)&&!bLocked(b)){B.hint=[[r,c],[r+dr,c+dc]];tip('combo');return B.hint}}return null}
function boardStep(dt){if(!B)return;B.time+=dt;fxStep(dt*(S.set.bspeed||1)*(B.koS>0?.4:1));if(B.koS>0)B.koS-=dt;if(B.stop>0){B.stop-=dt;return}if(B.slow>0){B.slow-=dt;dt*=.35}dt*=(S.set.bspeed||1)*(B.rushing?1.5:1);const sp=dt*11;
  B.landCd=Math.max(0,(B.landCd||0)-dt);
  if(B.drag&&(B.drag.rel||B.phase!=='idle')){B.drag.off*=Math.exp(-dt*22);if(B.drag.off<.01||B.phase!=='idle')B.drag=null}
  for(let r=0;r<BN;r++)for(let c=0;c<BN;c++){const t=B.grid[r][c];if(!t)continue;
    if(t.wait>0){t.wait-=dt;continue}
    if(t.tw){const w=t.tw;w.t+=dt;const k=Math.min(1,w.t/w.d);
      if(w.bonk){const o=.38;if(k<o){const e=ezO(k/o);t.x=w.fx+(w.px-w.fx)*e;t.y=w.fy+(w.py-w.fy)*e}else{const e=ezB((k-o)/(1-o));t.x=w.px+(c-w.px)*e;t.y=w.py+(r-w.py)*e}}
      else{const e=ezIO(k);t.x=w.fx+(c-w.fx)*e;t.y=w.fy+(r-w.fy)*e}
      if(k>=1){t.x=c;t.y=r;delete t.tw}}
    else{const dx=c-t.x,dy=r-t.y;if(Math.abs(dx)>.001)t.x+=Math.sign(dx)*Math.min(Math.abs(dx),sp*(B.phase==='swap'||B.phase==='swapback'?.8:1));
      if(Math.abs(dy)>.001){t.vy=(t.vy||0)+dt*40;const m=Math.max(sp*.6,t.vy*dt);t.y+=Math.sign(dy)*Math.min(Math.abs(dy),m);
        if(dy>0&&Math.abs(r-t.y)<=.001){t.y=r;if(t.vy>2){t.land=1;t.landA=Math.min(1,.45+t.vy/14);bLandFx()}}}else t.vy=0}
    if(t.land>0)t.land=Math.max(0,t.land-dt/.24);
    if(t.pop){if(t.popD>0){t.popD-=dt;if(t.popD<=0&&t.popE){bPop(r,c,t.popE);t.popE=null}}else t.pop+=dt*4.5}if(t.sc!==1)t.sc+=(1-t.sc)*Math.min(1,dt*10)}
  if(B.rk){for(const k of B.rk)k.t+=dt;B.rk=B.rk.filter(k=>k.t<BN*LINE_STEP+.25)}
  for(const p of B.parts){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=dt*(p.g??12);if(p.vr)p.rot+=p.vr*dt;if(p.sh==='moss')p.x+=Math.sin(p.t*10)*dt*.8}B.parts=B.parts.filter(p=>p.t<p.life);
  for(const x of B.texts)x.t+=dt;B.texts=B.texts.filter(x=>x.t<1.1);B.shake=Math.max(0,B.shake-dt);B.flash=Math.max(0,(B.flash||0)-dt);B.hurt=Math.max(0,(B.hurt||0)-dt);
  if(B.phase==='idle'&&!B.done&&!B.drag&&!B.rushing){B.hintT+=dt;if(B.hintT>5&&!B.hint)B.hint=bBestMove()}
  if(B.phase==='swap'&&bSettled()){const[a,b]=B.last,ta=bAt(...a),tb=bAt(...b);
    if(ta.sp&&tb.sp)bCombo(a,b,ta,tb);
    else if(ta.sp==='orb'||tb.sp==='orb'){const o=ta.sp==='orb'?ta:tb,other=o===ta?tb:ta;B.cascade=0;o.orbT=other.t;const op=o===ta?a:b;bStartClear([],[op])}
    else{const runs=bFind();if(runs.length){B.cascade=0;bStartClear(runs)}else{bSwapRaw(a,b);B.phase='swapback';sfx('no')}}}
  else if(B.phase==='swapback'&&bSettled())B.phase='idle';
  else if(B.phase==='clear'){let done=true;for(const row of B.grid)for(const t of row)if(t&&t.pop&&t.pop<1)done=false;if(done){bCollapse();B.phase='fall'}}
  else if(B.phase==='fall'&&bSettled()){B.cascade++;B.last=null;const runs=bFind();if(B.after){const x=B.after;B.after=null;bStartClear([],x.cells,x.o)}else if(runs.length)bStartClear(runs);
    else if(B.pendingTimber>0){B.pendingTimber--;let best=0,bn=-1;for(let r=0;r<BN;r++){const n=B.grid[r].filter(t=>EL[t.t]==='wood').length;if(n>bn){bn=n;best=r}}
      B.bonusItems=(B.bonusItems||0)+3;B.score+=60;B.shake=.45;bFloat('TIMBER!',3,best,'#ffe08a',1);sfx('boom');bStartClear([],Array.from({length:BN},(_,c)=>[best,c]))}
    else{B.phase='idle';if(B.afterSwim)B.afterSwim=false;else bEndTurn()}}
  else if(B.phase==='prime'){B.primeT-=dt;if(B.primeT<=0){const P=B.prime;B.prime=null;B.beams=null;bStartClear([],P.cells,{dl:P.cells.map(([y,x],i)=>[y*BN+x,i*.045]),boost:4,fx:COMBO_FX[P.name]})}}
  else if(B.phase==='ko'&&!B.fl.length){B.koT=(B.koT||0)+dt;if(B.koT>=.9)bWin()}
  else if(B.phase==='swim'&&bSettled()){const runs=bFind();if(runs.length){B.cascade=0;B.last=null;bFloat('Splash!',3,3,'#bfe8ff');bStartClear(runs)}else{B.afterSwim=false;B.phase='idle'}}
  if(B.rushing&&B.phase==='idle'&&!B.done){if(B.rush<0)B.rush=B.max-B.moves;B.rushT=(B.rushT||0)-dt;if(B.rush<=0)bFocusEnd();else if(B.rushT<=0){B.rushT=.08;bRushFire()}}
  if(B.mode==='battle'&&!B.done)for(const g of S.party)if((B.charge[g]||0)-(B.pend.ch[g]||0)>=.999&&!B.ready[g]){B.ready[g]=1;sfx('tip')}}
/* --- drawing --- */
const THEME={
  woodcut:{tgt:'Logs',n:{wood:'Log',stone:'Rock',water:'Bluebell',moss:'Leaf',junk:'Bramble Berry',spark:'Golden Acorn'},mech:'every 12 Logs fells a tree'},
  mining:{tgt:'Ore',n:{stone:'Ore',wood:'Mine Beam',water:'Crystal',moss:'Lichen',junk:'Amethyst',spark:'Gold Nugget'},mech:'rich ore takes 2 hits'},
  fishing:{tgt:'Fish',n:{water:'Fish',wood:'Driftwood',stone:'Pebble',moss:'Lily Pad',junk:'Old Boot',spark:'Golden Lure'},mech:'fish swim each turn'},
  forage:{tgt:'Herbs',n:{moss:'Herb',wood:'Twig',stone:'Snail Shell',water:'Dewdrop',junk:'Berry',spark:'Sunbloom'},mech:'herbs grow if you wait'}};
Object.assign(THEME,{
  smelt:{tgt:'Ore',n:{stone:'Ore',spark:'Ember',water:'Quench',wood:'Bellows',moss:'Flux',junk:'Slag'},mech:'keep the heat in the sweet spot'},
  cooking:{tgt:'Fish',n:{water:'Fish',moss:'Herb',wood:'Root',stone:'Salt',junk:'Spice',spark:'Flame'},mech:'fill orders before they burn'},
  carpentry:{tgt:'Planks',n:{wood:'Plank',stone:'Nail',water:'Varnish',moss:'Sawdust',junk:'Sawblade',spark:'Golden Grain'},mech:'planks on the saw line count triple'},
  tinker:{tgt:'Cogs',n:{junk:'Cog',stone:'Bolt',wood:'Spring',water:'Oil',moss:'Wire',spark:'Spark'},mech:'follow the blueprint'}});
// how refine tiles are drawn: [art set or null for base, shape element]; colors always follow the tile's own element
const RART={smelt:{stone:['mining','stone'],spark:['x','ember'],water:[null,'water'],wood:['mining','wood'],moss:['mining','moss'],junk:['mining','junk']},
  cooking:{water:['fishing','water'],moss:['forage','moss'],wood:['forage','wood'],stone:['mining','water'],junk:['forage','junk'],spark:['x','flame']},
  carpentry:{wood:['x','plank'],stone:['x','nail'],water:[null,'water'],moss:['mining','moss'],junk:[null,'junk'],spark:[null,'spark']},
  tinker:{junk:[null,'junk'],stone:[null,'stone'],wood:['x','spring'],water:[null,'water'],moss:['x','wire'],spark:[null,'spark']}};
function bDrawThemed(g,sk,e,t,tm){const a=RART[sk]&&RART[sk][e];if(!a)return bThemed(g,sk,e,t,tm);const[set,shape]=a;
  if(set===null)return bShape(g,shape,e);if(set!=='x')return bThemed(g,set,shape,t,tm,e);
  const[c1,c2]=ELC[e],O='rgba(20,14,8,.85)';g.lineWidth=2.4;g.strokeStyle=O;g.beginPath();
  if(shape==='ember'){g.fillStyle='#2a2420';g.moveTo(-16,8);g.quadraticCurveTo(-18,-10,-2,-15);g.quadraticCurveTo(16,-14,17,4);g.quadraticCurveTo(12,16,-2,15);g.closePath();g.fill();g.stroke();g.strokeStyle='rgba(120,50,20,.8)';g.lineWidth=2;g.beginPath();g.moveTo(-10,2);g.lineTo(-2,-4);g.lineTo(4,4);g.lineTo(11,-3);g.moveTo(-4,10);g.lineTo(3,6);g.stroke()}
  else if(shape==='flame'){g.fillStyle='#ff7a2a';g.moveTo(0,-20);g.bezierCurveTo(14,-6,16,6,10,14);g.quadraticCurveTo(0,20,-10,14);g.bezierCurveTo(-16,6,-10,-4,0,-20);g.fill();g.stroke();g.fillStyle=c1;g.beginPath();g.moveTo(0,-8);g.bezierCurveTo(7,0,8,6,4,11);g.quadraticCurveTo(0,14,-4,11);g.bezierCurveTo(-8,6,-5,0,0,-8);g.fill()}
  else if(shape==='plank'){g.fillStyle=c1;g.rect(-20,-10,40,20);g.fill();g.stroke();g.strokeStyle=c2;g.lineWidth=1.4;g.beginPath();g.moveTo(-16,-4);g.bezierCurveTo(-6,-8,4,0,16,-4);g.moveTo(-16,4);g.bezierCurveTo(-4,0,6,8,16,4);g.stroke();g.beginPath();g.ellipse(4,0,3,2,0,0,7);g.stroke()}
  else if(shape==='nail'){g.save();g.rotate(-.7);g.fillStyle=c1;g.rect(-3,-12,6,28);g.fill();g.stroke();g.beginPath();g.ellipse(0,-14,10,4,0,0,7);g.fill();g.stroke();g.beginPath();g.moveTo(-3,16);g.lineTo(0,22);g.lineTo(3,16);g.closePath();g.fill();g.stroke();g.restore()}
  else if(shape==='spring'){g.strokeStyle=O;g.lineWidth=6;const path=()=>{g.beginPath();for(let k=0;k<=40;k++){const y=-17+k*.85,x=Math.sin(k*.75)*12;k?g.lineTo(x,y):g.moveTo(x,y)}g.stroke()};path();g.strokeStyle=c1;g.lineWidth=3.5;path()}
  else if(shape==='wire'){g.strokeStyle=O;g.lineWidth=7;g.beginPath();g.arc(0,0,13,.3,Math.PI*1.8);g.stroke();g.strokeStyle=c1;g.lineWidth=4.5;g.stroke();g.fillStyle='#e0823f';g.beginPath();g.arc(Math.cos(.3)*13,Math.sin(.3)*13,3,0,7);g.fill();g.stroke()}}
const tName=(e,sk)=>sk&&THEME[sk]?THEME[sk].n[e]:ELN[e];
function bThemed(g,sk,e,t,tm,ce){const[c1,c2]=ELC[ce||e];const O='rgba(20,14,8,.85)';g.lineWidth=2.4;g.strokeStyle=O;g.fillStyle=c1;const P=()=>{g.fill();g.stroke()};g.beginPath();
  const leaf=(x,y,r,a)=>{g.save();g.translate(x,y);g.rotate(a);g.beginPath();g.ellipse(0,0,r,r*.45,0,0,7);g.fillStyle=ELC.moss[0];g.fill();g.stroke();g.restore()};
  const berries=()=>{for(const[a,b]of[[-6,4],[6,4],[0,-5]]){g.beginPath();g.arc(a,b,8,0,7);g.fillStyle=c1;g.fill();g.stroke();g.fillStyle='rgba(255,255,255,.4)';g.beginPath();g.arc(a-2.5,b-2.5,2.2,0,7);g.fill()}leaf(9,-13,6,-.6)};
  if(sk==='woodcut'){
    if(e==='wood'){g.roundRect?g.roundRect(-20,-11,36,22,10):g.rect(-20,-11,36,22);P();g.fillStyle='#e2b47a';g.beginPath();g.ellipse(15,0,6,11,0,0,7);g.fill();g.stroke();g.strokeStyle=c2;g.lineWidth=1.4;g.beginPath();g.ellipse(15,0,3,6,0,0,7);g.stroke();g.beginPath();g.moveTo(-14,-4);g.lineTo(4,-4);g.moveTo(-10,4);g.lineTo(6,4);g.stroke();return}
    if(e==='stone'){g.moveTo(-17,8);g.quadraticCurveTo(-19,-10,-4,-15);g.quadraticCurveTo(14,-17,18,2);g.quadraticCurveTo(14,15,-2,15);g.quadraticCurveTo(-14,16,-17,8);P();g.fillStyle='rgba(255,255,255,.35)';g.beginPath();g.ellipse(-4,-8,7,3,-.3,0,7);g.fill();return}
    if(e==='water'){g.strokeStyle='#3f8a32';g.lineWidth=2.4;g.beginPath();g.moveTo(0,18);g.quadraticCurveTo(-2,4,6,-14);g.stroke();g.strokeStyle=O;g.fillStyle=c1;g.beginPath();g.moveTo(-14,-2);g.quadraticCurveTo(-12,-18,2,-18);g.quadraticCurveTo(14,-16,14,-2);g.lineTo(9,2);g.lineTo(5,-3);g.lineTo(0,3);g.lineTo(-5,-3);g.lineTo(-9,2);g.closePath();P();return}
    if(e==='junk'){berries();return}
    if(e==='spark'){g.ellipse(0,5,12,13,0,0,7);P();g.fillStyle='#8a5a1a';g.beginPath();g.ellipse(0,-7,15,7,0,Math.PI,0);g.lineTo(15,-5);g.lineTo(-15,-5);g.closePath();g.fill();g.stroke();g.fillStyle='rgba(255,255,255,.5)';g.beginPath();g.ellipse(-4,4,3,6,0,0,7);g.fill();return}}
  if(sk==='mining'){
    if(e==='stone'){for(let k=0;k<7;k++){const a=k/7*Math.PI*2,r=k%2?17:20;g.lineTo(Math.cos(a)*r,Math.sin(a)*r)}g.closePath();P();for(const[a,b]of[[-7,-5],[6,-8],[3,6],[-6,8],[9,3]]){g.fillStyle='#e0823f';g.beginPath();g.arc(a,b,2.8,0,7);g.fill()}
      return}
    if(e==='wood'){g.rect(-18,-9,36,18);P();g.fillStyle=c2;for(const x of[-13,13])for(const y of[-4,4]){g.beginPath();g.arc(x,y,1.8,0,7);g.fill()}return}
    if(e==='water'){for(const[x,h,w]of[[-8,24,7],[3,32,9],[12,20,6]]){g.beginPath();g.moveTo(x,16);g.lineTo(x-w,16-h*.35);g.lineTo(x,16-h);g.lineTo(x+w,16-h*.35);g.closePath();g.fillStyle=c1;g.fill();g.stroke()}g.fillStyle='rgba(255,255,255,.55)';g.beginPath();g.moveTo(1,-12);g.lineTo(4,-4);g.lineTo(1,-2);g.fill();return}
    if(e==='moss'){g.moveTo(-16,6);for(let k=0;k<9;k++){const a=Math.PI+k/8*Math.PI;g.quadraticCurveTo(Math.cos(a-.2)*22,Math.sin(a-.2)*16-2,Math.cos(a)*16,Math.sin(a)*13)}g.closePath();P();for(const[a,b]of[[-7,-3],[4,-6],[8,2]]){g.fillStyle=c2;g.beginPath();g.arc(a,b,2.5,0,7);g.fill()}return}
    if(e==='junk'){g.moveTo(0,-19);g.lineTo(15,-8);g.lineTo(15,8);g.lineTo(0,19);g.lineTo(-15,8);g.lineTo(-15,-8);g.closePath();P();g.fillStyle='rgba(255,255,255,.35)';g.beginPath();g.moveTo(0,-19);g.lineTo(15,-8);g.lineTo(0,-2);g.lineTo(-15,-8);g.closePath();g.fill();return}
    if(e==='spark'){g.moveTo(-15,6);g.quadraticCurveTo(-18,-10,-4,-14);g.quadraticCurveTo(10,-18,16,-4);g.quadraticCurveTo(18,12,2,14);g.quadraticCurveTo(-10,16,-15,6);P();g.fillStyle='rgba(255,255,255,.6)';g.beginPath();g.arc(-5,-5,3,0,7);g.arc(6,3,2,0,7);g.fill();return}}
  if(sk==='fishing'){
    if(e==='water'){g.save();if(t&&t.dir<0)g.scale(-1,1);g.ellipse(-2,0,15,10,0,0,7);P();g.beginPath();g.moveTo(11,0);g.lineTo(21,-9);g.lineTo(21,9);g.closePath();g.fillStyle=c2;g.fill();g.stroke();g.fillStyle='#fff';g.beginPath();g.arc(-9,-2,3,0,7);g.fill();g.fillStyle='#111';g.beginPath();g.arc(-10,-2,1.5,0,7);g.fill();g.strokeStyle=c2;g.lineWidth=1.5;g.beginPath();g.moveTo(0,-8);g.quadraticCurveTo(3,0,0,8);g.stroke();g.restore();return}
    if(e==='wood'){g.lineWidth=7;g.strokeStyle=O;g.beginPath();g.moveTo(-18,10);g.quadraticCurveTo(-4,-2,6,2);g.quadraticCurveTo(12,4,18,-10);g.stroke();g.lineWidth=4.5;g.strokeStyle=c1;g.stroke();g.lineWidth=2;g.beginPath();g.moveTo(-4,2);g.lineTo(-8,-10);g.strokeStyle=O;g.stroke();return}
    if(e==='stone'){g.ellipse(0,2,17,12,-.2,0,7);P();g.fillStyle='rgba(255,255,255,.4)';g.beginPath();g.ellipse(-5,-3,6,3,-.2,0,7);g.fill();return}
    if(e==='moss'){g.arc(0,0,18,.5,Math.PI*2-.1);g.lineTo(0,0);g.closePath();P();g.strokeStyle=c2;g.lineWidth=1.5;g.beginPath();for(const a of[1.6,2.6,3.6,4.6,5.6]){g.moveTo(0,0);g.lineTo(Math.cos(a)*15,Math.sin(a)*15)}g.stroke();return}
    if(e==='junk'){g.moveTo(-8,-18);g.lineTo(6,-18);g.lineTo(6,2);g.quadraticCurveTo(18,2,18,12);g.lineTo(18,16);g.lineTo(-10,16);g.lineTo(-10,-4);g.closePath();P();g.strokeStyle=c2;g.lineWidth=1.6;g.beginPath();g.moveTo(-8,-8);g.lineTo(6,-8);g.moveTo(-10,10);g.lineTo(18,10);g.stroke();return}
    if(e==='spark'){g.ellipse(0,-2,9,15,.4,0,7);P();g.fillStyle='#e8e8f0';g.beginPath();g.arc(-6,13,3,0,7);g.fill();g.stroke();g.strokeStyle=O;g.lineWidth=1.6;g.beginPath();g.moveTo(-7,16);g.quadraticCurveTo(-12,20,-4,20);g.stroke();return}}
  if(sk==='forage'){
    if(e==='moss'){const gs=t?(t.grow||0):0;g.strokeStyle='#3f8a32';g.lineWidth=2.6;g.beginPath();g.moveTo(0,18);g.lineTo(0,-2-gs*4);g.stroke();g.strokeStyle=O;g.lineWidth=2;
      leaf(-8,4,9+gs*2,-.5);leaf(8,2,9+gs*2,.5);if(gs>=1)leaf(0,-8-gs*2,8,-1.5);
      if(gs>0){g.fillStyle='rgba(20,14,8,.8)';g.beginPath();g.arc(14,14,7,0,7);g.fill();g.fillStyle='#ffe08a';g.font='bold 10px system-ui';g.textAlign='center';g.textBaseline='middle';g.fillText('×'+(gs+1),14,14.5);g.textBaseline='alphabetic'}return}
    if(e==='wood'){g.lineWidth=6;g.strokeStyle=O;g.beginPath();g.moveTo(-14,16);g.lineTo(4,-4);g.lineTo(14,-16);g.moveTo(4,-4);g.lineTo(-6,-16);g.stroke();g.lineWidth=3.6;g.strokeStyle=c1;g.stroke();return}
    if(e==='stone'){g.arc(0,0,17,0,7);P();g.strokeStyle=c2;g.lineWidth=2;g.beginPath();for(let a=0;a<12;a+=.3){const r=14-a*1.1;g.lineTo(Math.cos(a)*r,Math.sin(a)*r)}g.stroke();return}
    if(e==='junk'){berries();return}
    if(e==='spark'){for(let k=0;k<8;k++){const a=k/8*Math.PI*2;g.beginPath();g.ellipse(Math.cos(a)*10,Math.sin(a)*10,7,4,a,0,7);g.fillStyle=c1;g.fill();g.stroke()}g.fillStyle='#ff9a3a';g.beginPath();g.arc(0,0,6,0,7);g.fill();g.stroke();return}}
  bShape(g,e)}
/* ---- G4b: tiles as materials (PLAN_polish.md G4, notes/ui.md "Board tiles and tags (G4b)") ----
   The six silhouettes stay exactly as before (shape carries the element for colour-blind play). Each is a material:
   a drop shadow, light from the top left, a detail (wood grain rings, stone facets, a water sheen, moss veins, a junk
   cog's hub, a spark's hot core) and a chunky ink outline (Andy's B). Themed boards get the same pass over their own art.
   Every tile is drawn once per board size, theme and look into a canvas (TC) and blitted each frame. */
const TINK='#24160c',TLW=2.7,TSPAN=54;let TILE_RAW=false,TC=null;
function tilePath(g,e){g.beginPath();
  if(e==='wood'){g.roundRect?g.roundRect(-17,-17,34,34,9):g.rect(-17,-17,34,34)}
  else if(e==='stone'){for(let k=0;k<6;k++){const a=k/6*Math.PI*2-Math.PI/2;g.lineTo(Math.cos(a)*19,Math.sin(a)*19)}g.closePath()}
  else if(e==='water'){g.moveTo(0,-20);g.bezierCurveTo(10,-6,15,2,15,8);g.arc(0,8,15,0,Math.PI);g.bezierCurveTo(-15,2,-10,-6,0,-20);g.closePath()}
  else if(e==='moss'){g.moveTo(-15,15);g.quadraticCurveTo(-18,-14,15,-16);g.quadraticCurveTo(16,14,-15,15);g.closePath()}
  else if(e==='junk'){for(let k=0;k<16;k++){const a=k/16*Math.PI*2,rr=k%2?13:18;g.lineTo(Math.cos(a)*rr,Math.sin(a)*rr)}g.closePath()}
  else{for(let k=0;k<10;k++){const a=k/10*Math.PI*2-Math.PI/2,rr=k%2?8.5:20;g.lineTo(Math.cos(a)*rr,Math.sin(a)*rr)}g.closePath()}}
// the base six as materials; ce colours the shape as another element (refine boards). TILE_RAW (themed cache builds)
// leaves the shadow and light to the shared pass in tileBuild.
function bShape(g,e,ce){const[c1,c2]=ELC[ce||e];
  if(!TILE_RAW){g.save();g.translate(1.2,3);tilePath(g,e);g.fillStyle='rgba(0,0,0,.4)';g.fill();g.restore()}
  g.save();tilePath(g,e);g.fillStyle=c1;g.fill();g.clip();
  if(!TILE_RAW){const gr=g.createLinearGradient(-18,-20,16,20);gr.addColorStop(0,'rgba(255,252,235,.5)');gr.addColorStop(.42,'rgba(255,255,255,0)');gr.addColorStop(1,c2);g.fillStyle=gr;g.fillRect(-24,-24,48,48)}
  g.strokeStyle=c2;g.lineWidth=1.7;g.lineCap='round';
  if(e==='wood'){g.beginPath();g.arc(1,1,11,0,7);g.stroke();g.beginPath();g.arc(1,1,6,0,7);g.stroke();g.fillStyle=c2;g.beginPath();g.arc(1.5,1.5,2,0,7);g.fill();g.beginPath();g.moveTo(4,-4);g.lineTo(11,-11);g.stroke()}
  else if(e==='stone'){g.fillStyle='rgba(255,255,255,.38)';g.beginPath();g.moveTo(0,-19);g.lineTo(16.5,-9.5);g.lineTo(0,0);g.lineTo(-16.5,-9.5);g.closePath();g.fill();g.fillStyle='rgba(0,0,0,.16)';g.beginPath();g.moveTo(0,0);g.lineTo(16.5,-9.5);g.lineTo(16.5,9.5);g.lineTo(0,19);g.closePath();g.fill();g.beginPath();g.moveTo(-6,4);g.lineTo(-2,9);g.lineTo(-5,13);g.stroke()}
  else if(e==='water'){g.fillStyle='rgba(255,255,255,.7)';g.beginPath();g.ellipse(-6,5,3,6,-.4,0,7);g.fill();g.strokeStyle='rgba(255,255,255,.45)';g.lineWidth=2;g.beginPath();g.arc(0,8,9,.2,1.2);g.stroke()}
  else if(e==='moss'){g.beginPath();g.moveTo(-12,12);g.quadraticCurveTo(0,-2,12,-13);g.stroke();for(const s of[-1,1])for(const q of[.3,.55,.8]){const x=-12+24*q,y=12-25*q;g.beginPath();g.moveTo(x,y);g.lineTo(x+s*5-3,y+s*5-3);g.stroke()}}
  else if(e==='junk'){g.fillStyle=c2;g.beginPath();g.arc(0,0,6,0,7);g.fill();g.fillStyle='rgba(255,255,255,.45)';g.beginPath();g.arc(0,0,2.4,0,7);g.fill();g.strokeStyle='rgba(255,255,255,.32)';g.beginPath();g.arc(0,0,10,3.6,5);g.stroke()}
  else{const h=g.createRadialGradient(-1,-1,0,-1,-1,8);h.addColorStop(0,'rgba(255,255,235,.95)');h.addColorStop(1,'rgba(255,240,170,0)');g.fillStyle=h;g.beginPath();g.arc(-1,-1,8,0,7);g.fill();g.fillStyle='#fffbe6';g.beginPath();g.arc(-1,-1,3,0,7);g.fill()}
  g.restore();tilePath(g,e);g.lineJoin='round';g.strokeStyle=TINK;g.lineWidth=TLW;g.stroke()}
function bRotArt(g){g.fillStyle='#4a3a28';g.strokeStyle=TINK;g.lineWidth=TLW;g.beginPath();g.roundRect?g.roundRect(-19,-19,38,38,8):g.rect(-19,-19,38,38);g.fill();g.stroke();g.fillStyle='#6a5a35';for(const[a,b,r]of[[-8,-6,5],[6,4,6],[-4,9,3.5]]){g.beginPath();g.arc(a,b,r,0,7);g.fill()}g.fillStyle='#b8ff7a';g.beginPath();g.arc(-7,-7,1.6,0,7);g.arc(-1,-7,1.6,0,7);g.fill()}
// which cached look a tile uses: 0-5 its element, 6 rot, 7 a fish swimming left, 8-9 a herb grown once or twice
function tileIdx(t){if(t.ob==='rot')return 6;const th=B.theme;if(!th)return t.t;if(th==='fishing'&&t.t===2&&t.dir<0)return 7;if(th==='forage'&&t.t===3&&t.grow>0)return 7+Math.min(2,t.grow);return t.t}
const TFAKE={t:0,dir:1,grow:0,id:0};
// draw one look into a canvas px wide covering TSPAN units. Themed art: shadow, a thicker ink edge and the light, from its own alpha.
function tileBuild(idx,px,th){const c=document.createElement('canvas');c.width=c.height=px;const g=c.getContext('2d'),k=px/TSPAN;g.setTransform(k,0,0,k,px/2,px/2);
  if(idx===6){g.save();g.translate(1.2,3);g.fillStyle='rgba(0,0,0,.4)';g.beginPath();g.roundRect?g.roundRect(-19,-19,38,38,8):g.rect(-19,-19,38,38);g.fill();g.restore();bRotArt(g);return c}
  const e=EL[idx<6?idx:idx===7?2:3];if(!th){bShape(g,e);return c}
  const a=document.createElement('canvas');a.width=a.height=px;const ag=a.getContext('2d');ag.setTransform(k,0,0,k,px/2,px/2);
  TFAKE.t=EL.indexOf(e);TFAKE.dir=idx===7?-1:1;TFAKE.grow=idx>=8?idx-7:0;TILE_RAW=true;try{bDrawThemed(ag,th,e,TFAKE,null)}finally{TILE_RAW=false}
  ag.setTransform(1,0,0,1,0,0);ag.globalCompositeOperation='source-atop';const gr=ag.createLinearGradient(px*.12,px*.1,px*.85,px*.9);gr.addColorStop(0,'rgba(255,252,235,.42)');gr.addColorStop(.45,'rgba(255,255,255,0)');gr.addColorStop(1,'rgba(0,0,0,.3)');ag.fillStyle=gr;ag.fillRect(0,0,px,px);
  const s=document.createElement('canvas');s.width=s.height=px;const sg=s.getContext('2d');sg.drawImage(a,0,0);sg.globalCompositeOperation='source-in';
  sg.fillStyle='rgba(0,0,0,.4)';sg.fillRect(0,0,px,px);g.setTransform(1,0,0,1,0,0);g.drawImage(s,1.2*k,3*k);
  sg.fillStyle=TINK;sg.fillRect(0,0,px,px);const d=1.1*k;for(let i=0;i<8;i++){const an=i/8*Math.PI*2;g.drawImage(s,Math.cos(an)*d,Math.sin(an)*d)}
  g.drawImage(a,0,0);return c}
function tileCache(cs,dpr){const px=Math.ceil(cs*dpr*TSPAN/50),th=B.theme||'';if(!TC||TC.px!==px||TC.th!==th)TC={px,th,a:[],gear:{},tray:null,ts:0};return TC}
function tileArt(idx){return TC.a[idx]||(TC.a[idx]=tileBuild(idx,TC.px,TC.th))}
// what moves on a themed tile, drawn over the cached look each frame: rich ore's glint, an ember's glow, a full bloom's petals
function tileLive(g,t,tm){const th=B.theme;
  if(th==='mining'&&t.t===1&&t.ob==='rich'){const p=.6+.4*Math.sin(tm*5+t.id*7);g.globalAlpha=p;g.strokeStyle='#ffd75a';g.lineWidth=3;g.beginPath();g.arc(0,0,23,0,7);g.stroke();g.globalAlpha=1;g.fillStyle='#fff7c0';for(let i=0;i<3;i++){g.beginPath();g.arc(RICH_P[i*2],RICH_P[i*2+1],2+p,0,7);g.fill()}}
  else if(th==='smelt'&&t.t===5){const p=.6+.4*Math.sin(tm*5+t.id*9);g.globalAlpha=p;g.strokeStyle=p>.8?'#ffd25a':'#ffa83a';g.lineWidth=2.4;g.beginPath();g.moveTo(-10,2);g.lineTo(-2,-4);g.lineTo(4,4);g.lineTo(11,-3);g.moveTo(-4,10);g.lineTo(3,6);g.stroke();g.globalAlpha=1}
  else if(th==='forage'&&t.t===3&&t.grow>=2){g.fillStyle='#ffd35a';g.strokeStyle=TINK;g.lineWidth=1.2;for(let k=0;k<5;k++){const a=k/5*Math.PI*2+(bCalm()?0:tm);g.beginPath();g.arc(Math.cos(a)*5,-16+Math.sin(a)*5,3.5,0,7);g.fill();g.stroke()}g.fillStyle='#ff9a3a';g.beginPath();g.arc(0,-16,3,0,7);g.fill();g.stroke()}}
const RICH_P=[-12,-14,14,-10,10,14];
// the wooden tray with a socket per cell, drawn once per size
function trayBuild(size,cs,dpr){const c=document.createElement('canvas');c.width=c.height=Math.round(size*dpr);const g=c.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);
  g.fillStyle='#3a2612';g.beginPath();g.roundRect(0,0,size,size,14);g.fill();const w=g.createLinearGradient(0,0,0,size);w.addColorStop(0,'#9a6a3a');w.addColorStop(1,'#6a4422');g.fillStyle=w;g.beginPath();g.roundRect(1.5,1.5,size-3,size-4,12);g.fill();
  g.strokeStyle='rgba(36,22,12,.22)';g.lineWidth=1;for(let i=1;i<9;i++){const y=size*i/9+Math.sin(i*2.3)*3;g.beginPath();g.moveTo(3,y);g.bezierCurveTo(size*.3,y-3,size*.6,y+3,size-3,y);g.stroke()}
  const r=Math.max(3,cs*.18);for(let j=0;j<BN;j++)for(let i=0;i<BN;i++){const x=4+i*cs+1.5,y=4+j*cs+1.5,s=cs-3;
    g.fillStyle=(i+j)%2?'#24352a':'#2b3d30';g.beginPath();g.roundRect(x,y,s,s,r);g.fill();
    g.save();g.clip();g.fillStyle='rgba(0,0,0,.38)';g.fillRect(x,y,s,Math.max(2,cs*.07));g.fillRect(x,y,Math.max(1.5,cs*.045),s);g.fillStyle='rgba(255,236,200,.07)';g.fillRect(x,y+s-2,s,2);g.restore()}
  g.strokeStyle=TINK;g.lineWidth=2;g.beginPath();g.roundRect(1,1,size-2,size-2,14);g.stroke();return c}
function bDrawTile(g,t,x,y,cs,tm,fx){g.save();g.translate(x,y);
  if(fx){if(fx.lift>.01){g.fillStyle=`rgba(0,0,0,${.32*fx.lift})`;g.beginPath();g.ellipse(0,cs*.34,cs*.33,cs*.09,0,0,7);g.fill()}
    g.translate(0,(1-fx.sy)*cs*.42-fx.lift*cs*.09);if(fx.rot)g.rotate(fx.rot);g.scale(fx.sx,fx.sy)}
  const s=cs/50*(t.sc||1)*(t.pop?1+t.pop*.5:1);g.scale(s,s);if(t.pop)g.globalAlpha=Math.max(0,1-t.pop);
  if(t.ob==='rot'){g.drawImage(tileArt(6),-27,-27,54,54);g.restore();return}
  if(t.sp==='orb'){const gr=g.createRadialGradient(-5,-6,2,0,0,20);gr.addColorStop(0,'#fff');gr.addColorStop(.5,`hsl(${(tm*120)%360},90%,65%)`);gr.addColorStop(1,`hsl(${(tm*120+180)%360},80%,45%)`);g.fillStyle=gr;g.strokeStyle='rgba(20,14,8,.85)';g.lineWidth=2.4;g.beginPath();g.arc(0,0,19,0,7);g.fill();g.stroke();
    g.strokeStyle='rgba(255,255,255,.7)';g.lineWidth=2;g.beginPath();g.arc(0,0,11,tm*3,tm*3+2.5);g.stroke()}
  else{if(t.en&&!t.pop){g.globalAlpha=.25*(.55+.45*Math.sin(tm*4+t.id*9));g.fillStyle='#ffdc78';g.beginPath();g.arc(0,0,25,0,7);g.fill();g.globalAlpha=1}g.drawImage(tileArt(tileIdx(t)),-27,-27,54,54);if(B.theme)tileLive(g,t,tm);
    if(t.en&&B&&B.gear[t.en]){g.strokeStyle=TINK;g.lineWidth=4.4;g.beginPath();g.arc(0,0,22,0,7);g.stroke();g.strokeStyle='#ffe08a';g.lineWidth=2;g.stroke();
      const ic=TC.gear[t.en]||(TC.gear[t.en]=icoCanvas(B.gear[t.en],TC.px*22/TSPAN));if(ic)g.drawImage(ic,3,-25,22,22)}
    if(t.sp==='h'||t.sp==='v'){g.save();if(t.sp==='v')g.rotate(Math.PI/2);g.fillStyle='rgba(255,255,255,.85)';for(const yy of[-7,0,7]){g.fillRect(-16,yy-1.3,32,2.6)}g.restore()}
    if(t.ob==='spike'){g.fillStyle='#e8dcc4';g.strokeStyle='rgba(20,14,8,.9)';g.lineWidth=1.4;for(let k=0;k<8;k++){const a=k/8*Math.PI*2;g.beginPath();g.moveTo(Math.cos(a-.18)*17,Math.sin(a-.18)*17);g.lineTo(Math.cos(a)*25,Math.sin(a)*25);g.lineTo(Math.cos(a+.18)*17,Math.sin(a+.18)*17);g.closePath();g.fill();g.stroke()}}
    if(t.ob==='root'){g.strokeStyle='#5a3d22';g.lineWidth=4;g.beginPath();g.moveTo(-20,-12);g.bezierCurveTo(-6,-2,6,-20,20,-6);g.moveTo(-18,14);g.bezierCurveTo(-4,4,8,20,20,8);g.stroke();g.strokeStyle='#8ed65a';g.lineWidth=1.6;g.beginPath();g.moveTo(-20,-12);g.bezierCurveTo(-6,-2,6,-20,20,-6);g.stroke()}
    if(t.sp==='bomb'){const p=.5+.5*Math.sin(tm*8);g.strokeStyle=`rgba(255,245,200,${.6+.4*p})`;g.lineWidth=3;g.beginPath();g.arc(0,0,22,0,7);g.stroke();g.fillStyle='#fff';g.beginPath();g.arc(13,-15,2.5+p*1.5,0,7);g.fill()}}
  if(t.pop&&t.pop<.3&&!(t.popD>0)){g.fillStyle=`rgba(255,255,255,${.85*(1-t.pop/.3)})`;g.beginPath();g.arc(0,0,20,0,7);g.fill()}
  g.restore()}
// Rockets (an arrowhead at each end of a bright streak) and the Prism's beams. Shape and brightness carry them, not colour.
function bFxDraw(g,cs){const P=(c,r)=>[4+(c+.5)*cs,4+(r+.5)*cs];
  for(const k of B.rk||[]){if(k.t<0)continue;const run=BN*LINE_STEP,d=Math.min(BN,k.t/LINE_STEP),a=k.t>run?Math.max(0,1-(k.t-run)/.25):1,w=cs*(k.big?.3:.2);
    for(const s of[-1,1]){const[x0,y0]=P(k.c,k.r),hx=k.d==='h'?s*d:0,hy=k.d==='v'?s*d:0,[x1,y1]=P(k.c+hx,k.r+hy);
      const gr=g.createLinearGradient(x0,y0,x1,y1);gr.addColorStop(0,'rgba(255,240,200,0)');gr.addColorStop(1,`rgba(255,250,230,${.9*a})`);g.strokeStyle=gr;g.lineWidth=w;g.lineCap='round';g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke();
      if(d<BN){g.save();g.translate(x1,y1);g.rotate(k.d==='h'?(s>0?0:Math.PI):(s>0?Math.PI/2:-Math.PI/2));g.globalAlpha=a;g.fillStyle='#fff';g.strokeStyle='rgba(20,14,8,.9)';g.lineWidth=2;const h=cs*(k.big?.42:.32);
        g.beginPath();g.moveTo(h,0);g.lineTo(-h*.5,-h*.6);g.lineTo(-h*.2,0);g.lineTo(-h*.5,h*.6);g.closePath();g.fill();g.stroke();g.restore()}}}
  g.globalAlpha=1;if(B.beams){const k=1-Math.max(0,B.primeT)/.5;g.lineCap='round';
    for(const b of B.beams){const[x0,y0]=P(b.c0,b.r0),[x1,y1]=P(b.c,b.r),n=6,pts=[[x0,y0]];for(let i=1;i<n;i++){const u=i/n;pts.push([x0+(x1-x0)*u+rnd(-1,1)*cs*.12,y0+(y1-y0)*u+rnd(-1,1)*cs*.12])}pts.push([x1,y1]);
      for(const[wd,st]of[[5,'rgba(20,14,8,.6)'],[2.4,'#fff']]){g.strokeStyle=st;g.lineWidth=wd;g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke()}
      g.strokeStyle='rgba(255,255,255,.8)';g.lineWidth=2;g.beginPath();g.arc(x1,y1,cs*(.3+.25*k),0,7);g.stroke()}}}
function boardRender(){const cv2=bcv(),wrap=$('#bboard');if(!cv2||!wrap)return;const w=wrap.clientWidth,h=wrap.clientHeight,dpr=Math.min(devicePixelRatio||1,2);const size=Math.max(120,Math.min(w,h));
  if(cv2.width!==Math.round(size*dpr)){cv2.width=Math.round(size*dpr);cv2.height=Math.round(size*dpr);cv2.style.width=size+'px';cv2.style.height=size+'px'}
  const g=cv2.getContext('2d');const cs=(size-8)/BN;B.L={ox:4,oy:4,cs,size};g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,size,size);
  const sh=B.shake>0&&!bCalm()?rnd(-5,5)*B.shake:0;g.translate(sh,sh*.6);
  const T_=tileCache(cs,dpr);if(T_.ts!==size){T_.tray=trayBuild(size,cs,dpr);T_.ts=size}g.drawImage(T_.tray,0,0,size,size);
  if(B.sel){g.strokeStyle='rgba(255,224,138,.7)';g.lineWidth=2;g.strokeRect(4+B.sel[1]*cs+3,4+B.sel[0]*cs+3,cs-6,cs-6)}
  g.save();g.beginPath();g.rect(4,4,cs*BN,cs*BN);g.clip();
  const dg=B.drag,late=[];
  for(let r=0;r<BN;r++)for(let c=0;c<BN;c++){const t=B.grid[r][c];if(!t)continue;let x=t.x,y=t.y,up=0;const fx={sx:1,sy:1,rot:0,lift:0};if(t.pull&&t.pop){const e=ezIO(Math.min(1,t.pop*1.6))*.9;x+=(t.pull[1]-x)*e;y+=(t.pull[0]-y)*e}
    if(dg){if(r===dg.r&&c===dg.c){x+=dg.dc*dg.off;y+=dg.dr*dg.off;up=1}else if(r===dg.r+dg.dr&&c===dg.c+dg.dc){x-=dg.dc*dg.off;y-=dg.dr*dg.off}}
    if(B.sel&&B.sel[0]===r&&B.sel[1]===c&&B.phase==='idle'){up=1;fx.rot=Math.sin(B.time*7)*.07}
    if(B.hint){const i=B.hint.findIndex(p=>p[0]===r&&p[1]===c);if(i>=0){const o=B.hint[1-i],ph=B.time%1.6,n=ph<.6?Math.max(0,Math.sin(ph/.6*Math.PI*2))*.13:0;x+=(o[1]-c)*n;y+=(o[0]-r)*n}}
    t.lv=(t.lv||0)+(up-(t.lv||0))*.35;if(t.lv<.005)t.lv=0;fx.lift=t.lv;
    if(t.land>0){const p=1-t.land,a=Math.cos(p*Math.PI*2.5)*(1-p)*(t.landA||1);fx.sx=1+.13*a;fx.sy=1-.15*a}
    fx.sx*=1+.12*fx.lift;fx.sy*=1+.12*fx.lift;
    const args=[g,t,4+(x+.5)*cs,4+(y+.5)*cs,cs,B.time,fx];if(fx.lift>.01)late.push(args);else bDrawTile(...args)}
  for(const a of late)bDrawTile(...a);
  bFxDraw(g,cs);
  g.restore();
  for(const p of B.parts){if(p.t<0)continue;const a=Math.max(0,1-p.t/p.life),px=4+(p.x+.5)*cs,py=4+(p.y+.5)*cs,s=p.r*cs;g.globalAlpha=a;g.fillStyle=p.col;
    if(!p.sh){g.fillRect(px-s/2,py-s/2,s,s);continue}
    if(p.sh==='ring'){g.strokeStyle=p.col;g.lineWidth=3*a;g.beginPath();g.arc(px,py,(p.r+p.t/p.life*.45)*cs,0,7);g.stroke();continue}
    g.save();g.translate(px,py);g.rotate(p.rot||0);g.beginPath();
    if(p.sh==='wood')g.rect(-s*1.2,-s*.3,s*2.4,s*.6);else if(p.sh==='stone'){g.moveTo(0,-s*.8);g.lineTo(s*.8,s*.6);g.lineTo(-s*.7,s*.5);g.closePath()}else if(p.sh==='water')g.arc(0,0,s*.55,0,7);
    else if(p.sh==='moss')g.ellipse(0,0,s*.9,s*.4,0,0,7);else if(p.sh==='spark'){for(let k=0;k<8;k++){const rr=k%2?s*.3:s*.9,an=k/8*Math.PI*2;g.lineTo(Math.cos(an)*rr,Math.sin(an)*rr)}g.closePath()}else g.rect(-s*.45,-s*.45,s*.9,s*.9);
    g.fill();g.restore()}g.globalAlpha=1;
  g.textAlign='center';for(const x of B.texts){const a=Math.min(1,1.6-x.t*1.4);g.globalAlpha=Math.max(0,a);g.font=`900 ${x.big?Math.round(cs*.55):Math.round(cs*.38)}px system-ui`;g.lineWidth=4;g.strokeStyle='rgba(0,0,0,.75)';const yy=4+(x.y+.5)*cs-x.t*cs*.6;g.strokeText(x.txt,4+(x.x+.5)*cs,yy);g.fillStyle=x.col;g.fillText(x.txt,4+(x.x+.5)*cs,yy)}g.globalAlpha=1;
  if(B.theme==='carpentry'){const y=4+(B.saw+.5)*cs;g.strokeStyle='rgba(255,90,60,.85)';g.lineWidth=2;g.setLineDash([8,6]);g.lineDashOffset=-B.time*30;g.beginPath();g.moveTo(4,y);g.lineTo(size-4,y);g.stroke();g.setLineDash([]);g.fillStyle='rgba(255,90,60,.12)';g.fillRect(4,4+B.saw*cs,cs*BN,cs)}
  if(B.theme==='smelt'){const w=size-8;g.fillStyle='rgba(0,0,0,.55)';g.fillRect(4,size-10,w,7);g.fillStyle='rgba(255,180,60,.35)';g.fillRect(4+w*.4,size-10,w*.35,7);const hx=4+w*B.heat/100;g.fillStyle=B.heat>75?'#ff5a3a':B.heat>=40?'#ffb24a':'#7fb8ff';g.fillRect(4,size-10,hx-4,7)}
  if(B.hurt>0&&!bCalm()){g.fillStyle=`rgba(255,40,20,${B.hurt*.5})`;g.fillRect(0,0,size,size)}
  if(B.glow>0){B.glow-=1/60;if(!bCalm()){g.fillStyle=`rgba(255,220,140,${Math.max(0,B.glow)*.25})`;g.fillRect(0,0,size,size)}}
  // header sprite
  const hc=$('#bsprite');if(hc){const hg=hc.getContext('2d'),hw=hc.width,hh=hc.height;hg.setTransform(1,0,0,1,0,0);hg.clearRect(0,0,hw,hh);
    if(B.mode==='battle'){const f=B.fake,cm=bCalm();f.flash=cm?0:B.flash;f.bump=B.bumpT=Math.max(0,(B.bumpT||0)-1/60);const fs=f.F.boss?1:f.kind==='rotstump'?1.7:2.2;hg.setTransform(hw/150*fs,0,0,hw/150*fs,0,0);if(B.hitT>0&&!cm)hg.translate(rnd(-1,1)*B.hitT*40,rnd(-1,1)*B.hitT*12);{const px=75/fs,py=(f.F.boss?140:112)/fs,wind=bWinding();
      if(B.lunge>0){const k=Math.sin((1-B.lunge/.4)*Math.PI);hg.translate(px,py+k*10/fs);hg.scale(1+.3*k,1+.3*k);hg.translate(-px,-py)}
      else if(wind){const a=cm?.12:.1+.05*Math.sin(B.time*6);hg.translate(px,py);hg.rotate(a);hg.translate(-px,-py);hg.shadowColor='rgba(255,170,60,.95)';hg.shadowBlur=cm?10:10+6*Math.sin(B.time*6)}}if(B.phase==='ko'||B.koS>0){const k=B.phase==='ko'?Math.min(1,(B.koT||0)/.55):0,z=1+.18*Math.min(1,(1.1-Math.max(0,B.koS||0))*3)*(1-k*.6),px=75/fs,py=(f.F.boss?140:112)/fs;hg.translate(px,py);hg.scale(z,z);hg.rotate(ezO(k)*1.35);hg.translate(-px,-py);hg.globalAlpha=1-Math.max(0,Math.min(1,((B.koT||0)-.6)/.3))}
      drawFoe(hg,f,75/fs,(f.F.boss?140:112)/fs,B.time);hg.globalAlpha=1;hg.shadowBlur=0}
    else{hg.setTransform(hw/150,0,0,hw/150,0,0);const z=1.3;hg.translate(75,100);hg.scale(z,z);if(B.sprite){drawObj(hg,{kind:B.sprite,id:1,shake:B.flash>0?.2:0},0,0,B.time)}else if(B.N.skill==='fishing'){ell(hg,0,0,40,18,'#2f6f88');for(let r=0;r<3;r++){const p=(B.time*.6+r/3)%1;hg.strokeStyle=`rgba(230,250,255,${.6*(1-p)})`;hg.lineWidth=1.6;hg.beginPath();hg.ellipse(0,0,6+p*28,3+p*13,0,0,7);hg.stroke()}hg.fillStyle=B.node==='mudspot'?'#7b6a4f':'#3f6f6a';const j=Math.sin(B.time*3)*3;hg.beginPath();hg.ellipse(0,-6+j,10,5,0,0,7);hg.fill();hg.beginPath();hg.moveTo(9,-6+j);hg.lineTo(16,-11+j);hg.lineTo(16,-1+j);hg.fill()}else drawObj(hg,{kind:B.node,id:1,shake:B.flash>0?.2:0},0,0,B.time)}}}
/* --- session wrappers --- */
function bPointer(){const c=bcv();if(!c||c.dataset.bound)return;c.dataset.bound=1;let down=null;
  // The held tile follows the finger (with rubber-band resistance past 0.3 of a cell, capped at 0.45) and its
  // neighbour slides the other way. Past half a cell the swap commits from where the tiles are; let go earlier and they spring back.
  c.addEventListener('pointerdown',e=>{if(!B||B.done)return;unlockAudio();const r=c.getBoundingClientRect();const cell=bCellAt(e.clientX-r.left,e.clientY-r.top);if(!cell)return;down={cell,x:e.clientX,y:e.clientY,moved:false,max:0};c.setPointerCapture?.(e.pointerId)});
  c.addEventListener('pointermove',e=>{if(!down||!B||down.moved)return;const cs=B.L.cs,rx=(e.clientX-down.x)/cs,ry=(e.clientY-down.y)/cs,raw=Math.max(Math.abs(rx),Math.abs(ry));down.max=Math.max(down.max,raw);
    if(B.phase!=='idle'||B.done)return;
    if(raw<.1){if(B.drag)B.drag.off*=.5;return}
    const d=Math.abs(rx)>Math.abs(ry)?[0,Math.sign(rx)]:[Math.sign(ry),0],[r,c0]=down.cell,r2=r+d[0],c2=c0+d[1],ta=bAt(r,c0),tb=bAt(r2,c2);
    const blocked=!tb||bLocked(ta)||bLocked(tb);
    if(raw>=.5){down.moved=true;if(B.drag)B.drag.rel=1;if(!tb)return;
      if(!blocked){const off=B.drag&&B.drag.r===r&&B.drag.c===c0&&B.drag.dr===d[0]&&B.drag.dc===d[1]?B.drag.off:0;ta.x=c0+d[1]*off;ta.y=r+d[0]*off;tb.x=c2-d[1]*off;tb.y=r2-d[0]*off;B.drag=null}
      bTrySwap(down.cell,[r2,c2]);return}
    const cap=blocked?.14:.45;B.sel=null;B.drag={r,c:c0,dr:d[0],dc:d[1],off:Math.min(cap,raw<=.3?raw:.3+(raw-.3)*.6),rel:0}});
  const up=()=>{if(B&&B.drag)B.drag.rel=1;if(down&&!down.moved&&down.max<.2&&B&&B.phase==='idle'){const cell=down.cell;if(B.sel&&Math.abs(B.sel[0]-cell[0])+Math.abs(B.sel[1]-cell[1])===1)bTrySwap(B.sel,cell);else{B.sel=(B.sel&&B.sel[0]===cell[0]&&B.sel[1]===cell[1])?null:cell;if(B.sel)sfx('tap')}}down=null};
  c.addEventListener('pointerup',up);c.addEventListener('pointercancel',()=>{if(B&&B.drag)B.drag.rel=1;down=null})}
function bOpen(sess){closeSheet(bTrBefore(sess));sess.stat={fired:0,maxCas:0,el:{}};const gear={},gearEl={};if(sess.mode==='battle'){for(const[sl,el]of Object.entries(COMBAT_GEAR)){const e=equipped(sl);if(e){gear[sl]=e;gearEl[sl]=el}}}else{const sl=TOOL_OF[sess.N.skill],e=equipped(sl);if(e){gear[sl]=e;gearEl[sl]=SKEL[sess.N.skill]}}B=Object.assign({gear,gearEl,phase:'idle',cascade:0,moves:0,parts:[],texts:[],shake:0,time:0,hintT:0,cleared:0,charge:{},ready:{},done:false,score:0,fl:[],fxt:[],fxp:[],clr:[],pend:{e:0,p:0,b:0,score:0,ch:{}}},sess);
  const surge=(S.surge||0)/100*.6;for(const g of S.party)B.charge[g]=surge;if(surge>0.05)bFloat(`Surge! Spirits start ${Math.round(surge*100)}% charged`,3,3,'#d9c2ff');S.surge=0;
  if(B.mode==='battle'&&S.boost.brew>0){S.boost.brew--;for(const g of S.party)B.charge[g]=Math.min(1,(B.charge[g]||0)+.5);B.block+=20;bFloat('Battle Brew!',3,2.5,'#ffd27a',1)}
  if(B.mode==='focus'&&S.boost.tonic>0){S.boost.tonic--;B.max+=5;bFloat('Focus Tonic: +5 moves',3,2.5,'#9fe06a',1)}
  bFill();bLegend();if(Object.keys(gear).length)tip('gearboard');wake(true);$('#bwrap').hidden=false;$('#bresult').hidden=true;bPointer();bHUD(true);sfx('summon');bTrIn()}
let wakeL=null;function wake(on){try{if(on&&navigator.wakeLock&&!wakeL)navigator.wakeLock.request('screen').then(l=>wakeL=l).catch(()=>{});else if(!on&&wakeL){wakeL.release().catch(()=>{});wakeL=null}}catch(e){}}
function bClose(){const was=B;wake(false);B=null;bTrOut(was);dirtyUI=true;if(was&&was.delve)delveAfterBoard(was);save()}
const bDmgT=()=>1+maxHit()*.32;
function openBattle(kind){const F0=FOES[kind],F=F0.board&&!D?Object.assign({},F0,F0.board):F0;/* Hunt board numbers (data.js) */const fake={kind,F,flash:0,bump:0,dir:-1,seed:1,eng:true,cnt:0};const every=2;
  const mh=maxHP();bOpen({mode:'battle',kind,F,fake,ehp:Math.round(F.hp*(F.boss?2.2:3.5)),every,until:every,php:mh,pmax:mh,block:0,atkN:0,
    onClear(counts,cas,fired){const mult=1+cas*.3+fired*.15;let dmg=0,heal=0,blk=0,wk=0,rs=0;const dt=bDmgT();
      for(const[e,n]of Object.entries(counts)){const m=bElMult(e);if(m>1)wk+=n;else if(m<1)rs+=n;if(e==='moss')heal+=n*(1+lv('vitality')*.3)*m;else dmg+=n*dt*(e==='spark'?2:1)*m;if(e==='stone')blk+=n*(.6+pDef()*.08)}
      dmg=Math.round(dmg*mult);heal=Math.round(heal*mult);if(rs&&counts.moss&&bElMult('moss')<1&&!dmg)bPing('r');blk=Math.round(blk);
      if(B.delve&&D&&D.boons&&D.boons.length)[dmg,heal,blk]=dBoonClear(counts,dmg,heal,blk,dt,mult); // shrine boons (delve D4)
      if(B.shell>0&&dmg>0){const brk=Math.min(B.shell,dmg+Math.round((counts.spark||0)*dt*mult));B.shell-=brk;dmg=Math.max(0,dmg-brk);bFloat(B.shell>0?`🐚 ${B.shell}`:'Shell cracked!',3,.6,'#f7c7a0')}
      const cl=B.clr||[],at=f=>cl.filter(x=>f(x[2]));
      if(dmg>0)B.ehp-=dmg;{const a=at(e=>e!=='moss');if(a.length)fxLaunch(a,'foe','sword',dmg,'e',{label:dmg>0?'-'+dmg+(wk?' ▲WEAK':rs?' ▼resist':''):'🐚',big:cas>0||fired>0||wk>0,col:wk?'#fff3a0':rs?'#c8c8c8':undefined})}
      if(wk)bPing('w');else if(rs)bPing('r');
      if(heal>0&&B.php<B.pmax){const h0=B.php;B.php=Math.min(B.pmax,B.php+heal);fxLaunch(at(e=>e==='moss'),'hp','heart',B.php-h0,'p',{label:`+${B.php-h0} ❤`,col:'#9fe06a'})}
      if(blk>0){const b0=B.block;B.block=Math.min(B.pmax,B.block+blk);if(B.block>b0)fxLaunch(at(e=>e==='stone'),'block','shield',B.block-b0,'b',{label:`+${B.block-b0} 🛡`,col:'#bfe0ff',delay:.05})}
      bCharge(counts);if(B.ehp<=0)bWon();bHUD()},
    onTurn(){if(B.won){bKO();return}B.until--;if(B.until<=0){B.until=B.every;bEnemyAttack()}bEat();if(B.php<=0)bLose();else if(B.skirm&&B.moves>=B.skirm)dSkirmEnd();bHUD()}});
  tip('battle');tip('foeread')}
function bCharge(counts){const cl=B.clr||[];for(const g of S.party){const e=GEL[g],old=B.charge[g]||0;B.charge[g]=Math.min(1,old+((counts[e]||0)*.11+(counts.spark||0)*.04)*pm(g));const d=B.charge[g]-old;
    if(d>0)fxLaunch(cl.filter(x=>x[2]===e||x[2]==='spark').map(x=>[x[0],x[1],'']),'sp:'+g,'mote',d,'ch',{g,col:ELC[e][0],max:4,delay:.06})}}
const TRICKS={mudslug:'',thornback:'Plants spikes: matching a spiked tile in a line hurts you. Specials clear spikes safely.',grubcrab:'Shells up when it attacks: its shell soaks your damage first. Spark tiles crack shells twice as fast.',
  bramblewolf:'Howls when it bites, stealing charge from your most charged spirit.',rotstump:'Spreads rot: rotted tiles can\'t be swapped. Make a match next to them to clear them.',oldgnarl:'Roots tiles in place so they can\'t be swapped (match them where they stand to break the roots). Every 4th blow is a Root Slam that roots even more.'};
// Phase 4: weaknesses. [weak to (double damage), resists (half)]. Moss never hurts, so a foe that resists Moss halves Moss healing instead.
const WEAK={mudslug:['spark','water'],thornback:['water','stone'],grubcrab:['spark','stone'],bramblewolf:['wood','moss'],rotstump:['spark','wood'],oldgnarl:['spark','moss']};
const bElMult=e=>{const w=B&&B.mode==='battle'&&WEAK[B.kind];return!w?1:e===w[0]?2:e===w[1]?.5:1};
const bCalm=()=>S.set.fx==='calm';
// Phase 4: foe intents. The dial counts moves to the next attack; the chip shows the trick that comes with it.
const TRICK_IC={thornback:['🌵','spikes'],grubcrab:['🐚','shell'],bramblewolf:['🌙','howl'],rotstump:['🍄','rot'],oldgnarl:['🌱','roots']};
const bWinding=()=>!!B&&B.mode==='battle'&&!B.done&&!B.won&&B.until===1;
function bNextTrick(){if(B.F.boss&&(B.atkN+1)%4===0)return['💥','ROOT SLAM'];return TRICK_IC[B.kind]||null}
function bPing(k){B.ping={k,t:.45}}
function bIntent(){const el=$('#bintent'),dl=$('#bdial');if(!el||!dl)return;const on=B.mode==='battle'&&!B.done&&!B.won;el.hidden=dl.hidden=!on;if(!on)return;
  const tr=bNextTrick(),w=WEAK[B.kind]||[],wind=bWinding(),pk=B.ping&&B.ping.k;
  const key=[B.until,B.every,tr&&tr[1],B.shell||0,pk,wind].join('|');if(el.dataset.k===key)return;el.dataset.k=key;
  const T=e=>`<img src="${tileIconURL(e)}" alt="">`;
  dl.className=wind?'wind':'';dl.style.setProperty('--p',Math.round((B.every-B.until+1)/B.every*100)+'%');
  dl.innerHTML=`<img src="${fxIconURL('sword',1)}" alt=""><b>${B.until}</b>${wind?'<i>!</i>':''}`;dl.setAttribute('aria-label',wind?'Attacks next move':`Attacks in ${B.until} moves`);
  el.innerHTML=(tr?`<span class="chip tr" title="Next attack also: ${tr[1]}"><i>${tr[0]}</i>${tr[1]}</span>`:'')
    +(w[0]?`<span class="chip w${pk==='w'?' ping':''}" title="Weak to ${ELN[w[0]]}: double damage" aria-label="Weak to ${ELN[w[0]]}"><b>▲</b>${T(w[0])}×2</span>`:'')
    +(w[1]?`<span class="chip r${pk==='r'?' ping':''}" title="Resists ${ELN[w[1]]}: half ${w[1]==='moss'?'healing':'damage'}" aria-label="Resists ${ELN[w[1]]}"><b>▼</b>${T(w[1])}½</span>`:'')
    +(B.shell>0?`<span class="chip" title="Shell soaks damage"><i>🐚</i>${B.shell} left</span>`:'')}
// Phase 4: the foe's attack lands. A slash across your HP bar, edges flashing with the damage, or a shield clang when blocked.
function bAtkDraw(g,W,H){if(!B||B.mode!=='battle')return;const w=$('#bwrap').getBoundingClientRect(),pb=$('#bpbar').parentNode.getBoundingClientRect();
  if(B.edge>0){const a=Math.min(1,B.edge*1.6),rg=g.createRadialGradient(W/2,H/2,Math.min(W,H)*.35,W/2,H/2,Math.hypot(W,H)*.55);rg.addColorStop(0,'rgba(255,40,20,0)');rg.addColorStop(1,`rgba(255,40,20,${.75*a})`);g.fillStyle=rg;g.fillRect(0,0,W,H)}
  if(B.slash&&pb.width){const k=B.slash.t,x0=pb.left-w.left,y0=pb.top-w.top,bw=pb.width,bh=pb.height,grow=Math.min(1,k/.12),fade=Math.max(0,1-Math.max(0,k-.15)/.35);
    g.save();g.lineCap='round';for(let i=0;i<3;i++){const cx=x0+bw*(.32+i*.1),sx=cx-bh*1.6,sy=y0-bh*.7,ex=cx+bh*1.6,ey=y0+bh*1.7;g.globalAlpha=fade;g.strokeStyle='rgba(0,0,0,.6)';g.lineWidth=7;g.beginPath();g.moveTo(sx,sy);g.lineTo(sx+(ex-sx)*grow,sy+(ey-sy)*grow);g.stroke();g.strokeStyle='#fff';g.lineWidth=3.5;g.stroke()}g.restore();g.globalAlpha=1}
  if(B.clang>0&&pb.width){const k=1-B.clang/.55,x=pb.left-w.left+pb.width*.85,y=pb.top-w.top+pb.height*.5,s=28*(1.7-.7*Math.min(1,k*3));g.save();g.globalAlpha=Math.min(1,B.clang*3);
    g.strokeStyle='#fff';g.lineWidth=3*(1-k);g.beginPath();g.arc(x,y,14+k*40,0,7);g.stroke();g.translate(x,y);if(!bCalm())g.rotate(Math.sin(k*30)*.25*(1-k));fxIconDraw(g,'shield',s);g.restore();g.globalAlpha=1}}
function bPick(n,f){const a=[];for(let r=0;r<BN;r++)for(let c=0;c<BN;c++){const t=B.grid[r][c];if(t&&!t.pop&&!t.sp&&!t.ob&&(!f||f(t,r,c)))a.push(t)}a.sort(()=>Math.random()-.5);return a.slice(0,n)}
function bTrick(slam){const k=B.kind;
  if(k==='thornback'){for(const t of bPick(2)){t.ob='spike';t.sc=1.5}bFloat('Spikes!',5,1,'#c9b07a')}
  else if(k==='grubcrab'){const sh=Math.round(B.F.hp*.35);B.shell=(B.shell||0)+sh;bFloat(`🐚 Shell +${sh}`,3,.5,'#f7c7a0',1)}
  else if(k==='bramblewolf'){let g=null;for(const x of S.party)if(!g||(B.charge[x]||0)>(B.charge[g]||0))g=x;if(g&&(B.charge[g]||0)>0){const st=Math.min(B.charge[g],.35);B.charge[g]-=st;B.ready[g]=0;bFloat(`Howl! ${GRUBS[g].n} -${Math.round(st*100)}%`,3,BN-1.5,'#c9b07a',1)}}
  else if(k==='rotstump'){for(const t of bPick(2)){t.ob='rot';t.t=-1;t.en=null;t.sc=1.4}bFloat('Rot spreads!',3,1,'#9a8a5a')}
  else if(k==='oldgnarl'){for(const t of bPick(slam?6:3)){t.ob='root';t.sc=1.4}bFloat(slam?'Roots everywhere!':'Rooted!',3,1.4,'#c9ff9a')}
  if(TRICKS[k])tip('trick_'+k);if(!bHasMove())bShuffle()}
function bEnemyAttack(){const F=B.F;B.atkN++;B.bumpT=.25;B.lunge=.4;let dmg;
  if(F.boss&&B.atkN%4===0){dmg=Math.round(F.atk*1.6*1.3);bFloat('ROOT SLAM',3,2,'#ff9a5a',1);B.shake=.5}
  else{const acc=clamp(.75-(pDef()-F.lvl*1.5)*.02,.2,.92);dmg=Math.random()<acc?Math.round((ri(1,F.atk)+F.atk*.3)*(F.spd<2.2?1.9:1.6)):0}
  let blocked=0;if(dmg>0&&B.block>0){blocked=Math.min(B.block,dmg);B.block-=blocked;dmg-=blocked;B.clang=.55;sfx('clang');bFloat('CLANG! 🛡 '+blocked,3,BN-.6,'#bfe0ff',dmg<=0)}
  B.php-=dmg;if(dmg>0){B.tookDmg=1;B.hurt=.35;sfx('hurt');B.slash={t:0,dmg};B.edge=bCalm()?0:Math.min(1,.45+dmg/B.pmax*2.2);B.stop=Math.max(B.stop||0,Math.min(.1,.04+dmg/B.pmax*.2));bFloat('-'+dmg,1,BN-.6,'#ff6a4d',1)}else if(!blocked)bFloat('miss',3,1,'#cfd');
  bTrick(F.boss&&B.atkN%4===0)}
// Food on Hunt boards (guide phase 4): below 45% HP you eat your best food from the Bag, one a move, as in idle fights
// (the food tip: "Food in your Bag heals you automatically mid-fight"). Not in delves: their HP and springs are their own.
function bEat(){if(B.mode!=='battle'||B.delve||B.php<=0||B.php>=B.pmax*.45)return;const k=Object.keys(ITEMS).filter(k=>ITEMS[k].heal&&has(k)).sort((a,b)=>ITEMS[b].heal-ITEMS[a].heal)[0];if(!k)return;
  take(k);const h0=B.php;B.php=Math.min(B.pmax,B.php+healOf(k));B.ate=(B.ate||0)+1;sfx('eat');bFloat(`${ITEMS[k].i} +${B.php-h0} ❤`,1,BN-1.6,'#9fe06a',1)}
function bUseSpirit(g){if(!B||B.done||B.rushing||(B.charge[g]||0)<1||B.phase!=='idle')return;const e=emp(g);B.charge[g]=0;B.ready[g]=0;sfx('active');sfx('whoosh');B.flashSp=g;
  const from=B.L&&fxTargets()['sp:'+g];B.stop=Math.max(B.stop||0,.08);B.shake=Math.max(B.shake,.25);bFloat(GRUBS[g].act.n+'!',3,BN/2-1.6,'#fff3c0',1);
  if(from&&!S.set.lite)for(let k=0;k<14;k++){const a=k/14*Math.PI*2;B.fxp.push({x:from[0],y:from[1],vx:Math.cos(a)*160,vy:Math.sin(a)*160-40,t:0,life:.45,col:'#ffe27a'})}
  const fly=(to,ic,amt,kind,o)=>from&&fxLaunch([[0,0,'']],to,ic,amt,kind,Object.assign({from,big:1,sz:1.7},o));
  const rndCells=n=>{const a=[];for(let r=0;r<BN;r++)for(let c=0;c<BN;c++)a.push([r,c]);a.sort(()=>Math.random()-.5);return a.slice(0,n)};
  const battle=B.mode==='battle';
  if(g==='chopsy'){const cols=e?2:1,cells=[];const used=new Set();for(let k=0;k<cols;k++){let c;do{c=ri(0,BN-1)}while(used.has(c));used.add(c);for(let r=0;r<BN;r++)cells.push([r,c])}B.cascade=0;B.last=null;bStartClear([],cells)}
  else if(g==='clonk'){if(battle){const d=Math.round((12+maxHit())*(e?4:2));B.ehp-=d;if(!fly('foe','sword',d,'e',{label:'-'+d,col:'#ffd27a'})){B.flash=.2;bFloat('-'+d,3,-.1,'#ffd27a',1)}if(B.ehp<=0){bWon();B.cascade=0;bStartClear([],[])}}else{for(const[r,c]of rndCells(e?2:1))B.grid[r][c].sp='bomb'}}
  else if(g==='gloop'){if(battle){const b=e?45:25;B.block+=b;fly('block','shield',b,'b',{label:`+${b} 🛡`,col:'#bfe0ff'})}else{B.max+=e?3:2;bFloat(`+${e?3:2} moves`,3,3,'#7fd3ff',1)}}
  else if(g==='mendle'){if(battle){const h0=B.php;B.php=Math.min(B.pmax,B.php+Math.round(B.pmax*(e?.75:.5)));const h=B.php-h0;if(!(h>0&&fly('hp','heart',h,'p',{label:'+'+h+' ❤',col:'#9fe06a'})))bFloat('+'+h+' ❤',1,BN-.6,'#9fe06a',1)}else{B.max+=e?4:3;bFloat(`+${e?4:3} moves`,3,3,'#9fe06a',1)}}
  else if(g==='pip'){B.cascade=0;B.last=null;bStartClear([],rndCells(e?12:8))}
  else if(g==='brakka'){if(battle){const d=maxHit()*(e?6:4);B.ehp-=d;B.shake=.5;if(!fly('foe','sword',d,'e',{label:'-'+d,col:'#ff9a5a',sz:2})){B.flash=.25;bFloat('-'+d,3,-.1,'#ff9a5a',1)}if(B.ehp<=0){bWon();B.cascade=0;bStartClear([],[])}}else{for(const[r,c]of rndCells(e?3:2))B.grid[r][c].sp='bomb'}}
  else if(g==='sparkwick'){for(const[r,c]of rndCells(e?9:6)){B.grid[r][c].t=5;B.grid[r][c].en=null;B.grid[r][c].sc=1.5}const runs=bFind();if(runs.length){B.cascade=0;B.last=null;bStartClear(runs)}}
  else if(g==='fernwhisk'){for(const[r,c]of rndCells(e?3:2)){B.grid[r][c].sp=Math.random()<.5?'h':'v'}if(!battle){B.max+=2}}
  bHUD()}
function bWin(){if(B.done)return;B.done=true;const F=B.F,k=B.kind;const pct=Math.max(0,B.php)/B.pmax;const stars=pct>=.7?3:pct>=.35?2:1;
  const first=!S.beaten[k];S.beaten[k]=1;S.foeStars[k]=Math.max(S.foeStars[k]||0,stars);
  // in a delve the drops go to the floor's haul (banked at the stairs), not straight to the bag (D3)
  const mult=1+(stars-1)*.5;const loot={};const add=(id,n)=>{if(n>0){if(B.delve)dLoot(id,n);else give(id,n,null,null,true);loot[id]=(loot[id]||0)+n}};
  add(F.drop[0],Math.round(ri(F.drop[1],F.drop[2])*mult)+(stars===3?1:0));if(Math.random()<F.ember*1.5)add('ember',1);if(F.shiny&&Math.random()<Math.min(1,F.shiny[0]*1.5))add('shiny',ri(F.shiny[1],F.shiny[2])+stars-1);
  const sk=(STYLES[S.style]||STYLES.stab)[2],xp=Math.round(F.xp*1.5*mult);addXP(sk,xp);addXP('vitality',Math.round(xp/3));S.kills++;for(let i=0;i<2;i++)partyBond('combat');
  if(F.boss){S.gnarl=(S.gnarl||0)+1}
  bountyEvent('board',{stat:B.stat,mode:'battle',won:true,kind:k,stars,tookDmg:B.tookDmg});
  sfx('level');bResult(true,stars,loot,`+${xp} ${SKILLS[sk].n} xp`+(B.delve?' · Your finds are banked at the next staircase.':''),first&&!B.delve);if(first&&!B.delve)tip('autohunt')}
function bLose(){if(B.done)return;B.done=true;if(!D&&B.kind)faintRecover(B.kind);bountyEvent('board',{stat:B.stat,mode:'battle',won:false});sfx('kill');bResult(false,0,{},'',false)}
const ORD_EL=['water','moss','wood','stone','junk'];
function newOrder(){const k=ri(2,3),types=[...ORD_EL].sort(()=>Math.random()-.5).slice(0,k);const need={};for(const e of types)need[e]=e==='water'?ri(4,6):ri(2,4);return{need,left:5}}
function newBlueprint(){const pool=['junk','stone','wood','water','moss','spark'];const a=[];while(a.length<3){const e=pick(pool);if(a[a.length-1]!==e)a.push(e)}if(!a.includes('junk'))a[ri(0,2)]='junk';return{seq:a,i:0}}
function openCraft(station,rid){const r=RECIPES[station].find(x=>x.id===rid);if(!r)return;const out=Object.keys(r.out)[0],sk=r.skill,e=SKEL[sk];
  const N_={n:ITEMS[out].n,skill:sk,item:out,xp:r.xp,lvl:r.lvl};
  bOpen({mode:'focus',node:'r_'+rid,N:N_,sprite:station,el:e,theme:sk,max:FOCUS_MOVES,elTiles:0,itemRate:sk==='smelt'?.4:.3,heat:52,saw:0,order:sk==='cooking'?newOrder():null,bp:sk==='tinker'?newBlueprint():null,
    onClear(counts,cas,fired){const mult=1+cas*.5+fired*.25;let pts=0,el=0;for(const[x,n]of Object.entries(counts)){pts+=n*(x===e?10:x==='spark'?15:3);if(x===e)el+=n;if(x==='spark')el+=n*2}
      if(sk==='smelt'){const z=B.heat<40?.75:B.heat<=75?2:1;el=Math.round(el*z);pts=Math.round(pts*z);if(z===2&&counts.stone)bFloat('Perfect pour ×2',3,-.1,'#ffb24a');
        B.heat=clamp(B.heat+(counts.spark||0)*7+(counts.wood||0)*3-(counts.water||0)*7,0,100);
        if(B.heat>90){B.heat=55;for(const t of bPick(4)){t.t=4;t.en=null;t.sc=1.4}bFloat('Overheated! Slag!',3,2,'#ff6a4d',1);B.shake=.4;sfx('boom')}}
      if(sk==='cooking'&&B.order){const nd=B.order.need;let wild=counts.spark||0;for(const x of Object.keys(nd)){nd[x]=Math.max(0,nd[x]-(counts[x]||0))}for(const x of Object.keys(nd)){const u=Math.min(wild,nd[x]);nd[x]-=u;wild-=u}
        if(Object.values(nd).every(v=>v<=0)){B.bonusItems=(B.bonusItems||0)+3;pts+=150;B.dishes=(B.dishes||0)+1;bFloat('Order up! +3',3,2,'#9fe06a',1);sfx('level');B.order=newOrder()}}
      if(sk==='tinker'&&B.bp){const need=B.bp.seq[B.bp.i];if((counts[need]||0)>=3){B.bp.i++;bFloat(`Step ${B.bp.i}/3 ✓`,3,2,'#d9c2ff');if(B.bp.i>=3){B.bonusItems=(B.bonusItems||0)+3;pts+=140;bFloat('Gadget built! +3',3,2.6,'#ffe08a',1);sfx('level');B.bp=newBlueprint()}}}
      B.elTiles+=el;pts=Math.round(pts*mult);B.score+=pts;if(pts&&!bHaul(pts,e,cas))bFloat(`+${pts}`,3,-.1,'#ffe08a',cas>0);bCharge(counts);bHUD()},
    onTurn(){if(B.moves>=B.max){bFocusEnd();bHUD();return}
      if(sk==='smelt')B.heat=Math.max(0,B.heat-4);
      if(sk==='carpentry')B.saw=(B.saw+1)%BN;
      if(sk==='cooking'&&B.order){B.order.left--;if(B.order.left<=0){bFloat('Burnt!',3,2,'#ff6a4d',1);sfx('no');B.order=newOrder()}}
      bHUD()}});
  S.seen.focus=1;tip('fb_'+sk)}
function openFocus(kind){const N_=NODES[kind],e=SKEL[N_.skill];
  bOpen({mode:'focus',node:kind,N:N_,el:e,theme:N_.skill,max:FOCUS_MOVES,elTiles:0,meter:0,
    onClear(counts,cas,fired){const mult=1+cas*.5+fired*.25;let pts=0;for(const[x,n]of Object.entries(counts)){pts+=n*(x===e?10:x==='spark'?15:3);if(x===e)B.elTiles+=n;if(x==='spark')B.elTiles+=n*2}
      if(B.theme==='woodcut'){B.meter=(B.meter||0)+(counts.wood||0);while(B.meter>=12){B.meter-=12;B.pendingTimber=(B.pendingTimber||0)+1}}
      pts=Math.round(pts*mult);B.score+=pts;if(counts[e]||counts.spark)bHaul(pts,e,cas);bCharge(counts);bHUD()},
    onTurn(){if(B.moves>=B.max){bFocusEnd();bHUD();return}
      if(B.theme==='fishing')bSwim();
      if(B.theme==='forage')for(const row of B.grid)for(const t of row)if(t&&EL[t.t]==='moss'&&!t.sp&&(t.grow||0)<2&&Math.random()<.5){t.grow=(t.grow||0)+1;t.sc=1.3}
      bHUD()}});
  S.seen.focus=1;tip('focus');tip('fb_'+N_.skill)}
function bFocusEnd(){if(B.done)return;B.done=true;bountyEvent('board',{stat:B.stat,mode:'focus',skill:B.N.skill});const N_=B.N,kind=B.node;const stars=FOCUS_STARS.filter(t=>B.score>=t).length;const prev=S.mastery[kind]||0;S.mastery[kind]=Math.max(prev,stars);
  const items=Math.max(1,Math.round(B.elTiles*(B.itemRate||.8))+(B.bonusItems||0));const loot={};give(N_.item,items,null,null,true);loot[N_.item]=items;if(N_.shiny&&Math.random()<.5){give('shiny',2,null,null,true);loot.shiny=2}
  const xp=Math.round(items*N_.xp*.8);addXP(N_.skill,xp);for(const g of S.party)addBond(g,2);
  S.insp=S.insp||{};S.insp[N_.skill]=Math.min(1800,Math.max(0,S.insp[N_.skill]||0)+600);
  sfx('level');bResult(true,stars,loot,`+${xp} ${SKILLS[N_.skill].n} xp · Inspired: ${SKILLS[N_.skill].n} +50% for ${Math.round(S.insp[N_.skill]/60)} min`,false,stars>prev?`New Mastery: ${'★'.repeat(stars)} (idle ${N_.n} +${stars*10}%)`:'')}
function bResult(won,stars,loot,line,first,extra=''){const el=$('#bresult');const isB=B.mode==='battle';
  el.innerHTML=`<div class="box"><h2>${won?(isB?'Victory!':'Board complete!'):'Knocked back!'}</h2>
    ${won?`<div class="stars">${[1,2,3].map(i=>`<span class="${i<=stars?'on':''}">★</span>`).join('')}</div>`:`<p class="muted">The ${esc(B.F.n)} was too much this time. Match Moss to heal and Stone to block, or come back stronger.</p>`}
    ${Object.keys(loot).length?`<div class="gains">${Object.entries(loot).map(([k,v])=>`<div>${itemChip(k,1)} +<span data-roll="haul:${k}" data-from="0">${v}</span> ${ITEMS[k].n}</div>`).join('')}</div>`:''}
    ${line?`<p class="small">${line}</p>`:''}${extra?`<p class="small" style="color:var(--gold)">${extra}</p>`:''}
    ${first?`<p class="small" style="color:var(--gold)">Auto-hunt unlocked for ${esc(B.F.n)}s! ${esc(meWho(1))} can now hunt them on ${pro('own')} own.</p>`:''}
    <div class="row">${isB&&B.delve?'':isB?`<button class="btn alt" data-act="bAgain">${won?'Battle again':'Try again'}</button>${S.beaten[B.kind]?`<button class="btn alt" data-act="bAuto">Auto-hunt</button>`:''}`:`<button class="btn alt" data-act="bAgainF">Play again</button>`}<button class="btn" data-act="bDone">Done</button></div></div>`;
  if(B.fl&&B.fl.length)B.resWait=1;else{el.hidden=false;rewardScan(el)}dirtyUI=true}
function bMechText(){const sk=B.theme,tn=e=>tName(e,sk);
  if(sk==='woodcut')return` · Timber ${B.meter||0}/12`;
  if(sk==='smelt')return` · Heat ${Math.round(B.heat)}${B.heat<40?' (cold, ×¾)':B.heat<=75?' 🔥 sweet spot ×2':' (too hot!)'}`;
  if(sk==='cooking'&&B.order)return` · Order: ${Object.entries(B.order.need).filter(([,v])=>v>0).map(([e,v])=>`${v} ${tn(e)}`).join(' + ')||'done'} in ${B.order.left} moves`;
  if(sk==='carpentry')return` · Saw line on row ${B.saw+1}`;
  if(sk==='tinker'&&B.bp)return` · Blueprint: ${B.bp.seq.map((e,i)=>(i<B.bp.i?'✓':i===B.bp.i?'▶':'')+tn(e)).join(' → ')} (match 3+)`;
  return' · '+THEME[sk].mech}
function bRushBtn(){const rb=$('#brush');if(!rb)return;const on=bRushOn();rb.hidden=!on;if(on){rb.textContent=`⚡ Gruglin Rush: ${B.max-B.moves} moves → blasts`;tip('rush')}}
function bHUD(force){if(!B)return;bRushBtn();const isB=B.mode==='battle',PD=B.pend||{e:0,p:0,b:0,score:0,ch:{}},EH=B.ehp+PD.e,PH=B.php-PD.p,BL=Math.max(0,B.block-PD.b),SC=B.score-PD.score;
  $('#btitle').textContent=isB?`${B.F.n} · level ${B.F.lvl}`:`${B.sprite?'Workshop':'Focus'}: ${B.N.n}`;
  const bar=$('#bebar');if(isB){bar.style.width=clamp(EH/(Math.round(B.F.hp*(B.F.boss?2.2:3.5))),0,1)*100+'%';$('#betxt').textContent=`${Math.max(0,Math.ceil(EH))} HP`;$('#bsub').textContent=B.delve?dBattleSub():''}
  else{const st=FOCUS_STARS.filter(t=>SC>=t).length,nx=FOCUS_STARS[st];bar.style.width=clamp(SC/FOCUS_STARS[2],0,1)*100+'%';$('#betxt').textContent=`${SC} pts ${'★'.repeat(st)}`;$('#bsub').textContent=`${Math.max(0,B.max-B.moves)} moves left · match ${THEME[B.theme].tgt}${bMechText()}${nx?` · next ★ ${nx}`:''}`}
  $('#bpbar').style.width=isB?clamp(PH/B.pmax,0,1)*100+'%':'100%';{const bt=$('#bptxt'),h=isB?`${meName()?`<span class="bpn">${esc(meName())} </span>`:''}${Math.max(0,Math.ceil(PH))} / ${B.pmax}${BL>0?` · 🛡 ${BL}`:''}`:`Mastery ${'★'.repeat(S.mastery[B.node]||0)||'none yet'}`;if(bt.dataset.h!==h){bt.dataset.h=h;bt.innerHTML=h}}
  $('#bplayer').hidden=!isB&&false;{const pi=$('#bpimg'),pu=portrait('player',80);if(pi&&pi.getAttribute('src')!==pu)pi.src=pu}
  const sp=$('#bspirits');const key=S.party.join(',');if(force||sp.dataset.k!==key){sp.dataset.k=key;sp.innerHTML=S.party.length?S.party.map(g=>`<button class="bsp" data-bsp="${g}" aria-label="${GRUBS[g].act.n}"><img src="${portrait(g)}" alt=""><i class="ring"></i><b class="tap">TAP</b><span>${icoHTML(GRUB_AB[g],11,'bare')}${GRUBS[g].act.n}</span><em><img src="${tileIconURL(GEL[g])}" alt="${ELN[GEL[g]]}"></em></button>`).join(''):`<p class="small muted">Spirits in your party charge up here when you match their tiles.</p>`}
  for(const b of sp.querySelectorAll('.bsp')){const g=b.dataset.bsp,c=Math.max(0,(B.charge[g]||0)-(PD.ch[g]||0));b.style.setProperty('--p',Math.round(c*100)+'%');b.classList.toggle('full',c>=1);b.setAttribute('aria-label',GRUBS[g].act.n+(c>=1?': ready, tap to use':''))}
  document.body.classList.toggle('calm',bCalm());bIntent()}
