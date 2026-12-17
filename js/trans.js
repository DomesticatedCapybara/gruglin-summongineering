// Gruglin Summongineering: screen transitions (PLAN_polish.md G6, notes/ui.md "Screen transitions").
// Pages slide up from the bottom bar and back down, tabs slide sideways in the bar's order, boards iris in to the tray
// and out to the page you came from, the delve door swings to lantern-dark and the stairs fade to the village at dusk.
// Only transform and opacity move (Web Animations). Every run ends through a fallback timer too, so a hidden pane or a
// lost finish event can never leave a page half-open. body.notrans (test mode) skips them all; Calm fades instead.
// Classic script; all js/ files share one top-level scope (notes/code.md).
'use strict';
const TR={up:.3,down:.24,side:.3,fade:.18,irisIn:.2,iris:.56,door:.8,doorCut:.5,dusk:.5};
const trOff=()=>document.body.classList.contains('notrans')||OFF;
const trCalm=()=>S.set.fx==='calm';
const SHX='translateX(-50%) ';
function trAnim(el,kf,sec,ease){if(!el||!el.animate)return null;try{return el.animate(kf,{duration:sec*1000,easing:ease||'linear'})}catch(e){return null}}
// the button pressed last (a board's row button flashes as the board opens)
let trBtn=null,trBtnT=-1e9;
document.addEventListener('pointerdown',e=>{const b=e.target.closest&&e.target.closest('button');if(b){trBtn=b;trBtnT=performance.now()}},true);

/* ---- the sheet: one run at a time; a new open or close finishes the old run at once ---- */
let shRunId=0,shAn=[],shTo=0,shDone=null,shGhost=null,shBusy=0;
// finish whatever the sheet is doing now (its end state, not a half-way one)
function shStop(){clearTimeout(shTo);shTo=0;for(const a of shAn)try{a.cancel()}catch(e){}shAn=[];if(shGhost){shGhost.remove();shGhost=null}shBusy=0;const d=shDone;shDone=null;shRunId++;if(d)d()}
function shRun(anims,sec,done){const id=++shRunId;shAn=anims.filter(Boolean);shDone=done||null;shBusy=1;
  const end=()=>{if(id!==shRunId)return;shRunId++;clearTimeout(shTo);shTo=0;for(const a of shAn)try{a.cancel()}catch(e){}shAn=[]; // a stalled animation would hold its first frame
    if(shGhost){shGhost.remove();shGhost=null}shBusy=0;const d=shDone;shDone=null;if(d)d()};
  if(shAn[0])shAn[0].onfinish=end;shTo=setTimeout(end,sec*1000+120)} // the fallback: a stalled or hidden pane still ends the run
// a still copy of the open sheet that slides away while the new one slides in (inserted after it, so $('#…') finds the real one)
function shClone(){const sh=$('#sheet');const g=sh.cloneNode(true);g.classList.remove('closing');g.setAttribute('aria-hidden','true');g.style.pointerEvents='none';g.style.zIndex=19;
  const a=sh.querySelectorAll('canvas'),b=g.querySelectorAll('canvas');for(let i=0;i<a.length;i++)try{if(a[i].width&&a[i].height)b[i].getContext('2d').drawImage(a[i],0,0)}catch(e){}
  g.querySelector('#shBody').scrollTop=sh.querySelector('#shBody').scrollTop;sh.after(g);g.querySelector('#shBody').scrollTop=sh.querySelector('#shBody').scrollTop;return g}
const SH_ORDER=()=>[...$('#menu').children].map(b=>b.dataset.sheet);
function shDir(from,to){const o=SH_ORDER(),a=o.indexOf(from==='shop'?'bag':from),b=o.indexOf(to==='shop'?'bag':to);return a>=0&&b>=0&&a!==b?Math.sign(b-a):1}
// openSheet calls this before it changes anything: it answers how the sheet should come in
function shBefore(mode,arg){const sh=$('#sheet');const open=!sh.hidden&&!sh.classList.contains('closing');const same=open&&sheetMode===mode&&JSON.stringify(sheetArg)===JSON.stringify(arg);
  const from=open?sheetMode:null;let ghost=null;if(open&&!same&&!trOff()&&!trCalm()&&!sh.classList.contains('hold'))ghost=shClone();shStop();sh.classList.remove('hold');return{open,same,from,ghost}}
// ...and this after the new sheet is rendered and shown
function shIn(t,mode){const sh=$('#sheet');shDim(true);if(t.same||trOff()){if(t.ghost)t.ghost.remove();return}
  if(trCalm()){shRun([trAnim(sh,[{opacity:0},{opacity:1}],TR.fade,'ease-out')],TR.fade);return}
  if(t.ghost){shGhost=t.ghost;const d=shDir(t.from,mode);
    shRun([trAnim(sh,[{transform:SHX+`translateX(${d*100}%)`,opacity:.4,easing:'cubic-bezier(.2,.8,.3,1)'},{transform:SHX+`translateX(${-d*1.5}%)`,opacity:1,offset:.78,easing:'ease-in-out'},{transform:SHX+'translateX(0)',opacity:1}],TR.side),
      trAnim(t.ghost,[{transform:SHX+'translateX(0)',opacity:1},{transform:SHX+`translateX(${-d*100}%)`,opacity:0}],TR.side,'cubic-bezier(.3,.6,.4,1)')],TR.side);return}
  // up from the bottom bar, a tiny overshoot, then settle
  shRun([trAnim(sh,[{transform:SHX+'translateY(105%)',opacity:.3,easing:'cubic-bezier(.2,.8,.3,1)'},{transform:SHX+'translateY(-1.6%)',opacity:1,offset:.76,easing:'ease-in-out'},{transform:SHX+'translateY(0)',opacity:1}],TR.up)],TR.up)}
// closeSheet: slide down, then hidden. hold: keep it still (no slide) and hide it after that many seconds, under a cover
function shOut(hold){const sh=$('#sheet');shDim(false);if(sh.hidden||sh.classList.contains('closing')||sh.classList.contains('hold'))return;shStop();
  const fin=()=>{sh.classList.remove('closing','hold');if(!sheetMode)sh.hidden=true};
  if(trOff()){sh.hidden=true;return}
  if(hold){sh.classList.add('hold');shRun([],hold,fin);return}
  sh.classList.add('closing');
  if(trCalm()){shRun([trAnim(sh,[{opacity:1},{opacity:0}],TR.fade,'ease-in')],TR.fade,fin);return}
  shRun([trAnim(sh,[{transform:SHX+'translateY(0)',opacity:1},{transform:SHX+'translateY(55%)',opacity:1,offset:.6},{transform:SHX+'translateY(105%)',opacity:0}],TR.down,'cubic-bezier(.5,0,.75,.6)')],TR.down,fin)}
// the soft dim of the village behind a sheet (an opacity fade)
function shDim(on){const d=$('#sdim');if(d)d.classList.toggle('on',!!on)}
// a page slide is still running: the village keeps drawing until it ends (pageCovers in js/main.js)
const shSliding=()=>shBusy>0;

/* ---- the iris: a round hole in the dark, made of a gradient square and four dark slabs, all moved by transform ---- */
let irRunId=0,irTo=0,irAn=[];
function irisStop(){irRunId++;clearTimeout(irTo);irTo=0;for(const a of irAn)try{a.cancel()}catch(e){}irAn=[];const ir=$('#iris');if(ir)ir.hidden=true}
// ks: hole sizes (1 = just covers the screen) at the given offsets, eases: one per step (the whole run is linear, so
// each offset lands on time); the run ends (and hides) after sec, or by the fallback
function irisRun(cx,cy,ks,offs,eases,sec,done){irisStop();const ir=$('#iris'),app=$('#app');if(!ir){done&&done();return}
  const w=app.clientWidth,h=app.clientHeight,R=Math.hypot(Math.max(cx,w-cx),Math.max(cy,h-cy))+6,Q=2*(w+h);
  const H=2*R/.94; // the square: a hole of radius R at scale 1 (94% of its half-size; a dark rim round the edge)
  const [sq,t,b,l,r]=ir.children;ir.hidden=false;sq.style.width=sq.style.height=H+'px';for(const s of[t,b,l,r])s.style.width=s.style.height=Q+'px';
  const k=ks.map(v=>Math.max(.0005,v)),e=k.map(s=>s*H/2),ov=e.map(v=>v*.03);
  const kf=f=>k.map((s,i)=>({transform:f(s,e[i],ov[i]),offset:offs[i],easing:eases[i]||'linear'}));
  const id=++irRunId;irAn=[trAnim(sq,kf((s,E)=>`translate(${cx-E}px,${cy-E}px) scale(${s})`),sec),
    trAnim(t,kf((s,E,o)=>`translate(${cx-Q/2}px,${cy-E+o-Q}px)`),sec),trAnim(b,kf((s,E,o)=>`translate(${cx-Q/2}px,${cy+E-o}px)`),sec),
    trAnim(l,kf((s,E,o)=>`translate(${cx-E+o-Q}px,${cy-Q/2}px)`),sec),trAnim(r,kf((s,E,o)=>`translate(${cx+E-o}px,${cy-Q/2}px)`),sec)].filter(Boolean);
  sq.style.transformOrigin='0 0';
  const end=()=>{if(id!==irRunId)return;irRunId++;clearTimeout(irTo);irTo=0;for(const a of irAn)try{a.cancel()}catch(e){}irAn=[];ir.hidden=true;done&&done()};
  if(!irAn.length){end();return}irAn[0].onfinish=end;irTo=setTimeout(end,sec*1000+150)}
// close on the spot in .2 s (ease-in), hold a beat, open in .32 s (ease-out with a slight overshoot that settles)
const IRIS_K=[1,0,0,1.04,1],IRIS_O=[0,.357,.42,.88,1],IRIS_E=['cubic-bezier(.55,0,.9,.55)','linear','cubic-bezier(.15,.7,.3,1)','ease-in-out'];
const trCen=el=>{const a=$('#app').getBoundingClientRect(),r=el&&el.getBoundingClientRect();return r&&r.width?[r.left-a.left+r.width/2,r.top-a.top+r.height/2]:[a.width/2,a.height/2]};

/* ---- boards: the row button flashes, an iris closes on the tray, opens on the board; leaving, the reverse ---- */
let bTrTo=0,bTrPage=null,bTrPend=null;
const bwHide=()=>{clearTimeout(bTrTo);bTrTo=0;const w=$('#bwrap');w.classList.remove('trpre','trout');if(!B)w.hidden=true};
// bOpen calls this first, while the page it came from is still open; it returns how long to hold that page
function bTrBefore(sess){const from=sheetMode&&!sess.delve?{mode:sheetMode,arg:sheetArg}:null;
  const keep=bTrTo&&$('#bwrap').classList.contains('trout');bwHide();irisStop();bTrPage=from||(keep?bTrPend:null);bTrPend=null;
  if(trOff())return 0;
  const btn=performance.now()-trBtnT<900&&trBtn&&trBtn.isConnected&&trBtn.closest('#sheet,#action,#mBox')?trBtn:null;
  if(btn&&!trCalm()){btn.classList.remove('trflash');void btn.offsetWidth;btn.classList.add('trflash');setTimeout(()=>btn.classList.remove('trflash'),400)}
  return trCalm()?0:TR.irisIn}
// ...and this after the board is built and #bwrap is shown
function bTrIn(){if(trOff())return;const w=$('#bwrap');
  if(trCalm())return; // Calm: #bwrap's own short fade-in (tin) is the transition
  // tiles drop in column by column as the iris opens (Phase 1's ripple)
  if(B&&B.grid)for(const row of B.grid)for(const t of row)if(t)t.wait=.26+t.x*.045;
  w.classList.add('trpre');const [cx,cy]=trCen($('#bboard'));
  bTrTo=setTimeout(()=>{bTrTo=0;w.classList.remove('trpre')},TR.irisIn*1000);
  irisRun(cx,cy,IRIS_K,IRIS_O,IRIS_E,TR.iris)}
// bClose: the board stays on screen (#bwrap shown, no input) while the iris closes, then the page you came from opens
function bTrOut(was){const w=$('#bwrap');bTrPend=!was||was.delve?null:bTrPage;bTrPage=null;
  const back=()=>{const p=bTrPend;bTrPend=null;if(p&&!B&&!D&&!sheetMode&&(HUB_SHEETS[p.mode]||p.mode==='play'))openSheet(p.mode,p.arg)};
  if(trOff()||trCalm()){w.hidden=true;if(trCalm()&&!trOff())trCalmCover();back();return}
  w.hidden=false;w.classList.add('trout');const [cx,cy]=trCen($('#bresult').hidden?$('#bboard'):$('#bresult .box'));
  clearTimeout(bTrTo);bTrTo=setTimeout(()=>{bTrTo=0;w.classList.remove('trout');if(!B)w.hidden=true;dirtyUI=true;const was0=sheetMode;back();if(!was0&&sheetMode)shStop()},TR.irisIn*1000);
  irisRun(cx,cy,IRIS_K,IRIS_O,IRIS_E,TR.iris)}
// Calm: a short dark fade over the change of screen instead of an iris
function trCalmCover(){const c=$('#trfade');if(!c)return;c.className='calmc';c.hidden=false;const a=trAnim(c,[{opacity:.85},{opacity:0}],TR.fade,'ease-out');const id=++trFadeId;const end=()=>{if(id===trFadeId)c.hidden=true};if(a)a.onfinish=end;setTimeout(end,TR.fade*1000+120)}

/* ---- the delve: the door swings open onto lantern-dark; the stairs fade to the village at dusk ---- */
let trFadeId=0,trDoorId=0,dTrTo=0;
// enterDelve: the door page is held still (closeSheet(TR.doorCut)) under the door, then the map shows
function dTrIn(){const w=$('#dwrap'),c=$('#trdoor');if(trOff()||!c)return;clearTimeout(dTrTo);
  if(trCalm()){trCalmCover();return}
  const id=++trDoorId;c.hidden=false;w.classList.add('trpre');const [door,dark]=[c.querySelector('.dr'),c.querySelector('.dk')];
  const an=[trAnim(door.firstElementChild,[{transform:'rotateY(0deg)'},{transform:'rotateY(-104deg)',offset:.42},{transform:'rotateY(-104deg)'}],TR.door,'cubic-bezier(.45,0,.3,1)'),
    trAnim(door,[{transform:'scale(1)',opacity:1},{transform:'scale(1)',opacity:1,offset:.32},{transform:'scale(6)',opacity:1,offset:.62},{transform:'scale(6)',opacity:0}],TR.door),
    trAnim(dark,[{opacity:0},{opacity:0,offset:.3},{opacity:1,offset:.6},{opacity:1,offset:.7},{opacity:0}],TR.door)];
  dTrTo=setTimeout(()=>{dTrTo=0;w.classList.remove('trpre')},TR.doorCut*1000);
  const end=()=>{if(id!==trDoorId)return;for(const a of an)try{a&&a.cancel()}catch(e){}c.hidden=true;w.classList.remove('trpre')};if(an[0])an[0].onfinish=end;setTimeout(end,TR.door*1000+150)}
// closeDelve / stepping out: a dusk cover that fades to the village
function dTrOut(){const c=$('#trfade');clearTimeout(dTrTo);$('#dwrap').classList.remove('trpre');if(trOff()||!c)return;if(trCalm()){trCalmCover();return}
  c.className='dusk';c.hidden=false;const id=++trFadeId;const a=trAnim(c,[{opacity:1},{opacity:1,offset:.25},{opacity:0}],TR.dusk,'ease-out');
  const end=()=>{if(id===trFadeId)c.hidden=true};if(a)a.onfinish=end;setTimeout(end,TR.dusk*1000+150)}
