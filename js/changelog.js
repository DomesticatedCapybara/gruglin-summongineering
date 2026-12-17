// Gruglin Summongineering: the in-game changelog (Settings -> What's new). Newest first.
// Classic script; all js/ files share one top-level scope (notes/code.md).
// Player-facing lines only, and no spoilers: never name a foe, area or mechanic a new player hasn't unlocked.
// A line can be {t, delve:1}: it shows only once the delve door is open; an entry's td is its title then (v1.11+).
// While the guide runs (PLAN_guide.md), a line that names something not yet shown (guideHides: a skill, a foe, fights)
// is left out, and an entry with no line left is skipped, so new players never read ahead.
'use strict';
const CHANGELOG=[
  {v:'1.27',d:'2026-12-17',t:'Steady work',n:[
    'Goals that need several steps (ore into bars into parts) now let you finish a proper run of each step before moving on, instead of switching after every batch.',
    'Grubcrabs on battle boards are tougher now, a real step up: bring your best gear, food and spirits. Losing still costs nothing.',
  ]},
  {v:'1.26',d:'2026-12-17',t:'Hearty helpings',n:[
    'A new cozy dish: Grubroot Hash, cooked from Grubroot and Mudfish. It heals more than Roast Mudfish.',
    'When a goal sends you out gathering to train a skill, it lets you gather enough for a proper run instead of switching after every catch.',
    'Food in your Bag now helps on battle boards too: when your HP runs low you eat your best dish, one a move.',
    'The first big fight asks a little more of you, so your gear, food and spirits really count. Losing still costs nothing.',
    'Before a big fight, your goal can swap the right spirit into your party with one tap.',
  ]},
  {v:'1.25',d:'2026-12-17',t:'Voices and pointers',n:[
    'The Circle, and then the spirits you call, talk you through each new skill. Turning tips off quiets them.',
    'A pin in the village points at your goal. Tap it to go there.',
    'Resting? Tap "What now?" at the top, and off you go toward your goal.',
    'When a task runs out of materials, your goal says what to fetch, and the While-you-were-away note ends with what to do next.',
    'After a rough day, your goal suggests a gentler step first.',
  ]},
  {v:'1.24',d:'2026-12-16',t:'One step at a time',n:[
    'New players start small: the skill tray holds only the skills you have met so far, and each new one pops in with a NEW tag.',
    'The Map, the Bounty Board and this list only talk about what you have already found.',
    'Settings has a new Guide switch. Turn it off to see every skill at once.',
    'Saves that began before this version see everything, just as before.',
  ]},
  {v:'1.23',d:'2026-12-16',t:'Clearer goals',n:[
    'Go always takes you somewhere useful. When a goal needs something you don\'t have yet, it points at the first thing you can do right now, with its row outlined.',
    'New players get a gentler start: one skill leads to the next, each step building on the last.',
    'Goals are shorter, with your progress at the end (6/10).',
    'Grubcharms are now bound from 2 Grubroot and a Twig Plank.',
  ]},
  {v:'1.22',d:'2026-12-16',t:'Smooth moves',n:[
    'Pages slide up from the bottom bar over a soft dim of the village and slide back down when you close them. Switching tabs slides sideways, in the order of the bar.',
    'Starting a board flashes its button and opens the board through a round iris; the tiles drop in column by column.',
    'The result card stamps in, and leaving a board irises back out to the page you came from.',
    {t:'The door in the hillside swings open into lantern-dark, and climbing out fades back to the village at dusk.',delve:1},
    'Calm board effects use short fades instead.',
  ]},
  {v:'1.21',d:'2026-12-16',t:'Lights in the windows',n:[
    'Lit windows and doors throw a warm pool of light onto the ground in front of them.',
    'The Summoning Circle washes the ground with a soft violet glow, and the lantern lights its own spot.',
    'Everything in the village sits on a soft shadow instead of a hard dark oval, and fireflies drift where the light is.',
    'Dusk settles over Hollowburrow with a gentle dark edge, and lifts a little more with every building you rebuild. Names and buttons stay bright.',
    'Skill pages share the same dusk light and soft shadows.',
  ]},
  {v:'1.20',d:'2026-12-16',t:'Tiles you could pick up',n:[
    'Board tiles are drawn as materials now: wood with grain rings, faceted stone, shiny water, veined moss, a cog with a hub and a spark with a hot core, each with light from the top left and a shadow below.',
    'The board sits in a wooden tray, with a socket for every tile. The shapes are the same as before.',
    'Gear on a tile shows its own drawn icon on a wooden token.',
    'Tags and buttons use drawn icons too: the padlock, Goal flag, Focus spark, Stop square, Auto loop and Tough sign.',
    'Spirit abilities, buffs, the task bar and the little notes that pop up at the bottom show drawn icons.',
  ]},
  {v:'1.19',d:'2026-12-16',t:'Drawn icons and wooden panels',n:[
    'Every item, skill and button in the bottom bar has its own drawn icon now, on a round wooden token, in the same chunky style as the village.',
    'Each item has its own shape, so you can tell them apart without the colours: logs, planks and ores differ, and tools carry a stamp for their metal.',
    'The level card on each skill page shows the skill\'s icon.',
    'Panels are dark felt in wooden frames instead of frosted glass, with wooden page headers.',
  ]},
  {v:'1.18',d:'2026-12-16',t:'A village that reacts',n:[
    'Tap a building and it squashes and springs back, with a puff of dust, its own sound and its name over it. Its page opens after the bounce, or at once if you tap again.',
    'Tap your Gruglin for a hop and a heart. Tap twice quickly for a wave.',
    'Spirits twirl when you tap them, then stop and look at you before they get back to work.',
    'Trees and bushes rustle and drop a leaf when you tap them.',
    'Now and then a shutter opens on a lit hut, and a spirit waves when you come back to the village.',
    'Board effects set to Calm: no squash, twirls or idle movement; pages still open.',
    'Fixed: your Gruglin had gone missing from the village in 1.17. They are back by the Circle.',
  ]},
  {v:'1.17',d:'2026-12-16',t:'Rewards you can see',n:[
    'What you gather flies from your Gruglin into the Bag, and the Bag shows how many things came in since you last looked (with a ★ when something is new).',
    'Numbers in the Bag, on the level card and on board results roll up like an odometer.',
    'XP bars ease forward with a shine, and the skill that gained glows in the tray.',
    'A level-up is a moment now: a big one when it opens something new, a wooden ribbon otherwise. Your Gruglin does a little cheer. Tap to carry on.',
    'Board effects set to Calm: things fade instead of flying.',
  ]},
  {v:'1.16',d:'2026-12-16',t:'Your name, everywhere',n:[
    'Your Gruglin\'s name shows at the top of the screen, with your rank beside or under it.',
    'Your portrait sits beside your HP bar on every board, with your name on the bar.',
    'Hollowburrow greets you by name, and the lines about your Gruglin say she, he or they to match the look you picked.',
    'Change your name or look any time: tap your Gruglin, or ⚙️ Settings → You.',
  ]},
  {v:'1.15',d:'2026-12-16',t:'Who are you? And short screens',n:[
    'Name your Gruglin: pick a name, a look (girl, boy or either), a style and a skin.',
    'Change it any time: tap your Gruglin in the village, or ⚙️ Settings → You.',
    'On short screens (like a foldable\'s outer screen) the skill tray is two rows of chips, and the rest scroll, so you see more of the village.',
    'On short screens a tip is a one-line note above the skill tray: tap it to read the rest.',
    'On very narrow screens the task at the top is its icon in a progress ring, and skill rows put their buttons under the name.',
    {t:'Delve maps keep their tiles big enough to tap and follow your Gruglin when the floor is bigger than the screen. Use two fingers (or the mouse wheel) to look around. A monster you can see but that is off the edge shows its marker at the edge.',delve:1},
    {t:'On short screens the note under a delve map is one line: tap it to read it all. On wide screens it moves to a column on the right with Wait.',delve:1},
  ]},
  {v:'1.14',d:'2026-12-16',t:'Buttons you can feel',n:[
    'Every button is a real button now: it presses in when you touch it and springs back when you let go, with a little tick (and a short buzz on phones that allow it, if Vibration is on).',
    'Choices in Settings click into place and show a dot on the one that is picked. A button you can\'t use yet gives a soft "no" and a small shake.',
    'Tips are a note pinned to the edge of the screen. A long one shows its first lines: tap the note to read it all.',
    'Messages and windows spring into place, and eating food pops up how much HP it gave back. Calm board effects keep all of this still.',
  ]},
  {v:'1.13.2',d:'2026-12-15',t:'More tips',td:'More tips, and notes in the Deep Burrows',n:[
    'A new tip explains how Hollowburrow rebuilds itself as your skills grow, and the Level up tip says when buildings come back.',
    {delve:1,t:'The door to the Deep Burrows has a tip: what a delve is for, what you keep, and that you can step out and come back.'},
    {delve:1,t:'Delve notes under the map explain shrines, traps, skill walls, hidden caches, guarded chests, spirit powers, the stairs and the boss floor the first time you meet each one.'},
    {delve:1,t:'A tip tells you when you have enough Burrowglass to make your first delve gear.'},
  ]},
  {v:'1.13.1',d:'2026-12-15',t:'Scenery and a closer look',n:[
    'Every skill page has its own scene now: a grove, a quarry, a pond, a meadow and a cosy workshop for each craft.',
    'The Map zooms: pinch, scroll or double tap to look closer, and drag to look around.',
  ]},
  {v:'1.13',d:'2026-12-15',t:'Music in Hollowburrow',n:[
    'Hollowburrow has a tune: "Hollowburrow Hearth", a cozy chiptune that starts the first time you tap.',
    'Settings has Music on or off and a volume slider, apart from Sound effects. Sound effects dip the music for a moment so you still hear them.',
    'Lite graphics also plays the music with fewer voices.']},
  {v:'1.12',d:'2026-12-15',t:'Little fixes',td:'The Deep Burrows, tuned',n:[
    'Small fixes and tidying behind the scenes.',
    {delve:1,t:'Delves have their own sounds: footsteps, a clash when you bump a monster, the stairs, chests, springs, shrines, each trap, a lantern that sputters when it runs low, and a horn when something big notices you.'},
    {delve:1,t:'Your first delve starts on a quiet practice floor, with notes on what each thing does as you find it.'},
    {delve:1,t:'Chests, springs, shrines and skill walls pop when you first see them, dust puffs under your feet, and a low lantern gutters (Calm keeps things still).'},
    {delve:1,t:'Kinder floors: the toughest foes only turn up from floor 3, less often, and with less HP down there. Skill walls ask for a little less.'},
    {delve:1,t:'The boss is tougher now: come down with your spirits charged. The lantern holds 70 steps of light (was 80); Burrowglass still adds more.'},
  ]},
  {v:'1.11',d:'2026-12-15',t:'Little fixes',td:'Things in the Deep Burrows',n:[
    'Small fixes and tidying behind the scenes.',
    {delve:1,t:'Delve floors now hold chests (some with a guard beside them), springs that heal you once, and shrines where you choose a boon for the rest of the delve.'},
    {delve:1,t:'Watch your step: root traps, pits and alarms hide on the floors. You may spot one when you stand next to it.'},
    {delve:1,t:'Your skills help down there: Woodcutting chops bramble, Mining breaks rubble, Fishing gets you across pools and Foraging finds hidden caches.'},
    {delve:1,t:'Each spirit in your party has a map power to use once a floor.'},
    {delve:1,t:'Burrowglass, found only in the Deep Burrows, makes a new set of gear at the Tinker Bench. Every piece you own adds light to your delve lantern.'},
  ]},
  {v:'1.10',d:'2026-12-15',t:'Little fixes',n:[
    'Tips wait for a quiet moment instead of popping up at awkward times.',
    'Small fixes and tidying behind the scenes.',
  ]},
  {v:'1.9.1',d:'2026-12-15',t:'Behind the scenes',n:[
    'Groundwork for things to come. Nothing changes in your game yet.',
  ]},
  {v:'1.9',d:'2026-12-15',t:'Hollowburrow, polished',n:[
    'Rebuilding a building now has its own sound: hammer knocks and a warm chord. Upgrades get a brighter one.',
    'Several rebuilt buildings have new, more detailed art.',
    'A spirit moving into its new home now swings round on a curve with a few little hops.',
    'Spirits in your party join in: they bob along while you work and send bits of what you\'re working on your way. At rest they look about.',
    'Buildings are now upgraded at skill level 20 instead of 15, so there is more to look forward to. Anything already upgraded stays upgraded.',
    'The Map lists what you\'ve rebuilt without counting what\'s left.',
    'Lots of old code from the island days is gone, so the game loads a little lighter.',
  ]},
  {v:'1.8',d:'2026-12-15',t:'Rebuilding Hollowburrow',n:[
    'Hollowburrow starts in ruins and comes back as you play. Train a skill and its building is rebuilt, then upgraded later on.',
    'A rebuild is a moment: building dust, a chime and a banner saying what the building is now.',
    'Each spirit moves into its own building and works there. Until it has a home, it drifts by the Summoning Circle.',
    'The Circle wakes when your first spirit answers, and every spirit you call raises one of its fallen stones.',
    'Restored burrows and shop upgrades show in the village, and the skill pages show your building in the background.',
    'The Map is now an illustrated map of the places you know, with what\'s been rebuilt and where each spirit lives.',
  ]},
  {v:'1.7',d:'2026-12-14',t:'A living village',n:[
    'Every skill page opens on a little scene of your Gruglin at work: chopping in the grove, chipping at the quarry, fishing the pond, foraging the meadow, or busy at a workshop.',
    'The scene shows the tree, rock, spot or recipe you picked, and waits beside it while you train something else.',
    'Hunt shows each foe moving about in its haunt.',
    'Spirits you\'ve called now work around Hollowburrow with their own tools, and what they find pops up over them.',
    'A chip over your Gruglin shows what you\'re doing with a progress ring. Tap it to open that page. Fold the skill tray and it becomes a now-training card with Stop.',
  ]},
  {v:'1.6',d:'2026-12-14',t:'Home is Hollowburrow',n:[
    'No more walking. Hollowburrow is your home base now: a run-down village you can drag around and pinch to zoom.',
    'Pick a skill from the tray at the bottom to open its page. Train works on something idly; 🎲 Focus plays its board.',
    'Each skill page shows your level, what unlocks next, and everything you can work on, grouped by place.',
    'New bottom bar: Bag, Gruglins, ⚔️ Hunt (every foe you know, with Battle and Auto), 🗺️ Map (the places you know) and 🎲 Play.',
    'Tap a hut, the Summoning Circle, the cart or the Bounty Board in the village to open it. Heaps of rubble are empty burrows you can restore.',
    'Your save comes with you: skills, items, spirits and whatever you were doing.',
  ]},
  {v:'1.5',d:'2026-12-14',t:'Battles worth thinking about',n:[
    'A dial on the foe counts the moves until it attacks, with a chip for anything extra it does when it strikes. At 1 the foe winds up and glows.',
    'Every foe has a weak spot and a tough spot, shown by the foe as tile icons: ▲ tiles hit it twice as hard, ▼ tiles do half.',
    'A fully charged spirit gets a gold ring and a TAP badge. Its ability now flies from its portrait with a proper hit.',
    'When the foe hits you, it lunges and slashes across your health bar. A blocked hit clangs off your shield.',
    'New setting: Board effects. Calm turns off screen shake and flashes and shortens flying icons. It starts on Calm if your device asks for reduced motion.',
    'The spirit buttons show which tile charges them, as a tile icon.',
    'A tip shows the first time two specials sit side by side, and they wiggle toward each other.']},
  {v:'1.4',d:'2026-12-14',t:'Specials worth chasing',n:[
    'Swap two specials together to combine them: two line blasts make a cross, a line and a bomb make a three-wide cross, and two bombs make a huge blast with an aftershock.',
    'Swap a Prism with a line blast or a bomb to turn every tile of that shape into one, then watch them all go off. Two Prisms still clear the whole board, now with a bigger show.',
    'Line blasts now fly across the board as rockets, popping tiles one after another.',
    'Matched tiles pull together when they build a special.',
    'Reach 3 stars on a gathering or workshop board and a Gruglin Rush button appears: tap it to turn every move you have left into a line blast for extra haul.',
    'The final blow of a battle plays in slow motion, and the foe topples over before the results.']},
  {v:'1.3',d:'2026-12-14',t:'Boards that pay off',n:[
    'Matched tiles fly as icons to what they power: swords to the foe, shields to your block, hearts to your health, glowing motes to your spirits, and haul icons to your score.',
    'Bars change when the icons land, so you can see each match do its work.',
    'Gear that fires sends its own icon.',
    'A key under the battle board shows which tiles give which icon, and which tiles your gear enchants.',
    'Every material pops its own way and has its own sound. Big combos hit harder, with a short hit-stop.']},
  {v:'1.2',d:'2026-12-14',t:'Boards that feel good to touch',n:[
    'The tile you hold follows your finger, and its neighbour slides the other way. Let go early and they spring back.',
    'Swaps ease across. A swap that makes no match bumps and bounces home, and costs no move.',
    'Falling tiles squash as they land, and columns fall a beat apart.',
    'The hint comes after 5 seconds and wiggles the two tiles toward each other.']},
  {v:'1.1',d:'2026-12-14',t:'Play anywhere',n:[
    'The game has its own web page and installs to your home screen.',
    'Once opened, it works offline.']}
];
function changelogHTML(){const open=delveOpen();return`<div class="seg" style="margin-bottom:8px"><button data-sheet="settings">‹ Settings</button></div>`+CHANGELOG.map(e=>{const ls=e.n.filter(l=>typeof l==='string'||!l.delve||open).map(l=>typeof l==='string'?l:l.t).filter(l=>!guideHides(l));
    if(!ls.length)return'';const ttl=open&&e.td?e.td:e.t;
    return`<div class="card"><div style="font-weight:700">v${e.v} · ${esc(guideHides(ttl)?'Updates':ttl)}</div><div class="small muted">${e.d}</div><ul class="small" style="margin:6px 0 0;padding-left:18px">${ls.map(l=>`<li>${esc(l)}</li>`).join('')}</ul></div>`}).join('')}
