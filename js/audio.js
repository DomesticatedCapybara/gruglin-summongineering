// Gruglin Summongineering: Sound effects (WebAudio tones) and haptics.
// Classic script; all js/ files share one top-level scope (notes/code.md).
'use strict';
/* =================== AUDIO =================== */
let AC=null;function unlockAudio(){if(AC||(!S.set.sound&&!S.set.music))return;try{AC=new(window.AudioContext||window.webkitAudioContext)();}catch(e){}}
function tone(f,d,type='sine',v=.12,f2,delay=0){if(!AC)return;const t=AC.currentTime+delay;const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(AC.destination);o.start(t);o.stop(t+d+.02)}
const HAP={match:8,special:22,boom:[30,30,40],hurt:45,level:[20,40,20],summon:[15,30,15,30,40],active:25,combo:[15,20,15,20,30],cross:[20,20,30],bigcross:[25,20,35],mega:[40,30,60],prime:[10,20,10,20,10],storm:[30,20,30,20,50],wipe:[50,30,50,30,80],rush:[15,15,15,15,30],ko:[60,40,30],kill:30,bonk:12,fxhit:10,whoosh:15,rise:30,repair:[12,90,12,90,12,120,40],upgrade:[12,90,12,120,50],
  dbump:20,dspot:10,dstairs:[15,40,15],dchest:[10,30,20],dspring:[10,20,10],dshrine:[10,40,10],dtrap:40,dlow:[10,40,10],ddark:[30,60,30],dboss:[60,40,60],dbossdown:[20,30,20,30,60],dclear:[20,30,20,30,20,30,80],
  tap:6,clack:10,uino:[8,40,8],bag:10,levelA:[20,40,20,40,60],levelB:[20,40,20],htock:12,hstone:12,hhum:12,hthud:14,hhop:10,hchime:8,hleaf:6}; // + rewards (js/reward.js) // the tactile kit (js/feel.js): a press, a .seg choice, a disabled button
function buzz(k,a){if(OFF||!S.set.haptic||!navigator.vibrate)return;let v=HAP[k];if(!v)return;if(k==='match'&&a>=2)v=12+a*4;try{navigator.vibrate(v)}catch(e){}}
function sfx(k,a){if(k==='tap'){if(performance.now()-uiTapT>150)uiTap();return} // one tick per press: the press handler already ticked
  buzz(k,a);if(OFF||!S.set.sound||!AC)return;musicDuck(k);try{switch(k){
  case'combo':[523,659,784,1046,1318].forEach((f,i)=>tone(f,.22,'triangle',.07,null,i*.05));break;
  case'swap':tone(520,.06,'sine',.04,600);break;case'bonk':tone(250,.09,'sine',.07,150);tone(170,.08,'triangle',.035,null,.06);break;case'land':tone(150+Math.random()*50,.05,'triangle',.028,105);break;
  case'mat':{const M={wood:()=>{tone(190,.07,'square',.03,120);tone(95,.09,'triangle',.05,70)},stone:()=>{tone(1100,.035,'square',.022,800);tone(1500,.03,'square',.016,1100,.025)},water:()=>tone(280,.12,'sine',.06,720),moss:()=>{tone(1200,.04,'triangle',.02,1700);tone(1000,.04,'triangle',.018,1500,.035)},junk:()=>{tone(430,.08,'square',.028,400);tone(650,.06,'square',.02,600,.03)},spark:()=>{tone(1568,.2,'sine',.032);tone(2349,.16,'sine',.022,null,.03)}};(M[a]||(()=>{}))();break}
  case'whoosh':tone(250,.22,'sawtooth',.03,1400);break;case'rise':tone(400,.35,'sine',.05,1700);tone(600,.35,'triangle',.03,2200,.05);break;
  case'fxhit':tone(160,.07,'square',.05,80);tone(90,.1,'sine',.06,50);break;case'heal':tone(880,.12,'sine',.04,1320);break;case'clang':tone(900,.06,'square',.03,700);tone(1350,.08,'triangle',.025,1200,.01);break;case'charge':tone(1200,.06,'sine',.022,1600);break;case'match':tone(392*Math.pow(1.122,Math.min(a||0,8)),.14,'triangle',.07,null);tone(784*Math.pow(1.122,Math.min(a||0,8)),.1,'sine',.03,null,.04);break;
  case'special':tone(880,.3,'sine',.06,1760);break;
  case'cross':tone(250,.2,'sawtooth',.035,1400);tone(1400,.2,'sawtooth',.03,250,.03);tone(1046,.12,'triangle',.05,null,.08);break;
  case'bigcross':tone(200,.28,'sawtooth',.045,1600);tone(1600,.28,'sawtooth',.035,200,.04);tone(130,.3,'square',.04,60,.06);[784,1046].forEach((f,i)=>tone(f,.15,'triangle',.05,null,.1+i*.06));break;
  case'mega':tone(90,.55,'sawtooth',.1,30);tone(160,.3,'square',.05,50,.05);tone(70,.6,'sine',.09,28,.18);break;
  case'prime':for(let i=0;i<6;i++)tone(600+i*220,.09,'square',.022,900+i*260,i*.06);tone(300,.5,'sine',.05,1200);break;
  case'storm':tone(110,.5,'sawtooth',.08,40);tone(500,.4,'sawtooth',.035,2000,.02);[1046,1318,1568].forEach((f,i)=>tone(f,.2,'triangle',.05,null,.08+i*.05));break;
  case'wipe':tone(60,.9,'sawtooth',.11,25);tone(300,.8,'sine',.06,2400);[523,659,784,1046,1318,1568].forEach((f,i)=>tone(f,.3,'triangle',.06,null,.1+i*.06));break;
  case'rush':[392,523,659,784,1046,1318].forEach((f,i)=>tone(f,.16,'square',.035,null,i*.045));tone(200,.4,'sawtooth',.04,1200);break;
  case'ko':tone(70,.6,'sine',.12,30);tone(140,.25,'square',.05,60);[659,523,392].forEach((f,i)=>tone(f,.25,'triangle',.05,null,.25+i*.12));break;case'boom':tone(110,.4,'sawtooth',.08,40);break;
  case'woodcut':tone(160,.12,'square',.06,90);break;case'mining':tone(900,.15,'triangle',.08,700);tone(1300,.08,'sine',.04);break;
  case'fishing':tone(300,.18,'sine',.08,650);break;case'forage':tone(500,.1,'sine',.06,750);break;
  case'smelt':case'carpentry':case'cooking':case'tinker':tone(420,.12,'triangle',.06,520);break;
  // the repair moment (PLAN_hub.md H4): three hammer knocks on wood, a settling thump, then a warm hearth chord;
  // an upgrade is two knocks and a brighter chord that climbs
  case'repair':for(let i=0;i<3;i++){tone(230-i*12,.07,'square',.045,120,i*.13);tone(95,.1,'triangle',.06,60,i*.13)}tone(70,.3,'sine',.09,45,.4);
    [392,494,587,784].forEach((f,i)=>tone(f,.7,'triangle',.05,null,.52+i*.07));tone(1568,.5,'sine',.02,null,.8);break;
  case'upgrade':for(let i=0;i<2;i++){tone(260,.06,'square',.04,140,i*.12);tone(100,.09,'triangle',.05,65,i*.12)}
    [523,659,784,1046,1318].forEach((f,i)=>tone(f,.45,'triangle',.05,null,.3+i*.06));tone(400,.5,'sine',.035,1600,.3);break;
  // the combat reveal (guide phase 4): a soft wet squelch sliding down, a little pop, then a cheeky two-note wobble
  case'squelch':tone(260,.22,'sine',.09,70);tone(140,.18,'triangle',.05,60,.04);tone(900,.05,'sine',.04,300,.22);[330,294].forEach((f,i)=>tone(f,.16,'triangle',.045,f*.92,.34+i*.14));break;
  // the delve door's reveal (D3): a low rumble, a long wooden creak sliding down, then two dark low notes
  case'door':tone(55,.9,'sine',.1,40);tone(80,.6,'triangle',.05,50,.1);tone(190,.9,'sawtooth',.025,120,.35);tone(150,.5,'square',.02,95,.9);
    [196,147].forEach((f,i)=>tone(f,.8,'triangle',.05,null,1.2+i*.25));break;
  // the delves (D5): soft footfalls, a clash on a bump, a "!" when something is spotted, the stairs going down, a chest's
  // latch and sparkle, a spring, a shrine, the three traps, the lantern sputtering and going out, the boss's horn,
  // the hoard's chains falling, and the clear. A sound never carries meaning alone: each comes with a pop or a toast.
  case'dstep':tone(115+Math.random()*35,.05,'triangle',.032,85);if(Math.random()<.3)tone(2100+Math.random()*300,.03,'sine',.006,null,.02);break;
  case'dbump':tone(190,.1,'square',.055,95);tone(85,.2,'sine',.09,45,.03);break;
  case'dspot':tone(990,.06,'square',.028,1320);tone(1320,.1,'sine',.03,null,.06);break;
  case'dstairs':[392,330,262,196].forEach((f,i)=>{tone(f,.16,'triangle',.05,f*.92,i*.11);tone(90,.06,'sine',.05,60,i*.11)});tone(98,.7,'sine',.045,null,.45);break;
  case'dchest':tone(1800,.03,'square',.03,1200);tone(240,.22,'sawtooth',.018,330,.04);[784,988,1318,1568].forEach((f,i)=>tone(f,.28,'triangle',.045,null,.22+i*.06));break;
  case'dspring':tone(300,.15,'sine',.06,700);tone(480,.2,'sine',.04,1000,.1);tone(880,.35,'sine',.04,1320,.25);break;
  case'dshrine':[523,659,784].forEach((f,i)=>tone(f,.9,'sine',.03,null,i*.04));tone(1046,.8,'triangle',.022,null,.2);break;
  case'dtrap':if(a==='root'){tone(210,.06,'square',.05,120);tone(140,.35,'sawtooth',.03,85,.05)}
    else if(a==='alarm'){for(let i=0;i<6;i++)tone(1150+(i%2)*160,.05,'square',.022,950,i*.06);tone(1568,.6,'sine',.03,null,.35)}
    else{tone(900,.6,'sine',.05,110);tone(70,.35,'sine',.12,40,.6);tone(140,.2,'square',.04,70,.6)}break;
  case'dlow':for(let i=0;i<3;i++)tone(320-i*45,.05,'triangle',.03,210,i*.09);tone(180,.35,'sine',.03,120,.28);break;
  case'ddark':tone(55,1.4,'sawtooth',.05,44);tone(82,1.2,'sine',.05,58,.2);tone(420,1,'sine',.012,200,.3);break;
  case'dboss':tone(73,1.3,'sawtooth',.07,64);tone(110,1.1,'square',.03,98,.1);[147,139].forEach((f,i)=>tone(f,.7,'triangle',.05,null,.75+i*.32));break;
  case'dbossdown':for(let i=0;i<5;i++)tone(1400-i*120,.05,'square',.025,1000,i*.07);[392,523,659,784,1046].forEach((f,i)=>tone(f,.5,'triangle',.06,null,.4+i*.08));break;
  case'dclear':[523,659,784,1046,1318,1568].forEach((f,i)=>tone(f,.75,'triangle',.055,null,i*.09));tone(262,1.3,'sine',.06,null,.1);tone(392,1.1,'sine',.04,null,.3);break;
  case'dfaint':[659,523,392,330].forEach((f,i)=>tone(f,.45,'sine',.04,null,i*.16));break;
  case'summon':[392,523,659,784,1046].forEach((f,i)=>tone(f,.5,'sine',.07,null,i*.09));break;
  case'hit':tone(140,.1,'square',.06,70);break;case'miss':tone(500,.06,'sine',.03,400);break;case'hurt':tone(110,.18,'sawtooth',.06,60);break;
  case'kill':tone(300,.25,'triangle',.07,80);break;case'level':[523,659,784,1046].forEach((f,i)=>tone(f,.3,'triangle',.07,null,i*.08));break;
  // rewards (G2): the Bag's soft fwump as an item lands, odometer ticks rising with the jump, the big level-up (a fanfare,
  // a low thump under the stamp, then a warm chord as the unlock card rises) and the ribbon's shorter fanfare
  case'bag':tone(320,.06,'triangle',.06,240);tone(1200,.05,'sine',.03,1600,.05);break;
  case'roll':for(let i=0,n=Math.min(6,2+Math.floor(Math.log2(a||1)));i<n;i++)tone(1500+i*90,.03,'square',.016,null,i*.045);break;
  case'levelA':[523,659,784,1046].forEach((f,i)=>tone(f,.35,'triangle',.07,null,i*.08));tone(1568,.6,'sine',.03,null,.36);tone(90,.25,'sine',.1,50,.15);
    [392,523,659,784].forEach(f=>tone(f,.8,'triangle',.035,null,.62));break;
  case'levelB':[523,659,784,1046].forEach((f,i)=>tone(f,.3,'triangle',.07,null,i*.08));break;
  // the hub reacts (G3): a wood tock for huts and signs, stone for the Well, a hum for the Circle, a dull thud and a
  // pebble tumble for rubble, a boing for your hop, a leaf rustle, and each spirit's own three-note chime
  case'htock':tone(330,.05,'square',.03,190);tone(140,.09,'triangle',.06,90);break;
  case'hstone':tone(1050,.04,'square',.02,780);tone(1500,.03,'square',.014,1150,.03);tone(210,.09,'sine',.05,150);break;
  case'hhum':tone(196,.55,'sine',.05,208);tone(294,.5,'triangle',.022,311,.05);tone(784,.3,'sine',.012,null,.08);break;
  case'hthud':tone(90,.16,'sine',.09,55);tone(150,.06,'triangle',.04,95);for(let i=0;i<3;i++)tone(780+i*170,.03,'square',.012,600,.14+i*.08);break;
  case'hhop':tone(330,.12,'sine',.05,700);tone(990,.06,'triangle',.02,null,.08);break;
  case'hleaf':for(let i=0;i<3;i++)tone(1700+i*240,.07,'triangle',.011,2300,i*.04);break;
  case'hchime':{const q=String(a||''),h=q.length*7+q.charCodeAt(0)+(q.charCodeAt(1)||0),P=[523,587,659,784,880,988],b=P[h%6],o=h%3;
    [[1,1.26,1.5],[1.5,1.26,1],[1,1.5,1.26]][o].forEach((m,i)=>tone(b*m,.16,'sine',.035,null,i*.06));break}
  case'eat':tone(600,.08,'sine',.06,900);break;case'active':tone(700,.2,'sine',.07,1400);break;case'tip':tone(660,.12,'sine',.05,990);break;case'no':tone(200,.15,'square',.04,150);break}}catch(e){}}
