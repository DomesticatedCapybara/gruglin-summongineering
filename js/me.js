// Gruglin Summongineering: the "Who are you?" card (PLAN_character.md C2, notes/ui.md "Who are you? card").
// Name your Gruglin and pick a look, style and skin. Shown after Begin on a new game, once on an old save (S.meAsk,
// with Keep as is), and from Settings -> You or a tap on your Gruglin in the village. setMe() (js/ui.js) saves it.
// Classic script; all js/ files share one top-level scope (notes/code.md).
'use strict';
const ME_MAX=14;
const ME_LOOKN={g:'Girl',b:'Boy',t:'Either'};
// pronouns (C3): pro('they') she/he/they, pro('them') her/him/them, pro('own') her/his/their, pro('owns'), pro('self'),
// and verb helpers for a "they" subject: pro('s') '' for they ("she hunts", "they hunt"), pro('is'), pro('has'), pro('was').
// look defaults to yours (meOf().look); the card passes its draft look. New third-person lines must use this.
const PRO={they:['she','he','they'],them:['her','him','them'],own:['her','his','their'],owns:['hers','his','theirs'],self:['herself','himself','themself'],
  s:['s','s',''],es:['es','es',''],is:['is','is','are'],has:['has','has','have'],was:['was','was','were']};
function pro(k,look){const i={g:0,b:1,t:2}[look||meOf().look];return PRO[k]?PRO[k][i==null?2:i]:''}
// your name, or the fallback words when there is none (raw text: esc() it for HTML, not for textContent)
const meName=()=>meOf().name;
const meWho=cap=>meName()||(cap?'Your Summongineer':'your Summongineer');
// the top bar (js/ui.js sets the rank in #pname): "Name · rank", the rank alone with no name
// #pcard is 170 px with a name; a very wide name widens it instead of being cut. When the rank does not fit whole
// beside the name, it moves to a small second line under it (.two) and shortens there only if it must.
let meTopK='';if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{meTopK=''});
function meTop(){const n=meName(),e=$('#pme'),pc=$('#pcard'),r=$('#pname'),k=n+'|'+r.textContent+'|'+$('#cmb').textContent;if(!e||k===meTopK)return;meTopK=k;
  e.textContent=n;e.hidden=!n;pc.classList.toggle('named',!!n);const w=pc.querySelector('.who');w.classList.remove('two');pc.style.minWidth='';
  if(!n)return;pc.style.minWidth=Math.ceil(e.getBoundingClientRect().width+($('#cmb').getBoundingClientRect().width||36)+30)+'px';
  if(r.scrollWidth>r.clientWidth+1)w.classList.add('two')}
// tip text with your name and pronouns (pumpTips in js/ui.js shows it with textContent)
function meTip(id){const[t,d]=(TIPS_Q[id]&&!huntShown()&&TIPS_Q[id])||TIPS[id],n=meName();if(!n)return[t,d];
  if(id==='hub')return[`${t}, ${n}`,d.replace('Train works on something idly',`Train puts ${n} to work idly`)];
  if(id==='autohunt')return[t,d.replace('your Summongineer can now hunt it on their own',`${n} can now hunt it on ${pro('own')} own`)];
  return[t,d]}
const meStName=(look,st)=>st==='cone'?'Cone hat':PLOOKS[look][st];
// random names: two halves, never a spirit's name or a rank title
const ME_NA=['Mug','Snib','Bog','Twig','Nob','Fen','Wort','Grizz','Tok','Zib','Plunk','Wib','Dob','Moss','Burr','Sprig','Nettle','Gub','Ploo','Snarf','Tib','Mulch','Pudd','Rook'];
const ME_NB=['wick','nose','grin','sprout','kin','let','bit','tuft','toes','root','muck','bottle','button','wump','sock','bucket','nibble','pocket','thistle','ears','pot','ble','gle','by'];
const meTaken=()=>[...Object.values(GRUBS).map(g=>g.n),'Summongineer','Warren Keeper','Big Grug'].map(n=>n.toLowerCase());
function meRoll(not){const tk=meTaken();for(let i=0;i<500;i++){const a=ME_NA[ri(0,ME_NA.length-1)],b=ME_NB[ri(0,ME_NB.length-1)];if(/[aeiou]$/i.test(a)&&/^[aeiou]/i.test(b))continue;
  const n=a+b;if(n.length<=12&&!tk.includes(n.toLowerCase())&&n!==not)return n}return'Mossbottle'}
// letters, spaces, ' and - only; no leading or double spaces; at most 14
const meClean=v=>String(v).replace(/[^\p{L}' -]/gu,'').replace(/\s{2,}/g,' ').replace(/^\s+/,'').slice(0,ME_MAX);
// '' when the name can be saved, else what to fix (never says whose name it is: no spoilers)
function meCheck(name){const n=meClean(name).trim();if(!n)return'Type a name, or tap 🎲 Roll.';if(!/\p{L}/u.test(n))return'A name needs a letter.';
  if(meTaken().includes(n.toLowerCase()))return'That name is taken. Try another.';return''}

let meD=null,meMode=''; // the draft {name,look,st,skin}; mode new (after Begin), ask (old save, once) or change
function openMe(mode){const m=meOf();meMode=mode;
  if(curTip&&!$('#tip').hidden){tipQ.unshift(curTip);curTip=null;$('#tip').hidden=true} // a showing tip waits for the card (pumpTips shows it again)
  meD=S.me?{...m,name:m.name||meRoll('')}:mode==='new'?{name:meRoll(''),look:'g',st:'braids',skin:'moss'}:{...m,name:meRoll('')};
  const kick=mode==='ask'?'New: you can have a name':mode==='new'?'A Gruglin of Hollowburrow':'Your Gruglin';
  showModal(`<div class="mecard" aria-label="Who are you?"><h1><small>${kick}</small>Who are you?</h1>
    <div class="merow"><canvas id="meCv" width="192" height="192" role="img" aria-label="Your Gruglin"></canvas>
      <div class="mefld"><label for="meName">Name</label>
        <div class="menr"><input id="meName" maxlength="${ME_MAX}" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="done" value="${esc(meD.name)}"><button class="btn alt" data-me="roll" aria-label="Random Gruglin name">🎲 Roll</button></div>
        <div class="mecnt"><span id="meMsg" role="status"></span><span id="meCnt"></span></div></div></div>
    <div class="mesec">Look</div><div class="seg meseg" id="meLook"></div>
    <div class="mesec">Style</div><div class="seg meseg" id="meSt"></div>
    <div class="mesec">Skin</div><div class="seg meseg meskins" id="meSkin"></div>
    <p class="mepro" id="mePro"></p>
    <div class="mefoot">${mode==='ask'?'<button class="btn alt" data-me="keep">Keep as is</button>':mode==='change'?'<button class="btn alt" data-me="back">Back</button>':''}<button class="btn" data-me="ok" id="meOk">That's me!</button></div>
    <p class="melater">Change this any time: tap your Gruglin, or ⚙️ Settings → You.</p></div>`);
  meSync()}
function meSync(){if(!meD||!$('#meCv'))return;const on=(a,b)=>a===b?' class="on" aria-pressed="true"':' aria-pressed="false"';
  $('#meLook').innerHTML=['g','b','t'].map(k=>`<button data-me="look" data-v="${k}"${on(meD.look,k)}>${ME_LOOKN[k]}<small>${pro('they',k)} / ${pro('them',k)}</small></button>`).join('');
  $('#meSt').innerHTML=Object.keys(PLOOKS[meD.look]).map(k=>`<button data-me="st" data-v="${k}"${on(meD.st,k)}>${meStName(meD.look,k)}</button>`).join('');
  $('#meSkin').innerHTML=Object.entries(PSKINS).map(([k,[n,c]])=>`<button data-me="skin" data-v="${k}"${on(meD.skin,k)}><i style="background:${c}"></i>${n}</button>`).join('');
  const bad=meCheck(meD.name),nm=meD.name.trim(),pos=pro('own',meD.look),obj=pro('them',meD.look);
  $('#meCnt').textContent=`${meD.name.length} / ${ME_MAX}`;$('#meMsg').textContent=bad&&nm?'⚠ '+bad:'';
  $('#meName').setAttribute('aria-invalid',bad?'true':'false');$('#meOk').disabled=!!bad;
  $('#mePro').innerHTML=bad?esc(nm?bad:'Type a name, or tap 🎲 Roll.'):`<b>${esc(nm)}</b> picks up ${pos} staff-wrench. Hollowburrow needs ${obj}.`;
  meDraw()}
function meDraw(){const c=$('#meCv');if(!c)return;const g=c.getContext('2d'),s=c.width/58;g.clearRect(0,0,c.width,c.height);
  g.save();g.translate(c.width/2,c.width*.9);drawGruglin(g,0,0,s*(meD.st==='chunky'?.94:1),{skin:PSKINS[meD.skin][1],body:robeCol(),player:1,pres:meD.look,st:meD.st,dir:1,moving:false,seed:1},0);g.restore()}
function meCardHop(){const c=$('#meCv');if(!c||!c.animate)return;try{c.animate(feelCalm()?[{filter:'brightness(1.4)'},{filter:'none'}]:
  [{transform:'scale(1)'},{transform:'scale(1.08,.92)',offset:.25},{transform:'scale(.96,1.06)',offset:.6},{transform:'scale(1)'}],{duration:feelCalm()?180:300,easing:'ease-out'})}catch(e){}}
function meDone(keep){const mode=meMode;if(keep)setMe(meOf());else{if(meCheck(meD.name))return;setMe({...meD,name:meClean(meD.name).trim()});sfx('level')}
  meD=null;meMode='';closeModal();if(mode==='new')tip('hub');if(sheetMode==='settings')renderSheet()}
// an old save is asked once (S.meAsk 1); a new game that reloaded while the card was up is asked again (S.meAsk 2, no Keep as is)
function meAskPump(){if(!S.intro||!S.meAsk||B||D||!$('#modal').hidden)return false;openMe(S.meAsk===2?'new':'ask');return true}
// Settings -> You
function meRowHTML(){const m=meOf(),d=S.me?`${ME_LOOKN[m.look]} · ${meStName(m.look,m.st)} · ${PSKINS[m.skin][0]}`:'Cone hat · Moss';
  return`<div class="sec">You</div><div class="card"><div class="prow"><img src="${portrait('player',96)}" alt=""><div class="body"><div style="font-weight:800">${m.name?esc(m.name):'<span class="muted">No name yet</span>'}</div><div class="small muted">${d}</div></div><button class="btn alt" data-me="open">Change</button></div></div>`}
document.addEventListener('input',e=>{if(e.target.id!=='meName'||!meD)return;const v=meClean(e.target.value);if(v!==e.target.value)e.target.value=v;meD.name=v;meSync()});
document.addEventListener('keydown',e=>{if(e.target.id==='meName'&&e.key==='Enter')e.target.blur()});
document.addEventListener('click',e=>{const b=e.target.closest('[data-me]');
  if(!b){const a=e.target.closest('[data-act]');if(a&&(a.dataset.act==='closeModal'||a.dataset.act==='hubNews'))meAskPump();return} // after js/ui.js's handler: the card waits behind away and welcome-home
  const k=b.dataset.me,v=b.dataset.v;if(k==='open'){openMe('change');return}if(!meD)return;
  if(k==='roll'){meD.name=meRoll(meD.name);$('#meName').value=meD.name;meSync();meCardHop()}
  else if(k==='look'){if(meD.look!==v){meD.look=v;meD.st=Object.keys(PLOOKS[v])[0]}meSync();meCardHop()}
  else if(k==='st'||k==='skin'){meD[k]=v;meSync();meCardHop()}
  else if(k==='ok')meDone(false);else if(k==='keep')meDone(true);else if(k==='back'){meD=null;meMode='';closeModal()}});
