// Gruglin Summongineering: Delves, the turn-based map (PLAN_delves.md, notes/delves.md).
// Classic script; all js/ files share one top-level scope (notes/code.md).
// D1 (map core): seeded floors, fog, moving, the turn lock, five monster kinds, stairs.
// D2 (encounters): Ambush / Even / Jumped, skirmish boards, HP and charge carry-over, jump-after-fight.
// Not reachable by players yet: only __G.openDelve() and a test-mode button.
'use strict';
const DCOLS=11,DROWS=17,DSIGHT=4.5,DSTEP=.13,DSKIRM=6,DEVERY=2;
const DDIRS=[[0,-1],[1,0],[0,1],[-1,0]];
// Each kind is told apart by its icon (a shape), never by colour.
const DKINDS={
  wanderer:{ic:'↻',n:'Wanderer',d:'takes a random step, or stays put'},
  chaser:{ic:'‼︎',n:'Chaser',d:'comes straight at you once it sees you'},
  sleeper:{ic:'Zz',n:'Sleeper',d:"doesn't move until you end a turn next to it"},
  guard:{ic:'⚓︎',n:'Guard',d:'never leaves the stairs, and hits anyone who stops beside it'},
  slowpoke:{ic:'⏳︎',n:'Slowpoke',d:'moves every other turn'}};
// How a fight starts (PLAN_delves.md "Meeting a monster"). The word and its mark carry the meaning.
const DENC={ambush:{ic:'▲',n:'Ambush',d:'its attack comes 2 moves later'},even:{ic:'●',n:'Even',d:'a normal start'},jumped:{ic:'▼',n:'Jumped',d:'its first attack comes 1 move sooner'}};
let D=null;
// seeded random (mulberry32); the state lives on the object so a floor can be saved and resumed
function dRand(o){o.rs=(o.rs+0x6D2B79F5)|0;let t=o.rs;t=Math.imul(t^t>>>15,1|t);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
const dIn=(x,y)=>x>=0&&y>=0&&x<DCOLS&&y<DROWS;
const dCheb=(ax,ay,bx,by)=>Math.max(Math.abs(ax-bx),Math.abs(ay-by));
const dOrth=(ax,ay,bx,by)=>Math.abs(ax-bx)+Math.abs(ay-by)===1;
// breadth-first distances over floor tiles; block(x,y) marks extra blocked tiles
function dBfs(g,sx,sy,block){const dist=new Int16Array(DCOLS*DROWS).fill(-1);const q=[sx+sy*DCOLS];dist[q[0]]=0;
  for(let h=0;h<q.length;h++){const c=q[h],x=c%DCOLS,y=(c/DCOLS)|0;for(const[dx,dy]of DDIRS){const nx=x+dx,ny=y+dy,n=nx+ny*DCOLS;
    if(!dIn(nx,ny)||g[ny][nx]||dist[n]>=0||(block&&block(nx,ny)))continue;dist[n]=dist[c]+1;q.push(n)}}return dist}

/* =================== FLOOR GENERATION =================== */
// Rooms and corridors on an 11×17 grid (the whole floor fits a phone held upright). Every room is
// joined to the next, so the start always reaches the stairs (tested over 1,000 seeds).
function delveGen(seed,floor){const r={rs:(Math.imul(seed|0,7919)+floor*104729)|0};const R=()=>dRand(r),RI=(a,b)=>a+Math.floor(R()*(b-a+1));
  const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
  const g=[];for(let y=0;y<DROWS;y++)g.push(Array(DCOLS).fill(1));
  const rooms=[];for(let n=0;n<400&&rooms.length<6;n++){const w=RI(3,5),h=RI(3,4),x=RI(1,DCOLS-1-w),y=RI(1,DROWS-1-h);
    if(rooms.some(o=>x<=o.x+o.w&&o.x<=x+w&&y<=o.y+o.h&&o.y<=y+h))continue;rooms.push({x,y,w,h})}
  rooms.sort((a,b)=>(a.y+a.h/2)-(b.y+b.h/2)||a.x-b.x);
  for(const o of rooms)for(let y=o.y;y<o.y+o.h;y++)for(let x=o.x;x<o.x+o.w;x++)g[y][x]=0;
  const mid=o=>[o.x+Math.floor(R()*o.w),o.y+Math.floor(R()*o.h)];
  const dig=(a,b)=>{const[ax,ay]=mid(a),[bx,by]=mid(b);const hf=R()<.5;let x=ax,y=ay;
    const line=(tx,ty)=>{while(x!==tx||y!==ty){x+=Math.sign(tx-x);y+=Math.sign(ty-y);g[y][x]=0}};
    if(hf){line(bx,y);line(bx,by)}else{line(x,by);line(bx,by)}};
  for(let i=1;i<rooms.length;i++)dig(rooms[i-1],rooms[i]);
  if(rooms.length>3&&R()<.6)dig(rooms[0],rooms[2+Math.floor(R()*(rooms.length-2))]); // a loop, so a chase can be dodged
  const sr=rooms[Math.floor(R()*rooms.length)];const start={x:sr.x+Math.floor(R()*sr.w),y:sr.y+Math.floor(R()*sr.h)};
  const dist=dBfs(g,start.x,start.y);let stairs=null,best=-1;
  for(const o of rooms)for(let y=o.y;y<o.y+o.h;y++)for(let x=o.x;x<o.x+o.w;x++){const d=dist[x+y*DCOLS];if(d>best){best=d;stairs={x,y}}}
  // monsters: a guard beside the stairs, the rest far from the start and never next to each other
  const pool=floor<=1?['mudslug','mudslug','thornback']:floor===2?['mudslug','thornback','thornback','grubcrab']:['thornback','grubcrab','grubcrab'];
  const kinds=['guard','wanderer','sleeper','chaser'];if(floor>=2)kinds.push('slowpoke');if(floor>=3)kinds.push('wanderer');
  const mons=[];const taken=(x,y)=>(x===stairs.x&&y===stairs.y)||(x===start.x&&y===start.y)||mons.some(m=>dCheb(m.x,m.y,x,y)<=1);
  const add=(type,x,y)=>mons.push({id:mons.length,type,kind:type==='guard'?pool[pool.length-1]:pool[Math.floor(R()*pool.length)],x,y,dir:-1,ph:0});
  for(const[dx,dy]of shuffle(DDIRS.slice())){const x=stairs.x+dx,y=stairs.y+dy;if(!dIn(x,y)||g[y][x]||dCheb(x,y,start.x,start.y)<3)continue;
    if(dBfs(g,start.x,start.y,(bx,by)=>bx===x&&by===y)[stairs.x+stairs.y*DCOLS]<0)continue;add('guard',x,y);break}
  const cand=[];for(let y=0;y<DROWS;y++)for(let x=0;x<DCOLS;x++)if(!g[y][x])cand.push([x,y,dist[x+y*DCOLS]]);shuffle(cand);
  for(const type of kinds.slice(1))for(const far of[6,4,3]){const c=cand.find(([x,y,d])=>d>=far&&dCheb(x,y,start.x,start.y)>=3&&!taken(x,y));if(c){add(type,c[0],c[1]);break}}
  return{seed,floor,g,start,stairs,mons,rooms}}

/* =================== OPEN, FLOORS, FOG =================== */
function openDelve(seed){if(B)return;closeSheet();seed=seed==null?Math.floor(Math.random()*1e9):seed;
  D={seed,floor:0,turn:0,path:[],walkT:0,pend:null,info:null,fx:[],t:0,hp:maxHP(),charge:{}};delveFloor(1);$('#dwrap').hidden=false;dHUD();return D}
function closeDelve(){D=null;$('#dwrap').hidden=true;dirtyUI=true}
function dSetFloor(f){Object.assign(D,{g:f.g,stairs:f.stairs,mons:f.mons,px:f.start.x,py:f.start.y,turn:0,path:[],pend:null,info:null,
  seen:new Uint8Array(DCOLS*DROWS),lit:new Uint8Array(DCOLS*DROWS),rs:(Math.imul(f.seed|0,31)+f.floor*977+12345)|0});
  D.prx=D.px;D.pry=D.py;for(const m of D.mons){m.rx=m.x;m.ry=m.y}dFov();dPlan();D.vis=dVisIds()}
function delveFloor(n){D.floor=n;dSetFloor(delveGen(D.seed,n))}
// a hand-made floor for tests: rows of '#' wall, '.' floor, '>' stairs, '@' you; mons [{type,kind,x,y}]
function delveLoad(rows,mons){if(!D)D={seed:1,floor:1,turn:0,path:[],walkT:0,pend:null,info:null,fx:[],t:0,hp:maxHP(),charge:{}};
  const g=[],st={x:0,y:0},pl={x:1,y:1};for(let y=0;y<DROWS;y++){g.push([]);for(let x=0;x<DCOLS;x++){const c=(rows[y]||'')[x]||'#';g[y].push(c==='#'?1:0);if(c==='>'){st.x=x;st.y=y}if(c==='@'){pl.x=x;pl.y=y}}}
  dSetFloor({seed:1,floor:1,g,start:pl,stairs:st,mons:mons.map((m,i)=>Object.assign({id:i,kind:'mudslug',dir:-1,ph:0},m))});return D}
// line of sight: a wall between you and a tile hides it
function dLos(x0,y0,x1,y1){let dx=Math.abs(x1-x0),dy=-Math.abs(y1-y0),sx=x0<x1?1:-1,sy=y0<y1?1:-1,e=dx+dy,x=x0,y=y0;
  while(x!==x1||y!==y1){const e2=2*e;if(e2>=dy){e+=dy;x+=sx}if(e2<=dx){e+=dx;y+=sy}if((x!==x1||y!==y1)&&D.g[y][x])return false}return true}
function dFov(){D.lit.fill(0);for(let y=0;y<DROWS;y++)for(let x=0;x<DCOLS;x++){if(Math.hypot(x-D.px,y-D.py)>DSIGHT)continue;
  if(dLos(D.px,D.py,x,y)){D.lit[x+y*DCOLS]=1;D.seen[x+y*DCOLS]=1}}}
const dLit=(x,y)=>!!D.lit[x+y*DCOLS];
const dVisIds=()=>D.mons.filter(m=>dLit(m.x,m.y)).map(m=>m.id);
const dMonAt=(x,y)=>D.mons.find(m=>m.x===x&&m.y===y);

/* =================== MONSTER RULES =================== */
// Awareness and the next step are worked out at the end of every turn (dPlan), so the arrow over a
// monster always shows what it will do if you wait. Chasers re-aim at wherever you step.
const dChasing=m=>m.type==='chaser'&&m.awake||m.type==='sleeper'&&m.awake||m.type==='slowpoke'&&m.awake;
const dRests=m=>m.type==='slowpoke'&&m.ph%2===1;
function dChaseStep(m){const dist=dBfs(D.g,D.px,D.py,(x,y)=>!(x===m.x&&y===m.y)&&!!dMonAt(x,y));const own=dist[m.x+m.y*DCOLS];if(own<0)return null;
  for(const[dx,dy]of DDIRS){const nx=m.x+dx,ny=m.y+dy;if(!dIn(nx,ny))continue;const d=dist[nx+ny*DCOLS];if(d>=0&&d<own)return[dx,dy]}return null}
function dFreeFor(m,x,y){return dIn(x,y)&&!D.g[y][x]&&!(x===D.stairs.x&&y===D.stairs.y)&&!D.mons.some(o=>o!==m&&o.x===x&&o.y===y)}
function dWanderPick(m){const opts=[null];for(const d of DDIRS)if(dFreeFor(m,m.x+d[0],m.y+d[1]))opts.push(d);return opts[Math.floor(dRand(D)*opts.length)]}
function dPlan(){for(const m of D.mons){
    if(m.type==='chaser'||m.type==='slowpoke'){if(dLit(m.x,m.y))m.awake=true}
    if(m.type==='sleeper'&&!m.awake&&dCheb(m.x,m.y,D.px,D.py)<=1){m.awake=true;m.groggy=1;dPop(m,'!')} // groggy until its first step: still an Ambush
    if(m.jump){if(dOrth(m.x,m.y,D.px,D.py)){m.next=[D.px-m.x,D.py-m.y];continue}m.jump=0}
    if(m.type==='guard')m.next=dOrth(m.x,m.y,D.px,D.py)?[D.px-m.x,D.py-m.y]:null;
    else if(dChasing(m))m.next=dChaseStep(m);
    else if(m.type==='wanderer'||m.type==='slowpoke'){if(m.next===undefined)m.next=dWanderPick(m)}
    else m.next=null}}
// every monster takes its step, in id order; the first to walk into you starts a fight
function dMonsters(){let hit=null;for(const m of D.mons){
    if(m.stun){m.stun=0;continue}
    if(dRests(m)){m.ph++;continue}
    m.groggy=0;
    // jump-after-fight: a monster that was next to you when a fight ended goes for you, if you're still there
    const s=m.jump?(dOrth(m.x,m.y,D.px,D.py)?[D.px-m.x,D.py-m.y]:dChasing(m)?dChaseStep(m):null):m.type==='guard'?m.next:dChasing(m)?dChaseStep(m):m.next;m.jump=0;
    if(m.type==='wanderer'||m.type==='slowpoke')m.next=undefined;
    if(m.type==='slowpoke')m.ph++;
    if(!s)continue;const nx=m.x+s[0],ny=m.y+s[1];if(s[0])m.dir=s[0]>0?1:-1;
    if(nx===D.px&&ny===D.py){if(!hit)hit=m;continue}
    if(m.type!=='guard'&&dFreeFor(m,nx,ny)){m.x=nx;m.y=ny}}
  return hit}

/* =================== YOUR TURN =================== */
// One step (or a wait when dx=dy=0). A wall costs no turn. Returns what happened.
function delveAct(dx,dy){if(!D||D.pend||B)return'busy';const tx=D.px+dx,ty=D.py+dy;D.info=null;
  if(dx||dy){if(!dIn(tx,ty)||D.g[ty][tx]){sfx('bonk');dShake(dx,dy);D.path=[];return'wall'}
    const m=dMonAt(tx,ty);if(m){if(dx)D.pdir=dx;D.bump={dx,dy,t:.18};D.turn++;D.path=[];dFight(m,'you',.18);return'fight'}
    D.px=tx;D.py=ty;if(dx)D.pdir=dx;sfx('land');
    if(tx===D.stairs.x&&ty===D.stairs.y){D.path=[];sfx('level');delveFloor(D.floor+1);dToast(`Floor ${D.floor}`);dHUD();return'stairs'}}
  else sfx('swap');
  const before=D.vis||[];const hit=dMonsters();D.turn++;dFov();dPlan();D.vis=dVisIds();
  if(hit){D.path=[];hit.bumpT=.18;dFight(hit,'it',.3);dHUD();return'jumped'}
  // walking stops when a monster comes into view or next to you
  if(D.path.length&&(D.vis.some(id=>!before.includes(id))||D.mons.some(m=>dLit(m.x,m.y)&&dCheb(m.x,m.y,D.px,D.py)<=1))){D.path=[];for(const id of D.vis)if(!before.includes(id))dPop(D.mons.find(m=>m.id===id),'!')}
  dHUD();return dx||dy?'step':'wait'}
// walk to a seen tile along the shortest known path (monsters you can see are walked around)
function delveWalkTo(x,y){if(!D||D.pend||B)return false;if(!dIn(x,y)||!D.seen[x+y*DCOLS]||D.g[y][x])return false;
  const known=(bx,by)=>!D.seen[bx+by*DCOLS]||(dLit(bx,by)&&!!dMonAt(bx,by));const dist=dBfs(D.g,x,y,(bx,by)=>known(bx,by)&&!(bx===D.px&&by===D.py));
  if(dist[D.px+D.py*DCOLS]<0)return false;const path=[];let cx=D.px,cy=D.py;
  while(cx!==x||cy!==y){let mv=null;for(const[dx,dy]of DDIRS){const nx=cx+dx,ny=cy+dy;if(dIn(nx,ny)&&dist[nx+ny*DCOLS]>=0&&dist[nx+ny*DCOLS]<dist[cx+cy*DCOLS]){mv=[dx,dy];break}}if(!mv)break;path.push(mv);cx+=mv[0];cy+=mv[1]}
  D.path=path;D.dest={x,y};D.walkT=0;return path.length>0}

/* =================== FIGHTS =================== */
// Ordinary monsters get a skirmish board (DSKIRM moves); the guard at the stairs is an elite and
// gets the full board (the boss is D3). Your HP and spirit charge carry from fight to fight; a
// monster that survives keeps its HP and its attack dial.
const dSkirms=m=>m.type!=='guard';
// what bumping m from where you stand starts as: asleep (or just woken), or its arrow points away
// from you (you come at its back), is an Ambush; anything else is Even. It walking into you is Jumped.
function dEnc(m,who){if(who==='it')return'jumped';if(m.type==='sleeper'&&(!m.awake||m.groggy))return'ambush';
  const ax=m.x-D.px,ay=m.y-D.py;return m.next&&m.next[0]===ax&&m.next[1]===ay?'ambush':'even'}
function dFight(m,who,delay){D.pend={id:m.id,who,enc:dEnc(m,who),t:delay||0};if(!delay)dOpenFight()}
function dOpenFight(){const p=D.pend,m=D.mons.find(o=>o.id===p.id);if(!m){D.pend=null;return}openBattle(m.kind);if(!B)return;
  const base=m.until||DEVERY;B.delve={id:m.id,who:p.who,enc:p.enc};B.until=p.enc==='ambush'?base+2:p.enc==='jumped'?Math.max(1,base-1):base;
  B.php=Math.max(1,Math.min(B.pmax,D.hp));if(m.hp)B.ehp=m.hp;B.charge=Object.assign({},D.charge);B.skirm=dSkirms(m)?DSKIRM:0;
  const E=DENC[p.enc];bFloat(`${E.ic} ${E.n.toUpperCase()}!`,3,BN/2-1,p.enc==='ambush'?'#ffe08a':p.enc==='jumped'?'#ffb0a0':'#f1ead2',1);bHUD(true)}
// the skirmish's moves ran out with both sides standing (called from the battle's onTurn)
function dSkirmEnd(){if(!B||B.done)return;B.done=true;B.skirmEnd=1;sfx('whoosh');const hp=Math.max(1,Math.ceil(B.ehp));
  $('#bresult').innerHTML=`<div class="box"><h2>Skirmish over</h2><p>The ${esc(B.F.n)} backs off with <b>${hp} HP</b> left. It remembers the fight: its next attack comes in ${B.until} move${B.until===1?'':'s'}.</p>
    <p class="small muted">Finish it on the map, or slip away. Your HP stays as it is.</p><div class="row"><button class="btn" data-act="bDone">Done</button></div></div>`;
  if(B.fl&&B.fl.length)B.resWait=1;else $('#bresult').hidden=false;dirtyUI=true}
// the line under the foe's HP bar in a delve battle
function dBattleSub(){const E=DENC[B.delve.enc];return`${E.ic} ${E.n}`+(B.skirm?` · Skirmish: ${Math.max(0,B.skirm-B.moves)} of ${B.skirm} moves left`:' · Full fight')}
// called by bClose() in board.js when a delve battle closes
function delveAfterBoard(was){if(!D)return;D.pend=null;D.hp=Math.max(0,Math.min(maxHP(),Math.ceil(was.php)));D.charge=Object.assign({},was.charge);
  if(D.hp<=0){closeDelve();toast('You fainted. Your spirits carry you home.');return} // D3 banks the loot first
  const m=D.mons.find(o=>o.id===was.delve.id);
  if(m){if(was.won){D.mons=D.mons.filter(o=>o!==m);dPuff(m)}
    else{m.hp=Math.max(1,Math.ceil(was.ehp));m.until=Math.max(1,was.until);if(was.skirmEnd)dPop(m,`${m.hp} HP`);else{m.stun=1;dPop(m,'…')}}} // a monster you flee from loses its next step
  dFov();dPlan();
  for(const o of D.mons)if(!o.stun&&dLit(o.x,o.y)&&dOrth(o.x,o.y,D.px,D.py)){o.jump=1;o.next=[D.px-o.x,D.py-o.y]} // next to you now: it jumps you next
  D.vis=dVisIds();dHUD()}

/* =================== FEEDBACK =================== */
function dPop(m,txt){if(m)D.fx.push({x:m.x+.5,y:m.y,txt,t:0,life:.9})}
function dPuff(m){D.fx.push({x:m.x+.5,y:m.y+.5,puff:1,t:0,life:.5})}
function dShake(dx,dy){D.shake={dx,dy,t:.15}}
function dToast(t){toast(t)}
function dHUD(){if(!D)return;$('#dfloor').textContent=`Floor ${D.floor}`;$('#dturn').textContent=`Turn ${D.turn}`;
  const mh=maxHP(),hp=Math.min(mh,D.hp);$('#dhpf').style.width=hp/mh*100+'%';$('#dhpt').textContent=`${hp} / ${mh}`;$('#dhint').hidden=D.turn>8||D.floor>1;
  const i=D.info,el=$('#dinfo');if(i!=null){const m=D.mons.find(o=>o.id===i);if(m&&dLit(m.x,m.y)){const K=DKINDS[m.type];
      const st=m.type==='sleeper'?(m.awake?' It is awake now, and coming for you.':' It is fast asleep.'):m.type==='chaser'?(m.awake?' It has seen you!':''):m.type==='slowpoke'?(dRests(m)?' It rests next turn.':' It moves next turn.'):'';
      const fight=dSkirms(m)?`Skirmish: ${DSKIRM} moves.`:'Full fight: it guards the stairs.',hurt=m.hp?` ${m.hp} HP left.`:'';
      const near=dOrth(m.x,m.y,D.px,D.py)?(E=>`<br><b>Bump it now: ${E.ic} ${E.n}</b> <span class="muted">(${E.d})</span>`)(DENC[dEnc(m,'you')]):'<br><span class="muted">Catch it asleep, or from behind, for an Ambush.</span>';
      el.innerHTML=`<b><span class="dic">${K.ic}</span> ${K.n}</b> · ${esc(FOES[m.kind].n)}<br><span class="muted">It ${K.d}.${st} ${fight}${hurt}</span>${near}`;el.hidden=false;return}}
  el.hidden=true}

/* =================== INPUT =================== */
function dCellAt(cx,cy){const L=D&&D.L;if(!L)return null;const x=Math.floor((cx-L.ox)/L.cw),y=Math.floor((cy-L.oy)/L.ch);return dIn(x,y)?[x,y]:null}
function delveTap(x,y){if(!D||D.pend||B)return;const m=dMonAt(x,y);
  if(m&&dLit(x,y)){if(dOrth(x,y,D.px,D.py)){delveAct(x-D.px,y-D.py);return}D.info=m.id;dHUD();return} // tap a far monster to read it
  if(x===D.px&&y===D.py){D.path=[];return}
  if(delveWalkTo(x,y)){const s=D.path.shift();delveAct(s[0],s[1])}else{sfx('bonk');D.fx.push({x:x+.5,y:y+.5,no:1,t:0,life:.45})}}
(function(){const c=$('#dcv');if(!c)return;let down=null;
  c.addEventListener('pointerdown',e=>{if(!D)return;unlockAudio();down={x:e.clientX,y:e.clientY}});
  c.addEventListener('pointerup',e=>{if(!D||!down)return;const r=c.getBoundingClientRect(),dx=e.clientX-down.x,dy=e.clientY-down.y;down=null;
    if(Math.hypot(dx,dy)>24){D.path=[];if(Math.abs(dx)>Math.abs(dy))delveAct(Math.sign(dx),0);else delveAct(0,Math.sign(dy));return} // swipe: one step
    const cell=dCellAt(e.clientX-r.left,e.clientY-r.top);if(cell)delveTap(cell[0],cell[1])});
  c.addEventListener('pointercancel',()=>{down=null});
  $('#dwait').addEventListener('click',()=>{if(D){D.path=[];delveAct(0,0)}});
  $('#dquit').addEventListener('click',()=>{if(D&&!B)closeDelve()});
  addEventListener('keydown',e=>{if(!D||B||!$('#modal').hidden)return;const k=e.key;
    const mv={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0],w:[0,-1],s:[0,1],a:[-1,0],d:[1,0]}[k];
    if(mv){e.preventDefault();D.path=[];delveAct(mv[0],mv[1])}else if(k===' '||k==='.'){e.preventDefault();D.path=[];delveAct(0,0)}})})();

/* =================== TICK =================== */
function delveTick(dt){if(!D)return;D.t+=dt;
  if(D.pend&&!B){D.pend.t-=dt;if(D.pend.t<=0)dOpenFight()}
  else if(!B&&D.path.length){D.walkT-=dt;if(D.walkT<=0){D.walkT=DSTEP;const s=D.path.shift();delveAct(s[0],s[1])}}
  const k=Math.min(1,dt*16);D.prx+=(D.px-D.prx)*k;D.pry+=(D.py-D.pry)*k;for(const m of D.mons){m.rx+=(m.x-m.rx)*k;m.ry+=(m.y-m.ry)*k;if(m.bumpT)m.bumpT=Math.max(0,m.bumpT-dt)}
  if(D.bump){D.bump.t-=dt;if(D.bump.t<=0)D.bump=null}if(D.shake){D.shake.t-=dt;if(D.shake.t<=0)D.shake=null}
  for(const f of D.fx)f.t+=dt;D.fx=D.fx.filter(f=>f.t<f.life)}

/* =================== DRAWING (look C · Tabletop) =================== */
const DOUT='#1b1a14';
const DTOPH={mudslug:20,thornback:26,grubcrab:26,bramblewolf:26,rotstump:38}; // how tall each foe stands, for its badge
function dRR(g,x,y,w,h,r){g.beginPath();g.roundRect(x,y,w,h,r)}
const dHash=(i,j)=>{const s=Math.sin(i*12.9898+j*78.233)*43758.5453;return s-Math.floor(s)};
function dLayout(c){const W=c.clientWidth,H=c.clientHeight,top=$('#dtop').getBoundingClientRect().bottom,bot=$('#dbot').getBoundingClientRect().top;
  const availH=Math.max(200,bot-top-14);const cw=Math.min((W-12)/DCOLS,availH/(DROWS*.8+.45));const ch=cw*.8,R=cw*.3;
  return{W,H,cw,ch,R,ox:(W-DCOLS*cw)/2,oy:top+(availH-DROWS*ch)/2+R*.7+6,sc:cw/42*.95}}
function dFlame(g,x,y,s,tt){const f=1+.08*Math.sin(tt*13)+.05*Math.sin(tt*7.3);g.save();g.translate(x,y);g.scale(s,s*f);
  const glow=g.createRadialGradient(0,-6,1,0,-6,16);glow.addColorStop(0,'rgba(255,210,120,.55)');glow.addColorStop(1,'rgba(255,210,120,0)');g.fillStyle=glow;g.beginPath();g.arc(0,-6,16,0,7);g.fill();
  g.fillStyle='#ff9a3a';g.beginPath();g.moveTo(0,-16);g.quadraticCurveTo(7,-6,5,-1);g.quadraticCurveTo(0,3,-5,-1);g.quadraticCurveTo(-7,-6,0,-16);g.fill();
  g.fillStyle='#fff1b0';g.beginPath();g.moveTo(0,-10);g.quadraticCurveTo(3.5,-4,2.5,-1);g.quadraticCurveTo(0,1,-2.5,-1);g.quadraticCurveTo(-3.5,-4,0,-10);g.fill();g.restore()}
// the tag under a monster next to you: what a bump starts as. Ambush is a bright pill, Even a dark one.
function dTag(g,x,y,E,m,k){const amb=E===DENC.ambush,txt=`${E.ic} ${E.n.toUpperCase()}`;g.save();g.font=`900 ${Math.round(Math.max(9,10*k))}px system-ui`;const w=g.measureText(txt).width+12,h=Math.max(14,15*k);
  dRR(g,x-w/2,y-h/2,w,h,h/2);g.fillStyle=amb?'#ffe08a':'rgba(16,23,15,.92)';g.fill();g.strokeStyle=amb?DOUT:'#f1ead2';g.lineWidth=1.5;g.stroke();
  g.fillStyle=amb?DOUT:'#f1ead2';g.textAlign='center';g.textBaseline='middle';g.fillText(txt,x,y+.5);g.restore()}
function dBadge(g,x,y,txt,k){const r=Math.max(9,10.5*k);g.save();g.fillStyle='rgba(16,23,15,.92)';g.strokeStyle='#f1ead2';g.lineWidth=1.6;g.beginPath();g.arc(x,y,r,0,7);g.fill();g.stroke();
  g.fillStyle='#f1ead2';g.font=(txt==='Zz'?`900 ${Math.round(r*.95)}px`:`700 ${Math.round(r*1.15)}px`)+' "Segoe UI Symbol",system-ui';g.textAlign='center';g.textBaseline='middle';g.fillText(txt,x,y+.5);g.restore()}
const DARW=[[-.2,-.07],[.04,-.07],[.04,-.17],[.3,0],[.04,.17],[.04,.07],[-.2,.07]];
function dArrow(g,S,m,later){const[dx,dy]=m.next;const mx=m.rx+.5+dx*.5,my=m.ry+.5+dy*.5;const pts=DARW.map(([f,s])=>S(mx+f*dx-s*dy,my+f*dy+s*dx));
  g.save();g.beginPath();pts.forEach((p,k)=>k?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.lineJoin='round';
  if(later){g.fillStyle='rgba(16,23,15,.55)';g.fill();g.setLineDash([3,2.5]);g.strokeStyle='#f1ead2';g.lineWidth=2;g.stroke()}
  else{g.strokeStyle=DOUT;g.lineWidth=4;g.stroke();g.fillStyle='#f1ead2';g.fill()}g.restore()}
function dStayRing(g,S,m,L){const[x,y]=S(m.rx+.5,m.ry+.5);g.save();g.strokeStyle='rgba(241,234,210,.75)';g.setLineDash([3,3]);g.lineWidth=1.5;g.beginPath();g.ellipse(x,y,L.cw*.43,L.ch*.3,0,0,7);g.stroke();g.restore()}
function dPlayer(g,x,y,sc,t){const moving=Math.abs(D.px-D.prx)+Math.abs(D.py-D.pry)>.05;
  drawGruglin(g,x,y,sc,{skin:'#7fbf4d',body:robeCol(),player:1,dir:D.pdir||1,moving,seed:0},t);
  const f=D.pdir===-1?-1:1;g.save();g.strokeStyle='#3a2a1a';g.lineWidth=1.4*sc;g.beginPath();g.moveTo(x+12*sc*f,y-16*sc);g.lineTo(x+15*sc*f,y-10*sc);g.stroke();
  g.fillStyle='#4a3a28';g.strokeStyle=DOUT;dRR(g,x+(f>0?11:-19)*sc,y-10*sc,8*sc,10*sc,2*sc);g.fill();g.stroke();g.restore();dFlame(g,x+15*sc*f,y-2*sc,.42*sc,t)}
function delveRender(){const c=$('#dcv');if(!c||!D)return;const dpr=Math.min(2,devicePixelRatio||1);
  if(c.width!==Math.round(c.clientWidth*dpr)||c.height!==Math.round(c.clientHeight*dpr)){c.width=Math.round(c.clientWidth*dpr);c.height=Math.round(c.clientHeight*dpr)}
  const L=D.L=dLayout(c),g=c.getContext('2d'),t=D.t,{cw:CW,ch:CH,R,ox,oy,sc}=L;g.setTransform(dpr,0,0,dpr,0,0);
  const S=(x,y)=>[ox+x*CW,oy+y*CH];
  const sky=g.createLinearGradient(0,0,0,L.H);sky.addColorStop(0,'#0f1a17');sky.addColorStop(1,'#040706');g.fillStyle=sky;g.fillRect(0,0,L.W,L.H);
  if(D.shake){const k=D.shake.t/.15*3;g.translate(D.shake.dx*k,D.shake.dy*k)}
  // the tabletop: a faint edge shows how big the floor is before it is explored
  g.fillStyle='rgba(241,234,210,.035)';g.fillRect(ox-4,oy-R-4,DCOLS*CW+8,DROWS*CH+R+8);g.strokeStyle='rgba(241,234,210,.12)';g.lineWidth=1;g.setLineDash([4,4]);g.strokeRect(ox-4.5,oy-R-4.5,DCOLS*CW+9,DROWS*CH+R+9);g.setLineDash([]);
  const vis=(i,j)=>D.lit[i+j*DCOLS]?2:D.seen[i+j*DCOLS]?1:0;
  const dark=(i,j)=>vis(i,j)===2?Math.max(0,Math.min(.3,(Math.hypot(i-D.prx,j-D.pry)-2)/3.2*.3)):.58;
  const wall=(i,j)=>!dIn(i,j)||D.g[j][i]===1;
  // floors, the stairs, then your walking route
  for(let j=0;j<DROWS;j++)for(let i=0;i<DCOLS;i++){if(wall(i,j)||!vis(i,j))continue;const x=ox+i*CW,y=oy+j*CH,n=dHash(i,j);
    g.fillStyle=shadeHex('#7a6550',(n-.5)*.12);g.fillRect(x,y,CW,CH);g.strokeStyle='rgba(30,20,10,.3)';g.lineWidth=1;g.strokeRect(x+.5,y+.5,CW-1,CH-1);
    for(let s=0;s<2;s++)ell(g,x+CW*.2+dHash(i+s,j)*CW*.6,y+CH*.2+dHash(i,j+s)*CH*.6,2.2,1.2,'rgba(40,28,16,.3)');
    if(i===D.stairs.x&&j===D.stairs.y){const p=CW*.1;g.fillStyle='#120d09';g.fillRect(x+p,y+p,CW-2*p,CH-2*p);const sh=(CH-2*p)/4;for(let s=0;s<3;s++){g.fillStyle=shadeHex('#6a5640',-s*.3);g.fillRect(x+p,y+p+s*sh,CW-2*p,sh)}g.strokeStyle=DOUT;g.lineWidth=1.6;g.strokeRect(x+p,y+p,CW-2*p,CH-2*p)}
    const a=dark(i,j);if(a){g.fillStyle=`rgba(4,7,8,${a})`;g.fillRect(x,y,CW,CH)}}
  const[px,py]=S(D.prx+.5,D.pry+.5);g.globalCompositeOperation='lighter';const lg=g.createRadialGradient(px,py,4,px,py,CW*4.2);lg.addColorStop(0,'rgba(255,190,110,.2)');lg.addColorStop(1,'rgba(255,190,110,0)');g.fillStyle=lg;g.fillRect(0,0,L.W,L.H);g.globalCompositeOperation='source-over';
  if(D.path.length){let x=D.px,y=D.py;g.fillStyle='rgba(241,234,210,.55)';for(const[dx,dy]of D.path){x+=dx;y+=dy;const[cx,cy]=S(x+.5,y+.5);g.beginPath();g.arc(cx,cy,2.6,0,7);g.fill()}
    const[dx2,dy2]=S(D.dest.x+.5,D.dest.y+.5);g.strokeStyle='#f1ead2';g.lineWidth=2;g.beginPath();g.ellipse(dx2,dy2,CW*.32,CH*.26,0,0,7);g.stroke()}
  // next-step arrows on the ground (solid: next turn; hollow dashed: it rests first); a dashed ring means it stays
  const shown=D.mons.filter(m=>dLit(m.x,m.y));
  const atYou=m=>m.next&&m.x+m.next[0]===D.px&&m.y+m.next[1]===D.py;
  for(const m of shown){if(atYou(m))continue;if(m.next)dArrow(g,S,m,dRests(m)||m.stun);else dStayRing(g,S,m,L)}
  // walls and sprites, row by row so nearer things overlap farther ones
  for(let j=0;j<DROWS;j++){for(let i=0;i<DCOLS;i++){if(!wall(i,j)||!vis(i,j))continue;const x=ox+i*CW,y=oy+j*CH-R,a=dark(i,j);
      if(!wall(i,j+1)&&vis(i,j+1)){g.fillStyle='#5a4532';g.fillRect(x,y+CH,CW,R);g.strokeStyle='rgba(0,0,0,.25)';g.lineWidth=1;g.beginPath();g.moveTo(x,y+CH+R/2);g.lineTo(x+CW,y+CH+R/2);g.stroke();if(a){g.fillStyle=`rgba(4,7,8,${a})`;g.fillRect(x,y+CH,CW,R)}}
      g.fillStyle=shadeHex('#4d6248',(dHash(i,j)-.5)*.15);g.fillRect(x,y,CW,CH);g.strokeStyle='rgba(0,0,0,.3)';g.lineWidth=1;g.strokeRect(x+.5,y+.5,CW-1,CH-1);
      if(dHash(j,i)<.5){g.strokeStyle='rgba(30,22,12,.5)';g.lineWidth=1.6;g.beginPath();g.moveTo(x+CW*.2,y+CH/2);g.quadraticCurveTo(x+CW/2,y+CH/2-6,x+CW*.8,y+CH/2+3);g.stroke()}
      if(a){g.fillStyle=`rgba(4,7,8,${a})`;g.fillRect(x,y,CW,CH)}}
    for(const m of shown)if(Math.round(m.ry)===j){let bx=0,by=0;if(m.bumpT){const k=Math.sin(m.bumpT/.18*Math.PI)*.3;bx=(D.px-m.x)*k;by=(D.py-m.y)*k}
      const[x,y]=S(m.rx+.5+bx,m.ry+.55+by);g.save();g.translate(x,y);g.scale(sc,sc);drawFoe(g,{kind:m.kind,dir:m.dir,seed:m.id*7+3,bump:0,flash:0,eng:0,cnt:0},0,0,m.type==='sleeper'&&!m.awake?0:t);g.restore()}
    if(Math.round(D.pry)===j){let bx=0,by=0;if(D.bump){const k=Math.sin(D.bump.t/.18*Math.PI)*.3;bx=D.bump.dx*k;by=D.bump.dy*k}
      const hop=Math.abs(Math.sin((Math.abs(D.px-D.prx)+Math.abs(D.py-D.pry))*Math.PI))*CH*.25;const[x,y]=S(D.prx+.5+bx,D.pry+.55+by);dPlayer(g,x,y-hop,sc,t)}}
  // an arrow that will hit you next turn is drawn over the sprites, so it is never hidden
  for(const m of shown)if(atYou(m))dArrow(g,S,m,dRests(m)||m.stun);
  // kind icons over every monster you can see
  for(const m of shown){const[x,y]=S(m.rx+.5,m.ry+.55);const ic=m.type==='sleeper'&&m.awake?'!':DKINDS[m.type].ic,by=y-(DTOPH[m.kind]||26)*sc-14;dBadge(g,x,by,ic,CW/42);
    if(m.hp){const F=FOES[m.kind],full=Math.round(F.hp*(F.boss?2.2:3.5)),w=CW*.7,h=Math.max(4,CW*.11),bx=x-w/2,yy=by+Math.max(9,10.5*CW/42)+3; // a wounded monster's HP
      g.fillStyle='rgba(16,23,15,.92)';g.fillRect(bx-1,yy-1,w+2,h+2);g.fillStyle='#f1ead2';g.fillRect(bx,yy,w*Math.max(0,Math.min(1,m.hp/full)),h)}
    if(!D.pend&&dOrth(m.x,m.y,D.px,D.py))dTag(g,x,y+CH*.42,DENC[dEnc(m,'you')],m,CW/42);if(D.info===m.id){g.save();g.strokeStyle='#f2c14e';g.lineWidth=2.5;g.setLineDash([5,3]);g.beginPath();g.ellipse(x,y-CH*.1,CW*.5,CH*.38,0,0,7);g.stroke();g.restore()}}
  // pops: '!' when a monster is spotted or wakes, a puff when one is beaten, a cross on a tap you can't reach
  for(const f of D.fx){const p=f.t/f.life;const[x,y]=S(f.x,f.y);g.save();g.globalAlpha=1-p;
    if(f.puff){g.strokeStyle='#f1ead2';g.lineWidth=3;g.beginPath();g.arc(x,y,CW*(.2+p*.6),0,7);g.stroke()}
    else if(f.no){g.strokeStyle='#f1ead2';g.lineWidth=3;const r=CW*.22;g.beginPath();g.moveTo(x-r,y-r);g.lineTo(x+r,y+r);g.moveTo(x+r,y-r);g.lineTo(x-r,y+r);g.stroke()}
    else{g.font='900 22px system-ui';g.textAlign='center';g.lineWidth=4;g.strokeStyle=DOUT;const yy=y-56*sc-p*14;g.strokeText(f.txt,x,yy);g.fillStyle='#ffe08a';g.fillText(f.txt,x,yy)}g.restore()}}
