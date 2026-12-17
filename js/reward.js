// Gruglin Summongineering: rewards you can see (PLAN_polish.md G2, notes/ui.md "Rewards you can see").
// Items fly to the Bag (flyToBag) and its badge counts them; numbers roll like an odometer (rollTo, rewardScan);
// XP bars ease and shine; a level-up is a moment (levelMoment): the big one (A) when something unlocks, a ribbon (B)
// otherwise. All cosmetic: gains are applied in give() and addXP() as before. Nothing runs while OFF (catch-up).
// Classic script; all js/ files share one top-level scope (notes/code.md).
'use strict';
const rwCalm=()=>S.set.fx==='calm';
const rwApp=()=>$('#app');
const rwBag=()=>document.querySelector('#menu [data-sheet=bag]');
// a point in #app's own coordinates (what absolutely placed effects use)
function rwPt(r,fy=.5){const a=rwApp().getBoundingClientRect();return{x:r.left-a.left+r.width/2,y:r.top-a.top+r.height*fy}}
function rwBump(el){if(!el||!el.animate)return;try{el.animate(rwCalm()?[{filter:'brightness(1.7)'},{filter:'none'}]:
  [{transform:'scale(1)'},{transform:'scale(1.16,.84)'},{transform:'scale(.94,1.08)'},{transform:'scale(1)'}],{duration:rwCalm()?220:300,easing:'ease-out'})}catch(e){}}

/* ---- counters that roll: one column of digits per place (an odometer); Calm sets the number with a blink ---- */
const ROLLV={};let rollSndT=0;
function rollTo(el,to,from){if(!el)return;to=String(to);from=from==null?(el.dataset.rv??el.textContent.trim()):String(from);el.dataset.rv=to;el.setAttribute('aria-label',to);
  if(from===to||OFF){el.textContent=to;return}
  const dn=parseFloat(to.replace(/[^\d.\-]/g,''))-parseFloat(from.replace(/[^\d.\-]/g,''));
  if(rwCalm()){el.textContent=to;try{el.animate([{filter:'brightness(1.9)'},{filter:'none'}],{duration:260})}catch(e){}return}
  // digits line up from the right; a column starts on the old digit in its place (0 where the old number was shorter)
  const fd=from.replace(/\D/g,'');let k=0;const nd=to.replace(/\D/g,'').length;
  el.textContent='';const o=document.createElement('span');o.className='odo';o.setAttribute('aria-hidden','true');const cols=[];
  for(const ch of to){if(/\d/.test(ch)){const c=document.createElement('span');c.innerHTML='<i>0</i><i>1</i><i>2</i><i>3</i><i>4</i><i>5</i><i>6</i><i>7</i><i>8</i><i>9</i>';
      const old=fd[fd.length-(nd-k)];c.style.transform=`translateY(${-(+(old||0))*1.15}em)`;cols.push([c,+ch]);k++;o.appendChild(c)}
    else{const s=document.createElement('b');s.textContent=ch;o.appendChild(s)}}
  el.appendChild(o);void o.offsetWidth;for(const[c,d]of cols)c.style.transform=`translateY(${-d*1.15}em)`;
  if(Math.abs(dn)>=5&&performance.now()-rollSndT>300){rollSndT=performance.now();sfx('roll',Math.abs(dn))}}
// after a sheet, the tray or a result box is drawn: [data-roll] numbers roll from the last value shown under that key,
// [data-xpb] bars ease from their last width with a shine, chips that just gained glow
const XPW={},RWGLOW={};
function rewardScan(root){if(!root||OFF)return;
  for(const el of root.querySelectorAll('[data-roll]')){const k=el.dataset.roll,v=el.textContent.trim(),from=el.dataset.from??ROLLV[k];ROLLV[k]=v;if(from!=null&&from!==v)rollTo(el,v,from)}
  for(const el of root.querySelectorAll('[data-xpb]')){const k=el.dataset.xpb,w=parseFloat(el.style.width)||0,p=XPW[k];XPW[k]=w;if(p!=null&&Math.abs(p-w)>.05)xpShine(el,p,w)}
  const t=performance.now();for(const el of root.querySelectorAll('.skc[data-a]'))if(t-(RWGLOW[el.dataset.a]||-1e9)<600)el.classList.add('glow')}
function xpShine(el,from,to){if(rwCalm()){try{el.animate([{filter:'brightness(1.8)'},{filter:'none'}],{duration:260})}catch(e){}return}
  el.classList.remove('xpgo','shine');el.style.width=(to<from?0:from)+'%';void el.offsetWidth;el.classList.add('xpgo','shine');el.style.width=to+'%';
  clearTimeout(el._sh);el._sh=setTimeout(()=>el.classList.remove('shine'),700)}
// addXP calls this: the tray chip glows, and an open skill page pops "+18 xp" over its level card
let xpPopT={};
function rwXP(sk,amt){if(OFF)return;RWGLOW[sk]=performance.now();const c=document.querySelector(`#trayB .skc[data-a="${sk}"]`);if(c){c.classList.remove('glow');void c.offsetWidth;c.classList.add('glow')}
  if(B||D||sheetMode!=='skill'||sheetArg!==sk||amt<1)return;const now=performance.now();if(now-(xpPopT[sk]||0)<350)return;xpPopT[sk]=now;
  const card=$('#shBody .lvc');if(card)numPopAt(card,'+'+Math.round(amt)+' xp','xp')}

/* ---- items fly to the Bag; the Bag's badge counts what arrived since you last looked (★ when something is new) ---- */
let bagNewN=0;const FLY=[];let flyLastT=-1e9;
const FLY_GAP=250,FLY_MAX=6; // at most 4 launches a second; a gain inside the gap merges into the last flight ("+3")
function bagBadge(){const b=rwBag();if(!b)return null;let s=b.querySelector('.bdg');if(!s){s=document.createElement('span');s.className='bdg';s.innerHTML='<em>★</em><span class="bn"></span>';b.appendChild(s)}return s}
function bagBadgeSync(){if(sheetMode==='bag'||sheetMode==='shop')bagNewN=0;const s=bagBadge();if(!s)return;const show=bagNewN>0||newBag;s.hidden=!show;s.classList.toggle('star',!!newBag);s.classList.toggle('num',bagNewN>0);
  const t=bagNewN>99?'99+':String(bagNewN),bn=s.querySelector('.bn');if(bagNewN>0&&bn.dataset.rv!==t){if(bn.dataset.rv&&bn.dataset.rv!=='99+'&&t!=='99+')rollTo(bn,t);else{bn.textContent=t;bn.dataset.rv=t}}
  bagLabel()}
function bagLabel(){const b=rwBag();b.setAttribute('aria-label','Bag'+(bagNewN?`, ${bagNewN>99?'99+':bagNewN} new item${bagNewN>1?'s':''}`:'')+(newBag?', something new':''))}
function bagCatch(n,landed){if(sheetMode!=='bag'&&sheetMode!=='shop')bagNewN+=n;bagBadgeSync();if(landed){const b=rwBag();rwBump(b);rwBump(bagBadge());sfx('bag')}}
// where a gain comes from on screen: an open skill page's vignette, else your Gruglin in the village (null: no flight)
function flySource(){if(sheetMode==='skill'){const v=$('#shBody canvas.vig');if(v){const r=v.getBoundingClientRect();if(r.width)return rwPt(r,.62)}return null}
  if(sheetMode)return null;return VME_S&&VME_S.x?{x:VME_S.x,y:VME_S.y}:null}
// give() calls this for every gain while the game is live
function flyToBag(id,n,quiet){if(OFF||!ITEMS[id])return null;const bag=rwBag(),br=bag&&bag.getBoundingClientRect();
  const src=!quiet&&!B&&!D&&!rwCalm()&&$('#modal').hidden&&br&&br.width?flySource():null;
  if(!src){bagCatch(n,!quiet&&!B&&!D&&br&&br.width>0);return null}
  const now=performance.now(),last=FLY[FLY.length-1];
  if(last&&(now-flyLastT<FLY_GAP||FLY.length>=FLY_MAX)){last.n+=n;last.lab.textContent='+'+last.n;last.lab.hidden=false;return last}
  if(now-flyLastT<FLY_GAP){bagCatch(n,true);return null}
  flyLastT=now;const to=rwPt(br,.45),el=document.createElement('div');el.className='rwfly';el.innerHTML=`${icoHTML(id,30)}<b hidden>+${n}</b>`;rwApp().appendChild(el);
  const f={id,n,el,lab:el.querySelector('b'),done:false};FLY.push(f);
  const mx=(src.x+to.x)/2+rnd(-30,30),my=Math.min(src.y,to.y)-70-rnd(0,40),D_=520+rnd(0,120),K=[];
  for(let s=0;s<=10;s++){const q=s/10,e=q*q*(3-2*q),x=(1-e)*(1-e)*src.x+2*(1-e)*e*mx+e*e*to.x,y=(1-e)*(1-e)*src.y+2*(1-e)*e*my+e*e*to.y;
    K.push({transform:`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%) scale(${(1.2-.55*e).toFixed(2)}) rotate(${Math.round(e*300)}deg)`,opacity:s?1:0})}
  el.style.transform=K[0].transform;try{el.animate(K,{duration:D_,easing:'linear',fill:'forwards'}).onfinish=()=>flyLand(f)}catch(e){}
  f.to=setTimeout(()=>flyLand(f),D_+400);return f}
function flyLand(f){if(f.done)return;f.done=true;clearTimeout(f.to);f.el.remove();const i=FLY.indexOf(f);if(i>=0)FLY.splice(i,1);bagCatch(f.n,true)}
function flyFlush(){for(const f of FLY.slice())flyLand(f)} // tests, and a hidden tab

/* ---- your Gruglin's cheer: two little hops in the village (none in Calm) ---- */
let VME_S=null,meCheerT=-1e9;
function meHop(){if(rwCalm())return 0;const t=(performance.now()-meCheerT)/1000;return t<0||t>.7?0:Math.abs(Math.sin(t/.35*Math.PI))*9*(1-t/.7)}

/* ---- the level-up moment: A (big) when something unlocks, B (a ribbon) otherwise; one at a time, never over a board ---- */
const LVQ=[];let lvNow=null;
// what a level opens, with an icon; the same filters as unlocksAt(), which names only what the player may know
function unlockList(sk,l){const r=[];for(const[nk,n]of Object.entries(NODES))if(n.skill===sk&&n.lvl===l&&!nodeHidden(nk))r.push({n:n.n,i:ITEMS[n.item].i,id:n.item});
  for(const list of Object.values(RECIPES))for(const x of list)if(x.skill===sk&&x.lvl===l&&x.lvl>1&&!recHidden(x)){const o=Object.keys(x.out)[0];r.push({n:ITEMS[o].n,i:ITEMS[o].i,id:o})}
  if(sk==='summon'){for(const[g,G]of Object.entries(GRUBS))if(G.lvl===l)r.push({n:`call ${G.n}'s spirit`,g});if(l===12)r.push({n:'a 3rd party slot',i:'➕'})}
  return r}
// addXP calls this when a skill goes from level a to b; two levels at once give one moment showing the top level
function levelMoment(sk,a,b){if(OFF)return;const un=[];for(let l=a+1;l<=b;l++)un.push(...unlockList(sk,l));
  const q=LVQ.find(x=>x.sk===sk);if(q){q.l=Math.max(q.l,b);q.un.push(...un)}else LVQ.push({sk,l:b,un});meCheerT=performance.now()}
const lvBlocked=()=>OFF||!!B||!!D||!$('#modal').hidden||$('#banner').classList.contains('on');
function levelPump(){if(lvNow||!LVQ.length||lvBlocked())return null;const m=LVQ.shift();m.kind=m.un.length?'A':'B';lvNow=m;meCheerT=performance.now();
  if(sheetMode==='skill'&&sheetArg===m.sk)rwBump($('#shBody .lvc'));if(m.kind==='A')lvBig(m);else lvRibbon(m);return m}
function lvDone(m){if(!m||lvNow!==m)return;clearTimeout(m.tm);const el=m.el;lvNow=null;if(!el)return;
  if(m.kind==='A'){el.classList.add('out');setTimeout(()=>el.remove(),200)}else{el.classList.remove('on');setTimeout(()=>el.remove(),rwCalm()?200:450)}}
const LV_SHAPE={woodcut:['splinter','#c8955a'],carpentry:['splinter','#c8955a'],mining:['chip','#a9b2bc'],smelt:['chip','#f0a050'],fishing:['drop','#5cc0f0'],cooking:['drop','#f2c14e'],forage:['leaf','#86dc5e'],summon:['star','#b98cff'],tinker:['chip','#ffd84f']};
function lvBig(m){const Sk=SKILLS[m.sk],L=document.createElement('div');L.id='lvup';L.setAttribute('role','dialog');L.setAttribute('aria-label',`${Sk.n} level ${m.l}`);
  const shown=m.un.slice(0,3),more=m.un.length-shown.length;
  L.innerHTML=`<div class="dim"></div><div class="rays"></div><div class="ring"></div><div class="stamp"><small>${icoHTML(m.sk,22)} ${esc(Sk.n)}</small><b>${m.l}</b><small class="lw">Level up!</small></div>
    <div class="unl"><small>Unlocked</small>${shown.map(u=>`<div class="u">${u.g?`<img src="${portrait(u.g)}" alt="">`:`<span class="ui">${u.id?icoHTML(u.id,30):u.i}</span>`}<span>${esc(u.n)}</span></div>`).join('')}${more>0?`<div class="mo">and ${more} more</div>`:''}</div>
    <div class="tapon">Tap to carry on</div>`;
  if(rwCalm())L.classList.add('calm');rwApp().appendChild(L);m.el=L;L.addEventListener('click',()=>lvDone(m));
  if(!rwCalm()){const[sh,col]=LV_SHAPE[m.sk]||['star','#ffd84f'],n=S.set.lite?12:26;
    for(let i=0;i<n;i++){const c=document.createElement('i');c.className='cf '+(i%3?sh:'star');c.style.background=i%3?col:'#ffe08a';L.appendChild(c);
      const a=Math.random()*Math.PI*2,v=110+Math.random()*150,dx=Math.cos(a)*v,dy=Math.sin(a)*v-90,r=Math.round(rnd(-540,540));
      try{c.animate([{transform:'translate(-50%,-50%) rotate(0deg)',opacity:1},{transform:`translate(calc(-50% + ${dx*.8}px),calc(-50% + ${dy*.6}px)) rotate(${r/2}deg)`,opacity:1,offset:.45},
        {transform:`translate(calc(-50% + ${dx}px),calc(-50% + ${dy+220}px)) rotate(${r}deg)`,opacity:0}],{duration:1400+Math.random()*500,easing:'cubic-bezier(.2,.7,.4,1)',fill:'forwards'})}catch(e){}}}
  sfx('levelA');m.tm=setTimeout(()=>lvDone(m),3000)}
function lvRibbon(m){const Sk=SKILLS[m.sk],r=document.createElement('div');r.id='lvrib';r.setAttribute('role','status');
  r.innerHTML=`${icoHTML(m.sk,34)}<div><small>${esc(Sk.n)}</small><b>${m.l}</b></div><div class="lw">Level<br>up!</div>`;if(rwCalm())r.classList.add('calm');
  rwApp().appendChild(r);m.el=r;r.addEventListener('click',()=>lvDone(m));void r.offsetWidth;r.classList.add('on');sfx('levelB');m.tm=setTimeout(()=>lvDone(m),2400)}
