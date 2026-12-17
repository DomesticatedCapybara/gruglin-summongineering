// Gruglin Summongineering: Saving, loading, export/import and offline catch-up.
// Classic script; all js/ files share one top-level scope (notes/code.md).
'use strict';
/* =================== SAVE / OFFLINE =================== */
let skipSave=false;
function serialTask(){if(!task)return null;if(task.type==='gather')return{type:'gather',id:task.obj.id};if(task.type==='refine')return{type:'refine',id:task.obj.id,r:task.rec.id};if(task.type==='fight')return{type:'fight',id:task.foe.idx};if(task.type==='summon')return{type:'summon',g:task.g};if(task.type==='restore')return{type:'restore',id:task.obj.id};return null}
function save(){if(skipSave)return;S.pos={x:P.x,y:P.y};S.task=serialTask();S.t=Date.now();store.set(SAVEKEY,JSON.stringify(S))}
// Loading: parse the stored JSON (null if missing or not a save), then migrate() it to a full current state.
function loadSave(raw){if(!raw)return null;let d=null;try{d=JSON.parse(raw)}catch(e){return null}return d&&typeof d==='object'&&d.xp?d:null}
function migrate(d){const v=d.v||1;const s=Object.assign(fresh(),d);
  // every load: new fields get defaults (nested settings and buffs too)
  s.set=Object.assign(fresh().set,d.set||{});s.buff=Object.assign(fresh().buff,d.buff||{});s.delves=Object.assign(fresh().delves,d.delves||{});
  for(const k of['beaten','foeStars','mastery','insp','bond','restored','seen','tick','cd','built'])s[k]=s[k]||{};
  // v1 -> v2 (v1.0 to v1.3 saves): beaten foes from the items they dropped, Strength xp from Attack
  if(v<2){if(!d.beaten){const m={goo:'mudslug',thorn:'thornback',chitin:'grubcrab',pelt:'bramblewolf',heartwood:'rotstump',gnarlheart:'oldgnarl'};for(const[i,k]of Object.entries(m))if((s.got||{})[i])s.beaten[k]=1}
    if(d.xp.strength===undefined)s.xp.strength=d.xp.attack||0}
  // v2 -> v3 (island saves, v1.5 and older): the village hub replaces walking (PLAN_hub.md H1). Position and island
  // fields stay but are unused; a player who had begun gets a one-time note about the hub; a Deepwood visit counts as found.
  if(v<3){s.pos=null;if(d.intro)s.hubNews=1;if(d.region==='deep'&&d.rootway)s.seen.deep=1}
  // v3 -> v4 (v1.6 and v1.7 saves): the village rebuilds as you progress (PLAN_hub.md H3). What your progress has
  // already earned stands rebuilt at once, quietly: no repair moments for old progress.
  if(v<4)s.built=builtNow(s);
  // v4 -> v5 (v1.9.1 and older): a delve run in progress (S.delve: its seed, floor, turn, positions and HP, saved every
  // turn) and delve stats. None existed before; a save that already meets the unlock gets the reveal once (no 'door' in built).
  if(v<5){s.delve=null;s.delves=Object.assign(fresh().delves,d.delves||{})}
  // v5 -> v6 (v1.10): a delve run also saves which floor things were used or spotted, its boons, the spirit powers used on
  // the floor and its lantern size (D4). The map and its things are rebuilt from the seed, so an old run just gains them.
  if(v<6&&s.delve)s.delve=Object.assign({used:[],spot:[],pow:[],ford:0,boons:[],roots:0,lmax:DLAMP},s.delve);
  // v6 -> v7 (v1.12, D5): a delve run saves whether it is the first-delve tutorial (with its coach notes) and whether the
  // boss has been met. A waiting run was never a tutorial, and one already on the boss floor has met the boss.
  if(v<7&&s.delve)s.delve=Object.assign({tut:0,tips:[],coach:null,coachT:0,bossSeen:s.delve.floor>DFLOORS?1:0},s.delve);
  // v7 -> v8 (C1, PLAN_character.md): your Gruglin's name and look (S.me). null means not chosen yet, which draws today's
  // look (Moss skin). A save that had begun is asked once (meAsk) by the "Who are you?" card (C2), with Keep as is.
  if(v<8){s.me=null;s.meAsk=d.intro?1:0}
  // v8 -> v9 (v1.23, PLAN_guide.md): the guide (S.guide). A save that had begun skips it (choice F1): every skill counts
  // as introduced; it still gets the resolver's Go buttons. A save that never began starts the guide.
  if(v<9)s.guide={step:'w1',intro:{},done:d.intro?1:0};
  s.guide=Object.assign(fresh().guide,s.guide||{});s.guide.intro=s.guide.intro||{};
  // every load: no Deepwood without the rootway, every skill has xp
  if(s.region==='deep'&&!s.rootway)s.region='hub';for(const k of Object.keys(SKILLS))s.xp[k]=s.xp[k]||0;
  s.v=SAVE_V;return s}
function exportSave(){S.pos={x:P.x,y:P.y};S.task=serialTask();S.t=Date.now();return btoa(unescape(encodeURIComponent(JSON.stringify(S))))}
function restoreTask(st){if(!st)return;const o=OBJ[st.id];
  if(st.type==='gather'&&o){task={type:'gather',obj:o,prog:0,arrived:false}}
  else if(st.type==='refine'&&o){const r=(RECIPES[o.kind]||[]).find(r=>r.id===st.r);if(r)task={type:'refine',obj:o,rec:r,prog:0,arrived:false}}
  else if(st.type==='restore'&&o&&o.rid){task={type:'restore',obj:o,prog:0,arrived:false}}
  else if(st.type==='fight'&&foes[st.id]){task={type:'fight',foe:foes[st.id],prog:0,arrived:false}}
  if(task){const t=task;if(t.type==='fight')goTo(nbrs(Math.floor(t.foe.x),Math.floor(t.foe.y)));else if(t.obj.kind==='circle')goTo([[14,14]]);else goTo(nbrs(t.obj.i,t.obj.j))}}
function catchUp(sec,show){sec=Math.min(sec,((R_('neighbors')?12:8)+(S.up&&S.up.lantern?4:0))*3600);if(sec<20)return;
  const hadTask=!!task;gainLog={items:{},xp:{},lv:{},ate:{},summons:[],taken:0,faints:0,bond:{}};OFF=true;
  const step=.5;let n=Math.floor(sec/step);
  const awayLucky=hadTask?Math.min(3,Math.floor(sec/(S.luckyT>0?120:240))):0;
  const jobs=S.grubs.some(g=>!inParty(g));for(let k=0;k<n;k++){update(step);if(!task&&k>4&&!jobs)break}
  // remaining idle time still ticks passives cheaply
  OFF=false;const L=gainLog;gainLog=null;
  for(let k=0;k<awayLucky;k++)spawnLucky();if(awayLucky)for(const l of LUCK)l.t=120;
  const items=Object.entries(L.items),xps=Object.entries(L.xp).filter(([,v])=>v>0);
  if(!show||(!items.length&&!xps.length))return;
  const fmt=s=>{const h=Math.floor(s/3600),m=Math.floor(s%3600/60);return h?`${h}h ${m}m`:`${m}m`};
  const nx=currentGoal();tip('away');showModal(`<img class="hero" src="${portrait('player',280)}" alt="" style="width:100px;height:100px"><h1><small>While you were away${meName()?', '+esc(meName())+'…':''}</small>${fmt(sec)}</h1>
    ${hadTask&&!task?'<p class="small muted">Your task stopped partway (out of materials or you fainted).</p>':''}${awayLucky?`<p class="small" style="color:var(--gold)">${awayLucky} Lucky Find${awayLucky>1?'s are':' is'} waiting near you. Tap ${awayLucky>1?'them':'it'} before ${awayLucky>1?'they fade':'it fades'}!</p>`:''}
    <div class="gains">${items.map(([k,v])=>`<div>${itemChip(k,1)} +${v} ${ITEMS[k].n}</div>`).join('')}${xps.map(([k,v])=>`<div>${icoHTML(k,22)} +${Math.round(v)} ${SKILLS[k].n} xp${L.lv[k]?` <b style="color:var(--gold)">→ ${L.lv[k]}</b>`:''}</div>`).join('')}</div>
    ${Object.keys(L.bond).length?`<p class="small">${Object.entries(L.bond).map(([g,b])=>`${GRUBS[g].n} reached Bond ${b}`).join(', ')}.</p>`:''}${Object.keys(L.ate).length?`<p class="small muted">Ate ${Object.entries(L.ate).map(([k,v])=>`${v} ${ITEMS[k].n}`).join(', ')}.</p>`:''}${L.faints?`<p class="small muted">Fainted ${L.faints} time${L.faints>1?'s':''}.</p>`:''}
    ${nx&&nx.go?`<p class="small next">Next: <b>${esc(nx.t)}</b></p><div class="row"><button class="btn" data-act="awayGo">Collect and go ›</button> <button class="btn alt" data-act="closeModal">Collect</button></div>`:'<button class="btn" data-act="closeModal">Collect</button>'}`)}
let hiddenAt=0;
document.addEventListener('visibilitychange',()=>{if(document.hidden){hiddenAt=Date.now();save()}else if(hiddenAt){const s=(Date.now()-hiddenAt)/1000;hiddenAt=0;lastT=performance.now();catchUp(s,true)}});
addEventListener('pagehide',save);
