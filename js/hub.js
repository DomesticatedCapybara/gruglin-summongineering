// Gruglin Summongineering: the village hub (PLAN_hub.md H1): Hollowburrow as a pannable, zoomable village,
// the skill tray, skill pages, Hunt and Map. The island simulation in js/world.js still runs underneath
// (tasks, foes, regions), but the player never walks: goTo() puts them straight at the work spot.
// Classic script; all js/ files share one top-level scope (notes/code.md).
'use strict';
/* =================== PLACES =================== */
const DEEP_ONLY=new Set(['elderroot','moonrock','troutspot','wisppatch']);
const PLACES={
  hub:{n:'Hollowburrow',i:'🏡',sub:'Home, such as it is.',foes:['mudslug','thornback','grubcrab'],spot:{woodcut:'the grove',mining:'the quarry',fishing:'the pond',forage:'the meadow'},foeSpot:'Gloom Hollow'},
  deep:{n:'The Deepwood',i:'🌲',sub:'Old trees, older things.',foes:['bramblewolf','rotstump','oldgnarl']}};
// A place shows up on the pages only once it is found (surprise reveals): the Deepwood after the Rootway is cleared.
const deepFound=()=>!!(S.rootway||S.seen.deep);
const placeList=()=>deepFound()?['hub','deep']:['hub'];
const nodePlace=k=>DEEP_ONLY.has(k)?'deep':'hub';
// Items that only come from the Deepwood (its nodes and foes), and everything made from them: recipes that use
// them, and unlock notes that name them, stay hidden until the Deepwood is found.
const DEEP_ITEMS=(()=>{const d=new Set([...DEEP_ONLY].map(k=>NODES[k].item).concat(PLACES.deep.foes.map(k=>FOES[k].drop[0])));let ch=true;
  while(ch){ch=false;for(const list of Object.values(RECIPES))for(const r of list)if(Object.keys(r.in).some(i=>d.has(i)))for(const o of Object.keys(r.out))if(!d.has(o)){d.add(o);ch=true}}return d})();
// the delve material and its gear stay hidden until the delve door opens (PLAN_delves.md D4)
const DELVE_ITEMS=new Set(['burrowglass','glassfang','glassward','glassmail']);
const recHiddenBase=r=>Object.keys(r.out).some(o=>(!deepFound()&&DEEP_ITEMS.has(o))||(!delveOpen()&&DELVE_ITEMS.has(o)));
// the guide also hides recipes that make or use an item it hasn't shown yet (guideItemHidden in js/guide.js)
const recHidden=r=>recHiddenBase(r)||guideRecHidden(r);
const nodeHidden=k=>!deepFound()&&nodePlace(k)==='deep';
const foePlace=k=>PLACES.deep.foes.includes(k)?'deep':'hub';
const STATION_OF={smelt:'smelter',carpentry:'sawbench',cooking:'cookpot',tinker:'tinker',summon:'circle'};
const SKILL_OF_STATION={smelter:'smelt',sawbench:'carpentry',cookpot:'cooking',tinker:'tinker',circle:'summon'};
const COMBAT=new Set(['attack','strength','defense','vitality']);
const TRAY=[['Gathering',['woodcut','mining','fishing','forage']],['Refining',['smelt','carpentry','cooking','tinker']],['Combat',['attack','strength','defense','vitality']],['Summoning',['summon']]];
// Switch the hidden simulation to another region (no walking, no banner). Drops the current task.
function setRegion(reg){if(REGION===reg)return;if(task&&task.foe)task.foe.eng=false;task=null;REGION=reg;S.region=reg;buildWorld();
  P.x=14.5;P.y=reg==='deep'?23.5:14.5;P.z=0;if(reg==='deep'){S.seen.deep=1;tip('deep')}dirtyUI=true}

/* =================== ACTIONS (wired to the skill pages, Hunt and Map) =================== */
function trainNode(k){const N_=NODES[k];if(lv(N_.skill)<N_.lvl){toast(`${N_.n} needs ${SKILLS[N_.skill].n} ${N_.lvl}`);sfx('no');return}
  if(task&&task.type==='gather'&&task.obj.kind===k)return;(S.pick||(S.pick={}))[N_.skill]=k;setRegion(nodePlace(k));const o=kindObj(k);if(!o){toast("That isn't here right now");return}startNode(o);sfx('tap')}
function trainRecipe(st,id){const r=(RECIPES[st]||[]).find(r=>r.id===id);if(!r)return;if(lv(r.skill)<r.lvl){toast(`Needs ${SKILLS[r.skill].n} ${r.lvl}`);sfx('no');return}
  if(!hasInputs(r)){toast('Not enough materials');sfx('no');return}(S.pick||(S.pick={}))[r.skill]=r.id;setRegion('hub');startRecipe(kindObj(st),r);sfx('tap')}
function callSpirit(g){const G=GRUBS[g];if(lv('summon')<G.lvl||!Object.entries(G.cost).every(([k,n])=>has(k,n))){startSummon(g);return}setRegion('hub');startSummon(g)}
function huntFoe(k){if(!S.beaten[k]){toast(`Win a battle against a ${FOES[k].n} first`);sfx('no');return}setRegion(foePlace(k));const f=nearestFoe(k);if(f){startFight(f);sfx('tap')}}
function restoreBurrow(rid){const R=RESTORE[rid];if(!R||R_(rid))return;if(lv(R.req[0])<R.req[1]){toast(`Needs ${SKILLS[R.req[0]].n} ${R.req[1]}`);return}
  if(!Object.entries(R.cost).every(([k,n])=>has(k,n))){toast('Not enough materials');sfx('no');return}setRegion('hub');const o=OBJ.find(o=>o.rid===rid);if(o)startRestore(o)}
function openSkill(k){NEWSK.delete(k);if(COMBAT.has(k)){openSheet('hunt');return}openSheet('skill',k)}
// The Play button: a board for whatever you're doing, else the Play sheet (bounties and every board)
function playNow(){if(task&&task.type==='gather'){openFocus(task.obj.kind);return true}if(task&&task.type==='refine'&&task.obj.kind!=='circle'&&!ITEMS[Object.keys(task.rec.out)[0]].gear){openCraft(task.obj.kind,task.rec.id);return true}if(task&&task.type==='fight'){openBattle(task.foe.kind);return true}return false}

/* =================== THE VILLAGE (mockup C, mockups/hub_h0.html) =================== */
// Gruglins aren't a tidy folk: huts sit where the land lets them, at odd sizes and angles, and paths are worn
// ribbons, not a grid. The land carries on past every edge (forest), so the village never floats in a void.
// Village coordinates are tiles from the Summoning Circle, drawn through the same iso projection as the island.
const VC=14,VP=(i,j)=>iso(VC+i,VC+j);
const vh=(i,j)=>{const s=Math.sin(i*12.9898+j*78.233)*43758.5453;return s-Math.floor(s)};
const V={x:0,y:0,Z:1,cy:300,init:false};
const VHUTS=[['smelter',-4.6,-.8,{s:1.0,r:-.05,sk:.05,ox:28,oy:10}],['sawbench',-.6,-4.9,{s:.88,r:.06,sk:-.06,ox:-24,oy:12}],['cookpot',-3.4,3.5,{s:.82,r:.04,sk:-.04,ox:24,oy:10}],['tinker',4.2,-2.7,{s:1.06,r:-.03,sk:.08,ox:-28,oy:12}]];
// the five empty burrows (js/world.js BURROWS), each on its own lot; restored ones are mended huts
const VLOTS=[['mossfoot',-5.3,-5.1,{s:.95,r:.05,sk:-.05}],['tinkerwhistle',5.6,-5.4,{s:.86,r:-.06,sk:.05}],['pondsnout',-6.0,4.9,{s:.9,r:.04,sk:.06}],['neighbors',5.7,1.9,{s:.92,r:-.04,sk:-.05}],['grubbin',1.5,6.3,{s:.84,r:.06,sk:.04}]];
const VTREES=[[-6.4,2.1,'twigtree'],[-7.3,1.2,'mossoak'],[-2.7,-3.4,'twigtree'],[2.7,-3.8,'shrub'],[6.2,-1.0,'pine'],[-6.9,-2.5,'mossoak'],[-1.9,2.1,'shrub'],[6.0,5.3,'twigtree'],[-4.2,6.9,'pine'],[2.2,-6.1,'copperrock'],[-1.2,-7.2,'pine'],[7.1,3.6,'shrub'],[-7.6,4.6,'pine'],[4.4,7.6,'pine'],[-3.6,-7.4,'twigtree'],[-2.0,-5.9,'junkpile']];
// where tapping a tree, rock, well or garden leads
const VTAP={twigtree:'woodcut',mossoak:'woodcut',copperrock:'mining',junkpile:'forage',well:'fishing',garden:'forage'};
const VPATHS=[[[0,0],[-4.2,-.6],.9],[[-4.2,-.6],[-4.9,-4.6],-1.1],[[0,0],[-.4,-4.4],-.7],[[-.4,-4.4],[2.2,-5.6],.8],[[-.4,-4.4],[3.9,-2.5],-1.2],[[-.4,-4.4],[-2.4,-7.4],.6],[[2.2,-5.6],[5.2,-5.0],-.5],
  [[0,0],[-3.0,3.2],-.6],[[-3.0,3.2],[-5.9,2.5],.9],[[-3.0,3.2],[-5.6,4.6],-.5],[[-3.0,3.2],[-.5,4.8],-.8],[[0,0],[3.4,3.7],.7],[[3.4,3.7],[5.3,1.8],-.9],[[-.5,4.8],[1.4,5.9],.6]];
// where each spirit works once its building is rebuilt: HOME in js/rebuild.js (H3)
const VPARTY=[[-.7,1.4],[1.5,.1],[1.1,1.7],[-.6,-.4]];
const VME=[.45,.6];// your Gruglin, by the Circle
let vTreeL=null;
function vTrees(){if(vTreeL)return vTreeL;const L=[];const K=['twigtree','pine','mossoak','twigtree','shrub','pine'];
  for(let j=-14;j<=14;j++)for(let i=-14;i<=14;i++){const r=Math.hypot(i,j)+(vh(i,j)-.5)*2.2;if(r<8.6)continue;if(vh(i+40,j+9)>.62)continue;L.push([i+(vh(i,j+3)-.5)*.8,j+(vh(i+5,j)-.5)*.8,K[Math.floor(vh(j,i+2)*K.length)]])}
  return vTreeL=L}
function vPoly(g,P,c){g.beginPath();P.forEach((p,k)=>k?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.fillStyle=c;g.fill()}
function vGround(g){g.save();g.transform(TW/2,TH/2,-TW/2,TH/2,0,0);g.translate(VC,VC);
  g.fillStyle='#41693a';g.fillRect(-30,-30,60,60);
  for(let k=0;k<160;k++){const a=vh(k,1)*60-30,b=vh(1,k)*60-30,r=.8+vh(k,k)*2.4;const d=Math.hypot(a,b);
    g.fillStyle=d>9?`rgba(20,45,25,${.25+vh(k,3)*.3})`:vh(k,7)<.5?'rgba(110,168,74,.28)':'rgba(40,70,30,.25)';g.beginPath();g.ellipse(a,b,r,r*.7,vh(k,5)*3,0,7);g.fill()}
  const fr=g.createRadialGradient(0,0,7,0,0,13);fr.addColorStop(0,'rgba(18,40,24,0)');fr.addColorStop(1,'rgba(18,40,24,.7)');g.fillStyle=fr;g.fillRect(-30,-30,60,60);
  g.lineCap='round';g.lineJoin='round';
  for(const[w,c]of[[.95,'#7f6446'],[.55,'#8d7050']]){g.strokeStyle=c;g.lineWidth=w;for(const[[a,b],[x,y],bd]of VPATHS){const dx=x-a,dy=y-b;const mx=(a+x)/2-dy*.3*bd,my=(b+y)/2+dx*.3*bd;g.beginPath();g.moveTo(a,b);g.quadraticCurveTo(mx,my,x,y);g.stroke()}}
  const pad=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,r,r*.8,vh(x,y)*3,0,7);g.fill()};
  pad(0,0,2.5,'#866a4b');pad(0,0,1.8,'#8d7050');
  for(const[,x,y]of VHUTS.concat(VLOTS))pad(x+(vh(x,y)-.5)*.7,y+(vh(y,x)-.5)*.7,1.1+vh(x+1,y)*.8,'#7a5f43');
  for(let k=0;k<40;k++){const a=(vh(k,11)-.5)*16,b=(vh(11,k)-.5)*16;g.fillStyle='rgba(40,28,16,.25)';g.beginPath();g.ellipse(a,b,.12,.08,0,0,7);g.fill()}
  g.restore()}
function vHut(g,x,y,fixed,sd){g.save();g.translate(x,y);g.lineWidth=1.6;g.strokeStyle=OUT;g.lineJoin='round';
  cShadow(g,2,3,36,12,.28);
  g.fillStyle=fixed?'#9a7650':'#7a6650';g.beginPath();g.moveTo(-27,0);g.lineTo(-27,-22);g.quadraticCurveTo(0,-31,27,-22);g.lineTo(27,0);g.quadraticCurveTo(0,8,-27,0);g.closePath();g.fill();g.stroke();
  g.fillStyle=fixed?'#7d776a':'#68645a';g.beginPath();g.moveTo(-27,0);g.lineTo(-27,-5);g.quadraticCurveTo(0,3,27,-5);g.lineTo(27,0);g.quadraticCurveTo(0,8,-27,0);g.closePath();g.fill();g.stroke();
  g.fillStyle=fixed?'#3a2612':'#140e09';g.beginPath();g.moveTo(-7,4);g.lineTo(-7,-9);g.quadraticCurveTo(0,-19,7,-9);g.lineTo(7,4);g.closePath();g.fill();g.stroke();
  // G3: a small shuttered window; now and then one swings open on a lit hut (vShut, set by hubIdle; never in Calm)
  if(fixed){g.lineWidth=1.2;g.fillStyle='#3a2612';g.fillRect(13,-17,8,7);if(vShut>0){g.globalAlpha=vShut;g.fillStyle='#ffcf7a';g.fillRect(14,-16,6,5);g.globalAlpha=1}
    const sw=4*(1-.8*vShut);g.fillStyle='#6b4a2a';g.fillRect(13,-17,sw,7);g.strokeRect(13,-17,sw,7);g.fillRect(21-sw,-17,sw,7);g.strokeRect(21-sw,-17,sw,7);g.lineWidth=1.6}
  if(fixed){const f=calmFx()?.9:.75+.25*Math.sin(time*7+sd);const rg=g.createRadialGradient(0,-4,1,0,-4,14);rg.addColorStop(0,`rgba(255,207,122,${.85*f})`);rg.addColorStop(1,'rgba(255,207,122,0)');g.fillStyle=rg;g.beginPath();g.moveTo(-6,3);g.lineTo(-6,-9);g.quadraticCurveTo(0,-17,6,-9);g.lineTo(6,3);g.closePath();g.fill()}
  else{g.strokeStyle='#5a4028';g.lineWidth=3;g.beginPath();g.moveTo(-9,-11);g.lineTo(9,-3);g.moveTo(-9,-2);g.lineTo(9,-9);g.stroke();g.lineWidth=1.6;
    g.strokeStyle='rgba(30,20,10,.6)';g.beginPath();g.moveTo(-20,-20);g.lineTo(-16,-13);g.lineTo(-19,-7);g.moveTo(18,-21);g.lineTo(15,-15);g.stroke();g.strokeStyle=OUT}
  const roof=()=>{g.beginPath();g.moveTo(-35,-19);g.quadraticCurveTo(-17,-44,0,-58);g.quadraticCurveTo(17,-44,35,-19);g.quadraticCurveTo(0,-9,-35,-19);g.closePath()};
  roof();g.fillStyle=fixed?'#c29a52':'#75633f';g.fill();g.stroke();
  g.save();roof();g.clip();g.strokeStyle='rgba(60,40,15,.35)';g.lineWidth=1.2;for(let k=-5;k<=5;k++){g.beginPath();g.moveTo(0,-58);g.lineTo(k*8,-10);g.stroke()}
  if(!fixed){g.fillStyle='#22180f';g.beginPath();g.moveTo(4,-46);g.lineTo(12,-40);g.lineTo(9,-35);g.lineTo(20,-31);g.lineTo(26,-21);g.lineTo(14,-17);g.lineTo(6,-24);g.lineTo(2,-33);g.closePath();g.fill();
    g.strokeStyle='#5a4028';g.lineWidth=2;g.beginPath();g.moveTo(1,-50);g.lineTo(24,-16);g.moveTo(5,-33);g.lineTo(22,-27);g.stroke()}
  g.restore();
  if(fixed){g.fillStyle='#6d6759';g.fillRect(-20,-48,7,12);g.strokeRect(-20,-48,7,12);for(let k=0;k<2;k++){const p=(time*.35+k*.5)%1;g.fillStyle=`rgba(210,210,200,${.3*(1-p)})`;g.beginPath();g.arc(-16+p*6,-52-p*22,3+p*5,0,7);g.fill()}}
  else{g.fillStyle='#75633f';g.beginPath();g.moveTo(26,2);g.lineTo(38,-2);g.lineTo(41,4);g.lineTo(30,7);g.closePath();g.fill();g.stroke();g.strokeStyle='#5a4028';g.lineWidth=3;g.beginPath();g.moveTo(-30,4);g.lineTo(-44,-6);g.stroke()}
  g.restore()}
function vRubble(g,x,y){g.save();g.translate(x,y);g.lineWidth=1.4;g.strokeStyle=OUT;cShadow(g,0,2,30,10,.25);
  g.strokeStyle='#3a2a1c';g.lineWidth=4;g.beginPath();g.moveTo(-20,-2);g.lineTo(10,-20);g.moveTo(-6,-22);g.lineTo(20,-1);g.stroke();g.lineWidth=1.4;g.strokeStyle=OUT;
  for(const[a,b,rx,ry,f]of[[-14,-2,8,5,-.1],[-2,-7,10,6,0],[11,-2,7,5,-.2],[2,2,9,5,-.05],[-8,-11,6,4,.05],[7,-12,5,4,-.15],[-19,3,5,3,-.25]]){g.fillStyle=shadeHex('#8b8576',f);g.beginPath();g.ellipse(a,b,rx,ry,0,0,7);g.fill();g.stroke()}
  g.strokeStyle='#3f6a2e';g.lineWidth=1.3;for(const[a,b]of[[-24,4],[17,4],[-4,6]]){g.beginPath();g.moveTo(a,b);g.lineTo(a-2,b-6);g.moveTo(a,b);g.lineTo(a+2,b-7);g.moveTo(a,b);g.lineTo(a,b-8);g.stroke()}
  g.restore()}
function vCircle(g,x,y,lit){g.save();g.translate(x,y);g.scale(1,.5);g.globalAlpha=lit===true?1:clamp(lit,0,1);const act=task&&task.arrived&&(task.type==='summon'||(task.type==='refine'&&task.obj.kind==='circle'));
  if(lit){const pulse=.6+.4*Math.sin(time*2)+(act?.6:0);g.strokeStyle=`rgba(185,140,255,${.35+.25*pulse})`;g.lineWidth=3;g.beginPath();g.arc(0,0,62,0,7);g.stroke();g.lineWidth=1.5;g.beginPath();g.arc(0,0,52,0,7);g.stroke();
    g.save();g.rotate(time*.2*(act?4:1));g.beginPath();for(let k=0;k<=5;k++){const a=k*Math.PI*4/5-Math.PI/2;g.lineTo(Math.cos(a)*52,Math.sin(a)*52)}g.stroke();g.restore();
    g.fillStyle=`rgba(217,194,255,${.5+.3*pulse})`;for(let k=0;k<10;k++){const a=k/10*Math.PI*2;g.save();g.translate(Math.cos(a)*57,Math.sin(a)*57);g.rotate(a);g.fillRect(-2,-4,4,8);g.restore()}
    const rg=g.createRadialGradient(0,0,0,0,0,60);rg.addColorStop(0,`rgba(185,140,255,${.25*pulse})`);rg.addColorStop(1,'rgba(185,140,255,0)');g.fillStyle=rg;g.beginPath();g.arc(0,0,60,0,7);g.fill()}
  g.restore()}
// the nine standing stones: one stands from the start, and each spirit called back raises another (H3)
function vStones(g,cx,cy,up=9){for(let k=0;k<9;k++){const a=k/9*Math.PI*2+(vh(k,2)-.5)*.55;const rr=62+vh(k,6)*16;const x=cx+Math.cos(a)*rr,y=cy+Math.sin(a)*rr*.5;
  if(k>=up){g.save();g.translate(x+5,y+3);g.rotate(vh(k,4)*.6-.3);g.fillStyle='#6a665d';g.strokeStyle=OUT;g.lineWidth=1.4;g.beginPath();g.roundRect(-10,-4,20,8,3);g.fill();g.stroke();g.restore();continue}
  g.save();g.translate(x,y);g.rotate((vh(k,4)-.5)*.55);g.fillStyle='#77736a';g.strokeStyle=OUT;g.lineWidth=1.4;g.beginPath();g.roundRect(-4,-14-vh(k,9)*6,8,16+vh(k,9)*6,3);g.fill();g.stroke();
  g.fillStyle=`rgba(217,194,255,${.35+.25*Math.sin(time*2+k)})`;g.fillRect(-1.5,-10,3,4);g.restore()}}
function vWell(g,x,y,t=1){g.save();g.translate(x,y);g.lineWidth=1.6;g.strokeStyle=OUT;cShadow(g,0,4,24,9,.25);
  if(!t){// broken: a low ring of loose stones round a dry hole
    ell(g,0,-1,17,7,'#68645a');g.beginPath();g.ellipse(0,-1,17,7,0,0,7);g.stroke();ell(g,0,-2,12,4.5,'#141210');
    for(const[a,b]of[[-14,-3],[-6,-7],[6,-7],[14,-3],[20,5],[-21,6]]){g.fillStyle='#77736a';g.beginPath();g.ellipse(a,b,4,2.6,0,0,7);g.fill();g.stroke()}g.restore();return}
  // rebuilt (mockup C): a mended ring, clear water, a winch on two posts with its rope and bucket; upgraded, a
  // thatched roof over the winch and a spare bucket on the rim (H4)
  g.fillStyle='#7d776a';g.beginPath();g.moveTo(-17,-8);g.lineTo(-17,2);g.ellipse(0,2,17,7,0,Math.PI,0,true);g.lineTo(17,-8);g.closePath();g.fill();g.stroke();
  g.strokeStyle='rgba(0,0,0,.2)';g.beginPath();g.moveTo(-10,-2);g.lineTo(-10,6);g.moveTo(5,-2);g.lineTo(5,8);g.stroke();g.strokeStyle=OUT;
  ell(g,0,-8,17,7,'#8d877a');g.beginPath();g.ellipse(0,-8,17,7,0,0,7);g.stroke();ell(g,0,-8,12,4.5,'#2f6f88');
  const s=Math.sin(time*1.6);g.strokeStyle=`rgba(200,240,255,${.3+.2*s})`;g.lineWidth=1.2;g.beginPath();g.moveTo(-6+s*2,-9);g.lineTo(s*2,-9);g.stroke();g.lineWidth=1.6;g.strokeStyle=OUT;
  g.fillStyle='#6b4a2a';g.fillRect(-18,-40,4,34);g.strokeRect(-18,-40,4,34);g.fillRect(14,-40,4,34);g.strokeRect(14,-40,4,34);
  g.fillStyle='#8a6a42';g.fillRect(-16,-37,32,4);g.strokeRect(-16,-37,32,4);g.fillStyle='#5a4028';g.beginPath();g.moveTo(18,-35);g.lineTo(24,-35);g.lineTo(24,-29);g.stroke();
  g.strokeStyle='#c9b48a';g.lineWidth=1;g.beginPath();g.moveTo(0,-33);g.lineTo(0,-21);g.stroke();g.fillStyle='#7a5230';g.strokeStyle=OUT;g.lineWidth=1.4;g.beginPath();g.moveTo(-4,-22);g.lineTo(4,-22);g.lineTo(3,-15);g.lineTo(-3,-15);g.closePath();g.fill();g.stroke();
  if(t>=2){const roof=()=>{g.beginPath();g.moveTo(-26,-36);g.quadraticCurveTo(-12,-50,0,-58);g.quadraticCurveTo(12,-50,26,-36);g.quadraticCurveTo(0,-31,-26,-36);g.closePath()};roof();g.fillStyle='#c29a52';g.fill();g.stroke();
    g.save();roof();g.clip();g.strokeStyle='rgba(60,40,15,.35)';g.lineWidth=1.2;for(let k=-4;k<=4;k++){g.beginPath();g.moveTo(0,-58);g.lineTo(k*7,-30);g.stroke()}g.restore();
    g.fillStyle='#7a5230';g.beginPath();g.moveTo(9,-12);g.lineTo(17,-12);g.lineTo(16,-5);g.lineTo(10,-5);g.closePath();g.fill();g.stroke();ell(g,13,-12,4,1.4,'#2f6f88')}
  g.restore()}
function vGarden(g,x,y,t=1){g.save();g.translate(x,y);g.lineWidth=1.4;g.strokeStyle=OUT;
  if(!t){// overgrown: a dark patch of weeds
    g.fillStyle='#3e3320';g.beginPath();g.ellipse(0,0,28,11,0,0,7);g.fill();g.strokeStyle='#3f6a2e';g.lineWidth=1.3;
    for(let k=0;k<14;k++){const a=(vh(k,8)-.5)*46,b=(vh(8,k)-.5)*15,h=6+vh(k,k)*7;g.beginPath();g.moveTo(a,b);g.lineTo(a-3,b-h);g.moveTo(a,b);g.lineTo(a+2,b-h-2);g.stroke()}g.restore();return}
  g.fillStyle='#5a3e26';g.beginPath();g.ellipse(0,0,28,11,0,0,7);g.fill();g.strokeStyle='rgba(30,18,8,.5)';for(let k=-1;k<=1;k++){g.beginPath();g.moveTo(-20,k*5);g.lineTo(20,k*5);g.stroke()}g.strokeStyle=OUT;
  for(const[a,b]of[[-10,-2],[10,2]]){g.save();g.translate(a,b);g.scale(.7,.7);drawObj(g,{kind:'rootpatch',type:'node',id:a,shake:0},0,0,time);g.restore()}
  g.fillStyle='#5a4028';g.save();g.translate(24,-2);g.rotate(.5);g.fillRect(-1.5,-12,3,12);g.strokeRect(-1.5,-12,3,12);g.restore();
  if(t>=2){g.strokeStyle='#6b4a2a';g.lineWidth=1.6;g.beginPath();g.ellipse(0,0,33,14,0,Math.PI*.05,Math.PI*.95);g.stroke();g.fillStyle='#5a4028';g.strokeStyle=OUT;g.lineWidth=1.2;for(let k=0;k<7;k++){const a=Math.PI*(.08+k*.14);g.fillRect(Math.cos(a)*33-1.2,Math.sin(a)*14-8,2.4,8)}
    g.save();g.translate(-24,-6);g.fillRect(-1.2,-24,2.4,24);g.fillRect(-9,-18,18,2.4);ell(g,0,-27,5,5,'#c9b98a');g.beginPath();g.arc(0,-27,5,0,7);g.stroke();g.fillStyle='#6a5a8a';g.fillRect(-5,-17,10,9);g.strokeRect(-5,-17,10,9);g.restore()}
  g.restore()}
function vPlaque(g,x,y,txt){g.save();g.font='800 9px system-ui';const w=g.measureText(txt).width+10;g.fillStyle='rgba(16,23,15,.85)';g.strokeStyle='rgba(241,234,210,.45)';g.lineWidth=1;g.beginPath();g.roundRect(x-w/2,y-7,w,14,5);g.fill();g.stroke();
  g.fillStyle='#f1ead2';g.textAlign='center';g.textBaseline='middle';g.fillText(txt,x,y+.5);g.restore()}
function vPin(g,x,y,icon,Zs){g.save();g.translate(x,y);g.scale(1/Zs,1/Zs);g.fillStyle='rgba(16,23,15,.88)';g.strokeStyle='#f1ead2';g.lineWidth=1.5;g.beginPath();g.arc(0,0,11,0,7);g.fill();g.stroke();
  g.beginPath();g.moveTo(-4,10);g.lineTo(0,15);g.lineTo(4,10);g.fillStyle='#f1ead2';g.fill();g.font='12px "Segoe UI Emoji",system-ui';g.textAlign='center';g.textBaseline='middle';g.fillText(icon,0,1);g.restore()}
function vSpirit(g,id,x,y,sc,dir,work){const G=GRUBS[id];const fl=6+Math.sin(time*2.4+id.length)*3;cShadow(g,x,y,8*sc,3.2*sc,.16);spiritAura(g,x,y-(20+fl)*sc,26*sc);
  g.save();g.globalAlpha=.85;drawGruglin(g,x,y-fl*sc,sc*.78,{...G.look,spirit:1,dir,moving:false,work,seed:id.length*1.3},time);g.restore()}
function vChips(g,x,y,col,seed){for(let k=0;k<5;k++){const p=(time*1.4+k/5+seed)%1;const a=k*1.7+seed;g.globalAlpha=1-p;g.fillStyle=col;g.fillRect(x+Math.cos(a)*16*p-2,y-10-Math.sin(a*.7+1)*14*p+p*p*16,3.4,3.4)}g.globalAlpha=1}
// what the Gruglin is doing, as an icon over its head (H2 makes this the full now-training chip)
function taskIcon(){if(!task)return null;if(task.type==='gather')return SKILLS[NODES[task.obj.kind].skill].i;if(task.type==='refine')return SKILLS[task.rec.skill].i;if(task.type==='fight')return'⚔️';if(task.type==='summon')return'🔮';if(task.type==='restore')return'🔨';return null}
function taskProg(){if(!task)return 0;if(task.type==='gather')return task.prog/NODES[task.obj.kind].t;if(task.type==='refine')return task.prog/task.rec.t;if(task.type==='fight')return task.foe.alive?task.prog:0;if(task.type==='summon')return task.prog/2.5;if(task.type==='restore')return task.prog/5;return 0}
let HIT=[],trayTopY=0,pinTopY=0,hubDraws=0;
/* ---- G3: a hub that reacts (PLAN_polish.md G3, notes/ui.md "A hub that reacts") ---- */
// A tap reacts at once (a squash, a sound, a buzz, a name tag) and the page opens about 0.3 s later, or at once on a
// second tap. Tap state is in game time (`time`): HTAP by building id, SPT by spirit, HDEC for scenery. HIT is built
// before any squash, so a bounce never moves a tap spot. Drawing here only sets transforms on pooled state: nothing is
// allocated per frame. Calm: no squash, twirls, particles or idle life; the sound, the tag and the page stay.
const HUB_DELAY=.3,HUB_DELAY_CALM=.1,HUB_DELAY_SLIDE=.15; // G6: with page slides on, the slide starts half-way through the bounce (the village keeps drawing under it)
const HTAP={},SPT={},HDEC={k:-1,t:-1e9},HSQ={x:1,y:1},HTAG={lab:'',wx:0,wy:0,t:-1e9,w:0},HSHUT={id:'',t:-1e9,next:5},HWAVE={q:'',t:-1e9};
const HSIGN={cart:'🛒 Rummage Cart',bounty:'📜 Bounty Board',rootway:'🗺️ The Rootway',circle:'🔮 Summoning Circle'};
let hubPend=null,hubPendTo=0,meTapT=-1e9,meWaveT=-1e9,vShut=0,hubSeenT=0,hubBack=false,hpT=0,VMEX=0,VMEY=0;
// the squash and spring: 0.86 tall and 1.12 wide at the tap, a damped spring for 0.55 s (read by vBuilding, js/rebuild.js)
function hubSq(id){HSQ.x=HSQ.y=1;const t0=HTAP[id];if(t0===undefined||calmFx())return false;const p=(time-t0)/.55;if(p<0||p>=1)return false;
  const e=Math.exp(-5*p)*Math.cos(p*16);HSQ.x=1+.12*e;HSQ.y=1-.14*e;return true}
const hubShk=k=>HDEC.k!==k||calmFx()?0:Math.max(0,.45-(time-HDEC.t)); // a tapped tree shakes its leaves (drawObj's shake)
// spirits (js/vignette.js): a twirl (a flip on the x axis), a pause to look at you, a wave when you come back
function spTw(q){const t0=SPT[q];if(t0===undefined||calmFx())return 1;const p=(time-t0)/.7;return p<0||p>=1?1:Math.cos(p*Math.PI*2)}
const spLook=q=>time-(SPT[q]??-1e9)<1.4||spWave(q);
const spWave=q=>HWAVE.q===q&&time-HWAVE.t<1.6&&!calmFx();
function spRing(g,q,x,y){const a=time-(SPT[q]??-1e9);if(a<0||a>1||calmFx())return;g.globalAlpha=1-a;for(let k=0;k<6;k++){const an=k/6*Math.PI*2+a*4;hubStar(g,x+Math.cos(an)*20,y+Math.sin(an)*8-a*14,3.4)}g.globalAlpha=1}
function hubStar(g,x,y,r){g.fillStyle='#fff3b0';g.beginPath();for(let k=0;k<8;k++){const d=k%2?r*.38:r,a=k/8*Math.PI*2-Math.PI/2;g.lineTo(x+Math.cos(a)*d,y+Math.sin(a)*d)}g.closePath();g.fill()}
// the idle shutter on a lit hut (read by vHut)
function hubShut(id){if(id!==HSHUT.id||calmFx())return 0;const p=(time-HSHUT.t)/3.2;return p<0||p>=1?0:p<.12?p/.12:p<.75?1:(1-p)/.25}
// one pooled particle layer in world space. k: 0 dust puff, 1 leaf, 2 pebble, 3 ripple ring, 4 sparkle
const HPP=[];for(let i=0;i<36;i++)HPP.push({on:0,k:0,x:0,y:0,vx:0,vy:0,t:0,l:1,gy:0,r:0});let hpI=0;
function hpAdd(k,x,y,vx,vy,l,gy,t0){const p=HPP[hpI];hpI=(hpI+1)%HPP.length;p.on=1;p.k=k;p.x=x;p.y=y;p.vx=vx;p.vy=vy;p.t=t0||0;p.l=l;p.gy=gy;p.r=Math.random()*6}
function hpBurst(k,x,y){if(calmFx())return;const n=k===3?2:S.set.lite?3:6;for(let i=0;i<n;i++){const a=i/n*Math.PI*2+Math.random()*.6,r=Math.random();
  if(k===0)hpAdd(0,x+Math.cos(a)*16,y+Math.sin(a)*5,Math.cos(a)*26,-6-r*10,.6,y);
  else if(k===1)hpAdd(1,x+(r-.5)*28,y-26-Math.random()*22,0,12+r*10,1.1,y+4);
  else if(k===2)hpAdd(2,x+(r-.5)*14,y-12,(Math.random()-.5)*60,-50-r*30,.9,y+4);
  else if(k===3)hpAdd(3,x,y,0,0,.9,y,-i*.25);
  else hpAdd(4,x+Math.cos(a)*16,y-20+Math.sin(a)*8,Math.cos(a)*16,-14+Math.sin(a)*6,.8,y)}}
function hpDraw(g,dt){g.lineWidth=1;g.strokeStyle=OUT;for(let i=0;i<HPP.length;i++){const p=HPP[i];if(!p.on)continue;p.t+=dt;if(p.t<0)continue;if(p.t>=p.l){p.on=0;continue}const f=p.t/p.l;
  if(p.k===2)p.vy+=260*dt;else if(p.k===1)p.vx=Math.sin(p.t*6+p.r)*14;else if(p.k===0){p.vx*=.92;p.vy*=.92}
  p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.k===2&&p.y>p.gy){p.y=p.gy;p.vy*=-.35;p.vx*=.6}if(p.k===1&&p.y>p.gy)p.y=p.gy;
  g.globalAlpha=1-f*f;
  if(p.k===0){g.globalAlpha*=.55;g.fillStyle='#c8b490';g.beginPath();g.arc(p.x,p.y,3+f*7,0,7);g.fill()}
  else if(p.k===1){g.save();g.translate(p.x,p.y);g.rotate(p.t*5+p.r);g.fillStyle='#6fb64a';g.beginPath();g.ellipse(0,0,3.4,1.6,0,0,7);g.fill();g.stroke();g.restore()}
  else if(p.k===2){g.fillStyle='#8b8576';g.fillRect(p.x-2,p.y-2,4,3.4);g.strokeRect(p.x-2,p.y-2,4,3.4)}
  else if(p.k===3){const r=4+f*24;g.strokeStyle='#cfe8ff';g.lineWidth=1.4;g.beginPath();g.ellipse(p.x,p.y,r,r*.4,0,0,7);g.stroke();g.strokeStyle=OUT;g.lineWidth=1}
  else hubStar(g,p.x,p.y,3.6*(1-f*.5))}g.globalAlpha=1}
// a heart rises over your Gruglin after a tap (Calm: it fades where it is)
function hubHeart(g,x,y){const a=time-meTapT;if(a<0||a>1.2)return;const p=a/1.2,c=calmFx(),s=c?1:Math.min(1,.4+a*6);
  g.save();g.translate(x,y-(c?0:p*26));g.scale(s,s);g.globalAlpha=1-p*p;g.fillStyle='#ff8fae';g.strokeStyle=OUT;g.lineWidth=1.4;
  g.beginPath();g.moveTo(0,6);g.bezierCurveTo(-9,-1,-7,-9,0,-4);g.bezierCurveTo(7,-9,9,-1,0,6);g.closePath();g.fill();g.stroke();g.restore();g.globalAlpha=1}
// the name tag over a tapped building, in screen space so it shows even below plaque zoom, for 1.4 s
function hubTag(g){const a=time-HTAG.t;if(a<0||a>1.4||!HTAG.lab)return;const p=a/1.4,c=calmFx(),x=HTAG.wx*V.Z+V.ox,y=HTAG.wy*V.Z+V.oy;
  g.save();g.font='900 12px system-ui';if(!HTAG.w)HTAG.w=g.measureText(HTAG.lab).width+16;const w=HTAG.w;
  const q=Math.min(1,p*5)-1,sc=c?1:1+2.7*q*q*q+1.7*q*q;g.translate(clamp(x,w/2+4,W-w/2-4),clamp(y,108,trayTopY-16)); // kept clear of the top bar and the trayg.scale(sc,sc);g.globalAlpha=c&&p<.1?p*10:p>.8?(1-p)*5:1;
  g.fillStyle='#e9dbb2';g.strokeStyle='#24160c';g.lineWidth=2;g.beginPath();g.roundRect(-w/2,-11,w,22,6);g.fill();g.stroke();g.fillStyle='#2a1a0a';g.textAlign='center';g.textBaseline='middle';g.fillText(HTAG.lab,0,1);g.restore()}
// once a frame, before drawing: the particle clock, the welcome-back wave and the idle shutter
function hubIdle(){const pn=performance.now();if(pn-hubSeenT>1500)hubBack=true;hubSeenT=pn;const dt=clamp(time-hpT,0,.1);hpT=time;
  if(!calmFx()&&time>HSHUT.next){HSHUT.next=time+8+Math.random()*10;HSHUT.id='';const n=BUILDS.length,s0=Math.floor(Math.random()*n);
    for(let k=0;k<n;k++){const b=BUILDS[(s0+k)%n];if((b.kind==='shop'||b.kind==='burrow')&&VDRAWN&&VDRAWN.has(b.id)&&b.tier(S)){HSHUT.id=b.id;HSHUT.t=time;break}}}
  return dt}
function hubLab(id){if(HSIGN[id])return HSIGN[id];const b=BUILD_BY[id];if(!b)return'';if(b.sk&&!skillShown(b.sk))return'';return b.kind==='shop'?SKILLS[b.sk].i+' '+STATIONS[b.st].n:b.tier(S)?bIcon(b)+' '+bName(b):''}
let vTrayH=-1; // G7: how far the tray reaches up from the bottom (the tip note sits above it on short screens)
function vLayout(){const r=appEl.getBoundingClientRect(),b=$('#bottom').getBoundingClientRect();trayTopY=b.top-r.top;{const gl=$('#goal');pinTopY=gl.hidden?$('#top').getBoundingClientRect().bottom-r.top:gl.getBoundingClientRect().bottom-r.top}const tr=Math.round(r.height-trayTopY);if(tr!==vTrayH){vTrayH=tr;appEl.style.setProperty('--tray',tr+'px')}const top=96;V.cy=Math.round(top+Math.max(80,(trayTopY-top))*.5)}
function vClamp(){V.Z=clamp(V.Z,.55,1.9);const[cx,cy]=VP(0,0);V.x=clamp(V.x,cx-330,cx+330);V.y=clamp(V.y,cy-220,cy+240)}
/* ---- G5: light and depth ---- */
// A fixed dusk that lifts as you rebuild (Andy picked it over a day/dusk cycle). After the world is drawn and before
// any name, chip or floater: a multiply grade, then a light layer added on top (window and door pools, the Circle's
// violet wash, the lantern's spot), fireflies that gather where the light is, and the edge vignette. So dusk never
// dims what you read, and the grade never touches the UI. The light layer is drawn at half resolution into its own
// canvas from pre-drawn sprites, and redrawn only when the view moves or every third frame: nothing is allocated per
// frame. Lite skips the light layer and the fireflies. Calm keeps the light, without flicker.
const hubDusk=()=>.8-.35*rebuiltFrac();
const VL=[];for(let k=0;k<40;k++)VL.push({id:'',x:0,y:0,rx:0,s:0,a:0});let vlN=0;// light spots this frame (world px)
// s: 0 a warm ground pool, 1 the Circle's violet wash, 2 a bright window or door glow, 3 the lantern's pale spot
function vLight(id,x,y,rx,s,a){if(vlN>=VL.length)return;const L=VL[vlN++];L.id=id;L.x=x;L.y=y;L.rx=rx;L.s=s;L.a=a}
function vLitB(b,x,y){const L=b.light,sc=(b.o&&b.o.s)||1,dy=b.kind==='shop'?-2:0;
  vLight(b.id,x+L.p[0]*sc,y+dy+L.p[1]*sc,L.p[2]*sc,0,.85);vLight(b.id,x+L.w[0]*sc,y+dy+L.w[1]*sc,16*sc,2,.8)}
let lightPasses=0,lightDraws=0,hubMs=0,hubMsSum=0,hubMsN=0;// test hooks: passes run, light-layer redraws, frame time (test mode)
const LG={c:null,x:null,w:0,h:0,ox:NaN,oy:NaN,Z:0,n:-1,f:0,spr:null,vig:null,vW:0,vH:0,vY:0,dk:-1,gr:'',grL:''};
function lgSprites(){const mk=(r,g_,b_,mid)=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),rg=x.createRadialGradient(32,32,0,32,32,32);
    rg.addColorStop(0,`rgba(${r},${g_},${b_},1)`);rg.addColorStop(mid,`rgba(${r},${g_},${b_},.45)`);rg.addColorStop(1,`rgba(${r},${g_},${b_},0)`);x.fillStyle=rg;x.fillRect(0,0,64,64);return c};
  return[mk(255,186,98,.35),mk(150,112,232,.45),mk(255,226,160,.25),mk(236,226,255,.3)]}
function hubLight(g,ox,oy){lightPasses++;const dk=hubDusk(),lite=S.set.lite,calm=calmFx();
  if(dk!==LG.dk){LG.dk=dk;const m=d=>`rgb(${255-d*120|0},${255-d*110|0},${255-d*60|0})`;LG.gr=m(dk);LG.grL=m(dk*.6)} // strings only when the dusk changes
  g.globalCompositeOperation='multiply';g.fillStyle=lite?LG.grL:LG.gr;g.fillRect(0,0,W,H);g.globalCompositeOperation='source-over';
  if(!lite){if(!LG.spr)LG.spr=lgSprites();const k=DPR/2,w=Math.max(1,Math.ceil(W*k)),h=Math.max(1,Math.ceil(H*k));
    if(!LG.c){LG.c=document.createElement('canvas');LG.x=LG.c.getContext('2d')}if(w!==LG.w||h!==LG.h){LG.c.width=LG.w=w;LG.c.height=LG.h=h;LG.n=-1}
    LG.f++;const moved=ox!==LG.ox||oy!==LG.oy||V.Z!==LG.Z||vlN!==LG.n;
    if(moved||(!calm&&LG.f%3===0)){lightDraws++;LG.ox=ox;LG.oy=oy;LG.Z=V.Z;LG.n=vlN;const x=LG.x;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,w,h);x.globalCompositeOperation='lighter';
      for(let i=0;i<vlN;i++){const L=VL[i],cx=(L.x*V.Z+ox)*k,cy=(L.y*V.Z+oy)*k,rx=L.rx*V.Z*k,ry=L.s===2||L.s===3&&L.rx<20?rx:rx*.42;
        if(cx+rx<0||cx-rx>w||cy+ry<0||cy-ry>h)continue;const fl=calm||L.s===1?1:.86+.14*Math.sin(time*(L.s===2?7:5)+L.x*.13);
        x.globalAlpha=Math.min(1,L.a*(.35+.8*dk)*fl);x.drawImage(LG.spr[L.s],cx-rx,cy-ry,rx*2,ry*2)}
      x.globalAlpha=1;x.globalCompositeOperation='source-over'}
    g.globalCompositeOperation='lighter';g.drawImage(LG.c,0,0,w,h,0,0,W,H);
    // fireflies: two drift round each warm pool (at most 16), a slow blink (steady with Calm)
    g.fillStyle='rgb(232,255,170)';let n=0;for(let i=0;i<vlN&&n<16;i++){const L=VL[i];if(L.s!==0)continue;for(let j=0;j<2&&n<16;j++,n++){const q=i*2.3+j*3.7;
      const fx=(L.x+Math.cos(time*.45+q)*L.rx*.7)*V.Z+ox,fy=(L.y-14-Math.abs(Math.sin(time*.6+q*1.7))*26+Math.sin(time*1.3+q)*6)*V.Z+oy;if(fx<-4||fx>W+4||fy<-4||fy>H+4)continue;
      g.globalAlpha=(calm?.55:.3+.45*Math.max(0,Math.sin(time*2.6+q*2.1)))*(dk-.25)*1.6;g.beginPath();g.arc(fx,fy,1.7,0,7);g.fill()}}
    g.globalAlpha=1;g.globalCompositeOperation='source-over'}
  // the soft dark edge, so the forest fades off and the middle of the village is lit (cached; redrawn on resize)
  const vy=Math.round(V.cy);if(!LG.vig||LG.vW!==W||LG.vH!==H||LG.vY!==vy){LG.vW=W;LG.vH=H;LG.vY=vy;if(!LG.vig)LG.vig=document.createElement('canvas');const c=LG.vig,q=4;c.width=Math.ceil(W/q);c.height=Math.ceil(H/q);
    const x=c.getContext('2d'),vg=x.createRadialGradient(W/2/q,vy/q,Math.min(W,H)*.32/q,W/2/q,vy/q,Math.max(W,H)*.75/q);vg.addColorStop(0,'rgba(8,12,14,0)');vg.addColorStop(1,'rgba(8,12,14,.6)');x.fillStyle=vg;x.fillRect(0,0,c.width,c.height)}
  g.drawImage(LG.vig,0,0,W,H)}
function hubRender(){hubDraws++;const hT0=performance.now();vlN=0;const g=ctx;g.setTransform(1,0,0,1,0,0);vLayout();const hdt=hubIdle();
  if(!V.init){V.init=true;const[x,y]=VP(0,0);V.x=x;V.y=y;V.Z=clamp(W/430,.7,1.2)*.85}
  V.Z=clamp(V.Z,.55,1.9);
  if(V.pan){const p=clamp((time-V.pan.t0)/1.4,0,1),e=p<.5?2*p*p:1-Math.pow(-2*p+2,2)/2;V.x=V.pan.x0+(V.pan.x1-V.pan.x0)*e;V.y=V.pan.y0+(V.pan.y1-V.pan.y0)*e;if(p>=1)V.pan=null} // the door's reveal (D3)
  g.fillStyle='#14241a';g.fillRect(0,0,cv.width,cv.height);
  const sx=shake>0?rnd(-4,4)*shake:0,sy=shake>0?rnd(-4,4)*shake:0;
  const ox=W/2-V.x*V.Z+sx,oy=V.cy-V.y*V.Z+sy;g.setTransform(DPR*V.Z,0,0,DPR*V.Z,DPR*ox,DPR*oy);g.lineJoin='round';V.ox=ox;V.oy=oy;
  const scr=(x,y)=>[x*V.Z+ox,y*V.Z+oy];HIT=[];const hit=(x,y,r,act,lift=0)=>{if(act.sk&&!skillShown(act.sk))act={notyet:1};const[a,b]=scr(x,y-lift);HIT.push({x:a,y:b,r:r*V.Z,act,wx:x,wy:y})};
  vGround(g);const[ccx,ccy]=VP(0,0);if(hubSq('circle')){g.save();g.translate(ccx,ccy);g.scale(HSQ.x,HSQ.y);vCircle(g,0,0,S.grubs.length?1:.35);g.restore()}else vCircle(g,ccx,ccy,S.grubs.length?1:.35);hit(ccx,ccy,60,{sk:'summon',bid:'circle'});vLight('circle',ccx,ccy+4,118,1,S.grubs.length?.55:.18);VDRAWN=new Set();VSPOT={};vLabs=[];
  const L=[];const at=(i,j,fn,lab)=>{const[x,y]=VP(i,j);L.push({d:i+j,fn:()=>fn(x,y),x,y,lab})};
  const vis=(x,y)=>{const[a,b]=scr(x,y);return a>-60&&a<W+60&&b>-20&&b<H+120};
  const TL=vTrees();for(let n=0;n<TL.length;n++){const[i,j,k]=TL[n];if(Math.hypot(i+8,j+.8)<1.6)continue;const[x,y]=VP(i,j);if(vis(x,y))L.push({d:i+j,fn:()=>drawObj(g,{kind:k,type:'node',shake:hubShk(n)},x,y,time)})}
  const wob=(x,y,o,fn)=>{g.save();g.translate(x,y);g.rotate(o.r||0);g.transform(1,0,o.sk||0,1,0,0);g.scale(o.s||1,o.s||1);fn();g.restore()};
  // the buildings (H3, js/rebuild.js): rubble, rebuilt or upgraded; only what is on screen is drawn. Rubble has no name.
  const vis2=(x,y)=>{const[a,b]=scr(x,y);return a>-110&&a<W+110&&b>-40&&b<H+140};
  for(const b of BUILDS){const t=b.tier(S);if(b.hidden0&&!t)continue;const[i,j]=b.at;const[x0,y0]=VP(i,j);if(!vis2(x0,y0))continue;
    const lab=b.sk&&!skillShown(b.sk)?null:b.kind==='shop'?[SKILLS[b.sk].i,STATIONS[b.st].n]:t?[bIcon(b),bName(b)]:null;
    at(i,j,(x,y)=>{VDRAWN.add(b.id);vShut=hubShut(b.id);vBuilding(g,b,x,y,t,wob);vShut=0;if(b.light&&t>=b.light.min)vLitB(b,x,y);
      const act=b.kind==='burrow'?{burrow:b.rid}:b.kind==='camp'?{sheet:'map'}:b.kind==='door'?{sheet:'delve'}:(b.kind==='shop'||b.kind==='well'||b.kind==='garden'||t)?{sk:b.sk}:{rubble:b.id};if(!act.rubble){act.bid=b.id;act.t=t}
      hit(x,y,b.kind==='shop'||(b.kind==='burrow'&&t)||b.kind==='door'?40:b.kind==='well'?26:30,act,b.kind==='shop'||(b.kind==='burrow'&&t)||b.kind==='door'?24:6)},lab)}
  // guide phase 4: after the combat reveal a Mudslug nibbles in the Moss Garden until the first one is beaten (tap: Hunt)
  if(gardenSlug())at(GSLUG[0],GSLUG[1],(x,y)=>{VDRAWN.add('gardenslug');const c=calmFx(),k=time*.9%1;g.save();g.translate(x,y);g.scale(1.3,1.3);drawFoe(g,{kind:'mudslug',dir:-1,flash:0,bump:c||k>.25?0:k,seed:2},0,0,c?0:time);g.restore();hit(x,y,20,{sheet:'hunt',slug:1},8)});
  // the shop upgrades show in the village
  if(S.up.lantern)at(1.9,-1.4,(x,y)=>{VDRAWN.add('lantern');vLantern(g,x,y);vLight('lantern',x+8,y+6,42,3,.7);vLight('lantern',x+10,y-30,14,3,.7)});
  const jobs=S.grubs.filter(q=>!inParty(q)&&HOME[q]);const homed=q=>jobs.includes(q)&&homeOf(q);const busy=k=>(k==='twigtree'&&homed('chopsy'))||(k==='copperrock'&&homed('clonk'));
  VTREES.forEach(([i,j,k],n)=>at(i,j,(x,y)=>{drawObj(g,{kind:k,type:'node',shake:Math.max(busy(k)&&(time*1.1%1)<.15?.2:0,hubShk(1000+n))},x,y,time);if(VTAP[k])hit(x,y,24,{sk:VTAP[k],tr:1000+n,tk:k},k==='twigtree'||k==='mossoak'?26:8)}));
  const sign=(id,x,y)=>{if(hubSq(id)){g.save();g.translate(x,y);g.scale(HSQ.x,HSQ.y);drawObj(g,{kind:id,type:'sign',shake:0},0,0,time);g.restore()}else drawObj(g,{kind:id,type:'sign',shake:0},x,y,time)};
  at(2.9,1.2,(x,y)=>{sign('cart',x,y);hit(x,y,26,{sheet:'shop',bid:'cart'},10)},['🛒','Rummage Cart']);
  at(-2.2,-1.8,(x,y)=>{sign('bounty',x,y);if(S.up.bounty4){VDRAWN.add('bounty4');vNote(g,x+14,y-14)}hit(x,y,24,{sheet:'play',bid:'bounty'},18)},['📜','Bounty Board']);
  at(-2.4,-7.6,(x,y)=>{sign('rootway',x,y);hit(x,y,26,{sheet:'map',bid:'rootway'},14)},['🗺️','The Rootway']);
  at(-.1,-.1,()=>vStones(g,ccx,ccy,Math.min(9,1+S.grubs.length)));
  // a spirit works at its rebuilt building (moving in from the Circle when it is rebuilt); with no home yet it
  // drifts round the Circle, its finds still popping up over it
  jobs.forEach((q,n)=>{const H_=homeOf(q);const a=n/Math.max(1,jobs.length)*Math.PI*2+time*.07;const di=Math.cos(a)*2.3,dj=Math.sin(a)*2.3;
    if(H_){const[,i,j,dir]=H_;const m=MOVEIN[q]!=null?clamp((time-MOVEIN[q])/MOVE_T,0,1):1;const mv=m<1?moveInAt(q,di,dj,i,j,m):null;
      at(mv?mv.i:i,mv?mv.j:j,(x,y)=>{VDRAWN.add(q);let px=x,py=y;if(!mv)[px,py]=vJob(g,q,x,y,dir);else{py=y-mv.lift;vSpirit(g,q,x,py,.9,mv.dir,false);vJobPop(g,q,x,py,8)}VSPOT[q]={x:px,y:py,home:H_[0]};hit(px,py,22,{sheet:'gruglins',sp:q},24)})}
    else at(di,dj,(x,y)=>{VDRAWN.add(q);const tw=spTw(q);g.save();if(tw!==1){g.translate(x,0);g.scale(tw,1);g.translate(-x,0)}vSpirit(g,q,x,y,.9,spLook(q)?(VMEX>x?1:-1):Math.sin(a)>0?-1:1,false);g.restore();spRing(g,q,x,y-34);vJobPop(g,q,x,y,8);VSPOT[q]={x,y,home:null};hit(x,y,22,{sheet:'gruglins',sp:q},24)})});
  const work=!!(task&&task.arrived&&(task.type!=='fight'||task.foe.alive));
  const[mx0,my0]=VP(VME[0],VME[1]);VMEX=mx0;VMEY=my0;S.party.forEach((q,k)=>{const[i,j]=VPARTY[k%4];at(i,j,(x,y)=>{VDRAWN.add('party:'+q);vParty(g,q,k,x,y,work,mx0,my0);hit(x,y,22,{sheet:'gruglins',sp:q},24)})});
  at(VME[0],VME[1],(x,y)=>{const lunge=P.lungeT>0?Math.sin(P.lungeT/.25*Math.PI)*6:0;VME_S={x:ox+x*V.Z,y:oy+(y-22)*V.Z};const wv=time-meWaveT<1.2&&!calmFx();drawGruglin(g,x-lunge,y-meHop(),1.1,meLook({dir:-1,moving:false,work:work&&!wv,wave:wv,seed:0}),time);if(S.up.magpie){VDRAWN.add('magpie');vPouch(g,x+9-lunge,y-12)}hubHeart(g,x,y-62);hit(x,y,26,{me:2},30)});
  L.sort((a,b)=>a.d-b.d);for(const e of L)e.fn();
  hpDraw(g,hdt); // G3: dust, leaves, pebbles, ripples and sparkles from taps
  if(hubBack){hubBack=false;if(!calmFx())for(const q in VSPOT){HWAVE.q=q;HWAVE.t=time;break}} // a spirit waves when you come back
  // the repair moment: building dust where something was just rebuilt
  for(const f of VFXB){const a=time-f.b;if(a<0||a>2.2)continue;const b=BUILD_BY[f.id];const[x,y]=VP(b.at[0],b.at[1]);vDust(g,x,y,a)}
  g.setTransform(DPR,0,0,DPR,0,0);hubLight(g,ox,oy);g.setTransform(DPR*V.Z,0,0,DPR*V.Z,DPR*ox,DPR*oy); // G5: grade and light, under every label
  // names when zoomed in, icon pins when zoomed out
  for(const e of L)if(e.lab){vLabs.push(e.lab[1]);if(V.Z>=1.15)vPlaque(g,e.x,e.y+24,e.lab[0]+' '+e.lab[1]);else vPin(g,e.x,e.y-74,e.lab[0],V.Z)}
  if(V.Z>=1.15)vPlaque(g,ccx,ccy+44,'🔮 Summoning Circle');
  // over your Gruglin: the now-training chip, a progress ring round the task icon plus its name (the ring, not a colour, carries it); tap opens its page
  const[mx,my]=VP(VME[0],VME[1]);const nc=nowChip(g,mx,my-80);if(nc){const ts=taskSkill();const[a,b]=scr(nc.x,nc.y);HIT.push({x:a,y:b,r:nc.r*V.Z,act:task.type==='fight'?{sheet:'hunt',chip:1}:ts?{sk:ts,chip:1}:{me:1,chip:1}})}
  // Lucky Finds glint around your Gruglin
  for(const l of LUCK){const[x,y]=VP(VME[0]+(l.x-P.x)*1.2,VME[1]+(l.y-P.y)*1.2);const b=Math.abs(Math.sin(time*3+l.seed))*6,fade=Math.min(1,l.t/6);g.globalAlpha=fade;
    const rg=g.createRadialGradient(x,y-18-b,1,x,y-18-b,22);rg.addColorStop(0,'rgba(255,230,140,.7)');rg.addColorStop(1,'rgba(255,230,140,0)');g.fillStyle=rg;g.beginPath();g.arc(x,y-18-b,22,0,7);g.fill();
    cShadow(g,x,y,8,3.5,.25);g.fillStyle='#c9a04a';g.strokeStyle=OUT;g.lineWidth=1.5;g.beginPath();g.moveTo(x-8,y-12-b);g.quadraticCurveTo(x-10,y-26-b,x,y-27-b);g.quadraticCurveTo(x+10,y-26-b,x+8,y-12-b);g.closePath();g.fill();g.stroke();ell(g,x,y-27-b,4,2,'#8a6a2a');
    for(let k=0;k<3;k++){const a=time*2+k*2.1+l.seed;ell(g,x+Math.cos(a)*14,y-20-b+Math.sin(a)*8,1.6,1.6,'#fff7c0')}g.globalAlpha=1;hit(x,y,30,{lucky:l},18)}
  // floaters (gains and hits) rise over your Gruglin
  g.textAlign='center';g.textBaseline='alphabetic';floats.forEach((f,k)=>drawFloat(g,f,mx+((k%3)-1)*14,my-96-f.t*26-(floats.length-1-k)*4));g.globalAlpha=1;
  g.setTransform(DPR,0,0,DPR,0,0);
  vGoalPin(g); // phase 3: the goal pin (js/guide.js), between the goal bar and the tray
  hubTag(g);
  if(hurtFlash>0){g.fillStyle=`rgba(255,40,20,${hurtFlash*.6})`;g.fillRect(0,0,W,H)}
  hubMs=performance.now()-hT0;if(TEST){hubMsSum+=hubMs;hubMsN++}}

/* ---- village input: drag to look around, pinch or scroll to zoom, tap to open ---- */
const vPtr=new Map();let vDown=null,vPinch=0;
cv.addEventListener('pointerdown',e=>{unlockAudio();cv.setPointerCapture?.(e.pointerId);vPtr.set(e.pointerId,[e.clientX,e.clientY]);if(vPtr.size===1)vDown={x:e.clientX,y:e.clientY,t:performance.now(),moved:false};else{vDown=null;vPinch=0}});
cv.addEventListener('pointermove',e=>{if(!vPtr.has(e.pointerId))return;const o=vPtr.get(e.pointerId);vPtr.set(e.pointerId,[e.clientX,e.clientY]);
  if(vPtr.size===1){if(vDown&&Math.hypot(e.clientX-vDown.x,e.clientY-vDown.y)>10)vDown.moved=true;if(!vDown||vDown.moved){V.x-=(e.clientX-o[0])/V.Z;V.y-=(e.clientY-o[1])/V.Z;vClamp()}}
  else{const[a,b]=[...vPtr.values()];const d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(vPinch)V.Z*=d/vPinch;vPinch=d;vClamp()}});
const vUp=e=>{const d=vDown;vPtr.delete(e.pointerId);if(vPtr.size<2)vPinch=0;if(d&&!d.moved&&e.type==='pointerup'&&performance.now()-d.t<700){const r=cv.getBoundingClientRect();hubTap(e.clientX-r.left,e.clientY-r.top)}if(!vPtr.size)vDown=null};
cv.addEventListener('pointerup',vUp);cv.addEventListener('pointercancel',vUp);
cv.addEventListener('wheel',e=>{e.preventDefault();V.Z*=e.deltaY>0?1/1.1:1.1;vClamp()},{passive:false});
function hubZoom(d){if(!d){V.init=false;return}V.Z*=d>0?1.2:1/1.2;vClamp()}
function hubTap(sx,sy){if(sheetMode){closeSheet();return}let best=null,bd=1e9;
  for(const h of HIT){const d=Math.hypot(sx-h.x,sy-h.y);if(d<h.r&&d<bd+(h.act.lucky?40:0)){bd=d;best=h}}
  if(hubPend){if(best&&best.act.me&&hubPend.me&&!calmFx()){meWaveT=time;sfx('hhop')}hubFlush();return} // a second tap opens the page at once (on you: a wave)
  if(!best){hubDecorTap(sx,sy);return}
  const r=hubReact(best);if(r!==true){hubAct(best.act,r==='q');return}
  hubPend=best.act;clearTimeout(hubPendTo);hubPendTo=setTimeout(hubFlush,(calmFx()?HUB_DELAY_CALM:trOff()?HUB_DELAY:HUB_DELAY_SLIDE)*1000)}
// G3: the reaction to a tap; true when a page should open after the bounce
function hubReact(h){const a=h.act,x=h.wx,y=h.wy;if(a.lucky||a.chip||a.goal)return false;
  if(a.rubble||a.notyet){sfx('hthud');hpBurst(2,x,y);return'q'} // rubble, or a skill the guide hasn't brought in: a dull thud and a pebble tumble, never a name
  if(a.slug){sfx('squelch');hpBurst(1,x,y);return true} // the garden Mudslug (guide phase 4)
  if(a.me){meTapT=time;meCheerT=performance.now();sfx('hhop');return true} // the G2 cheer hop, and a heart
  if(a.sp){SPT[a.sp]=time;sfx('hchime',a.sp);return true}
  if(a.tr){HDEC.k=a.tr;HDEC.t=time;const st=a.tk==='copperrock'||a.tk==='junkpile';sfx(a.tk==='copperrock'?'hstone':st?'hthud':'hleaf');hpBurst(st?2:1,x,y);return true}
  if(a.bid){const b=BUILD_BY[a.bid],k=b?b.kind:a.bid;
    if(b&&!a.t&&k!=='shop'){sfx('hthud');hpBurst(2,x,y);return true} // still rubble, but it has a page (a burrow sign, the well's winch)
    HTAP[a.bid]=time;if(k==='well'){sfx('hstone');hpBurst(3,x,y-2)}else if(k==='circle'){sfx('hhum');hpBurst(4,x,y+30)}else{sfx('htock');hpBurst(0,x,y)}
    const lab=hubLab(a.bid);if(lab){HTAG.lab=lab;HTAG.w=0;HTAG.wx=x;HTAG.wy=y-(k==='circle'?36:84);HTAG.t=time}return true}
  return false}
function hubFlush(){const a=hubPend;if(!a)return;hubPend=null;clearTimeout(hubPendTo);if(B||D||sheetMode)return;hubAct(a,true)} // a board, a delve or a sheet that opened meanwhile wins
// scenery with no page (the forest ring, bushes and pines in the village): a leaf shake, found only when tapped
function hubDecorTap(sx,sy){if(V.ox===undefined)return false;const L=vTrees(),n=L.length;let best=-1,bd=1e9,bx=0,by=0;
  for(let k=0;k<n+VTREES.length;k++){const e=k<n?L[k]:VTREES[k-n];if(k>=n&&VTAP[e[2]])continue;if(k<n&&Math.hypot(e[0]+8,e[1]+.8)<1.6)continue;
    const[x,y]=VP(e[0],e[1]);const d=Math.hypot(sx-(x*V.Z+V.ox),sy-((y-18)*V.Z+V.oy));if(d<24*V.Z&&d<bd){bd=d;best=k;bx=x;by=y}}
  if(best<0)return false;HDEC.k=best<n?best:1000+best-n;HDEC.t=time;sfx('hleaf');hpBurst(1,bx,by);return true}
function hubAct(a,quiet){if(!quiet)sfx('tap');if(a.lucky){collectLucky(a.lucky);return}if(a.rubble){toast('Just rubble, for now.');return}if(a.notyet){toast('Not yet. Follow your goal.');return}if(a.goal){goalGo();return}if(a.sk){openSkill(a.sk);return}if(a.sheet){openSheet(a.sheet);return}
  if(a.burrow){S.seen.burrow=1;openSheet('sign',burrowSign(a.burrow));return}if(a.me===2){openMe('change');return}if(a.me){openSheet(task&&task.type==='fight'?'hunt':'bag')}}
function burrowSign(rid){const b=BURROWS.find(b=>b[4]===rid);return{kind:'burrow',rid,label:b[2],d:b[3]}}

/* ---- the skill tray: compact chips by group, folds down to a handle ---- */
let trayOpen=true,trayKey='';
function renderTray(){renderNow();const cur=task&&task.type==='gather'?NODES[task.obj.kind].skill:task&&task.type==='refine'?task.rec.skill:task&&task.type==='fight'?'combat':null;
  guideSync();const shown=Object.keys(SKILLS).filter(skillShown),nw=[...NEWSK].filter(k=>SKILLS[k]);
  const key=trayOpen+'|'+cur+'|'+shown.join(',')+'|'+nw.join(',')+'|'+Object.keys(SKILLS).map(k=>lv(k)+':'+Math.round(xpFrac(k)*20)).join(',');if(key===trayKey)return;
  const before=new Set([...$('#trayB').querySelectorAll('.skc')].map(b=>b.dataset.a));trayKey=key;
  $('#tray').classList.toggle('shut',!trayOpen);$('#trayH').textContent=(trayOpen?'▾ Skills':'▴ Skills')+(!trayOpen&&nw.length?' · NEW':'');
  // the guide (PLAN_guide.md D1): only the skills brought in so far, a group only once it has one; a skill that
  // arrives this session pops in with a NEW tag (text and a notched corner) until it is tapped
  $('#trayB').innerHTML=TRAY.map(([gn,ks])=>[gn,ks.filter(k=>shown.includes(k))]).filter(([,ks])=>ks.length).map(([gn,ks])=>`<div class="grp${gn==='Summoning'?' sum':''}"><h5>${gn}</h5><div class="chips">${ks.map(k=>{const on=cur===k||(cur==='combat'&&COMBAT.has(k)),n=NEWSK.has(k);return`<button class="skc${on?' tr':''}${n?' isnew':''}${n&&before.size&&!before.has(k)?' popin':''}" data-act="openSk" data-a="${k}" aria-label="${SKILLS[k].n} level ${lv(k)}${n?', new':''}">${icoHTML(k,22)}<b>${lv(k)}</b>${gn==='Summoning'?`<span class="nm">${SKILLS[k].n}</span>`:''}${n?'<span class="newt" aria-hidden="true">NEW</span>':''}<span class="xb"><u data-xpb="tray:${k}" style="width:${xpFrac(k)*100}%"></u></span></button>`}).join('')}</div></div>`).join('');rewardScan($('#trayB'))}
function xpFrac(k){const l=lv(k),x=S.xp[k]||0,a=XPT[l],b=XPT[l+1]||a+1;return l>=MAXL?1:clamp((x-a)/(b-a),0,1)}

/* =================== PAGES: skills, Hunt, Map =================== */
const thumbs={};
function nodeThumb(k){if(thumbs[k])return thumbs[k];const c=document.createElement('canvas');c.width=c.height=88;const g=c.getContext('2d');const big=/glowcap|elderroot|mossoak/.test(k);const z=big?.62:k.endsWith('spot')||k==='troutspot'?1.4:1.05;g.translate(44,k.endsWith('spot')||k==='troutspot'?54:78);g.scale(z,z);
  if(k.endsWith('spot')||k==='troutspot'){ell(g,0,0,26,13,'#2f6f88');g.strokeStyle='rgba(230,250,255,.6)';g.lineWidth=1.4;g.beginPath();g.ellipse(0,0,12,6,0,0,7);g.stroke();g.beginPath();g.ellipse(0,0,20,10,0,0,7);g.stroke();
    if(k==='eelspot'){g.strokeStyle='rgba(30,60,50,.8)';g.lineWidth=3;g.beginPath();g.moveTo(-8,1);g.quadraticCurveTo(0,-5,8,1);g.stroke()}else ell(g,4,-3,2,2,'rgba(230,250,255,.9)')}
  else drawObj(g,{kind:k,type:'node',id:1,shake:0},0,0,0);return thumbs[k]=c.toDataURL()}
function spiritFor(sk){for(const[g,G]of Object.entries(GRUBS)){if(G.sk===sk||(G.sk==='refine'&&REFINE.has(sk)&&sk!=='summon'))return g}return null}
const lockBtn=l=>`<span class="lk" aria-label="Locked until level ${l}">${icoHTML('lock',16,'bare')} ${l}</span>`;
function levelCard(sk){const l=lv(sk),x=Math.floor(S.xp[sk]||0),a=XPT[l],b=XPT[l+1]||a+1,nx=nextUnlock(sk);
  return`<div class="lvc"><div class="lvi">${icoHTML(sk,40)}</div><div class="lvb"><div class="top"><b><span class="lvw">Level</span><span class="lvs">Lv</span> <span data-roll="lv:${sk}">${l}</span></b><span><span data-roll="xp:${sk}">${x.toLocaleString()}</span>${l<MAXL?' / '+b.toLocaleString():''} XP</span></div><div class="bar prog"><i data-xpb="lvc:${sk}" style="width:${xpFrac(sk)*100}%"></i><span>${l<MAXL?(b-x).toLocaleString()+' XP to level '+(l+1):'Max level'}</span></div>${nx?`<div class="nx">Next unlock: ${icoHTML('lock',13,'bare')} ${esc(nx)}</div>`:''}</div></div>`}
const goalMark=on=>on?`<span class="goaltag">${icoHTML('goal',13,'bare')} Goal</span>`:'';
function skillPageHTML(sk){const S_=SKILLS[sk];let h=`<canvas class="vig" data-vig="sk:${sk}" width="748" height="300" role="img" aria-label="${esc(S_.n)}: ${esc(meName()||'your Gruglin')} at work"></canvas>`+levelCard(sk);
  if(GATHER.has(sk)){for(const pl of placeList()){const kinds=Object.keys(NODES).filter(k=>NODES[k].skill===sk&&nodePlace(k)===pl).sort((a,b)=>NODES[a].lvl-NODES[b].lvl);if(!kinds.length)continue;
      const P_=PLACES[pl];h+=`<div class="plh">${P_.i} ${P_.n}${pl==='hub'&&P_.spot[sk]?' · '+P_.spot[sk]:''}</div>`;
      for(const k of kinds){const N_=NODES[k],lock=lv(sk)<N_.lvl,on=task&&task.type==='gather'&&task.obj.kind===k,gl=GOAL.node===k&&!on;
        h+=`<div class="rw${on?' on':''}${lock?' lock':''}${gl?' goal':''}"><img src="${nodeThumb(k)}" alt=""><div class="bd"><b>${N_.n}${goalMark(gl)}</b><small>${lock?'Needs level '+N_.lvl:'Lv '+N_.lvl} · ${N_.t}s · ${N_.xp} XP · ${icoHTML(N_.item,16)} ${ITEMS[N_.item].n}</small>${lock?'':`<small class="st3">${starStr(S.mastery[k]||0)} <span class="muted">mastery</span></small>`}</div>
        ${lock?lockBtn(N_.lvl):`${on?`<button class="btn alt" data-act="stopT">${icoHTML('stop',14,'bare')} Stop</button>`:`<button class="btn" data-act="trainN" data-a="${k}">Train</button>`}<button class="btn alt" data-act="focus" data-a="${k}">${icoHTML('focus',14,'bare')} Focus</button>`}</div>`}}}
  else{const st=STATION_OF[sk];const ST=STATIONS[st];
    if(sk==='summon'){h+=`<div class="plh">🔮 ${ST.n}</div>`;let shown=false;
      for(const g of GRUB_ORDER){const G=GRUBS[g];if(S.grubs.includes(g))continue;const hint=spiritHinted(g),lok=lv('summon')>=G.lvl&&!hint;const can=lok&&Object.entries(G.cost).every(([k,n])=>has(k,n));shown=true;const gl=GOAL.spirit===g;
        h+=`<div class="card${gl?' goal':''}"><div class="gcard"><img src="${lok?portrait(g):portraitSil()}" alt=""><div style="flex:1;min-width:0"><div class="t">${lok?G.n:'???'} <small>${lok?G.title:''}</small>${goalMark(gl)}</div>
        ${lok?`<p><span class="tag p">PASSIVE</span>${G.passive}</p><p><span class="tag a">ACTIVE</span>${icoHTML(GRUB_AB[g],15,'bare')} <b>${G.act.n}</b>: ${actD(g)}</p><div class="req">${reqHTML(G.cost)}</div><div style="margin-top:8px"><button class="btn vio" data-act="summon" data-a="${g}" ${can?'':'disabled'}>Call ${G.n}</button></div>`:`<p class="muted">${hint?'Not yet. Follow your goal.':`Reach Summongineering ${G.lvl} to learn this summoning.`}</p>`}</div></div></div>`;break}
      if(!shown)h+=`<p class="muted small">Every spirit that lingers in Hollowburrow has answered.</p>`;h+=`<div class="plh">🧿 Bind charms</div>`}
    else h+=`<div class="plh">🏡 Hollowburrow · ${ST.n}</div>`;
    for(const r of RECIPES[st]){if(recHidden(r))continue;const out=Object.keys(r.out)[0],lock=lv(sk)<r.lvl,ok=hasInputs(r),on=task&&task.type==='refine'&&task.rec===r,gl=GOAL.rec===r.id&&!on;
      h+=`<div class="rw${on?' on':''}${lock?' lock':''}${gl?' goal':''}">${itemChip(out)}<div class="bd"><b>${ITEMS[out].n}${r.out[out]>1?' ×'+r.out[out]:''}${goalMark(gl)}</b><small>${lock?'Needs level '+r.lvl:'Lv '+r.lvl} · ${r.t}s · ${r.xp} XP${ITEMS[out].heal?` · heals ${ITEMS[out].heal}`:''}${ITEMS[out].gear?' · '+gearText(ITEMS[out].gear):''}</small>${lock?'':`<div class="req">${reqHTML(r.in)}</div>`}</div>
      ${lock?lockBtn(r.lvl):`<div class="bcol">${on?`<button class="btn alt" data-act="stopT">${icoHTML('stop',14,'bare')} Stop</button>`:`<button class="btn" data-act="trainR" data-a="${st}:${r.id}" ${ok?'':'disabled'}>Train</button>`}${st!=='circle'&&!ITEMS[out].gear?`<button class="btn alt" data-act="craftB" data-a="${st}:${r.id}">${icoHTML('focus',14,'bare')} Focus</button>`:''}</div>`}</div>`}}
  const sp=spiritFor(sk);if(sp&&S.grubs.includes(sp)){const G=GRUBS[sp];h+=`<div class="spc"><img src="${portrait(sp)}" alt=""><div style="flex:1;min-width:0"><b>${G.n}</b> <small>${G.passive}</small>${bondBar(sp)}${inParty(sp)?'<small>In your party.</small>':HOME[sp]&&!homeOf(sp)?'<small>🔮 Drifting by the Circle until it has a home again.</small>':`<small>🛠️ ${JOBS[sp].d} while not in your party.</small>`}</div></div>`}
  return[`${S_.i} ${S_.n}`,h]}
function stars3(k){return`<span class="st3">${starStr(S.foeStars[k]||0)}</span>`}
function huntPageHTML(){let h=!skillShown('attack')?`<div class="card small">Max HP <b>${maxHP()}</b> · Max hit <b>${maxHit()}</b><div class="small muted" style="margin-top:4px">Pests have crept into the village. Pick one below and tap Battle.</div></div>`:`<div class="card small">Combat level <b>${combatLvl()}</b> · Max hit <b>${maxHit()}</b> · Defense <b>${pDef()}</b> · Max HP <b>${maxHP()}</b> · Foes defeated <b>${S.kills}</b>
    <div class="cbl">${['attack','strength','defense','vitality'].map(k=>`<span>${icoHTML(k,18)} ${SKILLS[k].n} <b>${lv(k)}</b></span>`).join('')}</div>
    <div class="small muted" style="margin-top:6px">Fighting style (trains a skill on auto-hunts):</div><div class="seg sm" style="margin-top:4px">${Object.entries(STYLES).map(([k,v])=>`<button class="${S.style===k?'on':''}" data-style="${k}">${S.style===k?'● ':''}${icoHTML(v[2],16,'bare')} ${v[1]}</button>`).join('')}</div><div class="small muted" style="margin-top:3px">${(STYLES[S.style]||STYLES.stab)[3]}</div></div>`;
  for(const pl of placeList()){const P_=PLACES[pl];h+=`<div class="plh">${P_.i} ${P_.n}${P_.foeSpot?' · '+P_.foeSpot:''}</div>`;
    for(const k of P_.foes.filter(foeShown)){const F=FOES[k],d=ITEMS[F.drop[0]],tough=F.lvl>combatLvl()+3,on=task&&task.type==='fight'&&task.foe.kind===k,bt=!!S.beaten[k],gl=GOAL.foe===k&&!on;
      h+=`<div class="hr${on?' on':''}${gl?' goal':''}"><canvas class="fvig" data-vig="foe:${k}" width="192" height="128" role="img" aria-label="${F.n} in its haunt"></canvas><div class="bd"><b>${F.n}</b><span class="lvt">Lv ${F.lvl}</span>${F.boss?`<span class="tag boss">${icoHTML('boss',12,'bare')} BOSS</span>`:''}${tough?`<span class="tag tough">${icoHTML('tough',12,'bare')} TOUGH</span>`:''}${goalMark(gl)}
        <div class="dr">Drops ${itemChip(F.drop[0],1)} ${d.n}</div><div class="dr">${stars3(k)} best${TRICKS[k]?' · 🌀 '+TRICKS[k]:''}</div>${k==='mudslug'&&!bt?'<div class="dr">🌿 A garden pest: slow, soft and easy to shoo.</div>':''}</div>
        <div class="bcol"><button class="btn" data-act="battle" data-a="${k}">${icoHTML('hunt',14,'bare')} Battle</button>${on?`<button class="btn alt" data-act="stopT">${icoHTML('stop',14,'bare')} Stop</button>`:bt?`<button class="btn alt" data-act="hunt" data-a="${k}">${icoHTML('auto',14,'bare')} Auto</button>`:`<span class="lk sm" aria-label="Win a battle to unlock auto-hunting">${icoHTML('lock',13,'bare')} Auto</span>`}</div></div>`}}
  h+=`<p class="small muted">Battles are match-3 boards and pay best. Win one against a foe to unlock ${icoHTML('auto',13,'bare')} Auto: ${esc(meWho())} then hunts it on ${pro('own')} own, even while you're away. Your stars against a foe raise auto-hunt drops by 15% each.</p>`;
  return['⚔️ Hunt',h]}
function mapPageHTML(){const chipsOf=(pl)=>{const nodes=Object.keys(NODES).filter(k=>nodePlace(k)===pl&&skillShown(NODES[k].skill));return`<div class="mchips">${nodes.map(k=>{const N_=NODES[k];return`<button class="mc" data-act="openSk" data-a="${N_.skill}"><img src="${nodeThumb(k)}" alt="">${N_.n}</button>`}).join('')}${PLACES[pl].foes.filter(foeShown).map(k=>`<button class="mc" data-sheet="hunt"><img src="${foePortrait(k)}" alt="">${FOES[k].n}</button>`).join('')}</div>`};
  let h=`<canvas class="vig mapc" data-vig="map:" width="748" height="400" role="img" aria-label="A map of the places you know"></canvas><p class="small muted" style="margin:0 2px 8px">The places you know. Pinch or drag the map to look closer; tap a place on it, or anything below, to open its page.</p>`;
  // Hollowburrow: what's there (spots, foes, stations) and what has been rebuilt; rubble is never named or counted, so
  // the Map never gives away how much is left to rebuild (H4)
  const built=BUILDS.filter(b=>b.tier(S)&&!b.reveal),rubble=BUILDS.filter(b=>!b.tier(S)&&!b.hidden0).length;
  const bAct=b=>b.kind==='burrow'?`data-act="burrow" data-a="${b.rid}"`:b.kind==='camp'?`data-act="mapGo" data-a="root"`:`data-act="openSk" data-a="${b.sk}"`;
  h+=`<div class="card" id="mp-hub"><div class="mt">🏡 Hollowburrow <small>Home, such as it is.</small></div><div class="small muted">The old warren: ${hubSpots().join(', ').replace(/, ([^,]*)$/,' and $1')}, with the workshops and the Summoning Circle.</div>${chipsOf('hub')}
    <div class="mh">${icoHTML('rebuilt',16,'bare')} Rebuilt <small>${built.length}</small></div><div class="mchips">${built.length?built.map(b=>`<button class="mc bd" ${bAct(b)}><span class="bi">${bIcon(b)}</span>${esc(bName(b))}${b.tier(S)>=2?' <span class="upg" aria-label="upgraded">▲ upgraded</span>':''}</button>`).join(''):'<span class="small muted">Nothing yet. Train your skills and the village comes back.</span>'}</div>
    ${rubble?'<div class="small muted" style="margin-top:6px">🧱 Rubble still lies about the village.</div>':''}
    <div class="mh">🧌 Spirits at home</div><div class="small">${S.grubs.length?S.grubs.map(q=>{const H_=homeOf(q);return`${GRUBS[q].n}: ${inParty(q)?'with you':H_?bName(BUILD_BY[H_[0]]):'by the Circle'}`}).join(' · '):'<span class="muted">The Circle waits for its first spirit.</span>'}</div></div>`;
  h+=`<div class="card" id="mp-root"><div class="mt">🌿 The Rootway <small>${S.rootway?'Open':'Sealed'}</small></div>`;
  if(S.rootway)h+=`<div class="small">The roots have pulled back from the burned sigils. The path north is open.${BUILD_BY.camp.tier(S)?' A scout\'s camp stands at the gate.':''}</div></div>`;
  else{const lok=lv('woodcut')>=10,can=lok&&has('mosslog',10)&&has('thornsigil',2);h+=`<div class="small muted">A tangle of living roots seals the path north. The Gruglin scrolls say it leads to the Deepwood.</div>
    <div class="req"><span class="${lok?'ok':'no'}">🪓 Woodcutting ${lv('woodcut')}/10</span>${reqHTML({mosslog:10,thornsigil:2})}</div><div style="margin-top:8px"><button class="btn" data-act="clearRoot" ${can?'':'disabled'}>Clear the roots</button></div></div>`}
  if(bTier('door'))h+=`<div class="card" id="mp-door"><div class="mt">🕳️ The Deep Burrows <small>Open</small></div><div class="small muted">A door in the hillside west of the village. The old burrows run deep below it.</div><div style="margin-top:8px"><button class="btn alt" data-sheet="delve">Look inside</button></div></div>`;
  if(deepFound())h+=`<div class="card" id="mp-deep"><div class="mt">🌲 The Deepwood <small>Old trees, older things.</small></div><div class="small muted">Past the Rootway. The creatures here hit hard, so bring food.</div>${chipsOf('deep')}<div style="margin-top:8px"><button class="btn alt" data-act="lore" data-a="waystation">🛖 Fernwhisk's waystation</button></div></div>`;
  return['🗺️ Map',h]}
// The Hollowburrow spots the player knows (the guide brings them in with their skills; Gloom Hollow with the reveal)
function hubSpots(){const sp=PLACES.hub.spot,l=Object.keys(sp).filter(skillShown).map(k=>sp[k]);if(huntShown())l.push(PLACES.hub.foeSpot);return l.length?l:['the grove']}
const HUB_SHEETS={skill:a=>skillPageHTML(a),hunt:()=>huntPageHTML(),map:()=>mapPageHTML()};
// One-time note for island saves (set by migrate v<3); waits behind the While-you-were-away box.
function showHubNews(){showModal(`<img class="hero" src="${portrait('player',280)}" alt="" style="width:100px;height:100px"><h1><small>Welcome home${meName()?', '+esc(meName()):''}</small>Hollowburrow has changed</h1>
    <p>No more walking. The village is your home base now, and everything you had came with you.</p>
    <p class="small">Pick a skill from the tray at the bottom to open its page: <b>Train</b> works on something idly, <b>🎲 Focus</b> plays a board. <b>⚔️ Hunt</b> lists foes and <b>🗺️ Map</b> lists places. Drag the village to look around and pinch to zoom.</p>
    <button class="btn" data-act="hubNews">Let's go</button>`);}
