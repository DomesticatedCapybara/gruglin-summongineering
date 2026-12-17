// Gruglin Summongineering: Content tables: skills, items, nodes, stations, recipes, foes, Gruglins, jobs, regions.
// Classic script; all js/ files share one top-level scope (notes/code.md).
'use strict';
/* =================== DATA =================== */
const SKILLS={
  summon:{n:'Summongineering',i:'🔮',g:'Core'},
  attack:{n:'Attack',i:'⚔️',g:'Combat'},strength:{n:'Strength',i:'💪',g:'Combat'},defense:{n:'Defense',i:'🛡️',g:'Combat'},vitality:{n:'Vitality',i:'❤️',g:'Combat'},
  woodcut:{n:'Woodcutting',i:'🪓',g:'Gathering'},mining:{n:'Mining',i:'⛏️',g:'Gathering'},fishing:{n:'Fishing',i:'🎣',g:'Gathering'},forage:{n:'Foraging',i:'🌿',g:'Gathering'},
  smelt:{n:'Smelting',i:'🔥',g:'Refining'},carpentry:{n:'Carpentry',i:'🪚',g:'Refining'},cooking:{n:'Cooking',i:'🍲',g:'Refining'},tinker:{n:'Tinkering',i:'🔧',g:'Refining'},
};
const ITEMS={
  twiglog:{n:'Twiglog',i:'🪵',c:'#9a7448'},mosslog:{n:'Mossy Oak Log',i:'🪵',c:'#4f7a3a'},glowlog:{n:'Glowcap Log',i:'🪵',c:'#2f8a8a'},
  copper:{n:'Copper Ore',i:'🪨',c:'#b8683a'},iron:{n:'Iron Ore',i:'🪨',c:'#6e7a8a'},glimmer:{n:'Glimmerstone',i:'💎',c:'#6b4fc0'},
  mudfish:{n:'Raw Mudfish',i:'🐟',c:'#7b6a4f'},pondeel:{n:'Raw Pond Eel',i:'🐍',c:'#3b6d68'},
  grubroot:{n:'Grubroot',i:'🥕',c:'#a8643a'},spinefern:{n:'Spinefern',i:'🌿',c:'#3d7f47'},sporecap:{n:'Sporecap',i:'🍄',c:'#9a4569'},
  goo:{n:'Slug Goo',i:'💧',c:'#6a5a35'},thorn:{n:'Thornback Spine',i:'🌵',c:'#556b2f'},chitin:{n:'Grubcrab Chitin',i:'🦀',c:'#a8452f'},ember:{n:'Summoning Ember',i:'✨',c:'#7a3fb0'},
  copperbar:{n:'Copper Bar',i:'🧱',c:'#c27a40'},ironbar:{n:'Iron Bar',i:'🧱',c:'#7d8796'},
  twigplank:{n:'Twig Plank',i:'🪚',c:'#b08a58'},mossplank:{n:'Mossy Plank',i:'🪚',c:'#5f8a46'},glowplank:{n:'Glowcap Plank',i:'🪚',c:'#3a9a95'},
  roastfish:{n:'Roast Mudfish',i:'🍢',c:'#a3683a',heal:6},grubhash:{n:'Grubroot Hash',i:'🥘',c:'#b8743a',heal:10},grilledeel:{n:'Grilled Eel',i:'🍖',c:'#8a4a2a',heal:14},rootstew:{n:'Root Stew',i:'🍲',c:'#9a5a2a',heal:22},
  grubcharm:{n:'Grubcharm',i:'🧿',c:'#5a3f8c'},thornsigil:{n:'Thornsigil',i:'🔱',c:'#4a3f8c'},embercore:{n:'Ember Core',i:'🔥',c:'#8c3f7a'},cogs:{n:'Copper Cogs',i:'⚙️',c:'#8a6a3a'},
  scrap:{n:'Scrap',i:'🔩',c:'#6a6a72'},shiny:{n:'Shinies',i:'🪙',c:'#b08a2a'},
  elderlog:{n:'Elderroot Log',i:'🪵',c:'#5a3a5a'},elderplank:{n:'Elderroot Plank',i:'🪚',c:'#6a4a6a'},
  moonstone:{n:'Moonstone',i:'🌙',c:'#4a5a8a'},moonbar:{n:'Moonsilver Bar',i:'🧱',c:'#7a8ab8'},
  gloomtrout:{n:'Raw Gloomtrout',i:'🐟',c:'#3a4a5a'},smokedtrout:{n:'Smoked Gloomtrout',i:'🍣',c:'#8a5a3a',heal:30},
  wispbloom:{n:'Wispbloom',i:'🌸',c:'#5a8aa8'},wispcharm:{n:'Wispcharm',i:'🪬',c:'#3f6a8c'},
  pelt:{n:'Bramble Pelt',i:'🐺',c:'#5a6a4a'},heartwood:{n:'Rotted Heartwood',i:'🪵',c:'#4a3a2a'},gnarlheart:{n:"Gnarl's Heart",i:'💚',c:'#2f6a3f'},
  chatchet:{n:'Copper Hatchet',i:'🪓',c:'#b8683a',gear:{slot:'axe',woodcut:.15,rank:1}},
  ihatchet:{n:'Iron Hatchet',i:'🪓',c:'#6e7a8a',gear:{slot:'axe',woodcut:.3,rank:2}},
  cpick:{n:'Copper Pick',i:'⛏️',c:'#b8683a',gear:{slot:'pick',mining:.15,rank:1}},
  ipick:{n:'Iron Pick',i:'⛏️',c:'#6e7a8a',gear:{slot:'pick',mining:.3,rank:2}},
  shiv:{n:'Copper Shiv',i:'🗡️',c:'#b8683a',gear:{slot:'weapon',atk:2,rank:1}},
  cleaver:{n:'Iron Cleaver',i:'🔪',c:'#6e7a8a',gear:{slot:'weapon',atk:5,rank:2}},
  buckler:{n:'Plank Buckler',i:'🛡️',c:'#9a7448',gear:{slot:'shield',def:3,rank:1}},
  chitvest:{n:'Chitin Vest',i:'🦺',c:'#a8452f',gear:{slot:'body',def:6,hp:10,rank:1}},
  crod:{n:'Copper Rod',i:'🎣',c:'#b8683a',gear:{slot:'rod',fishing:.15,rank:1}},
  irod:{n:'Iron Rod',i:'🎣',c:'#6e7a8a',gear:{slot:'rod',fishing:.3,rank:2}},
  moonrod:{n:'Moonsilver Rod',i:'🎣',c:'#7a8ab8',gear:{slot:'rod',fishing:.45,rank:3}},
  twiggloves:{n:'Twig-weave Gloves',i:'🧤',c:'#9a7448',gear:{slot:'gloves',forage:.15,rank:1}},
  chitgloves:{n:'Chitin Gloves',i:'🧤',c:'#a8452f',gear:{slot:'gloves',forage:.3,rank:2}},
  wispgloves:{n:'Wispweave Gloves',i:'🧤',c:'#5a8aa8',gear:{slot:'gloves',forage:.45,rank:3}},
  moonhatchet:{n:'Moonsilver Hatchet',i:'🪓',c:'#7a8ab8',gear:{slot:'axe',woodcut:.45,rank:3}},
  moonpick:{n:'Moonsilver Pick',i:'⛏️',c:'#7a8ab8',gear:{slot:'pick',mining:.45,rank:3}},
  gnarlstaff:{n:'Heartwood Maul',i:'🔨',c:'#4a3a2a',gear:{slot:'weapon',atk:9,rank:3}},
  heartshield:{n:'Heartwood Shield',i:'🛡️',c:'#4a3a2a',gear:{slot:'shield',def:7,rank:2}},
  bramblecloak:{n:'Bramble Cloak',i:'🧥',c:'#5a6a4a',gear:{slot:'body',def:10,hp:20,rank:2}},
  // the delve material and its gear tier (PLAN_delves.md D4): found only in the Deep Burrows, hidden until the door opens.
  // Each Burrowglass piece you own also adds steps of light to the delve lantern (dLampMax in js/delve.js).
  burrowglass:{n:'Burrowglass',i:'💠',c:'#3f8a8a'},
  glassfang:{n:'Burrowglass Fang',i:'🗡️',c:'#3f8a8a',gear:{slot:'weapon',atk:7,rank:3},glow:1},
  glassward:{n:'Burrowglass Ward',i:'🛡️',c:'#3f8a8a',gear:{slot:'shield',def:5,rank:2},glow:1},
  glassmail:{n:'Burrowglass Mail',i:'🦺',c:'#3f8a8a',gear:{slot:'body',def:8,hp:15,rank:2},glow:1},
};
const SLOTS={weapon:'Weapon',shield:'Shield',body:'Body',axe:'Hatchet',pick:'Pickaxe',rod:'Rod',gloves:'Gloves'};
const NODES={
  twigtree:{n:'Twiggle Tree',skill:'woodcut',lvl:1,t:3,xp:8,item:'twiglog'},
  mossoak:{n:'Mossy Oak',skill:'woodcut',lvl:8,t:4,xp:18,item:'mosslog'},
  glowcap:{n:'Glowcap Tree',skill:'woodcut',lvl:18,t:5,xp:34,item:'glowlog'},
  copperrock:{n:'Copper Rock',skill:'mining',lvl:1,t:3.2,xp:9,item:'copper'},
  ironrock:{n:'Iron Rock',skill:'mining',lvl:10,t:4.2,xp:20,item:'iron'},
  glimrock:{n:'Glimmer Rock',skill:'mining',lvl:20,t:5.5,xp:38,item:'glimmer'},
  mudspot:{n:'Murky Ripples',skill:'fishing',lvl:1,t:3.5,xp:9,item:'mudfish'},
  eelspot:{n:'Eel Swirl',skill:'fishing',lvl:10,t:4.5,xp:21,item:'pondeel'},
  rootpatch:{n:'Grubroot Patch',skill:'forage',lvl:1,t:2.6,xp:7,item:'grubroot'},
  fernpatch:{n:'Spinefern Clump',skill:'forage',lvl:8,t:3.4,xp:16,item:'spinefern'},
  sporepatch:{n:'Sporecap Ring',skill:'forage',lvl:15,t:4,xp:27,item:'sporecap'},
  junkpile:{n:'Junk Pile',skill:'forage',lvl:3,t:3,xp:10,item:'scrap',shiny:.12},
  elderroot:{n:'Elderroot',skill:'woodcut',lvl:25,t:6,xp:55,item:'elderlog'},
  moonrock:{n:'Moonstone Boulder',skill:'mining',lvl:25,t:6.5,xp:58,item:'moonstone'},
  troutspot:{n:'Gloomtrout Run',skill:'fishing',lvl:20,t:5,xp:40,item:'gloomtrout'},
  wisppatch:{n:'Wispbloom Patch',skill:'forage',lvl:22,t:5,xp:46,item:'wispbloom'},
};
// dq: a station's text before the guide's combat reveal (D3), read through stationD() in js/guide.js.
const STATIONS={
  smelter:{n:'Grub Smelter',d:'Melt ore down into bars.'},
  sawbench:{n:'Sawbench',d:'Saw logs into planks.'},
  cookpot:{n:'Cookpot',d:'Cook food. Food heals you automatically in fights.',dq:'Cook food. A full belly keeps you on your feet.'},
  tinker:{n:'Tinker Bench',d:'Build tools and gear. Your best gear is equipped automatically.'},
  circle:{n:'Summoning Circle',d:'Bind charms and call back the spirits of Gruglins who once lived here.'},
};
const RECIPES={
  smelter:[
    {id:'copperbar',skill:'smelt',lvl:1,t:3,xp:10,in:{copper:2},out:{copperbar:1}},
    {id:'ironbar',skill:'smelt',lvl:10,t:4,xp:22,in:{iron:2,twiglog:1},out:{ironbar:1}},
    {id:'moonbar',skill:'smelt',lvl:25,t:5,xp:40,in:{moonstone:2,ironbar:1},out:{moonbar:1}},
  ],
  sawbench:[
    {id:'twigplank',skill:'carpentry',lvl:1,t:2.8,xp:7,in:{twiglog:2},out:{twigplank:1}},
    {id:'mossplank',skill:'carpentry',lvl:8,t:3.5,xp:16,in:{mosslog:2},out:{mossplank:1}},
    {id:'glowplank',skill:'carpentry',lvl:18,t:4.5,xp:30,in:{glowlog:2},out:{glowplank:1}},
    {id:'elderplank',skill:'carpentry',lvl:25,t:5,xp:42,in:{elderlog:2},out:{elderplank:1}},
  ],
  cookpot:[
    {id:'roastfish',skill:'cooking',lvl:1,t:2.5,xp:8,in:{mudfish:1},out:{roastfish:1}},
    {id:'grubhash',skill:'cooking',lvl:5,t:3,xp:12,in:{grubroot:2,mudfish:1},out:{grubhash:1}},
    {id:'grilledeel',skill:'cooking',lvl:10,t:3.2,xp:18,in:{pondeel:1},out:{grilledeel:1}},
    {id:'rootstew',skill:'cooking',lvl:12,t:4,xp:26,in:{grubroot:1,mudfish:1,sporecap:1},out:{rootstew:1}},
    {id:'smokedtrout',skill:'cooking',lvl:20,t:3.6,xp:30,in:{gloomtrout:1},out:{smokedtrout:1}},
  ],
  tinker:[
    {id:'cogs',skill:'tinker',lvl:1,t:2.5,xp:8,in:{copperbar:1},out:{cogs:2}},
    {id:'twiggloves',skill:'tinker',lvl:2,t:5,xp:22,in:{twigplank:2,goo:2},out:{twiggloves:1}},
    {id:'crod',skill:'tinker',lvl:3,t:5,xp:25,in:{copperbar:2,twigplank:1},out:{crod:1}},
    {id:'chatchet',skill:'tinker',lvl:2,t:5,xp:25,in:{copperbar:2,twigplank:2},out:{chatchet:1}},
    {id:'cpick',skill:'tinker',lvl:3,t:5,xp:25,in:{copperbar:2,twigplank:2},out:{cpick:1}},
    {id:'shiv',skill:'tinker',lvl:4,t:5,xp:30,in:{copperbar:3},out:{shiv:1}},
    {id:'buckler',skill:'tinker',lvl:6,t:5,xp:34,in:{twigplank:4,copperbar:1},out:{buckler:1}},
    {id:'ihatchet',skill:'tinker',lvl:12,t:6,xp:60,in:{ironbar:3,mossplank:2},out:{ihatchet:1}},
    {id:'ipick',skill:'tinker',lvl:12,t:6,xp:60,in:{ironbar:3,mossplank:2},out:{ipick:1}},
    {id:'irod',skill:'tinker',lvl:12,t:6,xp:60,in:{ironbar:3,mossplank:1},out:{irod:1}},
    {id:'chitgloves',skill:'tinker',lvl:13,t:6,xp:64,in:{chitin:4,mossplank:2},out:{chitgloves:1}},
    {id:'cleaver',skill:'tinker',lvl:14,t:6,xp:70,in:{ironbar:4,thorn:2},out:{cleaver:1}},
    {id:'chitvest',skill:'tinker',lvl:16,t:6,xp:80,in:{chitin:6,mossplank:2},out:{chitvest:1}},
    {id:'heartshield',skill:'tinker',lvl:22,t:6,xp:90,in:{heartwood:6,ironbar:2},out:{heartshield:1}},
    {id:'bramblecloak',skill:'tinker',lvl:24,t:6,xp:100,in:{pelt:6,chitin:4},out:{bramblecloak:1}},
    {id:'moonhatchet',skill:'tinker',lvl:26,t:7,xp:120,in:{moonbar:3,elderplank:2},out:{moonhatchet:1}},
    {id:'moonpick',skill:'tinker',lvl:26,t:7,xp:120,in:{moonbar:3,elderplank:2},out:{moonpick:1}},
    {id:'moonrod',skill:'tinker',lvl:26,t:7,xp:120,in:{moonbar:3,elderplank:1},out:{moonrod:1}},
    {id:'wispgloves',skill:'tinker',lvl:26,t:7,xp:120,in:{wispbloom:4,pelt:2},out:{wispgloves:1}},
    {id:'gnarlstaff',skill:'tinker',lvl:28,t:7,xp:140,in:{heartwood:8,moonbar:2},out:{gnarlstaff:1}},
    {id:'glassward',skill:'tinker',lvl:10,t:6,xp:70,in:{burrowglass:6,mossplank:2},out:{glassward:1}},
    {id:'glassfang',skill:'tinker',lvl:14,t:6,xp:90,in:{burrowglass:8,ironbar:3},out:{glassfang:1}},
    {id:'glassmail',skill:'tinker',lvl:16,t:6,xp:100,in:{burrowglass:10,chitin:4},out:{glassmail:1}},
  ],
  circle:[
    {id:'grubcharm',skill:'summon',lvl:1,t:3,xp:12,in:{grubroot:2,twigplank:1},out:{grubcharm:1}},
    {id:'thornsigil',skill:'summon',lvl:8,t:4,xp:24,in:{spinefern:2,thorn:1},out:{thornsigil:1}},
    {id:'embercore',skill:'summon',lvl:16,t:6,xp:60,in:{ember:1,glimmer:2},out:{embercore:1}},
    {id:'wispcharm',skill:'summon',lvl:22,t:5,xp:50,in:{wispbloom:2,pelt:1},out:{wispcharm:1}},
  ],
};
// show (PLAN_guide.md D4): when a guided player first sees the foe: 'reveal' (the combat reveal), 'gloop' (once
// Gloop is called) or a foe key (once that foe is beaten). guideOff() shows every foe (js/guide.js foeShown).
// board: a Hunt battle board's numbers where they differ from the idle fight (not in delves, which have their own).
// The Thornback's are tuned with tests/sim.html ?only=hunt (PLAN_guide.md phase 4, notes/board.md "First Thornback").
const FOES={
  mudslug:{n:'Mudslug',show:'reveal',lvl:1,hp:8,atk:2,def:0,spd:3,xp:12,drop:['goo',1,1],ember:.06,shiny:[.15,1,1]},
  thornback:{n:'Thornback',show:'gloop',lvl:6,hp:28,atk:4,def:4,spd:2.6,xp:30,drop:['thorn',1,2],ember:.09,shiny:[.25,1,2],spines:1,board:{hp:50,atk:8}},
  grubcrab:{n:'Grubcrab',show:'thornback',lvl:12,hp:60,atk:8,def:10,spd:2.4,xp:65,drop:['chitin',1,2],ember:.14,shiny:[.35,1,3],board:{hp:75,atk:11}},
  bramblewolf:{n:'Bramblewolf',lvl:18,hp:85,atk:11,def:16,spd:1.9,xp:120,drop:['pelt',1,1],ember:.12,shiny:[.45,2,4]},
  rotstump:{n:'Rotstump',lvl:22,hp:140,atk:13,def:24,spd:3,xp:170,drop:['heartwood',1,2],ember:.15,shiny:[.5,2,5]},
  oldgnarl:{n:'Old Gnarl',lvl:30,hp:800,atk:18,def:30,spd:2.8,xp:950,drop:['gnarlheart',1,1],ember:1,shiny:[1,15,30],boss:1,resp:120},
};
const GRUBS={
  chopsy:{sk:'woodcut',lore:'Felled the grove for forty winters and still argues with every tree.',n:'Chopsy',title:'the Timbergrub',lvl:1,cost:{twiglog:10,grubcharm:2},xp:60,
    look:{skin:'#97d35e',body:'#7a5230',hat:'lumber',acc:'axe'},
    passive:'Woodcutting is 20% faster.',act:{n:'Timber!',cd:60,d:'Instantly fells 5 logs from the best tree you can cut.'}},
  clonk:{sk:'mining',lore:'Dug half the tunnels under Hollowburrow. Hums while digging, even as a spirit.',n:'Clonk',title:'the Rockgrub',lvl:4,cost:{copper:10,twigplank:4,grubcharm:4},xp:120,
    look:{skin:'#8fa86a',body:'#5d6470',hat:'helmet',acc:'pick'},
    passive:'15% chance to mine double ore.',act:{n:'Rock Toss',cd:45,d:'In a fight: hurls a rock for 12 + your max hit. Otherwise: digs up 4 of your best ore.',dq:'Digs up 4 of your best ore.'}},
  gloop:{sk:'fishing',lore:'Lived more in the pond than out of it. Swears the mudfish remember him.',n:'Gloop',title:'the Pondgrub',lvl:7,cost:{mudfish:8,goo:6,grubcharm:6},xp:200,
    look:{skin:'#5fbfa8',body:'#2f6f88',hat:'snorkel',acc:'none'},
    passive:'Fishing is 15% faster, and Gloop catches a Mudfish on its own every 45 seconds.',act:{n:'Bubble Shield',cd:60,d:'Blocks the next 25 damage for 30 seconds.'}},
  mendle:{sk:'forage',lore:'The warren\'s healer, who tended the moss gardens and every scraped knee.',n:'Mendle',title:'the Mossgrub',lvl:10,cost:{spinefern:10,roastfish:4,thornsigil:3},xp:320,
    look:{skin:'#74b552',body:'#3f6b34',hat:'sprout',acc:'none'},
    passive:'Restores 1 HP every 3 seconds, even in battle.',act:{n:'Mossy Mend',cd:40,d:'Heals half of your max HP.'}},
  pip:{sk:'combat',lore:'Could hit a Mudslug between the eyestalks from forty paces with a bent spoon.',n:'Pip',title:'the Chuckergrub',lvl:12,cost:{scrap:20,shiny:15,thornsigil:4},xp:400,
    look:{skin:'#88c25a',body:'#6a5a8a',hat:'cap',acc:'none'},
    passive:'Throws junk at your foe for 2–5 every 3 seconds.',act:{n:'Junk Barrage',cd:35,d:'Five quick throws for 3–6 each. Needs a fight.'}},
  brakka:{sk:'combat',lore:'Kept the Mudslugs out of the burrows and loved a good shove.',n:'Brakka',title:'the Brawlgrub',lvl:14,cost:{copperbar:6,thornsigil:6,chitin:4},xp:480,
    look:{skin:'#6f9e3e',body:'#8a2f2a',hat:'bandana',acc:'none',big:1},
    passive:'+3 max hit, and Brakka punches your foe for 1–4 every 2.5 seconds.',act:{n:'Belly Slam',cd:30,d:'A guaranteed hit for 3× your max hit. Needs a fight.'}},
  sparkwick:{sk:'refine',lore:'Built the warren\'s forge from scrap and was never seen without soot on the nose.',n:'Sparkwick',title:'the Forgegrub',lvl:18,cost:{ironbar:6,mossplank:6,cogs:10,embercore:2},xp:700,
    look:{skin:'#a3cf5c',body:'#b0642a',hat:'goggles',acc:'spark'},
    passive:'Refining is 20% faster, with a 10% chance to keep your materials.',act:{n:'Overclock',cd:90,d:'Triples refining speed for 20 seconds.'}},
  fernwhisk:{sk:'gather',lore:'Hollowburrow\'s scout. She went to map the Deepwood and never came back.',n:'Fernwhisk',title:'the Wildgrub',lvl:24,cost:{gnarlheart:1,wispcharm:4,elderplank:6},xp:1100,
    look:{skin:'#8ccf6a',body:'#3a6a4a',hat:'hood',acc:'none'},
    passive:'Gathering skills work 10% faster and give 10% more xp.',act:{n:'Wildcall',cd:120,d:'Doubles gathering speed for 20 seconds.'}},
};
const GRUB_ORDER=Object.keys(GRUBS).sort((a,b)=>GRUBS[a].lvl-GRUBS[b].lvl);
// EMP_Q: the same, before the guide's combat reveal (PLAN_guide.md D3)
const EMP_Q={clonk:'Rock Toss digs 7 ore.'};
const EMP={chopsy:'Timber! fells 8 logs.',clonk:'Rock Toss hits twice as hard, or digs 7 ore.',gloop:'Bubble Shield blocks 45.',mendle:'Mossy Mend heals 75%.',pip:'Junk Barrage throws 8 times.',brakka:'Belly Slam hits for 4×.',sparkwick:'Overclock lasts 35 seconds.',fernwhisk:'Wildcall lasts 35 seconds.'};
const JOBS={
  chopsy:{d:'Chopping in the grove',t:40,at:[9.6,9.3],run:()=>[bestNode('woodcut',0,19).item,1]},
  clonk:{d:'Mining the quarry',t:45,at:[19.5,8.4],run:()=>[bestNode('mining',0,19).item,1]},
  gloop:{d:'Fishing the pond',t:45,at:[8.5,18.6],run:()=>[bestNode('fishing',0,19).item,1]},
  mendle:{d:'Tending the meadow',t:40,at:[11.6,23.3],run:()=>[bestNode('forage',1,19).item,1]},
  pip:{d:'Scavenging junk',t:45,at:[15.5,21.3],run:()=>Math.random()<.25?['shiny',1]:['scrap',1]},
  brakka:{d:'Patrolling Gloom Hollow',t:60,at:[18.6,20.6],run:()=>Math.random()<.2?['shiny',1]:[Math.random()<.5?'goo':'thorn',1]},
  sparkwick:{d:'Smelting at the forge',t:40,at:[20.6,14.4],run:()=>{if(lv('smelt')>=10&&has('iron',2)&&has('twiglog')){take('iron',2);take('twiglog');return['ironbar',1]}if(has('copper',2)){take('copper',2);return['copperbar',1]}return null}},
  fernwhisk:{d:'Gathering wild herbs',t:60,at:[12.7,24.4],run:()=>[Math.random()<.5?'wispbloom':'sporecap',1]},
};
const RESTORE={
  mossfoot:{n:'Lumber Shed',req:['carpentry',5],cost:{twigplank:20,copperbar:4,scrap:6},xp:{carpentry:150},d:'Woodcutting and Carpentry are 10% faster.'},
  pondsnout:{n:'Smokehouse',req:['cooking',6],cost:{twigplank:15,roastfish:6,scrap:6},xp:{cooking:150},d:'Food heals 50% more, and Cooking is 10% faster.'},
  neighbors:{n:'Spirit Hearth',req:['summon',8],cost:{mossplank:10,thornsigil:4,grubroot:20,shiny:10},xp:{summon:220},d:'Spirit jobs run 25% faster, and away-time counts for up to 12 hours.'},
  tinkerwhistle:{n:'Tinker Den',req:['tinker',10],cost:{cogs:10,mossplank:8,ironbar:4,scrap:15},xp:{tinker:260},d:'Spirits build bond 50% faster, and Tinkering is 10% faster.'},
  grubbin:{n:'Watch Burrow',req:['tinker',14],cost:{ironbar:10,chitin:8,mossplank:10,shiny:25},xp:{tinker:320},d:'+3 Defense and +10 max HP.'},
};
const REGIONS={hub:{n:'Hollowburrow',sub:'Home, such as it is.',seed:90210},deep:{n:'The Deepwood',sub:'Old trees, older things.',seed:4242}};
const STYLES={stab:['🗡️','Stab','attack','+10% accuracy · trains Attack'],bash:['💪','Bash','strength','+2 max hit · trains Strength'],guard:['🛡️','Guard','defense','+3 defense · trains Defense']};
const MAXL=60;
const XPT=[0,0];for(let l=2;l<=MAXL+1;l++)XPT[l]=XPT[l-1]+Math.floor(40*Math.pow(1.15,l-2));
const lvlOf=xp=>{let l=1;while(l<MAXL&&xp>=XPT[l+1])l++;return l};
