// Gruglin Summongineering: Sound effects (WebAudio tones) and haptics.
// Classic script; all js/ files share one top-level scope (notes/code.md).
'use strict';
/* =================== AUDIO =================== */
let AC=null;function unlockAudio(){if(AC||!S.set.sound)return;try{AC=new(window.AudioContext||window.webkitAudioContext)();}catch(e){}}
function tone(f,d,type='sine',v=.12,f2,delay=0){if(!AC)return;const t=AC.currentTime+delay;const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(AC.destination);o.start(t);o.stop(t+d+.02)}
const HAP={match:8,special:22,boom:[30,30,40],hurt:45,level:[20,40,20],summon:[15,30,15,30,40],active:25,combo:[15,20,15,20,30],kill:30,bonk:12,fxhit:10,whoosh:15,rise:30};
function buzz(k,a){if(OFF||!S.set.haptic||!navigator.vibrate)return;let v=HAP[k];if(!v)return;if(k==='match'&&a>=2)v=12+a*4;try{navigator.vibrate(v)}catch(e){}}
function sfx(k,a){buzz(k,a);if(OFF||!S.set.sound||!AC)return;try{switch(k){
  case'combo':[523,659,784,1046,1318].forEach((f,i)=>tone(f,.22,'triangle',.07,null,i*.05));break;
  case'swap':tone(520,.06,'sine',.04,600);break;case'bonk':tone(250,.09,'sine',.07,150);tone(170,.08,'triangle',.035,null,.06);break;case'land':tone(150+Math.random()*50,.05,'triangle',.028,105);break;
  case'mat':{const M={wood:()=>{tone(190,.07,'square',.03,120);tone(95,.09,'triangle',.05,70)},stone:()=>{tone(1100,.035,'square',.022,800);tone(1500,.03,'square',.016,1100,.025)},water:()=>tone(280,.12,'sine',.06,720),moss:()=>{tone(1200,.04,'triangle',.02,1700);tone(1000,.04,'triangle',.018,1500,.035)},junk:()=>{tone(430,.08,'square',.028,400);tone(650,.06,'square',.02,600,.03)},spark:()=>{tone(1568,.2,'sine',.032);tone(2349,.16,'sine',.022,null,.03)}};(M[a]||(()=>{}))();break}
  case'whoosh':tone(250,.22,'sawtooth',.03,1400);break;case'rise':tone(400,.35,'sine',.05,1700);tone(600,.35,'triangle',.03,2200,.05);break;
  case'fxhit':tone(160,.07,'square',.05,80);tone(90,.1,'sine',.06,50);break;case'heal':tone(880,.12,'sine',.04,1320);break;case'clang':tone(900,.06,'square',.03,700);tone(1350,.08,'triangle',.025,1200,.01);break;case'charge':tone(1200,.06,'sine',.022,1600);break;case'match':tone(392*Math.pow(1.122,Math.min(a||0,8)),.14,'triangle',.07,null);tone(784*Math.pow(1.122,Math.min(a||0,8)),.1,'sine',.03,null,.04);break;
  case'special':tone(880,.3,'sine',.06,1760);break;case'boom':tone(110,.4,'sawtooth',.08,40);break;
  case'woodcut':tone(160,.12,'square',.06,90);break;case'mining':tone(900,.15,'triangle',.08,700);tone(1300,.08,'sine',.04);break;
  case'fishing':tone(300,.18,'sine',.08,650);break;case'forage':tone(500,.1,'sine',.06,750);break;
  case'smelt':case'carpentry':case'cooking':case'tinker':tone(420,.12,'triangle',.06,520);break;
  case'summon':[392,523,659,784,1046].forEach((f,i)=>tone(f,.5,'sine',.07,null,i*.09));break;
  case'hit':tone(140,.1,'square',.06,70);break;case'miss':tone(500,.06,'sine',.03,400);break;case'hurt':tone(110,.18,'sawtooth',.06,60);break;
  case'kill':tone(300,.25,'triangle',.07,80);break;case'level':[523,659,784,1046].forEach((f,i)=>tone(f,.3,'triangle',.07,null,i*.08));break;
  case'eat':tone(600,.08,'sine',.06,900);break;case'active':tone(700,.2,'sine',.07,1400);break;case'tap':tone(880,.03,'sine',.025);break;case'tip':tone(660,.12,'sine',.05,990);break;case'no':tone(200,.15,'square',.04,150);break}}catch(e){}}
