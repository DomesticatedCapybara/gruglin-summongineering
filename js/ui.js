// Gruglin Summongineering: The HTML UI: sheets, shop, bounties, goals, tips and the HUD.
// Classic script; all js/ files share one top-level scope (notes/code.md).
'use strict';
// Village input (drag, pinch, tap) lives in js/hub.js.

/* =================== UI =================== */
let stylesKey='',dirtyUI=true,sheetMode=null,sheetArg=null,actKey='',bagSel=null;
// G4b: a toast leads with a drawn icon picked from its words (or given); the icon carries no text, so textContent stays the line
const TOAST_IC=[[/^Needs |needs |first\b/,'lock'],[/^Not enough|^Bought/,'bag'],[/Bounty/,'goal'],[/fainted/,'vitality'],[/needs a fight/,'hunt'],[/rebuilt/,'rebuilt']];
function toast(m,ic){const d=document.createElement('div');d.className='toast';d.textContent=m;if(!ic)for(const[r,k]of TOAST_IC)if(r.test(m)){ic=k;break}
  if(ic&&hasIcon(ic)){const i=document.createElement('i');i.className='ico bare';i.dataset.i=ic;i.dataset.s=18;i.setAttribute('aria-hidden','true');d.prepend(i)}$('#toasts').appendChild(d);setTimeout(()=>d.remove(),2600);while($('#toasts').children.length>3)$('#toasts').firstChild.remove()}
let bannerT=null;function banner(a,b){const el=$('#banner');el.querySelector('b').textContent=a;el.querySelector('span').textContent=b;el.classList.add('on');clearTimeout(bannerT);bannerT=setTimeout(()=>el.classList.remove('on'),2600)}
function showModal(html){$('#mBox').innerHTML=html;$('#modal').hidden=false}
function closeModal(){$('#modal').hidden=true}
const portraits={};
function portrait(g,size=96){const key=g+size;if(portraits[key])return portraits[key];const c=document.createElement('canvas');c.width=c.height=size;const x=c.getContext('2d');const s=size/52;
  const look=g==='player'?meLook():GRUBS[g].look;x.translate(size/2,size*.86);const sp=g!=='player';if(sp){spiritAura(x,0,-30*s,30*s);x.globalAlpha=.88}drawGruglin(x,0,sp?-4*s:0,s*(look.big?.8:1),{...look,spirit:sp,dir:1,moving:false,seed:1},0);return portraits[key]=c.toDataURL()}
const itemChip=(id,sm)=>hasIcon(id)?`<span class="it drawn${sm?' sm':''}">${icoHTML(id,sm?22:40)}</span>`:`<span class="it${sm?' sm':''}" style="--c:${ITEMS[id].c}">${ITEMS[id].i}</span>`;
const reqHTML=(cost)=>Object.entries(cost).map(([k,n])=>`<span class="${has(k,n)?'ok':'no'}">${itemChip(k,1)} ${S.bag[k]||0}/${n} ${ITEMS[k].n}</span>`).join('');
function openSheet(mode,arg){const tr=shBefore(mode,arg);sheetMode=mode;sheetArg=arg;if(mode==='bag')newBag=false;if(mode==='gruglins'){S.seen.openedGrubs=1;if(S.grubs.some(g=>!inParty(g)))tip('jobs')}if(mode==='delve')tip('delve');if(mode==='hunt'){NEWSK.delete('hunt');for(const k of COMBAT)NEWSK.delete(k)}if(mode==='sign'&&arg.kind==='burrow'&&arg.rid&&!R_(arg.rid))tip('restore');$('#sheet').hidden=false;$('#sheet').classList.toggle('page',!!HUB_SHEETS[mode]||mode==='play');renderSheet(true);dirtyUI=true;shIn(tr,mode)}
// G6: the sheet slides down, then hides (js/trans.js); hold (seconds): it stays still under a cover, then hides
function closeSheet(hold){sheetMode=null;dirtyUI=true;shOut(hold)}
function renderSheet(resetScroll){if(!sheetMode)return;const body=$('#shBody');const st=body.scrollTop;let title='',h='';
  if(HUB_SHEETS[sheetMode]){const r=HUB_SHEETS[sheetMode](sheetArg);title=r[0];h=r[1]}
  else if(sheetMode==='sign'){const o=sheetArg;title=o.rid&&R_(o.rid)?RESTORE[o.rid].n:o.label;h=signHTML(o)}
  else if(sheetMode==='play'){title='Play a board';S.seen.bounty=1;tip('bounty');if(task&&(task.type==='gather'||task.type==='fight'||(task.type==='refine'&&task.obj.kind!=='circle'&&!ITEMS[Object.keys(task.rec.out)[0]].gear)))h+=`<button class="btn" data-act="playNow" style="width:100%;margin-bottom:4px">🎲 Play a board for what you're doing now</button>`;h+=`<div class="sec">Bounties</div>${bountyHTML()}`;const kinds=knownFoes();h+=`<p class="small muted" style="margin:10px 2px 8px">Boards don't interrupt what your Summongineer is doing. Spirit Surge: <b style="color:var(--violet)">${Math.round(S.surge||0)}%</b> (your next board starts with spirits ${Math.round((S.surge||0)*.6)}% charged).</p>${kinds.length?'<div class="sec">Battles</div>':''}`;
    for(const k of kinds){const F=FOES[k];h+=`<div class="card"><div class="prow"><img src="${foePortrait(k)}" alt=""><div class="body"><div class="t" style="font-weight:800">${F.n} <span class="muted small">lv ${F.lvl}</span></div><div class="st3 small">${starStr(S.foeStars[k]||0)}${S.beaten[k]?' · auto-hunt unlocked':''}</div></div><button class="btn" data-act="battle" data-a="${k}">Battle</button></div></div>`}
    h+=`<div class="sec">Focus boards</div><p class="small muted" style="margin:0 2px 6px">Match this spot's tiles for a big haul. Stars give lasting Mastery: idle gathering there gets 10% faster per star.</p>`;
    h+=`<div class="sec">Workshop boards</div><p class="small muted" style="margin:0 2px 6px">No materials needed. Stars raise that recipe's Mastery: idle crafting gets 10% faster per star.</p>`;
    for(const[st,list]of Object.entries(RECIPES)){if(st==='circle')continue;for(const r of list){const o=Object.keys(r.out)[0];if(ITEMS[o].gear||lv(r.skill)<r.lvl||recHidden(r)||!skillShown(r.skill))continue;h+=`<div class="card"><div class="prow">${itemChip(o)}<div class="body"><div style="font-weight:800">${ITEMS[o].n}</div><div class="st3 small">${starStr(S.mastery['r_'+r.id]||0)} <span class="muted">${SKILLS[r.skill].n} · ${THEME[r.skill].mech}</span></div></div><button class="btn alt" data-act="craftB" data-a="${st}:${r.id}">Play</button></div></div>`}}
    const deepOnly=new Set(['elderroot','moonrock','troutspot','wisppatch']);
    for(const[k,N_]of Object.entries(NODES)){if(lv(N_.skill)<N_.lvl||(deepOnly.has(k)&&!deepFound())||!skillShown(N_.skill))continue;h+=`<div class="card"><div class="prow">${itemChip(N_.item)}<div class="body"><div style="font-weight:800">${N_.n}</div><div class="st3 small">${starStr(S.mastery[k]||0)} <span class="muted">${THEME[N_.skill].tgt} · ${THEME[N_.skill].mech}</span></div></div><button class="btn alt" data-act="focus" data-a="${k}">Focus</button></div></div>`}}
  else if(sheetMode==='shop'){title='Rummage Cart';S.seen.shop=1;tip('shop');h+=shopHTML()}
  else if(sheetMode==='bag'){title='Bag';h+=`<button class="btn alt" data-act="openShop" style="width:100%;margin-bottom:6px">🛒 Rummage Cart · ${S.bag.shiny||0} 🪙</button>`;
    h+=`<div class="sec">Equipped</div><div class="grid">${Object.entries(SLOTS).map(([s,n])=>{const e=equipped(s);return`<div class="cell">${e?itemChip(e):'<span class="it" style="--c:#2a352d;opacity:.5">–</span>'}<small>${e?ITEMS[e].n:n}</small></div>`}).join('')}</div>`;
    {const eq=Object.keys(SLOTS).map(sl=>[sl,equipped(sl)]).filter(x=>x[1]);h+=eq.length?`<div class="sec">Gear on the boards</div>${eq.map(([sl,id])=>`<div class="card small"><b>${icoHTML(id,20)} ${ITEMS[id].n}</b><div class="muted" style="margin-top:3px">${gearBoardText(sl,id)}</div></div>`).join('')}`:`<p class="small muted">Make gear at the Tinker Bench. Each piece enchants a tile type on match-3 boards.</p>`}
    const ids=Object.keys(S.bag).filter(k=>!ITEMS[k].gear||true);
    if(bagSel&&!S.bag[bagSel])bagSel=null;
    if(bagSel){const it=ITEMS[bagSel];h+=`<div class="sec">Item</div><div class="card"><div class="info">${itemChip(bagSel)}<div style="flex:1"><b>${it.n}</b> ×${S.bag[bagSel]}<div class="small muted">${itemDesc(bagSel)}</div></div>${it.heal?`<button class="btn" data-act="eat" data-a="${bagSel}">Eat</button>`:''}</div></div>`}
    h+=`<div class="sec">Items</div>`+(ids.length?`<div class="grid">${ids.map(k=>`<button class="cell${k===bagSel?' sel':''}" data-act="bagsel" data-a="${k}">${itemChip(k)}<span data-roll="bag:${k}">${S.bag[k]}</span><small>${ITEMS[k].n}</small></button>`).join('')}</div>`:`<p class="muted">Empty. Pick a skill in the village and tap Train to start gathering.</p>`)}
  else if(sheetMode==='gruglins'){title='Gruglins';h+=`<p class="small muted" style="margin:0 2px 8px">Party slots: ${S.party.length}/${partySlots()}${partySlots()<3?' (more slots open at Summongineering 12 and 24)':''}. Spirits in your party give their passive and an active button. The rest work jobs around Hollowburrow, even while you're away. Bond grows as spirits work with you; gift Shinies to speed it up.</p>`;
    for(const g of GRUB_ORDER){const G=GRUBS[g],own=S.grubs.includes(g);
      if(own){const ip=inParty(g),full=S.party.length>=partySlots(),sw=!ip&&full&&GOAL&&GOAL.swap===g?(inParty('chopsy')?'chopsy':S.party[0]):null;h+=`<div class="card${sw?' goal':''}"><div class="gcard"><img src="${portrait(g)}" alt=""><div style="flex:1;min-width:0"><div class="t">${G.n} <small>${G.title}</small>${goalMark(!!sw)}</div>
        <p style="font-style:italic" class="muted">${G.lore}</p><p><span class="tag p">PASSIVE</span>${G.passive}${bondLv(g)>1?` <span class="muted">(+${Math.round((pm(g)-1)*100)}% from bond)</span>`:''}</p><p><span class="tag a">ACTIVE</span>${icoHTML(GRUB_AB[g],15,'bare')} <b>${G.act.n}</b>: ${actD(g)} <span class="muted">(${cdOf(g)}s)</span></p>
        <p class="small" style="color:${emp(g)?'var(--gold)':'var(--mute)'}">${emp(g)?'Empowered':'At Bond 5'}: ${empD(g)}</p>${bondBar(g)}${ip?'':`<p class="small">🛠️ ${JOBS[g].d}, every ${Math.round(JOBS[g].t/(pm(g)*(R_('neighbors')?1.25:1)))}s</p>`}
        <div style="margin-top:8px">${sw?`<button class="btn" data-act="party" data-a="${g}" data-b="${sw}">Swap in for ${GRUBS[sw].n}</button>`:`<button class="btn ${ip?'alt':''}" data-act="party" data-a="${g}" ${!ip&&full?'disabled':''}>${ip?'Send to work':'Add to party'}</button>`} <button class="btn alt" data-act="gift" data-a="${g}" ${has('shiny',5)?'':'disabled'}>Gift 5 🪙</button></div></div></div></div>`}
      else h+=`<div class="card"><div class="gcard"><img src="${portraitSil()}" alt=""><div><div class="t">???</div><p class="muted">A faint presence. It can be called at the Circle with Summongineering ${G.lvl}.</p></div></div></div>`}}
  else if(sheetMode==='changelog'){title="What's new";h+=changelogHTML()}
  else if(sheetMode==='settings'){title='Settings';const seg=(key,opts)=>`<div class="seg">${opts.map(([v,n])=>`<button class="${S.set[key]===v?'on':''}" data-act="set" data-a="${key}" data-v="${v}">${n}</button>`).join('')}</div>`;
    h+=meRowHTML()+`<div class="sec">Sound effects</div>${seg('sound',[[true,'On'],[false,'Off']])}
      <div class="sec">Music</div>${seg('music',[[true,'On'],[false,'Off']])}<label class="mvol"><span>Volume</span><input type="range" id="mvol" min="0" max="100" step="5" value="${Math.round(S.set.mvol*100)}" aria-label="Music volume"><b id="mvolT">${Math.round(S.set.mvol*100)}%</b></label>
      <div class="sec">Tutorial tips</div>${seg('tips',[[true,'On'],[false,'Off']])}<div class="seg" style="margin-top:6px"><button data-act="replayTips">Replay all tips</button></div>
      <div class="sec">Guide</div><div class="seg"><button class="${guideOff()?'':'on'}" ${guideOff()?'disabled':''}>On</button><button class="${guideOff()?'on':''}" data-act="guideOff" id="guideOffBtn">Off</button></div><p class="small muted" style="margin:4px 2px 0">${guideOff()?'Every skill shows.':'The guide brings in one skill at a time. Off shows every skill now, and can\'t be undone.'}</p>
      <div class="sec">Vibration</div>${seg('haptic',[[true,'On'],[false,'Off']])}<p class="small muted" style="margin:4px 2px 0">Works on Android phones. iPhone browsers don't allow vibration.</p>
      <div class="sec">Board speed</div>${seg('bspeed',[[1,'Normal'],[1.5,'Fast'],[2.2,'Turbo']])}
      <div class="sec">Board effects</div>${seg('fx',[['full','Full'],['calm','Calm']])}<p class="small muted" style="margin:4px 2px 0">Calm turns off screen shake and flashes and shortens flying icons.</p>
      <div class="sec">Install</div><p class="small muted" style="margin:0 2px">On iPhone: open the game in Safari, tap Share, then Add to Home Screen. On Android: open the browser menu and tap Install app or Add to Home screen. Installed from your GitHub page, the game also works offline.</p>
      <div class="sec">Graphics</div>${seg('lite',[[false,'Full'],[true,'Lite (faster)']])}
      <div class="sec">Preview frame (for testing on a computer)</div>${seg('frame',[['off','Off'],['duo','iPhone Duo (open)'],['fold','Duo closed 466×590'],['foldt','Duo closed 466×678'],['thin','Narrow 280×653'],['max','iPhone 13 Pro Max']])}
      <div class="sec">Camera</div><div class="seg"><button data-act="zoom" data-a="-1">Zoom out</button><button data-act="zoom" data-a="0">Reset</button><button data-act="zoom" data-a="1">Zoom in</button></div><p class="small muted">You can also pinch to zoom.</p>
      ${TEST?`<div class="sec">Dev (test mode only)</div><div class="seg"><button data-act="devDelve">Open a delve</button></div>`:''}
      <div class="sec">What's new</div><div class="seg"><button data-sheet="changelog">What's new in v${VERSION}</button></div>
      <div class="sec">Move your save between devices</div><p class="small muted" style="margin:0 0 6px">Copy this code on one device and paste it on the other, then tap Load.</p><textarea id="saveCode">${esc(exportSave())}</textarea>
      <div class="seg" style="margin-top:6px"><button data-act="copySave">Copy code</button><button data-act="loadSave">Load pasted code</button></div>
      <div class="sec">Danger zone</div><button class="btn alt" data-act="reset" id="resetBtn">Start over</button>
      <p class="small muted">Gruglin Summongineering v${VERSION}. Progress saves on this device automatically.</p>`}
  if(sheetMode==='skill'&&SKILLS[sheetArg])$('#shTitle').innerHTML=icoHTML(sheetArg,24)+' '+esc(SKILLS[sheetArg].n);else $('#shTitle').textContent=title;body.innerHTML=h;body.scrollTop=resetScroll?0:st;rewardScan(body)}
let silURL=null;function portraitSil(){if(silURL)return silURL;const c=document.createElement('canvas');c.width=c.height=96;const x=c.getContext('2d');x.translate(48,82);drawGruglin(x,0,0,96/52,{skin:'#1b271f',body:'#1b271f',dir:1,seed:1},0);x.globalCompositeOperation='source-atop';x.fillStyle='#0f1612';x.fillRect(-60,-90,120,100);return silURL=c.toDataURL()}
/* ---------- bounty board ---------- */
// the foes the player knows: the guide brings in Hollowburrow's in order (D4, foeShown in js/guide.js)
function knownFoes(){return['mudslug','thornback','grubcrab'].filter(foeShown).concat(deepFound()?['bramblewolf','rotstump','oldgnarl']:[])}
function newBounty(){const types=[];const foes=knownFoes().filter(k=>FOES[k].lvl<=combatLvl()+4||S.beaten[k]);const nodes=Object.entries(NODES).filter(([k,N_])=>lv(N_.skill)>=N_.lvl&&!(DEEP_ONLY.has(k)&&!deepFound())&&skillShown(N_.skill));
  const fsk=pick(['woodcut','mining','fishing','forage'].filter(k=>nodes.some(([,N_])=>N_.skill===k))),el=SKEL[fsk];if(fsk)types.push({ty:'focusEl',el,sk:fsk,goal:ri(6,10)*5,d:`Collect ${'{g}'} ${THEME[fsk].tgt} on one ${SKILLS[fsk].n} Focus board`});
  if(foes.length){const k=pick(foes);types.push({ty:'win',k,goal:ri(2,4),d:`Win ${'{g}'} battles against ${FOES[k].n}s`});types.push({ty:'star3',k,goal:1,d:`Win a battle against a ${FOES[k].n} with 3 stars`});if(FOES[k].lvl<=combatLvl())types.push({ty:'nodmg',k,goal:1,d:`Beat a ${FOES[k].n} without taking any damage`})}
  types.push({ty:'combo',goal:ri(3,5),d:`Make a ×${'{g}'} combo on any board`},{ty:'specials',goal:ri(3,5),d:`Set off ${'{g}'} specials in one board`},{ty:'lucky',goal:ri(2,3),d:`Collect ${'{g}'} Lucky Finds`});
  if(nodes.length){const[k,N_]=pick(nodes);types.push({ty:'collect',item:N_.item,goal:ri(4,8)*10,d:`Gather ${'{g}'} ${ITEMS[N_.item].n}`})}
  const ref=[];for(const list of Object.values(RECIPES))for(const r of list)if(lv(r.skill)>=r.lvl&&!ITEMS[Object.keys(r.out)[0]].gear&&r.skill!=='summon'&&!recHidden(r)&&skillShown(r.skill))ref.push(r);if(ref.length){const r=pick(ref),o=Object.keys(r.out)[0];types.push({ty:'collect',item:o,goal:ri(2,5)*5,d:`Make ${'{g}'} ${ITEMS[o].n}`})}
  const used=new Set(S.bounties.map(b=>b.ty+(b.k||b.el||b.item||'')));const opts=types.filter(t=>!used.has(t.ty+(t.k||t.el||t.item||'')));const b=pick(opts.length?opts:types);
  const tier=1+Math.floor(combatLvl()/10);const mats=[['ember',1],['grubcharm',3],['thornsigil',2],['copperbar',5],['ironbar',4],['wispcharm',1]].filter(([k])=>S.got[k]||k==='ember'||k==='grubcharm');const m=pick(mats);
  b.rw={shiny:ri(6,12)*tier};b.rw[m[0]]=m[1]*(m[0]==='ember'?1:tier);b.prog=0;b.d=b.d.replace('{g}',b.goal);b.id=Math.random();return b}
const pick=a=>a[Math.floor(Math.random()*a.length)];
/* ---------- Rummage Cart (Shinies shop) ---------- */
const ROBES={violet:['Royal Violet','#5b3f8c'],moss:['Moss Green','#3f6b34'],ember:['Ember Red','#8a2f2a'],night:['Midnight Blue','#2a3f6e'],gold:['Gilded','#a8822a']};
const AURAS={pale:['Pale Blue','170,230,255'],gold:['Warm Gold','255,215,120'],rose:['Rose','255,160,200'],verdant:['Verdant','160,255,150'],violet:['Starlight','200,170,255']};
const robeCol=()=>(ROBES[S.cos.robe]||ROBES.violet)[1];
const auraRGB=()=>(AURAS[S.cos.aura]||AURAS.pale)[1];
// Your Gruglin's look (C1, PLAN_character.md): S.me={name,look,st,skin}. look g (she), b (he) or t (they, today's look);
// st is the style inside the look, the first one listed is its default. Each style has its own signature outline.
const PSKINS={moss:['Moss','#7fbf4d'],fern:['Fern','#a8d66c'],bog:['Bog','#5b8c38'],lichen:['Lichen','#8fa87a']};
const PLOOKS={g:{braids:'Braids',bow:'Bow',hood:'Flower hood'},b:{brow:'Bushy brow',floppy:'Floppy hat',chunky:'Chunky'},t:{cone:"Today's look"}};
// the look to draw: S.me with every field checked, today's look while S.me is null
function meOf(){const m=S.me||{},look=PLOOKS[m.look]?m.look:'t',st=PLOOKS[look][m.st]?m.st:Object.keys(PLOOKS[look])[0];return{name:m.name||'',look,st,skin:PSKINS[m.skin]?m.skin:'moss'}}
// the drawGruglin options for you, used by every place you are drawn (village, skill scenes, delve map, portraits)
function meLook(extra){const m=meOf();return{skin:PSKINS[m.skin][1],body:robeCol(),player:1,pres:m.look,st:m.st,...extra}}
// change your look (the C2 card and test mode): redraws every portrait
function setMe(m){S.me=Object.assign({},S.me,m);S.me=meOf();S.meAsk=0;for(const key in portraits)delete portraits[key];actKey='';dirtyUI=true;save()}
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
  ...Object.entries(ROBES).filter(([k])=>k!=='violet').map(([k,[n,c]])=>({sec:'Style',id:'robe_'+k,n:n+' robe',i:'🧥',col:c,p:k==='gold'?60:30,d:()=>`A new robe color for ${esc(meWho())}.`,kind:'robe',v:k})),
  ...Object.entries(AURAS).filter(([k])=>k!=='pale').map(([k,[n,c]])=>({sec:'Style',id:'aura_'+k,n:n+' glow',i:'✨',col:`rgb(${c})`,p:25,d:'A new glow for your spirits.',kind:'aura',v:k}))];
function shopHTML(){let h=`<p class="small muted" style="margin:0 2px 8px">Nana Rummage never stopped trading, even after she passed on. She takes Shinies for nearly anything. You have <b style="color:var(--gold)">${S.bag.shiny||0} 🪙</b>.</p>`;
  const armed=[];if(S.boost.tonic)armed.push(`🧪 Focus Tonic ×${S.boost.tonic}`);if(S.boost.brew)armed.push(`🍺 Battle Brew ×${S.boost.brew}`);if(S.luckyT>0)armed.push(`🍀 Lucky Charm ${Math.ceil(S.luckyT/60)} min`);
  if(armed.length)h+=`<div class="card small">Ready to use: ${armed.join(' · ')}<div class="muted">Boosts are used automatically on your next matching board.</div></div>`;
  let sec='';for(const it of SHOP){if(it.id==='brew'&&!huntShown())continue;if(it.sec!==sec){sec=it.sec;h+=`<div class="sec">${sec}</div>`}
    const owned=(it.kind==='up'&&S.up[it.id])||((it.kind==='robe'||it.kind==='aura')&&S.owned[it.id]);const wearing=(it.kind==='robe'&&S.cos.robe===it.v)||(it.kind==='aura'&&S.cos.aura===it.v);
    const btn=it.kind==='up'&&owned?`<button class="btn alt" disabled>Owned</button>`:(it.kind==='robe'||it.kind==='aura')&&owned?`<button class="btn ${wearing?'':'alt'}" data-act="wear" data-a="${it.id}">${wearing?'Wearing':'Wear'}</button>`:`<button class="btn" data-act="buy" data-a="${it.id}" ${has('shiny',it.p)?'':'disabled'}>${it.p} 🪙</button>`;
    h+=`<div class="card"><div class="prow"><span class="it" style="--c:${it.col||'#3a4a3d'}">${it.i}</span><div class="body"><div style="font-weight:800">${it.n}</div><div class="small muted">${typeof it.d==="function"?it.d():it.d}</div></div>${btn}</div></div>`}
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
function signHTML(o){let h=`<p style="margin-top:0">${esc(o.d)}</p>`;
  if(o.kind==='burrow'&&o.rid){const B=RESTORE[o.rid];
    if(R_(o.rid))h+=`<div class="card"><b>${B.n}</b> <span class="muted small">(restored)</span><div class="small" style="margin-top:4px">${B.d}</div></div><p class="small muted">Warm light spills from the window again. Hollowburrow feels a little less empty.</p>`;
    else{const lok=lv(B.req[0])>=B.req[1],can=lok&&Object.entries(B.cost).every(([k,n])=>has(k,n));
      h+=`<div class="card"><div class="t" style="font-weight:800">Restore as the ${B.n}</div><div class="small" style="margin:4px 0">${B.d}</div>
      <div class="req"><span class="${lok?'ok':'no'}">${icoHTML(B.req[0],16)} ${SKILLS[B.req[0]].n} ${B.req[1]}</span>${reqHTML(B.cost)}</div>
      <div style="margin-top:8px"><button class="btn" data-act="restore" ${can?'':'disabled'}>Restore</button></div></div>`}}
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
  for(const[nk,n]of Object.entries(NODES))if(n.skill===k&&!nodeHidden(nk))c(n.lvl,n.n);for(const list of Object.values(RECIPES))for(const r of list)if(r.skill===k&&!recHidden(r))c(r.lvl,ITEMS[Object.keys(r.out)[0]].n);
  if(k==='summon')for(const G of Object.values(GRUBS))c(G.lvl,'call a new Gruglin spirit');return best?`${best[1]} at ${best[0]}`:''}
document.addEventListener('click',e=>{const st=e.target.closest('[data-style]');if(st){S.style=st.dataset.style;stylesKey='';dirtyUI=true;if(sheetMode==='hunt')renderSheet();return}const b=e.target.closest('[data-act],[data-sheet]');if(!b)return;
  if(b.dataset.sheet){const m=b.dataset.sheet;if(sheetMode===m)closeSheet();else openSheet(m);return}
  const a=b.dataset.a;switch(b.dataset.act){
    case'openSk':openSkill(a);break;
    case'trayOpen':trayOpen=true;trayKey='';renderTray();break;
    case'trainN':trainNode(a);renderSheet();break;
    case'trainR':{const[st,id]=a.split(':');trainRecipe(st,id);renderSheet();break}
    case'stopT':stopTask();renderSheet();break;
    case'hunt':huntFoe(a);renderSheet();break;
    case'playNow':closeSheet();playNow();break;
    case'lore':{const o=OBJ.find(o=>o.kind===a);openSheet('sign',o||{kind:a,label:"Fernwhisk's waystation",d:'A tiny lean-to of bark and string. Maps of the Deepwood are pinned inside, the last one half-finished. Each is signed with a careful little "F". Something here still feels warm.'});break}
    case'summon':callSpirit(a);break;
    case'closeModal':closeModal();if(S.intro&&S.hubNews)showHubNews();break;
    case'bagsel':bagSel=a;renderSheet();break;
    case'eat':{const it=ITEMS[a];if(S.hp>=maxHP()){toast('You are already at full HP');break}take(a);const h0=S.hp;S.hp=Math.min(maxHP(),S.hp+healOf(a));sfx('eat');numPopAt(b,'+'+Math.round(S.hp-h0)+' HP','heal');renderSheet();break}
    case'party':{if(inParty(a))S.party=S.party.filter(x=>x!==a);else if(S.party.length<partySlots())S.party.push(a);else if(b.dataset.b&&inParty(b.dataset.b)){S.party=S.party.map(x=>x===b.dataset.b?a:x);toast(`${GRUBS[a].n} joins your party. ${GRUBS[b.dataset.b].n} goes to work in Hollowburrow.`)}dirtyUI=true;actKey='';renderSheet();save();break}
    case'set':{let v=b.dataset.v;v=v==='true'?true:v==='false'?false:(v!==''&&!isNaN(+v)?+v:v);S.set[b.dataset.a]=v;resize();renderSheet();save();musicSync();break}
    case'zoom':hubZoom(+a);break;
    case'copySave':{const t=$('#saveCode');t.select();try{navigator.clipboard.writeText(t.value).then(()=>toast('Save code copied'),()=>{document.execCommand('copy');toast('Save code copied')})}catch(err){document.execCommand('copy');toast('Save code copied')}break}
    case'loadSave':{const v=$('#saveCode').value.trim();try{const d=JSON.parse(decodeURIComponent(escape(atob(v))));if(!d.xp)throw 0;store.set(SAVEKEY,JSON.stringify(d));location.reload()}catch(err){toast("That code didn't work")}break}
    case'reset':{if(b.dataset.armed){store.del(SAVEKEY);skipSave=true;location.reload()}else{b.dataset.armed=1;b.textContent='Tap again to erase everything';}break}
    case'begin':closeModal();S.intro=true;S.meAsk=2;save();openMe('new');break; // the Who are you? card (js/me.js) gives the first tip
    case'awayGo':closeModal();GOAL=currentGoal();goalGo();break;
    case'hubNews':closeModal();delete S.hubNews;save();tip('hub');break;
    case'battle':openBattle(a);break;
    case'focus':openFocus(a);break;
    case'craftB':{const[st,id]=a.split(':');openCraft(st,id);break}
    case'bAgain':{const k=B.kind;bClose();openBattle(k);break}
    case'bAgainF':{const k=B.node;bClose();openFocus(k);break}
    case'bAuto':{const k=B.kind;bClose();huntFoe(k);break}
    case'bDone':bClose();break;
    case'devDelve':openDelve();break; // test mode only; players come in through the door (D3)
    case'delveGo':enterDelve();break;case'delveDrop':dropDelve();break;
    case'dDeeper':dDeeper();break;case'dHome':dHome();break;case'dOut':dStepOut();break;case'dGiveUp':closeModal();if(D)dEnd('leave');break;case'dBoon':dBoonPick(a);break;
    case'buy':buyShop(a);renderSheet();break;
    case'wear':wear(a);renderSheet();break;
    case'openShop':openSheet('shop');break;
    case'claimB':{const b=S.bounties[+a];if(!b||b.prog<b.goal)break;for(const[k,n]of Object.entries(b.rw))give(k,n,null,null,true);addXP('summon',20);S.bounties.splice(+a,1);fillBounties();toast('Bounty claimed!');sfx('summon');renderSheet();save();break}
    case'rerollB':{if(!has('shiny',3))break;take('shiny',3);S.bounties[+a]=newBounty();renderSheet();break}
    case'guideOff':if(guideOff())break;showModal(`<h1><small>Guide</small>Show every skill now?</h1><p>Every skill and place shows at once, and goals move on to calling spirits. You can't hide them again.</p><button class="btn" data-act="guideOffYes">Show everything</button> <button class="btn alt" data-act="closeModal">Keep the guide</button>`);break;
    case'guideOffYes':closeModal();guideTurnOff();toast('Every skill shows now');sfx('level');renderSheet();break;
    case'replayTips':S.tips={};S.set.tips=true;tipQ=[];toast('Tips will show again as you play');renderSheet();break;
    case'restore':restoreBurrow(sheetArg.rid);break;
    case'clearRoot':clearRootway();renderSheet();break;
    case'burrow':S.seen.burrow=1;openSheet('sign',burrowSign(a));break;
    case'mapGo':mapGo(a);break;
    case'gift':{if(!has('shiny',5))break;take('shiny',5);addBond(a,20);sfx('active');renderSheet();break}
  }});
$('#shClose').addEventListener('click',closeSheet);
// Settings -> Music volume slider: the level follows the finger, the save happens on release (PLAN_music.md)
$('#shBody').addEventListener('input',e=>{if(e.target.id!=='mvol')return;S.set.mvol=clamp(+e.target.value/100,0,1);$('#mvolT').textContent=Math.round(S.set.mvol*100)+'%';musicSync()});
$('#shBody').addEventListener('change',e=>{if(e.target.id==='mvol')save()});
$('#brush').addEventListener('click',()=>{unlockAudio();bRush()});
$('#bquit').addEventListener('click',()=>{if(!B)return;if(B.done){bClose();return}if(B.mode==='focus')bFocusEnd();else if(B.won)bWin();else bClose()}); // a won battle still pays out if ✕ is tapped during the knockout
$('#bspirits').addEventListener('click',e=>{const b=e.target.closest('[data-bsp]');if(b)bUseSpirit(b.dataset.bsp)});
$('#aFocus').addEventListener('click',e=>{e.stopPropagation();if(task&&task.type==='refine'&&task.obj.kind!=='circle'){openCraft(task.obj.kind,task.rec.id);return}if(task&&task.type==='gather')openFocus(task.obj.kind)});
$('#gearBtn').addEventListener('click',()=>sheetMode==='settings'?closeSheet():openSheet('settings'));
$('#aStop').addEventListener('click',()=>stopTask());
$('#trayH').addEventListener('click',()=>{trayOpen=!trayOpen;trayKey='';renderTray()});
// G7: short, wide and narrow screens. Sizes come from #app (so the preview frames work too), never from a device list.
// short: under 700 px tall; wide: height under 1.15x the width (a side column in a delve: on the Duo's 466x590 a bottom
// strip leaves more map than a column, so the plan's 1.4 moved down); narrow: under 320 px wide;
// broad: 430 px wide or more (the short tray fits two groups a row). resize() calls it; Safari's bars come and go
// through visualViewport, so those resizes are debounced.
const LAYOUT={short:700,wide:1.15,narrow:320,broad:430};
function layoutClass(){const w=W||innerWidth,h=H||innerHeight,b=document.body.classList;
  b.toggle('short',h<LAYOUT.short);b.toggle('wide',h/w<LAYOUT.wide);b.toggle('narrow',w<LAYOUT.narrow);b.toggle('broad',w>=LAYOUT.broad)}
let layoutT=0;function layoutSoon(){clearTimeout(layoutT);layoutT=setTimeout(()=>resize(),150)}
if(window.visualViewport)visualViewport.addEventListener('resize',layoutSoon);
// Go: where the goal leads (the goal bar's Go, the idle "What now? ›", the village goal pin, the away summary's Next)
function goalGo(G_=GOAL){const g=G_&&G_.go;if(!g)return;if(g.sk)openSkill(g.sk);else if(g.sheet)openSheet(g.sheet);else if(g.burrow)hubAct({burrow:g.burrow});else if(g.ui){const b=$(g.ui);if(b)b.click()}}
$('#goal').addEventListener('click',e=>{if(e.target.id==='goalGo'){goalGo();return}$('#goal').classList.toggle('min')});
$('#action').addEventListener('click',e=>{if(task||e.target.closest('button'))return;GOAL=currentGoal();if(GOAL.go){sfx('tap');goalGo()}});
$('#tipOk').addEventListener('click',dismissTip);
$('#tipOff').addEventListener('click',()=>{S.set.tips=false;tipQ=[];dismissTip();toast('Tips off. Turn them back on in Settings.')});
$('#actives').addEventListener('click',e=>{const b=e.target.closest('.act');if(b)useActive(b.dataset.g)});

function nearestObj(f){let b=null,bd=1e9;for(const o of OBJ)if(f(o)){const d=Math.hypot(o.x-P.x,o.y-P.y);if(d<bd){bd=d;b=o}}return b}
function nearestFoe(k){let b=null,bd=1e9;for(const f of foes)if(f.kind===k){const d=Math.hypot(f.x-P.x,f.y-P.y)+(f.alive?0:50);if(d<bd){bd=d;b=f}}return b}
const kindObj=k=>nearestObj(o=>o.kind===k);
// The goal bar's goal: currentGoal() in js/guide.js (PLAN_guide.md).
let GOAL={t:''};
/* ---------- first-time tips ---------- */
const TIPS={
  hub:['Welcome to Hollowburrow','Pick a skill from the tray at the bottom to open its page. Train works on something idly; 🎲 Focus plays a board for a burst. Drag the village to look around, pinch to zoom, and tap a hut or the Circle to open it. Your goal sits at the top, and Go takes you there.','#tray'],
  gather:['Working keeps going','You keep at it until you pick something else. You can close the game: work carries on while you\'re away, for up to 8 hours.'],
  bag:['Your Bag','Everything you gather goes into your Bag. A gold dot on the Bag button means something new is inside.','[data-sheet=bag]'],
  level:['Level up!','Skills level as you use them. Higher levels work faster and unlock new trees, rocks, fish and recipes. Each skill\'s page shows what unlocks next. At level 5 a skill rebuilds its building in the village.','#tray'],
  fight:['Fights are automatic','You and your foe trade blows on your own. You eat food automatically below 45% HP. Pick a style at the bottom right: Stab trains Attack, Bash trains Strength, Guard trains Defense.','#styles'],
  food:['Running low?','You have no food. Catch Mudfish (Fishing) and cook them (Cooking). Food in your Bag heals you automatically mid-fight.'],
  faint:['Fainting is fine','When your HP runs out, the Circle pulls you home with full HP. You never lose items.'],
  spirit:['Your first spirit','Spirits in your party give a passive bonus all the time. Tap the spirit\'s button at the bottom left to use its active ability, then wait for the cooldown.','#actives'],
  jobs:['Spirits at work','Spirits who aren\'t in your party work a job around Hollowburrow and bring you materials, even while you\'re away. Swap spirits in the Gruglins menu.','#grubBtn'],
  bond:['Bond','Spirits build bond as they work with you. Each bond level makes their passive stronger and their cooldown shorter. At bond 5 their active is empowered. Gift Shinies to speed it up.'],
  shiny:['Shinies!','Gruglins love anything that glitters. Shinies help restore burrows, and you can gift them to spirits to build bond.'],
  gear:['New gear','Tools and gear equip themselves as soon as you make them, and your best piece in each slot is used. Each piece also enchants a tile type on match-3 boards. The Bag shows what each one does.','[data-sheet=bag]'],
  restore:['Restoring Hollowburrow','Each empty burrow can be rebuilt into a building with a lasting bonus. Gather what it lists, then tap Restore.'],
  deep:['The Deepwood','The Deepwood is on your Map now. Its trees, rocks and fish show on the skill pages, and its creatures in Hunt. They hit hard, so bring food. If you faint, you wake up at the Circle at home.','#menu [data-sheet=map]'],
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
  lucky:['A Lucky Find!','Something glints by your Gruglin in the village. Tap it before it fades for Shinies, Surge and a little extra loot.'],
  rebuild:['Rebuilding Hollowburrow','When a skill reaches level 5, its building in the village is rebuilt, and at level 20 it is upgraded. Spirits you call back move into their own building once it stands, and work from there.'],
  delve:['Delving','Delves are runs down through the burrows for Burrowglass, Shinies and supplies, with a bonus for your first full clear. Everything banked at a staircase is yours to keep: fainting only loses what you found on that floor. Step out any time with ✕, and the delve waits at the door.'],
  glass:['Burrowglass gear','You have enough Burrowglass to make delve gear at the Tinker Bench. Every Burrowglass piece you own also adds 10 steps of light to your lantern.'],
  away:['Welcome back','While you were away, your current task and your spirits\' jobs kept going. Restoring the Spirit Hearth extends away-time to 12 hours.'],
};
// TIPS_Q: a tip's text before the guide's combat reveal (PLAN_guide.md: nothing names fights before it); meTip() picks it.
const TIPS_Q={gearboard:['Your gear is on the board','Glowing tiles with an item badge are enchanted by your gear: on Focus boards, that skill\'s tool enchants the tiles you\'re collecting. Match one to set off its effect. Better gear enchants more tiles.']};
let tipQ=[],curTip=null;
function tip(id){if(OFF||!S.set.tips||!(TIPS[id]||voiceStep(id))||(S.tips||{})[id]||curTip===id||tipQ.includes(id))return;tipQ.push(id)}
const BOARD_TIPS=new Set(['combo','foeread','rush','fb_smelt','fb_cooking','fb_carpentry','fb_tinker','fb_woodcut','fb_mining','fb_fishing','fb_forage','battle','specials','autohunt','focus','gearboard','trick_thornback','trick_grubcrab','trick_bramblewolf','trick_rotstump','trick_oldgnarl']);
function pumpTips(){if(D&&!B){if(curTip&&!$('#tip').hidden){tipQ.unshift(curTip);curTip=null;$('#tip').hidden=true}return} // held while the delve map is up (D3)
  if(curTip||!tipQ.length||!$('#modal').hidden)return;const i=B?tipQ.findIndex(q=>BOARD_TIPS.has(q)):0;if(i<0)return;const vs=voiceStep(tipQ[i]);if(vs&&(lvNow||$('#lvup')||$('#banner').classList.contains('on')))return; // a voice waits for the banner and level-ups
  curTip=tipQ.splice(i,1)[0];const[t,d]=vs?voiceTip(curTip):meTip(curTip);$('#tipT').textContent=t;$('#tipD').textContent=d;
  const ic=$('#tipI'),ik=vs?vs.who:'';if(ic.dataset.k!==ik){ic.dataset.k=ik;ic.innerHTML=!vs?'💡':vs.who==='circle'?icoHTML('summon',30):`<img src="${portrait(vs.who)}" alt="">`}
  $('#tip').classList.toggle('voice',!!vs);$('#tip').setAttribute('aria-label',vs?t+' says':t);$('#tip').hidden=false;feelTipShown();if(vs)sfx(vs.who==='circle'?'hhum':'hchime',vs.who);else sfx('tip')}
function dismissTip(){if(!curTip)return;S.tips=S.tips||{};S.tips[curTip]=1;curTip=null;$('#tip').hidden=true;save()}
function updateHUD(){
  const mh=maxHP();$('#hpFill').style.width=clamp(S.hp/mh,0,1)*100+'%';$('#hpTxt').textContent=`${Math.ceil(S.hp)} / ${mh}`;$('#cmb').textContent='Cb '+combatLvl();
  let bf='';if(S.buff.shield>0)bf+=`<span>${icoHTML('bubble',14,'bare')} ${S.buff.shield}</span>`;if(S.buff.over>0)bf+=`<span>${icoHTML('overclock',14,'bare')} ${Math.ceil(S.buff.over)}s</span>`;if(S.buff.wild>0)bf+=`<span>${icoHTML('wildcall',14,'bare')} ${Math.ceil(S.buff.wild)}s</span>`;{const bu=$('#buffs');if(bu.dataset.h!==bf){bu.dataset.h=bf;bu.innerHTML=bf}}
  GOAL=currentGoal();const A=$('#action'),what=!task&&!!GOAL.go;let name=what?'Resting · What now? ›':'Resting. Pick a skill to train.',p=0;A.classList.toggle('what',what);
  if(task){if(task.type==='gather'){const N_=NODES[task.obj.kind];name=`${SKILLS[N_.skill].i} ${N_.n}${REGION==='deep'?' · Deepwood':''}`;p=task.prog/N_.t}
    else if(task.type==='refine'){const r=task.rec,o=ITEMS[Object.keys(r.out)[0]];name=`${SKILLS[r.skill].i} Making ${o.n}`;p=task.prog/r.t}
    else if(task.type==='fight'){const f=task.foe;name=f.alive?`⚔️ Fighting ${f.F.n} · ${Math.ceil(Math.max(0,f.hp))}/${f.F.hp}`:`⚔️ ${f.F.n} returns in ${Math.ceil(f.resp)}s`;p=f.alive?task.prog:1-f.resp/10}
    else if(task.type==='restore'){name=`🔨 Restoring the ${RESTORE[task.obj.rid].n}…`;p=task.prog/5}
    else if(task.type==='summon'){name=`🔮 Calling ${GRUBS[task.g].n}'s spirit…`;p=task.prog/2.5}}
  A.classList.toggle('idle',!task);{const ik=!task?'':task.type==='gather'?NODES[task.obj.kind].skill:task.type==='refine'?task.rec.skill:task.type==='fight'?'hunt':task.type==='restore'?'rebuilt':task.type==='summon'?'summon':'',ai=$('#aIco');
    if(ai.dataset.k!==ik){ai.dataset.k=ik;ai.innerHTML=ik?icoHTML(ik,18):'';A.classList.toggle('drawn',!!ik);if(ik)A.style.setProperty('--aic',`url(${icoURL(ik,30)})`)}
    $('#aName').textContent=ik?name.slice(name.indexOf(' ')+1):name}A.style.setProperty('--p',clamp(p,0,1)*100+'%');A.dataset.ic=task?name.split(' ')[0]:'💤'; // G7: narrow screens show the icon in a ring
  $('#aFill').style.width=clamp(p,0,1)*100+'%';
  // actives
  const key=S.party.join(',');if(key!==actKey){actKey=key;$('#actives').innerHTML=S.party.map(g=>`<button class="act" data-g="${g}" aria-label="${GRUBS[g].act.n}"><img src="${portrait(g)}" alt=""><div class="cd"></div><div class="lb">${icoHTML(GRUB_AB[g],12,'bare')}${GRUBS[g].act.n}</div></button>`).join('')}
  for(const b of $('#actives').children){const g=b.dataset.g,cd=S.cd[g]||0,G=GRUBS[g];b.querySelector('.cd').style.setProperty('--p',(cd/cdOf(g)*100)+'%');b.querySelector('.cd').textContent=cd>0?Math.ceil(cd):'';const rd=activeReady(g);b.classList.toggle('ready',rd);b.classList.toggle('off',!rd&&cd<=0)}
  $('#goalTxt').textContent=GOAL.t;const working=goalWorking();$('#goalGo').hidden=!GOAL.go||!!working||(GOAL.go.sk&&sheetMode==='skill'&&sheetArg===GOAL.go.sk)||(GOAL.go.sheet&&sheetMode===GOAL.go.sheet);
  const want=new Set();if(GOAL.ui)want.add(GOAL.ui);if(curTip&&TIPS[curTip]&&TIPS[curTip][2])want.add(TIPS[curTip][2]);
  for(const el of document.querySelectorAll('.pulse'))if(![...want].some(q=>el.matches(q)))el.classList.remove('pulse');
  for(const q of want){const el=document.querySelector(q);if(el&&!el.hidden)el.classList.add('pulse')}
  $('#tip').classList.toggle('top',!!B);$('#tip').classList.toggle('up',!!B&&!$('#brush').hidden);$('#surgeFill').style.width=(S.surge||0)+'%';$('#aFocus').hidden=!(task&&(task.type==='gather'||(task.type==='refine'&&task.obj.kind!=='circle')));if(B)bHUD();
  if(S.guide&&S.guide.rv===undefined&&!guideOff())guideSync();revealPump();guideVoicePump();pumpTips(); // the reveal moment sees Hunt the same frame it shows
  $('#pname').textContent=lv('summon')>=30?'Big Grug':lv('summon')>=15?'Warren Keeper':'Summongineer';meTop();
  const fighting=task&&task.type==='fight';const sb=$('#styles');sb.hidden=!fighting;
  if(fighting&&stylesKey!==S.style){stylesKey=S.style;sb.innerHTML=Object.entries(STYLES).map(([k,v])=>`<button class="${S.style===k?'on':''}" data-style="${k}">${v[0]} ${v[1]}</button>`).join('')}
  const boss=fighting&&task.foe.F.boss&&task.arrived;$('#bossbar').hidden=!boss;$('#goal').hidden=!!boss;
  if(boss){const f=task.foe;$('#bossFill').style.width=clamp(f.hp/f.F.hp,0,1)*100+'%';$('#bossTxt').textContent=f.alive?`${Math.ceil(Math.max(0,f.hp))} / ${f.F.hp}`:`returns in ${Math.ceil(f.resp)}s`}
  {guideSync();const hs=huntShown(),hb=$('#huntBtn');if(hb.hidden===hs){hb.hidden=!hs;if(hs&&NEWSK.has('hunt'))hb.classList.add('popin')}hb.classList.toggle('isnew',NEWSK.has('hunt'));$('#cmb').hidden=!hs}
  $('#grubBtn').classList.toggle('dot',false);
  bagBadgeSync();levelPump();$('#playBtn').classList.toggle('dot',bountyReady());
  for(const b of $('#menu').children)b.classList.toggle('on',b.dataset.sheet===sheetMode||(b.dataset.sheet==='bag'&&sheetMode==='shop'));
  renderTray();
}
