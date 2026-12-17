// Gruglin Summongineering: rebuilding Hollowburrow (PLAN_hub.md H3). Every building in the village has a tier
// worked out from progress (skills, spirits called back, restored burrows, the Rootway): 0 rubble, 1 rebuilt,
// 2 upgraded. A rise in tier plays the repair moment (building dust, a chime, a banner, the spirit moving in).
// Spirits work at their own rebuilt building; until it exists they drift by the Summoning Circle.
// Classic script; all js/ files share one top-level scope (notes/code.md).
'use strict';
/* =================== THE BUILDINGS =================== */
// Skill buildings come back at level 5 (about a minute into a skill) and are upgraded at level 20 (H4: was 15, which
// came after about 7 minutes and left nothing to see after the first hour; 20 lands with a skill's third node tier).
// A building never goes back down: a v1.8 save upgraded at 15 keeps its upgrade (S.built holds the best tier seen).
const SK_BUILD=5,SK_UPGRADE=20;
const skTier=(s,k,id)=>{const l=lvlOf((s.xp||{})[k]||0);return Math.max(l>=SK_UPGRADE?2:l>=SK_BUILD?1:0,Math.min(2,((s.built||{})[id])||0))};
// kind: shop (a workshop: its station stands in the open among the rubble until the hut is rebuilt), lean, shack,
// well, garden, burrow (RESTORE), camp. job: where its spirit works once it has moved in [i,j,dir].
// d: shown when it is rebuilt, u: when it is upgraded. Rubble never says what it will become (surprise reveals).
// light (G5): a lit building throws light from its window or doorway (w, a bright round glow) onto the ground in
// front (p: a wide, flat warm pool, radius in px) once its tier reaches min. Brightness and the pool's shape tell it
// apart, not hue. Rubble, the well and the garden are dark.
const LIT_HUT={min:1,w:[0,-8],p:[0,12,62]};
const BUILDS=[
  ...VHUTS.map(([st,i,j,o])=>({id:st,kind:'shop',st,sk:SKILL_OF_STATION[st],at:[i,j],o,tier:s=>skTier(s,SKILL_OF_STATION[st],st),light:LIT_HUT})),
  {id:'lean',kind:'lean',n:"Woodcutter's Lean-to",i:'🪓',sk:'woodcut',at:[-7.0,3.4],tier:s=>skTier(s,'woodcut','lean'),light:{min:2,w:[-12,-22],p:[-6,8,46]},d:'A roof for the axes, and a log pile by the grove.',u:'A proper log store, stacked high.'},
  {id:'shack',kind:'shack',n:'Quarry Shack',i:'⛏️',sk:'mining',at:[4.1,-6.6],tier:s=>skTier(s,'mining','shack'),light:{min:1,w:[-9,-15],p:[-4,8,44]},d:'A shed by the quarry for picks and ore.',u:'An ore cart, back on its wheels.'},
  {id:'well',kind:'well',n:'The Well',i:'🎣',sk:'fishing',at:[3.7,4.0],tier:s=>skTier(s,'fishing','well'),d:'The well has a winch and fresh water again.',u:'A little roof keeps the rain off the rope.'},
  {id:'garden',kind:'garden',n:'Moss Garden',i:'🌿',sk:'forage',at:[-.6,5.1],tier:s=>skTier(s,'forage','garden'),d:'The weeds are out and the rows are dug.',u:'A fence, and a scarecrow made of junk.'},
  ...VLOTS.map(([rid,i,j,o])=>({id:rid,kind:'burrow',rid,at:[i,j],o,tier:s=>(s.restored||{})[rid]?1:0,quiet:1,light:LIT_HUT})),
  {id:'camp',kind:'camp',light:{min:1,w:[30,-4],p:[30,4,48]},n:"Scout's Camp",i:'⛺',at:[.5,-6.7],tier:s=>s.rootway?1:0,quiet:1,hidden0:1},
  // the delve door (PLAN_delves.md D3): nothing at all stands there until it opens, then it gets its own moment
  {id:'door',kind:'door',light:{min:1,w:[25,-13],p:[16,8,50]},n:'The Deep Burrows',i:'🕳️',at:[-8.0,-.8],tier:s=>delveOpen(s)?1:0,quiet:1,hidden0:1,reveal:1}];
const BUILD_BY={};for(const b of BUILDS)BUILD_BY[b.id]=b;
// each spirit's home: [building, i, j, dir]
const HOME={chopsy:['lean',-5.8,2.7,-1],clonk:['shack',2.8,-5.5,-1],gloop:['well',4.4,4.7,-1],mendle:['garden',.2,5.7,-1],sparkwick:['smelter',-3.6,.5,-1],
  pip:['tinker',3.1,-1.3,1],brakka:['grubbin',3.0,6.1,-1],fernwhisk:['camp',1.2,-5.9,-1]};
const bName=b=>b.n||(b.st?STATIONS[b.st].n:RESTORE[b.rid].n);
const bIcon=b=>b.i||(b.sk?SKILLS[b.sk].i:'🏠');
const bTier=(id,s=S)=>BUILD_BY[id].tier(s);
const builtNow=s=>{const o={};for(const b of BUILDS){if(b.reveal)continue;const t=b.tier(s);if(t)o[b.id]=t}return o}; // a reveal always gets its moment
const homeOf=q=>HOME[q]&&bTier(HOME[q][0])>=1?HOME[q]:null;
// how rebuilt the village is, 0 to 1 (the dusk tint lifts as it grows)
function rebuiltFrac(){let a=0,m=0;for(const b of BUILDS){if(b.hidden0)continue;a+=b.tier(S);m+=b.kind==='burrow'?1:2}return m?a/m:0}

/* =================== THE REPAIR MOMENT =================== */
// checkBuilds() runs with the HUD (every 0.1 s). A tier that rose since S.built plays dust at that building, a
// chime and a banner (restored burrows and the Rootway have their own banner already), and its spirit moves in.
let VFXB=[],MOVEIN={};
function checkBuilds(){const S_=S.built||(S.built={});const up=[];
  // a reveal (the delve door) waits until the village is in view: no page over it, no box open
  const hid=pageCovers()||!$('#modal').hidden;
  for(const b of BUILDS){const t=b.tier(S);if(t>(S_[b.id]||0)){if(b.reveal&&(hid||OFF))continue;up.push([b,t,S_[b.id]||0]);S_[b.id]=t}}
  if(!up.length||OFF)return up.length;
  if(up.some(([b])=>b.id==='door'))doorMoment();
  for(const[b,t,was]of up){VFXB.push({id:b.id,b:time});const h=Object.entries(HOME).find(([q,H])=>H[0]===b.id);if(h&&was===0&&S.grubs.includes(h[0])&&!inParty(h[0]))MOVEIN[h[0]]=time}
  if(VFXB.length>12)VFXB=VFXB.slice(-12);
  const loud=up.filter(([b])=>!b.quiet);if(loud.length){const[b,t]=loud[0];banner(t>=2?`${bName(b)} upgraded`:`Rebuilt: ${bName(b)}`,(t>=2?b.u:b.d)||'Hollowburrow feels a little less empty.');
    sfx(t>=2?'upgrade':'repair');shake=Math.max(shake,.2);setTimeout(()=>tip('rebuild'),2600); // after the repair moment (v1.13.2)
    if(loud.length>1)toast(`${loud.length-1} more rebuilt in Hollowburrow`)}
  dirtyUI=true;save();return up.length}

// Moving in (H4): the spirit swings out on an arc from its drifting spot by the Circle to its new home, easing in
// and out with a few little hops on the way (no hops with Calm). m runs 0 to 1. Returns tiles, facing and lift.
const MOVE_T=2.5;
function moveInAt(q,a0,b0,a1,b1,m){const e=m<.5?2*m*m:1-Math.pow(-2*m+2,2)/2;const da=a1-a0,db=b1-b0,L=Math.hypot(da,db)||1;
  const bend=(q.length%2?1:-1)*Math.min(2.2,L*.35);const ca=(a0+a1)/2-db/L*bend,cb=(b0+b1)/2+da/L*bend;
  const u=1-e,i=u*u*a0+2*u*e*ca+e*e*a1,j=u*u*b0+2*u*e*cb+e*e*b1;
  const ti=2*u*(ca-a0)+2*e*(a1-ca),tj=2*u*(cb-b0)+2*e*(b1-cb);// the way it is heading, for facing (screen x is i-j)
  return{i,j,dir:ti-tj>=0?1:-1,lift:calmFx()?0:Math.abs(Math.sin(m*Math.PI*4))*7*(1-m*.3)}}

// The door's reveal (D3): the view swings over to the hillside (at once with Calm), dust, a low rumble and a creak,
// and a banner. Nothing about it shows before this.
function doorMoment(){const[x,y]=VP(BUILD_BY.door.at[0],BUILD_BY.door.at[1]);const ty=y-30;
  if(calmFx()){V.x=x;V.y=ty;V.pan=null}else V.pan={x0:V.x,y0:V.y,x1:x,y1:ty,t0:time};vClamp();
  banner('A door in the hillside','The old burrows under Hollowburrow have opened. Something stirs below.');sfx('door');shake=Math.max(shake,calmFx()?0:.3);
  setTimeout(()=>toast('Tap the door to look inside.'),2700)}
/* =================== DRAWING THE BUILDINGS =================== */
let VDRAWN=new Set(),VSPOT={},vLabs=[];// what the last village frame drew (test hooks and "draw only what is visible")
// G3: a tapped building squashes and springs about its base (hubSq in js/hub.js); transforms only, nothing allocated
function vBuilding(g,b,x,y,t,wob){if(hubSq(b.id)){g.save();g.translate(x,y);g.scale(HSQ.x,HSQ.y);vBuild1(g,b,0,0,t,wob);g.restore()}else vBuild1(g,b,x,y,t,wob)}
function vBuild1(g,b,x,y,t,wob){const k=b.kind,sd=b.at[0]*3;
  if(k==='shop'){if(t)wob(x,y,b.o,()=>vHut(g,0,-2,true,sd));else{g.save();g.translate(x-8,y-2);g.scale(1.1,1.1);vRubble(g,0,0);g.restore()}
    drawObj(g,{kind:b.st,type:'station',shake:0},x+b.o.ox,y+b.o.oy,time);if(t>=2)vSignPost(g,x-b.o.ox*.9,y+8,SKILLS[b.sk].i);return}
  if(k==='burrow'){if(t){wob(x,y,b.o,()=>vHut(g,0,0,true,sd));vBurrowProp(g,b.rid,x,y)}else vRubble(g,x,y);return}
  if(k==='well'){vWell(g,x,y,t);return}
  if(k==='garden'){vGarden(g,x,y,t);return}
  if(!t){g.save();g.translate(x,y);g.scale(.75,.75);vRubble(g,0,0);g.restore();return}
  if(k==='door'){vDoor(g,x,y,S.delves&&S.delves.trophy);return}
  if(k==='lean')vLean(g,x,y,t);else if(k==='shack'){vShack(g,x,y,sd);if(t>=2)vOreCart(g,x+28,y+8)}else if(k==='camp')vCamp(g,x,y)}
function vSignPost(g,x,y,icon){g.save();g.translate(x,y);g.lineWidth=1.4;g.strokeStyle=OUT;g.fillStyle='#5a4028';g.fillRect(-1.5,-26,3,26);g.strokeRect(-1.5,-26,3,26);
  g.fillStyle='#c29a52';g.beginPath();g.roundRect(-11,-36,22,14,3);g.fill();g.stroke();g.font='9px "Segoe UI Emoji",system-ui';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff';g.fillText(icon,0,-28.5);g.restore()}
// H4: the new buildings speak the mockup C language of the huts: outlined, warm wood, straw thatch with its
// strands, a lit window or doorway (brightness, not hue) where someone is home.
function vThatch(g,path,ax,ay,n,len){g.save();path();g.clip();g.strokeStyle='rgba(60,40,15,.35)';g.lineWidth=1.2;for(let k=-n;k<=n;k++){g.beginPath();g.moveTo(ax,ay);g.lineTo(ax+k*8,ay+len);g.stroke()}g.restore()}
function vLog(g,a,b,r=5.5){g.fillStyle='#8a6038';g.beginPath();g.ellipse(a,b,r,r*.73,0,0,7);g.fill();g.stroke();ell(g,a,b,r*.47,r*.33,'#c79a5a');g.strokeStyle='rgba(90,60,30,.6)';g.lineWidth=.8;g.beginPath();g.ellipse(a,b,r*.25,r*.18,0,0,7);g.stroke();g.lineWidth=1.4;g.strokeStyle=OUT}
// the Woodcutter's Lean-to: a plank back wall and a sloped thatch on crooked posts, logs stacked beneath, an axe
// in the chopping stump; upgraded, a second bay and a log store stacked high under a lamp
function vLean(g,x,y,t){g.save();g.translate(x,y);g.lineWidth=1.4;g.strokeStyle=OUT;g.lineJoin='round';cShadow(g,2,4,34,10,.26);
  g.fillStyle='#7a5a38';g.beginPath();g.moveTo(-24,0);g.lineTo(-24,-32);g.lineTo(18,-20);g.lineTo(18,2);g.closePath();g.fill();g.stroke();
  g.strokeStyle='rgba(40,25,10,.45)';g.lineWidth=1;for(let k=1;k<6;k++){const a=-24+k*7;g.beginPath();g.moveTo(a,1);g.lineTo(a,-32+k*7*12/42);g.stroke()}g.lineWidth=1.4;g.strokeStyle=OUT;
  g.fillStyle='#5a4028';g.save();g.translate(-21,2);g.rotate(-.05);g.fillRect(-1.8,-35,3.6,35);g.strokeRect(-1.8,-35,3.6,35);g.restore();g.save();g.translate(17,3);g.rotate(.07);g.fillRect(-1.8,-24,3.6,24);g.strokeRect(-1.8,-24,3.6,24);g.restore();
  if(t>=2){const bay=()=>{g.beginPath();g.moveTo(14,-26);g.quadraticCurveTo(28,-24,40,-14);g.lineTo(38,-8);g.quadraticCurveTo(26,-16,14,-18);g.closePath()};bay();g.fillStyle='#b48a48';g.fill();g.stroke();vThatch(g,bay,8,-34,4,30);
    g.fillStyle='#5a4028';g.fillRect(37,-12,3,16);g.strokeRect(37,-12,3,16)}
  const roof=()=>{g.beginPath();g.moveTo(-32,-36);g.quadraticCurveTo(-4,-34,26,-21);g.lineTo(24,-13);g.quadraticCurveTo(-4,-25,-33,-28);g.closePath()};
  roof();g.fillStyle='#c29a52';g.fill();g.stroke();vThatch(g,roof,-40,-52,6,44);
  g.fillStyle='#c29a52';for(let k=0;k<6;k++){const a=-30+k*10,b=-28+k*2.6;g.beginPath();g.moveTo(a,b);g.lineTo(a+3,b+5+vh(k,3)*2);g.lineTo(a+6,b+1);g.closePath();g.fill()}
  const logs=t>=2?[[-14,-3],[-4,-3],[6,-3],[-9,-10],[1,-10],[-4,-17],[28,0],[36,0],[32,-6]]:[[-10,-3],[0,-3],[-5,-10]];for(const[a,b]of logs)vLog(g,a,b);
  if(t>=2){const f=calmFx()?.9:.75+.25*Math.sin(time*6+1.3);const rg=g.createRadialGradient(-12,-22,1,-12,-22,14);rg.addColorStop(0,`rgba(255,207,122,${.6*f})`);rg.addColorStop(1,'rgba(255,207,122,0)');g.fillStyle=rg;g.beginPath();g.arc(-12,-22,14,0,7);g.fill();
    g.strokeStyle='#3a2a1c';g.lineWidth=1;g.beginPath();g.moveTo(-12,-31);g.lineTo(-12,-26);g.stroke();g.strokeStyle=OUT;g.lineWidth=1.2;g.fillStyle='#ffd88a';g.fillRect(-14.5,-26,5,6);g.strokeRect(-14.5,-26,5,6);g.lineWidth=1.4}
  // the chopping stump, an axe bitten into it
  g.fillStyle='#6b4a2a';g.beginPath();g.moveTo(20,8);g.lineTo(20,2);g.ellipse(26,2,6,2.6,0,Math.PI,0);g.lineTo(32,8);g.ellipse(26,8,6,2.6,0,0,Math.PI);g.closePath();g.fill();g.stroke();ell(g,26,2,6,2.6,'#c79a5a');g.beginPath();g.ellipse(26,2,6,2.6,0,0,7);g.stroke();
  g.strokeStyle='#5a4028';g.lineWidth=2.2;g.beginPath();g.moveTo(25,1);g.lineTo(33,-11);g.stroke();g.lineWidth=1.2;g.strokeStyle=OUT;g.fillStyle='#9aa3ad';g.beginPath();g.moveTo(22,1);g.lineTo(27,-4);g.lineTo(30,0);g.lineTo(26,3);g.closePath();g.fill();g.stroke();
  g.restore()}
// the Quarry Shack: a squat hut on a dry-stone footing with a lopsided thatch, a pick against the wall and a lit
// window; upgraded, an ore cart on a short run of planks
function vShack(g,x,y,sd){g.save();g.translate(x,y);g.lineWidth=1.4;g.strokeStyle=OUT;g.lineJoin='round';cShadow(g,0,4,30,10,.28);
  g.fillStyle='#9a7650';g.beginPath();g.moveTo(-20,-8);g.lineTo(-20,-27);g.quadraticCurveTo(0,-33,20,-26);g.lineTo(20,-8);g.closePath();g.fill();g.stroke();
  g.strokeStyle='rgba(40,25,10,.35)';g.lineWidth=1;for(let k=1;k<5;k++){const a=-20+k*8;g.beginPath();g.moveTo(a,-8);g.lineTo(a,-29+Math.abs(k-2.5)*.8);g.stroke()}g.lineWidth=1.4;g.strokeStyle=OUT;
  g.fillStyle='#6d6759';g.beginPath();g.moveTo(-21,0);g.lineTo(-21,-9);g.quadraticCurveTo(0,-4,21,-9);g.lineTo(21,0);g.quadraticCurveTo(0,6,-21,0);g.closePath();g.fill();g.stroke();
  for(let r=0;r<2;r++)for(let k=0;k<6;k++){const a=-18+k*7.2+(r?3.6:0),b=-6+r*4+Math.abs(a)*.03;g.fillStyle=shadeHex('#8b8576',(vh(k,r+2)-.5)*.3);g.beginPath();g.ellipse(a,b,3.6,2.2,0,0,7);g.fill();g.stroke()}
  g.fillStyle='#3a2612';g.beginPath();g.moveTo(5,-1);g.lineTo(5,-12);g.quadraticCurveTo(10,-19,15,-12);g.lineTo(15,-1);g.closePath();g.fill();g.stroke();
  const f=calmFx()?.9:.75+.25*Math.sin(time*7+sd);const rg=g.createRadialGradient(-9,-15,1,-9,-15,10);rg.addColorStop(0,`rgba(255,207,122,${.85*f})`);rg.addColorStop(1,'rgba(255,207,122,0)');g.fillStyle=rg;g.fillRect(-19,-25,20,20);
  g.fillStyle=`rgba(255,207,122,${.7*f})`;g.fillRect(-12,-18,6,6);g.strokeRect(-12,-18,6,6);g.beginPath();g.moveTo(-9,-18);g.lineTo(-9,-12);g.moveTo(-12,-15);g.lineTo(-6,-15);g.stroke();
  const roof=()=>{g.beginPath();g.moveTo(-28,-24);g.quadraticCurveTo(-14,-42,0,-50);g.quadraticCurveTo(14,-42,28,-23);g.quadraticCurveTo(0,-19,-28,-24);g.closePath()};roof();g.fillStyle='#c29a52';g.fill();g.stroke();vThatch(g,roof,0,-50,4,36);
  g.fillStyle='#6d6759';g.fillRect(9,-46,6,10);g.strokeRect(9,-46,6,10);for(let k=0;k<2;k++){const p=(time*.35+k*.5)%1;g.fillStyle=`rgba(210,210,200,${.3*(1-p)})`;g.beginPath();g.arc(12+p*6,-50-p*20,3+p*4,0,7);g.fill()}
  g.strokeStyle='#5a4028';g.lineWidth=2.2;g.beginPath();g.moveTo(-26,4);g.lineTo(-21,-16);g.stroke();g.lineWidth=1.3;g.strokeStyle=OUT;g.fillStyle='#9aa3ad';g.beginPath();g.moveTo(-30,-14);g.quadraticCurveTo(-21,-21,-12,-14);g.quadraticCurveTo(-21,-17,-30,-14);g.closePath();g.fill();g.stroke();
  g.restore()}
function vOreCart(g,x,y){g.save();g.translate(x,y);g.lineWidth=1.3;g.strokeStyle=OUT;g.fillStyle='#6d6759';g.beginPath();g.moveTo(-11,-14);g.lineTo(11,-14);g.lineTo(8,-3);g.lineTo(-8,-3);g.closePath();g.fill();g.stroke();
  for(const[a,c]of[[-5,'#e0823f'],[1,'#c9d3df'],[6,'#e0823f']])ell(g,a,-15,3.4,2.6,c);for(const a of[-6,6]){g.fillStyle='#3a2a1c';g.beginPath();g.arc(a,-1,3,0,7);g.fill();g.stroke()}g.restore()}
// the Scout's Camp: a patched canvas tent with guy ropes and a pennant, a ring-of-stones fire and a log seat
function vCamp(g,x,y){g.save();g.translate(x,y);g.lineWidth=1.4;g.strokeStyle=OUT;g.lineJoin='round';cShadow(g,4,5,34,10,.25);
  g.strokeStyle='rgba(230,220,190,.7)';g.lineWidth=1;g.beginPath();g.moveTo(-5,-28);g.lineTo(-30,6);g.moveTo(14,-22);g.lineTo(34,6);g.stroke();g.strokeStyle=OUT;g.lineWidth=1.2;g.fillStyle='#5a4028';for(const a of[[-30,6],[34,6]]){g.fillRect(a[0]-1,a[1]-3,2.4,5)}g.lineWidth=1.4;
  g.fillStyle='#5f6b44';g.beginPath();g.moveTo(-5,-28);g.lineTo(14,-22);g.lineTo(28,4);g.lineTo(11,3);g.closePath();g.fill();g.stroke();
  g.fillStyle='#7d8c58';g.beginPath();g.moveTo(-22,3);g.lineTo(-5,-28);g.lineTo(11,3);g.quadraticCurveTo(-5,6,-22,3);g.closePath();g.fill();g.stroke();
  g.fillStyle='#2a2216';g.beginPath();g.moveTo(-11,4);g.lineTo(-5,-14);g.lineTo(1,4);g.closePath();g.fill();g.fillStyle='#9aa874';g.beginPath();g.moveTo(1,4);g.lineTo(-5,-14);g.lineTo(5,2);g.closePath();g.fill();g.stroke();
  g.fillStyle='#a08a5a';g.fillRect(15,-10,7,6);g.strokeRect(15,-10,7,6);g.strokeStyle='rgba(30,20,10,.6)';g.lineWidth=.8;g.beginPath();for(let k=0;k<4;k++){g.moveTo(15.5+k*2,-11);g.lineTo(15.5+k*2,-9)}g.stroke();g.lineWidth=1.4;g.strokeStyle=OUT;
  g.fillStyle='#5a4028';g.fillRect(-6,-42,2.4,15);g.strokeRect(-6,-42,2.4,15);const w=calmFx()?0:Math.sin(time*3)*2;g.fillStyle='#c9b98a';g.beginPath();g.moveTo(-3.6,-42);g.quadraticCurveTo(4,-40+w,10,-38+w);g.lineTo(-3.6,-34);g.closePath();g.fill();g.stroke();
  // the log seat and the fire in its ring of stones
  g.fillStyle='#8a6038';g.beginPath();g.roundRect(8,9,16,6,3);g.fill();g.stroke();ell(g,24,12,2.4,3,'#c79a5a');
  for(let k=0;k<7;k++){const a=k/7*Math.PI*2;g.fillStyle=shadeHex('#8b8576',(vh(k,5)-.5)*.3);g.beginPath();g.ellipse(30+Math.cos(a)*7,0+Math.sin(a)*3,2.6,1.8,0,0,7);g.fill();g.stroke()}
  ell(g,30,0,5,2,'#3a2a1c');const f=calmFx()?.9:.7+.3*Math.sin(time*9);const rg=g.createRadialGradient(30,-4,1,30,-4,16);rg.addColorStop(0,`rgba(255,190,100,${.45*f})`);rg.addColorStop(1,'rgba(255,190,100,0)');g.fillStyle=rg;g.beginPath();g.arc(30,-4,16,0,7);g.fill();
  g.fillStyle=`rgba(255,170,70,${f})`;g.beginPath();g.moveTo(26,0);g.quadraticCurveTo(30,-11-f*3,34,0);g.closePath();g.fill();g.fillStyle=`rgba(255,235,170,${f})`;g.beginPath();g.moveTo(28.5,0);g.quadraticCurveTo(30,-6-f*2,31.5,0);g.closePath();g.fill();
  if(!calmFx())vSmoke(g,31,-12,.5);g.restore()}
// the delve door: a grassy hillside with a stone arch, a heavy plank door standing ajar on dark steps, a lantern on
// a hook (its glow skipped with Lite) and, after the first clear, the Thornback Elder's spine on a board over the arch
function vDoor(g,x,y,trophy){g.save();g.translate(x,y);g.lineWidth=1.5;g.strokeStyle=OUT;g.lineJoin='round';cShadow(g,0,4,44,12,.28);
  g.fillStyle='#4f5a36';g.beginPath();g.moveTo(-46,4);g.quadraticCurveTo(-40,-44,0,-50);g.quadraticCurveTo(40,-44,46,4);g.quadraticCurveTo(0,12,-46,4);g.closePath();g.fill();g.stroke();
  g.fillStyle='#62703f';for(let k=0;k<9;k++){const a=-38+k*9.5,b=-30-Math.sin((k+.5)/9*Math.PI)*16;g.beginPath();g.moveTo(a,b);g.lineTo(a+2,b-6-vh(k,7)*3);g.lineTo(a+4,b);g.closePath();g.fill()}
  // the stone arch
  for(let k=0;k<9;k++){const a=Math.PI+k/8*Math.PI,r=19;g.fillStyle=shadeHex('#8b8576',(vh(k,11)-.5)*.3);g.beginPath();g.ellipse(Math.cos(a)*r,-14+Math.sin(a)*r,4.6,3.6,a,0,7);g.fill();g.stroke()}
  g.fillStyle='#0c0907';g.beginPath();g.moveTo(-15,4);g.lineTo(-15,-14);g.arc(0,-14,15,Math.PI,0);g.lineTo(15,4);g.closePath();g.fill();
  g.fillStyle='#3a2c1e';for(let s=0;s<3;s++){g.fillRect(-11+s*2,-2-s*4,22-s*4,3)}
  // the door, swung open against the hill
  g.fillStyle='#7a5432';g.beginPath();g.moveTo(-15,4);g.lineTo(-27,0);g.lineTo(-27,-22);g.quadraticCurveTo(-22,-31,-15,-28);g.closePath();g.fill();g.stroke();
  g.strokeStyle='rgba(40,25,10,.5)';g.lineWidth=1;for(let k=1;k<3;k++){g.beginPath();g.moveTo(-15-k*4,3-k*1.4);g.lineTo(-15-k*4,-28+k*1.2);g.stroke()}
  g.strokeStyle='#3a3a40';g.lineWidth=2;for(const b of[-6,-20]){g.beginPath();g.moveTo(-15,b+2);g.lineTo(-27,b-2);g.stroke()}g.strokeStyle=OUT;g.lineWidth=1.5;
  // the lantern on its hook
  g.strokeStyle='#3a2a1c';g.lineWidth=1.2;g.beginPath();g.moveTo(19,-24);g.lineTo(25,-24);g.lineTo(25,-19);g.stroke();g.strokeStyle=OUT;
  if(!S.set.lite){const f=calmFx()?.85:.75+.25*Math.sin(time*5);const rg=g.createRadialGradient(25,-13,1,25,-13,18);rg.addColorStop(0,`rgba(255,207,122,${.65*f})`);rg.addColorStop(1,'rgba(255,207,122,0)');g.fillStyle=rg;g.beginPath();g.arc(25,-13,18,0,7);g.fill()}
  g.fillStyle='#c9a04a';g.beginPath();g.roundRect(21.5,-19,7,10,2);g.fill();g.stroke();ell(g,25,-14,2,2.6,'#fff1b0');
  if(trophy){g.fillStyle='#8a6038';g.fillRect(-12,-44,24,7);g.strokeRect(-12,-44,24,7);g.fillStyle='#d8cfa8';for(const a of[-8,0,8]){g.beginPath();g.moveTo(a-3,-44);g.lineTo(a,-52-(a?0:3));g.lineTo(a+3,-44);g.closePath();g.fill();g.stroke()}}
  g.restore()}
// a restored burrow says what it is now: a log stack, a fish rack, a violet hearth glow, a cog sign, a lookout flag
function vBurrowProp(g,rid,x,y){g.save();g.translate(x,y);g.lineWidth=1.3;g.strokeStyle=OUT;
  if(rid==='mossfoot')for(const[a,b]of[[30,4],[38,2],[34,-4]]){g.fillStyle='#8a6038';g.beginPath();g.ellipse(a,b,5,3.6,0,0,7);g.fill();g.stroke();ell(g,a,b,2.2,1.5,'#c79a5a')}
  if(rid==='pondsnout'){g.fillStyle='#5a4028';g.fillRect(28,-20,2.5,22);g.fillRect(44,-18,2.5,20);g.fillRect(28,-20,19,2.5);for(const a of[33,38,43]){ell(g,a,-13,2.2,5,'#9aa3ad')}vSmoke(g,37,-24,.6)}
  if(rid==='neighbors'){const f=.6+.4*Math.sin(time*2.5);const rg=g.createRadialGradient(0,-4,1,0,-4,26);rg.addColorStop(0,`rgba(185,140,255,${.5*f})`);rg.addColorStop(1,'rgba(185,140,255,0)');g.fillStyle=rg;g.beginPath();g.arc(0,-4,26,0,7);g.fill()}
  if(rid==='tinkerwhistle'){g.fillStyle='#5a4028';g.fillRect(30,-24,2.5,26);g.save();g.translate(31,-28);g.rotate(time*.5);g.fillStyle='#9aa3ad';g.beginPath();for(let k=0;k<16;k++){const r=k%2?7:9.5,a=k/16*Math.PI*2;g.lineTo(Math.cos(a)*r,Math.sin(a)*r)}g.closePath();g.fill();g.stroke();ell(g,0,0,2.6,2.6,'#3a2a1c');g.restore()}
  if(rid==='grubbin'){g.fillStyle='#5a4028';g.fillRect(-36,-56,3,58);g.strokeRect(-36,-56,3,58);const w=Math.sin(time*3)*2;g.fillStyle='#c9b98a';g.beginPath();g.moveTo(-33,-56);g.lineTo(-18,-52+w);g.lineTo(-33,-46);g.closePath();g.fill();g.stroke()}
  g.restore()}
function vSmoke(g,x,y,a){for(let k=0;k<2;k++){const p=(time*.35+k*.5)%1;g.fillStyle=`rgba(210,210,200,${.3*a*(1-p)})`;g.beginPath();g.arc(x+p*6,y-p*20,3+p*5,0,7);g.fill()}}
// the shop upgrades (S.up), shown in the village: a Spirit Lantern by the Circle, a 4th note on the Bounty Board,
// a Magpie Pouch at your Gruglin's hip
function vLantern(g,x,y){g.save();g.translate(x,y);g.lineWidth=1.4;g.strokeStyle=OUT;cShadow(g,0,2,8,3,.25);g.fillStyle='#5a4028';g.fillRect(-1.5,-40,3,40);g.strokeRect(-1.5,-40,3,40);g.fillRect(-1.5,-40,12,3);
  const f=calmFx()?.9:.75+.25*Math.sin(time*3);const rg=g.createRadialGradient(10,-30,1,10,-30,20);rg.addColorStop(0,`rgba(217,194,255,${.7*f})`);rg.addColorStop(1,'rgba(217,194,255,0)');g.fillStyle=rg;g.beginPath();g.arc(10,-30,20,0,7);g.fill();
  g.fillStyle='#c9a04a';g.beginPath();g.roundRect(6,-36,8,11,2);g.fill();g.stroke();ell(g,10,-30.5,2.4,3,`rgba(240,230,255,${f})`);g.restore()}
function vNote(g,x,y){g.save();g.translate(x,y);g.rotate(.12);g.fillStyle='#e8dcb4';g.strokeStyle=OUT;g.lineWidth=1;g.fillRect(-4,-5,8,10);g.strokeRect(-4,-5,8,10);ell(g,0,-4,1.6,1.6,'#3a2a1c');g.fillStyle='rgba(60,40,20,.6)';g.fillRect(-2.5,-1,5,1);g.fillRect(-2.5,1.5,4,1);g.restore()}
function vPouch(g,x,y){g.save();g.translate(x,y);g.fillStyle='#4a3a6a';g.strokeStyle=OUT;g.lineWidth=1.2;g.beginPath();g.moveTo(-4,-4);g.quadraticCurveTo(-6,5,0,5);g.quadraticCurveTo(6,5,4,-4);g.closePath();g.fill();g.stroke();ell(g,0,-4,4.2,1.6,'#2a2040');ell(g,1.5,1,1.2,1.2,'#f1ead2');g.restore()}
// building dust for the repair moment: fewer puffs with Calm or Lite
function vDust(g,x,y,a){const n=calmFx()?4:S.set.lite?6:12;for(let k=0;k<n;k++){const p=clamp(a/2.2,0,1),ang=k/n*Math.PI*2+vh(k,3);const r=10+p*(30+vh(k,7)*20);
    g.fillStyle=`rgba(205,185,150,${.55*(1-p)})`;g.beginPath();g.arc(x+Math.cos(ang)*r,y-14+Math.sin(ang)*r*.45-p*10,4+p*9,0,7);g.fill()}
  if(!calmFx())for(let k=0;k<5;k++){const p=clamp(a/2.2,0,1);g.fillStyle=`rgba(255,230,150,${1-p})`;g.fillRect(x-20+k*10,y-30-p*40-vh(k,1)*12,2.6,2.6)}}

/* =================== THE MAP =================== */
// An illustrated map of the places you've found, drawn when it opens and again only when you zoom or pan it. Places you haven't found are fog:
// no shapes, no names. Pins differ by shape (house, root knot, pine), not by colour.
const MW=374,MH=200;
let MAPPINS=[];
function mapPins(){const P_=[{id:'hub',x:187,y:150,n:'Hollowburrow'},{id:'root',x:187,y:84,n:'The Rootway'}];if(deepFound())P_.push({id:'deep',x:187,y:30,n:'The Deepwood'});if(bTier('door'))P_.push({id:'door',x:140,y:124,n:'The Deep Burrows'});return P_}
function mapVig(g){const deep=deepFound();const z=MV.z,ox=MV.x,oy=MV.y;if(g.canvas)g.canvas.style.touchAction=z>1.01?'none':'pan-y';// zoomed in, a drag pans the map; at full size it scrolls the page
  // the parchment runs past every edge; the map body is drawn through the view (MV), so it stays sharp when zoomed
  g.fillStyle='#d8c69a';g.fillRect(0,0,MW,MH);g.save();g.scale(z,z);g.translate(-ox,-oy);
  // only what the view shows is drawn (m: a margin in map units)
  const inV=(x,y,m)=>x>ox-m&&x<ox+MW/z+m&&y>oy-m&&y<oy+MH/z+m;
  for(let k=0;k<60;k++){const x=vh(k,1)*MW,y=vh(1,k)*MH,r=4+vh(k,k)*18;if(!inV(x,y,r))continue;g.fillStyle=`rgba(120,90,50,${.04+vh(k,2)*.06})`;g.beginPath();g.arc(x,y,r,0,7);g.fill()}
  // the home clearing, its forest ring and the known spots
  g.fillStyle='rgba(70,110,60,.35)';for(let k=0;k<34;k++){const a=k/34*Math.PI*2,r=58+vh(k,5)*8,x=187+Math.cos(a)*r*1.4,y=150+Math.sin(a)*r*.62;if(inV(x,y,8))mTree(g,x,y)}
  g.fillStyle='rgba(150,120,70,.35)';g.beginPath();g.ellipse(187,150,62,26,0,0,7);g.fill();
  // the village: rebuilt buildings as little huts, the rest as rubble dots
  const huts=[];for(const b of BUILDS){if((b.hidden0&&!b.tier(S))||b.reveal)continue;const x=187+b.at[0]*6-b.at[1]*6,y=150+(b.at[0]+b.at[1])*2.4;if(!inV(x,y,6))continue;if(b.tier(S)){mHut(g,x,y);huts.push([b,x,y])}else{g.fillStyle='rgba(80,70,55,.6)';for(let k=0;k<3;k++){g.beginPath();g.arc(x-3+k*3,y+(k%2),1.4,0,7);g.fill()}}}
  g.strokeStyle='rgba(110,70,150,.8)';g.lineWidth=1.4;g.beginPath();g.ellipse(187,150,7,3.5,0,0,7);g.stroke();
  // the Rootway: a path north, tangled shut or open
  g.strokeStyle='rgba(90,60,30,.8)';g.lineWidth=2;g.setLineDash([4,3]);g.beginPath();g.moveTo(187,126);g.quadraticCurveTo(170,108,187,90);if(S.rootway){g.quadraticCurveTo(204,64,187,44)}g.stroke();g.setLineDash([]);
  if(!S.rootway){g.strokeStyle='rgba(60,40,20,.9)';g.lineWidth=2.2;g.beginPath();g.moveTo(170,84);g.bezierCurveTo(180,72,192,96,204,80);g.moveTo(172,92);g.bezierCurveTo(184,100,194,72,202,90);g.stroke()}
  // the Deepwood, once found; fog over everything not yet found
  if(deep){g.fillStyle='rgba(30,60,40,.7)';for(let k=0;k<26;k++){const x=110+vh(k,9)*154,y=10+vh(9,k)*36;if(inV(x,y,10))mTree(g,x,y,1.3)}}
  const puff=(x,y,r,a)=>{if(!inV(x,y,r))return;const rg=g.createRadialGradient(x,y,2,x,y,r);rg.addColorStop(0,`rgba(236,228,205,${a})`);rg.addColorStop(1,'rgba(236,228,205,0)');g.fillStyle=rg;g.fillRect(x-r,y-r,r*2,r*2)};
  if(!deep)for(let k=0;k<26;k++)puff(vh(k,0)*MW,vh(0,k)*70,40,.85);for(let k=0;k<12;k++)puff(k%2?vh(k,4)*60:MW-vh(k,4)*60,vh(4,k)*MH,46,.8);
  g.restore();
  // the known spots, named in ink that grows a little with the zoom but never fills the view
  g.font=`italic 700 ${(8*Math.min(z,1.4)).toFixed(1)}px Georgia,serif`;g.fillStyle='rgba(60,40,20,.75)';g.textAlign='center';g.textBaseline='alphabetic';
  const known=hubSpots();for(const[t,x,y]of[['the grove',122,140],['the quarry',248,128],['the pond',236,172],['the meadow',150,176],['Gloom Hollow',300,166]]){if(!known.includes(t))continue;const[sx,sy]=mapToScr(x,y);if(sx>-60&&sx<MW+60&&sy>-10&&sy<MH+10)g.fillText(t,sx,sy)}
  // zoomed in, rebuilt buildings get their names (rubble never does); pins, names and the compass stay one size
  if(z>=1.8){g.font='700 7px system-ui';g.textAlign='center';g.textBaseline='top';for(const[b,x,y]of huts){const[sx,sy]=mapToScr(x,y);g.fillStyle='rgba(241,234,210,.8)';const w=g.measureText(bName(b)).width+4;g.fillRect(sx-w/2,sy+4,w,9);g.fillStyle='#2a2216';g.fillText(bName(b),sx,sy+5)}}
  MAPPINS=mapPins();for(const p of MAPPINS){const[sx,sy]=mapToScr(p.x,p.y);if(sx<-20||sx>MW+20||sy<-20||sy>MH+20)continue;g.save();g.translate(sx,sy);g.fillStyle='#2a2216';g.strokeStyle='#f1ead2';g.lineWidth=1.4;
    if(p.id==='hub'){g.beginPath();g.moveTo(-8,2);g.lineTo(-8,-6);g.lineTo(0,-13);g.lineTo(8,-6);g.lineTo(8,2);g.closePath()}
    else if(p.id==='root'){g.beginPath();g.arc(0,-5,7,0,7)}else if(p.id==='door'){g.beginPath();g.moveTo(-7,2);g.lineTo(-7,-6);g.arc(0,-6,7,Math.PI,0);g.lineTo(7,2);g.closePath()}else{g.beginPath();g.moveTo(-8,2);g.lineTo(0,-15);g.lineTo(8,2);g.closePath()}
    g.fill();g.stroke();if(p.id==='root'){g.strokeStyle='#f1ead2';g.beginPath();g.moveTo(-4,-8);g.quadraticCurveTo(0,0,4,-8);g.stroke()}
    g.font='800 9px system-ui';g.textAlign='left';g.textBaseline='middle';const w=g.measureText(p.n).width+8;g.fillStyle='rgba(42,34,22,.85)';g.beginPath();g.roundRect(12,-11,w,13,4);g.fill();g.fillStyle='#f1ead2';g.fillText(p.n,16,-4.2);g.restore()}
  // a compass, so north reads as the way out
  g.save();g.translate(MW-24,MH-26);g.strokeStyle='rgba(60,40,20,.7)';g.lineWidth=1.2;g.beginPath();g.arc(0,0,11,0,7);g.stroke();g.fillStyle='rgba(60,40,20,.8)';g.beginPath();g.moveTo(0,-10);g.lineTo(3,0);g.lineTo(-3,0);g.closePath();g.fill();
  g.font='800 7px system-ui';g.textAlign='center';g.textBaseline='alphabetic';g.fillText('N',0,-14);g.restore();
  // the zoom, in words, while zoomed in
  if(z>1.01){const t='×'+z.toFixed(1);g.font='800 8px system-ui';g.textAlign='left';g.textBaseline='middle';g.fillStyle='rgba(42,34,22,.8)';g.beginPath();g.roundRect(6,MH-18,30,12,4);g.fill();g.fillStyle='#f1ead2';g.fillText(t,10,MH-11.6)}}
function mTree(g,x,y,s=1){g.beginPath();g.moveTo(x-4*s,y+3*s);g.lineTo(x,y-7*s);g.lineTo(x+4*s,y+3*s);g.closePath();g.fill()}
function mHut(g,x,y){g.fillStyle='#7a5530';g.strokeStyle='rgba(42,34,22,.9)';g.lineWidth=1;g.beginPath();g.moveTo(x-4,y+2);g.lineTo(x-4,y-2);g.lineTo(x,y-6);g.lineTo(x+4,y-2);g.lineTo(x+4,y+2);g.closePath();g.fill();g.stroke()}

/* ---- zooming the Map: pinch or wheel zooms about the fingers, drag pans, a double tap zooms in or back out ---- */
// MV is the view in map units: x,y the top-left corner, z the zoom (1 to MAP_ZMAX). It stays while the game runs,
// so the map opens where you left it. Redraws happen only when the view changes (one per animation frame).
const MAP_ZMAX=3.2;const MV={z:1,x:0,y:0};let mapAnim=null,mapRaf=0,mapMoved=0;
const mapToScr=(x,y)=>[(x-MV.x)*MV.z,(y-MV.y)*MV.z];
function mapClamp(){MV.z=clamp(MV.z,1,MAP_ZMAX);MV.x=clamp(MV.x,0,MW-MW/MV.z);MV.y=clamp(MV.y,0,MH-MH/MV.z)}
// zoom by f about the map-canvas point (cx,cy) in canvas units, so what's under your fingers stays put
function mapZoomAt(f,cx,cy){const mx=MV.x+cx/MV.z,my=MV.y+cy/MV.z;MV.z=clamp(MV.z*f,1,MAP_ZMAX);MV.x=mx-cx/MV.z;MV.y=my-cy/MV.z;mapClamp()}
function mapCanvas(){return document.querySelector('#shBody canvas.mapc')}
function mapRedraw(now){const c=mapCanvas();if(!c)return;
  if(now){if(mapRaf){cancelAnimationFrame(mapRaf);mapRaf=0}drawVig(c);return}if(!mapRaf)mapRaf=requestAnimationFrame(()=>{mapRaf=0;mapStep();const k=mapCanvas();if(k)drawVig(k)})}
// a double tap eases the zoom (instant with Calm); mapStep moves it on, one frame at a time
function mapZoomTo(z,cx,cy){if(calmFx()){mapZoomAt(z/MV.z,cx,cy);mapRedraw(true);return}mapAnim={z0:MV.z,z,cx,cy,t0:performance.now()};mapRedraw()}
function mapStep(){if(!mapAnim)return;const a=mapAnim,p=clamp((performance.now()-a.t0)/260,0,1),e=1-Math.pow(1-p,3);mapZoomAt((a.z0+(a.z-a.z0)*e)/MV.z,a.cx,a.cy);if(p<1)mapRedraw();else mapAnim=null}
const mPtr=new Map();let mDown=null,mPinch=0,mLastTap=0;
const mapPt=(c,e)=>{const r=c.getBoundingClientRect();return[(e.clientX-r.left)/r.width*MW,(e.clientY-r.top)/r.height*MH]};
document.addEventListener('pointerdown',e=>{const c=e.target.closest&&e.target.closest('canvas.mapc');if(!c)return;mPtr.set(e.pointerId,mapPt(c,e));
  if(mPtr.size===1){mDown={x:e.clientX,y:e.clientY};mapMoved=0}else{mPinch=0;mapMoved=1;try{for(const id of mPtr.keys())c.setPointerCapture(id)}catch(_){}}
  if(MV.z>1.01)try{c.setPointerCapture(e.pointerId)}catch(_){}});
document.addEventListener('pointermove',e=>{if(!mPtr.has(e.pointerId))return;const c=mapCanvas();if(!c)return;const o=mPtr.get(e.pointerId),p=mapPt(c,e);mPtr.set(e.pointerId,p);mapAnim=null;
  if(mPtr.size===1){if(mDown&&Math.hypot(e.clientX-mDown.x,e.clientY-mDown.y)>8)mapMoved=1;if(mapMoved&&MV.z>1.01){MV.x-=(p[0]-o[0])/MV.z;MV.y-=(p[1]-o[1])/MV.z;mapClamp();mapRedraw()}}
  else{const[a,b]=[...mPtr.values()];const d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(mPinch&&d>0)mapZoomAt(d/mPinch,(a[0]+b[0])/2,(a[1]+b[1])/2);mPinch=d;mapRedraw()}});
const mUp=e=>{if(!mPtr.has(e.pointerId))return;mPtr.delete(e.pointerId);if(mPtr.size<2)mPinch=0;if(!mPtr.size)mDown=null};
document.addEventListener('pointerup',mUp);document.addEventListener('pointercancel',mUp);
document.addEventListener('wheel',e=>{const c=e.target.closest&&e.target.closest('canvas.mapc');if(!c)return;e.preventDefault();const[x,y]=mapPt(c,e);mapZoomAt(e.deltaY>0?1/1.15:1.15,x,y);mapRedraw()},{passive:false});
// a tap on a pin scrolls to that place's card; pins keep their size at every zoom, so the tap circle does too.
// A double tap anywhere else zooms in there, or back out once zoomed all the way.
function mapTap(x,y){let best=null,bd=22;for(const p of mapPins()){const[sx,sy]=mapToScr(p.x,p.y);const d=Math.hypot(sx-x,sy-6-y),onName=x>sx+8&&x<sx+16+p.n.length*5.2&&y>sy-13&&y<sy+4;if(d<bd||(onName&&!best)){bd=Math.min(d,bd);best=p}}
  if(best){mapGo(best.id);return best.id}const now=performance.now();if(now-mLastTap<350){mLastTap=0;mapZoomTo(MV.z>=MAP_ZMAX-.05?1:Math.min(MAP_ZMAX,MV.z*2),x,y)}else mLastTap=now;return null}
document.addEventListener('click',e=>{const c=e.target.closest&&e.target.closest('canvas.mapc');if(!c)return;if(mapMoved){mapMoved=0;return}const[x,y]=mapPt(c,e);mapTap(x,y)});
function mapGo(id){const el=$('#mp-'+id);if(!el)return;sfx('tap');el.scrollIntoView({block:'nearest',behavior:calmFx()?'auto':'smooth'});el.classList.remove('flash');void el.offsetWidth;el.classList.add('flash')}
