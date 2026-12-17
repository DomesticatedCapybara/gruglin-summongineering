// Gruglin Summongineering: the guide (PLAN_guide.md): the GUIDE step table, the resolver nextNeed() and currentGoal().
// Classic script; all js/ files share one top-level scope (notes/code.md). Loads after js/ui.js and js/hub.js.
'use strict';
/* =================== GUIDE =================== */
// A goal is {t, go, node|rec|foe|spirit, ui}: go is where Go leads ({sk} a skill page, {sheet}, {burrow}, {ui} a
// button to press), node/rec/foe/spirit name the row to outline on that page, ui a button to pulse (notes/ui.md).
// Guide steps, in order. done: what finishes the step (data, so tests can grant it): got [item, n] (made or gathered
// in total), lv [skill, level], own item, seen key, beaten foe, spirit. skip(): a step that can't apply is passed over.
// Speaker and line are drafts for phase 3 (voices); nothing shows them yet.
const GUIDE=[
  {id:'w1',sk:'woodcut',who:'circle',t:'Chop 10 Twiglogs on the Twiggle Tree',done:{got:['twiglog',10]},line:'The Circle hums, low and hungry. Wood first: the Twiggle Tree by the stones.'},
  {id:'c1',sk:'carpentry',who:'circle',t:'Saw 4 Twig Planks at the Sawbench',done:{got:['twigplank',4]},line:'Logs split too easily. Planks hold. Try the Sawbench.'},
  {id:'f1',sk:'forage',who:'circle',t:'Forage 4 Grubroot in the meadow',done:{got:['grubroot',4]},line:'Grubroot grows in the meadow. The old ones bound it into charms.'},
  {id:'s1',sk:'summon',who:'circle',t:'Bind 2 Grubcharms at the Circle',done:{got:['grubcharm',2]},line:'Bind Grubroot and plank at the Circle. Two charms will carry a voice.'},
  {id:'s2',who:'circle',done:{spirit:'chopsy'},line:'Someone is listening. Call them home.'},
  {id:'s3',t:"Tap Chopsy's button to use Timber!",done:{seen:'usedActive'},skip:()=>!inParty('chopsy'),go:{ui:'#actives .act'},ui:'#actives .act'},
  {id:'i1',t:'Open Gruglins to meet your spirit',done:{seen:'openedGrubs'},go:{sheet:'gruglins'},ui:'#grubBtn'},
  {id:'i2',t:'Try 🎲 Focus on the Twiggle Tree',done:{seen:'focus'},go:{sk:'woodcut'},node:'twigtree'},
  {id:'m1',sk:'mining',who:'chopsy',t:'Mine 6 Copper Ore at the Copper Rock',done:{got:['copper',6]},line:"A twig hatchet? Shameful. Dig up some copper and we'll do this properly."},
  {id:'sm1',sk:'smelt',who:'chopsy',t:'Smelt 3 Copper Bars',done:{got:['copperbar',3]},line:"Ore's no good lumpy. Melt it down at the old smelter."},
  {id:'t1',sk:'tinker',who:'chopsy',t:'Make Copper Cogs to reach Tinkering 2',done:{lv:['tinker',2]},rec:'cogs',line:'Now the Tinker Bench. Start small: cogs. Then my hatchet.'},
  {id:'t2',t:'Make a Copper Hatchet',done:{own:'chatchet'}},
  {id:'t3',t:'Make a Copper Pick',done:{own:'cpick'}},
  {id:'s4',done:{spirit:'clonk'}},
  {id:'i3',t:'Open 🎲 Play to see the Bounty Board',done:{seen:'bounty'},go:{sheet:'play'},ui:'#playBtn'},
  {id:'fi1',sk:'fishing',who:'clonk',t:'Catch 5 Mudfish at Murky Ripples',done:{got:['mudfish',5]},line:'Hmm-hmm… all this digging makes a Gruglin hungry. Fish in the pond, still.'},
  {id:'co1',sk:'cooking',who:'clonk',t:'Cook 5 Roast Mudfish at the Cookpot',done:{got:['roastfish',5]},line:'Raw mudfish? Cook it. A full belly keeps you on your feet.'},
  {id:'co2',t:'Cook a Grubroot Hash',done:{own:'grubhash'},skip:()=>!ITEMS.grubhash},
  {id:'i4',t:'Tap a heap of rubble in the village',done:{seen:'burrow'},skip:()=>!BURROWS.some(b=>!R_(b[4]))},
  {id:'h0',t:'Make a Copper Shiv',done:{own:'shiv'}},
  {id:'h1',t:'Battle a Mudslug in ⚔️ Hunt',done:{beaten:'mudslug'}},
  {id:'h2',t:'Hunt Mudslugs for Slug Goo',done:{got:['goo',6]}},
  {id:'s5',done:{spirit:'gloop'}},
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
function recipeFor(item){for(const[st,list]of Object.entries(RECIPES))for(const r of list)if(r.out[item]&&!recHidden(r))return{st,r};return null}
// nextNeed(item, qty): the first thing you can do right now that leads to having qty of item in the bag (null if you
// have them). Walks back through recipes (inputs for one batch missing: go get them) and levels (train the skill).
function nextNeed(item,qty=1,d=0){const have=S.bag[item]||0;if(have>=qty)return null;const I=ITEMS[item],pr=gProg(have,qty);
  if(d>8)return{t:`Find ${I.n}${pr}`,go:{sheet:'map'}};
  const nodes=Object.keys(NODES).filter(k=>NODES[k].item===item&&!nodeHidden(k)).sort((a,b)=>NODES[a].lvl-NODES[b].lvl);
  if(nodes.length){const sk=NODES[nodes[0]].skill,k=nodes.find(k=>lv(sk)>=NODES[k].lvl);
    return k?{t:`${GVERB[sk]} ${gPl(I.n,qty)}${pr}`,go:{sk},node:k}:levelNeed(sk,NODES[nodes[0]].lvl,d+1)}
  const rf=recipeFor(item);if(rf){const r=rf.r,sk=r.skill;if(lv(sk)<r.lvl)return levelNeed(sk,r.lvl,d+1);
    if(hasInputs(r))return{t:`${GVERB[sk]} ${I.gear?'a ':''}${gPl(I.n,qty)}${pr}`,go:{sk},rec:r.id};
    const batches=Math.ceil((qty-have)/r.out[item]);for(const[k,q]of Object.entries(r.in))if(!has(k,q))return nextNeed(k,q*batches,d+1)}
  const foes=Object.keys(FOES).filter(k=>FOES[k].drop[0]===item&&placeList().includes(foePlace(k))).sort((a,b)=>FOES[a].lvl-FOES[b].lvl);
  if(foes.length)return{t:`Hunt ${FOES[foes[0]].n}s for ${gPl(I.n,qty)}${pr}`,go:{sheet:'hunt'},foe:foes[0]};
  if(item==='ember'){const f=Object.keys(FOES).filter(k=>FOES[k].ember&&!FOES[k].boss&&placeList().includes(foePlace(k))).sort((a,b)=>FOES[b].ember-FOES[a].ember)[0];
    if(f)return{t:`Hunt ${FOES[f].n}s for ${gPl(I.n,qty)}${pr}`,go:{sheet:'hunt'},foe:f}}
  if(item==='shiny')return{t:`Earn Shinies on the Bounty Board${pr}`,go:{sheet:'play'},ui:'#playBtn'};
  return{t:`Find ${I.n}${pr}`,go:{sheet:'map'}}}
// levelNeed(skill, level): train toward it on the best thing you can do now (or fetch what that needs).
function levelNeed(sk,L,d=0){if(lv(sk)>=L)return null;const t=`Train ${SKILLS[sk].n} to ${L} · Lv ${lv(sk)}`;
  if(GATHER.has(sk)){const k=Object.keys(NODES).filter(k=>NODES[k].skill===sk&&!nodeHidden(k)&&lv(sk)>=NODES[k].lvl).sort((a,b)=>NODES[b].xp-NODES[a].xp)[0];
    return k?{t,go:{sk},node:k}:{t,go:{sk}}}
  const st=STATION_OF[sk];if(st){const rs=RECIPES[st].filter(r=>!recHidden(r)&&lv(sk)>=r.lvl);const ok=rs.filter(hasInputs).sort((a,b)=>b.xp-a.xp)[0];
    if(ok)return{t,go:{sk},rec:ok.id};const r=rs.sort((a,b)=>a.lvl-b.lvl)[0];
    if(r&&d<8)for(const[k,q]of Object.entries(r.in))if(!has(k,q))return forWhat(nextNeed(k,q,d+1),Object.keys(r.out)[0]);return{t,go:{sk}}}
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
    if(hasInputs(r))return{t:st.t+` · Lv ${lv(d.lv[0])}`,go:{sk:d.lv[0]},rec:r.id};for(const[k,q]of Object.entries(r.in))if(!has(k,q))return forWhat(nextNeed(k,q),st.rec)}}return L}
  if(d.beaten)return{t:st.t,go:{sheet:'hunt'},foe:d.beaten};
  if(st.id==='i4'){const b=BURROWS.find(b=>!R_(b[4]));return{t:st.t,go:{burrow:b[4]}}}
  return{t:st.t,go:st.go,node:st.node,ui:st.ui}}

// The goal bar: a short aside first (Focus while working, Shinies to spend), then the guide step, then the chain
// that runs after the guide (and for saves from before it, PLAN_guide.md choice F1). Every goal has a Go.
function currentGoal(){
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
