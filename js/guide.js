// Gruglin Summongineering: the guide (PLAN_guide.md): the GUIDE step table, the resolver nextNeed() and currentGoal().
// Classic script; all js/ files share one top-level scope (notes/code.md). Loads after js/ui.js and js/hub.js.
'use strict';
/* =================== GUIDE =================== */
// A goal is {t, go, node|rec|foe|spirit, ui}: go is where Go leads ({sk} a skill page, {sheet}, {burrow}, {ui} a
// button to press), node/rec/foe/spirit name the row to outline on that page, ui a button to pulse (notes/ui.md).
// Guide steps, in order. done: what finishes the step (data, so tests can grant it): got [item, n] (made or gathered
// in total), lv [skill, level], own item, seen key, beaten foe, spirit. skip(): a step that can't apply is passed over.
// who/line: the voice that introduces the step (phase 3, voiceTip): 'circle' or a spirit; line is text, or n=>text
// when it says your name (n is '' with no name). At most 110 characters with the longest name (tested).
const GUIDE=[
  {id:'w1',sk:'woodcut',who:'circle',t:'Chop 10 Twiglogs on the Twiggle Tree',done:{got:['twiglog',10]},line:n=>`The Circle hums, low and hungry. Wood first${n?', '+n:''}: the Twiggle Tree by the stones.`},
  {id:'c1',sk:'carpentry',who:'circle',t:'Saw 4 Twig Planks at the Sawbench',done:{got:['twigplank',4]},line:'Logs split too easily. Planks hold. Try the Sawbench.'},
  {id:'f1',sk:'forage',who:'circle',t:'Forage 4 Grubroot in the meadow',done:{got:['grubroot',4]},line:'Grubroot grows in the meadow. The old ones bound it into charms.'},
  {id:'s1',sk:'summon',who:'circle',t:'Bind 2 Grubcharms at the Circle',done:{got:['grubcharm',2]},line:'Bind Grubroot and plank at the Circle. Two charms will carry a voice.'},
  {id:'s2',who:'circle',done:{spirit:'chopsy'},line:n=>`Someone is listening${n?', '+n:''}. Call them home.`},
  {id:'s3',t:"Tap Chopsy's button to use Timber!",done:{seen:'usedActive'},skip:()=>!inParty('chopsy'),go:{ui:'#actives .act'},ui:'#actives .act'},
  {id:'i1',t:'Open Gruglins to meet your spirit',done:{seen:'openedGrubs'},go:{sheet:'gruglins'},ui:'#grubBtn'},
  {id:'i2',t:'Try 🎲 Focus on the Twiggle Tree',done:{seen:'focus'},go:{sk:'woodcut'},node:'twigtree'},
  {id:'m1',sk:'mining',who:'chopsy',t:'Mine 6 Copper Ore at the Copper Rock',done:{got:['copper',6]},line:n=>`${n?n+'! ':''}A twig hatchet? Shameful. Dig up some copper and we'll do this properly.`},
  {id:'sm1',sk:'smelt',who:'chopsy',t:'Smelt 3 Copper Bars',done:{got:['copperbar',3]},line:"Ore's no good lumpy. Melt it down at the old smelter."},
  {id:'t1',sk:'tinker',who:'chopsy',t:'Make Copper Cogs to reach Tinkering 2',done:{lv:['tinker',2]},rec:'cogs',line:'Now the Tinker Bench. Start small: cogs. Then my hatchet.'},
  {id:'t2',t:'Make a Copper Hatchet',done:{own:'chatchet'}},
  {id:'t3',t:'Make a Copper Pick',done:{own:'cpick'}},
  {id:'s4',who:'chopsy',done:{spirit:'clonk'},line:"Someone down in the rocks hums along with you. That's Clonk! Bring ore, planks and charms."},
  {id:'i3',t:'Open 🎲 Play to see the Bounty Board',done:{seen:'bounty'},go:{sheet:'play'},ui:'#playBtn'},
  {id:'fi1',sk:'fishing',who:'clonk',t:'Catch 5 Mudfish at Murky Ripples',done:{got:['mudfish',5]},line:'Hmm-hmm… all this digging makes a Gruglin hungry. Fish in the pond, still.'},
  {id:'co1',sk:'cooking',who:'clonk',t:'Cook 5 Roast Mudfish at the Cookpot',done:{got:['roastfish',5]},line:n=>`Raw mudfish${n?', '+n:''}? Cook it. A full belly keeps you on your feet.`},
  {id:'co2',t:'Cook a Grubroot Hash',done:{own:'grubhash'},skip:()=>!ITEMS.grubhash},
  {id:'i4',t:'Tap a heap of rubble in the village',done:{seen:'burrow'},skip:()=>!BURROWS.some(b=>!R_(b[4]))},
  {id:'h0',t:'Make a Copper Shiv',done:{own:'shiv'}},
  {id:'h1',t:'Battle a Mudslug in ⚔️ Hunt',done:{beaten:'mudslug'}},
  {id:'h2',t:'Hunt Mudslugs for Slug Goo',done:{got:['goo',6]}},
  {id:'s5',who:'clonk',done:{spirit:'gloop'},line:"Bubbles in the pond, hmm-hmm… that's Gloop. Goo, fish and charms will call him home."},
  {id:'g1',who:'gloop',t:'Make a Plank Buckler',done:{own:'buckler'},line:"Thornbacks in the brambles. Spiky. Bring a shield, and I'll bubble you."},
  {id:'h3',t:'Battle a Thornback in ⚔️ Hunt',done:{beaten:'thornback'}},
  {id:'s6',who:'gloop',done:{spirit:'mendle'},line:"Mendle tended every scraped knee here. Bring Thornsigils and fish; she'll come."},
];
const GUIDE_BY=Object.fromEntries(GUIDE.map((s,i)=>[s.id,i]));
function guideStepDone(st){const d=st.done,g=k=>S.got[k]||0;if(st.skip&&st.skip())return true;
  if(d.got)return g(d.got[0])>=d.got[1];if(d.lv)return lv(d.lv[0])>=d.lv[1];if(d.own)return g(d.own)>=1;if(d.seen)return!!S.seen[d.seen];
  if(d.beaten)return!!S.beaten[d.beaten];if(d.spirit)return S.grubs.includes(d.spirit);return true}
// The current guide step (moves forward only: a passed step never comes back), or null once the guide is done.
function guideStep(){const gd=S.guide||(S.guide={step:0,intro:{},done:0});if(gd.done)return null;
  let i=GUIDE_BY[gd.step]||0;while(i<GUIDE.length&&guideStepDone(GUIDE[i]))i++;
  if(i>=GUIDE.length){gd.done=1;gd.step=null;return null}gd.step=GUIDE[i].id;return GUIDE[i]}

/* ---------- the resolver: never a dead end ---------- */
const GVERB={woodcut:'Chop',mining:'Mine',fishing:'Catch',forage:'Forage',smelt:'Smelt',carpentry:'Saw',cooking:'Cook',tinker:'Make',summon:'Bind'};
const gProg=(have,q)=>q>1?` · ${have}/${q}`:'';
const gPl=(n,q)=>q>1&&/(log|Log|Plank|Bar|charm|sigil|Spine|Core|Ember)$/.test(n)?n+'s':n;
function recipeFor(item){for(const[st,list]of Object.entries(RECIPES))for(const r of list)if(r.out[item]&&!recHiddenBase(r))return{st,r};return null}
// nextNeed(item, qty): the first thing you can do right now that leads to having qty of item in the bag (null if you
// have them). Walks back through recipes (inputs for one batch missing: go get them) and levels (train the skill).
function nextNeed(item,qty=1,d=0){const have=S.bag[item]||0;if(have>=qty)return null;const I=ITEMS[item],pr=gProg(have,qty);
  if(d>8)return{t:`Find ${I.n}${pr}`,go:{sheet:'map'}};
  const nodes=Object.keys(NODES).filter(k=>NODES[k].item===item&&!nodeHidden(k)).sort((a,b)=>NODES[a].lvl-NODES[b].lvl);
  if(nodes.length){const sk=NODES[nodes[0]].skill,k=nodes.find(k=>lv(sk)>=NODES[k].lvl);
    return k?{t:`${GVERB[sk]} ${gPl(I.n,qty)}${pr}`,go:{sk},node:k}:levelNeed(sk,NODES[nodes[0]].lvl,d+1)}
  const rf=recipeFor(item);if(rf){const r=rf.r,sk=r.skill;if(lv(sk)<r.lvl)return levelNeed(sk,r.lvl,d+1);
    const batches=Math.ceil((qty-have)/r.out[item]);
    if(hasInputs(r))return keepRun(r,batches,d)||{t:`${GVERB[sk]} ${I.gear?'a ':''}${gPl(I.n,qty)}${pr}`,go:{sk},rec:r.id};
    for(const[k,q]of Object.entries(r.in))if(!has(k,q))return nextNeed(k,q*batches,d+1)}
  const foes=Object.keys(FOES).filter(k=>FOES[k].drop[0]===item&&placeList().includes(foePlace(k))&&foeShown(k)).sort((a,b)=>FOES[a].lvl-FOES[b].lvl);
  if(foes.length)return{t:`Hunt ${FOES[foes[0]].n}s for ${gPl(I.n,qty)}${pr}`,go:{sheet:'hunt'},foe:foes[0]};
  if(item==='ember'){const f=Object.keys(FOES).filter(k=>FOES[k].ember&&!FOES[k].boss&&placeList().includes(foePlace(k))&&foeShown(k)).sort((a,b)=>FOES[b].ember-FOES[a].ember)[0];
    if(f)return{t:`Hunt ${FOES[f].n}s for ${gPl(I.n,qty)}${pr}`,go:{sheet:'hunt'},foe:f}}
  if(item==='shiny')return{t:`Earn Shinies on the Bounty Board${pr}`,go:{sheet:'play'},ui:'#playBtn'};
  return{t:`Find ${I.n}${pr}`,go:{sheet:'map'}}}
// Runs (phase 4 follow-up): while you work at a step of a recipe's chain (gathering its ore, smelting its bars), the
// goal keeps you at that step until there is enough for n batches of the recipe, at any depth, instead of flipping
// ore, bar, cog after every batch. Idle, the goal is the first thing you can do now. runN: batches to the level, up to 10.
const onTask=g=>!!(g&&task&&((g.node&&task.type==='gather'&&task.obj.kind===g.node)||(g.rec&&task.type==='refine'&&task.rec.id===g.rec)));
function keepRun(r,n,d){if(!task||n<2||d>8)return null;for(const[k,q]of Object.entries(r.in))if(!has(k,q*n)){const g=nextNeed(k,q*n,d+1);if(onTask(g))return forWhat(g,Object.keys(r.out)[0])}return null}
const runN=(sk,L,r)=>Math.max(1,Math.min(10,Math.ceil((XPT[L]-(S.xp[sk]||0))/r.xp)));
// levelNeed(skill, level): train toward it on the best thing you can do now (or fetch what that needs).
function levelNeed(sk,L,d=0){if(lv(sk)>=L)return null;const t=`Train ${SKILLS[sk].n} to ${L} · Lv ${lv(sk)}`;
  if(GATHER.has(sk)){const k=Object.keys(NODES).filter(k=>NODES[k].skill===sk&&!nodeHidden(k)&&lv(sk)>=NODES[k].lvl).sort((a,b)=>NODES[b].xp-NODES[a].xp)[0];
    return k?{t,go:{sk},node:k}:{t,go:{sk}}}
  const st=STATION_OF[sk];if(st){const rl=h=>RECIPES[st].filter(r=>!h(r)&&lv(sk)>=r.lvl);let rs=rl(recHidden);if(!rs.length)rs=rl(recHiddenBase);/* the guide's hidden rows only if nothing else trains it */const ok=rs.filter(hasInputs).sort((a,b)=>b.xp-a.xp)[0];
    if(ok)return keepRun(ok,runN(sk,L,ok),d)||{t,go:{sk},rec:ok.id};const r=rs.sort((a,b)=>a.lvl-b.lvl)[0];
    if(r&&d<8){const n=runN(sk,L,r);for(const[k,q]of Object.entries(r.in))if(!has(k,q))return forWhat(nextNeed(k,q*n,d+1),Object.keys(r.out)[0])}return{t,go:{sk}}}
  return{t,go:{sheet:'hunt'}}}
// A goal for "have qty items" that names the step itself when the next action is the step's own row, and says what
// for when it chains back ("Chop Twiglogs for Twig Planks · 1/8").
function stepNeed(st,item,qty){const g=nextNeed(item,qty);if(!g)return null;const rf=recipeFor(item);
  const own=(rf&&g.rec===rf.r.id)||(g.node&&NODES[g.node].item===item)||(g.foe&&FOES[g.foe].drop[0]===item);
  return own?Object.assign(g,{t:st.t+(st.done.got?gProg(S.got[item]||0,st.done.got[1]):'')}):forWhat(g,item)}
// Says what a chained goal is for: "Forage Grubroot · 0/4" becomes "Forage Grubroot for Grubcharms · 0/4" (once).
function forWhat(g,item){if(!g||/ for /.test(g.t))return g;const I=ITEMS[item];g.t=g.t.replace(/( · (?:\d+\/\d+|Lv \d+))?$/,` for ${I.gear?'a '+I.n:gPl(I.n,2)}$1`);return g}
function spiritGoal(gid){const G=GRUBS[gid];if(S.grubs.includes(gid))return null;
  const pre=g=>Object.assign(g,{t:`${G.n}: ${g.t}`});
  if(lv('summon')<G.lvl)return pre(levelNeed('summon',G.lvl));
  for(const[k,q]of Object.entries(G.cost))if(!has(k,q))return pre(nextNeed(k,q));
  return{t:`Call back ${G.n}'s spirit at the Circle`,go:{sk:'summon'},spirit:gid}}
function guideGoal(st){const d=st.done;
  if(d.spirit)return spiritGoal(d.spirit);
  if(d.got){const[k,q]=d.got;return stepNeed(st,k,(S.bag[k]||0)+q-(S.got[k]||0))}
  if(d.own)return stepNeed(st,d.own,1);
  if(d.lv){const L=levelNeed(d.lv[0],d.lv[1]);if(st.rec){const r=RECIPES[STATION_OF[d.lv[0]]].find(r=>r.id===st.rec);if(r&&lv(d.lv[0])>=r.lvl){
    const n=runN(d.lv[0],d.lv[1],r);if(hasInputs(r))return keepRun(r,n,0)||{t:st.t+` · Lv ${lv(d.lv[0])}`,go:{sk:d.lv[0]},rec:r.id};for(const[k,q]of Object.entries(r.in))if(!has(k,q))return forWhat(nextNeed(k,q*n),st.rec)}}return L}
  if(d.beaten){// the first real fight: bring Gloop (his Bubble Shield) if the party is full without him (phase 4 playtest)
    if(st.id==='h3'&&S.grubs.includes('gloop')&&!inParty('gloop'))return{t:'Bring Gloop: swap him into your party',go:{sheet:'gruglins'},swap:'gloop',ui:'#grubBtn'};
    return{t:st.t,go:{sheet:'hunt'},foe:d.beaten}}
  if(st.id==='i4'){const b=BURROWS.find(b=>!R_(b[4]));return{t:st.t,go:{burrow:b[4]}}}
  return{t:st.t,go:st.go,node:st.node,ui:st.ui}}

// The goal bar: a recovery step after a faint, the input a stopped task lacks, then a short aside (Focus while working, Shinies to spend), then the guide step, then the chain
// that runs after the guide (and for saves from before it, PLAN_guide.md choice F1). Every goal has a Go.
function currentGoal(){
  const fg=faintGoal();if(fg)return fg;const sg=stopGoal();if(sg)return sg; // phase 3: after a faint, after a task stops
  if(S.seen.bounty&&!S.seen.shop&&has('shiny',20))return{t:`Spend your ${S.bag.shiny} Shinies at Nana Rummage's cart`,go:{sheet:'shop'}};
  const st=guideStep();if(st){if(st.id==='i2'&&task&&task.type==='gather')return{t:'Tap ✨ Focus for a quick bonus board',go:{ui:'#aFocus'},ui:'#aFocus'};
    const g=guideGoal(st);if(g)return g}
  return chainGoal()}
function chainGoal(){const g=S.got,n=k=>g[k]||0;
  if(!S.grubs.length){if(n('grubcharm')<2){const c=nextNeed('grubcharm',2);if(c)return c}return spiritGoal('chopsy')}
  if(!S.seen.usedActive&&inParty('chopsy'))return{t:"Tap Chopsy's button to use Timber!",go:{ui:'#actives .act'},ui:'#actives .act'};
  if(!S.seen.openedGrubs)return{t:'Open Gruglins to meet your spirit',go:{sheet:'gruglins'},ui:'#grubBtn'};
  if(S.seen.focus&&!S.seen.bounty)return{t:'Open 🎲 Play to see the Bounty Board',go:{sheet:'play'},ui:'#playBtn'};
  if(!S.seen.focus)return task&&task.type==='gather'?{t:'Tap ✨ Focus for a quick bonus board',go:{ui:'#aFocus'},ui:'#aFocus'}:{t:'Try 🎲 Focus on the Twiggle Tree',go:{sk:'woodcut'},node:'twigtree'};
  if(!n('twigplank'))return nextNeed('twigplank',(S.bag.twigplank||0)+1)||{t:'Saw a Twig Plank',go:{sk:'carpentry'},rec:'twigplank'};
  if(!n('roastfish'))return nextNeed('roastfish',(S.bag.roastfish||0)+1);
  if(!S.seen.burrow){const b=BURROWS.find(b=>!R_(b[4]));if(b)return{t:'Tap a heap of rubble in the village',go:{burrow:b[4]}}}
  if(!S.rootway&&lv('summon')>=8&&lv('woodcut')>=8){const w=levelNeed('woodcut',10)||nextNeed('mosslog',10)||nextNeed('thornsigil',2);
    return w?Object.assign(w,{t:'Rootway: '+w.t}):{t:'Clear the Rootway from the 🗺️ Map',go:{sheet:'map'}}}
  if(deepFound()&&!S.gnarl&&combatLvl()>=18)return{t:'Old Gnarl guards the Deepwood (level 30)',go:{sheet:'hunt'},foe:'oldgnarl'};
  for(const gid of GRUB_ORDER)if(!S.grubs.includes(gid))return spiritGoal(gid);
  return{t:'Every spirit has answered. Keep training!',go:{sheet:'map'}}}

/* =================== REVEALS (phase 2) =================== */
// While the guide runs, the player sees only what it has brought in so far (PLAN_guide.md choices A1, D1): the tray
// holds the skills introduced so far, Hunt and the combat skills wait for the reveal (after the pantry step, co1), and
// foes come in order (D4: FOES[k].show). guideOff() (the guide is done, turned off in Settings, or a save from before
// it, F1) shows everything, exactly as before. A safety net: a skill with XP, or a foe beaten, always shows.
const guideOff=()=>!S.guide||!!S.guide.done;
function guideIdx(){if(guideOff())return GUIDE.length;const st=guideStep();return st?GUIDE_BY[st.id]:GUIDE.length}
const usedSkill=k=>(S.xp[k]||0)>0;
const anyBeaten=()=>Object.keys(S.beaten||{}).some(k=>S.beaten[k]);
function huntShown(){return guideOff()||anyBeaten()||[...COMBAT].some(usedSkill)||guideIdx()>GUIDE_BY.co1}
function skillShown(k){if(guideOff()||usedSkill(k)||(S.guide.intro||{})[k])return true;
  if(COMBAT.has(k))return anyBeaten(); // the Combat group joins the tray with the first win (step h1)
  const i=guideIdx();for(let j=0;j<=i&&j<GUIDE.length;j++)if(GUIDE[j].sk===k)return true;return false}
function foeShown(k){if(guideOff()||S.beaten[k])return true;const s=FOES[k].show;if(!s)return true;if(!huntShown())return false;
  return s==='reveal'||(s==='gloop'?S.grubs.includes('gloop'):!!S.beaten[s])}
// Words that would give away something not yet shown (the surprise-reveal rule); guideHides(text) returns the first
// one found, or ''. Summongineering is the game's own name, so it never counts.
function guideHidden(){const w=[];for(const k of Object.keys(SKILLS))if(k!=='summon'&&!skillShown(k))w.push(SKILLS[k].n);
  for(const k of Object.keys(FOES))if(!knownFoes().includes(k))w.push(FOES[k].n);
  if(!huntShown())w.push('Gloom Hollow','fight','Fight','hunt','Hunt','battle','Battle','foe','Foe','combat','Combat');return w}
function guideHides(text){if(guideOff())return'';for(const w of guideHidden())if(new RegExp('\\b'+w).test(text))return w;return''}
// NEW tags (text and a notched corner, never colour alone): a skill (or the Hunt button) that the guide brought in
// during this session keeps its tag until it is tapped. guideSync() records each newly shown skill in S.guide.intro.
const NEWSK=new Set();let guideSynced=false;
function guideSync(){if(guideOff()){NEWSK.clear();guideSynced=true;return}const gi=S.guide.intro||(S.guide.intro={});
  const fresh=!Object.values(S.xp).some(x=>x>0); // a brand-new game tags its first skill; a loaded one tags nothing old
  for(const k of Object.keys(SKILLS))if(!gi[k]&&skillShown(k)){gi[k]=1;if(guideSynced||fresh)NEWSK.add(k)}
  const hs=huntShown();if(hs&&!gi.hunt){gi.hunt=1;if(guideSynced){NEWSK.add('hunt');if(!S.guide.rv)S.guide.rv=1}}guideSynced=true}
// Settings -> Guide: Off (one way, after a confirm) ends the guide, so everything shows.
function guideTurnOff(){if(!S.guide)return;S.guide.done=1;S.guide.step=null;NEWSK.clear();trayKey='';dirtyUI=true;save()}
// Texts that name fights have a quiet twin (dq) for before the reveal (D3): the Cookpot, Clonk's Rock Toss.
const stationD=st=>(!huntShown()&&STATIONS[st].dq)||STATIONS[st].d;
const actD=g=>(!huntShown()&&GRUBS[g].act.dq)||GRUBS[g].act.d;
const empD=g=>(!huntShown()&&EMP_Q[g])||EMP[g];
// Items the guide hasn't shown yet: what only a hidden skill's nodes give, a hidden foe's drop, gear for a hidden
// gathering skill, fighting gear (weapon, shield, body) before the reveal, and anything made from those or at a
// hidden skill's station. Skill pages, "Next unlock", bounties and the Play sheet skip recipes that make or use one
// (recHidden); the resolver (recipeFor) still sees them, since no step asks for one before it is shown.
const GEAR_FIGHT=new Set(['weapon','shield','body']);let gItemK='',gItemS=new Set();
function guideItemSet(){if(guideOff())return new Set();const hs=huntShown(),sh=Object.keys(SKILLS).filter(skillShown),kf=knownFoes();
  const key=sh.join()+'|'+kf.join()+'|'+hs;if(key===gItemK)return gItemS;const h=new Set(),from=new Set();
  for(const N_ of Object.values(NODES))if(sh.includes(N_.skill))from.add(N_.item);
  for(const N_ of Object.values(NODES))if(!from.has(N_.item))h.add(N_.item);
  for(const k of Object.keys(FOES))if(!kf.includes(k))h.add(FOES[k].drop[0]);
  for(const[id,I]of Object.entries(ITEMS))if(I.gear&&((GEAR_FIGHT.has(I.gear.slot)&&!hs)||['woodcut','mining','fishing','forage'].some(k=>I.gear[k]&&!sh.includes(k))))h.add(id);
  let ch=true;while(ch){ch=false;for(const list of Object.values(RECIPES))for(const r of list)if(!sh.includes(r.skill)||Object.keys(r.in).some(i=>h.has(i)))for(const o of Object.keys(r.out))if(!h.has(o)){h.add(o);ch=true}}
  gItemK=key;return gItemS=h}
const guideItemHidden=id=>guideItemSet().has(id);
const guideRecHidden=r=>!guideOff()&&Object.keys(r.out).concat(Object.keys(r.in)).some(guideItemHidden);
// a spirit's card that would name a hidden item, skill, foe or fights (Gloop's Slug Goo before the reveal)
const spiritHinted=g=>{const G=GRUBS[g];return!guideOff()&&(Object.keys(G.cost).some(guideItemHidden)||!!guideHides(G.passive+' '+actD(g)+' '+empD(g)))};

/* =================== VOICES AND POINTERS (phase 3) =================== */
// Voices (choice C1): each step's line shows in the tip slot as a tip with the id 'v_'+step, through the one tip queue
// (tip(), pumpTips), so it waits for a board, a delve, a card, a banner or a level-up, and the Tips setting quiets it.
// The Circle speaks with its icon and hum, a spirit with its portrait and chime. A step that brings in a skill also
// gets a banner, "New skill", and the tip sound. S.guide.said marks steps already introduced (once each).
const voiceStep=id=>id==='v_reveal'?{id:'reveal',who:'clonk',line:REVEAL_LINE}:typeof id==='string'&&id.startsWith('v_')?GUIDE[GUIDE_BY[id.slice(2)]]||null:null;
const voiceWho=w=>w==='circle'?'The Circle':GRUBS[w].n;
const voiceLine=(st,n=meName())=>typeof st.line==='function'?st.line(n||''):st.line;
function voiceTip(id){const st=voiceStep(id);return st?[voiceWho(st.who),voiceLine(st)]:null}
function guideVoicePump(){if(OFF||guideOff()||!S.intro)return;const st=guideStep();if(!st)return;const sd=S.guide.said||(S.guide.said={});if(sd[st.id])return;
  if(!st.sk&&!st.line){sd[st.id]=1;return}
  if(B||D||!$('#modal').hidden||lvNow||$('#lvup')||$('#banner').classList.contains('on'))return; // a rebuild or level-up first
  sd[st.id]=1;if(st.sk){banner('New skill',`${SKILLS[st.sk].i} ${SKILLS[st.sk].n}`);sfx('tip')}if(st.line)tip('v_'+st.id)}

// The village goal pin: a bobbing parchment pin with target rings over the place the goal's Go leads to (a station,
// tree, rock, the well, the Circle, a burrow, the cart, the Bounty Board or the Rootway sign), found through HIT. It
// is a shape that bobs, never a colour alone. Rubble has no tap spot with a skill, so a skill whose building is still
// rubble points at its open-air station. The pin stays between the goal bar and the tray; when its spot is off that
// band it sits at the edge and its point turns toward the spot. Tapping it runs Go. Hidden while working on the goal.
let GPIN={on:false,x:0,y:0,a:0};
function goalSpot(){const G_=GOAL;if(!G_||!G_.go||goalWorking())return null;const go=G_.go,H=HIT.filter(h=>!h.act.chip&&!h.act.notyet&&!h.act.goal);
  if(go.burrow)return H.find(h=>h.act.burrow===go.burrow)||null;
  if(go.sheet==='hunt'&&G_.foe==='mudslug'){const s=H.find(h=>h.act.slug);if(s)return s}
  if(go.sheet){const bid={shop:'cart',play:'bounty',map:'rootway'}[go.sheet];return bid?H.find(h=>h.act.bid===bid)||null:null}
  if(!go.sk)return null;const sk=go.sk,c=H.filter(h=>h.act.sk===sk);if(!c.length)return null;
  return(G_.node&&c.find(h=>h.act.tk===G_.node))||c.find(h=>h.act.bid&&!h.act.tk)||c[0]}
const goalWorking=()=>!!(task&&GOAL&&((GOAL.node&&task.type==='gather'&&task.obj.kind===GOAL.node)||(GOAL.foe&&task.type==='fight'&&task.foe.kind===GOAL.foe)||(GOAL.rec&&task.type==='refine'&&task.rec.id===GOAL.rec)));
function vGoalPin(g){GPIN.on=false;const h=goalSpot();if(!h)return;const top=pinTopY+40,bot=trayTopY-16;if(bot-top<30)return;
  const tx=h.x,ty=h.y-Math.max(30,h.r*.9),x=clamp(tx,22,W-22),y=clamp(ty,top,bot),off=x!==tx||y!==ty;
  const bob=calmFx()?0:Math.sin(time*3.2)*3.5,a=off?Math.atan2(h.y-y,h.x-x)-Math.PI/2:0;
  GPIN.on=true;GPIN.x=x;GPIN.y=y+bob-20;GPIN.a=a;HIT.push({x,y:y-20,r:24,act:{goal:1},wx:0,wy:0});
  g.save();g.translate(x,y+bob);g.rotate(a);g.lineJoin='round';
  g.fillStyle='rgba(0,0,0,.3)';g.beginPath();g.ellipse(0,bob?3-bob*.3:3,7,2.5,0,0,7);g.fill(); // a soft spot under it
  g.translate(0,-20);g.beginPath();g.moveTo(-8,8);g.lineTo(0,19);g.lineTo(8,8);g.arc(0,0,13,Math.PI*.29,Math.PI*.71,true);g.closePath();
  g.fillStyle='#ead6a4';g.strokeStyle='#24160c';g.lineWidth=2.4;g.fill();g.stroke();g.rotate(-a);
  g.strokeStyle='#6a4a22';g.lineWidth=2;for(const r of[8.5,4.5]){g.beginPath();g.arc(0,0,r,0,7);g.stroke()}g.fillStyle='#24160c';g.beginPath();g.arc(0,0,1.8,0,7);g.fill();g.restore()}

// The goal right after a refining task stops for want of an input (STOPG, cleared when a task starts): the missing
// input, through the resolver ("Chop Twiglogs for Twig Planks"). It also shows as the away summary's Next.
let STOPG=null;
// A run of a middle step (bars for cogs) that ends with its output ready for the next step gives no stop goal: the
// chain moves on (phase 4 follow-up).
function stopGoal(){if(task||!STOPG)return null;const out=Object.keys(STOPG.out)[0];
  if(Object.values(RECIPES).some(l=>l.some(r=>r.in[out]&&!recHidden(r)&&lv(r.skill)>=r.lvl&&hasInputs(r)))){STOPG=null;return null}for(const[k,q]of Object.entries(STOPG.in))if(!has(k,q)){const g=nextNeed(k,q);if(g)return forWhat(g,Object.keys(STOPG.out)[0])}STOPG=null;return null}

// After a faint (an idle fight or a lost battle board), for 3 minutes or until it is done, the goal is one recovery
// step, picked once in this order: food (fewer than 3), a fighting gear piece you can make, Guard style, an easier
// foe you have beaten; else more food. None of them sends you straight back into the fight you lost.
const FAINT_MS=180000;
const foodCount=()=>Object.keys(S.bag).reduce((a,k)=>a+(ITEMS[k]&&ITEMS[k].heal?S.bag[k]:0),0);
function bestCook(){const st=STATION_OF.cooking;let b=null;for(const r of RECIPES[st]){const o=Object.keys(r.out)[0];if(!ITEMS[o].heal||lv('cooking')<r.lvl||recHidden(r))continue;if(!b||ITEMS[o].heal>ITEMS[Object.keys(b.out)[0]].heal)b=r}return b}
function faintRecover(fk){if(!fk||!FOES[fk])return;const f={foe:fk,at:Date.now()},food=foodCount(),ck=bestCook();
  if(food<3&&ck){Object.assign(f,{kind:'food',item:Object.keys(ck.out)[0],to:3})}
  else{const gear=Object.keys(ITEMS).filter(id=>{const I=ITEMS[id];if(!I.gear||!GEAR_FIGHT.has(I.gear.slot)||has(id))return false;const e=equipped(I.gear.slot);if(e&&ITEMS[e].gear.rank>=I.gear.rank)return false;
      const rf=recipeFor(id);if(!rf||recHidden(rf.r)||lv(rf.r.skill)<rf.r.lvl)return false;const g=nextNeed(id,1);return g&&!(g.go&&g.go.sheet==='hunt')}).sort((a,b)=>recipeFor(a).r.lvl-recipeFor(b).r.lvl)[0];
    if(gear)Object.assign(f,{kind:'gear',item:gear});
    else if(S.style!=='guard')f.kind='guard';
    else{const ez=knownFoes().filter(k=>k!==fk&&S.beaten[k]&&FOES[k].lvl<FOES[fk].lvl&&!FOES[k].boss).sort((a,b)=>FOES[b].lvl-FOES[a].lvl)[0];
      if(ez)Object.assign(f,{kind:'easy',easy:ez});else if(ck)Object.assign(f,{kind:'food',item:Object.keys(ck.out)[0],to:food+3});else return}}
  S.faint=f;dirtyUI=true}
function faintGoal(){const f=S.faint;if(!f)return null;if(Date.now()-f.at>FAINT_MS||Date.now()<f.at){delete S.faint;return null}let g=null;
  if(f.kind==='food'){const n=foodCount();if(n<f.to){const I=ITEMS[f.item];g=nextNeed(f.item,(S.bag[f.item]||0)+f.to-n);
      const ck=recipeFor(f.item);if(g&&ck&&g.rec===ck.r.id)g.t=`Cook ${f.to} ${gPl(I.n,2)} before you head back · ${n}/${f.to}`;else g=forWhat(g,f.item)}}
  else if(f.kind==='gear'){g=nextNeed(f.item,1);if(g&&g.go&&g.go.sheet==='hunt')g=null}
  else if(f.kind==='guard'){if(S.style!=='guard')g={t:'Try 🛡️ Guard style: it blocks more',go:{sheet:'hunt'},ui:'[data-style=guard]'}}
  else if(f.kind==='easy'&&FOES[f.easy])g={t:`Warm up on ${FOES[f.easy].n}s first`,go:{sheet:'hunt'},foe:f.easy};
  if(!g)delete S.faint;return g}

/* =================== THE PAYOFF (phase 4) =================== */
// The reveal moment: when Hunt first shows for a guided player (after the pantry step, co1, in this session), the
// village plays it once: the view swings to the Moss Garden, a squelch, the banner, and Clonk frames the Mudslug as a
// garden pest (a voice tip). Calm: no swing, just the banner (and the sound). It waits for the village to be in view,
// like the door's moment. S.guide.rv: 1 waiting, 2 played. Old saves and Guide off never get it (guideSync stops first,
// and a save loaded with Hunt already shown sets gi.hunt without it). Until the first Mudslug is beaten, one nibbles
// in the garden (hub.js, gardenSlug), and a Mudslug goal's pin points at it.
const REVEAL_LINE="Hmm-hmm… a Mudslug, munching the moss in the garden. Slow and soft. Get ready, and we'll shoo it!";
const GSLUG=[.5,5.9]; // where the garden Mudslug nibbles (village tiles, by the Moss Garden)
const gardenSlug=()=>!!(S.guide&&S.guide.rv===2&&!guideOff()&&!S.beaten.mudslug);
function revealPump(){const gd=S.guide;if(OFF||!gd||gd.rv!==1||guideOff())return;
  if(pageCovers()||B||D||!$('#modal').hidden||lvNow||$('#lvup')||$('#banner').classList.contains('on'))return;
  if(BUILDS.some(b=>b.tier(S)>((S.built||{})[b.id]||0)))return; // a repair moment due first (checkBuilds), so its banner never covers this one
  gd.rv=2;
  if(!calmFx()){const[x,y]=VP(GSLUG[0],GSLUG[1]);V.pan={x0:V.x,y0:V.y,x1:x,y1:y+5,t0:time};vClamp()} // the garden sits between the banner and the voice note
  banner('Something is nibbling the Moss Garden!','A Mudslug: slow, soft and very hungry.');sfx('squelch');if(S.grubs.includes('clonk'))tip('v_reveal');dirtyUI=true;save()}
