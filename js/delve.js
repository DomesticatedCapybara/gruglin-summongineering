// Gruglin Summongineering: Delves, the turn-based map (PLAN_delves.md, notes/delves.md).
// Classic script; all js/ files share one top-level scope (notes/code.md).
// D1 (map core): seeded floors, fog, moving, the turn lock, five monster kinds, stairs.
// D2 (encounters): Ambush / Even / Jumped, skirmish boards, HP and charge carry-over, jump-after-fight.
// D3 (the delve loop): 3 floors and a boss floor, haul banked at each staircase, fainting, the lantern,
// rewards, saving every turn, and the burrow door in Hollowburrow that opens after Thornback and two spirits.
// D4 (floor things): chests (some guarded), springs, shrines and boons, traps, skill obstacles, hidden caches,
// spirit map powers, and the delve material (Burrowglass) with its gear.
// D5 (feel and balance): delve sounds and step juice, a gentle tutorial floor for the first delve, and the numbers
// tuned with bot runs (tests/sim.html).
'use strict';
const DCOLS=11,DROWS=17,DSIGHT=4.5,DSTEP=.13,DSKIRM=6,DEVERY=2,DFLOORS=3,DLAMP=70; // D5: the lantern was 80 steps
const DDIRS=[[0,-1],[1,0],[0,1],[-1,0]];
// Each kind is told apart by its icon (a shape), never by colour.
const DKINDS={
  wanderer:{ic:'↻',n:'Wanderer',d:'takes a random step, or stays put'},
  chaser:{ic:'‼︎',n:'Chaser',d:'comes straight at you once it sees you'},
  sleeper:{ic:'Zz',n:'Sleeper',d:"doesn't move until you end a turn next to it"},
  guard:{ic:'⚓︎',n:'Guard',d:'never leaves the stairs, and hits anyone who stops beside it'},
  slowpoke:{ic:'⏳︎',n:'Slowpoke',d:'moves every other turn'},
  boss:{ic:'♛',n:'Boss',d:'guards the hoard and never leaves it; beat it to open the hoard'}};
// guards and the boss never move; they hit anyone who stops beside them
const dStill=m=>m.type==='guard'||m.type==='boss';
const dBossFloor=()=>!!D&&D.floor>DFLOORS;
// the delve door opens after Thornback is beaten and two spirits are called back (PLAN_delves.md "Unlock")
const delveOpen=(s=S)=>!!(((s.beaten||{}).thornback&&(s.grubs||[]).length>=2)||((s.built||{}).door));
// the boss: a bigger, older Thornback (D5 may bring delve-only monsters)
const DBOSS={n:'Thornback Elder',hp:4.5,atk:5,xp:3}; // D5: was 2× HP, +2 attack, which the bot runs beat every time
// D5 balance knobs (notes/delves.md "Balance (D5)", tested with tests/sim.html): the foes on each floor, each foe's HP
// scale down here, and the lantern's steps a floor
// The last foe of a pool also stands guard by the stairs. D5: no Grubcrab on floor 2, one in four on floor 3, and a
// delve Grubcrab has 60% of its HP (a skirmish wore a new delver down by a third of their HP and left it standing).
const DPOOL={1:['mudslug','mudslug','thornback'],2:['mudslug','thornback','mudslug','thornback'],3:['thornback','grubcrab','mudslug','thornback'],boss:['mudslug','thornback']};
const DHPM={grubcrab:.6};
const DTUNE={lamp:DLAMP};
const dBossF=()=>{const F=FOES.thornback;return Object.assign({},F,{n:DBOSS.n,hp:Math.round(F.hp*DBOSS.hp),atk:F.atk+DBOSS.atk,xp:F.xp*DBOSS.xp})};
const dFullHP=m=>{const F=m.type==='boss'?dBossF():FOES[m.kind];return Math.round(F.hp*(F.boss?2.2:3.5)*(m.type==='boss'?1:DHPM[m.kind]||1))};
// How a fight starts (PLAN_delves.md "Meeting a monster"). The word and its mark carry the meaning.
const DENC={ambush:{ic:'▲',n:'Ambush',d:'its attack comes 2 moves later'},even:{ic:'●',n:'Even',d:'a normal start'},jumped:{ic:'▼',n:'Jumped',d:'its first attack comes 1 move sooner'}};
// D4: things on a floor. Each is drawn as its own shape on the map; ic is its symbol on cards. Never colour alone.
const DTH={
  chest:{ic:'🧰',n:'Chest',d:'Step on it to open it. What is inside goes into your haul.'},
  spring:{ic:'⛲',n:'Spring',d:'Step in to heal half your HP, once. It waits for you if you are not hurt.'},
  shrine:{ic:'🕯️',n:'Shrine',d:'Step on it to choose a boon for the rest of this delve.'},
  bramble:{ic:'🌾',n:'Bramble',sk:'woodcut',d:'a thorny wall. Woodcutting chops through it.'},
  rubble:{ic:'🪨',n:'Rubble',sk:'mining',d:'a heap of fallen rock. Mining breaks it.'},
  pool:{ic:'🌊',n:'Pool',sk:'fishing',d:'deep water. Fishing gets you across.'},
  cache:{ic:'✖️',n:'Hidden cache',sk:'forage',d:'Something is buried here. Step on it to dig it up.'},
  trap:{ic:'⚠️',n:'Trap',d:''}};
const DTRAP={root:{ic:'🌱',n:'Root trap',d:'roots tiles on your next board'},pit:{ic:'🕳️',n:'Pit',d:'drops you a floor and costs some HP'},alarm:{ic:'🔔',n:'Alarm',d:'wakes every sleeper on the floor'}};
// shrine boons: each ties to a tile (its shape icon and name show with it) and lasts the rest of the delve
const DBOONS={
  heartgrain:{e:'wood',n:'Heartgrain',d:'Wood tiles hit half again as hard.'},
  bedrock:{e:'stone',n:'Bedrock',d:'Stone tiles give double block.'},
  tidewell:{e:'water',n:'Tidewell',d:'Every Water tile you match heals 1 HP.'},
  deepmoss:{e:'moss',n:'Deep Moss',d:'Moss heals half again as much.'},
  tinkered:{e:'junk',n:'Tinkered',d:'Junk tiles charge your spirits too.'},
  livewire:{e:'spark',n:'Live Wire',d:'Spark tiles hit half again as hard.'}};
// spirit map powers: each spirit in the party can use its power once a floor (no turn taken)
const DPOW={
  chopsy:{ic:'🪓',n:'Fell',d:'fells a bramble you can see, at any level'},
  clonk:{ic:'⛏️',n:'Tunnel',d:'breaks rubble you can see, at any level'},
  gloop:{ic:'💧',n:'Ford',d:'helps you across pools on this floor, at any level'},
  mendle:{ic:'🌿',n:'Mend',d:'heals half your HP'},
  pip:{ic:'🔭',n:'Lookout',d:'spots every trap and hidden cache near you'},
  brakka:{ic:'✊',n:'Shove',d:'shoves a monster beside you back a tile; it loses its next step'},
  sparkwick:{ic:'🔥',n:'Flare',d:'adds 25 steps of light to your lantern'},
  fernwhisk:{ic:'🗺️',n:'Scout',d:'maps the whole floor, traps and hidden caches too'}};
const DGLASS=['glassfang','glassward','glassmail'];
// the lantern: 70 steps, plus 10 for each Burrowglass piece you own (it glows)
const dLampMax=()=>DTUNE.lamp+10*DGLASS.filter(k=>has(k)).length;
// the skill level an obstacle or cache asks for: 6, 10, 14 (the boss floor as floor 3); D5: was 7, 11, 15
const DOBL=f=>2+4*Math.min(f,DFLOORS);
let D=null;
// seeded random (mulberry32); the state lives on the object so a floor can be saved and resumed
function dRand(o){o.rs=(o.rs+0x6D2B79F5)|0;let t=o.rs;t=Math.imul(t^t>>>15,1|t);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
const dIn=(x,y)=>x>=0&&y>=0&&x<DCOLS&&y<DROWS;
const dCheb=(ax,ay,bx,by)=>Math.max(Math.abs(ax-bx),Math.abs(ay-by));
const dOrth=(ax,ay,bx,by)=>Math.abs(ax-bx)+Math.abs(ay-by)===1;
// breadth-first distances over floor tiles; block(x,y) marks extra blocked tiles
function dBfs(g,sx,sy,block,pass){const dist=new Int16Array(DCOLS*DROWS).fill(-1);const q=[sx+sy*DCOLS];dist[q[0]]=0;
  for(let h=0;h<q.length;h++){const c=q[h],x=c%DCOLS,y=(c/DCOLS)|0;for(const[dx,dy]of DDIRS){const nx=x+dx,ny=y+dy,n=nx+ny*DCOLS;
    if(!dIn(nx,ny)||(g[ny][nx]&&!(pass&&pass(nx,ny)))||dist[n]>=0||(block&&block(nx,ny)))continue;dist[n]=dist[c]+1;q.push(n)}}return dist}

/* =================== FLOOR GENERATION =================== */
// Rooms and corridors on an 11×17 grid (the whole floor fits a phone held upright). Every room is
// joined to the next, so the start always reaches the stairs (tested over 1,000 seeds).
function delveGen(seed,floor,tut){if(tut&&floor===1)return dTutFloor(seed);const r={rs:(Math.imul(seed|0,7919)+floor*104729)|0};const R=()=>dRand(r),RI=(a,b)=>a+Math.floor(R()*(b-a+1));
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
  const boss=floor>DFLOORS;// the boss floor: the boss by the hoard, and only two others
  const pool=DPOOL[boss?'boss':Math.min(Math.max(1,floor),DFLOORS)];
  const kinds=boss?['guard','sleeper','wanderer']:['guard','wanderer','sleeper','chaser'];if(!boss&&floor>=2)kinds.push('slowpoke');if(!boss&&floor>=3)kinds.push('wanderer');
  const mons=[];const taken=(x,y)=>(x===stairs.x&&y===stairs.y)||(x===start.x&&y===start.y)||mons.some(m=>dCheb(m.x,m.y,x,y)<=1);
  const add=(type,x,y)=>mons.push({id:mons.length,type:type==='guard'&&boss?'boss':type,kind:type==='guard'?(boss?'thornback':pool[pool.length-1]):pool[Math.floor(R()*pool.length)],x,y,dir:-1,ph:0});
  for(const[dx,dy]of shuffle(DDIRS.slice())){const x=stairs.x+dx,y=stairs.y+dy;if(!dIn(x,y)||g[y][x]||dCheb(x,y,start.x,start.y)<3)continue;
    if(dBfs(g,start.x,start.y,(bx,by)=>bx===x&&by===y)[stairs.x+stairs.y*DCOLS]<0)continue;add('guard',x,y);break}
  const cand=[];for(let y=0;y<DROWS;y++)for(let x=0;x<DCOLS;x++)if(!g[y][x])cand.push([x,y,dist[x+y*DCOLS]]);shuffle(cand);
  for(const type of kinds.slice(1))for(const far of[6,4,3]){const c=cand.find(([x,y,d])=>d>=far&&dCheb(x,y,start.x,start.y)>=3&&!taken(x,y));if(c){add(type,c[0],c[1]);break}}
  const f={seed,floor,g,start,stairs,mons,rooms};dGenThings(f);return f}
// D5: the first delve's floor 1, made by hand: a quiet floor that shows one of everything that matters (a sleeper to
// ambush, a wanderer and its arrow, a chest, a spring, a bramble nook and the stairs guard), with only Mudslugs on it.
// Coach notes (DTUT) show in the card under the map as each thing comes into view.
const DTUTMAP=['###########','#...>.#####','#.....#####','#.....#####','###.#######','###.#######','#.....#####','#........##','#.....#####','###.#######','###.#######','#.........#','#.........#','#.........#','#....@....#','#.........#','###########'];
function dTutFloor(seed){const g=DTUTMAP.map(r=>r.split('').map(c=>c==='#'?1:0));g[7][6]=2;
  const mons=[{type:'sleeper',x:2,y:12},{type:'wanderer',x:3,y:7},{type:'guard',x:5,y:1}].map((m,i)=>Object.assign({id:i,kind:'mudslug',dir:-1,ph:0},m));
  const things=[{t:'chest',x:8,y:12,loot:{shiny:4,burrowglass:1}},{t:'spring',x:1,y:6},{t:'bramble',x:6,y:7,lvl:1},{t:'chest',x:8,y:7,loot:{shiny:5,burrowglass:2,roastfish:1},nook:1}].map((t,i)=>Object.assign({id:i},t));
  return{seed,floor:1,g,start:{x:5,y:14},stairs:{x:4,y:1},mons,things,rooms:[],tut:1}}
// the coach notes, in the order they are checked; each shows once, when its thing is in view (one a turn)
const DTUT=[
  ['walk',()=>true,'Your first delve: a quiet floor to learn the ropes. Tap a tile to walk there, or swipe for one step. Every step you take, everything down here takes one too.'],
  ['sleep',()=>D.mons.some(m=>m.type==='sleeper'&&!m.awake&&dLit(m.x,m.y)),'Zz: that Mudslug is asleep. Walk up and bump it for an ▲ Ambush: its first attack comes 2 moves later. Ordinary monsters are a short skirmish of 6 moves.'],
  ['chest',()=>D.things.some(t=>t.t==='chest'&&!t.nook&&!dUsed(t)&&dLit(t.x,t.y)),'🧰 A chest. Step on it: what is inside goes into your haul (🎒), and the haul is banked at the stairs.'],
  ['arrow',()=>D.mons.some(m=>m.type==='wanderer'&&dLit(m.x,m.y)),'↻ This one wanders. The arrow shows where it steps next turn. Catch it from behind (its arrow pointing away) for an Ambush.'],
  ['spring',()=>D.things.some(t=>t.t==='spring'&&!dUsed(t)&&dLit(t.x,t.y)),'⛲ A spring heals half your HP, once. HP does not come back by itself down here, so save it until you are hurt.'],
  ['bramble',()=>D.things.some(t=>t.t==='bramble'&&!dUsed(t)&&dLit(t.x,t.y)),'🌾 Bramble closes off a nook. Bump it to chop through with Woodcutting. Bigger walls on lower floors need more skill, or a spirit\'s help.'],
  ['stairs',()=>dLit(D.stairs.x,D.stairs.y),'The stairs down! Reaching them banks your haul. ⚓ The guard beside them never moves, but hits you if you stop next to it.'],
  ['lamp',()=>D.turn>=24,'🏮 Your lantern burns a step of light each turn (the bar under the map). It is refilled on every floor; if it runs out, the dark stirs.']];
// a note stays up for at least 2 turns before the next one replaces it
function dTut(){if(!D||!D.tut||D.floor!==1||D.hand)return;D.tips=D.tips||[];if(D.coach&&D.turn-(D.coachT||0)<2)return;
  for(const[k,ok,txt]of DTUT)if(!D.tips.includes(k)&&ok()){D.tips.push(k);D.coach=txt;D.coachT=D.turn;D.path=[];sfx('tip');if(k==='bramble'&&S.tips)S.tips.dc_bramble=1;return}}
// v1.13.2: delve notes for the rest of the delve. Each shows once per player (S.tips.dc_<key>, so the Tips setting and
// "Replay all tips" cover them), in the same card under the map, the first time its thing comes into view. Never on the
// tutorial floor (its own notes run there), one a turn, and a note stays up 2 turns before the next replaces it.
const dSeeT=ty=>D.things.some(t=>t.t===ty&&!dUsed(t)&&dShows(t)&&dLit(t.x,t.y));
const dSeeTrap=k=>D.things.some(t=>t.t==='trap'&&t.kind===k&&dShows(t)&&dLit(t.x,t.y));
const DNOTE=[
  ['boss',()=>dBossFloor(),'♛ The boss floor. The boss guards the hoard and never leaves it: beat it, then step on the hoard. Your first clear holds a bonus.'],
  ['power',()=>S.party.some(g=>DPOW[g]),'Your spirits have map powers: the buttons under the map. Tap one to read it, tap again to use it. Each works once a floor and takes no turn.'],
  ['shrine',()=>dSeeT('shrine'),'🕯️ A shrine. Step on it to choose one of three boons. Each powers up one tile shape on every board for the rest of this delve.'],
  ['guarded',()=>D.things.some(t=>t.t==='chest'&&t.g&&!dUsed(t)&&dLit(t.x,t.y)),'🧰 ⚓︎ A guarded chest: its guard never leaves it, and hits you if you stop beside it. Win the skirmish for a richer chest, or leave it be.'],
  ['trap',()=>D.things.some(t=>t.t==='trap'&&!dUsed(t)&&dShows(t)&&dLit(t.x,t.y)),'⚠️ A trap you spotted. Walking goes around traps you know about. Foraging helps you spot them; tap one to see what it does.'],
  ['trap_root',()=>dSeeTrap('root'),'🌱 A root trap grabs 4 tiles on your next board. Rooted tiles stay put, but you can still match them where they stand.'],
  ['trap_pit',()=>dSeeTrap('pit'),'🕳️ A pit drops you a floor and costs a little HP, never all of it. Your finds are banked as you fall.'],
  ['trap_alarm',()=>dSeeTrap('alarm'),'🔔 An alarm wakes every sleeper on the floor, so there is no sneaking up on them after.'],
  ['bramble',()=>dSeeT('bramble'),'🌾 Bramble: bump it to chop through with Woodcutting. If your level is too low, it says what it needs.'],
  ['rubble',()=>dSeeT('rubble'),'🪨 Rubble: bump it to break through with Mining. If your level is too low, it says what it needs.'],
  ['pool',()=>dSeeT('pool'),'🌊 A pool: with enough Fishing you walk straight across. If your level is too low, tap it to see what it needs.'],
  ['cache',()=>dSeeT('cache'),'✖️ A hidden cache! Your Foraging noticed it. Step on it to dig up what is buried there.'],
  ['stairs',()=>!dBossFloor()&&dLit(D.stairs.x,D.stairs.y),'The stairs bank everything you found on this floor. Then you choose: go deeper for richer finds, or head home with it all safe.']];
function dNote(){if(!D||(D.hand&&!D.noteOn)||(D.tut&&D.floor===1)||OFF||!S.set.tips)return;S.tips=S.tips||{};
  if(D.coach&&D.turn-(D.coachT||0)<2)return;
  for(const[k,ok,txt]of DNOTE)if(!S.tips['dc_'+k]&&ok()){S.tips['dc_'+k]=1;D.coach=txt;D.coachT=D.turn;sfx('tip');return}
  if(D.coach&&D.turn-(D.coachT||0)>=10)D.coach=null} // a note fades after 10 turns
// a trap you walk into gets its note at once (the pit's shows on the floor you land on)
function dNoteNow(k){if(!D||(D.hand&&!D.noteOn)||OFF||!S.set.tips)return;S.tips=S.tips||{};if(S.tips['dc_'+k])return;const n=DNOTE.find(o=>o[0]===k);if(!n)return;S.tips['dc_'+k]=1;D.coach=n[2];D.coachT=D.turn;sfx('tip')}
// D4: the things on a floor, from their own random stream (so the rooms and monsters of a seed stay as they were).
// Obstacles only ever guard a dead-end nook with a chest, or a shortcut that was a wall: never the stairs or the hoard.
// In the grid an uncleared bramble or rubble is 2 (it blocks sight), a pool 3 (it doesn't).
function dGenThings(f){const r={rs:(Math.imul(f.seed|0,40503)^(f.floor*7907+99))|0};const R=()=>dRand(r),RI=(a,b)=>a+Math.floor(R()*(b-a+1));
  const pick=a=>a[Math.floor(R()*a.length)],shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
  const{g,start,stairs,mons}=f,fl=f.floor,boss=fl>DFLOORS,lvl=DOBL(fl),T=f.things=[];
  const add=(t,x,y,o)=>{const th=Object.assign({id:T.length,t,x,y},o);T.push(th);return th};
  const wall=(x,y)=>!dIn(x,y)||g[y][x]===1;
  const loot=k=>{const o={shiny:2+fl*2+RI(0,3),burrowglass:1+(fl>=2?1:0)+RI(0,1)};if(k){o.burrowglass+=2;if(k>1||R()<.5)o.ember=1}if(R()<.35)o[fl>=3?'rootstew':fl>=2?'grilledeel':'roastfish']=1;return o};
  // a nook: a pocket dug behind a wall, its only way in blocked by bramble, rubble or a pool, with a chest inside
  const nooks=[];for(let y=1;y<DROWS-1;y++)for(let x=1;x<DCOLS-1;x++)if(!g[y][x])for(const[dx,dy]of DDIRS){const wx=x+dx,wy=y+dy,nx=wx+dx,ny=wy+dy;
      if(nx<1||ny<1||nx>DCOLS-2||ny>DROWS-2||!wall(wx,wy)||!wall(nx,ny)||!wall(wx+dy,wy+dx)||!wall(wx-dy,wy-dx))continue;
      if(DDIRS.some(([ex,ey])=>!(nx+ex===wx&&ny+ey===wy)&&!wall(nx+ex,ny+ey)))continue;nooks.push([wx,wy,nx,ny])}
  if(nooks.length){const[wx,wy,nx,ny]=pick(nooks),t=pick(['bramble','rubble','pool']);g[ny][nx]=0;g[wy][wx]=t==='pool'?3:2;add(t,wx,wy,{lvl});add('chest',nx,ny,{loot:loot(1),nook:1})}
  // a shortcut: a wall between two stretches of floor at least 8 steps apart, opened but blocked by bramble or rubble
  if(!boss){const cuts=[];for(let y=1;y<DROWS-1;y++)for(let x=1;x<DCOLS-1;x++){if(g[y][x]!==1||T.some(t=>dCheb(t.x,t.y,x,y)<=1))continue;for(const[dx,dy]of[[1,0],[0,1]]){
      const ax=x-dx,ay=y-dy,bx=x+dx,by=y+dy;if(g[ay][ax]||g[by][bx]||!wall(x+dy,y+dx)||!wall(x-dy,y-dx))continue;
      if(dBfs(g,ax,ay)[bx+by*DCOLS]>=8)cuts.push([x,y])}}
    if(cuts.length&&R()<.7){const[x,y]=pick(cuts);g[y][x]=2;add(pick(['bramble','rubble']),x,y,{lvl,cut:1})}}
  // the rest stand on open floor, away from the start, the stairs, the monsters and each other
  const ok=(x,y)=>!g[y][x]&&dCheb(x,y,start.x,start.y)>=2&&dCheb(x,y,stairs.x,stairs.y)>=2&&!mons.some(m=>dCheb(m.x,m.y,x,y)<=1)&&!T.some(t=>dCheb(t.x,t.y,x,y)<=1);
  const roomT=shuffle(f.rooms.flatMap(o=>{const a=[];for(let y=o.y;y<o.y+o.h;y++)for(let x=o.x;x<o.x+o.w;x++)a.push([x,y]);return a}));
  const allT=[];for(let y=0;y<DROWS;y++)for(let x=0;x<DCOLS;x++)if(!g[y][x])allT.push([x,y]);shuffle(allT);
  const spot=(a=roomT)=>a.find(([x,y])=>ok(x,y));
  let c=spot();if(c)add('spring',c[0],c[1]);
  if(boss)return;
  c=spot();if(c)add('shrine',c[0],c[1],{offer:shuffle(Object.keys(DBOONS)).slice(0,3)});
  for(let k=0;k<2;k++){c=spot();if(!c)break;const ch=add('chest',c[0],c[1],{loot:loot(0)});
    // from floor 2 one chest has a guard beside it (a skirmish), placed so it never cuts the way to the stairs
    if(k===0&&fl>=2)for(const[dx,dy]of shuffle(DDIRS.slice())){const x=c[0]+dx,y=c[1]+dy;
      if(!dIn(x,y)||g[y][x]||dCheb(x,y,start.x,start.y)<3||(x===stairs.x&&y===stairs.y)||mons.some(m=>dCheb(m.x,m.y,x,y)<=1)||T.some(t=>t.x===x&&t.y===y))continue;
      if(dBfs(g,start.x,start.y,(bx,by)=>(bx===x&&by===y)||mons.some(m=>dStill(m)&&m.x===bx&&m.y===by))[stairs.x+stairs.y*DCOLS]<0)continue;
      mons.push({id:mons.length,type:'guard',kind:pick(fl>=3?['thornback','grubcrab']:['mudslug','thornback']),x,y,dir:-1,ph:0,ch:ch.id});ch.loot=loot(2);ch.g=1;break}}
  c=spot(allT);if(c)add('cache',c[0],c[1],{lvl,loot:{burrowglass:1+RI(0,1)+(fl>=3?1:0),shiny:RI(2,5)}});
  for(let k=0;k<fl;k++){c=spot(allT);if(c)add('trap',c[0],c[1],{kind:pick(['root','pit','alarm'])})}}

/* =================== OPEN, FLOORS, FOG =================== */
const dNew=o=>Object.assign({seed:1,floor:0,turn:0,path:[],walkT:0,pend:null,info:null,fx:[],t:0,hp:maxHP(),charge:{},haul:{},bank:{},lamp:DLAMP,lmax:DLAMP,boons:[],roots:0,things:[],used:[],spot:[],pow:[]},o);
function openDelve(seed,tut){if(B)return;closeSheet();seed=seed==null?Math.floor(Math.random()*1e9):seed;
  D=dNew({seed,tut:tut?1:0});delveFloor(1);$('#dwrap').hidden=false;dHUD();dSave();return D}
// closing gives the run up (tests, and the end of a delve); stepping out keeps it (dStepOut)
function closeDelve(){D=null;S.delve=null;$('#dwrap').hidden=true;dirtyUI=true;dTrOut()}
function dSetFloor(f){Object.assign(D,{g:f.g,stairs:f.stairs,mons:f.mons,px:f.start.x,py:f.start.y,turn:0,path:[],pend:null,info:null,tinfo:null,pinfo:null,things:f.things||[],used:[],spot:[],pow:[],ford:0,
  seen:new Uint8Array(DCOLS*DROWS),lit:new Uint8Array(DCOLS*DROWS),rs:(Math.imul(f.seed|0,31)+f.floor*977+12345)|0});
  D.prx=D.px;D.pry=D.py;for(const m of D.mons){m.rx=m.x;m.ry=m.y}dFov();dPlan();D.vis=dVisIds();dSawInit()}
function delveFloor(n){D.floor=n;D.haul={};D.lmax=dLampMax();D.lamp=D.lmax;D.stirred=0;D.bossDown=0;D.wait=null;D.coach=null;dSetFloor(delveGen(D.seed,n,D.tut));dTut();dNote()}
// a hand-made floor for tests: rows of '#' wall, '.' floor, '>' stairs, '@' you; mons [{type,kind,x,y}];
// things [{t,x,y,...}] (D4: a bramble or rubble tile is made 2, a pool 3)
function delveLoad(rows,mons,things){if(!D)D=dNew({floor:1});D.hand=1;D.wait=null;
  const g=[],st={x:0,y:0},pl={x:1,y:1};for(let y=0;y<DROWS;y++){g.push([]);for(let x=0;x<DCOLS;x++){const c=(rows[y]||'')[x]||'#';g[y].push(c==='#'?1:0);if(c==='>'){st.x=x;st.y=y}if(c==='@'){pl.x=x;pl.y=y}}}
  const th=(things||[]).map((t,i)=>Object.assign({id:i,lvl:1},t));for(const t of th)if(t.t==='bramble'||t.t==='rubble'||t.t==='pool')g[t.y][t.x]=t.t==='pool'?3:2;
  dSetFloor({seed:1,floor:1,g,start:pl,stairs:st,things:th,mons:mons.map((m,i)=>Object.assign({id:i,kind:'mudslug',dir:-1,ph:0},m))});return D}
// line of sight: a wall between you and a tile hides it
function dLos(x0,y0,x1,y1){let dx=Math.abs(x1-x0),dy=-Math.abs(y1-y0),sx=x0<x1?1:-1,sy=y0<y1?1:-1,e=dx+dy,x=x0,y=y0;
  while(x!==x1||y!==y1){const e2=2*e;if(e2>=dy){e+=dy;x+=sx}if(e2<=dx){e+=dx;y+=sy}if((x!==x1||y!==y1)&&(D.g[y][x]===1||D.g[y][x]===2))return false}return true}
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
function dFreeFor(m,x,y){return dIn(x,y)&&!D.g[y][x]&&!(x===D.stairs.x&&y===D.stairs.y)&&!D.mons.some(o=>o!==m&&o.x===x&&o.y===y)&&!dBlocksMon(x,y)}
function dWanderPick(m){const opts=[null];for(const d of DDIRS)if(dFreeFor(m,m.x+d[0],m.y+d[1]))opts.push(d);return opts[Math.floor(dRand(D)*opts.length)]}
function dPlan(){for(const m of D.mons){
    if(m.type==='chaser'||m.type==='slowpoke'){if(dLit(m.x,m.y))m.awake=true}
    if(m.type==='sleeper'&&!m.awake&&dCheb(m.x,m.y,D.px,D.py)<=1){m.awake=true;m.groggy=1;dPop(m,'!')} // groggy until its first step: still an Ambush
    if(m.jump){if(dOrth(m.x,m.y,D.px,D.py)){m.next=[D.px-m.x,D.py-m.y];continue}m.jump=0}
    if(dStill(m))m.next=dOrth(m.x,m.y,D.px,D.py)?[D.px-m.x,D.py-m.y]:null;
    else if(dChasing(m))m.next=dChaseStep(m);
    else if(m.type==='wanderer'||m.type==='slowpoke'){if(m.next===undefined)m.next=dWanderPick(m)}
    else m.next=null}}
// every monster takes its step, in id order; the first to walk into you starts a fight
function dMonsters(){let hit=null;for(const m of D.mons){
    if(m.stun){m.stun=0;continue}
    if(dRests(m)){m.ph++;continue}
    m.groggy=0;
    // jump-after-fight: a monster that was next to you when a fight ended goes for you, if you're still there
    const s=m.jump?(dOrth(m.x,m.y,D.px,D.py)?[D.px-m.x,D.py-m.y]:dChasing(m)?dChaseStep(m):null):dStill(m)?m.next:dChasing(m)?dChaseStep(m):m.next;m.jump=0;
    if(m.type==='wanderer'||m.type==='slowpoke')m.next=undefined;
    if(m.type==='slowpoke')m.ph++;
    if(!s)continue;const nx=m.x+s[0],ny=m.y+s[1];if(s[0])m.dir=s[0]>0?1:-1;
    if(nx===D.px&&ny===D.py){if(!hit)hit=m;continue}
    if(!dStill(m)&&dFreeFor(m,nx,ny)){m.x=nx;m.y=ny}}
  return hit}

/* =================== YOUR TURN =================== */
// One step (or a wait when dx=dy=0). A wall costs no turn. Returns what happened.
function delveAct(dx,dy){if(!D||D.pend||D.wait||B)return'busy';const tx=D.px+dx,ty=D.py+dy;D.info=null;D.tinfo=null;D.pinfo=null;let ev=null;
  if(dx||dy){const ob=dIn(tx,ty)&&D.g[ty][tx]>1?dThing(tx,ty):null;
    if(!dIn(tx,ty)||(D.g[ty][tx]&&!ob)){sfx('bonk');dShake(dx,dy);D.path=[];return'wall'}
    const m=dMonAt(tx,ty);if(m){if(dx)D.pdir=dx;D.bump={dx,dy,t:.18};sfx('dbump');D.turn++;D.path=[];dFight(m,'you',.18);dSave();return'fight'}
    // D4: bump a bramble or rubble to clear it with your skill (takes the turn, you stay put); a pool you can cross is walked
    if(ob&&!dCanPass(ob)){D.path=[];if(dx)D.pdir=dx;if(dClearOb(ob)==='need'){sfx('bonk');dShake(dx,dy);dHUD();return'need'}D.bump={dx,dy,t:.18};ev='clear'}
    else{const onSt=tx===D.stairs.x&&ty===D.stairs.y;
    // the hoard on the boss floor stays shut while the boss stands (no turn taken)
    if(onSt&&dBossFloor()&&!D.bossDown){sfx('bonk');dShake(dx,dy);D.path=[];D.fx.push({x:tx+.5,y:ty,txt:'🔒',t:0,life:.9});dToast(`The hoard is sealed while the ${DBOSS.n} stands guard.`);return'sealed'}
    if(!calmFx()&&!S.set.lite)D.fx.push({x:D.px+.5,y:D.py+.78,dust:1,t:0,life:.4});D.px=tx;D.py=ty;if(dx)D.pdir=dx;sfx('dstep');
    if(onSt){D.path=[];if(dBossFloor()){dEnd('clear');return'clear'}dStairs();return'stairs'}
    ev=dStepOn();if(ev==='pit')return'pit'}}
  else sfx('swap');
  const before=D.vis||[];const hit=dMonsters();D.turn++;dFov();dLampTick();if(dSpot())D.path=[];dPlan();D.vis=dVisIds();
  if(hit){D.path=[];hit.bumpT=.18;sfx('dbump');dShake(hit.x-D.px,hit.y-D.py);dFight(hit,'it',.3);dHUD();dSave();return'jumped'}
  // walking stops when a monster comes into view or next to you; a new one pops "!" (with a ping)
  const fresh=D.vis.filter(id=>!before.includes(id)),boss=dBossSeen()==='new';if(fresh.length&&!boss)sfx('dspot');
  if(D.path.length&&(fresh.length||D.mons.some(m=>dLit(m.x,m.y)&&dCheb(m.x,m.y,D.px,D.py)<=1))){D.path=[];for(const id of fresh)dPop(D.mons.find(m=>m.id===id),'!')}
  dSawNew(boss);dTut();dNote();dHUD();dSave();return ev||(dx||dy?'step':'wait')}
// walk to a seen tile along the shortest known path (monsters you can see are walked around)
function delveWalkTo(x,y){if(!D||D.pend||D.wait||B)return false;if(!dIn(x,y)||!D.seen[x+y*DCOLS]||(D.g[y][x]&&!dPassAt(x,y)))return false;
  // D4: walking crosses pools you can cross, and goes around traps you have spotted (unless one is where you tapped)
  const known=(bx,by)=>!D.seen[bx+by*DCOLS]||(dLit(bx,by)&&!!dMonAt(bx,by))||(!(bx===x&&by===y)&&dTrapKnown(bx,by));const dist=dBfs(D.g,x,y,(bx,by)=>known(bx,by)&&!(bx===D.px&&by===D.py),dPassAt);
  if(dist[D.px+D.py*DCOLS]<0)return false;const path=[];let cx=D.px,cy=D.py;
  while(cx!==x||cy!==y){let mv=null;for(const[dx,dy]of DDIRS){const nx=cx+dx,ny=cy+dy;if(dIn(nx,ny)&&dist[nx+ny*DCOLS]>=0&&dist[nx+ny*DCOLS]<dist[cx+cy*DCOLS]){mv=[dx,dy];break}}if(!mv)break;path.push(mv);cx+=mv[0];cy+=mv[1]}
  D.path=path;D.dest={x,y};D.walkT=0;return path.length>0}

/* =================== FIGHTS =================== */
// Ordinary monsters get a skirmish board (DSKIRM moves); the guard at the stairs is an elite and
// gets the full board (the boss is D3). Your HP and spirit charge carry from fight to fight; a
// monster that survives keeps its HP and its attack dial.
const dSkirms=m=>!dStill(m)||m.ch>=0; // a guard by a chest (D4) is a skirmish
// what bumping m from where you stand starts as: asleep (or just woken), or its arrow points away
// from you (you come at its back), is an Ambush; anything else is Even. It walking into you is Jumped.
function dEnc(m,who){if(who==='it')return'jumped';if(m.type==='sleeper'&&(!m.awake||m.groggy))return'ambush';
  const ax=m.x-D.px,ay=m.y-D.py;return m.next&&m.next[0]===ax&&m.next[1]===ay?'ambush':'even'}
function dFight(m,who,delay){D.pend={id:m.id,who,enc:dEnc(m,who),t:delay||0};if(!delay)dOpenFight()}
function dOpenFight(){const p=D.pend,m=D.mons.find(o=>o.id===p.id);if(!m){D.pend=null;return}openBattle(m.kind);if(!B)return;
  if(D.roots){for(const t of bPick(D.roots)){t.ob='root';t.sc=1.4}D.roots=0;bFloat('Rooted!',3,1.4,'#c9ff9a');if(!bHasMove())bShuffle()} // a root trap (D4)
  const base=m.until||DEVERY;B.delve={id:m.id,who:p.who,enc:p.enc};B.until=p.enc==='ambush'?base+2:p.enc==='jumped'?Math.max(1,base-1):base;
  if(m.type==='boss'){B.F=dBossF();B.dboss=1}B.ehp=dFullHP(m);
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
  if(D.hp<=0){dEnd('faint');return} // the haul banked at the last staircase is kept; this floor's finds stay behind
  const m=D.mons.find(o=>o.id===was.delve.id);
  if(m){if(was.won){D.mons=D.mons.filter(o=>o!==m);dPuff(m);if(m.type==='boss'){D.bossDown=1;sfx('dbossdown');D.fx.push({x:D.stairs.x+.5,y:D.stairs.y,txt:'🔓',t:0,life:1.2});dToast('The hoard is open. Step on it to claim it.')}}
    else{m.hp=Math.max(1,Math.ceil(was.ehp));m.until=Math.max(1,was.until);if(was.skirmEnd)dPop(m,`${m.hp} HP`);else{m.stun=1;dPop(m,'…')}}} // a monster you flee from loses its next step
  dFov();dPlan();
  for(const o of D.mons)if(!o.stun&&dLit(o.x,o.y)&&dOrth(o.x,o.y,D.px,D.py)){o.jump=1;o.next=[D.px-o.x,D.py-o.y]} // next to you now: it jumps you next
  D.vis=dVisIds();dHUD();dSave()}

/* =================== THE DELVE LOOP (D3) =================== */
// Finds on a floor go to its haul (D.haul). Reaching the stairs banks the haul into your bag, adds the
// stairs cache, and asks: deeper, or home. Fainting loses only the haul; the bank is already in your bag.
const dSum=o=>Object.values(o||{}).reduce((a,b)=>a+b,0);
const dList=(o,plus='+')=>Object.entries(o||{}).filter(([k,v])=>v>0&&ITEMS[k]).map(([k,v])=>`<div>${itemChip(k,1)} ${plus}${v} ${ITEMS[k].n}</div>`).join('');
function dLoot(id,n){if(!D||!n)return;D.haul[id]=(D.haul[id]||0)+n}
function dBank(extra){const got={};const put=(k,n)=>{if(n>0){give(k,n,null,null,true);D.bank[k]=(D.bank[k]||0)+n;got[k]=(got[k]||0)+n}};
  for(const[k,n]of Object.entries(D.haul))put(k,n);D.haul={};for(const[k,n]of Object.entries(extra||{}))put(k,n);return got}
// the cache by each staircase grows with the floor; every spirit in the party gains bond
function dCache(f){const c={shiny:2+f*2+Math.floor(dRand(D)*3)};if(f>=2){c.ember=1;c.burrowglass=1}return c}
function dStairs(){sfx('dstairs');const got=dBank(dCache(D.floor));for(const g of S.party)addBond(g,3);
  D.wait='stairs';D.last=got;dHUD();dSave();dStairsAsk()}
function dStairsAsk(){const nxt=D.floor+1>DFLOORS?'the boss floor':`floor ${D.floor+1}`;
  showModal(`<h1><small>Floor ${D.floor} of ${DFLOORS}</small>A staircase down</h1>
    <p>Everything you found up there is banked: it's in your bag now, and it stays yours whatever happens below.</p>
    ${dSum(D.last)?`<div class="gains">${dList(D.last)}</div>`:''}
    <p class="small muted">Your HP (${D.hp} / ${maxHP()}) goes down with you. The lantern is refilled on every floor.${S.party.length?' Your spirits grow closer.':''}</p>
    <button class="btn" data-act="dDeeper">⬇ Go down to ${nxt}</button><br><button class="btn alt" data-act="dHome">⌂ Head home with the haul</button>`)}
function dDeeper(){if(!D||D.wait!=='stairs')return;closeModal();D.wait=null;D.last=null;delveFloor(D.floor+1);S.delves.best=Math.max(S.delves.best||0,D.floor);sfx('whoosh');dToast(dBossFloor()?'The boss floor. Something big guards a hoard down here.':`Floor ${D.floor}`);dHUD();dSave()}
// the end of a delve: 'home' (at the stairs), 'clear' (the hoard), 'faint', or 'leave' (given up mid-floor)
function dEnd(why){if(!D)return;const lost=why==='faint'||why==='leave'?D.haul:{};const st=S.delves;let extra='';
  if(why==='clear'){const first=!st.clears;const hoard={shiny:20,ember:2,burrowglass:4};if(first){hoard.shiny+=30;hoard.ember+=3;hoard.burrowglass+=4}dBank(hoard);for(const g of S.party)addBond(g,6);
    st.clears=(st.clears||0)+1;st.trophy=1;extra=first?`<p class="small" style="color:var(--gold)">First clear! A bonus in the hoard, and the ${DBOSS.n}'s spine now hangs over the door at home.</p>`:''}
  st.runs=(st.runs||0)+1;st.best=Math.max(st.best||0,D.floor);const bank=D.bank;
  const T={home:['Back home','You climb out with your haul.'],clear:['The Deep Burrows, cleared!',`The ${DBOSS.n} is beaten and the hoard is yours.`],
    faint:['You fainted','Your spirits carry you home. Everything you banked at the stairs is safe.'],leave:['Back home','You head home. Everything you banked at the stairs is safe.']}[why];
  sfx(why==='faint'?'dfaint':why==='clear'?'dclear':'dstairs');closeModal();closeDelve();save();dSummary(why,T,bank,lost,extra);return why}
function dSummary(why,T,bank,lost,extra=''){showModal(`<h1><small>${why==='clear'?'Delve complete':'Delve over'}</small>${T[0]}</h1><p>${T[1]}</p>${extra}
    ${dSum(bank)?`<p class="small muted">Brought home</p><div class="gains">${dList(bank)}</div>`:'<p class="small muted">Nothing banked this time.</p>'}
    ${dSum(lost)?`<p class="small muted">Left behind on that floor</p><div class="gains">${dList(lost,'')}</div>`:''}
    <button class="btn" data-act="closeModal">${why==='faint'?'Rest up':'Collect'}</button>`)}
function dHome(){if(!D||D.wait!=='stairs')return;dEnd('home')}
// ✕ on the map: step out (the run waits at the door), give up (this floor's finds stay behind), or carry on
function dQuitAsk(){const n=dSum(D.haul);showModal(`<h1><small>The Deep Burrows</small>Leave for now?</h1>
    <p><b>Step out:</b> the delve waits at the door, just as you left it.</p><button class="btn" data-act="dOut">Step out</button>
    <p class="small muted">${n?`Or give up: you keep what you banked, but the ${n} thing${n===1?'':'s'} found on this floor stay${n===1?'s':''} behind.`:'Or give up this delve: you keep everything you banked.'}</p><button class="btn alt" data-act="dGiveUp">Give up the delve</button><br>
    <button class="btn alt" data-act="closeModal">Keep going</button>`)}
function dStepOut(){if(!D)return;closeModal();if(!D.hand){S.delve=dSer();S.delve.out=1}D=null;$('#dwrap').hidden=true;dTrOut();dirtyUI=true;save();toast('The delve waits for you at the door.')}

/* =================== THINGS ON THE FLOOR (D4) =================== */
// D.things comes from the seed (dGenThings); D.used and D.spot list which were used or spotted (saved, not the map).
const dUsed=t=>D.used.includes(t.id);
const dThing=(x,y)=>D.things.find(t=>t.x===x&&t.y===y&&!dUsed(t));
// what you can see: traps only once spotted; hidden caches with the Foraging to notice them, or once spotted
function dShows(t){if(!D.seen[t.x+t.y*DCOLS])return false;if(t.t==='trap')return D.spot.includes(t.id);if(t.t==='cache')return D.spot.includes(t.id)||lv('forage')>=t.lvl;return true}
const dCanPass=t=>t.t==='pool'&&(!!D.ford||lv('fishing')>=t.lvl);
const dPassAt=(x,y)=>{if(D.g[y][x]!==3)return false;const t=dThing(x,y);return!!t&&dCanPass(t)};
const dTrapKnown=(x,y)=>D.things.some(t=>t.t==='trap'&&t.x===x&&t.y===y&&!dUsed(t)&&D.spot.includes(t.id));
// monsters never step onto a chest, a spring or a shrine that is still there
const dBlocksMon=(x,y)=>!!D.things&&D.things.some(t=>t.x===x&&t.y===y&&(t.t==='chest'||t.t==='spring'||t.t==='shrine')&&!dUsed(t));
function dOpen(t){if(!dUsed(t))D.used.push(t.id);if(t.t==='bramble'||t.t==='rubble'){D.g[t.y][t.x]=0;dPuff(t)}}
function dOpenUsed(){for(const t of D.things)if(dUsed(t)&&(t.t==='bramble'||t.t==='rubble'))D.g[t.y][t.x]=0}
const dLootTxt=o=>Object.entries(o||{}).filter(([k,n])=>n>0&&ITEMS[k]).map(([k,n])=>`${n} ${ITEMS[k].n}`).join(', ');
const DHELP={bramble:'chopsy',rubble:'clonk',pool:'gloop'};
// bumping a bramble or rubble: your skill clears it (a turn, some xp); too low, it says what it needs and costs nothing
function dClearOb(t){const K=DTH[t.t],sk=K.sk,h=DHELP[t.t];
  if(lv(sk)<t.lvl){dToast(`${K.n}: needs ${SKILLS[sk].n} ${t.lvl} (you have ${lv(sk)}).`+(inParty(h)&&!D.pow.includes(h)?` ${GRUBS[h].n} can help: ${DPOW[h].ic} ${DPOW[h].n}.`:''));return'need'}
  dOpen(t);sfx(sk);const xp=5*t.lvl;addXP(sk,xp);dPop(t,`+${xp} ${SKILLS[sk].i}`);return'clear'}
// stepping onto a thing; returns what happened
function dStepOn(){const t=dThing(D.px,D.py);if(!t)return null;
  if(t.t==='chest'){dOpen(t);for(const[k,n]of Object.entries(t.loot||{}))dLoot(k,n);sfx('dchest');dPop(t,'+'+dSum(t.loot));dToast(`A chest! ${dLootTxt(t.loot)}. Into your haul.`);D.path=[];S.delves.chests=(S.delves.chests||0)+1;return'chest'}
  if(t.t==='spring'){const mh=maxHP();if(D.hp>=mh){dToast('A spring. It will wait until you are hurt.');return'full'}
    const h=Math.min(mh-D.hp,Math.ceil(mh*.5));D.hp+=h;dOpen(t);sfx('dspring');dPop(t,`+${h} ❤`);dToast(`The spring heals ${h} HP, then runs dry.`);return'spring'}
  if(t.t==='shrine'){D.path=[];sfx('dshrine');dShrineAsk(t);return'shrine'}
  if(t.t==='cache'){if(!dShows(t))return null;dOpen(t);for(const[k,n]of Object.entries(t.loot||{}))dLoot(k,n);sfx('forage');addXP('forage',5*t.lvl);dPop(t,'+'+dSum(t.loot));dToast(`You dig up a hidden cache: ${dLootTxt(t.loot)}.`);D.path=[];return'cache'}
  if(t.t==='trap'){dOpen(t);if(!D.spot.includes(t.id))D.spot.push(t.id);D.path=[];return dTrap(t)}
  return null}
function dTrap(t){if(t.kind!=='pit')dNoteNow('trap_'+t.kind);
  if(t.kind==='root'){D.roots=(D.roots||0)+4;sfx('dtrap','root');dShake(0,1);dPop(t,'Rooted!');dToast('A root trap! Roots will grab 4 tiles on your next board.');return'root'}
  if(t.kind==='alarm'){for(const m of D.mons)if(m.type==='sleeper'&&!m.awake){m.awake=true;m.groggy=0;dPop(m,'!')}sfx('dtrap','alarm');dToast('An alarm! A rattle of stones wakes every sleeper.');return'alarm'}
  return dPit()}
// a pit drops you a floor and costs some HP, never all of it; your finds are banked as you fall (forgiving)
function dPit(){const mh=maxHP(),loss=Math.max(1,Math.round(mh*.15));D.hp=Math.max(1,D.hp-loss);const got=dBank();sfx('dtrap','pit');
  delveFloor(D.floor+1);S.delves.best=Math.max(S.delves.best||0,D.floor);
  dNoteNow('trap_pit');dToast(`A pit! You tumble down to ${dBossFloor()?'the boss floor':'floor '+D.floor} (−${loss} HP).${dSum(got)?' Your spirits caught your finds: they are banked.':''}`);dHUD();dSave();return'pit'}
// traps next to you may be spotted at the end of a turn (better with Foraging); seeded by the floor, the trap and the turn
const dH01=(a,b,c)=>{let h=Math.imul(a^0x9e3779b9,0x85ebca6b)^Math.imul(b+1,0xc2b2ae35)^Math.imul(c+7,0x27d4eb2f);h^=h>>>15;h=Math.imul(h,0x2c1b3c6d);h^=h>>>12;return(h>>>0)/4294967296};
function dSpot(){let n=0;const p=Math.min(.6,.25+lv('forage')*.01);
  for(const t of D.things)if(t.t==='trap'&&!dUsed(t)&&!D.spot.includes(t.id)&&dCheb(t.x,t.y,D.px,D.py)<=1&&dLit(t.x,t.y)&&dH01(D.seed|0,t.id*131+D.floor*17,D.turn)<p){D.spot.push(t.id);dPop(t,'⚠');n++}
  if(n){sfx('tip');dToast(`You spot a trap! (${DTRAP[D.things.find(t=>D.spot.includes(t.id)&&dCheb(t.x,t.y,D.px,D.py)<=1).kind].n})`)}return n}
// shrines: pick one of three boons (its tile's shape and name show with it); it lasts the rest of the delve
function dShrineAsk(t){const offer=(t.offer||[]).filter(b=>!D.boons.includes(b));
  if(!offer.length){dOpen(t);dToast('The shrine is quiet: you already carry its blessings.');return}
  showModal(`<h1><small>A shrine</small>Choose a boon</h1><p>It lasts for the rest of this delve, on every board down here.</p>
    ${offer.map(b=>{const o=DBOONS[b];return`<button class="btn alt dboon" data-act="dBoon" data-a="${b}"><img src="${tileIconURL(o.e)}" alt=""><span><b>${o.n}</b> <small>· ${ELN[o.e]}</small><br><small>${o.d}</small></span></button>`}).join('')}
    <button class="btn alt" data-act="closeModal">Not now</button>`)}
function dBoonPick(b){if(!D||!DBOONS[b])return false;const t=dThing(D.px,D.py);if(!t||t.t!=='shrine'||!(t.offer||[]).includes(b)||D.boons.includes(b))return false;
  closeModal();D.boons.push(b);dOpen(t);sfx('dshrine');dPop(t,DBOONS[b].n+'!');dToast(`${DBOONS[b].n}: ${DBOONS[b].d}`);dHUD();dSave();return true}
// called by the battle board's onClear in a delve: the boons' effects on one clear
function dBoonClear(c,dmg,heal,blk,dt,mult){const h=k=>D.boons.includes(k);
  if(h('heartgrain')&&c.wood)dmg+=Math.round(c.wood*dt*.5*bElMult('wood')*mult);
  if(h('livewire')&&c.spark)dmg+=Math.round(c.spark*dt*bElMult('spark')*mult);
  if(h('bedrock')&&c.stone)blk*=2;
  if(h('deepmoss')&&heal)heal=Math.round(heal*1.5);
  if(h('tidewell')&&c.water&&B.php<B.pmax){const h0=B.php;B.php=Math.min(B.pmax,B.php+c.water);bFloat(`+${B.php-h0} ❤ Tidewell`,3,BN-1.2,'#9fe06a')}
  if(h('tinkered')&&c.junk)for(const g of S.party)B.charge[g]=Math.min(1,(B.charge[g]||0)+c.junk*.05*pm(g));
  return[dmg,heal,blk]}
// spirit map powers: once a floor each, no turn taken. Returns the spirit, or 'no' (nothing spent) with a toast saying why.
function dNo(t){sfx('no');dToast(t);return'no'}
function dPower(g){if(!D||D.pend||D.wait||B||!inParty(g)||!DPOW[g])return'no';if(D.pow.includes(g))return dNo(`${GRUBS[g].n} has used ${DPOW[g].n} on this floor.`);
  const near=ty=>D.things.filter(t=>t.t===ty&&!dUsed(t)&&dLit(t.x,t.y)).sort((a,b)=>dCheb(a.x,a.y,D.px,D.py)-dCheb(b.x,b.y,D.px,D.py))[0];const me={x:D.px,y:D.py};
  if(g==='chopsy'||g==='clonk'){const ty=g==='chopsy'?'bramble':'rubble',t=near(ty);if(!t)return dNo(`No ${ty} in sight.`);dOpen(t);sfx(g==='chopsy'?'woodcut':'mining');dPop(t,DPOW[g].n+'!')}
  else if(g==='gloop'){if(!D.things.some(t=>t.t==='pool'&&D.seen[t.x+t.y*DCOLS]))return dNo('No pool found on this floor yet.');D.ford=1;sfx('fishing');dToast('Gloop will help you across pools on this floor.')}
  else if(g==='mendle'){const mh=maxHP();if(D.hp>=mh)return dNo('You are not hurt.');const h=Math.min(mh-D.hp,Math.ceil(mh*.5));D.hp+=h;sfx('heal');dPop(me,`+${h} ❤`)}
  else if(g==='pip'){let n=0;for(const t of D.things)if((t.t==='trap'||t.t==='cache')&&!dUsed(t)&&!D.spot.includes(t.id)&&Math.hypot(t.x-D.px,t.y-D.py)<=6){D.spot.push(t.id);D.seen[t.x+t.y*DCOLS]=1;dPop(t,t.t==='trap'?'⚠':'✖');n++}
    sfx('tip');dToast(n?`Pip spots ${n} hidden thing${n===1?'':'s'} nearby.`:'Pip looks around: nothing hidden nearby.')}
  else if(g==='brakka'){const m=D.mons.find(o=>o.type!=='boss'&&dOrth(o.x,o.y,D.px,D.py));if(!m)return dNo('No monster beside you to shove.');
    const nx=m.x*2-D.px,ny=m.y*2-D.py;if(dFreeFor(m,nx,ny)){m.x=nx;m.y=ny}m.stun=1;m.jump=0;sfx('hit');dPop(m,'Shoved!')}
  else if(g==='sparkwick'){if(D.lamp>=D.lmax)return dNo('Your lantern is already full.');D.lamp=Math.min(D.lmax,D.lamp+25);D.dark=0;sfx('special');dPop(me,'+25 light')}
  else if(g==='fernwhisk'){for(let y=0;y<DROWS;y++)for(let x=0;x<DCOLS;x++)if(D.g[y][x]!==1||DDIRS.some(([dx,dy])=>dIn(x+dx,y+dy)&&D.g[y+dy][x+dx]!==1))D.seen[x+y*DCOLS]=1;
    for(const t of D.things)if((t.t==='trap'||t.t==='cache')&&!D.spot.includes(t.id))D.spot.push(t.id);sfx('rise');dToast('Fernwhisk maps the whole floor.')}
  D.pow.push(g);D.pinfo=null;dFov();dPlan();D.vis=dVisIds();dHUD();dSave();return g}
// the card for a thing you tapped
function dThingCard(t){const K=DTH[t.t];let ic=K.ic,n=K.n,d=K.d;
  if(t.t==='trap'){const T_=DTRAP[t.kind];ic=T_.ic;n=T_.n;d=`A spotted trap: it ${T_.d}. Walking goes around it; tap it again to step on it anyway.`}
  else if(t.t==='cache')d=K.d;
  else if(K.sk){const ok=t.t==='pool'?dCanPass(t):lv(K.sk)>=t.lvl;d=`It is ${K.d} Needs ${SKILLS[K.sk].n} ${t.lvl} (you have ${lv(K.sk)}).${t.cut?' A shortcut.':''}`+(ok?`<br><b>${t.t==='pool'?'You can cross it.':'Bump it to clear it (takes a turn).'}</b>`:'')}
  else if(t.t==='chest'&&t.g)d+=' A guard stands by it.';
  return`<b><span class="dic">${ic}</span> ${n}</b><br><span class="muted">${d}</span>`}

/* ---- the lantern ---- */
// it burns one step of light a turn; at a quarter it warns once, and when it runs out the dark stirs:
// every sleeper wakes and wanderers turn chaser. Nothing is lost, but lingering gets dangerous.
function dLampTick(){if(D.lamp<=0)return;D.lamp--;if(D.lamp===Math.floor((D.lmax||DLAMP)/4)){sfx('dlow');dToast('Your lantern is burning low.')}if(!D.lamp)dStir()}
function dStir(){D.stirred=1;for(const m of D.mons){if(m.type==='sleeper'&&!m.awake){m.awake=true;dPop(m,'!')}if(m.type==='wanderer'){m.type='chaser';m.awake=true;m.next=undefined;dPop(m,'!')}}
  sfx('ddark');D.dark=1;dToast('Your lantern is out. The dark stirs…')}

/* ---- saving and resuming ---- */
// The run is saved into S.delve after every turn: the seed and floor rebuild the map; the rest is the state.
function dSer(){return{seed:D.seed,floor:D.floor,turn:D.turn,px:D.px,py:D.py,pdir:D.pdir||1,hp:D.hp,charge:D.charge,haul:D.haul,bank:D.bank,lamp:D.lamp,lmax:D.lmax||DLAMP,stirred:D.stirred||0,bossDown:D.bossDown||0,
  used:D.used,spot:D.spot,pow:D.pow,ford:D.ford||0,boons:D.boons,roots:D.roots||0,tut:D.tut||0,tips:D.tips||[],coach:D.coach||null,coachT:D.coachT||0,bossSeen:D.bossSeen||0,
  wait:D.wait||null,last:D.last||null,rs:D.rs,seen:Array.from(D.seen).join(''),mons:D.mons.map(m=>({id:m.id,type:m.type,kind:m.kind,x:m.x,y:m.y,dir:m.dir,ph:m.ph,awake:m.awake?1:0,groggy:m.groggy?1:0,next:m.next,stun:m.stun||0,jump:m.jump||0,hp:m.hp||0,until:m.until||0,ch:m.ch>=0?m.ch:-1}))}}
function dSave(){if(!D||D.hand)return;S.delve=dSer();save()}
function delveResume(o){if(B||!o)return null;closeSheet();const f=delveGen(o.seed,o.floor,o.tut);
  D=dNew({seed:o.seed,floor:o.floor,turn:o.turn||0,hp:o.hp??maxHP(),charge:o.charge||{},haul:o.haul||{},bank:o.bank||{},lamp:o.lamp??DLAMP,lmax:o.lmax||DLAMP,stirred:o.stirred||0,
    things:f.things,used:o.used||[],spot:o.spot||[],pow:o.pow||[],ford:o.ford||0,boons:o.boons||[],roots:o.roots||0,tut:o.tut||0,tips:o.tips||[],coach:o.coach||null,coachT:o.coachT||0,bossSeen:o.bossSeen||0,bossDown:o.bossDown||0,wait:o.wait||null,last:o.last||null,
    g:f.g,stairs:f.stairs,px:o.px,py:o.py,pdir:o.pdir,rs:o.rs,seen:Uint8Array.from(String(o.seen||'').padEnd(DCOLS*DROWS,'0').slice(0,DCOLS*DROWS),c=>+c),lit:new Uint8Array(DCOLS*DROWS),
    mons:(o.mons||[]).map(m=>Object.assign({},m,{awake:!!m.awake,groggy:m.groggy||0,hp:m.hp||undefined,until:m.until||undefined}))});
  D.prx=D.px;D.pry=D.py;for(const m of D.mons){m.rx=m.x;m.ry=m.y}dOpenUsed();
  D.dark=D.lamp<=0;dFov();dPlan();D.vis=dVisIds();dSawInit();$('#dwrap').hidden=false;S.delve=dSer();dHUD();save();if(D.wait==='stairs'&&$('#modal').hidden)dStairsAsk();return D}
// the door page's button: resume the waiting delve, or start a new one
function enterDelve(){if(B||D||!delveOpen())return;sfx('whoosh');if(!trOff()&&!trCalm())closeSheet(TR.doorCut);if(S.delve)delveResume(S.delve);else{const first=!(S.delves||{}).runs;openDelve(null,first);if(!first)dToast(`Floor 1 of ${DFLOORS}. Find the stairs down.`)}if(D)dTrIn()}
// giving up a waiting delve from the door: what was banked is already in the bag; this floor's finds stay behind
function dropDelve(){const o=S.delve;if(!o||D)return;const st=S.delves;st.runs=(st.runs||0)+1;st.best=Math.max(st.best||0,o.floor);S.delve=null;dirtyUI=true;save();
  dSummary('leave',['Back home','You give that delve up. Everything you banked at the stairs is safe.'],o.bank,o.haul)}

/* ---- the door page ---- */
function delvePageHTML(){const st=S.delves||{},o=S.delve;
  let h=`<div class="card"><div class="mt">🕳️ The Deep Burrows <small>Below Hollowburrow</small></div>
    <p class="small">The old burrows run deep under the warren. When the King's soldiers emptied Hollowburrow, other things moved in down there. The door in the hillside stands open now, and a lantern hangs ready by it.</p>
    <p class="small muted">${DFLOORS} floors and a boss. Every step you take, everything down there takes one too. At each staircase your finds are banked: go deeper, or head home. If you faint, your spirits carry you home, and everything banked stays yours.</p></div>`;
  h+=`<div class="card"><div class="mt">🧌 Your party</div><div class="small">${S.party.length?S.party.map(q=>`${GRUBS[q].n}`).join(' · ')+' <span class="muted">· their charge and abilities come along</span>':'<span class="muted">No spirits with you.</span>'}</div>
    <div style="margin-top:8px"><button class="btn alt" data-sheet="gruglins">Change the party</button></div></div>`;
  if(o)h+=`<div class="card"><div class="mt">🏮 A delve is waiting</div><div class="small">${o.floor>DFLOORS?'The boss floor':`Floor ${o.floor} of ${DFLOORS}`}, turn ${o.turn} · HP ${o.hp} / ${maxHP()}${dSum(o.haul)?` · ${dSum(o.haul)} found on this floor`:''}</div>
    <div style="margin-top:8px"><button class="btn" data-act="delveGo">Carry on</button> <button class="btn alt" data-act="delveDrop">Give it up</button></div></div>`;
  else h+=`<div style="margin:4px 2px 10px"><button class="btn" data-act="delveGo">⬇ Go down</button></div>`;
  if(st.runs)h+=`<div class="card small">Delves <b>${st.runs}</b> · Deepest <b>${(st.best||1)>DFLOORS?'the boss floor':'floor '+(st.best||1)}</b> · Cleared <b>${st.clears||0}</b>${st.trophy?` · 🏆 the ${DBOSS.n}'s spine hangs over the door`:''}</div>`;
  return['🕳️ The Deep Burrows',h]}
HUB_SHEETS.delve=()=>delvePageHTML();

/* =================== FEEDBACK =================== */
function dPop(m,txt){if(m)D.fx.push({x:m.x+.5,y:m.y,txt,t:0,life:.9})}
function dPuff(m){D.fx.push({x:m.x+.5,y:m.y+.5,puff:1,t:0,life:.5})}
function dShake(dx,dy){if(!calmFx())D.shake={dx,dy,t:.15}} // Calm: no shake
function dToast(t){toast(t)}
// D5: a thing you see for the first time pops its symbol (things are small on a phone); D.saw is not saved, so on a
// resume everything already in view counts as seen
function dSawInit(){D.saw=D.things.filter(t=>dShows(t)).map(t=>t.id)}
function dSawNew(quiet){if(!D.saw)dSawInit();let n=0;for(const t of D.things)if(!D.saw.includes(t.id)&&dShows(t)&&!dUsed(t)){D.saw.push(t.id);if(t.t!=='trap'){dPop(t,t.t==='cache'?'✖':DTH[t.t].ic);n++}}
  if(n&&!quiet)sfx('dspot')}
// the boss is met once: a horn, a shake and a word. Returns 'new' on that turn.
function dBossSeen(){if(!D||D.bossSeen||!dBossFloor())return!!(D&&D.bossSeen);const b=D.mons.find(m=>m.type==='boss');if(!b||!dLit(b.x,b.y))return false;
  D.bossSeen=1;D.path=[];sfx('dboss');dShake(0,1);dPop(b,'♛');dToast(`The ${DBOSS.n}! It guards the hoard and never leaves it. Heal up before you bump it.`);return'new'}
function dHUD(){if(!D)return;$('#dfloor').textContent=dBossFloor()?'Boss floor':`Floor ${D.floor} of ${DFLOORS}`;$('#dturn').textContent=`Turn ${D.turn}`;
  const mh=maxHP(),hp=Math.min(mh,D.hp);$('#dhpf').style.width=hp/mh*100+'%';$('#dhpt').textContent=`${hp} / ${mh}`;$('#dhint').hidden=D.turn>8||D.floor>1;
  // the lantern: a bar and words (the flame on the map shrinks too); out, it says so
  const lf=Math.max(0,D.lamp)/(D.lmax||DLAMP);$('#dlampf').style.width=lf*100+'%';$('#dlampt').textContent=D.lamp>0?`${D.lamp} steps of light`:'Out: the dark stirs';$('#dlamp').classList.toggle('out',D.lamp<=0);$('#dlamp').classList.toggle('low',D.lamp>0&&lf<=.25);
  const n=Object.values(D.haul).reduce((a,b)=>a+b,0);$('#dhaul').textContent=n?`🎒 ${n} found`:'';$('#dhaul').hidden=!n;
  // D4: a button for each party spirit's map power (its symbol and name; a used one says so), then your boons (tile icons)
  const pw=$('#dpow'),ps=S.party.filter(g=>DPOW[g]),pk=ps.map(g=>g+(D.pow.includes(g)?'1':'0')).join()+'|'+D.boons.join()+'|'+D.pinfo;
  if(pw.dataset.k!==pk){pw.dataset.k=pk;pw.innerHTML=ps.map(g=>{const P_=DPOW[g],u=D.pow.includes(g);return`<button class="dpw${u?' used':''}${D.pinfo===g?' on':''}" data-pw="${g}" aria-label="${GRUBS[g].n}: ${P_.n}${u?', used on this floor':''}"><i>${P_.ic}</i>${P_.n}${u?' ✓':''}</button>`}).join('')
      +(D.boons.length?`<span class="dboons" aria-label="Boons">${D.boons.map(b=>`<img src="${tileIconURL(DBOONS[b].e)}" alt="${DBOONS[b].n}" title="${DBOONS[b].n}: ${DBOONS[b].d}">`).join('')}</span>`:'');pw.hidden=!ps.length&&!D.boons.length}
  const i=D.info,el=$('#dinfo');if(i!=null){const m=D.mons.find(o=>o.id===i);if(m&&dLit(m.x,m.y)){const K=DKINDS[m.type];
      const st=m.type==='sleeper'?(m.awake?' It is awake now, and coming for you.':' It is fast asleep.'):m.type==='chaser'?(m.awake?' It has seen you!':''):m.type==='slowpoke'?(dRests(m)?' It rests next turn.':' It moves next turn.'):'';
      const fight=dSkirms(m)?`Skirmish: ${DSKIRM} moves.`:'Full fight: it guards the stairs.',hurt=m.hp?` ${m.hp} HP left.`:'';
      const near=dOrth(m.x,m.y,D.px,D.py)?(E=>`<br><b>Bump it now: ${E.ic} ${E.n}</b> <span class="muted">(${E.d})</span>`)(DENC[dEnc(m,'you')]):'<br><span class="muted">Catch it asleep, or from behind, for an Ambush.</span>';
      el.innerHTML=`<b><span class="dic">${K.ic}</span> ${K.n}</b> · ${esc(FOES[m.kind].n)}<br><span class="muted">It ${m.ch>=0?'never leaves its chest, and hits anyone who stops beside it':K.d}.${st} ${fight}${hurt}</span>${near}`;el.hidden=false;return}}
  if(D.tinfo!=null){const t=D.things.find(o=>o.id===D.tinfo);if(t&&!dUsed(t)&&dShows(t)){el.innerHTML=dThingCard(t);el.hidden=false;return}}
  if(D.pinfo&&DPOW[D.pinfo]){const g=D.pinfo,P_=DPOW[g],u=D.pow.includes(g);el.innerHTML=`<b><span class="dic">${P_.ic}</span> ${GRUBS[g].n}: ${P_.n}</b><br><span class="muted">${GRUBS[g].n} ${P_.d}. Once a floor, and it takes no turn.</span><br><b>${u?'Used on this floor.':'Tap it again to use it.'}</b>`;el.hidden=false;return}
  if(D.coach){el.innerHTML=`<b><span class="dic">🏮</span> ${D.tut&&D.floor===1?'First delve':'Delve note'}</b><br><span class="muted">${D.coach}</span>`;el.hidden=false;return}
  el.hidden=true}

/* =================== INPUT =================== */
function dCellAt(cx,cy){const L=D&&D.L;if(!L)return null;const x=Math.floor((cx-L.ox)/L.cw),y=Math.floor((cy-L.oy)/L.ch);return dIn(x,y)?[x,y]:null}
function delveTap(x,y){if(!D||D.pend||D.wait||B)return;const m=dMonAt(x,y);
  if(m&&dLit(x,y)){if(dOrth(x,y,D.px,D.py)){delveAct(x-D.px,y-D.py);return}D.info=m.id;D.tinfo=D.pinfo=null;dHUD();return} // tap a far monster to read it
  // D4: an obstacle beside you is bumped; a far one, or a spotted trap (until tapped twice), shows its card
  const t=D.things.find(o=>o.x===x&&o.y===y&&!dUsed(o)&&dShows(o));
  if(t&&((D.g[y][x]&&!dCanPass(t))||(t.t==='trap'&&D.tinfo!==t.id))){if(D.g[y][x]&&dOrth(x,y,D.px,D.py)){delveAct(x-D.px,y-D.py);return}D.tinfo=t.id;D.info=D.pinfo=null;dHUD();return}
  if(x===D.px&&y===D.py){D.path=[];return}
  if(delveWalkTo(x,y)){const s=D.path.shift();delveAct(s[0],s[1])}else{sfx('bonk');D.fx.push({x:x+.5,y:y+.5,no:1,t:0,life:.45})}}
(function(){const c=$('#dcv');if(!c)return;let down=null;
  c.addEventListener('pointerdown',e=>{if(!D)return;unlockAudio();down={x:e.clientX,y:e.clientY}});
  c.addEventListener('pointerup',e=>{if(!D||!down)return;const r=c.getBoundingClientRect(),dx=e.clientX-down.x,dy=e.clientY-down.y;down=null;
    if(Math.hypot(dx,dy)>24){D.path=[];if(Math.abs(dx)>Math.abs(dy))delveAct(Math.sign(dx),0);else delveAct(0,Math.sign(dy));return} // swipe: one step
    const cell=dCellAt(e.clientX-r.left,e.clientY-r.top);if(cell)delveTap(cell[0],cell[1])});
  c.addEventListener('pointercancel',()=>{down=null});
  // G7: two fingers pan a floor bigger than the screen (no tap or swipe then); the wheel pans too
  const pts=new Map();let pan0=null;const mid=()=>{const a=[...pts.values()];return{x:(a[0].x+a[1].x)/2,y:(a[0].y+a[1].y)/2}};
  c.addEventListener('pointerdown',e=>{pts.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pts.size===2){down=null;pan0=mid()}});
  c.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;pts.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pts.size===2&&pan0&&D&&D.L){const p=mid();dPan.x-=(p.x-pan0.x)/D.L.cw;dPan.y-=(p.y-pan0.y)/D.L.ch;pan0=p}});
  const lift=e=>{pts.delete(e.pointerId);if(pts.size<2)pan0=null};c.addEventListener('pointerup',lift);c.addEventListener('pointercancel',lift);
  c.addEventListener('wheel',e=>{if(!D||!D.L||!D.L.scroll)return;e.preventDefault();dPan.x+=(e.shiftKey?e.deltaY:e.deltaX)/D.L.cw;if(!e.shiftKey)dPan.y+=e.deltaY/D.L.ch},{passive:false});
  // G7: on short screens the card is one line; a tap opens the rest. It closes again when the card shows something new.
  const di=$('#dinfo');let diKey='';di.addEventListener('click',e=>{if(e.target.closest('button'))return;if(di.classList.contains('long')||di.classList.contains('open'))di.classList.toggle('open')});
  new MutationObserver(()=>{if(di.innerHTML!==diKey){diKey=di.innerHTML;di.classList.remove('open')}di.classList.toggle('long',!di.hidden&&(!!di.querySelector('br')||di.scrollWidth>di.clientWidth+2))}).observe(di,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['hidden']});
  $('#dwait').addEventListener('click',()=>{if(D){D.path=[];delveAct(0,0)}});
  $('#dquit').addEventListener('click',()=>{if(D&&!B&&!D.pend)dQuitAsk()});
  // a spirit power: the first tap reads it, the second uses it
  $('#dpow').addEventListener('click',e=>{const b=e.target.closest('[data-pw]');if(!b||!D||B||D.pend||D.wait)return;const g=b.dataset.pw;unlockAudio();
    if(D.pinfo===g){D.path=[];dPower(g)}else{sfx('tap');D.pinfo=g;D.info=D.tinfo=null;dHUD()}});
  addEventListener('keydown',e=>{if(!D||B||D.wait||!$('#modal').hidden)return;const k=e.key;
    const mv={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0],w:[0,-1],s:[0,1],a:[-1,0],d:[1,0]}[k];
    if(mv){e.preventDefault();D.path=[];delveAct(mv[0],mv[1])}else if(k===' '||k==='.'){e.preventDefault();D.path=[];delveAct(0,0)}})})();

/* =================== TICK =================== */
function delveTick(dt){if(!D)return;D.t+=dt;if(D.wait==='stairs'&&!B&&$('#modal').hidden)dStairsAsk(); // the staircase question stays until it is answered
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
// G7: the map fills the space the HUD leaves (beside the side column on wide screens). A tile is never narrower than DTAP
// (a reliable tap); a floor bigger than that space scrolls with your Gruglin, and two fingers (or the wheel) pan it until
// your next step. dEdge marks any monster you can see that is off view at the edge, so the view never hides one.
const DTAP=44;let dPan={x:0,y:0,at:''};
function dLayout(c){const W=c.clientWidth,H=c.clientHeight,cr=c.getBoundingClientRect(),top=$('#dtop').getBoundingClientRect().bottom-cr.top,br=$('#dbot').getBoundingClientRect(),side=document.body.classList.contains('wide');
  const bot=side?H-8:br.top-cr.top,right=side?br.left-cr.left-6:W;
  const availH=Math.max(120,bot-top-14),availW=Math.max(120,right-12);const cw=Math.max(DTAP,Math.min(availW/DCOLS,availH/(DROWS*.8+.45)));const ch=cw*.8,R=cw*.3;
  const at=D.px+','+D.py;if(dPan.at!==at){dPan.x=dPan.y=0;dPan.at=at}dPan.x=clamp(dPan.x,-DCOLS,DCOLS);dPan.y=clamp(dPan.y,-DROWS,DROWS);
  const ax=6,ay=top+6,gw=DCOLS*cw,gh=DROWS*ch+R,fitX=gw<=availW,fitY=gh<=availH;
  const ox=fitX?ax+(availW-gw)/2:clamp(ax+availW/2-(D.prx+.5+dPan.x)*cw,ax+availW-gw,ax);
  const oy=fitY?top+(availH-DROWS*ch)/2+R*.7+6:clamp(ay+availH/2-(D.pry+.5+dPan.y)*ch,ay+availH-DROWS*ch,ay+R);
  return{W,H,cw,ch,R,ox,oy,sc:cw/42*.95,ax,ay,aw:availW,ah:availH,scroll:!fitX||!fitY}}
// a monster you can see but the view doesn't show: its badge ('!' once it is awake) pinned at the edge, pointing at it
function dEdge(g,L,x,y,ic){const m=14,ex=clamp(x,L.ax+m,L.ax+L.aw-m),ey=clamp(y,L.ay+m,L.ay+L.ah-m);if(ex===x&&ey===y)return;
  const a=Math.atan2(y-ey,x-ex),r=Math.max(9,10.5*L.cw/42);g.save();g.translate(ex,ey);g.rotate(a);g.fillStyle='#f1ead2';g.strokeStyle='#1b1a14';g.lineWidth=1.5;
  g.beginPath();g.moveTo(r+9,0);g.lineTo(r-1,-6);g.lineTo(r-1,6);g.closePath();g.fill();g.stroke();g.restore();dBadge(g,ex,ey,ic,L.cw/42)}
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
  drawGruglin(g,x,y,sc,meLook({dir:D.pdir||1,moving,seed:0}),t);
  const f=D.pdir===-1?-1:1;g.save();g.strokeStyle='#3a2a1a';g.lineWidth=1.4*sc;g.beginPath();g.moveTo(x+12*sc*f,y-16*sc);g.lineTo(x+15*sc*f,y-10*sc);g.stroke();
  g.fillStyle='#4a3a28';g.strokeStyle=DOUT;dRR(g,x+(f>0?11:-19)*sc,y-10*sc,8*sc,10*sc,2*sc);g.fill();g.stroke();g.restore();dFlame(g,x+15*sc*f,y-2*sc,.42*sc*(D.lamp>0?.55+.45*Math.min(1,D.lamp/(D.lmax||DLAMP)):.3)*dFlick(),calmFx()?0:t)}
// D5: a low lantern gutters (it flickers; Calm keeps it steady)
const dFlick=()=>!D||calmFx()||D.lamp<=0||D.lamp>(D.lmax||DLAMP)/4?1:.82+.18*Math.abs(Math.sin(D.t*17)*Math.sin(D.t*5.3))
// the hoard on the boss floor: a chest on the stairs tile, chained shut with a padlock while the boss stands
function dHoard(g,x,y,CW,CH,open,t){const cx=x+CW/2,cy=y+CH*.62,w=CW*.62,h=CH*.5;g.save();g.lineWidth=1.6;g.strokeStyle=DOUT;
  if(open){const f=calmFx()?.8:.7+.3*Math.sin(t*4);const rg=g.createRadialGradient(cx,cy-h*.6,2,cx,cy-h*.6,CW*.7);rg.addColorStop(0,`rgba(255,220,130,${.55*f})`);rg.addColorStop(1,'rgba(255,220,130,0)');g.fillStyle=rg;g.fillRect(x-CW*.3,y-CH*.6,CW*1.6,CH*1.6)}
  g.fillStyle='#6a4a2a';dRR(g,cx-w/2,cy-h/2,w,h,3);g.fill();g.stroke();g.fillStyle='#8a6038';
  if(open){g.beginPath();g.moveTo(cx-w/2,cy-h/2);g.lineTo(cx-w/2+3,cy-h*1.15);g.lineTo(cx+w/2-3,cy-h*1.15);g.lineTo(cx+w/2,cy-h/2);g.closePath();g.fill();g.stroke();g.fillStyle='#ffe08a';g.fillRect(cx-w/2+3,cy-h/2-2,w-6,4)}
  else{dRR(g,cx-w/2,cy-h*.95,w,h*.5,3);g.fill();g.stroke();g.strokeStyle='#c8c2b0';g.lineWidth=2;g.beginPath();g.moveTo(cx-w/2,cy-h*.7);g.lineTo(cx+w/2,cy+h*.3);g.moveTo(cx+w/2,cy-h*.7);g.lineTo(cx-w/2,cy+h*.3);g.stroke();
    g.fillStyle='#f1ead2';g.strokeStyle=DOUT;g.lineWidth=1.4;dRR(g,cx-4,cy-h*.25,8,7,1.5);g.fill();g.stroke();g.beginPath();g.arc(cx,cy-h*.25,3,Math.PI,0);g.stroke()}
  g.restore()}
// D4: the things on the floor, each its own shape: a chest (box and latch), a spring (stone ring with water), a shrine
// (pillar with a star), bramble (thorny tangle), rubble (rock heap), a pool (waves), a cache (an X), traps (warning triangle).
function dStar(g,x,y,r,col){g.beginPath();for(let k=0;k<8;k++){const a=k*Math.PI/4-Math.PI/2,q=k%2?r*.38:r;g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}g.closePath();g.fillStyle=col;g.fill();g.stroke()}
function dThingDraw(g,t,x,y,CW,CH,tt){const u=dUsed(t),cx=x+CW/2,cy=y+CH/2,calm=calmFx(),lite=S.set.lite;g.save();g.lineWidth=1.5;g.strokeStyle=DOUT;g.lineJoin='round';g.lineCap='round';
  if(t.t==='pool'){g.fillStyle='#24506a';dRR(g,x+1,y+1,CW-2,CH-2,CW*.25);g.fill();g.stroke();g.strokeStyle='#bfe0ff';g.lineWidth=1.6;const o=calm?0:Math.sin(tt*2+t.x)*2;
    for(let k=0;k<2;k++){const yy=y+CH*(.38+k*.28);g.beginPath();g.moveTo(x+CW*.18+o,yy);g.quadraticCurveTo(x+CW*.34+o,yy-4,x+CW*.5+o,yy);g.quadraticCurveTo(x+CW*.66+o,yy+4,x+CW*.82+o,yy);g.stroke()}}
  else if(t.t==='spring'){g.fillStyle='#8a8478';g.beginPath();g.ellipse(cx,cy,CW*.4,CH*.38,0,0,7);g.fill();g.stroke();
    if(!u){g.fillStyle='#4aa0c8';g.beginPath();g.ellipse(cx,cy,CW*.28,CH*.25,0,0,7);g.fill();const p=calm?.5:(tt*.8+t.id*.3)%1;g.strokeStyle=`rgba(230,245,255,${calm?.8:1-p})`;g.lineWidth=1.4;g.beginPath();g.ellipse(cx,cy,CW*.06+CW*.2*p,CH*.05+CH*.18*p,0,0,7);g.stroke()}
    else{g.fillStyle='#4a4238';g.beginPath();g.ellipse(cx,cy,CW*.28,CH*.25,0,0,7);g.fill();g.strokeStyle='#2a241c';g.beginPath();g.moveTo(cx-CW*.15,cy-2);g.lineTo(cx,cy+2);g.lineTo(cx+CW*.12,cy-3);g.stroke()}}
  else if(t.t==='shrine'){if(!u&&!lite){const rg=g.createRadialGradient(cx,y,1,cx,y,CW*.7);rg.addColorStop(0,'rgba(255,240,180,.4)');rg.addColorStop(1,'rgba(255,240,180,0)');g.fillStyle=rg;g.fillRect(x-CW*.3,y-CH,CW*1.6,CH*2)}
    g.fillStyle='#8a8478';g.fillRect(cx-CW*.26,y+CH*.66,CW*.52,CH*.2);g.strokeRect(cx-CW*.26,y+CH*.66,CW*.52,CH*.2);g.fillStyle=u?'#6a6458':'#b0a894';g.fillRect(cx-CW*.13,y-CH*.15,CW*.26,CH*.82);g.strokeRect(cx-CW*.13,y-CH*.15,CW*.26,CH*.82);
    dStar(g,cx,y-CH*.35,CW*.2,u?'#7a7466':'#fff1b0')}
  else if(t.t==='chest'){const w=CW*.62,h=CH*.5,bx=cx-w/2,by=y+CH*.64-h/2;g.fillStyle='#6a4a2a';dRR(g,bx,by,w,h,3);g.fill();g.stroke();
    if(u){g.fillStyle='#2a1a10';g.fillRect(bx+3,by+2,w-6,4);g.fillStyle='#8a6038';g.beginPath();g.moveTo(bx,by);g.lineTo(bx+3,by-h*.6);g.lineTo(bx+w-3,by-h*.6);g.lineTo(bx+w,by);g.closePath();g.fill();g.stroke()}
    else{g.fillStyle='#8a6038';dRR(g,bx,by-h*.45,w,h*.5,3);g.fill();g.stroke();g.fillStyle='#f1ead2';g.fillRect(cx-2.5,by-h*.12,5,6);g.strokeRect(cx-2.5,by-h*.12,5,6);
      if(!calm&&!lite)dStar(g,bx+w*.9,by-h*.5,2.5+2*Math.max(0,Math.sin(tt*3+t.id)),'#fff1b0')}}
  else if(t.t==='bramble'&&!u){for(const[lw,col]of[[3.4,'#1f2a12'],[1.7,'#6a8a3a']]){g.strokeStyle=col;g.lineWidth=lw;g.beginPath();
      g.moveTo(x+CW*.1,y+CH*.85);g.bezierCurveTo(x+CW*.2,y-CH*.2,x+CW*.6,y+CH*.9,x+CW*.9,y+CH*.05);g.moveTo(x+CW*.1,y+CH*.15);g.bezierCurveTo(x+CW*.45,y+CH*.1,x+CW*.3,y+CH*.95,x+CW*.9,y+CH*.8);g.moveTo(x+CW*.5,y-CH*.1);g.lineTo(x+CW*.5,y+CH*.9);g.stroke()}
    g.fillStyle='#d8d0b0';for(let k=0;k<6;k++){const px=x+CW*(.18+.13*k),py=y+CH*(.2+.6*dHash(t.x+k,t.y));g.beginPath();g.moveTo(px,py-4);g.lineTo(px+2.5,py+1.5);g.lineTo(px-2.5,py+1.5);g.closePath();g.fill()}}
  else if(t.t==='rubble'&&!u){const rk=[[.3,.7,.22],[.66,.68,.2],[.48,.42,.2],[.22,.4,.13],[.76,.38,.13]];for(const[a,b,r]of rk){const px=x+CW*a,py=y+CH*b,rr=CW*r;g.fillStyle=shadeHex('#8a8478',(dHash(t.x*3+a*9,t.y)-.5)*.3);
      g.beginPath();for(let k=0;k<6;k++){const an=k/6*Math.PI*2+a*4,q=rr*(.75+.25*dHash(k,a*7));g.lineTo(px+Math.cos(an)*q,py+Math.sin(an)*q*.8)}g.closePath();g.fill();g.stroke()}}
  else if(t.t==='cache'&&!u){g.fillStyle='#5a4430';g.beginPath();g.ellipse(cx,cy+CH*.12,CW*.3,CH*.18,0,0,7);g.fill();g.strokeStyle='#f1ead2';g.lineWidth=2.6;const r=CW*.16;
    g.beginPath();g.moveTo(cx-r,cy-r*.8);g.lineTo(cx+r,cy+r*.8);g.moveTo(cx+r,cy-r*.8);g.lineTo(cx-r,cy+r*.8);g.stroke();g.strokeStyle=DOUT;g.lineWidth=1;if(!calm)dStar(g,cx+CW*.28,cy-CH*.28,2+2*Math.max(0,Math.sin(tt*4+t.id)),'#fff1b0')}
  else if(t.t==='trap'&&(!u||t.kind==='pit')){
    if(t.kind==='pit'){g.fillStyle='#050403';g.beginPath();g.ellipse(cx,cy,CW*.33,CH*.3,0,0,7);g.fill();g.strokeStyle='#8a7a5a';g.stroke()}
    else if(t.kind==='root'){g.strokeStyle='#5a3d22';g.lineWidth=3;g.beginPath();g.moveTo(x+CW*.15,cy);g.bezierCurveTo(x+CW*.35,cy-CH*.35,x+CW*.6,cy+CH*.35,x+CW*.85,cy);g.moveTo(x+CW*.25,cy+CH*.28);g.quadraticCurveTo(cx,cy-CH*.1,x+CW*.75,cy+CH*.28);g.stroke()}
    else{g.fillStyle='#c8b070';g.beginPath();g.moveTo(cx-CW*.18,cy+CH*.2);g.quadraticCurveTo(cx-CW*.16,cy-CH*.3,cx,cy-CH*.3);g.quadraticCurveTo(cx+CW*.16,cy-CH*.3,cx+CW*.18,cy+CH*.2);g.closePath();g.fill();g.stroke();g.beginPath();g.arc(cx,cy+CH*.26,2.5,0,7);g.fill();g.stroke()}
    if(!u){const tx=x+CW*.8,ty=y+CH*.22,r=CW*.15;g.fillStyle='#ffe08a';g.beginPath();g.moveTo(tx,ty-r);g.lineTo(tx+r,ty+r*.8);g.lineTo(tx-r,ty+r*.8);g.closePath();g.fill();g.lineWidth=1.3;g.stroke();g.fillStyle=DOUT;g.fillRect(tx-.8,ty-r*.35,1.6,r*.6);g.fillRect(tx-.8,ty+r*.4,1.6,1.6)}}
  g.restore()}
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
  const TH={};for(const o of D.things||[])if(dShows(o))TH[o.x+o.y*DCOLS]=o; // only what you have seen (traps once spotted)
  // floors, the stairs, then your walking route
  for(let j=0;j<DROWS;j++)for(let i=0;i<DCOLS;i++){if(wall(i,j)||!vis(i,j))continue;const x=ox+i*CW,y=oy+j*CH,n=dHash(i,j);
    g.fillStyle=shadeHex('#7a6550',(n-.5)*.12);g.fillRect(x,y,CW,CH);g.strokeStyle='rgba(30,20,10,.3)';g.lineWidth=1;g.strokeRect(x+.5,y+.5,CW-1,CH-1);
    for(let s=0;s<2;s++)ell(g,x+CW*.2+dHash(i+s,j)*CW*.6,y+CH*.2+dHash(i,j+s)*CH*.6,2.2,1.2,'rgba(40,28,16,.3)');
    if(i===D.stairs.x&&j===D.stairs.y&&dBossFloor())dHoard(g,x,y,CW,CH,D.bossDown,t);
    else if(TH[i+j*DCOLS])dThingDraw(g,TH[i+j*DCOLS],x,y,CW,CH,t);
    if(i===D.stairs.x&&j===D.stairs.y&&!dBossFloor()){const p=CW*.1;g.fillStyle='#120d09';g.fillRect(x+p,y+p,CW-2*p,CH-2*p);const sh=(CH-2*p)/4;for(let s=0;s<3;s++){g.fillStyle=shadeHex('#6a5640',-s*.3);g.fillRect(x+p,y+p+s*sh,CW-2*p,sh)}g.strokeStyle=DOUT;g.lineWidth=1.6;g.strokeRect(x+p,y+p,CW-2*p,CH-2*p)}
    const a=dark(i,j);if(a){g.fillStyle=`rgba(4,7,8,${a})`;g.fillRect(x,y,CW,CH)}}
  const[px,py]=S(D.prx+.5,D.pry+.5);g.globalCompositeOperation='lighter';const lf=(.35+.65*Math.max(0,D.lamp)/(D.lmax||DLAMP))*dFlick(),lg=g.createRadialGradient(px,py,4,px,py,CW*4.2*lf);lg.addColorStop(0,'rgba(255,190,110,.2)');lg.addColorStop(1,'rgba(255,190,110,0)');g.fillStyle=lg;g.fillRect(0,0,L.W,L.H);g.globalCompositeOperation='source-over';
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
      const[x,y]=S(m.rx+.5+bx,m.ry+.55+by);g.save();g.translate(x,y);g.scale(sc*(m.type==='boss'?1.3:1),sc*(m.type==='boss'?1.3:1));drawFoe(g,{kind:m.kind,dir:m.dir,seed:m.id*7+3,bump:0,flash:0,eng:0,cnt:0},0,0,m.type==='sleeper'&&!m.awake?0:t);g.restore()}
    if(Math.round(D.pry)===j){let bx=0,by=0;if(D.bump){const k=Math.sin(D.bump.t/.18*Math.PI)*.3;bx=D.bump.dx*k;by=D.bump.dy*k}
      const hop=Math.abs(Math.sin((Math.abs(D.px-D.prx)+Math.abs(D.py-D.pry))*Math.PI))*CH*.25;const[x,y]=S(D.prx+.5+bx,D.pry+.55+by);dPlayer(g,x,y-hop,sc,t)}}
  // an arrow that will hit you next turn is drawn over the sprites, so it is never hidden
  for(const m of shown)if(atYou(m))dArrow(g,S,m,dRests(m)||m.stun);
  // kind icons over every monster you can see
  for(const m of shown){const[x0,y]=S(m.rx+.5,m.ry+.55);const ic=m.type==='sleeper'&&m.awake?'!':DKINDS[m.type].ic,by=y-(DTOPH[m.kind]||26)*sc*(m.type==='boss'?1.3:1)-14;
    const x=x0+(D.px===m.x&&D.py===m.y-1?CW*.55:0);dBadge(g,x,by,ic,CW/42); // D5: moved aside when you stand just above it
    if(m.hp){const full=dFullHP(m),w=CW*.7,h=Math.max(4,CW*.11),bx=x-w/2,yy=by+Math.max(9,10.5*CW/42)+3; // a wounded monster's HP
      g.fillStyle='rgba(16,23,15,.92)';g.fillRect(bx-1,yy-1,w+2,h+2);g.fillStyle='#f1ead2';g.fillRect(bx,yy,w*Math.max(0,Math.min(1,m.hp/full)),h)}
    dEdge(g,L,x,by,m.type==='sleeper'&&!m.awake?'Zz':'!');
    if(!D.pend&&dOrth(m.x,m.y,D.px,D.py))dTag(g,x,y+CH*.42,DENC[dEnc(m,'you')],m,CW/42);if(D.info===m.id){g.save();g.strokeStyle='#f2c14e';g.lineWidth=2.5;g.setLineDash([5,3]);g.beginPath();g.ellipse(x,y-CH*.1,CW*.5,CH*.38,0,0,7);g.stroke();g.restore()}}
  if(D.tinfo!=null){const o=D.things.find(q=>q.id===D.tinfo);if(o&&TH[o.x+o.y*DCOLS]){const[x,y]=S(o.x+.5,o.y+.5);g.save();g.strokeStyle='#f2c14e';g.lineWidth=2.5;g.setLineDash([5,3]);g.beginPath();g.ellipse(x,y,CW*.55,CH*.5,0,0,7);g.stroke();g.restore()}}
  // pops: '!' when a monster is spotted or wakes, a puff when one is beaten, a cross on a tap you can't reach
  for(const f of D.fx){const p=f.t/f.life;const[x,y]=S(f.x,f.y);g.save();g.globalAlpha=1-p;
    if(f.dust){g.fillStyle='rgba(200,180,150,.5)';for(let k=-1;k<=1;k+=2){g.beginPath();g.ellipse(x+k*CW*(.12+p*.2),y-p*4,CW*(.06+p*.08),CH*(.04+p*.05),0,0,7);g.fill()}}
    else if(f.puff){g.strokeStyle='#f1ead2';g.lineWidth=3;g.beginPath();g.arc(x,y,CW*(.2+p*.6),0,7);g.stroke()}
    else if(f.no){g.strokeStyle='#f1ead2';g.lineWidth=3;const r=CW*.22;g.beginPath();g.moveTo(x-r,y-r);g.lineTo(x+r,y+r);g.moveTo(x+r,y-r);g.lineTo(x-r,y+r);g.stroke()}
    else{g.font='900 22px system-ui';g.textAlign='center';g.lineWidth=4;g.strokeStyle=DOUT;const yy=y-56*sc-p*14;g.strokeText(f.txt,x,yy);g.fillStyle='#ffe08a';g.fillText(f.txt,x,yy)}g.restore()}}
