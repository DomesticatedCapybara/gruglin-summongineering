// Gruglin Summongineering: the tactile UI kit (PLAN_polish.md G1, notes/ui.md "Tactile kit").
// One shared pointer handler gives every button its press look (.press) and a tick and a buzz; numPop() pops numbers
// in HTML space; drawFloat() draws the village floaters in the same style; the pinned-note tip opens on a tap.
// Classic script; all js/ files share one top-level scope (notes/code.md).
// Actions stay on `click` everywhere: pointer events only change the look and the sound, so nothing fires twice.
'use strict';
const feelCalm=()=>S.set.fx==='calm';
function feelSyncCalm(){document.body.classList.toggle('calm',feelCalm())}
/* ---- sounds: a tick for every press, a lower clack for a .seg choice, a soft "no" for a disabled button ---- */
let uiTapT=-1e9;
function uiSound(k,fn){buzz(k);if(OFF||!S.set.sound||!AC)return;musicDuck(k);try{fn()}catch(e){}}
function uiTap(){uiTapT=performance.now();uiSound('tap',()=>tone(1400,.025,'triangle',.05,900))}
function uiClack(){uiTapT=performance.now();uiSound('clack',()=>{tone(520,.03,'square',.03,380);tone(170,.05,'triangle',.05,110)})}
function uiNo(){uiSound('uino',()=>tone(230,.09,'triangle',.045,170))}
/* ---- the shared press handler ---- */
let feelDown=null; // {el, id, x, y, late}: late = the tick waits for the release (buttons in a scrolling list)
function feelRelease(){for(const b of document.querySelectorAll('.press'))b.classList.remove('press');feelDown=null}
function feelTick(b){if(b.closest('.seg'))uiClack();else uiTap()}
function feelShake(b){if(!b.animate)return;try{b.animate(feelCalm()?[{filter:'brightness(1.7)'},{filter:'none'}]:
  [{transform:'translateX(0)'},{transform:'translateX(-4px)'},{transform:'translateX(4px)'},{transform:'translateX(-2px)'},{transform:'translateX(0)'}],{duration:feelCalm()?180:240,easing:'ease-out'})}catch(e){}}
document.addEventListener('pointerdown',e=>{feelSyncCalm();if(e.button>0)return;const b=e.target.closest&&e.target.closest('button');if(!b)return;
  if(b.disabled||b.getAttribute('aria-disabled')==='true'){uiNo();feelShake(b);return}
  feelRelease();b.classList.add('press');const late=!!b.closest('#shBody,#mBox');feelDown={el:b,id:e.pointerId,x:e.clientX,y:e.clientY,late};if(!late)feelTick(b)},true);
document.addEventListener('pointermove',e=>{const d=feelDown;if(d&&d.id===e.pointerId&&Math.hypot(e.clientX-d.x,e.clientY-d.y)>10)feelRelease()},true); // a scroll, not a press
document.addEventListener('pointerup',e=>{const d=feelDown;if(d&&d.id===e.pointerId&&d.late)feelTick(d.el);feelRelease()},true);
document.addEventListener('pointercancel',feelRelease,true);
window.addEventListener('blur',feelRelease);
document.addEventListener('click',()=>feelSyncCalm()); // after the Settings handler, so a Calm change shows at once
/* ---- number pops in HTML space: overshoot to 1.35x, settle, rise and fade (Calm: a fade only) ---- */
const NPOP_MAX=12;
function numPop(x,y,text,kind){if(OFF)return null;const app=$('#app'),r=app.getBoundingClientRect();
  const n=Math.abs(parseFloat(String(text).replace(/[^\d.\-]/g,'')))||1,fs=Math.round(Math.min(34,15+Math.log2(n+1)*2.6));
  const d=document.createElement('div');d.className='npop '+(kind||'gain');d.textContent=text;
  d.style.cssText=`left:${x-r.left}px;top:${y-r.top}px;font-size:${fs}px;-webkit-text-stroke:${fs>20?4:3}px #1a1008`;app.appendChild(d);
  const all=app.querySelectorAll('.npop');for(let i=0;i<all.length-NPOP_MAX;i++)all[i].remove();
  const k=feelCalm()?[{opacity:0},{opacity:1,offset:.15},{opacity:1,offset:.7},{opacity:0}]
    :[{transform:'translate(-50%,-50%) scale(.3)',opacity:0},{transform:'translate(-50%,-70%) scale(1.35)',opacity:1,offset:.18},{transform:'translate(-50%,-80%) scale(1)',offset:.32},
      {transform:'translate(-50%,-150%) scale(1)',opacity:1,offset:.75},{transform:'translate(-50%,-190%) scale(.9)',opacity:0}];
  try{d.animate(k,{duration:950,easing:'ease-out',fill:'forwards'}).onfinish=()=>d.remove()}catch(e){}setTimeout(()=>d.remove(),1400);return d}
function numPopAt(el,text,kind){if(!el)return null;const r=el.getBoundingClientRect();return numPop(r.left+r.width/2,r.top+r.height*.3,text,kind)}
/* ---- the village floaters (canvas), restyled to match: thick dark stroke and an overshoot ---- */
function drawFloat(g,f,x,y){const a=clamp(1.4-f.t,0,1);if(a<=0)return;const t=f.t,s=feelCalm()?1:t<.12?.6+t/.12*.75:t<.3?1.35-(t-.12)/.18*.35:1;
  g.save();g.globalAlpha=a;g.translate(x,y);g.scale(s,s);g.font='900 13px system-ui';g.lineJoin='round';g.lineWidth=4;g.strokeStyle='#1a1008';g.strokeText(f.text,0,0);g.fillStyle=f.col;g.fillText(f.text,0,0);g.restore()}
/* ---- the pinned-note tip: a tap on the note opens the full text ---- */
function feelTipShown(){const t=$('#tip');t.classList.remove('open');const p=$('#tipD');t.classList.toggle('long',p.scrollHeight>p.clientHeight+2)}
$('#tip').addEventListener('click',e=>{if(e.target.closest('button'))return;const t=$('#tip');if(t.classList.contains('long')||t.classList.contains('open'))t.classList.toggle('open')});
