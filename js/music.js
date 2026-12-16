// Gruglin Summongineering: chiptune music, a small in-code sequencer (PLAN_music.md, notes/audio.md).
// Classic script; all js/ files share one top-level scope (notes/code.md). Uses AC and unlockAudio from js/audio.js.
'use strict';
/* =================== MUSIC =================== */
// Songs are data. Melody notation, one unit = an eighth note, 8 units a bar (4/4), bars split by |:
//   C D E F G A B = the octave from middle C, c d e f g a b one up, ' raises and , lowers an octave
//   a number is the length in eighths (a2 = a quarter), /2 halves it; z is a rest
//   ^ sharp, _ flat, = natural (that note only; the key adds its own flats or sharps); {g} = a quick grace note
// Chords: one per bar, or two split at the half ("F Dm"): a root (b or # allowed), then nothing (major), m, 7, m7 or maj7.
// Form: each pass plays a section with voice:part[:option] words; `alt` is the pass used on odd loops instead,
// so the exact repeat comes only every second loop.
//   lead / p2 (pulse voices): mel[:duty] (12, 25 or 50), harm (a chord tone under the melody), echo (the melody a
//   dotted eighth late, softer), arp (chord tones in eighths), pah (soft chord stabs on beats 2 and 4)
//   bass (triangle): oom (root and fifth), walk (quarter notes leading into the next chord), long
//   dr (noise): shaker, tip, full (with a fill in the last bar)
// Original tunes only, written for this game.
const SONGS={
  // Hollowburrow Hearth: the village theme. F major, swung, 100 bpm, 32 bars (about 77 s, 154 s before an exact repeat).
  // A: the plinky tune with sneaky chromatic steps; B: tiptoeing in D minor; C: a warm hearth bridge in long notes.
  village:{n:'Hollowburrow Hearth',tempo:100,key:'F',swing:.6,
    sec:{
      A1:{ch:'F|F|Bb|F|Gm|C7|F Dm|Gm C7',mel:'c A F A c2 a2 | {a}g ^f g e f2 z2 | d B d f b2 a g | a2 f2 c2 z2 | d B G B d2 g2 | e ^d e g c\'2 b2 | a2 f2 d2 f2 | g a g f e2 z2'},
      A2:{ch:'F|F|Bb|F|Gm|C7|F Dm|C7 F',mel:'c A F A c2 a2 | {a}g ^f g e f2 z2 | d B d f b2 a g | a2 f2 c2 z2 | d B G B d2 g2 | e ^d e g c\'2 b2 | a2 f2 d2 f2 | g e c e f4'},
      B:{ch:'Dm|Dm|Bb|Bb|Gm|A7|Dm|C7',mel:'A2 z A d2 z d | f e d ^c d2 z2 | B2 z B d2 z d | f e d c B2 z2 | G B d g b2 a g | ^c e a g f e d ^c | d2 a2 f2 d2 | c e g b a g e c'},
      C:{ch:'Bb|F|Gm|C|Bb|F|Gm C7|F',mel:'d4 f2 d2 | c6 A2 | B2 d2 g2 f2 | e6 z2 | f4 b2 a2 | a2 g2 f2 c2 | d2 B2 e2 g2 | f6 z2'}},
    form:[
      {s:'A1',p:'lead:mel:25 p2:pah bass:oom dr:shaker',alt:'lead:mel:12 p2:echo bass:oom dr:tip'},
      {s:'A2',p:'lead:mel:25 p2:harm bass:oom dr:tip',alt:'lead:mel:50 p2:arp bass:walk dr:tip'},
      {s:'B',p:'lead:mel:12 p2:arp bass:walk dr:full',alt:'lead:mel:25 p2:echo bass:walk dr:full'},
      {s:'C',p:'lead:mel:50 p2:harm bass:long',alt:'lead:mel:50 p2:arp bass:long dr:shaker'}]}
};
const M_KEYS={C:{},F:{B:-1},Bb:{B:-1,E:-1},G:{F:1},D:{F:1,C:1}};
const M_NAT={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
const M_CH={'':[0,4,7],m:[0,3,7],'7':[0,4,7,10],m7:[0,3,7,10],maj7:[0,4,7,11]};
// one note word -> {m: midi or null for a rest, len (eighths), gr: grace midi}, or null if it doesn't parse
function mNote(w,key){const r=/^(?:\{([^}]*)\})?([_^=]?)([A-Ga-gz])([',]*)(\d*)(\/2)?$/.exec(w);if(!r)return null;
  const len=(r[5]?+r[5]:1)*(r[6]?.5:1);if(r[3]==='z')return{m:null,len};
  const L=r[3].toUpperCase();let m=60+M_NAT[L]+(r[3]===L?0:12);for(const c of r[4])m+=c==='\''?12:-12;
  m+=r[2]==='^'?1:r[2]==='_'?-1:r[2]==='='?0:((M_KEYS[key]||{})[L]||0);
  let gr=null;if(r[1]){const g=mNote(r[1],key);if(!g||g.m==null)return null;gr=g.m}return{m,len,gr}}
function mChord(w){const r=/^([A-G])([b#]?)(m7|maj7|m|7|)$/.exec(w);if(!r)return null;const root=(M_NAT[r[1]]+(r[2]==='b'?-1:r[2]==='#'?1:0)+12)%12;return{root,pcs:M_CH[r[3]].map(i=>(root+i)%12),q:r[3]}}
// a section -> {notes:[{u,len,m,gr}], chords:[{u,len,c}], bars, err:[...]} (u in eighths from the section's start)
function mSection(sec,key){const err=[],notes=[],chords=[];const bars=sec.mel.split('|');
  bars.forEach((b,i)=>{let u=0;for(const w of b.trim().split(/\s+/).filter(Boolean)){const n=mNote(w,key);if(!n){err.push(`bar ${i+1}: "${w}"`);continue}if(n.m!=null)notes.push({u:i*8+u,len:n.len,m:n.m,gr:n.gr});u+=n.len}
    if(u!==8)err.push(`bar ${i+1} is ${u} eighths`)});
  const cb=sec.ch.split('|');if(cb.length!==bars.length)err.push(`${cb.length} chord bars for ${bars.length} melody bars`);
  cb.forEach((b,i)=>{const ws=b.trim().split(/\s+/);ws.forEach((w,k)=>{const c=mChord(w);if(!c){err.push(`bar ${i+1}: chord "${w}"`);return}chords.push({u:i*8+k*8/ws.length,len:8/ws.length,c})})});
  return{notes,chords,bars:bars.length,err}}
const mHz=m=>440*Math.pow(2,(m-69)/12);
// fit a midi note into [lo, lo+12) by octaves
const mFit=(pc,lo)=>lo+((pc-lo)%12+12)%12;
// the song's sorted event list for one loop (odd = the alternate passes): {t, d (seconds), v voice, m midi or k drum, g gain, du duty, x extra voice, vib}
const M_EV={};
function musicEvents(name,odd){const id=name+(odd?1:0);if(M_EV[id])return M_EV[id];const s=SONGS[name];if(!s)return[];
  const us=30/s.tempo,SW=s.swing||.5;
  // swing: the second eighth of each beat comes late (SW of the beat instead of half)
  const T=u=>{const b=Math.floor(u/2),p=u-b*2;return(b*2+(p<1?p*2*SW:2*SW+(p-1)*(2-2*SW)))*us};
  const ev=[];let U=0;
  s.form.forEach((f,fi)=>{const S_=mSection(s.sec[f.s],s.key),parts=((odd&&f.alt)||f.p).split(/\s+/);const nx=s.form[(fi+1)%s.form.length];
    const chAt=u=>(S_.chords.find(c=>u>=c.u&&u<c.u+c.len)||S_.chords[0]).c;const nextCh=u=>{const c=S_.chords.find(c=>c.u>=u);return(c||mSection(s.sec[nx.s],s.key).chords[0]).c};
    const at=(u,len,o)=>{const t=T(U+u);ev.push(Object.assign({t,d:T(U+u+len)-t},o))};
    for(const pw of parts){const[v,part,opt]=pw.split(':');
      if(part==='mel'){const du=opt==='12'?.125:opt==='50'?.5:.25,st=du===.125?.7:.9,g=du===.5?.07:.085;
        for(const n of S_.notes){if(n.gr!=null){const t=Math.max(0,T(U+n.u)-.05);ev.push({t,d:.045,v,m:n.gr,g:g*.7,du})}at(n.u,n.len,{v,m:n.m,g,du,st,vib:n.len>=2})}}
      else if(part==='harm'){for(const n of S_.notes){const pcs=chAt(n.u).pcs;let h=null;for(let k=n.m-3;k>=n.m-9;k--)if(pcs.includes(k%12)){h=k;break}if(h!=null)at(n.u,n.len,{v,m:h,g:.04,du:.5,st:.85,x:1})}}
      else if(part==='echo'){const dl=3*us;for(const n of S_.notes){const t=T(U+n.u)+dl;ev.push({t,d:T(U+n.u+n.len)-T(U+n.u),v,m:n.m,g:.03,du:.125,st:.6,x:1})}}
      else if(part==='arp'){for(let u=0;u<S_.bars*8;u++){const c=chAt(u),tones=c.pcs.slice(0,3).map(pc=>mFit(pc,mFit(c.root,62)));tones.sort((a,b)=>a-b);tones.push(tones[0]+12);
        at(u,1,{v,m:tones[[0,1,2,3,2,1,2,1][u%8]],g:.028,du:.125,st:.55,x:1})}}
      else if(part==='pah'){for(let b=0;b<S_.bars;b++)for(const u of[2,6]){const c=chAt(b*8+u);const lo=mFit(c.root,57);for(const pc of c.pcs.slice(0,3))at(b*8+u,1,{v,m:mFit(pc,lo),g:.018,du:.5,st:.55})}}
      else if(part==='oom'){for(let b=0;b<S_.bars;b++)for(const u of[0,4]){const c=chAt(b*8+u),r=mFit(c.root,41),split=chAt(b*8)!==c||u===0;at(b*8+u,1.6,{v,m:split?r:mFit((c.root+7)%12,36),g:.2,st:.8})}}
      else if(part==='walk'){for(let b=0;b<S_.bars;b++)for(const u of[0,2,4,6]){const c=chAt(b*8+u),r=mFit(c.root,41);let m;
        if(u===6){const n=mFit(nextCh(b*8+8).root,41);m=n+(r>n?1:-1)}else m=u===0?r:u===2?mFit(c.pcs[1],r):(chAt(b*8)!==c?r:mFit(c.pcs[2],r));at(b*8+u,1.8,{v,m,g:.19,st:.85})}}
      else if(part==='long'){for(const ch of S_.chords){const r=mFit(ch.c.root,41);at(ch.u,ch.len>4?4:ch.len,{v,m:r,g:.17,st:.95});if(ch.len>4)at(ch.u+4,4,{v,m:mFit((ch.c.root+7)%12,36),g:.15,st:.9})}}
      else if(v==='dr'){for(let b=0;b<S_.bars;b++){const last=b===S_.bars-1,hit=(u,k,g)=>at(b*8+u,.5,{v,k,g});
        if(part==='shaker')for(const u of[1,3,5,7])hit(u,'sh',.03);
        else if(part==='tip'){hit(0,'k',.3);for(const u of[1,3,5,7])hit(u,'sh',.03);hit(2,'h',.025);hit(6,'h',.025);if(last)hit(7,'s',.06)}
        else if(part==='full'){hit(0,'k',.34);hit(4,'k',.28);for(let u=0;u<8;u++)hit(u,'h',u%2?.02:.035);
          if(last){hit(2,'s',.1);for(const u of[5,6,6.5,7,7.5])hit(u,'s',.05+(u-5)*.02)}else{hit(2,'s',.1);hit(6,'s',.1)}}}}}
    U+=S_.bars*8});
  const len=T(U);for(const e of ev){e.t=((e.t%len)+len)%len}ev.sort((a,b)=>a.t-b.t);ev.len=len;ev.bar=T(8);return M_EV[id]=ev}
// every parse problem in a song (the tests expect none)
function musicCheck(name){const s=SONGS[name];const err=[];for(const f of s.form){const k=s.sec[f.s];if(!k){err.push('no section '+f.s);continue}for(const e of mSection(k,s.key).err)err.push(f.s+' '+e)}return err}

/* ---------- playing ---------- */
// M.tapped: the first real tap has happened (nothing plays before it); M.playing: a track is running; M.hid: the tab is hidden
const M={tapped:false,playing:false,track:null,t0:0,loop:0,i:0,timer:0,hid:false,bus:null,duck:null,tg:null,waves:{},noise:null};
const M_AHEAD=.35,M_FADE=.8;
// the track the current screen wants (M2 adds boards; M4 the delves, only once they are unlocked)
function musicWant(){return'village'}
function musicVol(){return S.set.music?Math.pow(clamp(+S.set.mvol||0,0,1),2):0}
const mReal=()=>!!(AC&&AC.createGain);
function musicBus(){if(M.bus||!mReal())return;M.duck=AC.createGain();M.duck.connect(AC.destination);M.bus=AC.createGain();M.bus.gain.value=musicVol();M.bus.connect(M.duck)}
// after a setting changes, and on the first tap: start, stop or re-level the music
function musicSync(){if(!M.tapped)return;if(S.set.music&&!AC)unlockAudio();if(!mReal())return;musicBus();
  try{M.bus.gain.setTargetAtTime(musicVol(),AC.currentTime,.05)}catch(e){}
  if(S.set.music)musicPlay(musicWant());else musicStop()}
// start a track, crossfading from the one playing; a track already playing carries on
function musicPlay(name){if(!M.tapped||!S.set.music||!mReal()||!SONGS[name])return;if(M.playing&&M.track===name)return;musicBus();
  const now=AC.currentTime;mFadeOut(now);
  M.tg=AC.createGain();M.tg.gain.setValueAtTime(0,now);M.tg.gain.linearRampToValueAtTime(1,now+M_FADE);M.tg.connect(M.bus);
  M.track=name;M.playing=true;M.t0=now+.1;M.loop=0;M.i=0;mTimer()}
function mFadeOut(now){const g=M.tg;M.tg=null;if(!g)return;try{g.gain.cancelScheduledValues(now);g.gain.setValueAtTime(g.gain.value,now);g.gain.linearRampToValueAtTime(0,now+M_FADE)}catch(e){}setTimeout(()=>{try{g.disconnect()}catch(e){}},M_FADE*1000+1500)}
function musicStop(){if(!M.playing)return;M.playing=false;M.track=null;clearInterval(M.timer);M.timer=0;if(mReal())mFadeOut(AC.currentTime)}
function mTimer(){clearInterval(M.timer);M.timer=0;if(M.playing&&!M.hid)M.timer=setInterval(()=>{if(mReal())musicPump(AC.currentTime)},50)}
// schedule every event up to now + M_AHEAD; returns how many were scheduled. Events already more than a moment
// past (after a stall) are skipped rather than played late.
function musicPump(now){if(!M.playing||!M.track)return 0;let evs=musicEvents(M.track,M.loop%2),n=0;
  for(let guard=0;guard<4000;guard++){if(M.i>=evs.length){M.t0+=evs.len;M.loop++;M.i=0;evs=musicEvents(M.track,M.loop%2)}
    const e=evs[M.i],t=M.t0+e.t;if(t>now+M_AHEAD)break;M.i++;if(t<now-.05||(e.x&&S.set.lite))continue;mVoice(e,t);n++}
  return n}
// one note or drum hit on the audio clock
function mVoice(e,t){if(!mReal()||!M.tg)return;try{
  if(e.v==='dr')return mDrum(e.k,t,e.g);
  const o=AC.createOscillator(),g=AC.createGain(),d=e.d*(e.st||.9),f=mHz(e.m);
  if(e.v==='bass')o.type='triangle';else o.setPeriodicWave(mWave(e.du||.5));
  o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(e.g,t+.006);g.gain.setTargetAtTime(e.g*(e.v==='bass'?.75:.5),t+.01,.09);g.gain.setTargetAtTime(0,t+d,.025);
  if(e.vib&&!S.set.lite&&d>.3){const l=AC.createOscillator(),lg=AC.createGain();l.frequency.value=5.6;lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(f*.008,t+Math.min(.35,d));l.connect(lg).connect(o.frequency);l.start(t);l.stop(t+d+.2)}
  o.connect(g).connect(M.tg);o.start(t);o.stop(t+d+.2)}catch(err){}}
// pulse waves from their Fourier series, cached per duty
function mWave(du){if(M.waves[du])return M.waves[du];const N=40,re=new Float32Array(N),im=new Float32Array(N);for(let n=1;n<N;n++)re[n]=2/(n*Math.PI)*Math.sin(n*Math.PI*du);return M.waves[du]=AC.createPeriodicWave(re,im)}
// two noise buffers from a chip-style shift register: long (hiss: shakers, snare) and short (a metallic buzz for hats)
function mNoise(){if(M.noise)return M.noise;const sr=AC.sampleRate,mk=(short,hold)=>{const b=AC.createBuffer(1,sr,sr),d=b.getChannelData(0);let r=1,v=0;
    for(let i=0;i<d.length;i++){if(i%hold===0){const fb=(r^(r>>(short?6:1)))&1;r=(r>>1)|(fb<<14);v=(r&1)?.8:-.8}d[i]=v}return b};
  return M.noise={long:mk(0,1),short:mk(1,2)}}
function mDrum(k,t,gv){const nz=mNoise(),g=AC.createGain();g.connect(M.tg);
  if(k==='k'){const o=AC.createOscillator();o.type='triangle';o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(42,t+.1);
    g.gain.setValueAtTime(gv,t);g.gain.exponentialRampToValueAtTime(.001,t+.16);o.connect(g);o.start(t);o.stop(t+.2);return}
  const s=AC.createBufferSource(),f=AC.createBiquadFilter();s.buffer=k==='h'?nz.short:nz.long;s.loop=true;
  const dec=k==='s'?.12:k==='h'?.035:.05;f.type=k==='s'?'bandpass':'highpass';f.frequency.value=k==='s'?1900:k==='h'?6500:5200;
  g.gain.setValueAtTime(gv,t);g.gain.exponentialRampToValueAtTime(.001,t+dec);s.connect(f).connect(g);s.start(t,Math.random()*.5);s.stop(t+dec+.02);
  if(k==='s'){const o=AC.createOscillator(),og=AC.createGain();o.type='triangle';o.frequency.setValueAtTime(200,t);o.frequency.exponentialRampToValueAtTime(120,t+.08);og.gain.setValueAtTime(gv*.9,t);og.gain.exponentialRampToValueAtTime(.001,t+.1);o.connect(og).connect(M.tg);o.start(t);o.stop(t+.12)}}
// sound effects duck the music for a moment: small ones a little, big ones more (called from sfx in js/audio.js)
const M_LIGHT=new Set(['tap','swap','land','dstep','match','charge','miss','bonk','mat','eat','heal','tip']);
function musicDuck(k){if(!M.duck||!M.playing||!mReal())return;try{const t=AC.currentTime,g=M.duck.gain,lt=M_LIGHT.has(k);
  g.cancelScheduledValues(t);g.setValueAtTime(g.value,t);g.linearRampToValueAtTime(lt?.7:.4,t+.03);g.setTargetAtTime(1,t+(lt?.12:.4),.3)}catch(e){}}
// hidden tab: stop the timer and suspend the audio clock, so the song waits where it was
function musicVis(hidden){M.hid=hidden;if(hidden){clearInterval(M.timer);M.timer=0;if(mReal()&&AC.state==='running')AC.suspend().catch(()=>{})}
  else{if(M.tapped&&mReal()&&AC.state!=='running')AC.resume().catch(()=>{});mTimer()}}
// the first real tap or key arms the music (browsers allow sound only after one); later taps wake a suspended clock
function musicTap(e){if(e&&e.isTrusted===false)return;if(!M.tapped){M.tapped=true;musicSync()}
  else if(mReal()&&AC.state!=='running'&&!M.hid)AC.resume().catch(()=>{})}
for(const ev of['pointerdown','touchend','keydown'])document.addEventListener(ev,musicTap,true);
document.addEventListener('visibilitychange',()=>musicVis(document.hidden));
// where the song is (the listening page shows it)
function musicPos(){if(!M.playing||!mReal())return null;const evs=musicEvents(M.track,M.loop%2),s=SONGS[M.track];const t=Math.max(0,AC.currentTime-M.t0),b=Math.floor(t/evs.bar);
  return{t,len:evs.len,bar:b+1,sec:s.form[Math.floor(b/8)%s.form.length].s,loop:M.loop+1}}
