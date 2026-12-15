// Gruglin Summongineering: Input on the island, and the HTML UI: sheets, shop, bounties, goals, tips and the HUD.
// Classic script; all js/ files share one top-level scope (notes/code.md).
'use strict';
/* =================== INPUT =================== */
const ptrs=new Map();let pinch=null,downInfo=null;
cv.addEventListener('pointerdown',e=>{unlockAudio();cv.setPointerCapture?.(e.pointerId);ptrs.set(e.pointerId,[e.clientX,e.clientY]);
  if(ptrs.size===2){const[a,b]=[...ptrs.values()];pinch={d:Math.hypot(a[0]-b[0],a[1]-b[1]),z:userZ};downInfo=null}else downInfo={x:e.clientX,y:e.clientY,t:performance.now()}});
cv.addEventListener('pointermove',e=>{if(!ptrs.has(e.pointerId))return;ptrs.set(e.pointerId,[e.clientX,e.clientY]);
  if(pinch&&ptrs.size===2){const[a,b]=[...ptrs.values()];userZ=clamp(pinch.z*Math.hypot(a[0]-b[0],a[1]-b[1])/pinch.d,.6,1.9);resize()}});
const endPtr=e=>{ptrs.delete(e.pointerId);if(ptrs.size<2)pinch=null;
  if(downInfo&&e.type==='pointerup'&&Math.hypot(e.clientX-downInfo.x,e.clientY-downInfo.y)<14&&performance.now()-downInfo.t<600){const r=cv.getBoundingClientRect();tap(e.clientX-r.left,e.clientY-r.top)}downInfo=null};
cv.addEventListener('pointerup',endPtr);cv.addEventListener('pointercancel',endPtr);
cv.addEventListener('wheel',e=>{e.preventDefault();userZ=clamp(userZ*(e.deltaY>0?.9:1.1),.6,1.9);resize()},{passive:false});
function toWorld(sx,sy){const ox=W/2-cam.x*Z,oy=H/2-cam.y*Z;return[(sx-ox)/Z,(sy-oy)/Z]}
function tap(sx,sy){if(!$('#sheet').hidden){closeSheet();return}
  {const[wx,wy]=toWorld(sx,sy);for(const l of LUCK){const[lx,ly]=iso(l.x,l.y,(T(Math.floor(l.x),Math.floor(l.y))?.h||0));if(Math.hypot(wx-lx,wy-(ly-18))<30){collectLucky(l);return}}}
  const[wx,wy]=toWorld(sx,sy);let best=null,bd=1e9;
  const test=(e,x,y,z,r,lift)=>{const[px,py]=iso(x,y,z);const d=Math.hypot(wx-px,wy-(py-lift));if(d<r&&d<bd){bd=d;best=e}};
  for(const f of foes)if(f.alive)test(f,f.x,f.y,f.z,f.F.boss?44:26,f.F.boss?40:12);
  for(const o of OBJ){if(o.type==='deco'||o.type==='pillar')continue;const z=o.type==='spot'?-.35:(T(o.i,o.j)?.h||0);
    if(o.type==='circle')test(o,o.x,o.y,0,30,0);else test(o,o.x,o.y,z,o.type==='spot'?24:28,o.type==='spot'?0:(o.kind.endsWith('tree')||o.kind==='mossoak'||o.kind==='glowcap'||o.kind==='elderroot'?26:14))}
  if(best){interact(best);return}
  // tile pick
  for(const h of[2,1,0,-.35,-1]){const a=wx/(TW/2),b=(wy+h*HZ)/(TH/2);const i=Math.floor((a+b)/2),j=Math.floor((b-a)/2);const t=T(i,j);if(t&&t.k!=='void'&&Math.abs(t.h-h)<.01){
      if(task)stopTask();if(t.blk){goTo(nbrs(i,j))}else if(!goTo([[i,j]]))toast("Can't walk there");return}}}
function interact(e){sfx('tap');
  if(e.F){openSheet('foe',e);return}
  if(e.type==='node'||e.type==='spot'){if(task&&task.obj===e)return;startNode(e);return}
  if(e.type==='station'||e.type==='circle'){openSheet('station',e);return}
  if(e.type==='sign'){if(e.kind==='burrow')S.seen.burrow=1;openSheet('sign',e)}}

/* =================== UI =================== */
let stylesKey='',dirtyUI=true,sheetMode=null,sheetArg=null,actKey='',bagSel=null;
function toast(m){const d=document.createElement('div');d.className='toast';d.textContent=m;$('#toasts').appendChild(d);setTimeout(()=>d.remove(),2600);while($('#toasts').children.length>3)$('#toasts').firstChild.remove()}
let bannerT=null;function banner(a,b){const el=$('#banner');el.querySelector('b').textContent=a;el.querySelector('span').textContent=b;el.classList.add('on');clearTimeout(bannerT);bannerT=setTimeout(()=>el.classList.remove('on'),2600)}
function showModal(html){$('#mBox').innerHTML=html;$('#modal').hidden=false}
function closeModal(){$('#modal').hidden=true}
const portraits={};
function portrait(g,size=96){const key=g+size;if(portraits[key])return portraits[key];const c=document.createElement('canvas');c.width=c.height=size;const x=c.getContext('2d');const s=size/52;
  const look=g==='player'?{skin:'#7fbf4d',body:robeCol(),player:1}:GRUBS[g].look;x.translate(size/2,size*.86);const sp=g!=='player';if(sp){spiritAura(x,0,-30*s,30*s);x.globalAlpha=.88}drawGruglin(x,0,sp?-4*s:0,s*(look.big?.8:1),{...look,spirit:sp,dir:1,moving:false,seed:1},0);return portraits[key]=c.toDataURL()}
const itemChip=(id,sm)=>`<span class="it${sm?' sm':''}" style="--c:${ITEMS[id].c}">${ITEMS[id].i}</span>`;
const reqHTML=(cost)=>Object.entries(cost).map(([k,n])=>`<span class="${has(k,n)?'ok':'no'}">${itemChip(k,1)} ${S.bag[k]||0}/${n} ${ITEMS[k].n}</span>`).join('');
function openSheet(mode,arg){sheetMode=mode;sheetArg=arg;if(mode==='bag')newBag=false;if(mode==='gruglins'){S.seen.openedGrubs=1;if(S.grubs.some(g=>!inParty(g)))tip('jobs')}if(mode==='station')tip(arg.kind==='circle'?'circle':'station');if(mode==='sign'&&arg.kind==='burrow'&&arg.rid&&!R_(arg.rid))tip('restore');$('#sheet').hidden=false;renderSheet(true)}
function closeSheet(){$('#sheet').hidden=true;sheetMode=null}
function renderSheet(resetScroll){if(!sheetMode)return;const body=$('#shBody');const st=body.scrollTop;let title='',h='';
  if(sheetMode==='station'){const o=sheetArg,ST=STATIONS[o.kind];title=ST.n;h+=`<p class="muted small" style="margin:0 2px 8px">${ST.d}</p>`;
    if(o.kind==='circle'){h+=`<div class="sec">Call a Gruglin spirit</div>`;
      for(const g of GRUB_ORDER){const G=GRUBS[g];const own=S.grubs.includes(g);if(own)continue;const lok=lv('summon')>=G.lvl;const can=lok&&Object.entries(G.cost).every(([k,n])=>has(k,n));
        h+=`<div class="card"><div class="gcard"><img src="${lok?portrait(g):portraitSil()}" alt=""><div style="flex:1;min-width:0"><div class="t">${lok?G.n:'???'} <small>${lok?G.title:''}</small></div>
        ${lok?`<p><span class="tag p">PASSIVE</span>${G.passive}</p><p><span class="tag a">ACTIVE</span><b>${G.act.n}</b>: ${G.act.d}</p>`:`<p class="muted">Reach Summongineering ${G.lvl} to learn this summoning.</p>`}
        ${lok?`<div class="req">${reqHTML(G.cost)}</div><div style="margin-top:8px"><button class="btn vio" data-act="summon" data-a="${g}" ${can?'':'disabled'}>Call ${G.n}</button></div>`:''}</div></div></div>`;break}
      if(S.grubs.length===GRUB_ORDER.length)h+=`<p class="muted small">Every spirit that lingers in Hollowburrow has answered. More may linger beyond the Rootway and the Bogroad.</p>`;
      h+=`<div class="sec">Bind charms (Summongineering)</div>`}
    for(const r of RECIPES[o.kind]){const out=Object.keys(r.out)[0],lok=lv(r.skill)>=r.lvl,ok=hasInputs(r),cur=task&&task.rec===r;
      h+=`<div class="card"><div class="rec">${itemChip(out)}<div class="body"><div class="t">${ITEMS[out].n}${r.out[out]>1?' ×'+r.out[out]:''}</div>
      <div class="d">${SKILLS[r.skill].i} Lv ${r.lvl} · ${r.t}s · ${r.xp} xp${ITEMS[out].heal?` · heals ${ITEMS[out].heal}`:''}${ITEMS[out].gear?' · '+gearText(ITEMS[out].gear):''}</div>
      <div class="req">${reqHTML(r.in)}</div></div>
      <div style="display:flex;flex-direction:column;gap:4px">${lok?`<button class="btn" data-act="craft" data-a="${r.id}" ${ok?'':'disabled'}>${cur?'Working':'Make'}</button>${o.kind!=='circle'&&!ITEMS[out].gear?`<button class="btn alt" data-act="craftB" data-a="${o.kind}:${r.id}">🎲 Board</button>`:''}`:`<button class="btn" disabled>Lv ${r.lvl}</button>`}</div></div></div>`}}
  else if(sheetMode==='sign'&&sheetArg.kind==='cart'){title='Rummage Cart';S.seen.shop=1;tip('shop');h+=shopHTML();sheetMode='shop'}
  else if(sheetMode==='sign'){const o=sheetArg;title=o.rid&&R_(o.rid)?RESTORE[o.rid].n:o.label;h=signHTML(o)}
  else if(sheetMode==='foe'){const f=sheetArg,F=f.F;title=`${F.n} · level ${F.lvl}`;const st=S.foeStars[f.kind]||0,bt=!!S.beaten[f.kind];
    h+=`<div class="card"><div class="prow"><img src="${foePortrait(f.kind)}" alt=""><div class="body"><div class="st3">${starStr(st)}</div><div class="small muted">Drops ${ITEMS[F.drop[0]].n}.</div>${TRICKS[f.kind]?`<div class="small" style="margin-top:4px">🌀 ${TRICKS[f.kind]}</div>`:''}</div></div></div>
    <button class="btn" data-act="battle" data-a="${f.kind}">⚔️ Battle (match-3)</button>
    <p class="small muted">Battles reward more loot and xp than auto-hunting. Your stars here also raise auto-hunt drops by ${st*15}%.</p>
    ${bt?`<button class="btn alt" data-act="autohunt">🔁 Auto-hunt ${F.n}s</button><p class="small muted">Your Summongineer fights on their own, even while you're away.</p>`:`<p class="small" style="color:var(--gold)">Win one battle against a ${F.n} to unlock auto-hunting.</p>`}`}
  else if(sheetMode==='play'){title='Play a board';S.seen.bounty=1;tip('bounty');h+=`<div class="sec">Bounties</div>${bountyHTML()}`;h+=`<p class="small muted" style="margin:10px 2px 8px">Boards don't interrupt what your Summongineer is doing. Spirit Surge: <b style="color:var(--violet)">${Math.round(S.surge||0)}%</b> (your next board starts with spirits ${Math.round((S.surge||0)*.6)}% charged).</p><div class="sec">Battles</div>`;
    const kinds=['mudslug','thornback','grubcrab'].concat(S.seen.deep?['bramblewolf','rotstump','oldgnarl']:[]);
    for(const k of kinds){const F=FOES[k];h+=`<div class="card"><div class="prow"><img src="${foePortrait(k)}" alt=""><div class="body"><div class="t" style="font-weight:800">${F.n} <span class="muted small">lv ${F.lvl}</span></div><div class="st3 small">${starStr(S.foeStars[k]||0)}${S.beaten[k]?' · auto-hunt unlocked':''}</div></div><button class="btn" data-act="battle" data-a="${k}">Battle</button></div></div>`}
    if(!S.seen.deep)h+=`<p class="small muted">More foes wait in the Deepwood.</p>`;
    h+=`<div class="sec">Focus boards</div><p class="small muted" style="margin:0 2px 6px">Match this spot's tiles for a big haul. Stars give lasting Mastery: idle gathering there gets 10% faster per star.</p>`;
    h+=`<div class="sec">Workshop boards</div><p class="small muted" style="margin:0 2px 6px">No materials needed. Stars raise that recipe's Mastery: idle crafting gets 10% faster per star.</p>`;
    for(const[st,list]of Object.entries(RECIPES)){if(st==='circle')continue;for(const r of list){const o=Object.keys(r.out)[0];if(ITEMS[o].gear||lv(r.skill)<r.lvl)continue;h+=`<div class="card"><div class="prow">${itemChip(o)}<div class="body"><div style="font-weight:800">${ITEMS[o].n}</div><div class="st3 small">${starStr(S.mastery['r_'+r.id]||0)} <span class="muted">${SKILLS[r.skill].n} · ${THEME[r.skill].mech}</span></div></div><button class="btn alt" data-act="craftB" data-a="${st}:${r.id}">Play</button></div></div>`}}
    const deepOnly=new Set(['elderroot','moonrock','troutspot','wisppatch']);
    for(const[k,N_]of Object.entries(NODES)){if(lv(N_.skill)<N_.lvl||(deepOnly.has(k)&&!S.seen.deep))continue;h+=`<div class="card"><div class="prow">${itemChip(N_.item)}<div class="body"><div style="font-weight:800">${N_.n}</div><div class="st3 small">${starStr(S.mastery[k]||0)} <span class="muted">${THEME[N_.skill].tgt} · ${THEME[N_.skill].mech}</span></div></div><button class="btn alt" data-act="focus" data-a="${k}">Focus</button></div></div>`}}
  else if(sheetMode==='shop'){title='Rummage Cart';S.seen.shop=1;tip('shop');h+=shopHTML()}
  else if(sheetMode==='bag'){title='Bag';h+=`<button class="btn alt" data-act="openShop" style="width:100%;margin-bottom:6px">🛒 Rummage Cart · ${S.bag.shiny||0} 🪙</button>`;
    h+=`<div class="sec">Equipped</div><div class="grid">${Object.entries(SLOTS).map(([s,n])=>{const e=equipped(s);return`<div class="cell">${e?itemChip(e):'<span class="it" style="--c:#2a352d;opacity:.5">–</span>'}<small>${e?ITEMS[e].n:n}</small></div>`}).join('')}</div>`;
    {const eq=Object.keys(SLOTS).map(sl=>[sl,equipped(sl)]).filter(x=>x[1]);h+=eq.length?`<div class="sec">Gear on the boards</div>${eq.map(([sl,id])=>`<div class="card small"><b>${ITEMS[id].i} ${ITEMS[id].n}</b><div class="muted" style="margin-top:3px">${gearBoardText(sl,id)}</div></div>`).join('')}`:`<p class="small muted">Make gear at the Tinker Bench. Each piece enchants a tile type on match-3 boards.</p>`}
    const ids=Object.keys(S.bag).filter(k=>!ITEMS[k].gear||true);
    if(bagSel&&!S.bag[bagSel])bagSel=null;
    if(bagSel){const it=ITEMS[bagSel];h+=`<div class="sec">Item</div><div class="card"><div class="info">${itemChip(bagSel)}<div style="flex:1"><b>${it.n}</b> ×${S.bag[bagSel]}<div class="small muted">${itemDesc(bagSel)}</div></div>${it.heal?`<button class="btn" data-act="eat" data-a="${bagSel}">Eat</button>`:''}</div></div>`}
    h+=`<div class="sec">Items</div>`+(ids.length?`<div class="grid">${ids.map(k=>`<button class="cell${k===bagSel?' sel':''}" data-act="bagsel" data-a="${k}">${itemChip(k)}<span>${S.bag[k]}</span><small>${ITEMS[k].n}</small></button>`).join('')}</div>`:`<p class="muted">Empty. Tap a tree, rock, pond or patch to start gathering.</p>`)}
  else if(sheetMode==='skills'){title='Skills';h+=`<div class="card small">Combat level <b>${combatLvl()}</b> · Max hit <b>${maxHit()}</b> · Defense <b>${pDef()}</b> · Max HP <b>${maxHP()}</b> · Foes defeated <b>${S.kills}</b><div class="small muted" style="margin-top:4px">Combat style (pick while fighting): ${Object.values(STYLES).map(x=>x[0]+' '+x[1]+': '+x[3]).join(' · ')}</div></div>`;
    let grp='';for(const[k,s]of Object.entries(SKILLS)){if(s.g!==grp){grp=s.g;h+=`<div class="sec">${grp}</div>`}const l=lv(k),x=S.xp[k]||0,a=XPT[l],b=XPT[l+1]||a+1,p=l>=MAXL?100:(x-a)/(b-a)*100;const nx=nextUnlock(k);
      h+=`<div class="sk"><span class="ic">${s.i}</span><span class="nm">${s.n}</span><span class="lv">${l}</span><div class="bar xpb"><i style="width:${p}%"></i></div><span class="nx">${Math.floor(x)} xp${l<MAXL?` · ${b-Math.floor(x)} to level ${l+1}`:''}${nx?` · Next: ${nx}`:''}</span></div>`}}
  else if(sheetMode==='gruglins'){title='Gruglins';h+=`<p class="small muted" style="margin:0 2px 8px">Party slots: ${S.party.length}/${partySlots()}${partySlots()<3?' (more slots open at Summongineering 12 and 24)':''}. Spirits in your party give their passive and an active button. The rest work jobs around Hollowburrow, even while you're away. Bond grows as spirits work with you; gift Shinies to speed it up.</p>`;
    for(const g of GRUB_ORDER){const G=GRUBS[g],own=S.grubs.includes(g);
      if(own){const ip=inParty(g);h+=`<div class="card"><div class="gcard"><img src="${portrait(g)}" alt=""><div style="flex:1;min-width:0"><div class="t">${G.n} <small>${G.title}</small></div>
        <p style="font-style:italic" class="muted">${G.lore}</p><p><span class="tag p">PASSIVE</span>${G.passive}${bondLv(g)>1?` <span class="muted">(+${Math.round((pm(g)-1)*100)}% from bond)</span>`:''}</p><p><span class="tag a">ACTIVE</span><b>${G.act.n}</b>: ${G.act.d} <span class="muted">(${cdOf(g)}s)</span></p>
        <p class="small" style="color:${emp(g)?'var(--gold)':'var(--mute)'}">${emp(g)?'Empowered':'At Bond 5'}: ${EMP[g]}</p>${bondBar(g)}${ip?'':`<p class="small">🛠️ ${JOBS[g].d}, every ${Math.round(JOBS[g].t/(pm(g)*(R_('neighbors')?1.25:1)))}s</p>`}
        <div style="margin-top:8px"><button class="btn ${ip?'alt':''}" data-act="party" data-a="${g}" ${!ip&&S.party.length>=partySlots()?'disabled':''}>${ip?'Send to work':'Add to party'}</button> <button class="btn alt" data-act="gift" data-a="${g}" ${has('shiny',5)?'':'disabled'}>Gift 5 🪙</button></div></div></div></div>`}
      else h+=`<div class="card"><div class="gcard"><img src="${portraitSil()}" alt=""><div><div class="t">???</div><p class="muted">A faint presence. It can be called at the Circle with Summongineering ${G.lvl}.</p></div></div></div>`}}
  else if(sheetMode==='changelog'){title="What's new";h+=changelogHTML()}
  else if(sheetMode==='settings'){title='Settings';const seg=(key,opts)=>`<div class="seg">${opts.map(([v,n])=>`<button class="${S.set[key]===v?'on':''}" data-act="set" data-a="${key}" data-v="${v}">${n}</button>`).join('')}</div>`;
    h+=`<div class="sec">Sound</div>${seg('sound',[[true,'On'],[false,'Off']])}
      <div class="sec">Tutorial tips</div>${seg('tips',[[true,'On'],[false,'Off']])}<div class="seg" style="margin-top:6px"><button data-act="replayTips">Replay all tips</button></div>
      <div class="sec">Vibration</div>${seg('haptic',[[true,'On'],[false,'Off']])}<p class="small muted" style="margin:4px 2px 0">Works on Android phones. iPhone browsers don't allow vibration.</p>
      <div class="sec">Board speed</div>${seg('bspeed',[[1,'Normal'],[1.5,'Fast'],[2.2,'Turbo']])}
      <div class="sec">Board effects</div>${seg('fx',[['full','Full'],['calm','Calm']])}<p class="small muted" style="margin:4px 2px 0">Calm turns off screen shake and flashes and shortens flying icons.</p>
      <div class="sec">Install</div><p class="small muted" style="margin:0 2px">On iPhone: open the game in Safari, tap Share, then Add to Home Screen. On Android: open the browser menu and tap Install app or Add to Home screen. Installed from your GitHub page, the game also works offline.</p>
      <div class="sec">Graphics</div>${seg('lite',[[false,'Full'],[true,'Lite (faster)']])}
      <div class="sec">Preview frame (for testing on a computer)</div>${seg('frame',[['off','Off'],['duo','iPhone Duo (open)'],['max','iPhone 13 Pro Max']])}
      <div class="sec">Camera</div><div class="seg"><button data-act="zoom" data-a="-1">Zoom out</button><button data-act="zoom" data-a="0">Reset</button><button data-act="zoom" data-a="1">Zoom in</button></div><p class="small muted">You can also pinch to zoom.</p>
      ${TEST?`<div class="sec">Dev (test mode only)</div><div class="seg"><button data-act="devDelve">Open a delve</button></div>`:''}
      <div class="sec">What's new</div><div class="seg"><button data-sheet="changelog">What's new in v${VERSION}</button></div>
      <div class="sec">Move your save between devices</div><p class="small muted" style="margin:0 0 6px">Copy this code on one device and paste it on the other, then tap Load.</p><textarea id="saveCode">${esc(exportSave())}</textarea>
      <div class="seg" style="margin-top:6px"><button data-act="copySave">Copy code</button><button data-act="loadSave">Load pasted code</button></div>
      <div class="sec">Danger zone</div><button class="btn alt" data-act="reset" id="resetBtn">Start over</button>
      <p class="small muted">Gruglin Summongineering v${VERSION}. Progress saves on this device automatically.</p>`}
  $('#shTitle').textContent=title;body.innerHTML=h;body.scrollTop=resetScroll?0:st}
let silURL=null;function portraitSil(){if(silURL)return silURL;const c=document.createElement('canvas');c.width=c.height=96;const x=c.getContext('2d');x.translate(48,82);drawGruglin(x,0,0,96/52,{skin:'#1b271f',body:'#1b271f',dir:1,seed:1},0);x.globalCompositeOperation='source-atop';x.fillStyle='#0f1612';x.fillRect(-60,-90,120,100);return silURL=c.toDataURL()}
/* ---------- bounty board ---------- */
function knownFoes(){return['mudslug','thornback','grubcrab'].concat(S.seen.deep?['bramblewolf','rotstump','oldgnarl']:[])}
function newBounty(){const types=[];const foes=knownFoes().filter(k=>FOES[k].lvl<=combatLvl()+4||S.beaten[k]);const nodes=Object.entries(NODES).filter(([k,N_])=>lv(N_.skill)>=N_.lvl&&!(['elderroot','moonrock','troutspot','wisppatch'].includes(k)&&!S.seen.deep));
  const fsk=pick(['woodcut','mining','fishing','forage'].filter(k=>nodes.some(([,N_])=>N_.skill===k))),el=SKEL[fsk];types.push({ty:'focusEl',el,sk:fsk,goal:ri(6,10)*5,d:`Collect ${'{g}'} ${THEME[fsk].tgt} on one ${SKILLS[fsk].n} Focus board`});
  if(foes.length){const k=pick(foes);types.push({ty:'win',k,goal:ri(2,4),d:`Win ${'{g}'} battles against ${FOES[k].n}s`});types.push({ty:'star3',k,goal:1,d:`Win a battle against a ${FOES[k].n} with 3 stars`});if(FOES[k].lvl<=combatLvl())types.push({ty:'nodmg',k,goal:1,d:`Beat a ${FOES[k].n} without taking any damage`})}
  types.push({ty:'combo',goal:ri(3,5),d:`Make a ×${'{g}'} combo on any board`},{ty:'specials',goal:ri(3,5),d:`Set off ${'{g}'} specials in one board`},{ty:'lucky',goal:ri(2,3),d:`Collect ${'{g}'} Lucky Finds`});
  if(nodes.length){const[k,N_]=pick(nodes);types.push({ty:'collect',item:N_.item,goal:ri(4,8)*10,d:`Gather ${'{g}'} ${ITEMS[N_.item].n}`})}
  const ref=[];for(const list of Object.values(RECIPES))for(const r of list)if(lv(r.skill)>=r.lvl&&!ITEMS[Object.keys(r.out)[0]].gear&&r.skill!=='summon')ref.push(r);if(ref.length){const r=pick(ref),o=Object.keys(r.out)[0];types.push({ty:'collect',item:o,goal:ri(2,5)*5,d:`Make ${'{g}'} ${ITEMS[o].n}`})}
  const used=new Set(S.bounties.map(b=>b.ty+(b.k||b.el||b.item||'')));const opts=types.filter(t=>!used.has(t.ty+(t.k||t.el||t.item||'')));const b=pick(opts.length?opts:types);
  const tier=1+Math.floor(combatLvl()/10);const mats=[['ember',1],['grubcharm',3],['thornsigil',2],['copperbar',5],['ironbar',4],['wispcharm',1]].filter(([k])=>S.got[k]||k==='ember'||k==='grubcharm');const m=pick(mats);
  b.rw={shiny:ri(6,12)*tier};b.rw[m[0]]=m[1]*(m[0]==='ember'?1:tier);b.prog=0;b.d=b.d.replace('{g}',b.goal);b.id=Math.random();return b}
const pick=a=>a[Math.floor(Math.random()*a.length)];
/* ---------- Rummage Cart (Shinies shop) ---------- */
const ROBES={violet:['Royal Violet','#5b3f8c'],moss:['Moss Green','#3f6b34'],ember:['Ember Red','#8a2f2a'],night:['Midnight Blue','#2a3f6e'],gold:['Gilded','#a8822a']};
const AURAS={pale:['Pale Blue','170,230,255'],gold:['Warm Gold','255,215,120'],rose:['Rose','255,160,200'],verdant:['Verdant','160,255,150'],violet:['Starlight','200,170,255']};
const robeCol=()=>(ROBES[S.cos.robe]||ROBES.violet)[1];
const auraRGB=()=>(AURAS[S.cos.aura]||AURAS.pale)[1];
const SHOP=[
  {sec:'Boosts',id:'tonic',n:'Focus Tonic',i:'🧪',p:10,d:'+5 moves on your next Focus or Workshop board.',kind:'boost'},
  {sec:'Boosts',id:'brew',n:'Battle Brew',i:'🍺',p:12,d:'Your next battle starts with spirits 50% charged and 20 block.',kind:'boost'},
  {sec:'Boosts',id:'jar',n:'Surge Jar',i:'🫙',p:8,d:'+50% Spirit Surge right now.',kind:'now'},
  {sec:'Boosts',id:'charm',n:'Lucky Charm',i:'🍀',p:15,d:'Lucky Finds show up twice as often for 30 minutes of work.',kind:'now'},
  {sec:'Upgrades',id:'bounty4',n:'Extra Pin',i:'📌',p:120,d:'A 4th bounty slot on the Bounty Board.',kind:'up'},
  {sec:'Upgrades',id:'lantern',n:'Spirit Lantern',i:'🏮',p:150,d:'Away-time counts for 4 more hours.',kind:'up'},
  {sec:'Upgrades',id:'magpie',n:'Magpie Pouch',i:'👝',p:100,d:'Lucky Finds give double Shinies.',kind:'up'},
  {sec:'Trades',id:'ember',n:'Summoning Ember',i:'✨',p:25,d:'Used for Ember Cores.',kind:'item',give:['ember',1]},
  {sec:'Trades',id:'grubcharm',n:'2 Grubcharms',i:'🧿',p:10,d:'Skip some charm binding.',kind:'item',give:['grubcharm',2]},
  {sec:'Trades',id:'thornsigil',n:'Thornsigil',i:'🔱',p:14,d:'For calling spirits and clearing the Rootway.',kind:'item',give:['thornsigil',1]},
  ...Object.entries(ROBES).filter(([k])=>k!=='violet').map(([k,[n,c]])=>({sec:'Style',id:'robe_'+k,n:n+' robe',i:'🧥',col:c,p:k==='gold'?60:30,d:'A new robe color for your Summongineer.',kind:'robe',v:k})),
  ...Object.entries(AURAS).filter(([k])=>k!=='pale').map(([k,[n,c]])=>({sec:'Style',id:'aura_'+k,n:n+' glow',i:'✨',col:`rgb(${c})`,p:25,d:'A new glow for your spirits.',kind:'aura',v:k}))];
function shopHTML(){let h=`<p class="small muted" style="margin:0 2px 8px">Nana Rummage never stopped trading, even after she passed on. She takes Shinies for nearly anything. You have <b style="color:var(--gold)">${S.bag.shiny||0} 🪙</b>.</p>`;
  const armed=[];if(S.boost.tonic)armed.push(`🧪 Focus Tonic ×${S.boost.tonic}`);if(S.boost.brew)armed.push(`🍺 Battle Brew ×${S.boost.brew}`);if(S.luckyT>0)armed.push(`🍀 Lucky Charm ${Math.ceil(S.luckyT/60)} min`);
  if(armed.length)h+=`<div class="card small">Ready to use: ${armed.join(' · ')}<div class="muted">Boosts are used automatically on your next matching board.</div></div>`;
  let sec='';for(const it of SHOP){if(it.sec!==sec){sec=it.sec;h+=`<div class="sec">${sec}</div>`}
    const owned=(it.kind==='up'&&S.up[it.id])||((it.kind==='robe'||it.kind==='aura')&&S.owned[it.id]);const wearing=(it.kind==='robe'&&S.cos.robe===it.v)||(it.kind==='aura'&&S.cos.aura===it.v);
    const btn=it.kind==='up'&&owned?`<button class="btn alt" disabled>Owned</button>`:(it.kind==='robe'||it.kind==='aura')&&owned?`<button class="btn ${wearing?'':'alt'}" data-act="wear" data-a="${it.id}">${wearing?'Wearing':'Wear'}</button>`:`<button class="btn" data-act="buy" data-a="${it.id}" ${has('shiny',it.p)?'':'disabled'}>${it.p} 🪙</button>`;
    h+=`<div class="card"><div class="prow"><span class="it" style="--c:${it.col||'#3a4a3d'}">${it.i}</span><div class="body"><div style="font-weight:800">${it.n}</div><div class="small muted">${it.d}</div></div>${btn}</div></div>`}
  h+=`<div class="sec">Defaults</div><div class="seg"><button data-act="wear" data-a="robe_violet">Royal Violet robe</button><button data-act="wear" data-a="aura_pale">Pale Blue glow</button></div>`;return h}
function buyShop(id){const it=SHOP.find(x=>x.id===id);if(!it||!has('shiny',it.p))return;take('shiny',it.p);sfx('summon');
  if(it.kind==='boost')S.boost[id]=(S.boost[id]||0)+1;
  else if(id==='jar')S.surge=Math.min(100,(S.surge||0)+50);
  else if(id==='charm')S.luckyT=(S.luckyT||0)+1800;
  else if(it.kind==='up'){S.up[id]=1;if(id==='bounty4')fillBounties()}
  else if(it.kind==='item')give(it.give[0],it.give[1],null,null,true);
  else{S.owned[id]=1;wear(id)}
  toast(`Bought: ${it.n}`);dirtyUI=true;save()}
function wear(id){const[k,v]=id.split('_');if(k==='robe')S.cos.robe=v;else S.cos.aura=v;for(const key in portraits)delete portraits[key];actKey='';dirtyUI=true;save()}
function fillBounties(){while(S.bounties.length<(S.up&&S.up.bounty4?4:3))S.bounties.push(newBounty())}
function bountyEvent(ty,data){let ch=false;for(const b of S.bounties){if(b.prog>=b.goal)continue;let v=null;
    if(ty==='collect'&&b.ty==='collect'&&b.item===data.id)v=b.prog+data.n;
    else if(ty==='lucky'&&b.ty==='lucky')v=b.prog+1;
    else if(ty==='board'){const st=data.stat;if(b.ty==='combo')v=Math.max(b.prog,st.maxCas);if(b.ty==='specials')v=Math.max(b.prog,st.fired);if(b.ty==='focusEl'&&data.mode==='focus'&&(!b.sk||b.sk===data.skill))v=Math.max(b.prog,(st.el[b.el]||0));
      if(data.won&&b.k===data.kind){if(b.ty==='win')v=b.prog+1;if(b.ty==='star3'&&data.stars===3)v=1;if(b.ty==='nodmg'&&!data.tookDmg)v=1}}
    if(v!==null&&v!==b.prog){b.prog=Math.min(b.goal,v);ch=true;if(b.prog>=b.goal&&!OFF){toast(`Bounty done: ${b.d}`);sfx('level')}}}
  if(ch)dirtyUI=true}
const bountyReady=()=>S.bounties.some(b=>b.prog>=b.goal);
function bountyHTML(){fillBounties();return S.bounties.map((b,i)=>{const done=b.prog>=b.goal;return`<div class="card"><div style="font-weight:800">${done?'✅ ':'📜 '}${esc(b.d)}</div>
  <div class="bond" style="margin-top:6px"><div class="bar prog"><i style="width:${b.prog/b.goal*100}%"></i></div>${b.prog}/${b.goal}</div>
  <div class="req">${Object.entries(b.rw).map(([k,n])=>`<span>${itemChip(k,1)} ${n} ${ITEMS[k].n}</span>`).join('')}</div>
  <div style="margin-top:8px;display:flex;gap:6px">${done?`<button class="btn" data-act="claimB" data-a="${i}">Claim</button>`:`<button class="btn alt" data-act="rerollB" data-a="${i}" ${has('shiny',3)?'':'disabled'}>Swap (3 🪙)</button>`}</div></div>`}).join('')}
function signHTML(o){if(o.kind==='cart'){sheetMode='shop';return shopHTML()}if(o.kind==='bounty'){S.seen.bounty=1;tip('bounty');return`<p style="margin-top:0" class="small muted">${esc(o.d)}</p>${bountyHTML()}`}let h=`<p style="margin-top:0">${esc(o.d)}</p>`;
  if(o.kind==='burrow'&&o.rid){const B=RESTORE[o.rid];
    if(R_(o.rid))h+=`<div class="card"><b>${B.n}</b> <span class="muted small">(restored)</span><div class="small" style="margin-top:4px">${B.d}</div></div><p class="small muted">Warm light spills from the window again. Hollowburrow feels a little less empty.</p>`;
    else{const lok=lv(B.req[0])>=B.req[1],can=lok&&Object.entries(B.cost).every(([k,n])=>has(k,n));
      h+=`<div class="card"><div class="t" style="font-weight:800">Restore as the ${B.n}</div><div class="small" style="margin:4px 0">${B.d}</div>
      <div class="req"><span class="${lok?'ok':'no'}">${SKILLS[B.req[0]].i} ${SKILLS[B.req[0]].n} ${B.req[1]}</span>${reqHTML(B.cost)}</div>
      <div style="margin-top:8px"><button class="btn" data-act="restore" ${can?'':'disabled'}>Restore</button></div></div>`}}
  else if(o.kind==='rootway'){if(S.rootway)h+=`<p>The roots have pulled back. The path north is open.</p><button class="btn" data-act="travel" data-a="deep">Travel to the Deepwood</button>`;
    else{const lok=lv('woodcut')>=10,can=lok&&has('mosslog',10)&&has('thornsigil',2);
      h+=`<div class="card"><div style="font-weight:800">Clear the Rootway</div><div class="small" style="margin:4px 0">Hack back the roots and burn sigils into them so they stay back.</div>
      <div class="req"><span class="${lok?'ok':'no'}">🪓 Woodcutting 10</span>${reqHTML({mosslog:10,thornsigil:2})}</div><div style="margin-top:8px"><button class="btn" data-act="clearRoot" ${can?'':'disabled'}>Clear the roots</button></div></div>`}}
  else if(o.kind==='homeway')h+=`<button class="btn" data-act="travel" data-a="hub">Travel home to Hollowburrow</button>`;
  else if(o.kind==='waystation'&&!S.grubs.includes('fernwhisk'))h+=`<p class="small muted">If her spirit lingers anywhere, the Summoning Circle back home could reach it.</p>`;
  return h}
const starStr=n=>[1,2,3].map(i=>`<span class="${i<=n?'':'off'}">★</span>`).join('');
const foePics={};function foePortrait(k){if(foePics[k])return foePics[k];const c=document.createElement('canvas');c.width=c.height=96;const x=c.getContext('2d');const F=FOES[k];const sc=F.boss?.5:.9;x.translate(48,F.boss?92:74);x.scale(sc,sc);drawFoe(x,{kind:k,F,flash:0,bump:0,dir:-1,seed:1,eng:false,cnt:0},0,0,0);return foePics[k]=c.toDataURL()}
function gearText(gr){const p=[];if(gr.atk)p.push(`+${gr.atk} max hit`);if(gr.def)p.push(`+${gr.def} defense`);if(gr.hp)p.push(`+${gr.hp} HP`);if(gr.woodcut)p.push(`+${gr.woodcut*100}% woodcutting speed`);if(gr.mining)p.push(`+${gr.mining*100}% mining speed`);if(gr.fishing)p.push(`+${Math.round(gr.fishing*100)}% fishing speed`);if(gr.forage)p.push(`+${Math.round(gr.forage*100)}% foraging speed`);return p.join(', ')}
function itemDesc(id){const it=ITEMS[id];if(it.heal)return`Heals ${healOf(id)} HP. You eat automatically below 45% HP.`;if(id==='shiny')return'Gruglins love anything that glitters. Gift them to spirits to build bond, or use them to restore burrows.';if(it.gear)return`${SLOTS[it.gear.slot]}: ${gearText(it.gear)}.${equipped(it.gear.slot)===id?' Equipped.':' You have something better equipped.'} On boards: ${gearBoardText(it.gear.slot,id)}`;
  const uses=new Set();for(const[st,list]of Object.entries(RECIPES))for(const r of list)if(r.in[id])uses.add(ITEMS[Object.keys(r.out)[0]].n);for(const G of Object.values(GRUBS))if(G.cost[id])uses.add('calling '+G.n);for(const B of Object.values(RESTORE))if(B.cost[id])uses.add('restoring the '+B.n);
  return uses.size?'Used for: '+[...uses].join(', ')+'.':'A curious trinket.'}
function bondBar(g){const b=bondLv(g),x=S.bond[g]||0,a=25*(b-1)**2,c=25*b*b,p=b>=10?100:(x-a)/(c-a)*100;return`<div class="bond">Bond ${b}<div class="bar xpb"><i style="width:${p}%"></i></div>${b>=10?'max':''}</div>`}
function nextUnlock(k){let best=null;const l=lv(k);const c=(lvl,n)=>{if(lvl>l&&(!best||lvl<best[0]))best=[lvl,n]};
  for(const n of Object.values(NODES))if(n.skill===k)c(n.lvl,n.n);for(const list of Object.values(RECIPES))for(const r of list)if(r.skill===k)c(r.lvl,ITEMS[Object.keys(r.out)[0]].n);
  if(k==='summon')for(const G of Object.values(GRUBS))c(G.lvl,'call a new Gruglin spirit');return best?`${best[1]} at ${best[0]}`:''}
document.addEventListener('click',e=>{const st=e.target.closest('[data-style]');if(st){S.style=st.dataset.style;stylesKey='';dirtyUI=true;sfx('tap');return}const b=e.target.closest('[data-act],[data-sheet]');if(!b)return;
  if(b.dataset.sheet){const m=b.dataset.sheet;if(sheetMode===m)closeSheet();else openSheet(m);return}
  const a=b.dataset.a;switch(b.dataset.act){
    case'craft':{const r=RECIPES[sheetArg.kind].find(r=>r.id===a);startRecipe(sheetArg,r);break}
    case'summon':startSummon(a);break;
    case'closeModal':closeModal();break;
    case'bagsel':bagSel=a;renderSheet();break;
    case'eat':{const it=ITEMS[a];if(S.hp>=maxHP()){toast('You are already at full HP');break}take(a);S.hp=Math.min(maxHP(),S.hp+healOf(a));sfx('eat');renderSheet();break}
    case'party':{if(inParty(a))S.party=S.party.filter(x=>x!==a);else if(S.party.length<partySlots())S.party.push(a);syncComps();renderSheet();save();break}
    case'set':{let v=b.dataset.v;v=v==='true'?true:v==='false'?false:(v!==''&&!isNaN(+v)?+v:v);S.set[b.dataset.a]=v;if(b.dataset.a==='lite'){buildGround()}resize();renderSheet();save();break}
    case'zoom':userZ=a==='0'?1:clamp(userZ*(a==='1'?1.2:1/1.2),.6,1.9);resize();break;
    case'copySave':{const t=$('#saveCode');t.select();try{navigator.clipboard.writeText(t.value).then(()=>toast('Save code copied'),()=>{document.execCommand('copy');toast('Save code copied')})}catch(err){document.execCommand('copy');toast('Save code copied')}break}
    case'loadSave':{const v=$('#saveCode').value.trim();try{const d=JSON.parse(decodeURIComponent(escape(atob(v))));if(!d.xp)throw 0;store.set(SAVEKEY,JSON.stringify(d));location.reload()}catch(err){toast("That code didn't work")}break}
    case'reset':{if(b.dataset.armed){store.del(SAVEKEY);skipSave=true;location.reload()}else{b.dataset.armed=1;b.textContent='Tap again to erase everything';}break}
    case'begin':closeModal();S.intro=true;save();tip('move');break;
    case'battle':openBattle(a);break;
    case'focus':openFocus(a);break;
    case'craftB':{const[st,id]=a.split(':');openCraft(st,id);break}
    case'autohunt':{const f=sheetArg;closeSheet();startFight(f);break}
    case'bAgain':{const k=B.kind;bClose();openBattle(k);break}
    case'bAgainF':{const k=B.node;bClose();openFocus(k);break}
    case'bAuto':{const k=B.kind;bClose();const f=nearestFoe(k);if(f)startFight(f);else toast(`No ${FOES[k].n}s here. They live in ${['bramblewolf','rotstump','oldgnarl'].includes(k)?'the Deepwood':'Gloom Hollow'}.`);break}
    case'bDone':bClose();break;
    case'devDelve':openDelve();break; // test mode only (D1); the real way in is D3
    case'buy':buyShop(a);renderSheet();break;
    case'wear':wear(a);renderSheet();break;
    case'openShop':openSheet('shop');break;
    case'claimB':{const b=S.bounties[+a];if(!b||b.prog<b.goal)break;for(const[k,n]of Object.entries(b.rw))give(k,n,null,null,true);addXP('summon',20);S.bounties.splice(+a,1);fillBounties();toast('Bounty claimed!');sfx('summon');renderSheet();save();break}
    case'rerollB':{if(!has('shiny',3))break;take('shiny',3);S.bounties[+a]=newBounty();renderSheet();break}
    case'replayTips':S.tips={};S.set.tips=true;tipQ=[];toast('Tips will show again as you play');renderSheet();break;
    case'restore':startRestore(sheetArg);break;
    case'clearRoot':clearRootway();break;
    case'travel':travel(a);break;
    case'gift':{if(!has('shiny',5))break;take('shiny',5);addBond(a,20);sfx('active');renderSheet();break}
  }});
$('#shClose').addEventListener('click',closeSheet);
$('#brush').addEventListener('click',()=>{unlockAudio();bRush()});
$('#bquit').addEventListener('click',()=>{if(!B)return;if(B.done){bClose();return}if(B.mode==='focus')bFocusEnd();else if(B.won)bWin();else bClose()}); // a won battle still pays out if ✕ is tapped during the knockout
$('#bspirits').addEventListener('click',e=>{const b=e.target.closest('[data-bsp]');if(b)bUseSpirit(b.dataset.bsp)});
$('#aFocus').addEventListener('click',e=>{e.stopPropagation();if(task&&task.type==='refine'&&task.obj.kind!=='circle'){openCraft(task.obj.kind,task.rec.id);return}if(task&&task.type==='gather')openFocus(task.obj.kind)});
$('#gearBtn').addEventListener('click',()=>sheetMode==='settings'?closeSheet():openSheet('settings'));
$('#aStop').addEventListener('click',()=>{stopTask();P.path=[]});
$('#goal').addEventListener('click',e=>{if(e.target.id==='goalGo'){const o=GOAL.o;if(o){if(o.F)startFight(o);else interact(o)}return}$('#goal').classList.toggle('min')});
$('#tipOk').addEventListener('click',dismissTip);
$('#tipOff').addEventListener('click',()=>{S.set.tips=false;tipQ=[];dismissTip();toast('Tips off. Turn them back on in Settings.')});
$('#actives').addEventListener('click',e=>{const b=e.target.closest('.act');if(b)useActive(b.dataset.g)});

function nearestObj(f){let b=null,bd=1e9;for(const o of OBJ)if(f(o)){const d=Math.hypot(o.x-P.x,o.y-P.y);if(d<bd){bd=d;b=o}}return b}
function nearestFoe(k){let b=null,bd=1e9;for(const f of foes)if(f.kind===k){const d=Math.hypot(f.x-P.x,f.y-P.y)+(f.alive?0:50);if(d<bd){bd=d;b=f}}return b}
const kindObj=k=>nearestObj(o=>o.kind===k);
// The guided chain: each step has text, an optional world target (o) or UI element to highlight (ui)
function currentGoal(){const g=S.got,hub=REGION==='hub',n=k=>g[k]||0;
  const H=(t,o)=>({t,o:hub?o:null,home:!hub});
  if(n('twiglog')<10)return H(`Chop 10 Twiglogs from a Twiggle Tree (${n('twiglog')}/10).`,kindObj('twigtree'));
  if(n('grubroot')<4)return H(`Forage 4 Grubroot from the meadow patches (${n('grubroot')}/4).`,kindObj('rootpatch'));
  if(n('goo')<2)return H(`Battle a Mudslug in Gloom Hollow (tap one) for Slug Goo (${n('goo')}/2).`,nearestFoe('mudslug'));
  if(n('grubcharm')<2&&!S.grubs.length)return H(`Bind 2 Grubcharms at the Summoning Circle (${n('grubcharm')}/2).`,kindObj('circle'));
  if(!S.grubs.length)return H('Call back the spirit of Chopsy at the Summoning Circle!',kindObj('circle'));
  if(!S.seen.usedActive&&inParty('chopsy'))return{t:"Tap Chopsy's button at the bottom left to use Timber!",ui:'#actives .act'};
  if(!S.seen.openedGrubs)return{t:'Open the Gruglins menu to see your spirit, its bond and its job.',ui:'#grubBtn'};
  if(S.seen.bounty&&!S.seen.shop&&has('shiny',20))return H(`You have ${S.bag.shiny} Shinies. Spend them at Nana Rummage\'s cart.`,kindObj('cart'));
  if(S.seen.focus&&!S.seen.bounty)return{t:'Open 🎲 Play to see the Bounty Board and play any board.',ui:'#playBtn'};
  if(!S.seen.focus)return task&&task.type==='gather'?{t:'Tap ✨ Focus for a quick bonus board. Your chopping keeps going underneath.',ui:'#aFocus'}:H('Start chopping a Twiggle Tree, then tap ✨ Focus for a bonus board.',kindObj('twigtree'));
  if(!n('twigplank'))return H('Saw Twiglogs into planks at the Sawbench in the workshop yard.',kindObj('sawbench'));
  if(!n('roastfish'))return n('mudfish')?H('Cook your Mudfish at the Cookpot. Food heals you in fights.',kindObj('cookpot')):H('Catch a Mudfish at the pond. You can cook it into food.',kindObj('mudspot'));
  if(!S.seen.burrow)return H('Tap an empty burrow to see how to restore it.',nearestObj(o=>o.kind==='burrow'&&!R_(o.rid)));
  if(!S.rootway&&lv('summon')>=8&&lv('woodcut')>=8)return H('The Rootway in the north can be cleared with Woodcutting 10, 10 Mossy Oak Logs and 2 Thornsigils.',kindObj('rootway'));
  if(S.rootway&&!S.seen.deep)return H('The Rootway is open. Tap its signpost to travel to the Deepwood.',kindObj('rootway'));
  if(S.seen.deep&&!S.gnarl&&combatLvl()>=18)return{t:'Old Gnarl guards the heart of the Deepwood (level 30). Bring food and your strongest spirits.',o:REGION==='deep'?foes.find(f=>f.F.boss):kindObj('rootway')};
  for(const gid of GRUB_ORDER)if(!S.grubs.includes(gid)){const G=GRUBS[gid];if(lv('summon')<G.lvl)return{t:`Train Summongineering to ${G.lvl} by binding charms at the Circle to call your next spirit.`,o:hub?kindObj('circle'):null};
    const ready=Object.entries(G.cost).every(([k,q])=>has(k,q));return H(ready?`Everything is ready. Call ${G.n}'s spirit at the Circle!`:`Gather what ${G.n} needs: ${Object.entries(G.cost).map(([k,q])=>`${Math.min(S.bag[k]||0,q)}/${q} ${ITEMS[k].n}`).join(', ')}.`,ready?kindObj('circle'):null)}
  return{t:'Every spirit in Hollowburrow has answered. Keep training. New lands are coming!'}}
function goalText(){return currentGoal().t}
let GOAL={t:''};
/* ---------- first-time tips ---------- */
const TIPS={
  move:['Welcome, Summongineer','Tap the ground to walk. Tap a tree, rock, pond, patch, foe or workstation and you\'ll walk over and start working. The gold arrow points at your current goal, and Go walks you there.'],
  gather:['Working keeps going','You keep chopping, mining or fishing until you tap something else. You can close the game: work carries on while you\'re away, for up to 8 hours.'],
  bag:['Your Bag','Everything you gather goes into your Bag. A gold dot on the Bag button means something new is inside.','[data-sheet=bag]'],
  level:['Level up!','Skills level as you use them. Higher levels work faster and unlock new trees, rocks, fish and recipes. The Skills menu shows what unlocks next.','[data-sheet=skills]'],
  fight:['Fights are automatic','You and your foe trade blows on your own. You eat food automatically below 45% HP. Pick a style at the bottom right: Stab trains Attack, Bash trains Strength, Guard trains Defense.','#styles'],
  food:['Running low?','You have no food. Catch Mudfish at the pond and cook them at the Cookpot. Food in your Bag heals you automatically mid-fight.'],
  faint:['Fainting is fine','When your HP runs out, the Circle pulls you home with full HP. You never lose items.'],
  station:['Making things','Tap Make on a recipe. You keep making it until the materials run out. Greyed-out recipes show what higher levels unlock.'],
  circle:['The Summoning Circle','Bind charms here to train Summongineering. When you have the materials listed for a spirit, call it back from the top of this list.'],
  spirit:['Your first spirit','Spirits in your party give a passive bonus all the time. Tap the spirit\'s button at the bottom left to use its active ability, then wait for the cooldown.','#actives'],
  jobs:['Spirits at work','Spirits who aren\'t in your party work a job around Hollowburrow and bring you materials, even while you\'re away. Swap spirits in the Gruglins menu.','#grubBtn'],
  bond:['Bond','Spirits build bond as they work with you. Each bond level makes their passive stronger and their cooldown shorter. At bond 5 their active is empowered. Gift Shinies to speed it up.'],
  shiny:['Shinies!','Gruglins love anything that glitters. Shinies help restore burrows, and you can gift them to spirits to build bond.'],
  gear:['New gear','Tools and gear equip themselves as soon as you make them, and your best piece in each slot is used. Each piece also enchants a tile type on match-3 boards. The Bag shows what each one does.','[data-sheet=bag]'],
  restore:['Restoring Hollowburrow','Each empty burrow can be rebuilt into a building with a lasting bonus. Gather what it lists, then tap Restore.'],
  deep:['The Deepwood','The creatures here hit hard, so bring food. The HOME signpost at the south edge takes you back. If you faint, you wake up at the Circle at home.'],
  boss:['Old Gnarl','Every 4th blow is a heavy Root Slam. Watch for its eyes glowing and the warning. Gloop\'s Bubble Shield and Mendle\'s Mossy Mend help a lot here.'],
  battle:['Match-3 battle','Swipe or tap two neighboring tiles to swap them and make lines of 3. Every match hits the foe. Moss heals you, Stone blocks, and Spark hits double. The foe strikes when its counter reaches zero.','#bspirits'],
  specials:['Special tiles!','Match 4 for a line blast. Match in an L or T shape for a bomb. Match 5 in a row for a Prism: swap it with any tile to clear every tile of that shape. Swap two specials together to combine them into a bigger blast.'],
  combo:['Two specials side by side!','Swap two specials into each other to combine them: two line blasts make a cross, a line and a bomb a three-wide cross, two bombs a huge blast. A Prism with a line or bomb turns every tile of that shape into one.'],
  foeread:['Read your foe','The dial on the foe counts the moves until it attacks. At 1 it winds up, so block with Stone or finish it first. Tiles marked ▲ hit this foe twice as hard; tiles marked ▼ do half.','#bintent'],
  rush:['Gruglin Rush!','You reached 3 stars. Tap ⚡ Gruglin Rush to turn every move you have left into a line blast for extra haul.'],
  autohunt:['Auto-hunt unlocked','You beat this foe, so your Summongineer can now hunt it on their own, even while you\'re away. Better stars mean better auto-hunt drops.'],
  focus:['Focus boards','You have 20 moves. Match this spot\'s tiles for a big haul. Stars earn Mastery: idle gathering here gets 10% faster per star, for good. You\'ll also be Inspired: this skill runs 50% faster for 10 minutes.'],
  surge:['Spirit Surge is full','While you work, your spirits build up Surge, shown as the purple bar under your HP. Your next board starts with your spirits partly charged.','#playBtn'],
  gearboard:['Your gear is on the board','Glowing tiles with an item badge are enchanted by your gear. In battles, your weapon, shield and armor enchant Junk, Water and Moss tiles. On Focus boards, that skill\'s tool enchants the tiles you\'re collecting. Match one to set off its effect. Better gear enchants more tiles and hits harder.'],
  trick_thornback:['Thornback spikes','Spiked tiles hurt you if you match them in a line. Blast them with specials (line, bomb or Prism) to clear them safely.'],
  trick_grubcrab:['Grubcrab shell','After it attacks, the Grubcrab hides in its shell. The shell soaks your damage before its HP does. Spark tiles crack it twice as fast.'],
  trick_bramblewolf:['Bramblewolf howl','Each bite comes with a howl that drains your most charged spirit. Use spirit abilities as soon as they fill.'],
  trick_rotstump:['Rot','Rotted tiles can\'t be swapped and clog the board. Make a match right next to a rotted tile to clear it.'],
  trick_oldgnarl:['Roots','Rooted tiles are locked in place. You can still match them where they stand, which breaks the roots. Root Slams root six tiles at once.'],
  fb_smelt:['Smelting board','Keep the heat in the sweet spot (40–75) and every Ore you match counts double. Embers and Bellows heat the furnace, and Quench cools it. Go over 90 and you get slag.'],
  fb_cooking:['Cooking board','Fill each order before its timer runs out to plate a dish worth +3. Flames count as any ingredient. Miss the timer and the dish burns.'],
  fb_carpentry:['Carpentry board','The red saw line moves down a row every turn. Planks you clear on that row count triple.'],
  fb_tinker:['Tinkering board','Follow the blueprint: match 3 or more of each tile type in order. Finishing all three steps builds a gadget worth +3.'],
  fb_woodcut:['Woodcutting board','Match Logs to fill the Timber meter. Every 12 Logs fells a tree that clears a whole row for bonus haul.'],
  fb_mining:['Mining board','Glinting Rich Ore takes two hits: the first cracks it for +2 haul, the second collects it.'],
  fb_fishing:['Fishing board','Fish swim one space after every move and bounce off the edges. Watch where they are heading and they will often finish matches for free.'],
  fb_forage:['Foraging board','Herbs grow while they sit on the board. A grown herb pays ×2, and one in full bloom pays ×3. Leave them to grow, or pick them early.'],
  shop:['The Rummage Cart','Nana Rummage trades boosts, upgrades, trades and new looks for Shinies. Boosts you buy are used automatically on your next matching board.'],
  bounty:['The Bounty Board','The spirits pin requests to the old notice board. Finish one, then claim it for Shinies and supplies, and a new one goes up. There\'s no timer, so take them at your own pace.','#playBtn'],
  lucky:['A Lucky Find!','Something glints nearby. Tap it before it fades for Shinies, Surge and a little extra loot.'],
  away:['Welcome back','While you were away, your current task and your spirits\' jobs kept going. Restoring the Spirit Hearth extends away-time to 12 hours.'],
};
let tipQ=[],curTip=null;
function tip(id){if(OFF||!S.set.tips||!TIPS[id]||(S.tips||{})[id]||curTip===id||tipQ.includes(id))return;tipQ.push(id)}
const BOARD_TIPS=new Set(['combo','foeread','rush','fb_smelt','fb_cooking','fb_carpentry','fb_tinker','fb_woodcut','fb_mining','fb_fishing','fb_forage','battle','specials','autohunt','focus','gearboard','trick_thornback','trick_grubcrab','trick_bramblewolf','trick_rotstump','trick_oldgnarl']);
function pumpTips(){if(curTip||!tipQ.length||!$('#modal').hidden)return;const i=B?tipQ.findIndex(q=>BOARD_TIPS.has(q)):0;if(i<0)return;curTip=tipQ.splice(i,1)[0];const[t,d]=TIPS[curTip];$('#tipT').textContent=t;$('#tipD').textContent=d;$('#tip').hidden=false;sfx('tip')}
function dismissTip(){if(!curTip)return;S.tips=S.tips||{};S.tips[curTip]=1;curTip=null;$('#tip').hidden=true;save()}
function updateHUD(){
  const mh=maxHP();$('#hpFill').style.width=clamp(S.hp/mh,0,1)*100+'%';$('#hpTxt').textContent=`${Math.ceil(S.hp)} / ${mh}`;$('#cmb').textContent='Cb '+combatLvl();
  let bf='';if(S.buff.shield>0)bf+=`<span>🫧 ${S.buff.shield}</span>`;if(S.buff.over>0)bf+=`<span>⚡ ${Math.ceil(S.buff.over)}s</span>`;if(S.buff.wild>0)bf+=`<span>🌿 ${Math.ceil(S.buff.wild)}s</span>`;$('#buffs').innerHTML=bf;
  const A=$('#action');let name='Idle. Tap something to work on it.',p=0;
  if(task){if(task.type==='gather'){const N_=NODES[task.obj.kind];name=`${SKILLS[N_.skill].i} ${task.arrived?'':'Walking to '}${N_.n}`;p=task.prog/N_.t}
    else if(task.type==='refine'){const r=task.rec,o=ITEMS[Object.keys(r.out)[0]];name=`${SKILLS[r.skill].i} ${task.arrived?'Making':'Walking to make'} ${o.n}`;p=task.prog/r.t}
    else if(task.type==='fight'){const f=task.foe;name=f.alive?`⚔️ Fighting ${f.F.n} · ${Math.ceil(Math.max(0,f.hp))}/${f.F.hp}`:`⚔️ ${f.F.n} returns in ${Math.ceil(f.resp)}s`;p=f.alive?task.prog:1-f.resp/10}
    else if(task.type==='restore'){name=`🔨 Restoring the ${RESTORE[task.obj.rid].n}…`;p=task.prog/5}
    else if(task.type==='summon'){name=`🔮 Calling ${GRUBS[task.g].n}'s spirit…`;p=task.prog/2.5}}
  else if(P.path.length)name='Walking…';
  A.classList.toggle('idle',!task);$('#aName').textContent=name;$('#aFill').style.width=clamp(p,0,1)*100+'%';
  // actives
  const key=S.party.join(',');if(key!==actKey){actKey=key;$('#actives').innerHTML=S.party.map(g=>`<button class="act" data-g="${g}" aria-label="${GRUBS[g].act.n}"><img src="${portrait(g)}" alt=""><div class="cd"></div><div class="lb">${GRUBS[g].act.n}</div></button>`).join('')}
  for(const b of $('#actives').children){const g=b.dataset.g,cd=S.cd[g]||0,G=GRUBS[g];b.querySelector('.cd').style.setProperty('--p',(cd/cdOf(g)*100)+'%');b.querySelector('.cd').textContent=cd>0?Math.ceil(cd):'';const rd=activeReady(g);b.classList.toggle('ready',rd);b.classList.toggle('off',!rd&&cd<=0)}
  GOAL=currentGoal();$('#goalTxt').textContent=(GOAL.home?'🏠 ':'')+GOAL.t;const working=GOAL.o&&task&&(task.obj===GOAL.o||task.foe===GOAL.o);$('#goalGo').hidden=!GOAL.o||!!working;
  const want=new Set();if(GOAL.ui)want.add(GOAL.ui);if(curTip&&TIPS[curTip][2])want.add(TIPS[curTip][2]);
  for(const el of document.querySelectorAll('.pulse'))if(![...want].some(q=>el.matches(q)))el.classList.remove('pulse');
  for(const q of want){const el=document.querySelector(q);if(el&&!el.hidden)el.classList.add('pulse')}
  $('#tip').classList.toggle('top',!!B);$('#tip').classList.toggle('up',!!B&&!$('#brush').hidden);$('#surgeFill').style.width=(S.surge||0)+'%';$('#aFocus').hidden=!(task&&(task.type==='gather'||(task.type==='refine'&&task.obj.kind!=='circle')));if(B)bHUD();
  pumpTips();
  $('#pname').textContent=lv('summon')>=30?'Big Grug':lv('summon')>=15?'Warren Keeper':'Summongineer';
  const fighting=task&&task.type==='fight';const sb=$('#styles');sb.hidden=!fighting;
  if(fighting&&stylesKey!==S.style){stylesKey=S.style;sb.innerHTML=Object.entries(STYLES).map(([k,v])=>`<button class="${S.style===k?'on':''}" data-style="${k}">${v[0]} ${v[1]}</button>`).join('')}
  const boss=fighting&&task.foe.F.boss&&task.arrived;$('#bossbar').hidden=!boss;$('#goal').hidden=!!boss;
  if(boss){const f=task.foe;$('#bossFill').style.width=clamp(f.hp/f.F.hp,0,1)*100+'%';$('#bossTxt').textContent=f.alive?`${Math.ceil(Math.max(0,f.hp))} / ${f.F.hp}`:`returns in ${Math.ceil(f.resp)}s`}
  $('#grubBtn').classList.toggle('dot',false);
  document.querySelector('[data-sheet=bag]').classList.toggle('dot',newBag);$('#playBtn').classList.toggle('dot',bountyReady());
}
