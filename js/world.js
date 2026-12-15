// Gruglin Summongineering: Game state (S), the island world, pathfinding, the player, tasks, stats, combat, actives and the idle update.
// Classic script; all js/ files share one top-level scope (notes/code.md).
'use strict';
/* =================== STATE =================== */
const fresh=()=>({v:SAVE_V,xp:Object.fromEntries(Object.keys(SKILLS).map(k=>[k,0])),bag:{},got:{},grubs:[],party:[],hp:20,pos:null,task:null,cd:{},buff:{shield:0,shieldT:0,over:0,wild:0},tick:{},t:Date.now(),
  set:{sound:true,lite:false,frame:'off',tips:true,haptic:true,bspeed:1,fx:defaultFx()},tips:{},intro:false,region:'hub',bond:{},restored:{},style:'stab',rootway:false,gnarl:0,bounties:[],boost:{},up:{},cos:{},owned:{},luckyT:0,beaten:{},foeStars:{},mastery:{},insp:{},surge:0,kills:0,seen:{},pick:{},built:{}});
let S=fresh();
const lv=k=>lvlOf(S.xp[k]||0);
const has=(id,n=1)=>(S.bag[id]||0)>=n;
const inParty=g=>S.party.includes(g);
const partySlots=()=>lv('summon')>=24?4:lv('summon')>=12?3:2;

/* =================== WORLD =================== */
const TW=64,TH=32,HZ=16,N=28;
let seedv=90210;const srand=()=>{seedv=seedv+0x6D2B79F5|0;let t=Math.imul(seedv^seedv>>>15,1|seedv);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const tiles=[];const T=(i,j)=>(i>=0&&j>=0&&i<N&&j<N)?tiles[j*N+i]:null;
let REGION='hub';
function onIsland(i,j){const dx=i+.5-14,dy=j+.5-14,a=Math.atan2(dy,dx),d=REGION==='deep';const r=12.5+Math.sin(a*3+(d?2.2:1))*.45+Math.sin(a*7+(d?4.1:2))*.25;return Math.pow(dx**4+dy**4,.25)<r}
const inPond=(i,j)=>((i+.5-7.5)/3.6)**2+((j+.5-19.5)/3)**2<1;
const OBJ=[];
function addObj(type,kind,i,j,extra={}){const t=T(i,j);const o={id:OBJ.length,type,kind,i,j,x:i+.5,y:j+.5,shake:0,...extra};OBJ.push(o);if(t){t.obj=o;if(type!=='circle'&&type!=='spot')t.blk=true}return o}
const freeT=(i,j)=>{const t=T(i,j);return t&&t.k!=='void'&&!t.blk&&!t.obj&&t.k!=='dirt'&&t.k!=='rune'&&t.k!=='bridge'};
function placeT(type,kind,i,j,extra){if(freeT(i,j)||type==='spot')return addObj(type,kind,i,j,extra);console.warn('could not place',kind,i,j);return null}
function buildWorld(){tiles.length=0;OBJ.length=0;seedv=REGIONS[REGION].seed;if(REGION==='deep')buildDeep();else buildHub();WATER=tiles.filter(t=>t.k==='water');spawnFoes()}
function buildDeep(){
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const isl=onIsland(i,j);tiles.push({i,j,k:isl?'deepmoss':'void',h:0,blk:!isl,obj:null,n:srand()})}
  const sj=x=>9+x*.3;
  for(const t of tiles){if(t.k==='void')continue;const{i,j}=t;
    if(j+.5<sj(i+.5)-1)t.k='deepforest';
    if(i>=18&&i<=24&&j>=3&&j<=8){t.k='ridge';t.h=2}
    if(Math.hypot(i+.5-13.5,j+.5-5.5)<2.8)t.k='arena';
    if(Math.abs(j+.5-sj(i+.5))<1){t.k='water';t.h=-.35;t.blk=true}}
  for(const i of[13,14])for(let j=0;j<N;j++){const t=T(i,j);if(t&&t.k==='water'){t.k='bridge';t.h=0;t.blk=false}}
  for(const j of[6,7]){const t=T(17,j);if(t&&t.k!=='void'){t.k='dirt';t.h=1}}
  const pk=new Set(['deepmoss','deepforest']);
  const road=(a,b)=>{const st=Math.max(Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1]))*3;for(let q=0;q<=st;q++){const x=Math.round(a[0]+(b[0]-a[0])*q/st),y=Math.round(a[1]+(b[1]-a[1])*q/st);const t=T(x,y);if(t&&pk.has(t.k))t.k='dirt'}};
  [[[14,24],[14,14]],[[14,11],[13,8]],[[14,19],[11,19]],[[14,19],[19,19]],[[14,11],[16,7]],[[13,10],[8,8]]].forEach(([a,b])=>road(a,b));
  [[6,5],[8,4],[5,7],[9,7]].forEach(q=>placeT('node','elderroot',...q));
  placeT('node','ironrock',19,4);[[21,5],[22,7],[20,7]].forEach(q=>placeT('node','moonrock',...q));
  [[7,17],[9,21],[17,22]].forEach(q=>placeT('node','glowcap',...q));
  [[11,22],[16,21]].forEach(q=>placeT('node','sporepatch',...q));
  [[6,14],[18,16]].forEach(q=>placeT('node','wisppatch',...q));
  [[10,16],[8,19]].forEach(q=>placeT('node','junkpile',...q));
  for(const ci of[7,21]){let best=null;for(let j=0;j<N;j++){const t=T(ci,j);if(t&&t.k==='water'&&!t.obj)best=j}if(best!==null)addObj('spot','troutspot',ci,best)}
  placeT('station','cookpot',12,20,{camp:1});
  placeT('sign','waystation',9,17,{label:"Fernwhisk's waystation",d:'A tiny lean-to of bark and string. Maps of the Deepwood are pinned inside, the last one half-finished. Each is signed with a careful little "F". Something here still feels warm.'});
  placeT('sign','homeway',13,25,{label:'Path home',d:'The Rootway path, back to Hollowburrow.'})||placeT('sign','homeway',15,25,{label:'Path home',d:'The Rootway path, back to Hollowburrow.'});
  for(const t of tiles){if(!freeT(t.i,t.j))continue;let edge=false;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const n=T(t.i+a,t.j+b);if(!n||n.k==='void')edge=true}
    if(t.k==='arena'||t.k==='ridge')continue;
    if((edge&&t.n<.3)||(t.k==='deepforest'&&t.n<.13))addObj('deco','pine',t.i,t.j);else if(t.k==='deepmoss'&&t.n>.955)addObj('deco','bigshroom',t.i,t.j)}
}
// the five empty burrows: [i,j,label,description,restore id]; the village hub (js/hub.js) draws one lot for each
const BURROWS=[[16,5,'The Mossfoot burrow','The door hangs off one hinge. Muddy boot prints, far too big for Gruglin feet, lead in and back out.','mossfoot'],
    [11,12,'The Tinkerwhistle burrow','Half-built gadgets still sit on the windowsill. Whoever lived here left in a hurry, mid-project.','tinkerwhistle'],
    [5,13,'The Pondsnout burrow','A pot of mudfish stew, long gone cold and grey, still sits by the hearth.','pondsnout'],
    [17,15,'Your old neighbors','Their kettle is still hooked over a dead fire. You used to borrow their sugar.','neighbors'],
    [6,15,'The Grubbin family burrow','Small boot prints in the dried mud, lots of them, all heading the same way: the Bogroad.','grubbin']];
function buildHub(){
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const isl=onIsland(i,j);tiles.push({i,j,k:isl?'grass':'void',h:0,blk:!isl,obj:null,n:srand()})}
  for(const t of tiles){if(t.k==='void')continue;const{i,j}=t;
    if(i>=4&&i<=11&&j>=3&&j<=10)t.k='forest';
    if(i>=9&&i<=14&&j>=21&&j<=25)t.k='meadow';
    if(i>=18&&i<=24&&j>=4&&j<=11){t.k='stone';t.h=2}
    if(i>=16&&i<=24&&j>=18&&j<=25){t.k='gloom';t.h=-1}
    if(inPond(i,j)){t.k='water';t.h=-.35;t.blk=true}
    if(i>=19&&i<=23&&j>=13&&j<=16)t.k='cobble';
    if(Math.hypot(i+.5-14.5,j+.5-14.5)<2.6)t.k='rune';
  }
  const pathK=new Set(['grass','forest','meadow']);
  const road=(a,b)=>{const st=Math.max(Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1]))*3;for(let s=0;s<=st;s++){const x=Math.round(a[0]+(b[0]-a[0])*s/st),y=Math.round(a[1]+(b[1]-a[1])*s/st);const t=T(x,y);if(t&&pathK.has(t.k))t.k='dirt'}};
  [[[14,14],[10,8]],[[14,14],[17,9]],[[14,14],[19,14]],[[14,14],[17,18]],[[14,14],[11,18]],[[14,14],[11,21]],[[11,21],[8,23]],[[8,23],[5,23]],[[14,14],[13,3]]].forEach(([a,b])=>road(a,b));
  for(const j of [8,9]){const t=T(17,j);t.k='dirt';t.h=1}
  const add=(type,kind,i,j,extra={})=>{const t=T(i,j);const o={id:OBJ.length,type,kind,i,j,x:i+.5,y:j+.5,shake:0,...extra};OBJ.push(o);if(t){t.obj=o;if(type!=='circle'&&type!=='spot')t.blk=true;if(t.k==='dirt'&&type!=='spot')t.k=t.k}return o};
  [[9,8],[7,6],[10,5],[8,10],[6,8]].forEach(p=>add('node','twigtree',...p));
  [[5,5],[7,4],[4,7],[10,10]].forEach(p=>add('node','mossoak',...p));
  [[5,9],[8,3]].forEach(p=>add('node','glowcap',...p));
  [[19,7],[20,10],[21,5]].forEach(p=>add('node','copperrock',...p));
  [[22,9],[23,6]].forEach(p=>add('node','ironrock',...p));
  [[24,8],[22,4]].forEach(p=>add('node','glimrock',...p));
  [[10,19],[8,17]].forEach(p=>add('spot','mudspot',...p));
  [[5,21],[7,22]].forEach(p=>add('spot','eelspot',...p));
  [[10,22],[13,22]].forEach(p=>add('node','rootpatch',...p));
  [[11,24],[13,25]].forEach(p=>add('node','fernpatch',...p));
  [[9,24]].forEach(p=>add('node','sporepatch',...p));
  add('station','smelter',20,13);add('station','sawbench',22,13);add('station','cookpot',20,16);add('station','tinker',22,16);
  add('circle','circle',14,14);
  [[12,12],[17,12],[12,17],[17,17]].forEach(p=>add('pillar','pillar',...p));
  add('sign','rootway',13,2,{label:'The Rootway',d:'A tangle of living roots seals the path north. The Gruglin scrolls say it leads to the Deepwood.'});
  for(const[i,j]of[[18,12],[11,15],[16,17],[12,18],[18,16],[10,13]])if(freeT(i,j)&&!(T(i,j).obj)){add('sign','cart',i,j,{label:'Rummage Cart',d:''});break}
  for(const[i,j]of[[16,11],[12,11],[11,16],[16,16],[17,13],[11,14]])if(freeT(i,j)){add('sign','bounty',i,j,{label:'Bounty Board',d:'The spirits pin their requests here, scrawled on bark in faint glowing ink.'});break}
  add('sign','bogroad',4,23,{label:'Bogroad',d:'The road the soldiers marched your warren down. It sinks into fog, and the tracks of many small feet sink with it. (A future update will open new regions here.)'});
  const free=(i,j)=>{const t=T(i,j);return t&&t.k!=='void'&&!t.blk&&!t.obj&&t.k!=='dirt'&&t.k!=='rune'};
  for(const[i,j,label,d,rid]of BURROWS)if(free(i,j))add('sign','burrow',i,j,{label,d,rid});
  [[15,20],[8,13],[16,3],[13,18],[3,16]].forEach(([i,j])=>{if(free(i,j))add('node','junkpile',i,j)});
  [[12,19],[18,12],[9,11]].forEach(([i,j])=>{if(free(i,j))add('deco','fetish',i,j)});
  // decorative shrubs on the rim
  for(const t of tiles){if(t.k==='void'||t.blk||t.obj||t.k==='dirt'||t.k==='rune'||t.k==='cobble')continue;
    const dx=t.i+.5-14,dy=t.j+.5-14,r=Math.pow(dx**4+dy**4,.25);
    let edge=false;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const n=T(t.i+a,t.j+b);if(!n||n.k==='void')edge=true}
    if((edge&&t.n<.28)||(t.k==='forest'&&t.n<.12)||(t.k==='gloom'&&t.n<.06&&r>10))add('deco',t.k==='gloom'?'deadtree':(t.k==='forest'?'pine':'shrub'),t.i,t.j)}
  // keep key walkways clear
  for(const o of OBJ.slice())if(o.type==='deco'){let ok=false;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const n=T(o.i+a,o.j+b);if(n&&!n.blk)ok=true}if(!ok){}}
}
const SPAWNS={hub:[['mudslug',17,19],['mudslug',19,20],['mudslug',18,22],['thornback',21,19],['thornback',22,21],['thornback',20,23],['grubcrab',23,22],['grubcrab',22,24]],
  deep:[['bramblewolf',19,19],['bramblewolf',21,20],['bramblewolf',20,17],['rotstump',16,9],['rotstump',9,10],['rotstump',18,11],['oldgnarl',13,5]]};
let foes=[];
function spawnFoes(){foes=SPAWNS[REGION].map(([k,i,j],idx)=>({idx,kind:k,F:FOES[k],sx:i+.5,sy:j+.5,x:i+.5,y:j+.5,z:T(i,j)?.h??0,hp:FOES[k].hp,alive:true,resp:0,wt:rnd(1,4),tx:i+.5,ty:j+.5,eng:false,sw:0,flash:0,dir:1,seed:Math.random()*9,bump:0}))}

/* =================== PATHFINDING =================== */
function walk(i,j){const t=T(i,j);return t&&!t.blk}
function canStep(a,b){return Math.abs(a.h-b.h)<=1.01}
function astar(si,sj,goals){
  const gs=new Set(goals.map(([i,j])=>j*N+i));if(!gs.size)return null;
  const s=sj*N+si;if(gs.has(s))return[];
  const h=k=>{const i=k%N,j=(k/N)|0;let m=1e9;for(const[gi,gj]of goals)m=Math.min(m,Math.max(Math.abs(gi-i),Math.abs(gj-j)));return m};
  const g=new Map([[s,0]]),from=new Map(),open=[[h(s),s]],closed=new Set();
  while(open.length){let bi=0;for(let k=1;k<open.length;k++)if(open[k][0]<open[bi][0])bi=k;const[,c]=open.splice(bi,1)[0];
    if(closed.has(c))continue;closed.add(c);
    if(gs.has(c)){const p=[];let k=c;while(k!==s){p.push([k%N,(k/N)|0]);k=from.get(k)}return p.reverse()}
    const ci=c%N,cj=(c/N)|0,ct=T(ci,cj);
    for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){if(!di&&!dj)continue;const ni=ci+di,nj=cj+dj;if(!walk(ni,nj))continue;const nt=T(ni,nj);if(!canStep(ct,nt))continue;
      if(di&&dj&&(!walk(ci+di,cj)||!walk(ci,cj+dj)||!canStep(ct,T(ci+di,cj))||!canStep(ct,T(ci,cj+dj))))continue;
      const k=nj*N+ni,ng=g.get(c)+(di&&dj?1.414:1);if(ng<(g.get(k)??1e9)){g.set(k,ng);from.set(k,c);open.push([ng+h(k),k])}}
    if(closed.size>2000)break}
  return null}
const nbrs=(i,j)=>{const r=[];for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++)if((di||dj)&&walk(i+di,j+dj))r.push([i+di,j+dj]);return r};

/* =================== PLAYER & TASKS =================== */
const P={x:14.5,y:14.5,z:0,path:[],dir:1,moving:false,swing:0,trail:[],eatCd:0,lungeT:0,anim:0};
let task=null; // {type,obj,rec,foe,g,prog,arrived}
let comps=[]; // runtime companions {g,x,y,z,dir,seed,moving}
function curTile(){return[Math.floor(P.x),Math.floor(P.y)]}
// No walking (PLAN_hub.md H1): the player is put straight at the nearest reachable goal tile.
function goTo(goals){if(!goals||!goals.length)return false;const[ci,cj]=curTile();const p=astar(ci,cj,goals);const l=p&&p.length?p[p.length-1]:p?[ci,cj]:goals[0];P.x=l[0]+.5;P.y=l[1]+.5;P.path=[];P.trail=[];return true}
function stopTask(msg){if(task&&task.foe)task.foe.eng=false;task=null;if(msg)toast(msg);dirtyUI=true}
function setTask(t){if(task&&task.foe&&task.foe!==t.foe)task.foe.eng=false;task=t;t.prog=0;t.arrived=false;dirtyUI=true}
function startNode(o){const N_=NODES[o.kind];if(lv(N_.skill)<N_.lvl){toast(`${N_.n} needs ${SKILLS[N_.skill].n} ${N_.lvl}`);sfx('no');return}
  if(!goTo(nbrs(o.i,o.j))){toast("Can't reach that");return}setTask({type:'gather',obj:o})}
function startRecipe(o,r){if(lv(r.skill)<r.lvl){toast(`Needs ${SKILLS[r.skill].n} ${r.lvl}`);return}
  if(!hasInputs(r)){toast('Not enough materials');sfx('no');return}
  const goals=o.kind==='circle'?[[14,14]]:nbrs(o.i,o.j);if(!goTo(goals)){toast("Can't reach that");return}setTask({type:'refine',obj:o,rec:r})}
let LUCK=[],nextLucky=rnd(60,120);
function spawnLucky(){for(let k=0;k<20;k++){const x=P.x+rnd(-2.2,2.2),y=P.y+rnd(-2.2,2.2);if(walk(Math.floor(x),Math.floor(y))&&Math.hypot(x-P.x,y-P.y)>.9){LUCK.push({x,y,t:45,seed:Math.random()*9});tip('lucky');sfx('tip');return}}}
function collectLucky(l){bountyEvent('lucky');LUCK=LUCK.filter(q=>q!==l);const n=ri(1,3)*(S.up.magpie?2:1);give('shiny',n,l.x,l.y);S.surge=Math.min(100,(S.surge||0)+15);if(task&&task.type==='gather')give(NODES[task.obj.kind].item,3,l.x,l.y);floater('Lucky find!',l.x,l.y,'#ffe08a',(T(Math.floor(l.x),Math.floor(l.y))?.h||0)+2.4);burst(l.x,l.y,0,'#ffe08a',20);sfx('level')}
function startFight(f){if(!f.alive){toast(`${f.F.n} will be back soon`)}const[fi,fj]=[Math.floor(f.x),Math.floor(f.y)];goTo(nbrs(fi,fj));setTask({type:'fight',foe:f});f.eng=true}
function startSummon(g){const G=GRUBS[g];if(S.grubs.includes(g))return;if(lv('summon')<G.lvl){toast(`Needs Summongineering ${G.lvl}`);return}
  for(const[k,n]of Object.entries(G.cost))if(!has(k,n)){toast('Not enough materials');sfx('no');return}
  if(!goTo([[14,14]])){toast("Can't reach the circle");return}setTask({type:'summon',obj:OBJ.find(o=>o.kind==='circle'),g});closeSheet()}
const hasInputs=r=>Object.entries(r.in).every(([k,n])=>has(k,n));

/* ---- stats ---- */
function equipped(slot){let best=null;for(const[id,it]of Object.entries(ITEMS))if(it.gear&&it.gear.slot===slot&&has(id)&&(!best||it.gear.rank>ITEMS[best].gear.rank))best=id;return best}
function gearStat(k){let s=0;for(const sl in SLOTS){const e=equipped(sl);if(e)s+=ITEMS[e].gear[k]||0}return s}
const bondLv=g=>Math.min(10,1+Math.floor(Math.sqrt((S.bond[g]||0)/25)));
const pm=g=>1+(bondLv(g)-1)*.08;
const R_=k=>!!S.restored[k];
const emp=g=>bondLv(g)>=5;
const cdOf=g=>Math.round(GRUBS[g].act.cd*(1-(bondLv(g)-1)*.04));
const GATHER=new Set(['woodcut','mining','fishing','forage']),REFINE=new Set(['smelt','carpentry','cooking','tinker','summon']);
function addBond(g,n){if(!S.grubs.includes(g))return;const b=bondLv(g);S.bond[g]=(S.bond[g]||0)+n*(R_('tinkerwhistle')?1.5:1);const a=bondLv(g);
  if(a>b){if(gainLog)gainLog.bond[g]=a;if(!OFF){tip('bond');banner(`${GRUBS[g].n}: Bond ${a}`,a===5?'Empowered! '+EMP[g]:'Its passive grows stronger.');sfx('level')}}dirtyUI=true}
function partyBond(sk){for(const g of S.party){const t=GRUBS[g].sk;addBond(g,(t===sk||(t==='gather'&&GATHER.has(sk))||(t==='refine'&&REFINE.has(sk)))?2:1)}}
const healOf=k=>Math.round(ITEMS[k].heal*(R_('pondsnout')?1.5:1));
const maxHP=()=>20+(lv('vitality')-1)*3+gearStat('hp')+(R_('grubbin')?10:0);
const maxHit=()=>3+Math.floor(lv('strength')*.6)+gearStat('atk')+(inParty('brakka')?Math.round(3*pm('brakka')):0)+(S.style==='bash'?2:0);
const pDef=()=>lv('defense')+gearStat('def')+(R_('grubbin')?3:0)+(S.style==='guard'?3:0);
const combatLvl=()=>Math.floor((lv('attack')+lv('strength')+lv('defense')+lv('vitality'))/4*1.25);
function speedMult(skill,req){let m=1+Math.min(.5,(lv(skill)-req)*.015)+gearStat(skill);
  if(skill==='woodcut'&&inParty('chopsy'))m+=.2*pm('chopsy');if(skill==='fishing'&&inParty('gloop'))m+=.15*pm('gloop');
  if(skill==='woodcut'&&R_('mossfoot'))m+=.1;if(inParty('fernwhisk'))m+=.1*pm('fernwhisk');if(S.buff.wild>0)m*=2;return m}
function refineMult(sk){let m=1;if(inParty('sparkwick'))m+=.2*pm('sparkwick');if(sk==='carpentry'&&R_('mossfoot'))m+=.1;if(sk==='cooking'&&R_('pondsnout'))m+=.1;if(sk==='tinker'&&R_('tinkerwhistle'))m+=.1;if(S.buff.over>0)m*=3;return m}

/* ---- inventory & xp ---- */
let gainLog=null; // used by offline summary
function give(id,n=1,x,y,quiet){if(S.bounties&&S.bounties.length)bountyEvent('collect',{id,n});if(!OFF){if(Object.values(S.got).reduce((a,b)=>a+b,0)>=5)tip('bag');if(id==='shiny')tip('shiny');if(ITEMS[id].gear)tip('gear')}S.bag[id]=(S.bag[id]||0)+n;S.got[id]=(S.got[id]||0)+n;if(gainLog)gainLog.items[id]=(gainLog.items[id]||0)+n;
  if(!OFF){if(!quiet)floater(`+${n} ${ITEMS[id].i}`,x??P.x,y??P.y,'#f1ead2');if(!S.seen[id]){S.seen[id]=1;newBag=true}}dirtyUI=true}
function take(id,n=1){S.bag[id]-=n;if(S.bag[id]<=0)delete S.bag[id];dirtyUI=true}
function addXP(sk,amt){const b=lv(sk);S.xp[sk]=(S.xp[sk]||0)+amt;if(gainLog)gainLog.xp[sk]=(gainLog.xp[sk]||0)+amt;const a=lv(sk);
  if(a>b){if(gainLog)gainLog.lv[sk]=a;if(!OFF){tip('level');const un=unlocksAt(sk,a);banner(`${SKILLS[sk].n} ${a}!`,un.length?'Unlocked: '+un.join(', '):'');sfx('level');burst(P.x,P.y,P.z,'#f2c14e',26)}
    if(sk==='vitality')S.hp=Math.min(maxHP(),S.hp+3)}
  dirtyUI=true}
function unlocksAt(sk,l){const r=[];for(const[nk,n]of Object.entries(NODES))if(n.skill===sk&&n.lvl===l&&!nodeHidden(nk))r.push(n.n);
  for(const list of Object.values(RECIPES))for(const x of list)if(x.skill===sk&&x.lvl===l&&x.lvl>1&&!recHidden(x))r.push(ITEMS[Object.keys(x.out)[0]].n);
  if(sk==='summon'){for(const[g,G]of Object.entries(GRUBS))if(G.lvl===l)r.push(`call ${G.n}'s spirit`);if(l===12)r.push('a 3rd party slot')}
  if(sk==='combat')return r;return r}

/* ---- combat ---- */
function hitFoe(f,dmg,col='#fff'){if(!f.alive)return;f.hp-=dmg;f.flash=.15;if(!OFF){floater(dmg>0?String(dmg):'miss',f.x,f.y,dmg>0?col:'#9aa',f.z+1.6);sfx(dmg>0?'hit':'miss')}
  if(f.hp<=0)killFoe(f)}
function killFoe(f){f.alive=false;f.resp=f.F.resp||10;f.eng=false;S.kills++;const F=f.F;if(Math.random()<.15*(S.foeStars[f.kind]||0))give(F.drop[0],1,f.x,f.y);if(F.shiny&&Math.random()<F.shiny[0])give('shiny',ri(F.shiny[1],F.shiny[2]),f.x,f.y);partyBond('combat');
  if(F.boss){S.gnarl=(S.gnarl||0)+1;if(!OFF){banner('Old Gnarl falls!','The heart of the Deepwood is yours.');shake=.6}}
  give(F.drop[0],ri(F.drop[1],F.drop[2]),f.x,f.y);if(Math.random()<F.ember)give('ember',1,f.x,f.y);
  addXP((STYLES[S.style]||STYLES.stab)[2],F.xp);addXP('vitality',Math.round(F.xp/3));
  if(!OFF){burst(f.x,f.y,f.z,'#8a7a5a',16);sfx('kill')}}
function playerSwing(f){const acc=clamp(.75+(lv('attack')-f.F.def)*.02+(S.style==='stab'?.1:0),.25,.97);P.lungeT=.25;
  const d=Math.random()<acc?ri(1,maxHit()):0;hitFoe(f,d,'#ffe9a8');if(d>0&&f.F.spines&&Math.random()<.3){if(!OFF)floater('spines!',P.x,P.y,'#c9b07a',P.z+2.4);hurtPlayer(1)}}
function hurtPlayer(dmg){if(S.buff.shield>0&&dmg>0){const a=Math.min(S.buff.shield,dmg);S.buff.shield-=a;dmg-=a;if(!OFF)floater('blocked','#7fd3ff',P.x,P.y)}
  S.hp-=dmg;if(!OFF){floater(dmg>0?'-'+dmg:'miss',P.x,P.y,dmg>0?'#ff6a4d':'#9aa',P.z+1.8);if(dmg>0){sfx('hurt');hurtFlash=.25}}
  if(gainLog&&dmg>0)gainLog.taken+=dmg;
  if(S.hp<=0)faint();dirtyUI=true}
function faint(){tip('faint');S.hp=maxHP();if(task&&task.foe)task.foe.eng=false;task=null;if(REGION!=='hub')setRegion('hub');P.x=14.5;P.y=14.5;P.path=[];P.trail=[];comps.forEach(c=>{c.x=14.5;c.y=15;});
  if(gainLog)gainLog.faints++;if(!OFF){toast('You fainted! The Circle pulled you back to safety.');burst(14.5,14.5,0,'#b98cff',30)}dirtyUI=true}
function tryEat(){if(S.hp>=maxHP()*.45||P.eatCd>0)return;const foods=Object.keys(ITEMS).filter(k=>ITEMS[k].heal&&has(k)).sort((a,b)=>ITEMS[b].heal-ITEMS[a].heal);
  if(!foods.length){if(inFight()&&S.hp<maxHP()*.4)tip('food');return}const k=foods[0];take(k);S.hp=Math.min(maxHP(),S.hp+healOf(k));P.eatCd=1.5;if(gainLog)gainLog.ate[k]=(gainLog.ate[k]||0)+1;if(!OFF){floater(`+${healOf(k)} ${ITEMS[k].i}`,P.x,P.y,'#7fd45a',P.z+2.2);sfx('eat')}}
const inFight=()=>!!(task&&task.type==='fight'&&task.foe.alive&&task.arrived);

/* ---- actives ---- */
function bestNode(skill,noJunk,cap=99){let b=null;for(const[k,n]of Object.entries(NODES))if(n.skill===skill&&n.lvl<=Math.min(cap,lv(skill))&&!(noJunk&&n.item==='scrap')&&(!b||n.lvl>NODES[b].lvl))b=k;return NODES[b]}
function activeReady(g){if((S.cd[g]||0)>0)return false;if(g==='brakka'||g==='pip')return inFight();return true}
function useActive(g){if(!inParty(g)||(S.cd[g]||0)>0)return;const G=GRUBS[g];let ok=true;
  if(g==='chopsy'){const n=bestNode('woodcut'),c=emp(g)?8:5;give(n.item,c);addXP('woodcut',n.xp*c);burst(P.x,P.y,P.z,'#c79a5a',18)}
  else if(g==='clonk'){if(inFight()){hitFoe(task.foe,(12+maxHit())*(emp(g)?2:1),'#ffd27a');}else{const n=bestNode('mining'),c=emp(g)?7:4;give(n.item,c);addXP('mining',n.xp*c)}}
  else if(g==='gloop'){S.buff.shield=emp(g)?45:25;S.buff.shieldT=30;floater('Bubble Shield!',P.x,P.y,'#7fd3ff',P.z+2.4)}
  else if(g==='mendle'){const h=Math.ceil(maxHP()*(emp(g)?.75:.5));S.hp=Math.min(maxHP(),S.hp+h);floater('+'+h,P.x,P.y,'#7fd45a',P.z+2.2);burst(P.x,P.y,P.z,'#7fd45a',18)}
  else if(g==='brakka'){if(!inFight()){toast('Belly Slam needs a fight');ok=false}else{hitFoe(task.foe,maxHit()*(emp(g)?4:3),'#ff9a5a');shake=.3}}
  else if(g==='pip'){if(!inFight()){toast('Junk Barrage needs a fight');ok=false}else{const f=task.foe;const n=emp(g)?8:5;for(let k=0;k<n;k++){if(OFF)hitFoe(f,ri(3,6));else setTimeout(()=>{if(f.alive)hitFoe(f,ri(3,6),'#d9c2ff')},k*140)}}}
  else if(g==='fernwhisk'){S.buff.wild=emp(g)?35:20;floater('Wildcall!',P.x,P.y,'#9fe06a',P.z+2.4);burst(P.x,P.y,P.z,'#9fe06a',18)}
  else if(g==='sparkwick'){S.buff.over=emp(g)?35:20;floater('Overclock!',P.x,P.y,'#ffb24a',P.z+2.4)}
  if(ok){S.cd[g]=cdOf(g);S.seen.usedActive=1;sfx('active');const c=comps.find(c=>c.g===g);if(c)c.jump=.5;dirtyUI=true}}

/* =================== UPDATE =================== */
let OFF=false,shake=0,hurtFlash=0,newBag=false;
function update(dt){
  // timers
  for(const g in S.cd){S.cd[g]-=dt;if(S.cd[g]<=0)delete S.cd[g]}
  if(S.buff.shieldT>0){S.buff.shieldT-=dt;if(S.buff.shieldT<=0)S.buff.shield=0}
  if(S.buff.over>0)S.buff.over=Math.max(0,S.buff.over-dt);
  if(S.buff.wild>0)S.buff.wild=Math.max(0,S.buff.wild-dt);
  for(const k in S.insp){S.insp[k]-=dt;if(S.insp[k]<=0)delete S.insp[k]}
  if(task&&task.arrived&&!B){S.surge=Math.min(100,(S.surge||0)+dt/6);if(S.surge>=100)tip('surge')}
  if(!OFF){for(const l of LUCK)l.t-=dt;LUCK=LUCK.filter(l=>l.t>0);
    if(task&&task.arrived){S.tick.lucky=(S.tick.lucky||0)+dt;if(S.tick.lucky>=nextLucky){S.tick.lucky=0;nextLucky=S.luckyT>0?rnd(45,85):rnd(90,170);spawnLucky()}if(S.luckyT>0)S.luckyT=Math.max(0,S.luckyT-dt)}}
  P.eatCd=Math.max(0,P.eatCd-dt);P.lungeT=Math.max(0,P.lungeT-dt);
  const mh=maxHP();
  if(inParty('gloop')){S.tick.gloop=(S.tick.gloop||0)+dt*pm('gloop');if(S.tick.gloop>=45){S.tick.gloop-=45;give('mudfish',1)}}
  // spirit jobs: summoned spirits outside the party work around Hollowburrow
  {const jm=R_('neighbors')?1.25:1;for(const g of S.grubs){if(inParty(g)||!JOBS[g])continue;const J=JOBS[g],key='j_'+g;S.tick[key]=(S.tick[key]||0)+dt*pm(g)*jm;
    if(S.tick[key]>=J.t){S.tick[key]-=J.t;const r=J.run();if(r){give(r[0],r[1],J.at[0],J.at[1],REGION!=='hub');jobPop(g,r[0],r[1]);addBond(g,2)}}}}
  if(inParty('mendle')){S.tick.mendle=(S.tick.mendle||0)+dt*pm('mendle');if(S.tick.mendle>=3){S.tick.mendle-=3;S.hp=Math.min(mh,S.hp+1)}}
  if(!inFight()){S.tick.regen=(S.tick.regen||0)+dt;if(S.tick.regen>=4){S.tick.regen-=4;if(S.hp<mh){S.hp++;dirtyUI=true}}}
  if(S.hp>mh)S.hp=mh;
  tryEat();
  // movement
  P.moving=false;
  if(P.path.length){const[tx,ty]=P.path[0];const dx=tx-P.x,dy=ty-P.y,d=Math.hypot(dx,dy),sp=3.4*dt;
    if(d<=sp){P.x=tx;P.y=ty;P.path.shift()}else{P.x+=dx/d*sp;P.y+=dy/d*sp}P.moving=true;
    const sx=dx-dy;if(Math.abs(sx)>.05)P.dir=sx>0?1:-1;
    const last=P.trail[P.trail.length-1];if(!last||Math.hypot(last[0]-P.x,last[1]-P.y)>.3){P.trail.push([P.x,P.y]);if(P.trail.length>40)P.trail.shift()}}
  const th=T(Math.floor(P.x),Math.floor(P.y));P.z+=((th?th.h:0)-P.z)*Math.min(1,dt*10);
  // task
  if(task){
    if(!task.arrived&&!P.path.length){task.arrived=true;if(task.type==='gather')tip('gather');if(task.type==='fight')tip(task.foe.F.boss?'boss':'fight');const o=task.obj||task.foe;if(o){const sx=(o.x-o.y)-(P.x-P.y);if(Math.abs(sx)>.05)P.dir=sx>0?1:-1}}
    if(task.type==='gather'&&task.arrived){const N_=NODES[task.obj.kind];task.prog+=dt*speedMult(N_.skill,N_.lvl)*(1+.1*(S.mastery[task.obj.kind]||0))*((S.insp[N_.skill]||0)>0?1.5:1);
      if(task.prog>=N_.t){task.prog-=N_.t;let n=1;if(N_.skill==='mining'&&inParty('clonk')&&Math.random()<.15*pm('clonk'))n=2;give(N_.item,n,task.obj.x,task.obj.y);if(N_.shiny&&Math.random()<N_.shiny)give('shiny',1,task.obj.x,task.obj.y);addXP(N_.skill,Math.round(N_.xp*(inParty('fernwhisk')?1.1:1)));partyBond(N_.skill);task.obj.shake=.3;if(!OFF){sfx(N_.skill);chips(task.obj,N_.skill)}}}
    else if(task.type==='refine'&&task.arrived){const r=task.rec;if(!hasInputs(r)){stopTask(OFF?null:`Out of materials for ${ITEMS[Object.keys(r.out)[0]].n}`)}
      else{task.prog+=dt*refineMult(r.skill)*(1+.1*(S.mastery['r_'+r.id]||0))*((S.insp[r.skill]||0)>0?1.5:1);if(task.prog>=r.t){task.prog-=r.t;const keep=inParty('sparkwick')&&Math.random()<.1*pm('sparkwick');partyBond(r.skill);if(!keep)for(const[k,n]of Object.entries(r.in))take(k,n);else if(!OFF)floater('Saved materials!',P.x,P.y,'#ffb24a',P.z+2.6);
        for(const[k,n]of Object.entries(r.out))give(k,n,task.obj.x,task.obj.y);addXP(r.skill,r.xp);if(!OFF){sfx(r.skill);burst(task.obj.x,task.obj.y,(T(task.obj.i,task.obj.j)?.h||0)+.6,r.skill==='summon'?'#b98cff':'#ffb24a',8)}}}}
    else if(task.type==='restore'&&task.arrived){task.prog+=dt;if(!OFF&&Math.random()<.3)burst(task.obj.x,task.obj.y,.8,'#c79a5a',2);if(task.prog>=5){finishRestore(task.obj);task=null}}
    else if(task.type==='summon'&&task.arrived){task.prog+=dt;if(!OFF&&Math.random()<.5)burst(14.5,14.5,0,'#b98cff',2);if(task.prog>=2.5){finishSummon(task.g);task=null}}
    else if(task.type==='fight'){const f=task.foe;
      if(!f.alive){task.arrived=true}
      else{const d=Math.hypot(f.x-P.x,f.y-P.y);
        if(d>1.75&&!P.path.length){task.arrived=false;goTo(nbrs(Math.floor(f.x),Math.floor(f.y)))}
        if(d<=1.75&&!P.path.length){task.arrived=true;f.eng=true;const sx=(f.x-f.y)-(P.x-P.y);if(Math.abs(sx)>.05)P.dir=sx>0?1:-1;
          P.swing+=dt;const spd=2.1;task.prog=P.swing/spd;if(P.swing>=spd){P.swing=0;playerSwing(f)}
          if(inParty('pip')&&f.alive){S.tick.pip=(S.tick.pip||0)+dt;if(S.tick.pip>=3){S.tick.pip=0;hitFoe(f,ri(2,5)+Math.floor((bondLv('pip')-1)/2),'#d9c2ff');const c=comps.find(c=>c.g==='pip');if(c)c.jump=.3}}
          if(inParty('brakka')&&f.alive){S.tick.brakka=(S.tick.brakka||0)+dt;if(S.tick.brakka>=2.5){S.tick.brakka=0;hitFoe(f,ri(1,4)+Math.floor((bondLv('brakka')-1)/2),'#ff9a5a');const c=comps.find(c=>c.g==='brakka');if(c)c.jump=.3}}}}}
  }
  // foes
  for(const f of foes){f.flash=Math.max(0,f.flash-dt);
    if(!f.alive){f.resp-=dt;if(f.resp<=0){f.alive=true;f.hp=f.F.hp;f.x=f.sx;f.y=f.sy;f.sw=0;if(!OFF)burst(f.x,f.y,f.z,'#6a5a35',10)}continue}
    const engaged=task&&task.type==='fight'&&task.foe===f;f.eng=!!engaged;
    if(engaged){const d=Math.hypot(f.x-P.x,f.y-P.y);if(d<=1.9&&task.arrived){f.sw+=dt;const sx=(P.x-P.y)-(f.x-f.y);f.dir=sx>0?1:-1;
        if(f.sw>=f.F.spd){f.sw=0;f.bump=.25;f.cnt=(f.cnt||0)+1;
          if(f.F.boss&&f.cnt%4===0){hurtPlayer(Math.round(f.F.atk*1.6));shake=.45;if(!OFF)floater('ROOT SLAM',f.x,f.y,'#ff9a5a',f.z+4)}
          else{const acc=clamp(.7-(pDef()-f.F.lvl*1.5)*.02,.15,.9);hurtPlayer(Math.random()<acc?ri(1,f.F.atk):0);if(f.F.boss&&f.cnt%4===3&&!OFF)floater('Old Gnarl gathers its roots…',f.x,f.y,'#c9ff9a',f.z+4.2)}}}}
    else{f.sw=0;f.cnt=0;if(f.hp<f.F.hp)f.hp=Math.min(f.F.hp,f.hp+dt*(f.F.boss?20:2));
      f.wt-=dt;if(f.wt<=0&&!f.F.boss){f.wt=rnd(2,5);const a=Math.random()*6.28,r=Math.random()*1.4;const nx=f.sx+Math.cos(a)*r,ny=f.sy+Math.sin(a)*r;if(walk(Math.floor(nx),Math.floor(ny)))[f.tx,f.ty]=[nx,ny]}
      const dx=f.tx-f.x,dy=f.ty-f.y,d=Math.hypot(dx,dy);if(d>.05){const sp=Math.min(d,.6*dt);f.x+=dx/d*sp;f.y+=dy/d*sp;if(Math.abs(dx-dy)>.02)f.dir=dx-dy>0?1:-1}}
    const t=T(Math.floor(f.x),Math.floor(f.y));f.z=t?t.h:0;f.bump=Math.max(0,f.bump-dt)}
}
function startRestore(o){const B=RESTORE[o.rid];if(!B||R_(o.rid))return;if(lv(B.req[0])<B.req[1]){toast(`Needs ${SKILLS[B.req[0]].n} ${B.req[1]}`);return}
  for(const[k,n]of Object.entries(B.cost))if(!has(k,n)){toast('Not enough materials');sfx('no');return}
  if(!goTo(nbrs(o.i,o.j))){toast("Can't reach that");return}setTask({type:'restore',obj:o});closeSheet()}
function finishRestore(o){const B=RESTORE[o.rid];for(const[k,n]of Object.entries(B.cost))if(!has(k,n)){if(!OFF)toast('Not enough materials');return}
  for(const[k,n]of Object.entries(B.cost))take(k,n);S.restored[o.rid]=1;for(const[k,v]of Object.entries(B.xp))addXP(k,v);
  if(!OFF){banner(`Restored: ${B.n}`,B.d);burst(o.x,o.y,.6,'#f2c14e',40);sfx('summon');shake=.3}dirtyUI=true;save()}
function clearRootway(){if(S.rootway)return;if(lv('woodcut')<10){toast('Needs Woodcutting 10');return}if(!has('mosslog',10)||!has('thornsigil',2)){toast('Not enough materials');sfx('no');return}
  take('mosslog',10);take('thornsigil',2);S.rootway=true;addXP('woodcut',200);const o=OBJ.find(o=>o.kind==='rootway');if(o)burst(o.x,o.y,0,'#b98cff',40);
  banner('The Rootway opens','The roots pull back from the burned sigils. The Deepwood is on your Map now.');sfx('summon');shake=.4;tip('deep');dirtyUI=true;save()}
function travel(reg,quiet){if(task&&task.foe)task.foe.eng=false;task=null;P.path=[];parts=[];floats=[];REGION=reg;S.region=reg;buildWorld();buildGround();
  const e=reg==='hub'?(S.rootway&&!quiet?[13.5,3.5]:[14.5,14.5]):[14.5,23.5];P.x=e[0];P.y=e[1];P.z=T(Math.floor(P.x),Math.floor(P.y))?.h||0;P.trail=[];
  comps.forEach((c,k)=>{c.x=P.x+(k%2?.6:-.6);c.y=P.y+.6;c.z=P.z});const[px,py]=iso(P.x,P.y,0);cam.x=px;cam.y=py-12;closeSheet();
  if(reg==='deep'){S.seen.deep=1;tip('deep')}if(!quiet&&!OFF){banner(REGIONS[reg].n,REGIONS[reg].sub);sfx('summon')}dirtyUI=true;if(!OFF)save()}
function finishSummon(g){const G=GRUBS[g];for(const[k,n]of Object.entries(G.cost))if(!has(k,n)){toast('Not enough materials');return}
  for(const[k,n]of Object.entries(G.cost))take(k,n);S.grubs.push(g);if(S.party.length<partySlots())S.party.push(g);syncComps();tip(S.grubs.length===1?'spirit':inParty(g)?'bond':'jobs');
  addXP('summon',G.xp);if(gainLog)gainLog.summons.push(g);
  if(!OFF){burst(14.5,14.5,0,'#b98cff',60);burst(14.5,14.5,0,'#f2c14e',30);sfx('summon');shake=.4;
    showModal(`<img class="hero" src="${portrait(g,280)}" alt=""><h1><small>A spirit answers!</small>${G.n}</h1><div class="muted">${G.title}</div><p class="small" style="font-style:italic">${G.lore}</p>
      <p><span class="tag p">PASSIVE</span>${G.passive}</p><p><span class="tag a">ACTIVE</span><b>${G.act.n}</b>: ${G.act.d} <span class="muted">(${G.act.cd}s cooldown)</span></p>
      <p class="small muted">${inParty(g)?`${G.n} has joined your party. Tap its button at the bottom left to use ${G.act.n}.`:`Your party is full. Swap spirits in the Gruglins menu.`}</p>
      <button class="btn" data-act="closeModal">Welcome back, ${G.n}!</button>`)}
  dirtyUI=true;save()}
